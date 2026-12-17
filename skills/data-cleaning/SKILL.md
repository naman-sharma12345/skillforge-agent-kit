---
name: data-cleaning
description: Use when cleaning, deduplicating or reshaping messy CSV/JSON/spreadsheet data.
category: Data
tags: data,cleaning,csv
---

# Data Cleaning

Use when cleaning, deduplicating or reshaping messy CSV/JSON/spreadsheet data.

## Workflow

1. Profile first: row counts, nulls, duplicates, type inconsistencies, outliers.
2. Write a repeatable script, not manual edits, so the cleaning is auditable.
3. Normalise formats (dates, casing, whitespace, units) with explicit rules.
4. Quarantine bad rows into a rejects file with reasons instead of silently dropping them.
5. Report before/after counts and every rule applied.

## Guardrails

- Never overwrite the raw data; write cleaned output separately.
- Do not guess ambiguous values — flag them.
- Keep PII handling explicit and minimal.

## Output

Clean dataset plus an audit report of every transformation.

## Example prompt

> Clean this messy customer CSV and tell me what you changed and why.
