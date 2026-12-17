# Example: reviewing a PR with Skillforge

**Skills used:** [Code Review](../skills/code-review/SKILL.md), [Security Review](../skills/security-review/SKILL.md), [PR Description Writer](../skills/pr-description/SKILL.md)

## Setup

```bash
node bin/skillforge.mjs install code-review --to .claude/skills
node bin/skillforge.mjs install security-review --to .claude/skills
```

## Prompt

> Review this PR that adds CSV export of user records. Focus on correctness,
> authorisation, and whether the tests would catch a regression.

## What good output looks like

- **Blocking:** "Export endpoint checks login but not ownership — any user can export another team's records by changing `team_id`. Add the object-level check used in `GET /teams/:id`."
- **Blocking:** "CSV cells starting with `=` are written raw — spreadsheet formula injection. Prefix-escape `=`, `+`, `-`, `@`."
- **Non-blocking:** "Export loads all rows into memory; fine at current scale, note a streaming follow-up."
- **Tests:** "No test covers the cross-team case; add one mirroring `teams.spec.ts:88`."
- **Verdict:** Request changes, with the two blocking items listed first.

## Why the skill matters

The workflow reviews against intent first, separates blocking from nitpicks, and demands a verdict — so the author knows exactly what to fix to get merged.
