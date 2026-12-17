---
name: security-review
description: Use when reviewing code for security issues: auth, input handling, secrets, dependencies or data exposure.
category: Review
tags: security,owasp,auth
---

# Security Review

Use when reviewing code for security issues: auth, input handling, secrets, dependencies or data exposure.

## Workflow

1. Map the trust boundaries: who can call this, with what data, and what it can reach.
2. Check authentication and authorisation on every new endpoint/action (including object-level checks).
3. Trace user input to sinks: SQL, shell, HTML, file paths, redirects, deserialisation.
4. Look for secrets in code/logs, weak crypto, missing rate limits and verbose errors.
5. Check new dependencies for known vulnerabilities and maintenance health.
6. Report findings by severity with exploit scenario and fix.

## Guardrails

- Never print or commit real secrets found during review; advise rotation.
- Do not provide exploit code for third-party systems you do not own.
- A finding without a plausible attack path is a suggestion, label it as such.

## Output

Severity-ranked findings with fixes, plus what you checked and cleared.

## Example prompt

> Security-review the new file-upload endpoint before we ship.
