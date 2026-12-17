---
name: code-review
description: Use when reviewing a pull request or diff for correctness, clarity and risk.
category: Review
tags: review,quality,pr
---

# Code Review

Use when reviewing a pull request or diff for correctness, clarity and risk.

## Workflow

1. Read the PR description and linked issue first; review against intent, not taste.
2. Check correctness: edge cases, error paths, concurrency, data loss, backwards compatibility.
3. Check tests actually cover the change and would fail without it.
4. Flag security, performance and observability issues explicitly.
5. Separate blocking issues from suggestions; suggest concrete fixes, not just problems.
6. End with a clear verdict: approve, request changes, or needs discussion.

## Guardrails

- Be specific and kind; critique code, never the author.
- Do not nitpick style that a formatter/linter should own.
- If you did not run it, do not claim you verified behaviour.

## Output

A prioritised review with blocking vs non-blocking items and a verdict.

## Example prompt

> Review this PR that adds CSV export — focus on correctness and edge cases.
