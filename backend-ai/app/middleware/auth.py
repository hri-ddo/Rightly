from __future__ import annotations

from uuid import UUID

import jwt
from fastapi import HTTPException, Request, status

from app.config import get_settings

SESSION_COOKIE = "RIGHTLY_SESSION"


def require_session_user(request: Request) -> UUID:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret.encode("utf-8"),
            algorithms=["HS256", "HS384", "HS512"],
        )
        sub = payload.get("sub")
        if not sub:
            raise ValueError("Missing subject")
        return UUID(str(sub))
    except (jwt.PyJWTError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        ) from exc