---
name: feature-implementation
description: Use when implementing a new feature or endpoint in an existing codebase, from a ticket, spec or user request.
category: Coding
tags: coding,feature,tests
---

# Feature Implementation

Use when implementing a new feature or endpoint in an existing codebase, from a ticket, spec or user request.

## Workflow

1. Restate the requirement in one sentence and list explicit non-goals before touching code.
2. Explore the codebase first: find the closest existing feature and mirror its patterns, naming and error handling.
3. Write a failing test (or a reproduction script) that captures the new behaviour.
4. Implement the smallest change that makes the test pass; resist drive-by refactors.
5. Run the full relevant test suite, linter and type checker; fix what you broke.
6. Summarise the change, files touched, and how to verify it manually.

## Guardrails

- Never invent APIs, config keys or env vars — check the code or docs.
- Do not change public interfaces unless the task requires it; call it out if you must.
- Keep secrets out of code, tests and commit messages.

## Output

A working feature with tests, plus a short verification summary.

## Example prompt

> Implement password-reset email flow following the existing auth patterns, with tests.
