---
name: caching-strategies
description: Use when adding or fixing a cache: choosing what to cache, invalidation, stampedes, or stale-data bugs.
category: Backend
tags: caching,backend,performance
---

# Caching Strategies

Use when adding or fixing a cache: choosing what to cache, invalidation, stampedes, or stale-data bugs.

## Workflow

1. Measure first: which queries/endpoints dominate latency or cost, and how fresh must each answer be?
2. Choose the layer deliberately: CDN, HTTP cache headers, application cache, or database materialisation.
3. Define the key, TTL, and invalidation trigger for every cached item before writing code; write them in the PR.
4. Protect against stampedes: request coalescing, stale-while-revalidate, or probabilistic early refresh on hot keys.
5. Never cache per-user or permissioned data under shared keys; include every dimension that changes the answer.
6. Add hit-rate and staleness metrics plus a kill switch; a cache you cannot observe or disable is a liability.

## Guardrails

- Cache invalidation bugs are correctness bugs; treat stale-data reports as incidents, not quirks.
- Do not cache to hide a slow query you could fix with an index.
- Negative caching needs short TTLs or you will cache your own outages.

## Output

A caching design: what, where, key/TTL/invalidation per item, stampede protection, metrics and kill switch.

## Example prompt

> Our product page hammers the database on every sale. Design the caching strategy.
