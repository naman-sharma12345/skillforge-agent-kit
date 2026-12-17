import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { loadSkills, searchSkills, validateSkill, parseFrontmatter, installSkill, CATEGORIES } from "../src/lib.js";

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
