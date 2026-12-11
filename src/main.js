import { createScene } from "./scene.js";

const cfg = window.PORTFOLIO_CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v; else if (k === "html") n.innerHTML = v; else n.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach((c) => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
  return n;
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const mobile = coarse || Math.min(innerWidth, innerHeight) < 700;

/* ---------- content builders (shared by sheets and the 2D view) ---------- */
function ext(label, url) { return el("a", { class: "btn", href: url, target: "_blank", rel: "noopener noreferrer" }, label, el("span", { class: "sr" }, " (opens in new tab)")); }

function projectCard(p, onOpen) {
  const b = el("button", { class: "card", type: "button", "data-project": p.id },
    p.poster ? el("img", { src: p.poster, alt: "", loading: "lazy", width: 480, height: 270 }) : el("div", { class: "card-ph", "aria-hidden": "true" }, "On-prem client project"),
    el("span", { class: "kind" }, p.kind), el("strong", {}, p.title), el("span", { class: "sum" }, p.summary.split(". ")[0] + "."));
  b.addEventListener("click", () => onOpen(p.id));
  return b;
}
function projectDetail(p) {
  const media = p.video
    ? el("video", { class: "pv", controls: true, muted: true, loop: true, playsinline: true, preload: "none", poster: p.poster, "aria-label": p.title + " walkthrough clip" }, el("source", { src: p.video, type: "video/mp4" }), "Your browser cannot play this clip.")
    : null;
  return el("article", { class: "detail" },
    media, media ? el("p", { class: "note" }, "Walkthrough clip: recording of the repo's real UI plus caption cards built from its README/reports. It is not a live demo.") : null,
    el("p", { class: "kind" }, p.kind), el("p", {}, el("strong", {}, "Role: "), p.role), el("p", {}, p.summary),
    el("h3", {}, "Results & status"), el("ul", {}, p.results.map((r) => el("li", {}, r))),
    el("p", { class: "tags" }, p.tags.map((t) => el("span", {}, t))),
    el("p", { class: "links" }, p.links.map((l) => ext(l.label, l.url)), p.private ? el("span", { class: "note" }, "Private repository: code and README available on request by email.") : null));
}
function aboutBlock() {
  const a = cfg.about;
  return el("div", { class: "about" },
    el("p", { class: "lead" }, a.summary),
    el("h3", {}, "Experience"),
    a.experience.map((e) => el("section", { class: "job" }, el("h4", {}, `${e.role} · ${e.org}`), el("p", { class: "meta" }, `${e.when} · ${e.where}`), el("ul", {}, e.points.map((x) => el("li", {}, x))))),
    el("h3", {}, "Education"), a.education.map((e) => el("p", {}, el("strong", {}, e.org), ` — ${e.role}, ${e.when} (${e.where})`)),
    el("h3", {}, "Skills"), a.skills.map((g) => el("p", {}, el("strong", {}, g.group + ": "), g.items.join(" · "))),
    el("h3", {}, "Implemented papers"), el("p", {}, a.papers.join(", ")));
}
function contactBlock() {
  const c = cfg.contact;
  return el("div", { class: "contact" }, el("p", { class: "lead" }, c.note),
    el("p", { class: "links" },
      el("a", { class: "btn primary", href: `mailto:${c.email}?subject=${encodeURIComponent("Hello from your portfolio")}` }, "Email " + c.email),
      c.booking ? ext("Book a call", c.booking) : null,
      cfg.socials.map((s) => ext(s.label, s.url)),
      cfg.resume ? el("a", { class: "btn", href: cfg.resume, target: "_blank", rel: "noopener" }, "Resume (PDF)") : null),
    el("p", { class: "note" }, `Based in ${cfg.site.location}. This page has no contact form: the email link opens your mail app.`));
}
function creditsBlock() { return el("div", {}, el("ul", {}, cfg.credits.map((c) => el("li", {}, c)))); }
function workGrid(onOpen) { return el("div", { class: "grid" }, cfg.projects.map((p) => projectCard(p, onOpen))); }

const SHORT = { work: "Projects", about: "About", contact: "Contact", credits: "Credits" };
const TITLES = { work: "Projects", about: "Menu: About & Skills", contact: "Contact", credits: "Credits" };

/* ---------- meta ---------- */
document.documentElement.lang = cfg.site.language;
$("#brand-name").textContent = cfg.site.name;
$("#brand-role").textContent = `${cfg.site.role} · ${cfg.site.location}`;

/* ---------- 2D / readable view ---------- */
const flat = $("#flat");
function buildFlat() {
  flat.replaceChildren(
    el("section", { id: "f-hero", class: "f-sec" }, el("h1", {}, cfg.site.name), el("p", { class: "lead" }, `${cfg.site.role}. ${cfg.site.tagline}`)),
    el("section", { id: "f-work", class: "f-sec", "aria-labelledby": "f-work-h" }, el("h2", { id: "f-work-h" }, "Projects"), workGrid((id) => openSheet("work", id))),
    el("section", { id: "f-about", class: "f-sec", "aria-labelledby": "f-about-h" }, el("h2", { id: "f-about-h" }, "About & Skills"), aboutBlock()),
    el("section", { id: "f-contact", class: "f-sec", "aria-labelledby": "f-contact-h" }, el("h2", { id: "f-contact-h" }, "Contact"), contactBlock()),
    el("section", { id: "f-credits", class: "f-sec", "aria-labelledby": "f-credits-h" }, el("h2", { id: "f-credits-h" }, "Credits"), creditsBlock()));
}
buildFlat();

/* ---------- sheet (dialog) with focus management + history ---------- */
const sheet = $("#sheet"), sheetBody = $("#sheet-body"), sheetTitle = $("#sheet-title"), sheetBack = $("#sheet-back");
let lastFocus = null, sheetState = null;
function renderSheet(dest, projectId) {
  sheetBody.replaceChildren();
  sheetBack.hidden = !(dest === "work" && projectId);
  if (dest === "work" && projectId) {
    const p = cfg.projects.find((x) => x.id === projectId) || cfg.projects[0];
    sheetTitle.textContent = p.title; sheetBody.append(projectDetail(p));
  } else {
    sheetTitle.textContent = TITLES[dest];
    sheetBody.append(dest === "work" ? workGrid((id) => openSheet("work", id)) : dest === "about" ? aboutBlock() : dest === "contact" ? contactBlock() : creditsBlock());
  }
  sheetBody.scrollTop = 0;
}
function openSheet(dest, projectId, fromPop = false) {
  if (!TITLES[dest]) return;
  if (mode === "flat" && !projectId) { scrollFlat(dest); if (!fromPop) { try { history.pushState({ dest }, "", "#" + dest); } catch {} } return; }
  const wasOpen = sheet.open;
  if (!wasOpen) { lastFocus = document.activeElement; }
  renderSheet(dest, projectId);
  if (!wasOpen) sheet.showModal();
  sheetState = { dest, projectId };
  const hash = "#" + dest + (projectId ? "-" + projectId : "");
  if (!fromPop) { try { history.pushState({ dest, projectId }, "", hash); } catch { /* sandboxed frame */ } }
  setCurrent(dest);
  sheetBody.closest(".sheet-inner").focus({ preventScroll: true });
  if (scene) pauseLoop(true);
}
function closeSheet(fromPop = false) {
  if (!sheet.open) return;
  sheet.close(); sheetState = null; setCurrent(null);
  if (!fromPop && location.hash) { try { history.pushState({}, "", location.pathname + location.search); } catch {} }
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  if (scene) pauseLoop(false);
}
// Close: step back through history only if this app pushed the entry; for a deep link, clear the hash in place so we never leave the site.
function requestClose() {
  if (history.state && history.state.dest) history.back();
  else { try { history.replaceState({}, "", location.pathname + location.search); } catch {} closeSheet(true); }
}
sheet.addEventListener("cancel", (e) => { e.preventDefault(); requestClose(); });
$("#sheet-close").addEventListener("click", requestClose);
sheetBack.addEventListener("click", () => { if (history.state && history.state.projectId) history.back(); else openSheet("work", undefined); });
sheet.addEventListener("click", (e) => { if (e.target === sheet) requestClose(); }); // backdrop click
function route(fromPop) {
  const raw = location.hash.replace("#", ""); const cut = raw.indexOf("-"); const dest = cut < 0 ? raw : raw.slice(0, cut); const pid = cut < 0 ? undefined : raw.slice(cut + 1);
  if (TITLES[dest]) openSheet(dest, pid, true); else closeSheet(true);
}
addEventListener("popstate", () => route(true)); addEventListener("hashchange", () => route(true));

/* ---------- nav ---------- */
const navBtns = [...document.querySelectorAll("[data-dest]")];
function setCurrent(dest) { navBtns.forEach((b) => b.toggleAttribute("aria-current", b.dataset.dest === dest)); }
navBtns.forEach((b) => b.addEventListener("click", () => openSheet(b.dataset.dest)));
function scrollFlat(dest) { const t = $("#f-" + dest); if (t) { t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } }

/* ---------- mode switching (3D scene <-> readable 2D view) ---------- */
let mode = "loading", scene = null, rafId = 0, visible = true, sheetOpenPause = false;
const modeBtn = $("#mode-btn");
function setMode(m) {
  mode = m; document.body.dataset.mode = m;
  flat.hidden = m !== "flat"; $("#stage").hidden = m !== "3d"; $("#loader").hidden = m !== "loading";
  modeBtn.hidden = !scene; modeBtn.textContent = m === "flat" ? "View 3D scene" : "View 2D portfolio";
  if (m === "3d") { scene.fit(); start(); } else stop();
}
modeBtn.addEventListener("click", () => setMode(mode === "flat" ? "3d" : "flat"));
$("#loader-skip").addEventListener("click", () => { skipped = true; setMode("flat"); });
let skipped = false;

/* ---------- render loop (pauses offscreen / hidden / sheet open / reduced motion) ---------- */
function frame() { rafId = 0; if (mode !== "3d" || !scene) return; scene.render(!reduced); positionHotspots(); if (!reduced && visible && !document.hidden && !sheetOpenPause) rafId = requestAnimationFrame(frame); }
function start() { if (!rafId) rafId = requestAnimationFrame(frame); }
function stop() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; }
function pauseLoop(p) { sheetOpenPause = p; if (!p) start(); }
function kick() { if (mode === "3d") start(); }
document.addEventListener("visibilitychange", kick);

/* ---------- DOM hotspots (focusable, labelled) over the 3D hotspots ---------- */
const hsLayer = $("#hotspots"), tip = $("#tip");
const hsEls = new Map();
function buildHotspotEls() {
  scene.hotspots.forEach((h) => {
    const b = el("button", { class: "hs", type: "button", "aria-label": `${h.label}: open`, "data-dest": "", tabindex: 0 }, el("span", { class: "hs-label" }, mobile ? SHORT[h.dest] : h.label));
    b.removeAttribute("data-dest");
    b.addEventListener("click", () => openSheet(h.dest));
    b.addEventListener("pointerenter", () => scene.setHover(h)); b.addEventListener("pointerleave", () => scene.setHover(null));
    b.addEventListener("focus", () => { scene.setHover(h); kick(); }); b.addEventListener("blur", () => { scene.setHover(null); kick(); });
    hsLayer.append(b); hsEls.set(h, b);
  });
}
function positionHotspots() {
  if (!scene) return;
  const w = $("#stage").clientWidth, hgt = $("#stage").clientHeight;
  hsEls.forEach((b, h) => {
    const p = scene.screenPos(h); const x = Math.max(8, Math.min(w - 8, p.x)), y = Math.max(8, Math.min(hgt - 8, p.y));
    b.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    b.classList.toggle("on", h === scene.hovered);
  });
}

/* ---------- canvas pointer: hover + click on the 3D objects ---------- */
function bindCanvas() {
  const cv = $("#gl");
  let downAt = null;
  cv.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const h = scene.pick(e.clientX, e.clientY); scene.setHover(h); cv.style.cursor = h ? "pointer" : "grab"; if (h) { tip.textContent = h.label; tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`; tip.classList.add("on"); } else tip.classList.remove("on"); hsEls.forEach((b, hh) => b.classList.toggle("on", hh === h)); kick(); });
  cv.addEventListener("pointerleave", () => { scene.setHover(null); tip.classList.remove("on"); kick(); });
  cv.addEventListener("pointerdown", (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener("pointerup", (e) => {
    if (!downAt) return; const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y); downAt = null;
    if (moved > 8) return; const h = scene.pick(e.clientX, e.clientY); if (h) openSheet(h.dest);
  });
  cv.addEventListener("pointerdown", () => cv.style.cursor = "grabbing");
  cv.addEventListener("pointerup", () => cv.style.cursor = "grab");
  scene.controls.addEventListener("change", kick);
  scene.controls.addEventListener("change", positionHotspots);
}

/* ---------- resize / rotation ---------- */
let rt = 0;
function onResize() { clearTimeout(rt); rt = setTimeout(() => { if (scene) { scene.fit(); scene.render(false); positionHotspots(); kick(); } }, 80); }
addEventListener("resize", onResize); addEventListener("orientationchange", onResize);
new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); }).observe($("#stage"));

/* ---------- boot ---------- */
function webglOK() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }
const bar = $("#loader-bar"), status = $("#loader-status");
const progress = (p, t) => { bar.style.width = Math.round(p * 100) + "%"; bar.parentElement.setAttribute("aria-valuenow", Math.round(p * 100)); if (t) status.textContent = t; };
function fallback(why) { status.textContent = why; setMode("flat"); }

async function boot() {
  progress(0.1, "Checking graphics support…");
  if (reduced) { buildScene(false); return; }
  buildScene(true);
}
function buildScene(autoShow) {
  const t0 = performance.now(); let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; if (mode === "loading") fallback("Taking too long — showing the 2D portfolio."); }, cfg.visual.loadTimeoutMs);
  if (!webglOK()) { clearTimeout(timer); fallback("3D graphics are unavailable here — showing the 2D portfolio."); return; }
  progress(0.35, "Building the noodle bar…");
  requestAnimationFrame(() => setTimeout(() => {
    if (skipped || timedOut) return;
    try {
      scene = createScene($("#gl"), cfg, { mobile, reduced });
      progress(0.8, "Lighting the neon…");
      buildHotspotEls(); bindCanvas();
      progress(1, "Ready");
      clearTimeout(timer);
      if (skipped) { modeBtn.hidden = false; return; }
      if (reduced) { setMode("flat"); modeBtn.hidden = false; }
      else { setMode("3d"); positionHotspots(); }
      document.documentElement.dataset.sceneReady = "1";
      console.info("scene ready in", Math.round(performance.now() - t0), "ms");
      if (location.hash) route(true);
    } catch (err) { console.error(err); clearTimeout(timer); fallback("The 3D scene could not start — showing the 2D portfolio."); }
  }, 30));
  if (location.hash && !webglOK()) route(true);
}
window.__portfolio = { get scene() { return scene; }, get mode() { return mode; }, openSheet, setMode };
boot();
if (location.hash) addEventListener("load", () => { if (mode === "flat") route(true); });
