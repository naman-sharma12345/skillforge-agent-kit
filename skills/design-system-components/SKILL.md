---
name: design-system-components
description: Use when building or refactoring reusable UI components in a design system: props API, states, tokens, accessibility and documentation.
category: Frontend
tags: frontend,design-system,components,ui
---

# Design System Components

Use when building or refactoring reusable UI components in a design system: props API, states, tokens, accessibility and documentation.

## Workflow

1. Audit existing usage first: collect every current variant in the product and decide which differences are real variants versus one-off hacks to retire.
2. Design the props API around intent, not appearance (variant="danger", not color="red"), keep required props minimal, and compose with slots/children instead of boolean-prop explosion.
3. Build every state deliberately: default, hover, focus-visible, active, disabled, loading, error, empty — using design tokens for colour, spacing and type, never hard-coded values.
4. Bake in accessibility: semantic elements first, visible focus ring, keyboard interaction per ARIA patterns, labelled controls, and contrast checked against tokens.
5. Ship with examples for each variant and state (storybook or docs page), plus do/don't guidance so consumers stop forking the component.
6. Version changes: additive props are minor, breaking prop changes need a codemod or migration note and a deprecation window.

## Guardrails

- Never add a prop for a single screen; that is a composition problem, not a variant.
- Do not override component internals with global CSS from consuming apps.
- A component without a focus state is unfinished, however pretty it looks.
- Tokens only: a raw hex value in a component is a future dark-mode bug.

## Output

The component with a documented props API, all states implemented from tokens, accessibility behaviour, usage examples, and a migration note if anything broke.

## Example prompt

> We have five button implementations across the app. Consolidate them into one design-system Button with variants, states and docs.
