---
name: paper-synthesis
description: Use after a paper has been read and understood to create app-ready PhD-level synthesis for TTS and concise paper descriptions. Covers section-by-section audio writing, UI description fields, and a standard output format aligned with this repo's app flow.
---

# Paper Synthesis

Use this skill after the paper content is already available from alphaXiv, arXiv HTML, or other readable source.

This skill produces two things:

- a precise, engaging audio synthesis for TTS
- concise UI description fields that fit the app

Read [references/output-contract.md](references/output-contract.md) before writing outputs.

## Goals

The synthesis should be:

- technically specific
- motivated by the paper's actual problem
- grounded in what the paper really claims
- easy to visualize while walking
- structured enough to wire into the app without another rewrite

## Audio requirements

The audio must:

- avoid flowery language
- avoid vague praise and filler
- state the contribution clearly
- explain how it builds on or departs from prior work
- make the method mentally visualizable
- preserve important details instead of washing them out
- stay engaging by tracking the paper's motivation and stakes

## Description requirements

The description must:

- be concise
- be motivating
- stay grounded in the paper
- fit the app fields, especially abstract and section previews

## Writing workflow

1. Start from the paper-reading notes, not from the raw PDF unless necessary.

2. Write the UI description first.
   This forces the paper's core motivation and contribution to be crisp.

3. Write audio section plans next.
   For each canonical section, decide:
   - what the listener should understand after the section
   - which details are essential
   - what mental picture or process should be easy to visualize

4. Write the TTS script last.
   Each section should sound like a sharp PhD colleague explaining the paper during a walk.

## Section guidance

### Abstract

Answer:

- what is the problem
- what is the main claim
- why should the listener care

### Introduction

Answer:

- what is broken or missing in the status quo
- what makes the problem hard
- what target the paper is actually aiming at

### Related Work

Answer:

- what prior line of work matters most
- what this paper inherits from it
- what this paper changes or adds

Do not turn this into a citation dump.

### Method

Answer:

- what the core mechanism is
- what goes in
- what happens to it
- what comes out
- which design choices are load-bearing

### Experiments

Answer:

- what was tested
- against which baselines
- on what data or benchmarks
- what the strongest results were
- what failed or was only partially convincing

### Conclusion

Answer:

- what the real takeaway is
- what would generalize
- what should still be viewed cautiously

## Output rule

Always emit content in the standard format from [references/output-contract.md](references/output-contract.md).

If the user only asked for prose, you may also present prose, but still structure your internal output around that contract.

