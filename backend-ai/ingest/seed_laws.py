from __future__ import annotations

import json
from pathlib import Path

from app.services.embeddings import embed_text
from app.utils.db import get_db_conn

CORPUS_PATH = Path(__file__).resolve().parents[1] / "corpus" / "laws.json"


def seed_laws() -> int:
    entries = json.loads(CORPUS_PATH.read_text(encoding="utf-8"))
    inserted = 0
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            for item in entries:
                cur.execute(
                    """
                    SELECT id FROM legal_documents
                    WHERE act_name = %s AND section_number = %s
                    """,
                    (item["act_name"], item["section_number"]),
                )
                existing = cur.fetchone()
                vec = embed_text(f"{item['act_name']} {item['section_number']} {item['content']}")
                if existing:
                    cur.execute(
                        """
                        UPDATE legal_documents
                        SET source_url = %s, content = %s, embedding = %s::vector
                        WHERE id = %s
                        """,
                        (item.get("source_url"), item["content"], vec, existing["id"]),
                    )
                else:
                    cur.execute(
                        """
                        INSERT INTO legal_documents (act_name, section_number, source_url, content, embedding)
                        VALUES (%s, %s, %s, %s, %s::vector)
                        """,
                        (
                            item["act_name"],
                            item["section_number"],
                            item.get("source_url"),
                            item["content"],
                            vec,
                        ),
                    )
                    inserted += 1
    return inserted


if __name__ == "__main__":
    count = seed_laws()
    print(f"Seeded legal corpus ({count} new rows, total {len(json.loads(CORPUS_PATH.read_text()))} excerpts).")