"""Finalize manifest.json with real audio durations and add to queue.json.

Usage:
    uv run python -m tools.publish <staging-paper-dir> [--no-queue]
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import shutil

from app import config, library


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("paper_dir", type=Path, help="staging paper dir to publish")
    ap.add_argument("--no-queue", action="store_true", help="don't append to queue.json")
    args = ap.parse_args()

    manifest_path = args.paper_dir / "manifest.json"
    if not manifest_path.exists():
        raise SystemExit(f"no manifest.json in {args.paper_dir}; run ingest_paper first")

    manifest = json.loads(manifest_path.read_text())
    updated = 0
    for s in manifest["sections"]:
        meta = args.paper_dir / f"{s['slug']}.json"
        if meta.exists():
            s["duration_s"] = json.loads(meta.read_text())["duration_s"]
            updated += 1

    synthesis_path = args.paper_dir / "synthesis.json"
    if synthesis_path.exists():
        synthesis = json.loads(synthesis_path.read_text())
        manifest["abstract"] = synthesis.get("ui", {}).get("abstract", "")
        previews = {
            item["slug"]: item.get("preview", "")
            for item in synthesis.get("ui", {}).get("section_previews", [])
        }
        for section in manifest["sections"]:
            section["preview"] = previews.get(section["slug"], section.get("preview", ""))
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")

    target_dir = config.PAPERS_DIR / manifest["id"]
    if target_dir.exists():
        raise SystemExit(f"target already exists in library: {target_dir}")

    if not args.no_queue:
        q = library.read_queue()
        if manifest["id"] not in q:
            q.append(manifest["id"])
            library.write_queue(q)

    target_dir.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(args.paper_dir), str(target_dir))

    print(
        f"✓ published {manifest['id']} -> {target_dir}  "
        f"({updated}/{len(manifest['sections'])} sections have audio)"
    )


if __name__ == "__main__":
    main()
