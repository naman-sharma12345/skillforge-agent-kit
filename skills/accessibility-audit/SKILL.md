---
name: accessibility-audit
description: Use when auditing a page or component for accessibility: keyboard, screen readers, contrast, and focus management.
category: Frontend
tags: accessibility,a11y,frontend
---

# Accessibility Audit

Use when auditing a page or component for accessibility: keyboard, screen readers, contrast, and focus management.

## Workflow

1. Tab through the whole flow with keyboard only; every action must be reachable, visible when focused, and escapable.
2. Check semantics: headings in order, landmarks, buttons vs links, labels on every input, alt text that conveys purpose.
3. Measure contrast for text and interactive states; never rely on colour alone to convey state or errors.
4. Test with a screen reader (or accessibility tree) on the critical path: can you complete the task by ear?
5. Check focus management in modals, menus and route changes: focus moves in, is trapped while open, returns on close.
6. Report issues mapped to WCAG criteria with severity, the affected users, and a concrete fix snippet.

## Guardrails

- Automated checkers catch a minority of issues; manual keyboard and screen-reader passes are mandatory.
- Do not fix contrast by shrinking text or removing focus outlines.
- ARIA is a last resort: prefer native elements with built-in behaviour.

## Output

An audit table (issue, WCAG criterion, severity, fix) plus verified keyboard/screen-reader path results.

## Example prompt

> Audit our checkout page for accessibility before launch.
