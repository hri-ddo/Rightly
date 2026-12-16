from __future__ import annotations

import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routes.chat import router as chat_router
from app.routes.health import router as health_router

logger = logging.getLogger("rightly.ai")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Rightly AI Legal Assistant",
        version="1.0.0",
        docs_url="/ai/docs",
        openapi_url="/ai/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(_: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"message": exc.detail})

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error in AI service: %s", exc)
        return JSONResponse(
            status_code=500,
            content={"message": "Internal AI service error"},
        )

    app.include_router(health_router)
    app.include_router(chat_router)
    return app


app = create_app()