from __future__ import annotations

from app.models.schemas import Citation
from app.services.embeddings import embed_text
from app.utils.db import get_db_conn


def search_legal_documents(query: str, limit: int = 3) -> list[Citation]:
    query_vec = embed_text(query)
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT act_name, section_number, source_url, content
                FROM legal_documents
                WHERE embedding IS NOT NULL
                ORDER BY embedding <=> %s::vector
                LIMIT %s
                """,
                (query_vec, limit),
            )
            rows = cur.fetchall()
            if not rows:
                cur.execute(
                    """
                    SELECT act_name, section_number, source_url, content
                    FROM legal_documents
                    LIMIT %s
                    """,
                    (limit,),
                )
                rows = cur.fetchall()

    return [
        Citation(
            act_name=row["act_name"],
            section_number=row["section_number"],
            source_url=row["source_url"],
            excerpt=row["content"],
        )
        for row in rows
    ]