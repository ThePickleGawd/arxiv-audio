"""Minimal on-disk scaffold for paper reading and synthesis artifacts."""
from __future__ import annotations

from pydantic import BaseModel


class UISummary(BaseModel):
    abstract: str = ""
    section_previews: list[dict[str, str]]


class AudioSection(BaseModel):
    slug: str
    title: str
    script: str = ""


class AudioSynthesis(BaseModel):
    voice: str = "Narrator"
    sections: list[AudioSection]


class PaperSynthesis(BaseModel):
    schema_version: str = "paper-synthesis-v1"
    paper_id: str
    arxiv_id: str
    title: str
    ui: UISummary
    audio: AudioSynthesis


def build_empty_synthesis(
    paper_id: str,
    arxiv_id: str,
    title: str,
    sections: list[dict[str, str]],
) -> PaperSynthesis:
    return PaperSynthesis(
        paper_id=paper_id,
        arxiv_id=arxiv_id,
        title=title,
        ui=UISummary(
            section_previews=[
                {
                    "slug": section["slug"],
                    "title": section["title"],
                    "preview": "",
                }
                for section in sections
            ],
        ),
        audio=AudioSynthesis(
            sections=[
                AudioSection(slug=section["slug"], title=section["title"])
                for section in sections
            ]
        ),
    )
