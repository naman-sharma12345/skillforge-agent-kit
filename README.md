# ⚒️ Skillforge Agent Kit

**Give your AI agent actual skills.** 48 production-ready, copy-paste `SKILL.md` skills for Claude Code, Codex and other coding agents — plus a zero-dependency CLI, a validator, and a searchable web catalogue.

[![CI](https://github.com/naman-sharma12345/skillforge-agent-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/naman-sharma12345/skillforge-agent-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Skills](https://img.shields.io/badge/skills-48-orange.svg)](#the-skills)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-339933.svg)](package.json)

Most agent setups fail the same way: a smart model with no procedure. Skills fix that. Each skill in this kit is a tight, battle-tested procedure — when to use it, the workflow, the guardrails, and what good output looks like — that your agent loads on demand.

## Quick start

```bash
git clone https://github.com/naman-sharma12345/skillforge-agent-kit.git
cd skillforge-agent-kit

node bin/skillforge.mjs list                     # browse all skills
node bin/skillforge.mjs search ci flaky          # multi-term: every word must match, best first
node bin/skillforge.mjs install code-review --to .claude/skills
node bin/skillforge.mjs install-pack backend --to .claude/skills   # curated role bundle
node bin/skillforge.mjs install-all --to .agent-skills
node bin/skillforge.mjs search security --json   # script-friendly output (includes relevance scores)
```

Or just copy any `skills/<name>/SKILL.md` into your agent's skills folder. That's it — they're plain Markdown with YAML frontmatter.

**Web catalogue:** open `index.html` via any static server (`npm start`, then http://localhost:4173) to search, filter and copy skills in the browser. Search is multi-term (every word must match) and relevance-ranked, with Title/Category sorting; search, category, sort and the open skill all live in the URL, so **Copy share link** shares the exact view (e.g. `?q=flaky+ci&category=Debugging&sort=title`). A deterministic **skill of the day** rotates through the kit by UTC date — a discovery prompt, not a popularity ranking. Every card has a **Details** view with the full workflow, guardrails and example, deep-linkable as `?skill=<slug>` (e.g. `?skill=systematic-debugging`).

## Use it with your agent

- **Claude Code:** install into `.claude/skills/` (project) or `~/.claude/skills/` (personal), then ask naturally — skills trigger from their descriptions.
- **One-command setup (any agent):** `node bin/skillforge.mjs setup cursor --pack frontend` installs the skills *and* writes the instructions file your agent reads (`setup claude` → `.claude/skills/`, `setup codex` → `AGENTS.md`, `setup cursor` → `.cursor/rules/skillforge.mdc`, `setup copilot`, `setup gemini`, `setup generic`). Preview first with `--dry-run`; setup never overwrites an existing instructions file without `--force`, and a refused setup writes nothing.
- **Export only:** `node bin/skillforge.mjs export codex --pack backend` writes just the single instructions file, if you do not want the individual `SKILL.md` copies.
- **Any LLM chat:** copy a skill's contents into the conversation as instructions for that task.

Full walkthrough, per-agent paths and troubleshooting: [Using Skillforge with Codex, Cursor and other agents](docs/using-with-other-agents.md).

## The skills

### Coding

| Skill | What it does |
|---|---|
| [API Design](skills/api-design/SKILL.md) | Use when designing or extending an HTTP/GraphQL API, SDK surface, or internal service contract. |
| [Feature Implementation](skills/feature-implementation/SKILL.md) | Use when implementing a new feature or endpoint in an existing codebase, from a ticket, spec or user request. |
| [Refactor Safely](skills/refactor-safely/SKILL.md) | Use when restructuring code without changing behaviour: extracting modules, renaming, removing duplication or paying down tech debt. |

### Debugging

| Skill | What it does |
|---|---|
| [Flaky Test Hunter](skills/flaky-test-hunter/SKILL.md) | Use when tests pass locally but fail intermittently in CI, or vice versa. |
| [Performance Profiling](skills/performance-profiling/SKILL.md) | Use when something is slow and you need measured improvement, not vibes. |
| [Systematic Debugging](skills/systematic-debugging/SKILL.md) | Use when a bug, crash or wrong output needs a root cause, not a guess. |

### Review

| Skill | What it does |
|---|---|
| [Code Review](skills/code-review/SKILL.md) | Use when reviewing a pull request or diff for correctness, clarity and risk. |
| [PR Description Writer](skills/pr-description/SKILL.md) | Use when writing or improving a pull request title and description from a diff. |
| [Security Review](skills/security-review/SKILL.md) | Use when reviewing code for security issues: auth, input handling, secrets, dependencies or data exposure. |

### Research

| Skill | What it does |
|---|---|
| [Competitive Analysis](skills/competitive-analysis/SKILL.md) | Use when comparing products, tools or companies to inform a decision. |
| [Deep Research](skills/deep-research/SKILL.md) | Use when a question needs evidence from multiple sources, compared and synthesised — not a single search result. |
| [Fact Check](skills/fact-check/SKILL.md) | Use when verifying a claim, statistic, quote or news story before repeating or publishing it. |

### Writing

| Skill | What it does |
|---|---|
| [Docs From Code](skills/docs-from-code/SKILL.md) | Use when generating or updating documentation from source code, schemas or CLI help output. |
| [Release Notes](skills/release-notes/SKILL.md) | Use when turning commits/PRs into release notes or a changelog users will actually read. |
| [Technical Writing](skills/technical-writing/SKILL.md) | Use when writing or rewriting READMEs, guides, API docs or tutorials for developers. |

### Data

| Skill | What it does |
|---|---|
| [Chart Storytelling](skills/chart-storytelling/SKILL.md) | Use when turning data into a chart or short report that makes one point clearly. |
| [Data Cleaning](skills/data-cleaning/SKILL.md) | Use when cleaning, deduplicating or reshaping messy CSV/JSON/spreadsheet data. |
| [SQL Analysis](skills/sql-analysis/SKILL.md) | Use when answering a question with SQL against a database or warehouse. |

### DevOps

| Skill | What it does |
|---|---|
| [CI Failure Triage](skills/ci-failure-triage/SKILL.md) | Use when CI is red and you need to know whether it is the code, the tests, or the infrastructure. |
| [Dockerfile Optimizer](skills/dockerfile-optimizer/SKILL.md) | Use when writing or improving a Dockerfile for size, speed, security and cache efficiency. |
| [Incident Response](skills/incident-response/SKILL.md) | Use when a production incident is happening or just ended: triage, mitigation, comms and postmortem. |

### Productivity

| Skill | What it does |
|---|---|
| [AI Agent Evaluation](skills/agent-evaluation/SKILL.md) | Use when evaluating an AI agent or prompt change: designing test cases, scoring outputs, or comparing models. |
| [Meeting Notes to Actions](skills/meeting-notes/SKILL.md) | Use when turning meeting notes or transcripts into decisions and owned action items. |
| [Task Breakdown & Estimation](skills/task-breakdown/SKILL.md) | Use when breaking a big, vague project into sequenced, estimable tasks. |

### Security

| Skill | What it does |
|---|---|
| [Secure Code Review](skills/secure-code-review/SKILL.md) | Use when doing a focused security pass over a diff or module: auth, injection, secrets, crypto, or data exposure. |
| [Threat Modeling](skills/threat-modeling/SKILL.md) | Use when designing a feature or reviewing a system for threats before code is written, or when a security review needs structure. |
| [Secrets Management](skills/secrets-management/SKILL.md) | Use when handling API keys, tokens and credentials: storage, rotation, least-privilege scoping, or responding to a leaked secret. |

### Mobile

| Skill | What it does |
|---|---|
| [Mobile Debugging](skills/mobile-debugging/SKILL.md) | Use when a mobile app crashes, janks, drains battery, or behaves differently on device versus simulator. |
| [App Store Release](skills/app-store-release/SKILL.md) | Use when preparing an iOS or Android release for App Store / Play Store review, staged rollout, or a rejected-build resubmission. |
| [Offline-First Sync](skills/offline-first-sync/SKILL.md) | Use when a mobile or web app must work offline and sync later without losing edits, duplicating records, or corrupting state. |

### AI

| Skill | What it does |
|---|---|
| [ML Experiment Tracking](skills/ml-experiment-tracking/SKILL.md) | Use when running ML experiments and you need comparable, reproducible results instead of notebook archaeology. |
| [Prompt Engineering](skills/prompt-engineering/SKILL.md) | Use when a prompt is unreliable, too verbose, or fails on edge cases and needs systematic improvement. |
| [RAG Pipeline](skills/rag-pipeline/SKILL.md) | Use when building or debugging retrieval-augmented generation: chunking, embeddings, search quality, or grounded answers. |

### Frontend

| Skill | What it does |
|---|---|
| [Accessibility Audit](skills/accessibility-audit/SKILL.md) | Use when auditing a page or component for accessibility: keyboard, screen readers, contrast, and focus management. |
| [React Performance](skills/react-performance/SKILL.md) | Use when a React app re-renders too much, feels sluggish, or bundle size is hurting load times. |
| [Design System Components](skills/design-system-components/SKILL.md) | Use when building or refactoring reusable UI components in a design system: props API, states, tokens, accessibility and documentation. |

### Backend

| Skill | What it does |
|---|---|
| [Caching Strategies](skills/caching-strategies/SKILL.md) | Use when adding or fixing a cache: choosing what to cache, invalidation, stampedes, or stale-data bugs. |
| [Database Migrations](skills/database-migrations/SKILL.md) | Use when changing a database schema in production: adding columns, backfills, indexes, or risky alterations. |
| [Background Jobs](skills/background-jobs/SKILL.md) | Use when designing or debugging background jobs, queues, cron tasks, or webhooks that must be reliable, idempotent and observable. |

### Career

| Skill | What it does |
|---|---|
| [Open Source Contribution](skills/open-source-contribution/SKILL.md) | Use when contributing to an open-source project: finding issues, following maintainer rules, and getting PRs merged. |
| [Technical Interview Prep](skills/technical-interview-prep/SKILL.md) | Use when preparing for technical interviews: coding rounds, system design, or behavioural stories. |
| [Portfolio Case Study](skills/portfolio-case-study/SKILL.md) | Use when turning a project into a portfolio case study or work sample that shows problem, decisions, trade-offs and measured results. |

### Design

| Skill | What it does |
|---|---|
| [UI Design Critique](skills/ui-design-critique/SKILL.md) | Use when reviewing a screen, mockup or flow for usability, hierarchy and consistency before it ships. |
| [User Journey Mapping](skills/user-journey-mapping/SKILL.md) | Use when mapping how a user gets from first hearing about a product to achieving their goal, to find drop-off and friction. |
| [Design Handoff](skills/design-handoff/SKILL.md) | Use when handing a design to engineering (or reviewing one) so it can be built without guesswork or rework. |

### Data Science

| Skill | What it does |
|---|---|
| [Exploratory Data Analysis](skills/exploratory-data-analysis/SKILL.md) | Use when exploring a new dataset to understand its shape, quality and patterns before modelling or reporting. |
| [A/B Test Analysis](skills/ab-test-analysis/SKILL.md) | Use when designing or analysing an A/B test so the result is a decision, not a p-value screenshot. |
| [Feature Engineering](skills/feature-engineering/SKILL.md) | Use when turning raw data into model features that improve predictions without leaking the future. |

## CLI

| Command | What it does |
|---|---|
| `skillforge list [--category <name>] [--sort relevance\|title\|category] [--limit <n>] [--json]` | List skills |
| `skillforge search <query> [--category <name>] [--sort <mode>] [--limit <n>] [--json]` | Multi-term search (every word must match) with the web catalogue's relevance ranking — literally the same shared module, so CLI and catalogue never disagree. `--json` adds a relevance `score`; a typo'd query gets a "Did you mean…?" suggestion instead of a dead end |
| `skillforge daily [--json]` | Today's skill of the day — the same deterministic pick as the web catalogue, rotating by UTC date |
| `skillforge show <slug>` | Print a skill's full `SKILL.md` |
| `skillforge install <slug> [--to <dir>]` | Copy a skill into a target directory |
| `skillforge install-all [--to <dir>]` | Install the whole kit |
| `skillforge packs [--json]` | List curated skill packs (role bundles) |
| `skillforge install-pack <name> [--to <dir>]` | Install a whole pack: `backend`, `frontend`, `mobile`, `sre`, `ai-builder`, `designer`, `data-scientist`, `founder` |
| `skillforge new <slug> [--category <name>]` | Scaffold a new skill that passes validation |
| `skillforge validate [--json]` | Validate every skill's format (warnings for weak trigger phrases) |
| `skillforge export <agent> [--pack <name>] [--category <name>] [<slug>...]` | Export skills as one instructions file for `codex`, `cursor`, `copilot`, `gemini` or `generic` (`--to <file>`, `--force`) |
| `skillforge setup <agent> [--pack <name>] [--category <name>] [<slug>...]` | One-command setup for `claude`, `codex`, `cursor`, `copilot`, `gemini` or `generic`: install skills + write the agent's instructions file (`--to <project-dir>`, `--dry-run`, `--force`) |
| `skillforge doctor [--to <dir>] [--json]` | Check installed copies against the kit: current, differs (local edit or older version), invalid, unknown, missing-file. Exits 1 unless everything is current — handy in CI |
| `skillforge update [--to <dir>] [--dry-run] [--json]` | Refresh installed copies to the kit version; skills that aren't in the kit are left alone. Preview with `--dry-run` |
| `skillforge categories [--json]` | Category counts |

Zero dependencies. Node ≥ 18. `npm test` runs the test suite.

### Skill packs

Don't want all 48? Install a curated bundle for your role:

```bash
node bin/skillforge.mjs packs                       # see every pack and its skills
node bin/skillforge.mjs install-pack sre --to .claude/skills
```

| Pack | For |
|---|---|
| `backend` | APIs, migrations, caching, jobs, performance, secrets |
| `frontend` | Components, React performance, accessibility, feature work |
| `mobile` | Mobile debugging, offline sync, store releases |
| `sre` | Incidents, CI triage, flaky tests, containers, releases |
| `ai-builder` | Prompting, RAG, agent evaluation, ML experiments |
| `designer` | Critique, journeys, handoff, design systems, accessibility |
| `data-scientist` | Cleaning, EDA, A/B tests, features, SQL, charts |
| `founder` | Research, planning, meetings, writing, product story |

## Anatomy of a skill

```markdown
---
name: systematic-debugging
description: Use when a bug, crash or wrong output needs a root cause, not a guess.
category: Debugging
tags: debugging,bug,root-cause
---

# Systematic Debugging
## Workflow      <- numbered, concrete steps
## Guardrails    <- what the agent must never do
## Output        <- what "done" looks like
## Example prompt
```

The validator enforces this shape, so every skill in the kit is consistent and agent-ready.

## Examples

Worked examples showing prompt → good output, and why the skill changes the result:

- [Debugging a flaky test](examples/debugging-a-flaky-test.md)
- [Reviewing a PR](examples/reviewing-a-pr.md)
- [Fixing a hallucinating RAG chatbot](examples/building-a-rag-chatbot.md)

## FAQ

**Do I need the CLI?** No. Every skill is a plain `SKILL.md` file — copy it into your agent's skills folder and you're done. The CLI just makes browsing, installing, scaffolding and validating faster.

**Which agents does this work with?** Any agent that reads Markdown skill/instruction files: Claude Code (`.claude/skills/`), or Codex, Cursor, Copilot and Gemini CLI via `skillforge export`, or a plain LLM chat where you paste the skill as instructions. See [Using Skillforge with other agents](docs/using-with-other-agents.md).

**How do skills trigger?** Agents match your request against each skill's `description`, which is why every description starts with "Use when…" and the validator warns if yours doesn't.

**Can I write my own skill?** Yes — `node bin/skillforge.mjs new my-skill --category AI` scaffolds one that passes validation, and [Your first skill](docs/your-first-skill.md) walks through trigger descriptions, workflows and guardrails step by step. Then run `npm run build:catalog` and `npm test`, and open a PR.

**Is this just prompts?** A skill is a procedure: trigger, workflow, guardrails, output definition and an example. The validator enforces that shape so skills stay consistent and loadable.

**What licence?** MIT. Use them at work, fork them, ship them in your own kit — a star and a link back are appreciated.

## Roadmap

- [x] More categories: security, mobile, AI/ML, frontend, backend, career (42 skills, 14 categories)
- [x] `skillforge new <slug>` scaffolding command and `--json` output
- [x] Skill packs (curated bundles per role: backend, frontend, mobile, SRE, AI builder, founder)
- [x] Design and data-science categories (48 skills, 16 categories)
- [ ] Community skill ratings and install counts
- [x] Export to popular agents (`skillforge export codex|cursor|copilot|gemini|generic`)
- [x] One-click install for popular agents (`skillforge setup claude|codex|cursor|copilot|gemini|generic`, with `--dry-run`)
- [x] `skillforge doctor` / `skillforge update` for installed copies (drift check + refresh, unknown skills untouched)
- [x] Catalogue discovery: multi-term relevance search, sorting, shareable filter URLs, skill of the day
- [x] CLI search parity: ranked multi-term `search` with `--sort`/`--limit`/scores, did-you-mean suggestions, `skillforge daily`

## Contributing

Adding a skill takes about five minutes — see [CONTRIBUTING.md](CONTRIBUTING.md), or the full walkthrough in [Your first skill](docs/your-first-skill.md). Starter tasks are labelled `good first issue`. Contributors with a merged PR can ask for collaborator access; category maintainers are especially welcome.

## License

[MIT](LICENSE) — copy, fork, ship. A star helps other builders find the kit. ⭐
