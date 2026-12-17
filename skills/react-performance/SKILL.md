---
name: react-performance
description: Use when a React app re-renders too much, feels sluggish, or bundle size is hurting load times.
category: Frontend
tags: react,performance,frontend
---

# React Performance

Use when a React app re-renders too much, feels sluggish, or bundle size is hurting load times.

## Workflow

1. Profile before optimising: React DevTools Profiler for render cost, Lighthouse/bundle analyser for load cost.
2. Find the re-render source: unstable props, context fan-out, state living too high, or lists without stable keys.
3. Fix structure first (colocate state, split components, memoise expensive subtrees); reach for memo/useMemo with evidence.
4. Virtualise long lists, lazy-load routes and heavy components, and audit images/fonts for the loading path.
5. Measure interaction latency on a mid-range device with CPU throttling, not just your workstation.
6. Re-profile after the fix and record before/after numbers in the PR.

## Guardrails

- No memoisation without a profile showing the cost; it adds complexity and can make things slower.
- Do not optimise initial load and interaction with the same change and claim both improved.
- Watch for correctness regressions from stale closures when memoising callbacks.

## Output

Profile evidence, the structural fix, and before/after render and bundle numbers.

## Example prompt

> Our dashboard re-renders the whole table on every keystroke in search. Fix the performance.
