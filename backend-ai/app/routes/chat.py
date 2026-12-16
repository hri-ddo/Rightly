from __future__ import annotations

import asyncio
import json
from typing import AsyncIterator

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.middleware.auth import require_session_user
from app.models.schemas import ChatStreamRequest
from app.services.conversation_store import (
    append_message,
    ensure_conversation,
    flag_conversation_distress,
)
from app.services.graph import assistant_graph

router = APIRouter(prefix="/ai")


def _sse(event: str, payload: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, default=str)}\n\n"


@router.post("/chat/stream")
async def chat_stream(request: Request, body: ChatStreamRequest) -> StreamingResponse:
    user_id = require_session_user(request)
    conversation_id = ensure_conversation(user_id, body.conversation_id)
    append_message(conversation_id, "USER", body.message)

    result = assistant_graph.invoke({"message": body.message})
    distress_flagged = bool(result.get("distress_flagged", False))
    distress_score = float(result.get("distress_score", 0.0))
    citations = result.get("citations", [])
    professionals = result.get("professionals", [])
    reply = result.get("reply", "")

    if distress_flagged:
        flag_conversation_distress(conversation_id)

    append_message(conversation_id, "ASSISTANT", reply, citations)

    async def event_generator() -> AsyncIterator[str]:
        yield _sse(
            "meta",
            {
                "conversationId": str(conversation_id),
                "distressFlagged": distress_flagged,
                "distressScore": distress_score,
            },
        )
        words = reply.split(" ")
        chunk_size = 4
        for idx in range(0, len(words), chunk_size):
            part = " ".join(words[idx : idx + chunk_size])
            if idx + chunk_size < len(words):
                part += " "
            yield _sse("token", {"text": part})
            await asyncio.sleep(0.01)

        yield _sse(
            "citations",
            {"items": [c.model_dump(mode="json") for c in citations]},
        )
        yield _sse(
            "professionals",
            {"items": [p.model_dump(mode="json") for p in professionals]},
        )
        yield _sse("done", {"conversationId": str(conversation_id)})

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )