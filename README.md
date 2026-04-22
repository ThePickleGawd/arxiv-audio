# arxiv-audio

Personal webapp that turns arXiv papers into PhD-level audio summaries for 30-min walks.

## Layout

- `backend/` — FastAPI player server + Python CLI tools (arXiv ingest, TTS synthesis, library publishing). Managed with `uv`.
- `frontend/` — Vite + React PWA (TBD, designed against the library format below).
- `library/` — user data. Auto-created on first run. Gitignored.

## Library format (contract between backend and frontend)

```
library/
├── queue.json                         # ordered list of paper_ids
├── preferences/
│   └── events.jsonl                   # append-only log of skip/boring/replay events
└── papers/
    └── 2312.00752-mamba/
        ├── manifest.json              # title, authors, arxiv_id, sections[]
        ├── source.md                  # cleaned sectioned text (ingest output)
        ├── cover.webp                 # optional, for Media Session artwork
        ├── 01_abstract.script.json    # script text (Claude-authored)
        ├── 01_abstract.mp3            # synthesized audio (TTS output)
        ├── 01_abstract.json           # {duration_s, sample_rate, engine}
        ├── 02_introduction.script.json
        ├── 02_introduction.mp3
        └── ...
```

Any tool that writes this layout integrates. The frontend reads it via the backend's `/api` and `/library` routes.

## Per-paper workflow

1. **Ingest** — `uv run python -m tools.ingest_paper <arxiv-url>` → fetches the ar5iv HTML, splits into canonical sections, writes `source.md` + stub `manifest.json`.
2. **Script** — Claude Code itself reads `source.md` and writes one `NN_section.script.json` per section (PhD-level monologue, tone/depth knobs, assumed-knowledge injection). No separate LLM API call needed.
3. **Synthesize** — `uv run python -m tools.synthesize_audio <paper-dir>` → renders each script through VibeVoice-1.5B, writes MP3s + per-section metadata.
4. **Publish** — `uv run python -m tools.publish <paper-dir>` → finalizes `manifest.json` with real durations, appends to `queue.json`.
5. **Listen** — phone opens the player over Tailscale; service worker caches audio for the walk.

## TTS

[VibeVoice-1.5B](https://huggingface.co/microsoft/VibeVoice-1.5B) (Microsoft, community fork at [vibevoice-community/VibeVoice](https://github.com/vibevoice-community/VibeVoice)). Runs on Apple Silicon via MPS. Voice-cloning-style: drop a 5-15s reference WAV at `backend/tts/voices/default.wav` and all synth reuses that voice. `tts/say_engine.py` is a stub fallback so the pipeline runs end-to-end before the model weights land.

## Quick start

```bash
cd backend
uv sync

# smoke-test with macOS `say` (instant, terrible quality)
uv run python -m tools.ingest_paper https://arxiv.org/abs/2312.00752
# ... Claude authors NN_section.script.json files ...
uv run python -m tools.synthesize_audio library/papers/<paper-id> --engine say
uv run python -m tools.publish library/papers/<paper-id>

# real TTS (first run pulls ~3-5GB of weights)
uv run python -m tts.vibevoice_engine --smoke-test
uv run python -m tools.synthesize_audio library/papers/<paper-id> --engine vibevoice

# serve player + library to phone
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Expose to phone via [Tailscale](https://tailscale.com/) — no port-forwarding, HTTPS for free, Media Session API works.

## Status

**v0** — ingest → script (via Claude Code) → synthesize → web player with Media Session API. Memory, recommendation feeds, and voice commands are explicitly deferred.
