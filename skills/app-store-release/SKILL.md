---
name: app-store-release
description: Use when preparing an iOS or Android release for App Store / Play Store review, staged rollout, or a rejected-build resubmission.
category: Mobile
tags: mobile,release,app-store,play-store
---

# App Store Release

Use when preparing an iOS or Android release for App Store / Play Store review, staged rollout, or a rejected-build resubmission.

## Workflow

1. Freeze the release candidate: bump version/build numbers, tag the commit, and confirm the build came from that exact tag — never from a dirty working tree.
2. Audit store metadata before uploading: screenshots match the current UI, privacy labels / data-safety declarations match actual SDK behaviour, and review notes include a working demo account if login is required.
3. Run the pre-submission checks: crash-free smoke test on a real low-end device, permission prompts justified in context, no unfinished screens, no broken links in settings or paywalls.
4. Submit with staged/phased rollout (e.g. 10% → 50% → 100%) and define halt criteria in advance: crash rate, ANR rate, or support-ticket spike versus the previous version.
5. Watch the rollout dashboard at each stage for at least one peak-usage window before expanding; keep the previous build's release notes and rollback plan handy.
6. If rejected, quote the exact guideline cited, fix only what it asks plus anything obviously adjacent, and reply in Resolution Center / Play Console with what changed and how to verify it.

## Guardrails

- Never ship a build you cannot reproduce from a tagged commit.
- Do not declare "no data collected" while third-party SDKs phone home — check each SDK's privacy manifest.
- Never expand a rollout while crash metrics are still warming up; small samples hide rare crashes.
- Do not argue with reviewers; fix, document, resubmit.

## Output

A release checklist with version/build, metadata and privacy audit results, rollout stages with halt criteria, and — if rejected — the guideline, the fix, and the resubmission note.

## Example prompt

> Prepare our 2.4.0 iOS release for App Store review: check privacy labels against our analytics SDKs and draft the review notes.
