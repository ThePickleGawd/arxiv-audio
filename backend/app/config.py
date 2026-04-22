"""Runtime paths and constants."""
from __future__ import annotations

import os
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[2]

LIBRARY_DIR = Path(os.environ.get("LIBRARY_DIR", _REPO_ROOT / "library"))
STAGING_DIR = Path(os.environ.get("STAGING_DIR", _REPO_ROOT / "staging"))
PAPERS_DIR = LIBRARY_DIR / "papers"
STAGING_PAPERS_DIR = STAGING_DIR / "papers"
QUEUE_FILE = LIBRARY_DIR / "queue.json"
EVENTS_FILE = LIBRARY_DIR / "preferences" / "events.jsonl"
FRONTEND_DIR = Path(os.environ.get("FRONTEND_DIR", _REPO_ROOT / "frontend"))

CANONICAL_SECTIONS = (
    "abstract",
    "introduction",
    "related_work",
    "method",
    "experiments",
    "conclusion",
)


def ensure_library_dirs() -> None:
    PAPERS_DIR.mkdir(parents=True, exist_ok=True)
    STAGING_PAPERS_DIR.mkdir(parents=True, exist_ok=True)
    EVENTS_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not QUEUE_FILE.exists():
        QUEUE_FILE.write_text('{"paper_ids": []}\n')
