"""Voxtral-4B-TTS-2603 inference on Apple Silicon via mlx-audio.

Mistral's official inference path is vLLM (CUDA-only). The Apple Silicon path
goes through the MLX community port at
`mlx-community/Voxtral-4B-TTS-2603-mlx-bf16` plus the upstream `mlx-audio`
package (pypi 0.2.10 doesn't include Voxtral yet — must install from git).

No voice cloning in this port: pick from 20 preset names. English options:
`casual_male`, `casual_female`, `cheerful_female`, `neutral_male`,
`neutral_female`. Default `neutral_male` for a PhD-narrator vibe.

First run downloads ~8 GB of bf16 weights to the HF cache.

Smoke-test:
    uv run python -m tts.voxtral_engine --smoke-test
"""
from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf

log = logging.getLogger(__name__)

_MODEL_ID = "mlx-community/Voxtral-4B-TTS-2603-mlx-bf16"
ENGLISH_VOICES = (
    "casual_male",
    "casual_female",
    "cheerful_female",
    "neutral_male",
    "neutral_female",
)
DEFAULT_VOICE = "neutral_male"
_SAMPLE_RATE = 24000

_model = None


@dataclass
class Result:
    duration_s: float
    sample_rate: int


def _load():
    global _model
    if _model is not None:
        return _model
    from mlx_audio.tts.utils import load
    log.info("loading %s", _MODEL_ID)
    _model = load(_MODEL_ID)
    return _model


def synthesize_to_wav(
    text: str,
    wav_out: Path,
    voice: str = DEFAULT_VOICE,
) -> Result:
    model = _load()

    chunks: list[np.ndarray] = []
    sr = _SAMPLE_RATE
    for result in model.generate(text=text, voice=voice):
        sr = getattr(result, "sample_rate", sr)
        chunks.append(np.array(result.audio, copy=False))

    audio = np.concatenate(chunks).astype(np.float32)
    audio = np.clip(audio, -1.0, 1.0)
    sf.write(str(wav_out), audio, sr, subtype="PCM_16")
    return Result(duration_s=len(audio) / sr, sample_rate=sr)


def smoke_test() -> None:
    import tempfile
    logging.basicConfig(level=logging.INFO)
    out = Path(tempfile.gettempdir()) / "voxtral_smoketest.wav"
    r = synthesize_to_wav("This is a smoke test of Voxtral TTS on Apple Silicon.", out)
    print(f"ok - wrote {out} ({r.duration_s:.2f}s @ {r.sample_rate}Hz)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--smoke-test", action="store_true")
    args = ap.parse_args()
    if args.smoke_test:
        smoke_test()
    else:
        ap.print_help()
