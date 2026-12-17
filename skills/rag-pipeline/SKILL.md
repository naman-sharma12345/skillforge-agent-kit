---
name: rag-pipeline
description: Use when building or debugging retrieval-augmented generation: chunking, embeddings, search quality, or grounded answers.
category: AI
tags: rag,retrieval,embeddings
---

# RAG Pipeline

Use when building or debugging retrieval-augmented generation: chunking, embeddings, search quality, or grounded answers.

## Workflow

1. Start from the questions users actually ask; build an eval set of question to expected-source pairs before tuning anything.
2. Chunk by structure (headings, sections) with overlap; keep metadata (source, date, permissions) on every chunk.
3. Combine keyword and vector search; rerank the top candidates instead of trusting raw similarity scores.
4. Enforce document permissions at retrieval time, not in the prompt; the model must never see what the user cannot.
5. Require citations to retrieved chunks and an explicit 'not in sources' behaviour; measure groundedness on the eval set.
6. Log queries, retrieved chunks and answers so failures are debuggable; review the worst answers weekly.

## Guardrails

- Never debug retrieval by staring at final answers; inspect the chunks that were retrieved.
- Stale indexes are silent failures: track document freshness and re-embed on change.
- Do not stuff the context window to hide bad retrieval; it raises cost and hallucination.

## Output

A pipeline design or diagnosis with eval results (recall, groundedness), chunking/index choices, and failure examples.

## Example prompt

> Our docs chatbot hallucinates API parameters. Diagnose the RAG pipeline.
