#!/usr/bin/env node
import { loadSkills, searchSkills, searchSkillsScored, suggestSkills, skillOfDay, installSkill, formatList, scaffoldSkill, publicSkill, listPacks, resolvePack, resolveExportSkills, writeExport, setupAgent, inspectInstalled, updateInstalled, SETUP_AGENTS, AGENT_TARGETS, CATEGORIES, SORT_MODES } from "../src/lib.js";

const [cmd = "help", ...args] = process.argv.slice(2);
const VALUE_FLAGS = new Set(["--category", "--to", "--pack", "--sort", "--limit"]);
const flag = (name, fallback = "") => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const hasFlag = (name) => args.includes(name);
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && VALUE_FLAGS.has(args[i - 1])));

const HELP = `Skillforge Agent Kit — production-ready skills for AI coding agents

Usage:
  skillforge list [--category <name>] [--sort <mode>] [--limit <n>] [--json]
                                                List skills (sort: relevance, title, category)
  skillforge search <query> [--category <name>] [--sort <mode>] [--limit <n>] [--json]
                                                Multi-term search: every word must match,
                                                best matches first (same ranking as the
                                                web catalogue); --json includes scores
  skillforge daily [--json]                     Today's skill of the day (same pick as
                                                the web catalogue; rotates by UTC date)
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
  skillforge doctor [--to <dir>] [--json]       Check installed copies against the kit
                                                (default: ./.agent-skills, or ./.claude/skills)
  skillforge update [--to <dir>] [--dry-run]    Refresh installed copies to the kit version
                                                [--json] (unknown skills are left alone)
  skillforge categories [--json]                List categories

Categories: ${CATEGORIES.join(", ")}`;

const printSkills = (found, { query = "", scored = null } = {}) => {
  if (hasFlag("--json")) {
    const rows = scored
      ? scored.map(({ skill, score }) => ({ ...publicSkill(skill), score }))
      : found.map(publicSkill);
    console.log(JSON.stringify(rows, null, 2));
    return;
  }
  if (!found.length) {
    console.log("No skills matched. Try: skillforge list");
    const near = query ? suggestSkills(skills, query) : [];
    if (near.length)
      console.log(`Did you mean: ${near.map((s) => s.slug).join(", ")}?  (skillforge search ${near[0].slug})`);
  } else console.log(formatList(found));
  console.log(`\n${found.length} skill(s)`);
};

// Shared list/search option parsing: validates --sort/--limit/--category up
// front so a typo fails loudly instead of silently returning everything.
const searchOptions = () => {
  const sort = flag("--sort", "relevance");
  if (!SORT_MODES.includes(sort)) {
    console.error(`Unknown sort: ${sort}. Available sorts: ${SORT_MODES.join(", ")}`);
    process.exit(1);
  }
  const rawLimit = flag("--limit");
  const limit = rawLimit ? Number(rawLimit) : 0;
  if (rawLimit && (!Number.isInteger(limit) || limit < 1)) {
    console.error(`--limit must be a positive integer, got "${rawLimit}"`);
    process.exit(1);
  }
  const category = flag("--category");
  if (category && !CATEGORIES.some((c) => c.toLowerCase() === category.toLowerCase())) {
    console.error(`Unknown category: ${category}. Categories: ${CATEGORIES.join(", ")}`);
    process.exit(1);
  }
  return { sort, limit, category };
};

const skills = await loadSkills();

switch (cmd) {
  case "list": {
    const { sort, limit, category } = searchOptions();
    printSkills(searchSkills(skills, "", category, { sort, limit }));
    break;
  }
  case "search": {
    const { sort, limit, category } = searchOptions();
    const query = positional.join(" ");
    if (!query) { console.error("Usage: skillforge search <query> [--category <name>] [--sort relevance|title|category] [--limit <n>] [--json]"); process.exit(1); }
    const scored = searchSkillsScored(skills, query, category, { sort, limit });
    printSkills(scored.map(({ skill }) => skill), { query, scored });
    break;
  }
  case "daily": {
    const skill = skillOfDay(skills);
    if (hasFlag("--json")) { console.log(JSON.stringify(publicSkill(skill), null, 2)); break; }
    console.log(`Skill of the day (${new Date().toISOString().slice(0, 10)} UTC): ${skill.title} (${skill.slug})`);
    console.log(`${skill.category} — ${skill.description}`);
    console.log(`\nInstall it: skillforge install ${skill.slug} --to .claude/skills`);
    console.log("A discovery prompt that rotates daily — not a popularity ranking.");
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
  case "doctor":
  case "update": {
    try {
      // Default to .agent-skills, but a Claude-only setup lives in .claude/skills.
      let dir = flag("--to");
      if (!dir) {
        dir = ".agent-skills";
        const probe = await inspectInstalled(skills, dir);
        if (!probe.exists && (await inspectInstalled(skills, ".claude/skills")).exists) dir = ".claude/skills";
      }
      if (cmd === "doctor") {
        const report = await inspectInstalled(skills, dir);
        if (hasFlag("--json")) { console.log(JSON.stringify(report, null, 2)); }
        else if (!report.exists) {
          console.log(`No installed skills found at ${report.dir}.`);
          console.log("Install some first: skillforge setup <agent> --pack backend");
        } else {
          const marks = { current: "✓", differs: "↻", invalid: "✗", unknown: "?", "missing-file": "✗" };
          const notes = {
            current: "matches the kit",
            differs: "differs from the kit (local edit or older version) — `skillforge update` refreshes it",
            invalid: "fails validation — `skillforge update` restores the kit version",
            unknown: "not in the kit — left alone by update",
            "missing-file": "folder has no SKILL.md — `skillforge update` restores it",
          };
          for (const e of report.entries)
            console.log(`${marks[e.status]} ${e.slug.padEnd(26)} ${e.status} — ${notes[e.status]}${e.errors.length ? ` (${e.errors.join("; ")})` : ""}`);
          const c = report.counts;
          console.log(`\n${report.entries.length} installed skill(s) in ${report.dir}: ${c.current ?? 0} current, ${c.differs ?? 0} differs, ${c.invalid ?? 0} invalid, ${c.unknown ?? 0} unknown, ${c["missing-file"] ?? 0} missing-file`);
        }
        const healthy = report.exists && report.entries.every((e) => e.status === "current");
        if (!healthy) process.exit(1);
      } else {
        const result = await updateInstalled(skills, dir, { dryRun: hasFlag("--dry-run") });
        if (hasFlag("--json")) { console.log(JSON.stringify(result, null, 2)); break; }
        const verb = result.dryRun ? "would refresh" : "refreshed";
        for (const slug of result.refreshed) console.log(`${verb} ${slug}`);
        for (const slug of result.skipped) console.log(`skipped ${slug} (not in the kit — left alone)`);
        console.log(`\n${result.refreshed.length} ${verb}, ${result.alreadyCurrent.length} already current, ${result.skipped.length} skipped (${result.dir})`);
        if (result.dryRun) console.log("Nothing was written. Re-run without --dry-run to apply.");
        if (result.refreshed.length && !result.dryRun)
          console.log("Note: local edits to refreshed skills were overwritten with the kit version.");
      }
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
