---
name: ab-test-analysis
description: Use when designing or analysing an A/B test so the result is a decision, not a p-value screenshot.
category: Data Science
tags: data-science,experimentation,ab-test,statistics
---

# A/B Test Analysis

Use when designing or analysing an A/B test so the result is a decision, not a p-value screenshot.

## Workflow

1. Write the hypothesis and the one primary metric before launch, plus guardrail metrics that must not regress.
2. Size the test: baseline rate, minimum effect worth shipping, power and significance — then commit to a duration covering full weekly cycles.
3. Verify assignment is truly random and balanced (sample ratio mismatch check) before reading any results.
4. Analyse the primary metric with a confidence interval on the effect size, not just "significant / not significant".
5. Check segments only for harm or sanity; treat surprise segment wins as hypotheses for a new test.
6. Decide and document: ship, iterate or kill, the observed effect with uncertainty, and what you learned either way.

## Guardrails

- No peeking-and-stopping: early stopping on a lucky spike manufactures false wins.
- Do not metric-shop after the fact; secondary metrics explain, they do not overturn the primary.
- A statistically significant effect too small to matter is still too small to ship.

## Output

A decision-ready readout: hypothesis, effect size with confidence interval, guardrails, and a ship/iterate/kill call.

## Example prompt

> Analyse this A/B test on the new onboarding flow — should we ship it?
