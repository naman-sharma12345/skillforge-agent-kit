---
name: performance-profiling
description: Use when something is slow and you need measured improvement, not vibes.
category: Debugging
tags: performance,profiling,optimisation
---

# Performance Profiling

Use when something is slow and you need measured improvement, not vibes.

## Workflow

1. Define the metric and budget first (p95 latency, throughput, bundle size, memory).
2. Measure a baseline under realistic load/data before changing anything.
3. Profile to find the hotspot; optimise the top item only, then re-measure.
4. Watch for algorithmic wins (N+1 queries, quadratic loops) before micro-optimisations.
5. Report before/after numbers with the exact commands used.

## Guardrails

- No optimisation without a measurement.
- Do not trade correctness or readability for unproven speed.
- Cache invalidation must be designed, not assumed.

## Output

Measured before/after improvement with methodology.

## Example prompt

> The dashboard takes 8 seconds to load — profile and fix the worst offender.
