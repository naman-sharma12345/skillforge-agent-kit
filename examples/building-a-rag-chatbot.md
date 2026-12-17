# Example: fixing a hallucinating docs chatbot

**Skills used:** [RAG Pipeline](../skills/rag-pipeline/SKILL.md), [Prompt Engineering](../skills/prompt-engineering/SKILL.md), [AI Agent Evaluation](../skills/agent-evaluation/SKILL.md)

## Setup

```bash
node bin/skillforge.mjs install rag-pipeline --to .claude/skills
node bin/skillforge.mjs install agent-evaluation --to .claude/skills
```

## Prompt

> Our docs chatbot invents API parameters that do not exist. Diagnose whether
> it is retrieval, chunking, or the prompt — with evidence, not guesses.

## What good output looks like

1. **Eval set first** — 30 real user questions mapped to the doc section that should answer each.
2. **Retrieval inspection** — for failing questions, the agent shows the retrieved chunks: e.g. the parameter table was split across chunks, so the model saw names without types.
3. **Fix at the right layer** — structure-aware chunking that keeps tables intact, hybrid keyword+vector search, reranking.
4. **Groundedness check** — answers must cite chunks; "not in the docs" is an allowed answer. Eval shows hallucinated parameters drop from 9/30 to 1/30.
5. **Ongoing guardrail** — query/chunk/answer logging so the next failure is debuggable from evidence.

## Why the skill matters

It stops the classic loop of prompt-tweaking a retrieval problem, and replaces vibes with an eval set that proves the fix.
