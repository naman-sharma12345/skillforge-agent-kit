---
name: incident-response
description: Use when a production incident is happening or just ended: triage, mitigation, comms and postmortem.
category: DevOps
tags: incident,sre,oncall
---

# Incident Response

Use when a production incident is happening or just ended: triage, mitigation, comms and postmortem.

## Workflow

1. Stabilise first: mitigate user impact before hunting root cause.
2. Assign roles: incident lead, comms, and hands on keyboard.
3. Keep a timestamped log of observations, decisions and actions.
4. Communicate status at a steady cadence, even if the update is 'still investigating'.
5. Afterwards, write a blameless postmortem with timeline, root cause and owned action items.

## Guardrails

- Never speculate publicly about cause before evidence.
- Do not make irreversible changes under pressure without a second pair of eyes.
- Blameless means systems, not people, get fixed.

## Output

Mitigated incident, clear comms, and a postmortem with action items.

## Example prompt

> API error rate just spiked to 20% — run the incident.
