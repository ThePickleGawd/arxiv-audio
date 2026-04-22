"""Compile synthesis.json into script files and manifest UI fields.

Usage:
    uv run python -m tools.compile_synthesis <staging-paper-dir>
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("paper_dir", type=Path)
    args = ap.parse_args()

    synthesis_path = args.paper_dir / "synthesis.json"
    manifest_path = args.paper_dir / "manifest.json"
    if not synthesis_path.exists():
        raise SystemExit(f"no synthesis.json in {args.paper_dir}")
    if not manifest_path.exists():
        raise SystemExit(f"no manifest.json in {args.paper_dir}")

    synthesis = json.loads(synthesis_path.read_text())
    manifest = json.loads(manifest_path.read_text())

    previews = {
        item["slug"]: item.get("preview", "")
        for item in synthesis["ui"]["section_previews"]
    }
    audio_sections = {
        item["slug"]: item
        for item in synthesis["audio"]["sections"]
    }
    speaker = synthesis["audio"].get("voice", "neutral_male")

    manifest["abstract"] = synthesis["ui"].get("abstract", "")
    for section in manifest["sections"]:
        section["preview"] = previews.get(section["slug"], "")
        audio_section = audio_sections.get(section["slug"])
        if audio_section is None:
            raise SystemExit(f"missing audio section for {section['slug']} in synthesis.json")
        script_path = args.paper_dir / f"{section['slug']}.script.json"
        script_path.write_text(
            json.dumps(
                {
                    "script": audio_section.get("script", ""),
                    "speaker": speaker,
                },
                indent=2,
            )
            + "\n"
        )

    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"✓ compiled synthesis for {manifest['id']}")


if __name__ == "__main__":
    main()
