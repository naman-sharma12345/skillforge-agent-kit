#!/usr/bin/env node
import { loadSkills, searchSkills, installSkill, formatList, CATEGORIES } from "../src/lib.js";

const [cmd = "help", ...args] = process.argv.slice(2);
const flag = (name, fallback = "") => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));

const HELP = `Skillforge Agent Kit — production-ready skills for AI coding agents

Usage:
  skillforge list [--category <name>]     List skills
  skillforge search <query>               Search skills by name, tag or description
  skillforge show <slug>                  Print a skill's full SKILL.md
  skillforge install <slug> [--to <dir>]  Copy a skill into a target directory
                                          (default: ./.agent-skills)
  skillforge install-all [--to <dir>]     Install every skill
  skillforge validate                     Validate every skill's format
  skillforge categories                   List categories

Categories: ${CATEGORIES.join(", ")}`;

const skills = await loadSkills();

switch (cmd) {
  case "list": {
    const found = searchSkills(skills, "", flag("--category"));
    console.log(formatList(found));
    console.log(`\n${found.length} skill(s)`);
    break;
  }
  case "search": {
    const found = searchSkills(skills, positional.join(" "));
    console.log(found.length ? formatList(found) : "No skills matched. Try: skillforge list");
    break;
  }
  case "show": {
    const skill = skills.find((s) => s.slug === positional[0]);
    if (!skill) { console.error(`Unknown skill: ${positional[0] ?? "(none)"}`); process.exit(1); }
    console.log(skill.text);
    break;
  }
  case "install":
  case "install-all": {
    const target = flag("--to", ".agent-skills");
    const wanted = cmd === "install-all" ? skills : skills.filter((s) => s.slug === positional[0]);
    if (!wanted.length) { console.error(`Unknown skill: ${positional[0] ?? "(none)"}`); process.exit(1); }
    for (const skill of wanted) {
      const { dest } = await installSkill(skill, target);
      console.log(`installed ${skill.slug} -> ${dest}`);
    }
    break;
  }
  case "validate": {
    let failed = 0;
    for (const s of skills) {
      if (s.errors.length) { failed++; console.log(`✗ ${s.slug}: ${s.errors.join("; ")}`); }
      else console.log(`✓ ${s.slug}`);
    }
    console.log(`\n${skills.length - failed}/${skills.length} skills valid`);
    if (failed) process.exit(1);
    break;
  }
  case "categories":
    console.log(CATEGORIES.map((c) => `${c}: ${skills.filter((s) => s.category === c).length}`).join("\n"));
    break;
  default:
    console.log(HELP);
}
