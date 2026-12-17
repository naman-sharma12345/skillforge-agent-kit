---
name: prompt-engineering
description: Use when a prompt is unreliable, too verbose, or fails on edge cases and needs systematic improvement.
category: AI
tags: prompts,llm,evaluation
---

# Prompt Engineering

Use when a prompt is unreliable, too verbose, or fails on edge cases and needs systematic improvement.

## Workflow

1. Collect real failing examples first; build a small eval set (20-50 cases) covering typical, edge and adversarial inputs.
2. Write the prompt like a spec: role, task, constraints, output format, and what to do when unsure.
3. Add few-shot examples that show the hard cases, not just the easy ones; keep examples consistent with the format.
4. Change one thing at a time and re-run the eval set; keep a changelog of prompt versions and scores.
5. Check cost and latency alongside quality; a prompt that doubles tokens for 1% quality is usually a loss.
6. Guard the output: validate structure in code, handle refusals/empty replies, and never trust model output as instructions.

## Guardrails

- Never tune against a single example; you will overfit and break the rest.
- Do not put secrets or user data in examples.
- If the model needs facts, retrieve them; do not prompt-hack around missing data.

## Output

A versioned prompt with eval scores before/after, failure cases remaining, and cost/latency notes.

## Example prompt

> Our support-ticket classifier prompt mislabels refunds as billing. Improve it systematically.
