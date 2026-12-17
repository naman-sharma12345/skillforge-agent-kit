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
      <div class="actions">
        <button type="button" data-copy="${esc(s.slug)}">Copy SKILL.md</button>
        <a href="${esc(s.path)}">View skill</a>
      </div>
    </article>`).join("") || `<p>No skills matched. Try a different search.</p>`;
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

grid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-copy]");
  if (btn) copySkill(btn.dataset.copy, btn);
});
qEl.addEventListener("input", render);
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== qEl) { e.preventDefault(); qEl.focus(); }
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
    ["0", "dependencies"],
    ["MIT", "licensed, copy freely"],
  ].map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("");
  catsEl.innerHTML = ["", ...cats].map((c) =>
    `<button type="button" class="cat" data-cat="${esc(c)}" aria-pressed="${c === ""}">${esc(c || "All")}</button>`).join("");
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
