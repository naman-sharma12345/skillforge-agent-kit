// Pure catalogue discovery logic, shared by the browser app and the Node
// test suite. No DOM, no network, no dependencies.

export const SORT_MODES = ["relevance", "title", "category"];

export function tokenize(query) {
  return String(query ?? "").toLowerCase().split(/\s+/).map((t) => t.trim()).filter(Boolean);
}

function fields(skill) {
  return {
    title: skill.title.toLowerCase(),
    slug: skill.slug.toLowerCase(),
    category: skill.category.toLowerCase(),
    tags: skill.tags.join(" ").toLowerCase(),
    description: skill.description.toLowerCase(),
    example: (skill.example ?? "").toLowerCase(),
  };
}

// Score one skill against every query term. Returns -1 when any term is
// absent, so multi-term searches narrow (AND) instead of widening.
// Title/slug/tag hits outrank description/example hits.
export function scoreSkill(skill, query) {
  const terms = tokenize(query);
  if (!terms.length) return 0;
  const f = fields(skill);
  const phrase = terms.join(" ");
  let score = 0;
  if (terms.length > 1) {
    if (f.title.includes(phrase)) score += 40;
    if (f.description.includes(phrase)) score += 12;
  }
  for (const term of terms) {
    let termScore = 0;
    if (f.title === term) termScore += 30;
    else if (f.title.includes(term)) termScore += 18;
    if (f.slug.includes(term)) termScore += 14;
    if (f.tags.split(/\s+/).includes(term)) termScore += 12;
    else if (f.tags.includes(term)) termScore += 7;
    if (f.category.includes(term)) termScore += 8;
    if (f.description.includes(term)) termScore += 4;
    if (f.example.includes(term)) termScore += 2;
    if (!termScore) return -1;
    score += termScore;
  }
  return score;
}

export function searchCatalogue(skills, { query = "", category = "", sort = "relevance" } = {}) {
  const mode = SORT_MODES.includes(sort) ? sort : "relevance";
  const scored = skills
    .map((skill, index) => ({ skill, index, score: scoreSkill(skill, query) }))
    .filter(({ skill, score }) => score >= 0 && (!category || skill.category === category));
  const byTitle = (a, b) => a.skill.title.localeCompare(b.skill.title);
  if (mode === "title") scored.sort((a, b) => byTitle(a, b) || a.index - b.index);
  else if (mode === "category")
    scored.sort((a, b) => a.skill.category.localeCompare(b.skill.category) || byTitle(a, b));
  else if (tokenize(query).length)
    scored.sort((a, b) => b.score - a.score || byTitle(a, b) || a.index - b.index);
  else scored.sort((a, b) => a.index - b.index);
  return scored.map(({ skill }) => skill);
}

// Deterministic "skill of the day": the same pick for every visitor on a
// given UTC date, rotating through the whole kit. It is a discovery
// prompt, not a popularity ranking — the kit publishes no fake metrics.
export function skillOfDay(skills, date = new Date()) {
  if (!skills.length) return null;
  const ordered = [...skills].sort((a, b) => a.slug.localeCompare(b.slug));
  const key = date.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return ordered[hash % ordered.length];
}

export function parseCatalogueState(search) {
  const params = new URLSearchParams(search ?? "");
  const sort = params.get("sort") ?? "relevance";
  return {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "",
    sort: SORT_MODES.includes(sort) ? sort : "relevance",
    skill: params.get("skill") ?? "",
  };
}

export function catalogueQuery({ query = "", category = "", sort = "relevance", skill = "" } = {}) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (category) params.set("category", category);
  if (SORT_MODES.includes(sort) && sort !== "relevance") params.set("sort", sort);
  if (skill) params.set("skill", skill);
  const text = params.toString();
  return text ? `?${text}` : "";
}
