---
name: systematic-debugging
description: Use when a bug, crash or wrong output needs a root cause, not a guess.
category: Debugging
tags: debugging,bug,root-cause
---

# Systematic Debugging

Use when a bug, crash or wrong output needs a root cause, not a guess.

## Workflow

1. Reproduce the failure reliably first; write down exact steps, inputs and environment.
2. Shrink the reproduction to the smallest case that still fails.
3. Form one hypothesis at a time and design an experiment that could prove it wrong.
4. Bisect with logs, git history or feature flags instead of reading everything.
5. Fix the root cause, add a regression test, then check nearby code for the same bug class.

## Guardrails

- Do not shotgun-fix: one change per experiment.
- Never silence an error to make the symptom disappear.
- If you cannot reproduce it, say so and list what evidence would help.

## Output

Root cause, minimal fix, regression test, and what else you checked.

## Example prompt

> Users intermittently get logged out after deploy — find out why.
