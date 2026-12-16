from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, Field


class ChatStreamRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: UUID | None = None


class Citation(BaseModel):
    act_name: str
    section_number: str
    source_url: str | None = None
    excerpt: str


class RecommendedProfessional(BaseModel):
    id: UUID
    user_id: UUID
    display_name: str
    role: str
    district: str
    specialty: str
    fee_bdt: int
    languages: str


class HealthResponse(BaseModel):
    status: str
    sprint: str
    database: str