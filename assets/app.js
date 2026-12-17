const grid = document.querySelector("#grid");
const status = document.querySelector("#status");
const catsEl = document.querySelector("#cats");
const statsEl = document.querySelector("#stats");
const qEl = document.querySelector("#q");
let skills = [], activeCat = "";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render() {
  const q = qEl.value.trim().toLowerCase();
  const found = skills.filter((s) =>
    (!activeCat || s.category === activeCat) &&
    (!q || `${s.slug} ${s.title} ${s.category} ${s.tags.join(" ")} ${s.description}`.toLowerCase().includes(q)));
  status.textContent = `${found.length} of ${skills.length} skills${activeCat ? ` in ${activeCat}` : ""}${q ? ` matching “${qEl.value.trim()}”` : ""}`;
  grid.innerHTML = found.map((s) => `
    <article class="card">
      <div class="meta"><span class="pill category">${esc(s.category)}</span>${s.tags.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.description)}</p>
      <p class="example">“${esc(s.example)}”</p>
      <code class="install-line">node bin/skillforge.mjs install ${esc(s.slug)}</code>
      <div class="actions">
        <button type="button" data-copy="${esc(s.slug)}">Copy SKILL.md</button>
        <button type="button" data-install="${esc(s.slug)}">Copy install cmd</button>
        <a href="${esc(s.path)}">View skill</a>
      </div>
    </article>`).join("") || `<div class="empty" role="status"><h3>No skills matched</h3><p>Try a broader term, a tag like “debugging”, or clear the filters.</p><button type="button" data-clear>Clear search &amp; filters</button></div>`;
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
grid.addEventListener("click", (e) => {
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
  catsEl.innerHTML = ["", ...cats].map((c) =>
    `<button type="button" class="cat" data-cat="${esc(c)}" aria-pressed="${c === ""}">${esc(c || "All")} <span class="cat-count">${countFor(c)}</span></button>`).join("");
  catsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    catsEl.querySelectorAll(".cat").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
  });
  render();
} catch (err) {
  status.textContent = "Could not load the catalogue. Serve this folder over HTTP (e.g. `npx serve .`) or browse the skills/ directory on GitHub.";
  console.error(err);
}
