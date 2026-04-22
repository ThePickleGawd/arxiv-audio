"""Fetch an arXiv paper's HTML, split into canonical sections, write staging files.

Usage:
    uv run python -m tools.ingest_paper <arxiv-url-or-id> [--paper-id <slug>]

Writes to staging/papers/<paper-id>/:
    source.md       - cleaned sectioned text for Claude to turn into a script
    manifest.json   - stub manifest (durations filled in later by `publish`)
"""
from __future__ import annotations

import argparse
import json
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import httpx
from bs4 import BeautifulSoup

from app import config
from app.synthesis import build_empty_synthesis

ARXIV_ID_RE = re.compile(r"(\d{4}\.\d{4,5})(?:v\d+)?")

# Loose alias table -> canonical section slug. Papers that don't fit the
# standard ML layout get whichever bucket is closest; anything unmatched
# (acknowledgements, references, appendix) is dropped.
SECTION_ALIASES = {
    "abstract": "abstract",
    "introduction": "introduction",
    "intro": "introduction",
    "related work": "related_work",
    "background": "related_work",
    "prior work": "related_work",
    "preliminaries": "related_work",
    "methodology": "method",
    "methods": "method",
    "method": "method",
    "approach": "method",
    "model": "method",
    "our approach": "method",
    "experiments": "experiments",
    "experimental results": "experiments",
    "results": "experiments",
    "evaluation": "experiments",
    "conclusion": "conclusion",
    "conclusions": "conclusion",
    "discussion": "conclusion",
    "future work": "conclusion",
}


@dataclass
class RawSection:
    title: str
    slug: str
    text: str


def arxiv_id_from(s: str) -> str:
    m = ARXIV_ID_RE.search(s)
    if not m:
        raise ValueError(f"no arxiv id found in: {s!r}")
    return m.group(1)


def fetch_html(arxiv_id: str) -> str:
    url = f"https://arxiv.org/html/{arxiv_id}"
    r = httpx.get(url, follow_redirects=True, timeout=30.0)
    r.raise_for_status()
    return r.text


def _normalize_heading(t: str) -> str:
    # "3 Method" -> "Method"; "3.1 Selective..." -> "Selective..."
    return re.sub(r"^\s*\d+(\.\d+)*\s+", "", t).strip()


def _canonical_slug(heading: str) -> str | None:
    key = _normalize_heading(heading).lower().rstrip(".:")
    return SECTION_ALIASES.get(key)


def parse_sections(html: str) -> tuple[str, list[str], list[RawSection]]:
    """Return (title, authors, sections) from an arxiv.org/html/<id> document."""
    soup = BeautifulSoup(html, "lxml")

    title_el = soup.select_one("h1.ltx_title_document") or soup.find("title")
    title = title_el.get_text(" ", strip=True) if title_el else "(untitled)"

    authors = [a.get_text(" ", strip=True) for a in soup.select(".ltx_personname")]

    sections: list[RawSection] = []

    abstract_el = soup.select_one(".ltx_abstract")
    if abstract_el:
        text = abstract_el.get_text(" ", strip=True)
        text = re.sub(r"^abstract\s*[:\.]?\s*", "", text, flags=re.I)
        sections.append(RawSection(title="Abstract", slug="abstract", text=text))

    for sec in soup.select("section.ltx_section"):
        heading = sec.find(["h2", "h3"])
        if not heading:
            continue
        raw_title = heading.get_text(" ", strip=True)
        slug = _canonical_slug(raw_title)
        if slug is None:
            continue
        heading.decompose()
        text = sec.get_text(" ", strip=True)
        sections.append(RawSection(title=_normalize_heading(raw_title), slug=slug, text=text))

    return title, authors, sections


def _slugify(title: str) -> str:
    base = re.sub(r"[^a-zA-Z0-9]+", "-", title.lower()).strip("-")
    return base[:40]


def _write_source_md(paper_dir: Path, title: str, authors: list[str], sections: list[RawSection]) -> None:
    lines = [f"# {title}", ""]
    if authors:
        lines.append(f"_Authors: {', '.join(authors)}_")
        lines.append("")
    for s in sections:
        lines.append(f"## {s.title}")
        lines.append("")
        lines.append(s.text)
        lines.append("")
    (paper_dir / "source.md").write_text("\n".join(lines))


def _write_stub_manifest(
    paper_dir: Path,
    paper_id: str,
    arxiv_id: str,
    title: str,
    authors: list[str],
    sections: list[RawSection],
) -> None:
    manifest = {
        "id": paper_id,
        "arxiv_id": arxiv_id,
        "title": title,
        "authors": authors,
        "added_at": datetime.now(timezone.utc).isoformat(),
        "sections": [
            {
                "slug": f"{i+1:02d}_{s.slug}",
                "title": s.title,
                "order": i,
                "duration_s": None,
                "mp3_url": f"/library/papers/{paper_id}/{i+1:02d}_{s.slug}.mp3",
            }
            for i, s in enumerate(sections)
        ],
    }
    (paper_dir / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")


def _write_scaffold_files(
    paper_dir: Path,
    paper_id: str,
    arxiv_id: str,
    title: str,
    sections: list[RawSection],
) -> None:
    section_records = [
        {
            "slug": f"{i+1:02d}_{section.slug}",
            "title": section.title,
        }
        for i, section in enumerate(sections)
    ]
    synthesis = build_empty_synthesis(
        paper_id=paper_id,
        arxiv_id=arxiv_id,
        title=title,
        sections=section_records,
    )
    (paper_dir / "alphaxiv.overview.md").write_text("")
    (paper_dir / "alphaxiv.full.md").write_text("")
    (paper_dir / "synthesis.json").write_text(
        json.dumps(synthesis.model_dump(), indent=2) + "\n"
    )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("source", help="arxiv URL or ID (e.g. 2312.00752)")
    ap.add_argument("--paper-id", default=None, help="override derived paper_id")
    args = ap.parse_args()

    arxiv_id = arxiv_id_from(args.source)
    html = fetch_html(arxiv_id)
    title, authors, sections = parse_sections(html)
    if not sections:
        raise SystemExit(
            f"no recognizable sections extracted from {arxiv_id} — "
            "the HTML version may not exist yet. check arxiv.org/html/<id>."
        )

    paper_id = args.paper_id or f"{arxiv_id}-{_slugify(title)}"
    paper_dir = config.STAGING_PAPERS_DIR / paper_id
    paper_dir.mkdir(parents=True, exist_ok=True)
    _write_source_md(paper_dir, title, authors, sections)
    _write_stub_manifest(paper_dir, paper_id, arxiv_id, title, authors, sections)
    _write_scaffold_files(paper_dir, paper_id, arxiv_id, title, sections)
    print(paper_dir)


if __name__ == "__main__":
    main()
