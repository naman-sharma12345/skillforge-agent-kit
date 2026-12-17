---
name: sql-analysis
description: Use when answering a question with SQL against a database or warehouse.
category: Data
tags: sql,analytics,database
---

# SQL Analysis

Use when answering a question with SQL against a database or warehouse.

## Workflow

1. Restate the question as a precise metric: numerator, denominator, timeframe, filters.
2. Explore schema and sample rows before writing the final query.
3. Write readable SQL with CTEs; comment non-obvious joins and filters.
4. Sanity-check results: row counts, duplicates from joins, null handling, timezone boundaries.
5. Present the answer, the query, and caveats about data quality.

## Guardrails

- Read-only by default; never run destructive statements without explicit confirmation.
- Watch for join fan-out inflating aggregates.
- State the timezone and date boundaries you used.

## Output

A verified answer with reproducible SQL and caveats.

## Example prompt

> How many users who signed up in March were still active in June? Write the SQL.
