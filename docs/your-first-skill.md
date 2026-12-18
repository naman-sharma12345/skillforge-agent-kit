# Your first skill

A guided walkthrough for writing a Skillforge skill that an agent will actually
load at the right moment — and that passes the validator first try. It takes
about 15 minutes. If you only want the short version, see
[CONTRIBUTING.md](../CONTRIBUTING.md).

## 1. Pick a job, not a topic

Good skills own one repeatable job: "review a GraphQL schema", "triage a red
CI run", "prepare an App Store release". Bad skills own a topic: "GraphQL",
"DevOps", "being a good engineer". If you cannot finish the sentence
*"Use when …"* with a concrete situation, the skill is too broad — split it.

Check the catalogue first so you are not duplicating a skill:
`node bin/skillforge.mjs search <keyword>`. Improving an existing skill is
just as welcome as adding a new one.

## 2. Scaffold it

```bash
node bin/skillforge.mjs new graphql-review --category Review
```

This creates `skills/graphql-review/SKILL.md` with the required frontmatter
and sections, already passing validation. Categories are fixed (Coding,
Debugging, Review, Research, Writing, Data, DevOps, Productivity, Security,
Mobile, AI, Frontend, Backend, Career, Design, Data Science) so the catalogue stays navigable;
pick the closest one rather than inventing a new category in a skill PR.

## 3. Write the trigger description

The `description` in the frontmatter is the single most important line in the
file: agents match a user's request against it to decide whether to load the
skill at all.

- Start with **"Use when …"** and name the situation, not the skill.
- Include the words a user would actually say ("flaky", "slow query",
  "rejected by App Store review") — those are the match terms.
- Keep it to one sentence, under ~220 characters. The validator warns past
  that, because long descriptions match everything and therefore nothing.

Weak: `Helps with GraphQL.` (No situation, no match terms.)
Strong: `Use when reviewing a GraphQL schema or resolver for N+1 queries, auth gaps and breaking changes.`

## 4. Write a workflow an agent can follow

Four to seven numbered steps. Each step should be an action with a checkable
result, in the order a careful human would do them:

1. Start by gathering evidence (read the diff, reproduce the bug, list the
   constraints) — never by editing.
2. Make the decision the skill exists for, explicitly, before acting on it.
3. Do the smallest version that proves the approach.
4. Verify with something measurable: a test, a query, a screenshot, a count.
5. Report what changed, what was verified, and what is still open.

If a step could apply unchanged to any task ("be careful", "write clean
code"), it is filler — replace it with the specific move this job needs.

## 5. Add guardrails: the expensive mistakes

Guardrails are the "never" list: the failure modes that cost real time or
money in this job. Two to four, each concrete:

- Never approve a schema change that removes a field without a deprecation
  period.
- Never claim a fix works without running the failing test again.
- Never paste a secret into a commit, log line or PR description.

Think about what a confident-but-wrong agent would do here, and forbid that.

## 6. Define the output and give one real example

`## Output` says what "done" looks like in one or two sentences: the artefact,
the evidence, the summary. `## Example prompt` is one quoted request a real
user would type — specific enough to be believable:

> Review this GraphQL schema change before we ship it; I'm worried about N+1s in the new `orders` resolver.

## 7. Validate, test, rebuild the catalogue

```bash
npm run validate        # format errors + trigger-phrase warnings
npm test                # catalogue, packs and CLI stay consistent
npm run build:catalog   # regenerate assets/catalog.json for the web catalogue
```

Fix every error; treat warnings as review comments on your own skill. Then
try the skill for real: install it (`node bin/skillforge.mjs install
graphql-review --to .claude/skills`), give your agent the example prompt, and
check it follows the workflow instead of improvising. That one live run finds
more weak steps than re-reading ever will.

## 8. Open the PR

- One skill per PR; small PRs merge fastest.
- Title it like `feat: add graphql-review skill (Review)`.
- Say in the description what job the skill owns and how you tested it
  (validator output, the live run, or both).
- If it overlaps an existing skill, explain the difference in one line —
  reviewers will ask.

## Checklist before you submit

- [ ] Description starts with "Use when …", one sentence, names the situation
- [ ] Workflow is 4–7 concrete, ordered, checkable steps
- [ ] Guardrails forbid the expensive mistakes specific to this job
- [ ] Output defines "done"; example prompt sounds like a real user
- [ ] `npm run validate`, `npm test` and `npm run build:catalog` all pass
- [ ] You ran the skill once against its own example prompt

Stuck on scope or category? Open an issue labelled `good first issue` and ask
— that is what it is for. Contributors with a merged PR can ask for
collaborator access; see [CONTRIBUTING.md](../CONTRIBUTING.md).
