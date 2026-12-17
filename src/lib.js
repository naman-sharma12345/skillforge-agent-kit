import { readdir, readFile, mkdir, copyFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SKILLS_DIR = path.join(ROOT, "skills");
export const CATEGORIES = ["Coding", "Debugging", "Review", "Research", "Writing", "Data", "DevOps", "Productivity"];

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
    });
  }
  return skills;
}

export function searchSkills(skills, query = "", category = "") {
  const q = query.trim().toLowerCase();
  return skills.filter((s) => {
    if (category && s.category.toLowerCase() !== category.toLowerCase()) return false;
    if (!q) return true;
    return `${s.slug} ${s.title} ${s.category} ${s.tags.join(" ")} ${s.description}`.toLowerCase().includes(q);
  });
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
