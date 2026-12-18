# Using Skillforge with Codex, Cursor and other agents

Skillforge skills are plain Markdown with YAML frontmatter, so they are not
locked to one agent. There are three ways to use them, and picking the right
one matters more than the tool you use:

| Your agent reads… | Use | Why |
|---|---|---|
| Individual skill files, loaded on demand (Claude Code) | `install` / `install-pack` | The agent sees only the skill that matches your request, so context stays small. |
| One instructions file for the whole project (Codex, Cursor, Copilot, Gemini CLI, most others) | `export` | One generated file with a skill index plus each skill's workflow, guardrails and output definition. |
| Nothing persistent (a plain LLM chat) | Paste a skill | Copy one `SKILL.md` into the conversation as instructions for that task. |
| Either of the above, and you want it done in one step | `setup` | One command installs the individual skills and writes the agent's instructions file (Claude Code gets `.claude/skills/` only). Start with `--dry-run` to preview exactly what will be written. |

## One-command setup

```bash
node bin/skillforge.mjs setup cursor --pack frontend --dry-run  # preview, writes nothing
node bin/skillforge.mjs setup cursor --pack frontend            # apply
node bin/skillforge.mjs setup claude --pack backend             # .claude/skills/, no export file
node bin/skillforge.mjs setup codex code-review pr-description  # just these skills
```

`setup <agent>` accepts the same selectors as `export` (`--pack`,
`--category`, or skill slugs) and `--to <project-dir>` if you are not
running it from the project root. For non-Claude agents it installs the
skills into `.agent-skills/` and writes the instructions file from the
table below. If that file already exists, setup refuses to overwrite it
without `--force` — and writes nothing at all, so you never get a
half-finished install. To refresh later, see [Keeping skills up to date](#keeping-skills-up-to-date) (`doctor` / `update`, or re-run setup with `--force`).

## Claude Code (native skills)

```bash
node bin/skillforge.mjs install-pack backend --to .claude/skills   # project skills
node bin/skillforge.mjs install code-review --to ~/.claude/skills  # personal skill
```

Claude Code matches your request against each skill's `description` — which
is why every Skillforge description starts with "Use when…" — and loads the
full skill only when it matches. Prefer this over `export` whenever your
agent supports it: 48 skills on disk cost almost no context until one fires.

## Exporting to a single instructions file

```bash
node bin/skillforge.mjs export codex --pack backend        # writes AGENTS.md
node bin/skillforge.mjs export cursor --pack frontend      # writes .cursor/rules/skillforge.mdc
node bin/skillforge.mjs export copilot code-review systematic-debugging
node bin/skillforge.mjs export gemini --category DevOps    # writes GEMINI.md
node bin/skillforge.mjs export generic --to docs/skills.md # any other agent
```

| Agent | Default file | Notes |
|---|---|---|
| `codex` | `AGENTS.md` | Codex reads `AGENTS.md` as project instructions. |
| `cursor` | `.cursor/rules/skillforge.mdc` | Exported with rule frontmatter (`alwaysApply: false`), so Cursor can pull it in by description instead of loading it on every request. |
| `copilot` | `.github/muse-instructions.md` | Repository-wide custom instructions for GitHub Copilot. |
| `gemini` | `GEMINI.md` | Project context file for Gemini CLI. |
| `generic` | `SKILLFORGE.md` | For Windsurf, Aider, Continue, or anything else that reads a Markdown instructions file — point the tool at it, or rename it to whatever your tool expects. |

Tool conventions change, so if an export lands somewhere your agent ignores,
check that agent's current docs for its instructions filename and re-run with
`--to <that-file>`. The content is the same either way.

### Choose a subset, not everything

An exported file is loaded (or at least offered) as context, so exporting
all 48 skills wastes tokens and dilutes the match. Export what the project
actually does:

- `--pack <name>` — a curated role bundle (`backend`, `frontend`, `mobile`,
  `sre`, `ai-builder`, `founder`); see `skillforge packs`.
- `--category <name>` — one category, e.g. `--category Security`.
- Skill slugs — exactly the skills you want, e.g.
  `export codex code-review flaky-test-hunter`.

The CLI warns when you export the whole kit. That is a warning, not an
error — a small model in a fresh repo may genuinely want everything — but
start with a pack and add skills when you miss them.

### Your existing instructions file is safe

`export` refuses to overwrite an existing file. If you already have an
`AGENTS.md` (or similar), you have three options:

1. Export somewhere else and reference it from your instructions:
   `export codex --pack backend --to docs/skillforge.md`, then add a line
   like "Follow the procedures in `docs/skillforge.md` when a request
   matches a skill there."
2. Merge by hand: export to a temporary file, paste the skill index and the
   skills you want into your existing file.
3. Replace it deliberately with `--force` — only if the existing file holds
   nothing you still need.

Generated exports say "Do not edit by hand" at the top. Treat them like a
lockfile: commit them so your team and CI agents share the same procedures,
and regenerate rather than patch.

## Keeping skills up to date

Installed skills are plain copies, so they drift as the kit improves — or as
you tweak them locally. Two commands manage that:

```bash
node bin/skillforge.mjs doctor    # how do my installed copies compare?
node bin/skillforge.mjs update --dry-run   # preview a refresh
node bin/skillforge.mjs update    # refresh known copies to the kit version
```

`doctor` looks in `.agent-skills/` (or `.claude/skills/` for a Claude-only
setup; point `--to <dir>` anywhere else) and reports each copy as `current`,
`differs`, `invalid`, `unknown` or `missing-file`. A copy that merely
`differs` could be your own edit or an older kit version — the CLI cannot
tell, so it says so instead of guessing. `doctor` exits 1 unless everything
is current, which makes it usable as a CI check. `update` refreshes known
kit skills (overwriting local edits to those copies — preview with
`--dry-run` first) and never touches skills that are not in the kit, so your
own skills in the same folder are safe. For the single-file export
(`AGENTS.md` and friends), re-run `setup --force` or `export --force` with
the same selection.

## Checking it actually works

An instructions file that the agent ignores looks exactly like one that
works — until it doesn't. Verify with a request that should trigger a skill
and has a recognisable shape, for example:

> Review this diff for correctness and edge cases.

With `code-review` installed or exported, a good response separates blocking
issues from suggestions and ends with a verdict. If the agent answers
generically, check, in order:

1. Is the file where this agent actually looks (right name, right folder,
   committed if the agent reads from the repo)?
2. Is the skill in the export? Search the file for its slug.
3. Did you export so many skills that the match got diluted? Trim to a pack.
4. Does the agent need a restart or a new session to pick up instructions?

## A note on trust

A skill is instructions your agent will follow with your tools and your
credentials. That makes skill files a supply chain: read a skill before you
install it, the same way you would read a script before running it. Every
Skillforge skill is short, plain Markdown with no executable content, and
the validator rejects placeholder text — but "read it first" is still the
right habit for any skills kit, including this one.

## Writing skills that travel well

If you author your own skills (see [Your first skill](your-first-skill.md)),
two habits keep them portable across agents:

- Put the trigger in the `description` ("Use when…"), because that is the
  only part some agents see before deciding to load the skill — and it is
  what the export puts in the skill index.
- Keep the body self-contained Markdown: no tool names specific to one
  agent, no references to files that only exist in one setup. A workflow
  that says "run the project's tests" travels; one that names a single
  vendor's command does not.
