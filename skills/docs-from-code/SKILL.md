---
name: docs-from-code
description: Use when generating or updating documentation from source code, schemas or CLI help output.
category: Writing
tags: docs,api,examples
---

# Docs From Code

Use when generating or updating documentation from source code, schemas or CLI help output.

## Workflow

1. Extract the real surface: commands, flags, endpoints, types, defaults.
2. Generate reference material from source of truth, then hand-write the explanations around it.
3. Include one minimal and one realistic example per feature.
4. Mark deprecated items and their replacements.
5. Add a check (CI or script) so docs drift gets caught next time.

## Guardrails

- Generated docs still need a human read-through.
- Examples must compile/run against the current version.
- Do not document private internals as public API.

## Output

Accurate reference docs that match the code, with runnable examples.

## Example prompt

> Generate CLI reference docs from the --help output and source.
