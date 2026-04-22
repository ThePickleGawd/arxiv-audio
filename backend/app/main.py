"""FastAPI app — serves the PWA at /, JSON at /api, and static audio at /library."""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import config
from .routes import papers, preferences, queue


def create_app() -> FastAPI:
    config.ensure_library_dirs()
    app = FastAPI(title="arxiv-audio", version="0.1.0")

    # Dev-friendly CORS: the Vite dev server runs on a different port, and the
    # phone hits us via Tailscale's hostname. Locked down later if we ever ship this.
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(papers.router, prefix="/api")
    app.include_router(queue.router, prefix="/api")
    app.include_router(preferences.router, prefix="/api")

    # StaticFiles handles HTTP Range requests, so <audio> can seek inside an MP3.
    app.mount("/library", StaticFiles(directory=config.LIBRARY_DIR), name="library")

    @app.get("/api/health")
    def health() -> dict:
        return {"ok": True, "library_dir": str(config.LIBRARY_DIR)}

    # PWA shell. Mounted last so /api and /library take precedence.
    if config.FRONTEND_DIR.exists():
        app.mount("/", StaticFiles(directory=config.FRONTEND_DIR, html=True), name="frontend")

    return app


app = create_app()
