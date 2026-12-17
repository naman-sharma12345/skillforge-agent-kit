---
name: release-notes
description: Use when turning commits/PRs into release notes or a changelog users will actually read.
category: Writing
tags: release,changelog,communication
---

# Release Notes

Use when turning commits/PRs into release notes or a changelog users will actually read.

## Workflow

1. Group by user impact: new, improved, fixed, breaking — not by commit order.
2. Translate internal jargon into outcomes users care about.
3. Call out breaking changes and migration steps at the top.
4. Link PRs/issues for depth; keep the notes themselves scannable.
5. Thank contributors by name where the project does so.

## Guardrails

- Never bury a breaking change.
- Do not invent features or fixes not in the diff.
- Keep version, date and upgrade path explicit.

## Output

User-facing release notes with breaking changes front and centre.

## Example prompt

> Draft release notes for v2.4 from these merged PRs.
