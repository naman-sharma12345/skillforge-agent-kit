---
name: pr-description
description: Use when writing or improving a pull request title and description from a diff.
category: Review
tags: pr,docs,communication
---

# PR Description Writer

Use when writing or improving a pull request title and description from a diff.

## Workflow

1. Summarise the why first, then the what, in the first three lines.
2. List behaviour changes, migrations, config changes and risks explicitly.
3. Add a test plan: commands run, manual checks, screenshots for UI.
4. Link the issue and note anything deliberately left out.
5. Keep it scannable: headings, bullets, no wall of text.

## Guardrails

- Never claim tests passed that were not run.
- Do not hide breaking changes in the middle of the description.
- Match the repo's PR template if one exists.

## Output

A reviewer-ready PR description that earns a fast, confident review.

## Example prompt

> Write the PR description for this diff adding rate limiting.
