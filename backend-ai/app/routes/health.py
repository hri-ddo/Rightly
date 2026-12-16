from __future__ import annotations

from fastapi import APIRouter

from app.models.schemas import HealthResponse
from app.utils.db import check_db_health

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
@router.get("/ai/health", response_model=HealthResponse)
def health() -> HealthResponse:
    db_up = check_db_health()
    return HealthResponse(
        status="UP" if db_up else "DEGRADED",
        sprint="4",
        database="UP" if db_up else "DOWN",
    )