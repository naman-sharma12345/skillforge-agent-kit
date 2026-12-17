---
name: offline-first-sync
description: Use when a mobile or web app must work offline and sync later without losing edits, duplicating records, or corrupting state.
category: Mobile
tags: mobile,offline,sync,conflict-resolution
---

# Offline-First Sync

Use when a mobile or web app must work offline and sync later without losing edits, duplicating records, or corrupting state.

## Workflow

1. Inventory what must work offline (read, create, edit, delete) and what can wait for connectivity; design the local store as the source of truth for the UI.
2. Give every record a client-generated UUID and every mutation an idempotency key, so retries after a dropped connection never create duplicates.
3. Queue mutations in an outbox table with order preserved per record; sync pushes the outbox first, then pulls server changes since the last cursor/version.
4. Choose a conflict policy per field type before coding: last-write-wins for preferences, server-wins for entitlements, merge or user-prompt for user content — and write it down.
5. Handle deletes with tombstones that sync like edits, and expire them only after all known clients have passed the tombstone's version.
6. Test the ugly paths deliberately: airplane-mode edits on two devices, app killed mid-sync, clock skew, and a server 500 halfway through a batch.

## Guardrails

- Never let the UI block on the network for data already on device.
- Do not use device timestamps alone to resolve conflicts; clocks lie.
- Never silently discard a user's offline edit — surface conflicts or keep a recoverable copy.
- Cap the outbox and local store; unbounded queues become data-loss bugs.

## Output

A sync design: local schema, outbox and idempotency scheme, per-field conflict policy, tombstone handling, and the offline test matrix with results.

## Example prompt

> Design offline sync for our notes app: users edit on phone and tablet offline, and we keep getting duplicate notes after reconnect.
