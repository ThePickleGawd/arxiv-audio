"""Finalize manifest.json with real audio durations and add to queue.json.

Usage:
    uv run python -m tools.publish <paper-dir> [--no-queue]
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from app import library


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("paper_dir", type=Path)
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
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")

    if not args.no_queue:
        q = library.read_queue()
        if manifest["id"] not in q:
            q.append(manifest["id"])
            library.write_queue(q)

    print(f"✓ published {manifest['id']}  ({updated}/{len(manifest['sections'])} sections have audio)")


if __name__ == "__main__":
    main()
