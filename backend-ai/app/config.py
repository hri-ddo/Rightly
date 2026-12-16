from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote_plus, urlparse, urlunparse

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"
if ROOT_ENV.exists():
    load_dotenv(ROOT_ENV, override=False)


def normalize_postgres_url(raw_url: str, user: str = "", password: str = "") -> str:
    url = raw_url.strip()
    if url.startswith("jdbc:"):
        url = url[len("jdbc:") :]
    parsed = urlparse(url)
    if parsed.scheme in ("postgres", "postgresql") and not parsed.username and user:
        auth = quote_plus(user)
        if password:
            auth = f"{auth}:{quote_plus(password)}"
        netloc = f"{auth}@{parsed.hostname or 'localhost'}"
        if parsed.port:
            netloc = f"{netloc}:{parsed.port}"
        return urlunparse(parsed._replace(netloc=netloc))
    return url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(extra="ignore")

    database_url: str = os.environ.get(
        "DATABASE_URL", "postgresql://rightly:rightly@localhost:5432/rightly"
    )
    postgres_user: str = os.environ.get("POSTGRES_USER", "rightly")
    postgres_password: str = os.environ.get("POSTGRES_PASSWORD", "rightly")
    jwt_secret: str = os.environ.get(
        "JWT_SECRET", "dev-jwt-secret-change-me-in-production-min-32-chars"
    )
    llm_api_key: str = os.environ.get("LLM_API_KEY", "")
    llm_base_url: str = os.environ.get("LLM_BASE_URL", "https://api.openai.com/v1")
    llm_chat_model: str = os.environ.get("LLM_CHAT_MODEL", "gpt-4o-mini")
    llm_embed_model: str = os.environ.get("LLM_EMBED_MODEL", "text-embedding-3-small")
    cors_allowed_origins: str = os.environ.get(
        "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:8080"
    )

    @property
    def pg_dsn(self) -> str:
        return normalize_postgres_url(self.database_url, self.postgres_user, self.postgres_password)

    @property
    def has_real_llm_key(self) -> bool:
        key = (self.llm_api_key or "").strip()
        return bool(key) and not key.startswith("your-")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()