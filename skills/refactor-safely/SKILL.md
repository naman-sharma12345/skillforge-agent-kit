---
name: refactor-safely
description: Use when restructuring code without changing behaviour: extracting modules, renaming, removing duplication or paying down tech debt.
category: Coding
tags: refactor,cleanup,tests
---

# Refactor Safely

Use when restructuring code without changing behaviour: extracting modules, renaming, removing duplication or paying down tech debt.

## Workflow

1. Pin current behaviour with tests first; if coverage is thin, add characterisation tests around the area you will touch.
2. Make one mechanical change at a time and re-run tests between steps.
3. Prefer moves/renames over rewrites; keep diffs reviewable.
4. Delete dead code only when you can prove it is unreachable (search callers, check dynamic dispatch).
5. Finish with a before/after summary and the exact test commands you ran.

## Guardrails

- Behaviour must not change — if a test needs updating, justify why in the summary.
- Do not reformat whole files you did not otherwise touch.
- Stop and ask if the refactor grows beyond the agreed scope.

## Output

Same behaviour, cleaner structure, green tests, reviewable diff.

## Example prompt

> Extract the billing calculations from the 900-line controller into a service, behaviour unchanged.
