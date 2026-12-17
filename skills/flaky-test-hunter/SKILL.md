---
name: flaky-test-hunter
description: Use when tests pass locally but fail intermittently in CI, or vice versa.
category: Debugging
tags: tests,flaky,ci
---

# Flaky Test Hunter

Use when tests pass locally but fail intermittently in CI, or vice versa.

## Workflow

1. Collect evidence: failure logs, timestamps, ordering, parallelism and resource limits in CI.
2. Run the suspect test in a loop locally and with shuffled order to reproduce.
3. Check the usual suspects: shared state, time/timezone, randomness without seeds, network, filesystem leftovers, async races.
4. Fix the source of nondeterminism; only quarantine as a last resort, with an issue filed.
5. Prove stability with repeated runs (e.g. 20x) and report the numbers.

## Guardrails

- Never just add retries or sleeps to hide a race.
- Do not delete a flaky test without replacing its coverage.
- Keep the fix in the test or the code — whichever is actually wrong.

## Output

A deterministic test, evidence of repeated green runs, and the root cause.

## Example prompt

> CI fails on checkout.spec about one run in five — hunt it down.
