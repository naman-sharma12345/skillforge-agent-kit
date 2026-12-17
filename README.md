# ⚒️ Skillforge Agent Kit

**Give your AI agent actual skills.** 24 production-ready, copy-paste `SKILL.md` skills for Claude Code, Codex and other coding agents — plus a zero-dependency CLI, a validator, and a searchable web catalogue.

[![CI](https://github.com/naman-sharma12345/skillforge-agent-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/naman-sharma12345/skillforge-agent-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Most agent setups fail the same way: a smart model with no procedure. Skills fix that. Each skill in this kit is a tight, battle-tested procedure — when to use it, the workflow, the guardrails, and what good output looks like — that your agent loads on demand.

## Quick start

```bash
git clone https://github.com/naman-sharma12345/skillforge-agent-kit.git
cd skillforge-agent-kit

node bin/skillforge.mjs list                     # browse all skills
node bin/skillforge.mjs search debugging         # find the right one
node bin/skillforge.mjs install code-review --to .claude/skills
node bin/skillforge.mjs install-all --to .agent-skills
```

Or just copy any `skills/<name>/SKILL.md` into your agent's skills folder. That's it — they're plain Markdown with YAML frontmatter.

**Web catalogue:** open `index.html` via any static server (`npm start`, then http://localhost:4173) to search, filter and copy skills in the browser.

## Use it with your agent

- **Claude Code:** install into `.claude/skills/` (project) or `~/.claude/skills/` (personal), then ask naturally — skills trigger from their descriptions.
- **Codex / other agents:** point the agent at the installed `SKILL.md` files, or paste a skill into your instructions file. The format is deliberately portable Markdown.
- **Any LLM chat:** copy a skill's contents into the conversation as instructions for that task.

## The skills

### Coding

| Skill | What it does |
|---|---|
| [Feature Implementation](skills/feature-implementation/SKILL.md) | Use when implementing a new feature or endpoint in an existing codebase, from a ticket, spec or user request. |
| [Refactor Safely](skills/refactor-safely/SKILL.md) | Use when restructuring code without changing behaviour: extracting modules, renaming, removing duplication or paying down tech debt. |
| [API Design](skills/api-design/SKILL.md) | Use when designing or extending an HTTP/GraphQL API, SDK surface, or internal service contract. |

### Debugging

| Skill | What it does |
|---|---|
| [Systematic Debugging](skills/systematic-debugging/SKILL.md) | Use when a bug, crash or wrong output needs a root cause, not a guess. |
| [Flaky Test Hunter](skills/flaky-test-hunter/SKILL.md) | Use when tests pass locally but fail intermittently in CI, or vice versa. |
| [Performance Profiling](skills/performance-profiling/SKILL.md) | Use when something is slow and you need measured improvement, not vibes. |

### Review

| Skill | What it does |
|---|---|
| [Code Review](skills/code-review/SKILL.md) | Use when reviewing a pull request or diff for correctness, clarity and risk. |
| [Security Review](skills/security-review/SKILL.md) | Use when reviewing code for security issues: auth, input handling, secrets, dependencies or data exposure. |
| [PR Description Writer](skills/pr-description/SKILL.md) | Use when writing or improving a pull request title and description from a diff. |

### Research

| Skill | What it does |
|---|---|
| [Deep Research](skills/deep-research/SKILL.md) | Use when a question needs evidence from multiple sources, compared and synthesised — not a single search result. |
| [Fact Check](skills/fact-check/SKILL.md) | Use when verifying a claim, statistic, quote or news story before repeating or publishing it. |
| [Competitive Analysis](skills/competitive-analysis/SKILL.md) | Use when comparing products, tools or companies to inform a decision. |

### Writing

| Skill | What it does |
|---|---|
| [Technical Writing](skills/technical-writing/SKILL.md) | Use when writing or rewriting READMEs, guides, API docs or tutorials for developers. |
| [Release Notes](skills/release-notes/SKILL.md) | Use when turning commits/PRs into release notes or a changelog users will actually read. |
| [Docs From Code](skills/docs-from-code/SKILL.md) | Use when generating or updating documentation from source code, schemas or CLI help output. |

### Data

| Skill | What it does |
|---|---|
| [SQL Analysis](skills/sql-analysis/SKILL.md) | Use when answering a question with SQL against a database or warehouse. |
| [Data Cleaning](skills/data-cleaning/SKILL.md) | Use when cleaning, deduplicating or reshaping messy CSV/JSON/spreadsheet data. |
| [Chart Storytelling](skills/chart-storytelling/SKILL.md) | Use when turning data into a chart or short report that makes one point clearly. |

### DevOps

| Skill | What it does |
|---|---|
| [CI Failure Triage](skills/ci-failure-triage/SKILL.md) | Use when CI is red and you need to know whether it is the code, the tests, or the infrastructure. |
| [Incident Response](skills/incident-response/SKILL.md) | Use during or after a production incident: triage, mitigation, comms and postmortem. |
| [Dockerfile Optimizer](skills/dockerfile-optimizer/SKILL.md) | Use when writing or improving a Dockerfile for size, speed, security and cache efficiency. |

### Productivity

| Skill | What it does |
|---|---|
| [Meeting Notes to Actions](skills/meeting-notes/SKILL.md) | Use when turning meeting notes or transcripts into decisions and owned action items. |
| [Task Breakdown & Estimation](skills/task-breakdown/SKILL.md) | Use when breaking a big, vague project into sequenced, estimable tasks. |
| [AI Agent Evaluation](skills/agent-evaluation/SKILL.md) | Use when evaluating an AI agent or prompt change: designing test cases, scoring outputs, or comparing models. |

## CLI

| Command | What it does |
|---|---|
| `skillforge list [--category <name>]` | List skills |
| `skillforge search <query>` | Search name, tags, category, description |
| `skillforge show <slug>` | Print a skill's full `SKILL.md` |
| `skillforge install <slug> [--to <dir>]` | Copy a skill into a target directory |
| `skillforge install-all [--to <dir>]` | Install the whole kit |
| `skillforge validate` | Validate every skill's format |
| `skillforge categories` | Category counts |

Zero dependencies. Node ≥ 18. `npm test` runs the test suite.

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

## Roadmap

- [ ] More categories: security, mobile, ML/data science, design
- [ ] Skill packs (curated bundles per role: backend, frontend, SRE, founder)
- [ ] `skillforge new <slug>` scaffolding command
- [ ] Community skill ratings and install counts
- [ ] One-click install for popular agents

## Contributing

Adding a skill takes about five minutes — see [CONTRIBUTING.md](CONTRIBUTING.md). Starter tasks are labelled `good first issue`. Contributors with a merged PR can ask for collaborator access; category maintainers are especially welcome.

## License

[MIT](LICENSE) — copy, fork, ship. A star helps other builders find the kit. ⭐
