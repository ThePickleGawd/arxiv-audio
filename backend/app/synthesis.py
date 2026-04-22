"""Minimal on-disk scaffold for paper reading and synthesis artifacts."""
from __future__ import annotations

from pydantic import BaseModel, Field


class SectionPreview(BaseModel):
    slug: str
    title: str
    preview: str = ""


class UISummary(BaseModel):
    abstract: str = ""
    section_previews: list[SectionPreview]


class AudioSection(BaseModel):
    slug: str
    title: str
    goal: str = ""
    key_points: list[str] = Field(default_factory=list)
    visual_anchors: list[str] = Field(default_factory=list)
    script: str = ""


class AudioSynthesis(BaseModel):
    voice: str = "neutral_male"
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
                SectionPreview(slug=section["slug"], title=section["title"])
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
