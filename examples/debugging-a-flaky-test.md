# Example: debugging a flaky test with Skillforge

**Skills used:** [Flaky Test Hunter](../skills/flaky-test-hunter/SKILL.md), [Systematic Debugging](../skills/systematic-debugging/SKILL.md)

## Setup

```bash
node bin/skillforge.mjs install flaky-test-hunter --to .claude/skills
node bin/skillforge.mjs install systematic-debugging --to .claude/skills
```

## Prompt

> The `checkout totals` test fails about 1 in 5 CI runs with "expected 42.00, got 41.99".
> It always passes locally. Find the root cause — do not just retry or skip it.

## What good output looks like

1. **Reproduction evidence** — the agent runs the test in a loop / with randomised order and seed logging until it fails locally, and records the failing seed.
2. **Isolation** — it narrows to the smallest failing case (e.g. a discount rounding path that depends on iteration order of a hash map).
3. **Root cause, not symptom** — "totals are summed in floating point and rounded per line item; order changes the last cent" beats "flaky, added retry".
4. **Fix + proof** — integer-cents arithmetic, the previously failing seed now passes 100/100 runs, and a regression test pins the rounding rule.
5. **Guardrail check** — no `skip`, no retry wrapper, no loosened assertion hiding the bug.

## Why the skill matters

Without a procedure, agents tend to add retries or bump timeouts. The skill forces reproduction, isolation and evidence before any fix is claimed.
