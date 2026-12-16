from __future__ import annotations

import json
from uuid import UUID

from app.models.schemas import Citation
from app.utils.db import get_db_conn


def ensure_conversation(user_id: UUID, conversation_id: UUID | None) -> UUID:
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            if conversation_id is not None:
                cur.execute(
                    """
                    SELECT id FROM ai_conversations
                    WHERE id = %s AND user_id = %s
                    """,
                    (conversation_id, user_id),
                )
                row = cur.fetchone()
                if row:
                    return row["id"]
            cur.execute(
                """
                INSERT INTO ai_conversations (user_id, distress_flagged)
                VALUES (%s, FALSE)
                RETURNING id
                """,
                (user_id,),
            )
            return cur.fetchone()["id"]


def flag_conversation_distress(conversation_id: UUID) -> None:
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE ai_conversations
                SET distress_flagged = TRUE
                WHERE id = %s
                """,
                (conversation_id,),
            )


def append_message(
    conversation_id: UUID,
    sender_type: str,
    content: str,
    citations: list[Citation] | None = None,
) -> UUID:
    citations_json = json.dumps([c.model_dump() for c in citations]) if citations else None
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO ai_messages (conversation_id, sender_type, content, citations_json)
                VALUES (%s, %s, %s, %s::jsonb)
                RETURNING id
                """,
                (conversation_id, sender_type, content, citations_json),
            )
            return cur.fetchone()["id"]