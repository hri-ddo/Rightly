from __future__ import annotations

from app.models.schemas import RecommendedProfessional
from app.utils.db import get_db_conn


def find_matching_professionals(
    include_psychiatrist: bool,
    district: str | None = None,
    limit_per_role: int = 2,
) -> list[RecommendedProfessional]:
    roles = ["LAWYER", "PSYCHIATRIST"] if include_psychiatrist else ["LAWYER"]
    results: list[RecommendedProfessional] = []
    with get_db_conn() as conn:
        with conn.cursor() as cur:
            for role in roles:
                cur.execute(
                    """
                    SELECT p.id, p.user_id, p.display_name, u.role,
                           p.district, p.specialty, p.fee_bdt, p.languages
                    FROM professional_profiles p
                    JOIN users u ON u.id = p.user_id
                    WHERE u.role = %s
                      AND (%s::text IS NULL OR LOWER(p.district) = LOWER(%s::text))
                    ORDER BY p.fee_bdt ASC
                    LIMIT %s
                    """,
                    (role, district, district, limit_per_role),
                )
                rows = cur.fetchall()
                if not rows and district is not None:
                    cur.execute(
                        """
                        SELECT p.id, p.user_id, p.display_name, u.role,
                               p.district, p.specialty, p.fee_bdt, p.languages
                        FROM professional_profiles p
                        JOIN users u ON u.id = p.user_id
                        WHERE u.role = %s
                        ORDER BY p.fee_bdt ASC
                        LIMIT %s
                        """,
                        (role, limit_per_role),
                    )
                    rows = cur.fetchall()
                for row in rows:
                    results.append(RecommendedProfessional(**row))
    return results