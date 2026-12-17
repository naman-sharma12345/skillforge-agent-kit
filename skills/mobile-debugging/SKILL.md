---
name: mobile-debugging
description: Use when a mobile app crashes, janks, drains battery, or behaves differently on device versus simulator.
category: Mobile
tags: mobile,ios,android,debugging
---

# Mobile Debugging

Use when a mobile app crashes, janks, drains battery, or behaves differently on device versus simulator.

## Workflow

1. Reproduce on a real device first; record OS version, device model, app version, network state and exact steps.
2. Pull device logs (logcat / Console / crash reports) around the failure timestamp before changing code.
3. Separate the layers: UI thread stalls, network, storage, permissions, lifecycle (backgrounding, rotation, low memory).
4. For jank, profile frame times and look for main-thread I/O, layout thrash, and oversized images.
5. For crashes, symbolicate the stack trace and find the first frame in your code; check for nil/force-unwrap and lifecycle races.
6. Fix, then verify on the lowest-spec device you support, in airplane mode, and after background/foreground cycles.

## Guardrails

- Never declare fixed from simulator-only testing for device-specific bugs.
- Do not silence crashes with blanket try/catch; fix the cause or handle the specific case.
- Watch for fixes that trade a crash for silent data loss.

## Output

Root cause with log evidence, the fix, and verification results across device, network and lifecycle conditions.

## Example prompt

> Our Android app freezes for 2 seconds when opening the profile tab on mid-range phones. Debug it.
