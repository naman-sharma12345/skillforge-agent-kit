---
name: feature-engineering
description: Use when turning raw data into model features that improve predictions without leaking the future.
category: Data Science
tags: data-science,ml,features,modelling
---

# Feature Engineering

Use when turning raw data into model features that improve predictions without leaking the future.

## Workflow

1. Define the prediction moment: exactly what is known, and when, for every candidate feature.
2. Start from domain meaning — ratios, recency, frequency, seasonality — before brute-force transformations.
3. Encode categoricals deliberately (target encoding with cross-validation, hashing for high cardinality) and handle unseen categories.
4. Treat missingness as information: add indicators, and choose imputation that matches why values are missing.
5. Validate features by ablation on a time-based split: keep only what improves out-of-sample performance.
6. Document each feature's definition, source and freshness so training and serving compute it identically.

## Guardrails

- Leakage is the cardinal sin: no feature may use information from after the prediction moment.
- Beware train/serve skew — the same code path should compute features in both places.
- More features is not better; every feature is a maintenance and drift liability.

## Output

A documented feature set with definitions, leakage checks and measured out-of-sample contribution.

## Example prompt

> Engineer features for predicting late deliveries from our orders table — and prove none of them leak.
