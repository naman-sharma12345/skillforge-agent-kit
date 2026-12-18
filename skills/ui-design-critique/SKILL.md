---
name: ui-design-critique
description: Use when reviewing a screen, mockup or flow for usability, hierarchy and consistency before it ships.
category: Design
tags: design,ux,critique,ui
---

# UI Design Critique

Use when reviewing a screen, mockup or flow for usability, hierarchy and consistency before it ships.

## Workflow

1. State the screen's one job and its primary user; judge everything against that, not taste.
2. Walk the primary task end to end and note every point where a first-time user could hesitate, misread or get stuck.
3. Check hierarchy: the most important action should be the most visually prominent, and reading order should match task order.
4. Check consistency against the product's existing patterns — spacing, type scale, component states, wording — and flag every one-off.
5. Check the unhappy paths: empty, loading, error, overflow and long-content states, not just the happy screenshot.
6. Rank findings by user impact (blocks task > causes errors > slows down > cosmetic) and pair each with a concrete fix.

## Guardrails

- Critique the design, not the designer; tie every point to a user outcome or a stated principle.
- Do not redesign by opinion: if you propose an alternative, say what problem it solves better.
- Separate "must fix before ship" from "nice to have" so the team can act immediately.

## Output

A ranked critique: what works, what blocks users, and the smallest change that fixes each issue.

## Example prompt

> Critique this checkout screen before we ship it — what will confuse first-time buyers?
