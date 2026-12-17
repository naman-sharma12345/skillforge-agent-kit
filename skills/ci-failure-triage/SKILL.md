---
name: ci-failure-triage
description: Use when CI is red and you need to know whether it is the code, the tests, or the infrastructure.
category: DevOps
tags: ci,github-actions,debugging
---

# CI Failure Triage

Use when CI is red and you need to know whether it is the code, the tests, or the infrastructure.

## Workflow

1. Read the first real error in the log, not the last cascade failure.
2. Check whether the same commit passed before and what changed (code, deps, runner, secrets).
3. Reproduce the failing step locally with the same command and versions.
4. Classify: real bug, flaky test, dependency break, infra/quota, or config drift.
5. Fix the cause; if infra, document evidence before re-running.

## Guardrails

- Do not just re-run until green and call it fixed.
- Never print secrets from CI logs.
- Pin actions/dependencies when drift caused the failure.

## Output

A classified cause, a fix, and evidence CI is green for the right reason.

## Example prompt

> CI went red on main after the dependency update — triage it.
