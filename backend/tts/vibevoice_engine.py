"""VibeVoice-1.5B inference on Apple Silicon (MPS).

Uses the community fork at https://github.com/vibevoice-community/VibeVoice
(the original Microsoft repo was taken down; community fork tracks the same
weights on HuggingFace at microsoft/VibeVoice-1.5B).

First run downloads ~3-5 GB of weights to the HF cache. Subsequent runs are
in-process; the model stays loaded between calls within the same Python
process.

Voice cloning: VibeVoice doesn't ship with a curated voice library — every
synth needs a short reference WAV of the voice you want to clone. Drop one at
`backend/tts/voices/default.wav` (5-15s, 24kHz mono, clean speech).

Smoke-test:
    uv run python -m tts.vibevoice_engine --smoke-test

If the imports below break after a fork update, inspect the fork's
`demo/inference_from_file.py` for the current entry points.
"""
from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

log = logging.getLogger(__name__)

_VOICES_DIR = Path(__file__).parent / "voices"
_DEFAULT_VOICE = _VOICES_DIR / "default.wav"
_MODEL_ID = "microsoft/VibeVoice-1.5B"

_model = None
_processor = None


@dataclass
class Result:
    duration_s: float
    sample_rate: int


def _device() -> str:
    if torch.backends.mps.is_available():
        return "mps"
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


def _load():
    global _model, _processor
    if _model is not None:
        return _model, _processor

    # Deferred imports so merely loading this module doesn't pull torch weights
    # in contexts that only need `say_engine` (smoke tests, unit tests, etc).
    from vibevoice.modular.modeling_vibevoice_inference import (
        VibeVoiceForConditionalGenerationInference,
    )
    from vibevoice.processor.vibevoice_processor import VibeVoiceProcessor

    dev = _device()
    log.info("loading %s on %s", _MODEL_ID, dev)

    _processor = VibeVoiceProcessor.from_pretrained(_MODEL_ID)
    _model = VibeVoiceForConditionalGenerationInference.from_pretrained(
        _MODEL_ID,
        # fp16 is unstable on MPS for audio diffusion models; stay in fp32 on Mac.
        torch_dtype=torch.float32,
    ).to(dev)
    _model.eval()
    return _model, _processor


def synthesize_to_wav(
    text: str,
    wav_out: Path,
    voice_ref: Path | None = None,
    speaker_name: str = "Narrator",
) -> Result:
    voice_ref = voice_ref or _DEFAULT_VOICE
    if not voice_ref.exists():
        raise FileNotFoundError(
            f"reference voice {voice_ref} missing.\n"
            "Drop a 5-15s 24kHz mono WAV at backend/tts/voices/default.wav — "
            "any clean speech clip of the voice you want to clone."
        )

    model, processor = _load()
    dev = _device()

    # Single-speaker script format: "<Name>: <line>"
    script = f"{speaker_name}: {text}"

    inputs = processor(
        text=[script],
        voice_samples=[[str(voice_ref)]],
        padding=True,
        return_tensors="pt",
    ).to(dev)

    with torch.inference_mode():
        outputs = model.generate(
            **inputs,
            tokenizer=processor.tokenizer,
            cfg_scale=1.3,
            max_new_tokens=None,
        )

    # The community fork exposes generated audio on `speech_outputs`. Signature
    # has drifted between revisions; if this attr name changes, adjust here.
    audio = outputs.speech_outputs[0].detach().cpu().float().numpy().squeeze()
    if audio.ndim > 1:
        audio = audio.mean(axis=0)
    audio = np.clip(audio, -1.0, 1.0).astype(np.float32)

    sr = 24000
    sf.write(str(wav_out), audio, sr, subtype="PCM_16")
    return Result(duration_s=len(audio) / sr, sample_rate=sr)


def smoke_test() -> None:
    import tempfile
    logging.basicConfig(level=logging.INFO)
    out = Path(tempfile.gettempdir()) / "vibevoice_smoketest.wav"
    r = synthesize_to_wav("This is a smoke test of vibe voice on Apple silicon.", out)
    print(f"ok - wrote {out} ({r.duration_s:.2f}s @ {r.sample_rate}Hz)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--smoke-test", action="store_true")
    args = ap.parse_args()
    if args.smoke_test:
        smoke_test()
    else:
        ap.print_help()
