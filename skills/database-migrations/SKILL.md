---
name: database-migrations
description: Use when changing a database schema in production: adding columns, backfills, indexes, or risky alterations.
category: Backend
tags: database,migrations,backend
---

# Database Migrations

Use when changing a database schema in production: adding columns, backfills, indexes, or risky alterations.

## Workflow

1. Classify the change: additive (safe), backfill (needs batching), or destructive (needs expand-contract).
2. Use expand-contract for renames/type changes: add new, dual-write, backfill, switch reads, drop old in a later release.
3. Backfill in small batches with progress logging and a resume path; never one giant UPDATE on a hot table.
4. Create indexes concurrently where the database supports it; check lock behaviour for every statement.
5. Make migrations idempotent and reversible, or document exactly why they are not and what the rollback is.
6. Test on a production-sized copy, measure duration and lock time, and schedule with monitoring and an abort plan.

## Guardrails

- Never rename or drop in the same deploy that stops using the old shape.
- A migration without a tested rollback is a one-way door; label it as such.
- Do not run schema changes from application startup in production.

## Output

A migration plan with phases, batching, lock analysis, rollback, and verification queries.

## Example prompt

> Add a NOT NULL email_verified_at column to a 50M-row users table safely.
