import { searchCatalogue, skillOfDay, parseCatalogueState, catalogueQuery } from "./catalogue-search.js";

const grid = document.querySelector("#grid");
const status = document.querySelector("#status");
const catsEl = document.querySelector("#cats");
const statsEl = document.querySelector("#stats");
const qEl = document.querySelector("#q");
const sortEl = document.querySelector("#sort");
const dailyEl = document.querySelector("#daily");
const initial = parseCatalogueState(location.search);
let skills = [], activeCat = initial.category, activeSort = initial.sort, loaded = false;
qEl.value = initial.query;
if (sortEl) sortEl.value = activeSort;

function syncUrl(skill = detailSlug) {
  if (!loaded) return;
  const query = catalogueQuery({ query: qEl.value, category: activeCat, sort: activeSort, skill });
  history.replaceState(null, "", `${location.pathname}${query}`);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render() {
  const found = searchCatalogue(skills, { query: qEl.value, category: activeCat, sort: activeSort });
  status.textContent = `${found.length} of ${skills.length} skills${activeCat ? ` in ${activeCat}` : ""}${qEl.value.trim() ? ` matching “${qEl.value.trim()}”` : ""}${activeSort !== "relevance" ? `, sorted by ${activeSort}` : ""}`;
  grid.innerHTML = found.map((s) => `
    <article class="card">
      <div class="meta"><span class="pill category">${esc(s.category)}</span>${s.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.description)}</p>
      <p class="example">“${esc(s.example)}”</p>
      <code class="install-line">node bin/skillforge.mjs install ${esc(s.slug)}</code>
      <div class="actions">
        <button type="button" data-details="${esc(s.slug)}">Details</button>
        <button type="button" data-copy="${esc(s.slug)}">Copy SKILL.md</button>
        <button type="button" data-install="${esc(s.slug)}">Copy install cmd</button>
        <a href="${esc(s.path)}">View skill</a>
      </div>
    </article>`).join("") || `<div class="empty" role="status"><h3>No skills matched</h3><p>Every search word must match — try fewer words, a tag like “debugging”, or clear the filters.</p><button type="button" data-clear>Clear search &amp; filters</button></div>`;
  syncUrl();
}

async function copySkill(slug, btn) {
  const skill = skills.find((s) => s.slug === slug);
  try {
    const res = await fetch(skill.path);
    if (!res.ok) throw new Error(res.status);
    await navigator.clipboard.writeText(await res.text());
    btn.textContent = "Copied ✓";
  } catch {
    await navigator.clipboard.writeText(`node bin/skillforge.mjs install ${slug}`).catch(() => {});
    btn.textContent = "Install cmd copied";
  }
  setTimeout(() => { btn.textContent = "Copy SKILL.md"; }, 2000);
}

async function copyText(text, btn, label) {
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied ✓"; }
  catch { btn.textContent = "Copy failed"; }
  setTimeout(() => { btn.textContent = label; }, 2000);
}

// --- Skill detail view -------------------------------------------------
// Renders a skill's SKILL.md in a <dialog>. The Markdown subset skills use
// (headings, numbered/bullet lists, blockquotes, inline code/bold) is
// rendered after HTML-escaping, so skill text can never inject markup.
const dialog = document.querySelector("#detail");
const detailBody = document.querySelector("#detail-body");
let detailSlug = "", lastFocus = null;

function renderMarkdown(md) {
  const { body } = (() => {
    const m = String(md).match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
    return { body: m ? m[1] : String(md) };
  })();
  const inline = (t) => esc(t)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const out = [];
  let list = null;
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const line of body.split("\n")) {
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    const ol = line.match(/^\d+\.\s+(.*)$/);
    const ul = line.match(/^[-*]\s+(.*)$/);
    const quote = line.match(/^>\s?(.*)$/);
    if (h) { closeList(); const lvl = Math.min(h[1].length + 1, 4); out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`); }
    else if (ol) { if (list !== "ol") { closeList(); list = "ol"; out.push("<ol>"); } out.push(`<li>${inline(ol[1])}</li>`); }
    else if (ul) { if (list !== "ul") { closeList(); list = "ul"; out.push("<ul>"); } out.push(`<li>${inline(ul[1])}</li>`); }
    else if (quote) { closeList(); out.push(`<blockquote>${inline(quote[1])}</blockquote>`); }
    else if (line.trim()) { closeList(); out.push(`<p>${inline(line.trim())}</p>`); }
  }
  closeList();
  return out.join("\n");
}

async function openDetail(slug, { push = true } = {}) {
  const skill = skills.find((s) => s.slug === slug);
  if (!skill || !dialog) return;
  detailSlug = slug;
  lastFocus = document.activeElement;
  document.querySelector("#detail-title").textContent = skill.title;
  document.querySelector("#detail-meta").innerHTML =
    `<span class="pill category">${esc(skill.category)}</span>` +
    skill.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join("");
  document.querySelector("#detail-install").textContent =
    `node bin/skillforge.mjs install ${skill.slug} --to .claude/skills`;
  detailBody.innerHTML = "<p>Loading skill…</p>";
  if (!dialog.open) dialog.showModal();
  if (push) syncUrl(slug);
  try {
    const res = await fetch(skill.path);
    if (!res.ok) throw new Error(res.status);
    detailBody.innerHTML = renderMarkdown(await res.text());
  } catch {
    detailBody.innerHTML = `<p>Could not load <code>${esc(skill.path)}</code>. ` +
      `Serve this folder over HTTP, or read it on ` +
      `<a href="https://github.com/naman-sharma12345/skillforge-agent-kit/blob/main/${esc(skill.path)}">GitHub</a>.</p>`;
  }
}

function closeDetail() {
  if (dialog?.open) dialog.close();
}
dialog?.addEventListener("close", () => {
  detailSlug = "";
  syncUrl("");
  lastFocus?.focus?.();
});
dialog?.addEventListener("click", (e) => {
  if (e.target === dialog) return closeDetail(); // backdrop click
  const copyBtn = e.target.closest("[data-detail-copy]");
  if (copyBtn && detailSlug) return copySkill(detailSlug, copyBtn);
  const installBtn = e.target.closest("[data-detail-install]");
  if (installBtn && detailSlug)
    return copyText(`node bin/skillforge.mjs install ${detailSlug} --to .claude/skills`, installBtn, "Copy install cmd");
  if (e.target.closest("[data-detail-close]")) closeDetail();
});

grid.addEventListener("click", (e) => {
  const detailsBtn = e.target.closest("[data-details]");
  if (detailsBtn) return openDetail(detailsBtn.dataset.details);
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) return copySkill(copyBtn.dataset.copy, copyBtn);
  const installBtn = e.target.closest("[data-install]");
  if (installBtn) return copyText(`node bin/skillforge.mjs install ${installBtn.dataset.install} --to .claude/skills`, installBtn, "Copy install cmd");
  if (e.target.closest("[data-clear]")) {
    qEl.value = ""; activeCat = "";
    catsEl.querySelectorAll(".cat").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === "")));
    render(); qEl.focus();
  }
});
qEl.addEventListener("input", render);
sortEl?.addEventListener("change", () => { activeSort = sortEl.value; render(); });
document.querySelector("#share")?.addEventListener("click", (e) => copyText(location.href, e.currentTarget, "Copy share link"));
dailyEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-daily-details]");
  if (btn) openDetail(btn.dataset.dailyDetails);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== qEl) { e.preventDefault(); qEl.focus(); }
  if (e.key === "Escape" && document.activeElement === qEl && qEl.value) { qEl.value = ""; render(); }
});
const themeBtn = document.querySelector("#theme");
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("skillforge-theme", next);
});
if (localStorage.getItem("skillforge-theme") === "light") document.documentElement.dataset.theme = "light";

try {
  const res = await fetch("assets/catalog.json");
  if (!res.ok) throw new Error(`catalogue ${res.status}`);
  skills = await res.json();
  const cats = [...new Set(skills.map((s) => s.category))];
  statsEl.innerHTML = [
    [skills.length, "production-ready skills"],
    [cats.length, "categories"],
    [new Set(skills.flatMap((s) => s.tags)).size, "searchable tags"],
    ["0", "dependencies"],
    ["MIT", "licensed, copy freely"],
  ].map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("");
  const countFor = (c) => c ? skills.filter((s) => s.category === c).length : skills.length;
  if (activeCat && !cats.includes(activeCat)) activeCat = "";
  catsEl.innerHTML = ["", ...cats].map((c) =>
    `<button type="button" class="cat" data-cat="${esc(c)}" aria-pressed="${c === activeCat}">${esc(c || "All")} <span class="cat-count">${countFor(c)}</span></button>`).join("");
  catsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    catsEl.querySelectorAll(".cat").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
  });
  const daily = skillOfDay(skills);
  if (daily && dailyEl) {
    const day = new Date().toISOString().slice(0, 10);
    dailyEl.innerHTML = `<div><p class="daily-label">Skill of the day · ${esc(day)} (UTC)</p>` +
      `<h2>${esc(daily.title)}</h2><p>${esc(daily.description)}</p></div>` +
      `<button type="button" data-daily-details="${esc(daily.slug)}">View today's skill</button>`;
    dailyEl.hidden = false;
  }
  loaded = true;
  render();
  if (initial.skill) openDetail(initial.skill);
} catch (err) {
  status.textContent = "Could not load the catalogue. Serve this folder over HTTP (e.g. `npx serve .`) or browse the skills/ directory on GitHub.";
  console.error(err);
}
