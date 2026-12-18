import { readdir, readFile, mkdir, copyFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
// One search implementation for both surfaces: the CLI imports the exact
// module the web catalogue ships, so ranking can never drift between them.
import { searchCatalogue, scoreSkill, skillOfDay, SORT_MODES } from "../assets/catalogue-search.js";

export { SORT_MODES, skillOfDay };

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SKILLS_DIR = path.join(ROOT, "skills");
export const CATEGORIES = ["Coding", "Debugging", "Review", "Research", "Writing", "Data", "DevOps", "Productivity", "Security", "Mobile", "AI", "Frontend", "Backend", "Career", "Design", "Data Science"];

export function parseFrontmatter(text) {
  const m = String(text).match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: String(text), error: "missing frontmatter block" };
  const data = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: m[2], error: null };
}

export function validateSkill(slug, text) {
  const errors = [];
  const { data, body, error } = parseFrontmatter(text);
  if (error) errors.push(error);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push(`slug "${slug}" must be kebab-case`);
  if (data.name !== slug) errors.push(`frontmatter name "${data.name ?? ""}" must match folder "${slug}"`);
  if (!data.description || data.description.length < 40) errors.push("description must be at least 40 characters and say when to use the skill");
  if (!CATEGORIES.includes(data.category)) errors.push(`category "${data.category ?? ""}" must be one of: ${CATEGORIES.join(", ")}`);
  if (!data.tags) errors.push("tags are required (comma-separated)");
  for (const section of ["## Workflow", "## Guardrails", "## Output", "## Example prompt"]) {
    if (!body.includes(section)) errors.push(`missing section: ${section}`);
  }
  if (!/^\d+\.\s/m.test(body)) errors.push("workflow must contain numbered steps");
  if (body.trim().length < 400) errors.push("skill body is too thin (<400 chars) — add real instructions");
  if (/lorem ipsum|TODO|FIXME|placeholder/i.test(body)) errors.push("contains placeholder text");
  return errors;
}

export function skillWarnings(slug, text) {
  const warnings = [];
  const { data, body } = parseFrontmatter(text);
  if (data.description && !/^use when\b/i.test(data.description.trim()))
    warnings.push('description should start with a trigger phrase ("Use when...") so agents know when to load it');
  if (data.description && data.description.length > 220)
    warnings.push("description is long (>220 chars); agents match on it, keep it tight");
  const steps = (body.match(/^\d+\.\s/gm) ?? []).length;
  if (steps > 0 && steps < 4) warnings.push(`workflow has only ${steps} steps; most good skills need 4-7`);
  if (!body.includes("## Example prompt") || !/## Example prompt\s*\n+>\s*\S/.test(body))
    warnings.push("example prompt should be a quoted, realistic request");
  return warnings;
}

export function skillTemplate(slug, category = "Coding") {
  const title = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return `---
name: ${slug}
description: Use when ${slug.replaceAll("-", " ")} is the task at hand and a repeatable procedure beats improvising.
category: ${category}
tags: ${slug.split("-")[0]},workflow
---

# ${title}

Use when ${slug.replaceAll("-", " ")} is the task at hand and a repeatable procedure beats improvising.

## Workflow

1. Restate the goal, constraints and definition of done before starting; ask only if a missing fact changes the approach.
2. Gather the relevant context (code, data, docs, prior decisions) and note assumptions explicitly.
3. Do the smallest version that proves the approach, then expand to the full scope.
4. Verify the result against the definition of done with tests, measurements or a checklist — not by eyeballing.
5. Summarise what changed, what was verified, and any follow-ups or risks left open.

## Guardrails

- Prefer the project's existing conventions over personal preference.
- Never claim verification you did not actually run.
- Stop and surface blockers early instead of silently working around them.

## Output

A completed result with verification evidence, key decisions, and open follow-ups listed.

## Example prompt

> Help me with ${slug.replaceAll("-", " ")} for this project, following the workflow and guardrails.
`;
}

export async function scaffoldSkill(slug, { category = "Coding", dir = SKILLS_DIR } = {}) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) throw new Error(`slug "${slug ?? ""}" must be kebab-case`);
  if (!CATEGORIES.includes(category)) throw new Error(`category "${category}" must be one of: ${CATEGORIES.join(", ")}`);
  const destDir = path.join(path.resolve(dir), slug);
  const dest = path.join(destDir, "SKILL.md");
  try { await stat(dest); throw new Error(`skill already exists: ${dest}`); } catch (e) { if (e.code !== "ENOENT") throw e; }
  await mkdir(destDir, { recursive: true });
  const text = skillTemplate(slug, category);
  await writeFile(dest, text, { flag: "wx" });
  return { dest, errors: validateSkill(slug, text), warnings: skillWarnings(slug, text) };
}

export function publicSkill(s) {
  const { slug, title, category, tags, description, example, path: p } = s;
  return { slug, title, category, tags, description, example, path: p };
}

export async function loadSkills(dir = SKILLS_DIR) {
  const entries = await readdir(dir, { withFileTypes: true });
  const skills = [];
  for (const e of entries.filter((x) => x.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(dir, e.name, "SKILL.md");
    const text = await readFile(file, "utf8");
    const { data, body } = parseFrontmatter(text);
    const title = (body.match(/^#\s+(.+)$/m) ?? [])[1] ?? e.name;
    skills.push({
      slug: e.name, title, category: data.category ?? "", description: data.description ?? "",
      tags: (data.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      example: (body.match(/## Example prompt\s*\n+>\s*(.+)/) ?? [])[1] ?? "",
      path: `skills/${e.name}/SKILL.md`, file, text,
      errors: validateSkill(e.name, text),
      warnings: skillWarnings(e.name, text),
    });
  }
  return skills;
}

// Multi-term AND search with relevance ranking — identical semantics to the
// web catalogue (shared module above): every term must match somewhere, and
// title/slug/tag hits outrank description/example hits. `sort` is one of
// SORT_MODES; `limit` (positive integer) truncates after sorting.
export function searchSkills(skills, query = "", category = "", { sort = "relevance", limit = 0 } = {}) {
  if (!SORT_MODES.includes(sort))
    throw new Error(`Unknown sort: ${sort}. Available sorts: ${SORT_MODES.join(", ")}`);
  if (limit && (!Number.isInteger(limit) || limit < 1))
    throw new Error(`--limit must be a positive integer, got "${limit}"`);
  // Category matching is case-insensitive here (CLI-friendly); the shared
  // catalogue module compares exactly, so resolve to the canonical spelling.
  const canonical = category
    ? CATEGORIES.find((c) => c.toLowerCase() === String(category).trim().toLowerCase()) ?? ""
    : "";
  const pool = category && !canonical
    ? skills.filter((s) => s.category.toLowerCase() === String(category).trim().toLowerCase())
    : skills;
  const found = searchCatalogue(pool, { query, category: canonical, sort });
  return limit ? found.slice(0, limit) : found;
}

// Ranked results with their relevance scores, for `--json` consumers that
// want to threshold or display match strength. Score is 0 for an empty query.
export function searchSkillsScored(skills, query = "", category = "", options = {}) {
  return searchSkills(skills, query, category, options)
    .map((skill) => ({ skill, score: scoreSkill(skill, query) }));
}

function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return rows[a.length][b.length];
}

// "Did you mean…?" for a search that matched nothing: skills whose slug,
// title words or tags are within a small edit distance of a query term, or
// share a prefix with one. Suggestions only — never silently substitutes.
export function suggestSkills(skills, query = "", max = 3) {
  const terms = String(query).toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
  if (!terms.length) return [];
  const scored = [];
  for (const skill of skills) {
    // Slug/title words are stronger evidence than tags, so tag matches
    // carry a small penalty when ranking equally-close suggestions.
    const words = [
      ...[...skill.slug.split("-"),
        ...skill.title.toLowerCase().split(/[^a-z0-9]+/)].map((w) => [w, 0]),
      ...skill.tags.flatMap((t) => t.toLowerCase().split(/[^a-z0-9]+/)).map((w) => [w, 0.5]),
    ].filter(([w]) => w.length >= 3);
    let best = Infinity, bestRaw = Infinity;
    for (const term of terms)
      for (const [word, penalty] of words) {
        const d = word.startsWith(term) || term.startsWith(word) ? 1 : editDistance(term, word);
        if (d + penalty < best) { best = d + penalty; bestRaw = d; }
      }
    const threshold = Math.max(...terms.map((t) => (t.length >= 7 ? 3 : 2)));
    if (bestRaw <= threshold) scored.push({ skill, distance: best });
  }
  return scored
    .sort((a, b) => a.distance - b.distance || a.skill.slug.localeCompare(b.skill.slug))
    .slice(0, max)
    .map(({ skill }) => skill);
}

export async function installSkill(skill, targetDir) {
  const destDir = path.join(path.resolve(targetDir), skill.slug);
  await mkdir(destDir, { recursive: true });
  const dest = path.join(destDir, "SKILL.md");
  await copyFile(skill.file, dest);
  const info = await stat(dest);
  return { dest, bytes: info.size };
}

export function formatList(skills) {
  return skills.map((s) => `${s.slug.padEnd(26)} ${s.category.padEnd(13)} ${s.title}`).join("\n");
}

export const PACKS = {
  backend: {
    description: "APIs, data and services: design, migrations, caching, jobs and the debugging to keep them honest.",
    skills: ["api-design", "database-migrations", "caching-strategies", "background-jobs", "systematic-debugging", "performance-profiling", "secrets-management", "code-review"],
  },
  frontend: {
    description: "Interfaces that are fast and usable: components, performance, accessibility and shipping features cleanly.",
    skills: ["design-system-components", "react-performance", "accessibility-audit", "feature-implementation", "code-review", "technical-writing"],
  },
  mobile: {
    description: "Native and cross-platform apps: debugging, offline sync, accessibility and store releases.",
    skills: ["mobile-debugging", "offline-first-sync", "app-store-release", "accessibility-audit", "feature-implementation"],
  },
  sre: {
    description: "Reliability work: incidents, CI failures, flaky tests, containers and calm releases.",
    skills: ["incident-response", "ci-failure-triage", "flaky-test-hunter", "dockerfile-optimizer", "systematic-debugging", "secrets-management", "release-notes"],
  },
  "ai-builder": {
    description: "Building with LLMs: prompts, RAG, evaluation, experiments and checking what the model claims.",
    skills: ["prompt-engineering", "rag-pipeline", "agent-evaluation", "ml-experiment-tracking", "deep-research", "fact-check"],
  },
  designer: {
    description: "Product design end to end: critique, journeys, handoff, accessibility and telling the story with data.",
    skills: ["ui-design-critique", "user-journey-mapping", "design-handoff", "design-system-components", "accessibility-audit", "chart-storytelling"],
  },
  "data-scientist": {
    description: "From messy data to decisions: cleaning, exploration, experiments, features and honest charts.",
    skills: ["data-cleaning", "exploratory-data-analysis", "ab-test-analysis", "feature-engineering", "sql-analysis", "chart-storytelling", "ml-experiment-tracking"],
  },
  founder: {
    description: "Small-team leverage: research, planning, meetings, writing and telling the product story.",
    skills: ["competitive-analysis", "task-breakdown", "meeting-notes", "technical-writing", "chart-storytelling", "portfolio-case-study", "release-notes"],
  },
};

export function resolvePack(name, skills) {
  const pack = PACKS[name];
  if (!pack) throw new Error(`Unknown pack: ${name ?? "(none)"}. Available packs: ${Object.keys(PACKS).join(", ")}`);
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  const missing = pack.skills.filter((slug) => !bySlug.has(slug));
  if (missing.length) throw new Error(`Pack "${name}" references missing skills: ${missing.join(", ")}`);
  return { name, description: pack.description, skills: pack.skills.map((slug) => bySlug.get(slug)) };
}

export function listPacks(skills) {
  return Object.keys(PACKS).map((name) => {
    const { description, skills: members } = resolvePack(name, skills);
    return { name, description, skills: members.map((s) => s.slug) };
  });
}

// --- Export to other agents -------------------------------------------------
// Claude Code loads individual SKILL.md files on demand (use `install` /
// `install-pack`). Agents that read a single instructions file instead get a
// combined export: an index of trigger descriptions plus each skill's body.
export const AGENT_TARGETS = {
  codex: { label: "Codex (AGENTS.md)", file: "AGENTS.md" },
  cursor: { label: "Cursor (.cursor/rules)", file: ".cursor/rules/skillforge.mdc" },
  copilot: { label: "GitHub Copilot", file: ".github/muse-instructions.md" },
  gemini: { label: "Gemini CLI (GEMINI.md)", file: "GEMINI.md" },
  generic: { label: "Any agent / LLM chat", file: "SKILLFORGE.md" },
};

export function resolveExportSkills(skills, { pack = "", category = "", slugs = [] } = {}) {
  const selectors = [pack && "pack", category && "category", slugs.length && "slugs"].filter(Boolean);
  if (selectors.length > 1)
    throw new Error(`Pick one selector (--pack, --category, or skill slugs), not ${selectors.join(" + ")}`);
  if (pack) return resolvePack(pack, skills).skills;
  if (category) {
    const found = searchSkills(skills, "", category);
    if (!found.length) throw new Error(`No skills in category "${category}". Categories: ${CATEGORIES.join(", ")}`);
    return found;
  }
  if (slugs.length) {
    const bySlug = new Map(skills.map((s) => [s.slug, s]));
    const missing = slugs.filter((slug) => !bySlug.has(slug));
    if (missing.length) throw new Error(`Unknown skill(s): ${missing.join(", ")}. Run: skillforge list`);
    return slugs.map((slug) => bySlug.get(slug));
  }
  return skills;
}

export function exportForAgent(agent, skills) {
  const target = AGENT_TARGETS[agent];
  if (!target)
    throw new Error(`Unknown agent: ${agent ?? "(none)"}. Available agents: ${Object.keys(AGENT_TARGETS).join(", ")} (for Claude Code use install / install-pack instead)`);
  if (!skills.length) throw new Error("Nothing to export: no skills selected");
  const index = skills.map((s) => `- **${s.title}** (\`${s.slug}\`) — ${s.description}`).join("\n");
  const bodies = skills.map((s) => {
    const { body } = parseFrontmatter(s.text);
    return body.trim().replace(/^#\s+.+$/m, `## Skill: ${s.title}`).replace(/^## (?!Skill:)/gm, "### ");
  }).join("\n\n---\n\n");
  const header = [
    `# Skillforge skills for ${target.label}`,
    "",
    "Generated by Skillforge Agent Kit (`skillforge export`). Do not edit by hand —",
    "re-run the export to update. Each skill below is a procedure: when a request",
    "matches a skill's \"Use when…\" description, follow its Workflow, respect its",
    "Guardrails, and produce its Output. If no skill matches, work normally.",
    "",
    "## Skill index",
    "",
    index,
    "",
    "---",
    "",
  ].join("\n");
  const frontmatter = agent === "cursor"
    ? "---\ndescription: Skillforge agent skills — procedures for coding, debugging, review and more\nalwaysApply: false\n---\n\n"
    : "";
  return { agent, label: target.label, file: target.file, count: skills.length, content: frontmatter + header + bodies + "\n" };
}

export async function writeExport(agent, skills, { to = "", force = false } = {}) {
  const exported = exportForAgent(agent, skills);
  const dest = path.resolve(to || exported.file);
  if (!force) {
    try {
      await stat(dest);
      throw new Error(`${dest} already exists — refusing to overwrite it. Re-run with --force, or pick another path with --to <file>.`);
    } catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, exported.content);
  return { ...exported, dest, bytes: Buffer.byteLength(exported.content) };
}

// --- One-command setup ------------------------------------------------------
// `setup` is the one-click path: it writes the agent's instructions file
// (export) AND installs the individual SKILL.md files, in one command.
// Claude Code needs no export file — it loads .claude/skills/ directly.
export const SETUP_AGENTS = {
  claude: { label: "Claude Code (.claude/skills)", skillsDir: ".claude/skills", file: null },
  ...Object.fromEntries(Object.entries(AGENT_TARGETS).map(([k, v]) => [k, { ...v, skillsDir: ".agent-skills" }])),
};

export function planSetup(agent, selected, { root = "." } = {}) {
  const target = SETUP_AGENTS[agent];
  if (!target)
    throw new Error(`Unknown agent: ${agent ?? "(none)"}. Available agents: ${Object.keys(SETUP_AGENTS).join(", ")}`);
  if (!selected.length) throw new Error("Nothing to set up: no skills selected");
  const base = path.resolve(root);
  return {
    agent, label: target.label, count: selected.length,
    slugs: selected.map((s) => s.slug),
    exportFile: target.file ? path.join(base, target.file) : null,
    skillsDir: path.join(base, target.skillsDir),
  };
}

export async function setupAgent(agent, selected, { root = ".", dryRun = false, force = false } = {}) {
  const plan = planSetup(agent, selected, { root });
  let wouldOverwrite = false;
  if (plan.exportFile) {
    try { await stat(plan.exportFile); wouldOverwrite = true; }
    catch (e) { if (e.code !== "ENOENT") throw e; }
  }
  if (dryRun) return { ...plan, dryRun: true, wouldOverwrite, installed: [] };
  // Check before writing anything, so a refused setup leaves no half-install.
  if (wouldOverwrite && !force)
    throw new Error(`${plan.exportFile} already exists — refusing to overwrite it. Re-run with --force, or use export --to <file> for a custom path. Nothing was written.`);
  const installed = [];
  for (const skill of selected) installed.push((await installSkill(skill, plan.skillsDir)).dest);
  let exported = null;
  if (plan.exportFile) exported = await writeExport(agent, selected, { to: plan.exportFile, force });
  return { ...plan, dryRun: false, wouldOverwrite, installed, exported };
}

// --- Doctor / update for installed copies -----------------------------------
// Installed skills are plain copies, so they drift: the kit improves, or the
// user edits a copy locally. `doctor` reports how each installed copy compares
// with the kit; `update` refreshes known copies back to the kit version.
// A copy that merely differs is reported as "differs", never "outdated" —
// the CLI cannot tell a local edit from an old version, and must not guess.
export async function inspectInstalled(skills, dir = ".agent-skills") {
  const base = path.resolve(dir);
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  let folders;
  try {
    folders = (await readdir(base, { withFileTypes: true }))
      .filter((e) => e.isDirectory()).map((e) => e.name).sort();
  } catch (e) {
    if (e.code === "ENOENT") return { dir: base, exists: false, entries: [], counts: {} };
    throw e;
  }
  const entries = [];
  for (const slug of folders) {
    const file = path.join(base, slug, "SKILL.md");
    let text;
    try { text = await readFile(file, "utf8"); }
    catch (e) {
      if (e.code !== "ENOENT") throw e;
      entries.push({ slug, status: bySlug.has(slug) ? "missing-file" : "unknown", errors: [] });
      continue;
    }
    const errors = validateSkill(slug, text);
    if (!bySlug.has(slug)) entries.push({ slug, status: "unknown", errors });
    else if (errors.length) entries.push({ slug, status: "invalid", errors });
    else entries.push({ slug, status: text === bySlug.get(slug).text ? "current" : "differs", errors: [] });
  }
  const counts = {};
  for (const e of entries) counts[e.status] = (counts[e.status] ?? 0) + 1;
  return { dir: base, exists: true, entries, counts };
}

export async function updateInstalled(skills, dir = ".agent-skills", { dryRun = false } = {}) {
  const report = await inspectInstalled(skills, dir);
  if (!report.exists)
    throw new Error(`No installed skills found at ${report.dir} — run skillforge setup or install first, or point --to at your skills folder.`);
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  const refreshed = [], skipped = [], alreadyCurrent = [];
  for (const entry of report.entries) {
    if (entry.status === "current") { alreadyCurrent.push(entry.slug); continue; }
    if (entry.status === "unknown") { skipped.push(entry.slug); continue; }
    // differs / invalid / missing-file: a known kit skill, safe to refresh.
    if (!dryRun) await installSkill(bySlug.get(entry.slug), report.dir);
    refreshed.push(entry.slug);
  }
  return { dir: report.dir, dryRun, refreshed, skipped, alreadyCurrent };
}
