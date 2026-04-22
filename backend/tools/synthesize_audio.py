"""Run TTS on every section script in a paper dir.

Usage:
    uv run python -m tools.synthesize_audio <paper-dir> [--engine say|vibevoice]

Reads:   <paper-dir>/NN_section.script.json   {"script": "...", "speaker": "Narrator"}
Writes:  <paper-dir>/NN_section.mp3
         <paper-dir>/NN_section.json          {"duration_s": ..., "sample_rate": ..., "engine": ...}
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path


def _encode_mp3(wav_path: Path, mp3_path: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(wav_path),
         "-codec:a", "libmp3lame", "-q:a", "3", str(mp3_path)],
        check=True,
        capture_output=True,
    )


def _section_stem(script_path: Path) -> Path:
    # Strip ".script.json" => "NN_section"
    return script_path.parent / script_path.name.removesuffix(".script.json")


def synthesize_section(script_path: Path, engine: str) -> None:
    data = json.loads(script_path.read_text())
    text = data["script"]
    stem = _section_stem(script_path)
    wav_out = stem.with_suffix(".wav")
    mp3_out = stem.with_suffix(".mp3")
    meta_out = stem.with_suffix(".json")

    if engine == "say":
        from tts import say_engine
        result = say_engine.synthesize(text, wav_out)
    elif engine == "vibevoice":
        from tts import vibevoice_engine
        result = vibevoice_engine.synthesize_to_wav(text, wav_out)
    else:
        raise ValueError(f"unknown engine: {engine}")

    _encode_mp3(wav_out, mp3_out)
    wav_out.unlink()

    meta_out.write_text(json.dumps({
        "duration_s": result.duration_s,
        "sample_rate": result.sample_rate,
        "engine": engine,
    }, indent=2) + "\n")
    print(f"✓ {mp3_out.name}  ({result.duration_s:.1f}s, {engine})")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("paper_dir", type=Path)
    ap.add_argument(
        "--engine",
        choices=["say", "vibevoice"],
        default="say",
        help="say = macOS built-in (fast stub for iterating on the pipeline); "
             "vibevoice = VibeVoice-1.5B on MPS",
    )
    args = ap.parse_args()

    scripts = sorted(args.paper_dir.glob("*.script.json"))
    if not scripts:
        raise SystemExit(f"no *.script.json files in {args.paper_dir}")
    for s in scripts:
        synthesize_section(s, args.engine)


if __name__ == "__main__":
    main()
