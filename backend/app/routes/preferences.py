"""Append-only event log for listener reactions (skip / boring / replay / ...).

Consumed later by recommendation + memory skills to compile preferences.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone

from fastapi import APIRouter
from pydantic import BaseModel

from .. import config

router = APIRouter(tags=["preferences"])


class Event(BaseModel):
    paper_id: str
    section: str | None = None          # e.g. "03_method"
    type: str                            # "play" | "skip_section" | "skip_paper" | "boring" | "replay" | "finished"
    position_s: float | None = None     # offset within section when event fired
    note: str | None = None


@router.post("/preferences/events")
def append_event(event: Event) -> dict:
    config.EVENTS_FILE.parent.mkdir(parents=True, exist_ok=True)
    record = {"ts": datetime.now(timezone.utc).isoformat()} | event.model_dump()
    with config.EVENTS_FILE.open("a") as f:
        f.write(json.dumps(record) + "\n")
    return {"ok": True}
