---
name: secrets-management
description: Use when handling API keys, tokens and credentials: storage, rotation, least-privilege scoping, or responding to a leaked secret.
category: Security
tags: security,secrets,credentials,rotation
---

# Secrets Management

Use when handling API keys, tokens and credentials: storage, rotation, least-privilege scoping, or responding to a leaked secret.

## Workflow

1. Inventory every secret: what it unlocks, who/what uses it, where it lives, and when it was last rotated. Unknown secrets are unowned risk.
2. Move secrets out of code, repos and chat into a secret manager or CI secret store; inject at runtime via environment, never bake into images or client bundles.
3. Scope each credential to least privilege and one environment: a staging key must never reach production data, and a read job gets a read-only key.
4. Automate rotation where the provider allows it; where it does not, calendar it and make rotation a rehearsed, low-drama procedure.
5. Add guardrails: secret scanning in CI and pre-commit, alerts on new keys created, and audit logs on secret reads.
6. If a secret leaks: revoke first, rotate second, investigate third. Assume anything committed to git history is public forever, even after deletion.

## Guardrails

- Never print, log or paste a live secret into tickets, chats or prompts.
- Do not share one credential across services or people; shared keys cannot be revoked safely.
- Client-side code has no secrets — anything shipped to a browser or app binary is public.
- Revocation beats investigation: stop the bleeding before the postmortem.

## Output

A secrets inventory with owner, scope, storage and rotation status; gaps fixed or ticketed; and for a leak, revocation/rotation confirmation with timestamps.

## Example prompt

> Audit how our API keys are stored across repos and CI, and give me a rotation plan that won't break production.
