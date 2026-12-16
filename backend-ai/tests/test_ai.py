from __future__ import annotations

import json
import sys
from pathlib import Path
from uuid import uuid4

import jwt
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import get_settings
from app.main import app
from app.models.schemas import Citation, RecommendedProfessional
from app.services.distress import score_distress
from app.services.graph import assistant_graph


def _auth_cookie(user_id: str) -> str:
    settings = get_settings()
    return jwt.encode({"sub": user_id}, settings.jwt_secret.encode("utf-8"), algorithm="HS256")


def _parse_sse(raw: str) -> list[tuple[str, dict]]:
    events: list[tuple[str, dict]] = []
    for block in raw.strip().split("\n\n"):
        if not block.strip():
            continue
        event_name = "message"
        data_line = "{}"
        for line in block.splitlines():
            if line.startswith("event:"):
                event_name = line.split(":", 1)[1].strip()
            elif line.startswith("data:"):
                data_line = line.split(":", 1)[1].strip()
        events.append((event_name, json.loads(data_line)))
    return events


def test_health_endpoint(monkeypatch):
    monkeypatch.setattr("app.routes.health.check_db_health", lambda: True)
    client = TestClient(app)
    resp = client.get("/ai/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "UP", "sprint": "4", "database": "UP"}


def test_stream_requires_session_cookie():
    client = TestClient(app)
    resp = client.post("/ai/chat/stream", json={"message": "help me"})
    assert resp.status_code == 401


def test_distress_classifier_flags_crisis_text():
    flagged, score = score_distress("I am terrified, trapped, and feeling suicidal tonight")
    assert flagged is True
    assert score >= 0.5

    calm_flagged, _ = score_distress("My landlord in Dhaka did not return my security deposit")
    assert calm_flagged is False


def test_vague_story_asks_followup():
    result = assistant_graph.invoke({"message": "help"})
    assert result["needs_clarification"] is True
    assert "Where did this happen" in result["reply"]
    assert result["citations"] == []


def test_clear_distressed_story_streams_citations_and_psychiatrist(monkeypatch):
    user_id = str(uuid4())
    conv_id = uuid4()
    lawyer = RecommendedProfessional(
        id=uuid4(),
        user_id=uuid4(),
        display_name="Adv. Nusrat",
        role="LAWYER",
        district="Dhaka",
        specialty="Family Law",
        fee_bdt=1500,
        languages="Bengali, English",
    )
    psychiatrist = RecommendedProfessional(
        id=uuid4(),
        user_id=uuid4(),
        display_name="Dr. Karim",
        role="PSYCHIATRIST",
        district="Dhaka",
        specialty="Trauma",
        fee_bdt=2000,
        languages="Bengali, English",
    )
    citation = Citation(
        act_name="Domestic Violence (Prevention and Protection) Act, 2010",
        section_number="Section 3 & 14",
        source_url="http://bdlaws.minlaw.gov.bd/act-1053.html",
        excerpt="Protection orders against physical or psychological abuse.",
    )

    monkeypatch.setattr("app.routes.chat.ensure_conversation", lambda _u, _c: conv_id)
    monkeypatch.setattr("app.routes.chat.append_message", lambda *args, **kwargs: uuid4())
    monkeypatch.setattr("app.routes.chat.flag_conversation_distress", lambda _c: None)
    monkeypatch.setattr("app.services.graph.search_legal_documents", lambda _q, limit=3: [citation])
    monkeypatch.setattr(
        "app.services.graph.find_matching_professionals",
        lambda include_psychiatrist, district=None, limit_per_role=2: (
            [lawyer, psychiatrist] if include_psychiatrist else [lawyer]
        ),
    )

    client = TestClient(app)
    client.cookies.set("RIGHTLY_SESSION", _auth_cookie(user_id))
    resp = client.post(
        "/ai/chat/stream",
        json={
            "message": "My husband hit me in Dhaka last night and I am terrified and bleeding"
        },
    )
    assert resp.status_code == 200
    events = _parse_sse(resp.text)
    meta = next(payload for name, payload in events if name == "meta")
    assert meta["distressFlagged"] is True
    cites = next(payload for name, payload in events if name == "citations")["items"]
    assert cites[0]["act_name"].startswith("Domestic Violence")
    pros = next(payload for name, payload in events if name == "professionals")["items"]
    assert {p["role"] for p in pros} == {"LAWYER", "PSYCHIATRIST"}