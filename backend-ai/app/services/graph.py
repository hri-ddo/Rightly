from __future__ import annotations

import re
from typing import TypedDict

import httpx
from langgraph.graph import END, START, StateGraph

from app.config import get_settings
from app.models.schemas import Citation, RecommendedProfessional
from app.services.distress import score_distress
from app.services.matching import find_matching_professionals
from app.services.retrieval import search_legal_documents

DISTRICTS = (
    "dhaka",
    "chattogram",
    "chittagong",
    "sylhet",
    "rajshahi",
    "khulna",
    "barishal",
    "rangpur",
    "mymensingh",
)

INCIDENT_TERMS = (
    "hit",
    "beat",
    "beaten",
    "abuse",
    "assault",
    "harass",
    "threat",
    "stalk",
    "blackmail",
    "dowry",
    "divorce",
    "custody",
    "evict",
    "landlord",
    "tenant",
    "fraud",
    "scam",
    "hack",
    "photo",
    "video",
    "cyber",
    "police",
    "husband",
    "wife",
    "boss",
    "neighbor",
    "violence",
    "rape",
    "theft",
    "stolen",
    "salary",
    "wage",
)


class AssistantState(TypedDict, total=False):
    message: str
    needs_clarification: bool
    district: str | None
    distress_flagged: bool
    distress_score: float
    citations: list[Citation]
    professionals: list[RecommendedProfessional]
    reply: str


def _detect_district(text: str) -> str | None:
    lower = text.lower()
    for d in DISTRICTS:
        if re.search(rf"\b{d}\b", lower):
            return "Chattogram" if d == "chittagong" else d.title()
    return None


def _intake_node(state: AssistantState) -> AssistantState:
    text = state["message"].strip()
    lower = text.lower()
    words = re.findall(r"[a-zA-Z0-9]+", lower)
    has_incident = any(term in lower for term in INCIDENT_TERMS)
    district = _detect_district(text)
    needs_clarification = len(words) < 6 or (not has_incident and district is None)
    return {
        "needs_clarification": needs_clarification,
        "district": district,
    }


def _clarify_node(state: AssistantState) -> AssistantState:
    reply = (
        "I am here to help you figure out your options safely.\n\n"
        "Could you share a little more detail so I can point to the right Bangladesh law and professionals?\n"
        "1. Where did this happen (district or city, e.g., Dhaka or Chattogram)?\n"
        "2. What happened, and is anyone in immediate physical danger right now?\n\n"
        "If you are in immediate danger, call 999 or the Women & Children Helpline at 109."
    )
    return {
        "distress_flagged": False,
        "distress_score": 0.0,
        "citations": [],
        "professionals": [],
        "reply": reply,
    }


def _distress_node(state: AssistantState) -> AssistantState:
    flagged, score = score_distress(state["message"])
    return {"distress_flagged": flagged, "distress_score": score}


def _retrieve_node(state: AssistantState) -> AssistantState:
    citations = search_legal_documents(state["message"], limit=3)
    return {"citations": citations}


def _match_node(state: AssistantState) -> AssistantState:
    professionals = find_matching_professionals(
        include_psychiatrist=bool(state.get("distress_flagged")),
        district=state.get("district"),
        limit_per_role=2,
    )
    return {"professionals": professionals}


def _compose_with_llm(state: AssistantState) -> str | None:
    settings = get_settings()
    if not settings.has_real_llm_key:
        return None
    citations_block = "\n".join(
        f"- {c.act_name}, {c.section_number}: {c.excerpt}"
        for c in state.get("citations", [])
    )
    system_prompt = (
        "You are Rightly, a calm, trauma-informed Bangladesh legal information assistant. "
        "Start with a brief supportive opening, then summarize the relevant legal sections from the provided citations "
        "(never invent sections), and end with 3 concrete, safe next steps. "
        "Keep it clear and concise."
    )
    user_prompt = (
        f"User situation: {state['message']}\n\n"
        f"Distress flagged: {state.get('distress_flagged', False)}\n\n"
        f"Relevant citations:\n{citations_block}"
    )
    try:
        resp = httpx.post(
            f"{settings.llm_base_url.rstrip('/')}/chat/completions",
            headers={"Authorization": f"Bearer {settings.llm_api_key}"},
            json={
                "model": settings.llm_chat_model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.2,
            },
            timeout=20.0,
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"].strip()
    except Exception:
        return None


def _compose_node(state: AssistantState) -> AssistantState:
    llm_reply = _compose_with_llm(state)
    if llm_reply:
        return {"reply": llm_reply}

    distress = bool(state.get("distress_flagged"))
    citations = state.get("citations", [])

    opening = (
        "You are not alone, and your safety comes first. If you are in immediate danger, please call 999 or 109 right away."
        if distress
        else "Thank you for sharing what happened. Here is how Bangladesh law may apply and what you can do next."
    )

    if citations:
        law_lines = "\n".join(
            f"- **{c.act_name} ({c.section_number})**: {c.excerpt}" for c in citations
        )
    else:
        law_lines = "- No specific statutory excerpt was matched; a verified advocate can review your facts directly."

    steps = [
        "1. Preserve any messages, photos, medical reports, or audio in the encrypted Evidence Vault.",
        "2. Reach out to a verified lawyer from the recommendations below to review filing a GD or complaint.",
        "3. If you feel unsafe at home or in transit, use the SOS page to alert your trusted contacts.",
    ]
    if distress:
        steps.append(
            "4. Because this sounds overwhelming or urgent, we also matched a verified psychiatrist you can message confidentially."
        )

    reply = f"{opening}\n\nRelevant legal provisions:\n{law_lines}\n\nNext steps:\n" + "\n".join(steps)
    return {"reply": reply}


def _route_after_intake(state: AssistantState) -> str:
    return "clarify" if state.get("needs_clarification") else "distress"


def build_assistant_graph():
    builder = StateGraph(AssistantState)
    builder.add_node("intake", _intake_node)
    builder.add_node("clarify", _clarify_node)
    builder.add_node("distress", _distress_node)
    builder.add_node("retrieve", _retrieve_node)
    builder.add_node("match", _match_node)
    builder.add_node("compose", _compose_node)

    builder.add_edge(START, "intake")
    builder.add_conditional_edges(
        "intake",
        _route_after_intake,
        {"clarify": "clarify", "distress": "distress"},
    )
    builder.add_edge("clarify", END)
    builder.add_edge("distress", "retrieve")
    builder.add_edge("retrieve", "match")
    builder.add_edge("match", "compose")
    builder.add_edge("compose", END)
    return builder.compile()


assistant_graph = build_assistant_graph()