---
name: api-design
description: Use when designing or extending an HTTP/GraphQL API, SDK surface, or internal service contract.
category: Coding
tags: api,rest,design
---

# API Design

Use when designing or extending an HTTP/GraphQL API, SDK surface, or internal service contract.

## Workflow

1. Start from consumers: list the calls they need to make and the data each needs.
2. Design resources and verbs consistently with the existing API; document status codes and error shapes.
3. Make errors structured and actionable: code, message, and what the caller can do next.
4. Plan versioning, pagination, idempotency and rate limits before implementation.
5. Write the contract down (OpenAPI/schema/examples) and review it against two realistic client flows.

## Guardrails

- Never break existing clients silently; additive changes first.
- Do not leak internal IDs, stack traces or PII in responses.
- Authentication and authorisation are part of the design, not an afterthought.

## Output

A documented, consistent API contract with examples and error model.

## Example prompt

> Design the REST API for a team-invites feature, including error cases.
