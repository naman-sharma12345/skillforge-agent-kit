# Contributing to Skillforge Agent Kit

Thanks for helping make AI agents more capable. New here? [Your first skill](docs/your-first-skill.md) is the full guided walkthrough. The fastest path in:

## Add a skill in 5 minutes

1. Pick a category and a kebab-case slug, e.g. `graphql-review`.
2. Create `skills/<slug>/SKILL.md` (copy an existing skill as a template):

   ```markdown
   ---
   name: graphql-review
   description: Use when reviewing a GraphQL schema or resolver for N+1 queries, auth gaps and breaking changes.
   category: Review
   tags: graphql,review,api
   ---

   # GraphQL Review

   <one-line trigger summary>

   ## Workflow
   1. ...
   ## Guardrails
   - ...
   ## Output
   ...
   ## Example prompt
   > ...
   ```

3. Run the checks:

   ```bash
   npm run build:catalog   # regenerate the web catalogue data
   npm run validate        # every skill must pass
   npm test
   ```

4. Open a PR. Small, focused skills merge fastest.

## Quality bar

- **Trigger-first description.** The frontmatter `description` is how agents decide to load your skill. Say *when* to use it.
- **Real workflow.** Numbered, concrete steps an agent can follow — not generic advice.
- **Guardrails.** What must the agent never do? What should it verify?
- **One example prompt** a real user would type.
- No placeholder text, no copied proprietary prompts, no secrets.

## Becoming a collaborator

Contributors with a merged PR are welcome to ask for collaborator access in the PR thread or an issue — active contributors who review others' skills and keep a category healthy are exactly who we want maintaining this kit. We don't mass-invite strangers; trust is earned through contributions.

## Other contributions

CLI improvements, catalogue features, docs and tests are all welcome. Check the `good first issue` label for starter tasks.
