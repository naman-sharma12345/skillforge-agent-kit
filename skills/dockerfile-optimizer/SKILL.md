---
name: dockerfile-optimizer
description: Use when writing or improving a Dockerfile for size, speed, security and cache efficiency.
category: DevOps
tags: docker,containers,devops
---

# Dockerfile Optimizer

Use when writing or improving a Dockerfile for size, speed, security and cache efficiency.

## Workflow

1. Start from the smallest suitable base image and pin versions/digests.
2. Order layers from least to most frequently changing for cache hits.
3. Use multi-stage builds so build tools stay out of the final image.
4. Run as non-root, add a healthcheck, and keep secrets out of layers.
5. Measure image size and build time before/after.

## Guardrails

- Never bake secrets into an image layer.
- Do not run as root without a documented reason.
- A smaller image that breaks the app is not an improvement.

## Output

A lean, secure, cache-friendly Dockerfile with measured gains.

## Example prompt

> Our image is 1.8GB and builds take 12 minutes — optimise the Dockerfile.
