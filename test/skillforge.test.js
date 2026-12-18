import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, mkdtemp, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { loadSkills, searchSkills, validateSkill, skillWarnings, scaffoldSkill, publicSkill, parseFrontmatter, installSkill, PACKS, listPacks, resolvePack, AGENT_TARGETS, resolveExportSkills, exportForAgent, writeExport, setupAgent, planSetup, inspectInstalled, updateInstalled, searchSkillsScored, suggestSkills, skillOfDay as libSkillOfDay, SETUP_AGENTS, CATEGORIES } from "../src/lib.js";

const skills = await loadSkills();

test("catalogue has at least 20 skills across all categories", () => {
  assert.ok(skills.length >= 20, `got ${skills.length}`);
  for (const c of CATEGORIES) assert.ok(skills.some((s) => s.category === c), `missing category ${c}`);
});

test("every skill passes validation", () => {
  for (const s of skills) assert.deepEqual(s.errors, [], `${s.slug}: ${s.errors.join("; ")}`);
});

test("slugs are unique", () => {
  assert.equal(new Set(skills.map((s) => s.slug)).size, skills.length);
});

test("search finds skills by tag, title and category filter", () => {
  assert.ok(searchSkills(skills, "debugging").length >= 2);
  assert.ok(searchSkills(skills, "sql").some((s) => s.slug === "sql-analysis"));
  assert.ok(searchSkills(skills, "", "DevOps").every((s) => s.category === "DevOps"));
  assert.equal(searchSkills(skills, "zzzz-no-match").length, 0);
});

test("validator rejects broken skills", () => {
  const bad = "---\nname: wrong\ndescription: short\ncategory: Nope\n---\n# Hi\nTODO write this";
  const errors = validateSkill("my-skill", bad);
  assert.ok(errors.length >= 4, errors.join("; "));
});

test("frontmatter parser reads fields", () => {
  const { data, body } = parseFrontmatter("---\nname: x\ndescription: hello: world\n---\n# Title");
  assert.equal(data.name, "x");
  assert.equal(data.description, "hello: world");
  assert.match(body, /# Title/);
});

test("install copies a skill into a target directory", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-"));
  const skill = skills.find((s) => s.slug === "code-review");
  const { dest, bytes } = await installSkill(skill, dir);
  assert.ok(bytes > 400);
  assert.match(await readFile(dest, "utf8"), /name: code-review/);
});

test("web catalogue data matches skills on disk", async () => {
  const catalog = JSON.parse(await readFile(new URL("../assets/catalog.json", import.meta.url), "utf8"));
  assert.equal(catalog.length, skills.length);
  assert.deepEqual(catalog.map((c) => c.slug).sort(), skills.map((s) => s.slug).sort());
  for (const c of catalog) {
    assert.ok(c.title && c.category && c.description && c.example, c.slug);
  }
});

test("validator warns on missing trigger phrase but does not error", () => {
  const text = `---\nname: demo-skill\ndescription: Helps with demos and walkthroughs for stakeholders and teams.\ncategory: Coding\ntags: demo\n---\n\n# Demo\n\n## Workflow\n\n1. One.\n2. Two.\n3. Three.\n4. Four.\n\n## Guardrails\n\n- Be careful and specific in every step you take here.\n\n## Output\n\nA demo.\n\n## Example prompt\n\n> Demo this feature for the team.\n`;
  assert.ok(skillWarnings("demo-skill", text).some((w) => w.includes("Use when")));
  const good = text.replace("Helps with demos", "Use when demos");
  assert.equal(skillWarnings("demo-skill", good).filter((w) => w.includes("Use when")).length, 0);
});

test("every shipped skill description starts with a trigger phrase", () => {
  for (const s of skills) assert.match(s.description, /^Use when\b/, s.slug);
});

test("scaffold creates a valid skill and refuses duplicates/bad input", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-new-"));
  const { dest, errors } = await scaffoldSkill("my-new-skill", { category: "AI", dir });
  assert.deepEqual(errors, []);
  assert.match(await readFile(dest, "utf8"), /name: my-new-skill/);
  await assert.rejects(() => scaffoldSkill("my-new-skill", { category: "AI", dir }), /already exists/);
  await assert.rejects(() => scaffoldSkill("Not Kebab", { dir }), /kebab-case/);
  await assert.rejects(() => scaffoldSkill("ok-slug", { category: "Nope", dir }), /category/);
});

test("publicSkill exposes JSON-safe catalogue fields only", () => {
  const pub = publicSkill(skills[0]);
  assert.deepEqual(Object.keys(pub).sort(), ["category", "description", "example", "path", "slug", "tags", "title"]);
  assert.equal(JSON.parse(JSON.stringify(pub)).slug, skills[0].slug);
});

test("every pack references real skills, without duplicates", () => {
  const slugs = new Set(skills.map((s) => s.slug));
  for (const [name, pack] of Object.entries(PACKS)) {
    assert.ok(pack.description.length > 30, name);
    assert.ok(pack.skills.length >= 4, name);
    assert.equal(new Set(pack.skills).size, pack.skills.length, `${name} has duplicate skills`);
    for (const slug of pack.skills) assert.ok(slugs.has(slug), `${name} references missing skill ${slug}`);
  }
});

test("resolvePack returns members in order and rejects unknown packs", () => {
  const pack = resolvePack("backend", skills);
  assert.deepEqual(pack.skills.map((s) => s.slug), PACKS.backend.skills);
  assert.throws(() => resolvePack("nope", skills), /Unknown pack.*backend/);
  assert.deepEqual(listPacks(skills).map((p) => p.name), Object.keys(PACKS));
});

test("catalogue detail view is wired up (dialog, button, deep link)", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.match(html, /<dialog id="detail"/);
  assert.match(app, /data-details/);
  assert.match(app, /openDetail/);
  assert.match(app, /parseCatalogueState\(location\.search\)/);
  assert.match(app, /initial\.skill/);
  // Skill text must be escaped before any Markdown rendering.
  assert.match(app, /const inline = \(t\) => esc\(t\)/);
});

test("your-first-skill guide covers the full authoring path", async () => {
  const guide = await readFile(new URL("../docs/your-first-skill.md", import.meta.url), "utf8");
  for (const needle of ["Use when", "skillforge.mjs new", "Guardrails", "npm run validate", "npm run build:catalog", "Checklist"])
    assert.ok(guide.includes(needle), `guide missing: ${needle}`);
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes("docs/your-first-skill.md"), "README must link the guide");
});

test("export builds a single instructions file per agent target", () => {
  const pack = resolveExportSkills(skills, { pack: "backend" });
  assert.deepEqual(pack.map((s) => s.slug), PACKS.backend.skills);
  const codex = exportForAgent("codex", pack);
  assert.equal(codex.file, "AGENTS.md");
  assert.match(codex.content, /## Skill index/);
  assert.match(codex.content, /## Skill: API Design/);
  assert.ok(!codex.content.includes("category: Coding"), "frontmatter must be stripped from export bodies");
  const cursor = exportForAgent("cursor", pack);
  assert.equal(cursor.file, ".cursor/rules/skillforge.mdc");
  assert.match(cursor.content, /^---\ndescription: .*\nalwaysApply: false\n---/);
  assert.throws(() => exportForAgent("claude", pack), /Unknown agent.*install/);
  assert.throws(() => resolveExportSkills(skills, { pack: "backend", category: "Data" }), /Pick one selector/);
  assert.throws(() => resolveExportSkills(skills, { slugs: ["nope"] }), /Unknown skill/);
  assert.equal(resolveExportSkills(skills, { category: "security" }).length, 3);
  for (const target of Object.values(AGENT_TARGETS)) assert.ok(target.file && target.label);
});

test("writeExport refuses to overwrite without --force", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-export-"));
  const to = path.join(dir, "AGENTS.md");
  const selected = resolveExportSkills(skills, { slugs: ["code-review"] });
  const first = await writeExport("codex", selected, { to });
  assert.equal(first.count, 1);
  assert.match(await readFile(to, "utf8"), /code-review/);
  await assert.rejects(() => writeExport("codex", selected, { to }), /refusing to overwrite/);
  const forced = await writeExport("codex", selected, { to, force: true });
  assert.ok(forced.bytes > 400);
});

test("using-with-other-agents guide covers export targets and safety", async () => {
  const guide = await readFile(new URL("../docs/using-with-other-agents.md", import.meta.url), "utf8");
  for (const needle of ["AGENTS.md", ".cursor/rules/skillforge.mdc", "muse-instructions.md", "GEMINI.md", "--pack", "--force", "refuses to overwrite", "supply chain", "setup cursor", "--dry-run"])
    assert.ok(guide.includes(needle), `guide missing: ${needle}`);
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes("docs/using-with-other-agents.md"), "README must link the guide");
});

test("setup installs skills plus the agent instructions file in one command", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-setup-"));
  const selected = resolveExportSkills(skills, { pack: "frontend" });
  const dry = await setupAgent("cursor", selected, { root: dir, dryRun: true });
  assert.equal(dry.count, selected.length);
  assert.match(dry.exportFile, /\.cursor\/rules\/skillforge\.mdc$/);
  assert.deepEqual(await readdir(dir), [], "dry run must write nothing");
  const done = await setupAgent("cursor", selected, { root: dir });
  assert.equal(done.installed.length, selected.length);
  assert.match(await readFile(done.exportFile, "utf8"), /alwaysApply: false/);
  assert.match(await readFile(path.join(done.skillsDir, "code-review", "SKILL.md"), "utf8"), /name: code-review/);
  // Refusing to overwrite must leave no half-install behind.
  await assert.rejects(() => setupAgent("cursor", selected, { root: dir }), /refusing to overwrite.*Nothing was written/);
  const forced = await setupAgent("cursor", selected, { root: dir, force: true });
  assert.equal(forced.wouldOverwrite, true);
});

test("setup for claude installs into .claude/skills with no export file", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-claude-"));
  const selected = resolveExportSkills(skills, { slugs: ["code-review", "pr-description"] });
  const plan = planSetup("claude", selected, { root: dir });
  assert.equal(plan.exportFile, null);
  assert.match(plan.skillsDir, /\.claude\/skills$/);
  const done = await setupAgent("claude", selected, { root: dir });
  assert.equal(done.exported, null);
  assert.deepEqual((await readdir(done.skillsDir)).sort(), ["code-review", "pr-description"]);
  assert.throws(() => planSetup("nope", selected), /Unknown agent.*claude/);
  assert.deepEqual(Object.keys(SETUP_AGENTS), ["claude", "codex", "cursor", "copilot", "gemini", "generic"]);
});

test("doctor reports current, differs, invalid, unknown and missing-file copies", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-doctor-"));
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  await installSkill(bySlug.get("code-review"), dir);
  await installSkill(bySlug.get("pr-description"), dir);
  await writeFile(path.join(dir, "pr-description", "SKILL.md"),
    bySlug.get("pr-description").text + "\nLocal tweak.\n");
  await mkdir(path.join(dir, "flaky-test-hunter"), { recursive: true });
  await writeFile(path.join(dir, "flaky-test-hunter", "SKILL.md"), "not a skill at all");
  await mkdir(path.join(dir, "my-own-skill"), { recursive: true });
  await writeFile(path.join(dir, "my-own-skill", "SKILL.md"), "mine");
  await mkdir(path.join(dir, "release-notes"), { recursive: true });
  const report = await inspectInstalled(skills, dir);
  const status = Object.fromEntries(report.entries.map((e) => [e.slug, e.status]));
  assert.deepEqual(status, {
    "code-review": "current", "flaky-test-hunter": "invalid",
    "my-own-skill": "unknown", "pr-description": "differs", "release-notes": "missing-file",
  });
  assert.ok(report.entries.find((e) => e.slug === "flaky-test-hunter").errors.length);
  const missing = await inspectInstalled(skills, path.join(dir, "nope"));
  assert.equal(missing.exists, false);
  assert.deepEqual(missing.entries, []);
});

test("update refreshes known copies, skips unknown skills, honours dry-run", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skillforge-update-"));
  const bySlug = new Map(skills.map((s) => [s.slug, s]));
  await installSkill(bySlug.get("code-review"), dir);
  await installSkill(bySlug.get("pr-description"), dir);
  const tweaked = bySlug.get("pr-description").text + "\nLocal tweak.\n";
  await writeFile(path.join(dir, "pr-description", "SKILL.md"), tweaked);
  await mkdir(path.join(dir, "my-own-skill"), { recursive: true });
  await writeFile(path.join(dir, "my-own-skill", "SKILL.md"), "mine");
  const dry = await updateInstalled(skills, dir, { dryRun: true });
  assert.deepEqual(dry.refreshed, ["pr-description"]);
  assert.deepEqual(dry.skipped, ["my-own-skill"]);
  assert.deepEqual(dry.alreadyCurrent, ["code-review"]);
  assert.equal(await readFile(path.join(dir, "pr-description", "SKILL.md"), "utf8"), tweaked,
    "dry run must write nothing");
  const done = await updateInstalled(skills, dir);
  assert.deepEqual(done.refreshed, ["pr-description"]);
  assert.equal(await readFile(path.join(dir, "pr-description", "SKILL.md"), "utf8"),
    bySlug.get("pr-description").text);
  assert.equal(await readFile(path.join(dir, "my-own-skill", "SKILL.md"), "utf8"), "mine",
    "unknown skills are never touched");
  await assert.rejects(() => updateInstalled(skills, path.join(dir, "nope")), /No installed skills/);
});

import { searchCatalogue, skillOfDay, parseCatalogueState, catalogueQuery, scoreSkill } from "../assets/catalogue-search.js";

test("catalogue search is multi-term AND with relevance ranking", async () => {
  const catalog = JSON.parse(await readFile(new URL("../assets/catalog.json", import.meta.url), "utf8"));
  const both = searchCatalogue(catalog, { query: "flaky ci" });
  assert.ok(both.length >= 1 && both.length < searchCatalogue(catalog, { query: "ci" }).length);
  assert.equal(both[0].slug, "flaky-test-hunter");
  assert.equal(searchCatalogue(catalog, { query: "flaky zzzz-no-match" }).length, 0);
  assert.ok(scoreSkill(catalog.find((c) => c.slug === "code-review"), "code review") >
            scoreSkill(catalog.find((c) => c.slug === "pr-description"), "code review"));
  const byTitle = searchCatalogue(catalog, { sort: "title" }).map((c) => c.title);
  assert.deepEqual(byTitle, [...byTitle].sort((a, b) => a.localeCompare(b)));
  const byCat = searchCatalogue(catalog, { category: "Security", sort: "category" });
  assert.equal(byCat.length, 3);
  assert.ok(byCat.every((c) => c.category === "Security"));
  assert.equal(searchCatalogue(catalog, { sort: "bogus" }).length, catalog.length);
});

test("catalogue URL state round-trips and skill of the day is deterministic", async () => {
  const catalog = JSON.parse(await readFile(new URL("../assets/catalog.json", import.meta.url), "utf8"));
  const state = { query: "flaky ci", category: "Debugging", sort: "title", skill: "flaky-test-hunter" };
  assert.deepEqual(parseCatalogueState(catalogueQuery(state)), state);
  assert.equal(catalogueQuery({}), "");
  assert.equal(parseCatalogueState("?sort=bogus").sort, "relevance");
  const day = new Date("2026-12-18T10:42:07Z");
  assert.equal(skillOfDay(catalog, day).slug, skillOfDay([...catalog].reverse(), day).slug,
    "daily pick must not depend on catalogue order");
  assert.ok(catalog.some((c) => c.slug === skillOfDay(catalog, day).slug));
  assert.equal(skillOfDay([], day), null);
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const needle of ['id="daily"', 'id="sort"', 'id="share"']) assert.ok(html.includes(needle), needle);
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes("skill of the day") && readme.includes("Copy share link"));
});

test("CLI search matches catalogue ranking (shared module, multi-term AND)", async () => {
  const catalog = JSON.parse(await readFile(new URL("../assets/catalog.json", import.meta.url), "utf8"));
  for (const q of ["flaky ci", "ci flaky", "code review", "security", "data"]) {
    assert.deepEqual(searchSkills(skills, q).map((s) => s.slug),
      searchCatalogue(catalog, { query: q }).map((c) => c.slug), q);
  }
  assert.equal(searchSkills(skills, "ci flaky")[0].slug, "flaky-test-hunter",
    "term order must not matter");
  assert.equal(searchSkills(skills, "flaky zzzz-no-match").length, 0);
  // Category filter is case-insensitive in the CLI layer.
  assert.ok(searchSkills(skills, "sql", "data").every((s) => s.category === "Data"));
  assert.equal(searchSkills(skills, "sql", "Nope").length, 0);
});

test("search sort/limit validation and scored results", () => {
  const byTitle = searchSkills(skills, "", "", { sort: "title", limit: 3 });
  assert.equal(byTitle.length, 3);
  assert.deepEqual(byTitle.map((s) => s.title),
    [...byTitle.map((s) => s.title)].sort((a, b) => a.localeCompare(b)));
  assert.throws(() => searchSkills(skills, "sql", "", { sort: "bogus" }), /Unknown sort/);
  assert.throws(() => searchSkills(skills, "sql", "", { limit: 0.5 }), /positive integer/);
  assert.throws(() => searchSkills(skills, "sql", "", { limit: -2 }), /positive integer/);
  const scored = searchSkillsScored(skills, "code review");
  assert.equal(scored[0].skill.slug, "code-review");
  assert.ok(scored[0].score > scored[1].score && scored[1].score > 0);
  assert.ok(searchSkillsScored(skills, "").every(({ score }) => score === 0));
});

test("did-you-mean suggestions and daily pick parity", async () => {
  assert.ok(suggestSkills(skills, "debuging").some((s) => s.slug === "systematic-debugging"));
  assert.equal(suggestSkills(skills, "secuirty")[0].slug, "security-review");
  assert.deepEqual(suggestSkills(skills, "zzzz-no-match"), []);
  assert.deepEqual(suggestSkills(skills, ""), []);
  const catalog = JSON.parse(await readFile(new URL("../assets/catalog.json", import.meta.url), "utf8"));
  const day = new Date("2026-12-18T10:42:07Z");
  assert.equal(libSkillOfDay(skills, day).slug, skillOfDay(catalog, day).slug,
    "CLI daily and catalogue daily must agree");
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  for (const needle of ["skillforge daily", "--sort", "Did you mean"])
    assert.ok(readme.includes(needle), needle);
});
