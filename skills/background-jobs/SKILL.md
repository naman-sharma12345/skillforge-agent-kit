---
name: background-jobs
description: Use when designing or debugging background jobs, queues, cron tasks, or webhooks that must be reliable, idempotent and observable.
category: Backend
tags: backend,queues,jobs,reliability
---

# Background Jobs

Use when designing or debugging background jobs, queues, cron tasks, or webhooks that must be reliable, idempotent and observable.

## Workflow

1. Define the job contract first: inputs, side effects, expected duration, and what "done" means; make the payload carry IDs, not whole objects that go stale.
2. Make every job idempotent — running it twice (retry, redelivery, double cron) must produce the same result as running it once, via idempotency keys or upserts.
3. Set explicit timeouts, retry policy with exponential backoff and jitter, and a max-attempts limit that lands poison jobs in a dead-letter queue instead of looping forever.
4. Separate queues by priority and cost so a bulk import cannot starve password-reset emails; add concurrency limits for jobs that hammer a downstream API.
5. Instrument before launch: queue depth, job age, failure rate and duration per job type, with alerts on age and dead-letter arrivals — not just worker crashes.
6. Provide a safe replay path: requeue from the dead-letter queue after a fix, with the original payload and attempt history preserved.

## Guardrails

- Never assume exactly-once delivery; queues deliver at least once, so design for duplicates.
- Do not retry non-transient errors (validation, 4xx) — they will fail identically and burn quota.
- Never let a job hold a database transaction open while calling external APIs.
- Cron jobs need overlap protection: a slow run must not stack with the next scheduled run.

## Output

A job design or diagnosis: contract, idempotency mechanism, retry/DLQ policy, queue separation, dashboards and alerts, and replay procedure.

## Example prompt

> Our email queue occasionally sends duplicates and sometimes stalls for an hour. Audit the job design and propose fixes.
