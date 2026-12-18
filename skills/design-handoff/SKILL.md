---
name: design-handoff
description: Use when handing a design to engineering (or reviewing one) so it can be built without guesswork or rework.
category: Design
tags: design,handoff,frontend,spec
---

# Design Handoff

Use when handing a design to engineering (or reviewing one) so it can be built without guesswork or rework.

## Workflow

1. Confirm scope: which screens and flows are in, what is explicitly out, and what already exists in the design system.
2. Specify every state, not just the happy path: empty, loading, error, disabled, hover/focus, and long-content overflow.
3. Give exact values from tokens — spacing, type, colour, radius — never "about 16px" measured off a screenshot.
4. Describe behaviour: what happens on tap/click, transitions, validation rules, and where each element navigates.
5. Cover responsive behaviour at the breakpoints that matter and what truncates, wraps or stacks.
6. List open questions and edge cases with a named decision-maker, and agree how design QA will verify the build.

## Guardrails

- If a component already exists, reference it; do not spec a near-duplicate.
- Accessibility is part of the spec: focus order, labels, contrast and touch targets, not an afterthought.
- No silent changes after handoff — version the spec and call out what changed.

## Output

A buildable spec: states, tokens, behaviour, responsive rules and open questions, ready for engineering.

## Example prompt

> Turn these mockups into a handoff spec engineering can build without pinging me.
