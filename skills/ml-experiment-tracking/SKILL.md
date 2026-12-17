---
name: ml-experiment-tracking
description: Use when running ML experiments and you need comparable, reproducible results instead of notebook archaeology.
category: AI
tags: ml,experiments,metrics
---

# ML Experiment Tracking

Use when running ML experiments and you need comparable, reproducible results instead of notebook archaeology.

## Workflow

1. State the hypothesis and the single metric that decides success before training; write down the baseline to beat.
2. Freeze the data split and record dataset version/hash; never tune on the test set.
3. Log every run: code commit, config, seed, data version, metrics, and artefacts, in one place with a run ID.
4. Change one variable at a time; when you must change several, label the run exploratory and do not draw conclusions from it.
5. Run ablations for anything you claim helps; report variance across seeds, not a single lucky run.
6. Write the conclusion in the tracker: keep, kill, or revisit, with the numbers that decided it.

## Guardrails

- No cherry-picked seeds or metrics; report the distribution.
- A result without data/code/config versions is an anecdote, not an experiment.
- Beware leakage: features computed from the future invalidate everything downstream.

## Output

An experiment record with hypothesis, baseline, run table, ablation results, variance, and a keep/kill decision.

## Example prompt

> Set up experiment tracking for our churn model and tell me if the new features actually help.
