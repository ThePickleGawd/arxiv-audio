---
name: alphaxiv-paper-reader
description: Use when the task is to read, explain, summarize, inspect, or analyze an arXiv paper. Trigger on arXiv URLs, alphaXiv URLs, paper IDs, or requests to understand a research paper. Prefer alphaXiv markdown over raw PDFs.
---

# AlphaXiv Paper Reader

Use this skill to read a paper efficiently before doing any synthesis or TTS writing.

## When to use

- The user shares an arXiv URL
- The user shares an alphaXiv URL
- The user gives an arXiv ID
- The user asks for a summary, explanation, critique, or comparison of a paper

## Workflow

1. Extract the canonical arXiv ID.

Accepted inputs:

- `https://arxiv.org/abs/2401.12345`
- `https://arxiv.org/pdf/2401.12345`
- `https://www.alphaxiv.org/overview/2401.12345`
- `2401.12345`
- `2401.12345v2`

2. Read the alphaXiv overview first.

```bash
curl -s "https://www.alphaxiv.org/overview/{PAPER_ID}.md"
```

This is the default reading path. It is faster and usually better than reading a raw PDF.

3. If the overview is too shallow, read the full paper markdown.

```bash
curl -s "https://www.alphaxiv.org/abs/{PAPER_ID}.md"
```

Only do this when the overview is missing crucial detail such as:

- exact mechanism
- important experimental setup
- ablation details
- limitations or caveats
- equations or algorithmic details that matter for the user request

4. Fall back only when necessary.

If alphaXiv returns 404 or does not provide enough detail:

- prefer `arxiv.org/html/{id}` when available
- use the raw PDF last

## What to extract

For each paper, capture:

- the problem the paper is trying to solve
- the main contribution
- how it differs from related work
- the method in operational terms
- the strongest evidence
- the limitations or failure modes
- the concrete reason it matters

## Output default

Prefer this structure in notes or intermediate outputs:

- thesis
- motivation
- contributions
- relation to prior work
- method
- evidence
- caveats

This skill is for reading and extraction, not final TTS prose. If the goal is app-ready audio or description writing, hand off to `paper-synthesis`.

