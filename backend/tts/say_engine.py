"""macOS `say` TTS — stub fallback so the full pipeline runs before VibeVoice
weights land. Quality is obviously not for real listening; this exists to let
us iterate on the player / library format with real MP3 files.
"""
from __future__ import annotations

import subprocess
import wave
from dataclasses import dataclass
from pathlib import Path


@dataclass
class Result:
    duration_s: float
    sample_rate: int


def synthesize(text: str, wav_out: Path) -> Result:
    aiff = wav_out.with_suffix(".aiff")
    subprocess.run(["say", "-v", "Daniel", "-o", str(aiff), text], check=True)
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(aiff), "-ar", "24000", "-ac", "1", str(wav_out)],
        check=True,
        capture_output=True,
    )
    aiff.unlink()
    with wave.open(str(wav_out)) as w:
        duration = w.getnframes() / w.getframerate()
        sr = w.getframerate()
    return Result(duration_s=duration, sample_rate=sr)
