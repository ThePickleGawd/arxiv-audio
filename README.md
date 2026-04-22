# arxiv-audio

Turn arXiv papers into dense, PhD-level audio summaries you can listen to on a walk.

This repo is a small personal pipeline with two halves: a Python backend that ingests papers, generates per-section audio assets, and serves a local library; and a lightweight mobile-first frontend that plays those summaries as a PWA. The output library is file-based, so each paper ends up as a folder with source text, section scripts, audio files, metadata, and queue state that the frontend reads through the backend's `/api` and `/library` routes.

The intended flow is simple: ingest a paper, write the section scripts, synthesize audio, publish it into the library, then open the player from your phone over Tailscale. Synthesis uses [Voxtral-4B-TTS-2603](https://huggingface.co/mistralai/Voxtral-4B-TTS-2603) on Apple Silicon via the [MLX community port](https://huggingface.co/mlx-community/Voxtral-4B-TTS-2603-mlx-bf16). Pick from 5 English presets (`casual_male`, `casual_female`, `cheerful_female`, `neutral_male`, `neutral_female`) — `neutral_male` is the default narrator.

## Usage

### Setup

```bash
cd backend
uv sync
```

### Process a paper

```bash
# 1. Ingest the paper into the library
uv run python -m tools.ingest_paper https://arxiv.org/abs/2312.00752

# 2. Write NN_section.script.json files for the new paper
#    (done manually in Claude Code from source.md)

# 3. Synthesize audio (first run downloads ~8 GB of MLX bf16 weights)
uv run python -m tools.synthesize_audio library/papers/<paper-id>
#    Optional: --voice cheerful_female (or any of the 5 English presets)

# 4. Publish the paper into queue.json and finalize metadata
uv run python -m tools.publish library/papers/<paper-id>
```

### Run the player

```bash
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open the app from your phone through [Tailscale](https://tailscale.com/) so the PWA can reach the backend and cache audio for offline listening.
