from __future__ import annotations

import hashlib
import math
import re

import httpx

from app.config import get_settings

EMBED_DIM = 1536


def local_deterministic_embedding(text: str) -> list[float]:
    """Produces a normalized 1536-dim vector from word & bigram hashes for offline/local pgvector."""
    vec = [0.0] * EMBED_DIM
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    if not tokens:
        vec[0] = 1.0
        return vec
    grams = tokens + [f"{tokens[i]}_{tokens[i + 1]}" for i in range(len(tokens) - 1)]
    for gram in grams:
        digest = hashlib.sha256(gram.encode("utf-8")).digest()
        idx = int.from_bytes(digest[:4], "big") % EMBED_DIM
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


def embed_text(text: str) -> list[float]:
    settings = get_settings()
    if settings.has_real_llm_key:
        try:
            resp = httpx.post(
                f"{settings.llm_base_url.rstrip('/')}/embeddings",
                headers={"Authorization": f"Bearer {settings.llm_api_key}"},
                json={"model": settings.llm_embed_model, "input": text},
                timeout=15.0,
            )
            resp.raise_for_status()
            data = resp.json()["data"][0]["embedding"]
            if isinstance(data, list) and len(data) == EMBED_DIM:
                return [float(x) for x in data]
        except Exception:
            pass
    return local_deterministic_embedding(text)