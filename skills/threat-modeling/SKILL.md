---
name: threat-modeling
description: Use when designing a feature or reviewing a system for threats before code is written, or when a security review needs structure.
category: Security
tags: security,threat-model,stride
---

# Threat Modeling

Use when designing a feature or reviewing a system for threats before code is written, or when a security review needs structure.

## Workflow

1. Draw the data-flow diagram first: actors, entry points, trust boundaries, data stores and external services. Model what exists, not what you wish existed.
2. For each element crossing a trust boundary, walk STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
3. Rank threats by realistic attacker effort and blast radius, not by theoretical severity alone; note which assets actually matter.
4. For each credible threat, name the mitigation, the owner, and how you will verify it works (test, log, alert).
5. Record accepted risks explicitly with a revisit date instead of silently dropping them.
6. Re-run the model when architecture, auth, or data sensitivity changes; keep it next to the design doc.

## Guardrails

- Never present a threat list without mitigations and owners — that is a worry list, not a model.
- Do not invent attacker capabilities; ground them in your actual exposure (public internet, insider, supply chain).
- Flag missing logging/audit trails: undetectable attacks are unmitigated attacks.

## Output

A data-flow summary, a ranked threat table (threat, affected boundary, mitigation, owner, verification), and accepted risks with revisit dates.

## Example prompt

> Threat-model our new file-upload feature: users upload PDFs, we store them in S3 and parse them in a worker.
