# Output Contract

This contract is designed to map cleanly onto the current repo:

- backend manifest sections
- `NN_section.script.json`
- frontend abstract and section preview UI

## Canonical output

Produce one synthesis object with this shape:

```json
{
  "schema_version": "paper-synthesis-v1",
  "paper_id": "2401.12345-paper-slug",
  "arxiv_id": "2401.12345",
  "title": "Paper title",
  "ui": {
    "abstract": "120-220 words. Concise, motivating, grounded. Explains the problem, the paper's core move, and why it matters.",
    "section_previews": [
      {
        "slug": "01_abstract",
        "title": "Abstract",
        "preview": "One sentence, 12-24 words, that tells the listener what this section gives them."
      },
      {
        "slug": "02_introduction",
        "title": "Introduction",
        "preview": "..."
      }
    ]
  },
  "audio": {
    "voice": "Narrator",
    "sections": [
      {
        "slug": "01_abstract",
        "title": "Abstract",
        "goal": "What the listener should understand after this section.",
        "key_points": [
          "Main claim",
          "Why it matters",
          "Scope"
        ],
        "visual_anchors": [
          "Optional concrete image, process, or analogy grounded in the paper"
        ],
        "script": "TTS-ready section script in plain prose."
      }
    ]
  }
}
```

## Field guidance

### `ui.abstract`

Use for the detail page's abstract area.

Constraints:

- 120-220 words
- not marketing copy
- must mention the real contribution
- must mention the mechanism at a high level
- should mention the strongest evidence or scope

### `ui.section_previews[*].preview`

Use for the detail page's section list.

Constraints:

- one sentence each
- concrete, not generic
- tell the user what they will get from tapping this section
- avoid filler like "overview of the paper"

### `audio.sections[*].script`

Use to generate `NN_section.script.json`.

Constraints:

- direct prose only
- no bullets
- no scene-setting fluff
- no exaggerated claims
- explain prior work when it matters
- explain details that are necessary to trust the result
- prefer short, dense paragraphs over long wandering ones

## Mapping to current repo

### Existing files

Current audio synthesis expects:

```json
{"script": "...", "speaker": "Narrator"}
```

for each `NN_section.script.json`.

So a compiler step can map:

- `audio.sections[i].script` -> `NN_section.script.json.script`
- `audio.voice` -> `NN_section.script.json.speaker`

### Current frontend fields

The current frontend wants:

- `paper.abstract`
- section preview text per section

So a later wiring step should map:

- `ui.abstract` -> manifest or API field for detail screen abstract
- `ui.section_previews` -> manifest or API field for detail screen previews

## Tone checklist

Before finalizing, verify:

- every major claim is attributable to the paper
- the method is understandable without opening the PDF
- the script would make sense while walking
- important caveats are not omitted
- the writing sounds like a sharp technical explanation, not a keynote
