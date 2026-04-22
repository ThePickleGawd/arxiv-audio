"""Read-side access to the on-disk library."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Iterator

from pydantic import BaseModel

from . import config


class Section(BaseModel):
    slug: str               # "01_abstract"
    title: str              # "Abstract"
    order: int
    duration_s: float | None = None
    mp3_url: str            # "/library/papers/<id>/01_abstract.mp3"


class Paper(BaseModel):
    id: str                 # "2312.00752-mamba"
    arxiv_id: str | None
    title: str
    authors: list[str]
    added_at: str           # ISO 8601
    sections: list[Section]
    cover_url: str | None = None


def _paper_dir(paper_id: str) -> Path:
    return config.PAPERS_DIR / paper_id


def iter_papers() -> Iterator[Paper]:
    if not config.PAPERS_DIR.exists():
        return
    for d in sorted(config.PAPERS_DIR.iterdir()):
        manifest = d / "manifest.json"
        if not manifest.exists():
            continue
        yield Paper.model_validate_json(manifest.read_text())


def get_paper(paper_id: str) -> Paper | None:
    manifest = _paper_dir(paper_id) / "manifest.json"
    if not manifest.exists():
        return None
    return Paper.model_validate_json(manifest.read_text())


def read_queue() -> list[str]:
    if not config.QUEUE_FILE.exists():
        return []
    data = json.loads(config.QUEUE_FILE.read_text())
    return list(data.get("paper_ids", []))


def write_queue(paper_ids: list[str]) -> None:
    config.QUEUE_FILE.parent.mkdir(parents=True, exist_ok=True)
    config.QUEUE_FILE.write_text(json.dumps({"paper_ids": paper_ids}, indent=2) + "\n")
