---
name: secure-code-review
description: Use when doing a focused security pass over a diff or module: auth, injection, secrets, crypto, or data exposure.
category: Security
tags: security,review,owasp
---

# Secure Code Review

Use when doing a focused security pass over a diff or module: auth, injection, secrets, crypto, or data exposure.

## Workflow

1. Identify trust boundaries in the change: every input, its source, and where it lands (SQL, shell, HTML, filesystem, logs).
2. Check authentication and authorisation on every new endpoint/action, including object-level checks (can user A touch user B's record?).
3. Trace data into sinks: parameterised queries, output encoding, safe deserialisation, path traversal, SSRF allowlists.
4. Look for secrets in code, config, logs and error messages; check crypto uses vetted libraries and sane modes, never home-rolled.
5. Review dependencies added: provenance, maintenance, known CVEs, and whether the feature needs the dependency at all.
6. Report findings by exploitability with a concrete attack sketch and a minimal fix for each.

## Guardrails

- No finding without a plausible exploit path; theoretical issues get labelled as hardening, not vulnerabilities.
- Never suggest rolling custom crypto, auth, or session handling.
- Do not paste real secrets or tokens into the review, even redacted ones you found.

## Output

Findings grouped by severity, each with location, exploit sketch, and minimal fix; plus a short list of what was checked and found clean.

## Example prompt

> Do a secure code review of this password-reset endpoint diff.
