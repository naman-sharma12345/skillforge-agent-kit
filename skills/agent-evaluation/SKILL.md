---
name: agent-evaluation
description: Use when evaluating an AI agent or prompt change: designing test cases, scoring outputs, or comparing models.
category: Productivity
tags: ai,agents,evaluation,llm
---

# AI Agent Evaluation

Use when evaluating an AI agent or prompt change: designing test cases, scoring outputs, or comparing models.

## Workflow

1. Define success criteria before running anything: accuracy, format, safety, cost, latency.
2. Build a small golden set of realistic cases, including edge and adversarial ones.
3. Score blind where possible; use rubrics, not gut feel.
4. Compare against the current baseline, not against perfection.
5. Report failure modes with examples, and what you would fix first.

## Guardrails

- Never tune on the test set and then report it as evaluation.
- Watch for data leakage and cherry-picked examples.
- Cost and latency are quality metrics too.

## Output

An evidence-based evaluation with failure modes and a ship/no-ship call.

## Example prompt

> Evaluate whether the new support-agent prompt is actually better than the old one.
