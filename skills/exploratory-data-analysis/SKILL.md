---
name: exploratory-data-analysis
description: Use when exploring a new dataset to understand its shape, quality and patterns before modelling or reporting.
category: Data Science
tags: data-science,eda,analysis,statistics
---

# Exploratory Data Analysis

Use when exploring a new dataset to understand its shape, quality and patterns before modelling or reporting.

## Workflow

1. Start with provenance: where the data came from, what one row represents, the time range and known collection biases.
2. Profile every column: type, missing rate, distinct count, range and distribution; flag impossible values.
3. Look at relationships that matter for the question — group rates, correlations, trends over time — not every pair by default.
4. Hunt for traps: duplicates, leakage columns, survivorship bias, timezone and unit inconsistencies, changing definitions mid-dataset.
5. Form hypotheses from patterns, then test each against a held-back slice or a different cut before believing it.
6. Summarise findings with the evidence and its strength, separating "the data shows" from "we suspect".

## Guardrails

- Never silently drop or impute; report how much data each decision removes.
- Correlation is a lead, not a conclusion — say what would confirm or kill it.
- Protect personal data: aggregate, minimise and never paste raw identifiable rows into reports.

## Output

A short EDA report: dataset profile, quality issues, key patterns with evidence, and hypotheses worth testing.

## Example prompt

> Explore this churn dataset and tell me what's trustworthy, what's broken, and what patterns look real.
