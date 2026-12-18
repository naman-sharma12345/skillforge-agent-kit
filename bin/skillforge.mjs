#!/usr/bin/env node
import { loadSkills, searchSkills, installSkill, formatList, scaffoldSkill, publicSkill, listPacks, resolvePack, resolveExportSkills, writeExport, setupAgent, SETUP_AGENTS, AGENT_TARGETS, CATEGORIES } from "../src/lib.js";

const [cmd = "help", ...args] = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--category", "--to", "--pack"]);
const flag = (name, fallback = "") => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const hasFlag = (name) => args.includes(name);
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && VALUE_FLAGS.has(args[i - 1])));

const HELP = `Skillforge Agent Kit — production-ready skills for AI coding agents

Usage:
  skillforge list [--category <name>] [--json]  List skills
  skillforge search <query> [--json]            Search skills by name, tag or description
  skillforge show <slug>                        Print a skill's full SKILL.md
  skillforge install <slug> [--to <dir>]        Copy a skill into a target directory
                                                (default: ./.agent-skills)
  skillforge install-all [--to <dir>]           Install every skill
  skillforge packs [--json]                     List curated skill packs (role bundles)
  skillforge install-pack <name> [--to <dir>]   Install a whole pack, e.g. backend, sre, ai-builder
  skillforge new <slug> [--category <name>]     Scaffold a new skill in skills/<slug>/
  skillforge validate [--json]                  Validate every skill's format
  skillforge export <agent> [--pack <name>] [--category <name>] [<slug>...]
                                                Export skills as one instructions file for
                                                codex, cursor, copilot, gemini or generic
                                                [--to <file>] [--force] (never overwrites silently)
  skillforge setup <agent> [--pack <name>] [--category <name>] [<slug>...]
                                                One-command setup: install skills + write the
                                                agent's instructions file (claude, codex, cursor,
                                                copilot, gemini, generic) [--to <project-dir>]
                                                [--dry-run] [--force]
  skillforge categories [--json]                List categories

Categories: ${CATEGORIES.join(", ")}`;

const printSkills = (found) => {
  if (hasFlag("--json")) { console.log(JSON.stringify(found.map(publicSkill), null, 2)); return; }
  console.log(found.length ? formatList(found) : "No skills matched. Try: skillforge list");
  console.log(`\n${found.length} skill(s)`);
};

const skills = await loadSkills();

switch (cmd) {
  case "list":
    printSkills(searchSkills(skills, "", flag("--category")));
    break;
  case "search":
    printSkills(searchSkills(skills, positional.join(" "), flag("--category")));
    break;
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
  case "packs": {
    const packs = listPacks(skills);
    if (hasFlag("--json")) { console.log(JSON.stringify(packs, null, 2)); break; }
    for (const pack of packs) {
      console.log(`${pack.name} (${pack.skills.length} skills) — ${pack.description}`);
      console.log(`  ${pack.skills.join(", ")}`);
    }
    console.log("\nInstall one with: skillforge install-pack <name> [--to <dir>]");
    break;
  }
  case "install-pack": {
    let pack;
    try { pack = resolvePack(positional[0], skills); } catch (e) { console.error(e.message); process.exit(1); }
    const target = flag("--to", ".agent-skills");
    for (const skill of pack.skills) {
      const { dest } = await installSkill(skill, target);
      console.log(`installed ${skill.slug} -> ${dest}`);
    }
    console.log(`\n${pack.skills.length} skill(s) from pack "${pack.name}" installed.`);
    break;
  }
  case "new": {
    try {
      const { dest, errors, warnings } = await scaffoldSkill(positional[0], {
        category: flag("--category", "Coding"),
        ...(flag("--to") ? { dir: flag("--to") } : {}),
      });
      console.log(`created ${dest}`);
      for (const w of warnings) console.log(`  ⚠ ${w}`);
      console.log(errors.length ? `  ✗ ${errors.join("; ")}` : "  ✓ passes validation — now make it specific: real workflow, guardrails, example.");
      console.log("Next: edit the skill, run `npm run build:catalog`, then `npm test`.");
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
    break;
  }
  case "export": {
    try {
      const [agent, ...slugs] = positional;
      if (!agent) throw new Error(`Usage: skillforge export <agent> [--pack <name>] [--category <name>] [<slug>...]  Agents: ${Object.keys(AGENT_TARGETS).join(", ")}`);
      const selected = resolveExportSkills(skills, { pack: flag("--pack"), category: flag("--category"), slugs });
      const { dest, count, bytes, label } = await writeExport(agent, selected, { to: flag("--to"), force: hasFlag("--force") });
      console.log(`exported ${count} skill(s) for ${label} -> ${dest} (${bytes} bytes)`);
      if (count === skills.length) console.log("Tip: exporting all skills is a lot of context — a pack (--pack backend) or a few slugs usually works better.");
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
    break;
  }
  case "setup": {
    try {
      const [agent, ...slugs] = positional;
      if (!agent) throw new Error(`Usage: skillforge setup <agent> [--pack <name>] [--category <name>] [<slug>...] [--dry-run] [--force]  Agents: ${Object.keys(SETUP_AGENTS).join(", ")}`);
      const selected = resolveExportSkills(skills, { pack: flag("--pack"), category: flag("--category"), slugs });
      const result = await setupAgent(agent, selected, {
        root: flag("--to", "."), dryRun: hasFlag("--dry-run"), force: hasFlag("--force"),
      });
      if (result.dryRun) {
        console.log(`dry run — would set up ${result.count} skill(s) for ${result.label}:`);
        console.log(`  skills  -> ${result.skillsDir} (${result.slugs.join(", ")})`);
        if (result.exportFile) console.log(`  export  -> ${result.exportFile}${result.wouldOverwrite ? " (exists — needs --force)" : ""}`);
        console.log("Nothing was written. Re-run without --dry-run to apply.");
      } else {
        console.log(`set up ${result.count} skill(s) for ${result.label}`);
        console.log(`  skills  -> ${result.skillsDir}`);
        if (result.exported) console.log(`  export  -> ${result.exported.dest} (${result.exported.bytes} bytes)`);
        console.log("Next: open your agent in this project and ask it to do a task a skill covers — it should follow the workflow.");
      }
      if (result.count === skills.length) console.log("Tip: setting up all skills is a lot of context — a pack (--pack backend) or a few slugs usually works better.");
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
    break;
  }
  case "validate": {
    const failed = skills.filter((s) => s.errors.length);
    const warned = skills.filter((s) => s.warnings?.length);
    if (hasFlag("--json")) {
      console.log(JSON.stringify({
        total: skills.length, valid: skills.length - failed.length,
        skills: skills.map((s) => ({ slug: s.slug, errors: s.errors, warnings: s.warnings ?? [] })),
      }, null, 2));
    } else {
      for (const s of skills) {
        if (s.errors.length) console.log(`✗ ${s.slug}: ${s.errors.join("; ")}`);
        else console.log(`✓ ${s.slug}${s.warnings?.length ? `  ⚠ ${s.warnings.join("; ")}` : ""}`);
      }
      console.log(`\n${skills.length - failed.length}/${skills.length} skills valid${warned.length ? `, ${warned.length} with warnings` : ""}`);
    }
    if (failed.length) process.exit(1);
    break;
  }
  case "categories": {
    const counts = CATEGORIES.map((c) => ({ category: c, count: skills.filter((s) => s.category === c).length }));
    console.log(hasFlag("--json") ? JSON.stringify(counts, null, 2)
      : counts.map(({ category, count }) => `${category}: ${count}`).join("\n"));
    break;
  }
  default:
    console.log(HELP);
}
