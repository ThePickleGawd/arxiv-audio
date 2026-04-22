"""Run TTS on every section script in a paper dir.

Usage:
    uv run python -m tools.synthesize_audio <paper-dir> [--voice <preset>]

Reads:   <paper-dir>/NN_section.script.json   {"script": "...", "speaker": "<voice-preset>"}
Writes:  <paper-dir>/NN_section.mp3
         <paper-dir>/NN_section.json          {"duration_s": ..., "sample_rate": ..., "voice": ...}
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

from tts import voxtral_engine

def _encode_mp3(wav_path: Path, mp3_path: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(wav_path),
         "-codec:a", "libmp3lame", "-q:a", "3", str(mp3_path)],
        check=True,
        capture_output=True,
    )


def _section_stem(script_path: Path) -> Path:
    return script_path.parent / script_path.name.removesuffix(".script.json")


def synthesize_section(script_path: Path, voice: str | None) -> None:
    data = json.loads(script_path.read_text())
    text = data["script"].strip()
    if not text:
        raise SystemExit(f"empty script in {script_path}")
    stem = _section_stem(script_path)
    wav_out = stem.with_suffix(".wav")
    mp3_out = stem.with_suffix(".mp3")
    meta_out = stem.with_suffix(".json")

    chosen_voice = voice or voxtral_engine.DEFAULT_VOICE
    result = voxtral_engine.synthesize_to_wav(text, wav_out, voice=chosen_voice)

    _encode_mp3(wav_out, mp3_out)
    wav_out.unlink()

    meta_out.write_text(json.dumps({
        "duration_s": result.duration_s,
        "sample_rate": result.sample_rate,
        "voice": chosen_voice,
        "engine": "voxtral",
    }, indent=2) + "\n")
    print(f"✓ {mp3_out.name}  ({result.duration_s:.1f}s, voxtral:{chosen_voice})")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("paper_dir", type=Path)
    ap.add_argument("--voice", default=None)
    args = ap.parse_args()

    scripts = sorted(args.paper_dir.glob("*.script.json"))
    if not scripts:
        raise SystemExit(f"no *.script.json files in {args.paper_dir}")
    for s in scripts:
        synthesize_section(s, args.voice)


if __name__ == "__main__":
    main()
