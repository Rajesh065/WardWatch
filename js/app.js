const KEY = "wardwatch-v3";
const copy = o => JSON.parse(JSON.stringify(o));
const hash = s => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); };
const fresh = () => ({
  issues: copy(SEED_ISSUES).map(i => ({ ...i, ts: Date.now() - i.days * 864e5 })), nextId: 11, user: null,
  users: {
    "demo@wardwatch.in": { name: "Demo Citizen", role: "citizen", pw: hash("demo123") },
    "officer@wardwatch.in": { name: "Ward Officer", role: "authority", pw: hash("officer123") }
  }
});
let state = fresh(), filter = { status: "all", cat: "all", q: "", sort: "support" };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const $ = s => document.querySelector(s);
const find = id => state.issues.find(i => i.id === Number(id));
const isAuth = () => state.user && state.user.role === "authority";
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
const ago = ts => { const d = Math.floor((Date.now() - ts) / 864e5); return d < 1 ? "Today" : d === 1 ? "Yesterday" : d + " days ago"; };
const initial = s => esc((s || "?").trim().charAt(0).toUpperCase());
const UP = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg>`;

function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2400); }
const opts = (arr, sel, all) => (all ? `<option value="all">${all}</option>` : "") + arr.map(a => `<option ${a === sel ? "selected" : ""}>${esc(a)}</option>`).join("");
const statusOpts = sel => STATUSES.map(s => `<option value="${s}" ${s === sel ? "selected" : ""}>${STATUS_LABEL[s]}</option>`).join("");
const tag = s => `<span class="tag ${s}">${STATUS_LABEL[s]}</span>`;
const voteBtn = i => `<button class="vote" type="button" data-act="vote" data-id="${i.id}" aria-pressed="${i.voted}">${UP}${i.voted ? "Supported" : "Support"} · ${i.votes}</button>`;

const card = i => `<article class="item ${i.status}">
  <div class="item-top">${tag(i.status)}<span class="small muted">${ago(i.ts || Date.now())}</span></div>
  <h3><a href="#/issue/${i.id}">${esc(i.title)}</a></h3>
  <p class="meta">${esc(i.cat)} · ${esc(i.place)}</p>
  <p class="excerpt">${esc(i.desc)}</p>
  <div class="item-foot">${voteBtn(i)}<a class="btn ghost" href="#/issue/${i.id}">View details</a><span class="count">${plural(i.comments.length, "comment")}</span></div></article>`;

const sorters = { support: (a, b) => b.votes - a.votes, newest: (a, b) => (b.ts || 0) - (a.ts || 0) };
const filtered = () => state.issues.filter(i => (filter.status === "all" || i.status === filter.status) && (filter.cat === "all" || i.cat === filter.cat) &&
  (i.title + " " + i.place + " " + i.cat).toLowerCase().includes(filter.q.toLowerCase().trim())).sort(sorters[filter.sort]);
const list = () => {
  const r = filtered();
  return `<p class="result-count">Showing ${plural(r.length, "report")}</p>` + (r.length
    ? `<div class="list">${r.map(card).join("")}</div>`
    : `<div class="empty"><h3>No reports match</h3><p class="muted">Try a different word, clear a filter, or be the first to report it.</p><a class="btn" href="#/report">Report a problem</a></div>`);
};

const authForm = kind => `<form class="card" data-form="${kind}" novalidate><h1>${kind === "signin" ? "Welcome back" : "Create your account"}</h1>
  <p class="muted">${kind === "signin" ? "Sign in to report, support and comment." : "Free, and takes under a minute. You need an account to report and support problems."}</p>
  ${kind === "signup" ? `<label>Full name<input name="name" required autocomplete="name"></label>` : ""}
  <label>Email<input name="email" type="email" required autocomplete="email"></label>
  <label>Password${kind === "signup" ? `<span class="hint">At least 6 characters.</span>` : ""}<input name="pw" type="password" required minlength="6" autocomplete="${kind === "signin" ? "current-password" : "new-password"}"></label>
  ${kind === "signup" ? `<label>I am a<select name="role"><option value="citizen">Resident</option><option value="authority">Ward officer</option></select></label>` : ""}
  <p id="err" class="err" role="alert"></p><button class="primary">${kind === "signin" ? "Sign in" : "Create account"}</button>
  <p class="center" style="margin-top:14px">${kind === "signin" ? `New here? <a href="#/signup">Create an account</a>` : `Already registered? <a href="#/signin">Sign in</a>`}</p>
  ${kind === "signin" ? `<div class="demo-box"><b>Try the demo</b><br>Resident: <code>demo@wardwatch.in</code> / <code>demo123</code><br>Officer: <code>officer@wardwatch.in</code> / <code>officer123</code><br>Officers can change a report's status. Sign-in is simulated in your browser only.</div>` : ""}</form>`;

const pct = () => Math.round(100 * state.issues.filter(i => i.status === "resolved").length / (state.issues.length || 1));
const count = s => state.issues.filter(i => i.status === s).length;

const timeline = i => {
  const step = (label, on) => `<li class="${on ? "done" : ""}">${label}</li>`;
  return `<ol class="timeline" aria-label="Progress">${step("Reported", true)}${step("In progress", i.status !== "open")}${step("Resolved", i.status === "resolved")}</ol>`;
};
const comment = c => {
  if (typeof c === "string") c = { by: "Resident", text: c };
  return `<div class="comment"><span class="avatar ${c.officer ? "off" : ""}" aria-hidden="true">${initial(c.by)}</span><div><b>${esc(c.by)}</b>${c.officer ? `<span class="badge">Officer</span>` : ""}<p>${esc(c.text)}</p></div></div>`;
};

const views = {
  home: () => `<section class="hero"><div><p class="eyebrow">Civic issue tracker for your ward</p>
      <h1>Report it once. Watch it get fixed.</h1>
      <p>Potholes, dead streetlights, dry taps, overflowing bins. WardWatch gives every resident one public place to report them, rally neighbours behind the urgent ones, and see exactly when the ward office responds.</p>
      <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn" href="#/report">Report a problem</a><a class="btn ghost" href="#/issues">Browse ${state.issues.length} reports</a></div></div>
      <aside class="hero-panel" aria-label="Ward summary"><h2>Ward this week</h2><ul>
        <li><span>Waiting for action</span><b>${count("open")}</b></li><li><span>Being worked on</span><b>${count("progress")}</b></li><li><span>Fixed</span><b>${count("resolved")}</b></li></ul></aside></section>

    <h2>Ward at a glance</h2>
    <div class="grid">${STATUSES.map(s => `<div class="stat s-${s}"><b>${count(s)}</b>${STATUS_LABEL[s]}</div>`).join("")}<div class="stat"><b>${pct()}%</b>of reports resolved</div></div>
    <div class="box" style="margin-top:14px"><b>Resolution progress</b><span class="muted"> · ${count("resolved")} of ${state.issues.length} reports fixed</span><div class="bar" role="img" aria-label="${pct()} percent resolved"><i style="width:${pct()}%"></i></div></div>

    <h2>What are you seeing?</h2>
    <div class="cats">${CATEGORIES.map(c => `<a class="cat" href="#/issues" data-cat="${esc(c)}"><b>${esc(c)}</b><span>${esc(CAT_BLURB[c])}</span></a>`).join("")}</div>

    <h2>How it works</h2>
    <div class="steps"><div class="box"><h3>Report</h3><p>Describe the problem and where it is. Add enough detail that a crew can find it and know what to bring.</p></div>
      <div class="box"><h3>Support</h3><p>Neighbours add their support. The most supported reports rise to the top of the list the ward office works from.</p></div>
      <div class="box"><h3>Track</h3><p>Ward officers move each report from open to in progress to resolved, and reply in the comments so you always know where it stands.</p></div></div>

    <h2>Most supported right now</h2>
    <div class="list">${[...state.issues].filter(i => i.status !== "resolved").sort(sorters.support).slice(0, 4).map(card).join("")}</div>
    <p style="margin-top:14px"><a href="#/issues">See all reports →</a></p>

    <h2>Write a report that gets action</h2>
    <ul class="tips">${TIPS.map(([t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ul>

    <h2 id="faq">Common questions</h2><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`,

  issues: () => `<p class="eyebrow">Your ward</p><h1>Reports in your ward</h1><p class="lead">Search before you report. If someone has already raised it, add your support instead.</p>
    <div class="toolbar"><input id="q" type="search" aria-label="Search reports" placeholder="Search title, place or category" value="${esc(filter.q)}">
    <select id="fs" aria-label="Status">${STATUSES.reduce((h, s) => h + `<option value="${s}" ${filter.status === s ? "selected" : ""}>${STATUS_LABEL[s]}</option>`, `<option value="all">All statuses</option>`)}</select>
    <select id="fc" aria-label="Category">${opts(CATEGORIES, filter.cat, "All categories")}</select>
    <select id="so" aria-label="Sort by"><option value="support" ${filter.sort === "support" ? "selected" : ""}>Most supported</option><option value="newest" ${filter.sort === "newest" ? "selected" : ""}>Newest first</option></select></div>
    <div id="list">${list()}</div>`,

  report: () => `<form class="card" data-form="report"><h1>Report a problem</h1><p class="muted">Be specific. Clear reports get fixed faster.</p>
    <label>Title<span class="hint">One line, e.g. "Streetlight out on Temple Street".</span><input name="title" required maxlength="80"></label>
    <label>Category<select name="cat">${opts(CATEGORIES)}</select></label>
    <label>Place<span class="hint">Street and nearest landmark or pole number.</span><input name="place" required placeholder="e.g. Main Road, opposite the bus stand"></label>
    <label>What is wrong?<span class="hint">How long has it been like this? Who does it affect?</span><textarea name="desc" required maxlength="300" rows="4"></textarea><span class="hint" id="cnt">0 / 300</span></label>
    <button class="primary">Submit report</button></form>`,

  issue: id => {
    const i = find(id); if (!i) return views.missing();
    return `<p class="crumbs"><a href="#/issues">← All reports</a></p>
    <div class="row" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${tag(i.status)}<span class="muted small">${ago(i.ts || Date.now())} · ${esc(i.cat)}</span></div>
    <h1 style="margin-top:8px">${esc(i.title)}</h1><p class="meta">${esc(i.place)} · Reported by ${esc(i.by)}</p>
    <div class="detail"><div class="stack">
      <div class="box"><h2>What is wrong</h2><p>${esc(i.desc)}</p></div>
      <div class="box"><h2>Progress</h2>${timeline(i)}</div>
      <div class="box"><h2>Comments (${i.comments.length})</h2>${i.comments.map(comment).join("") || `<p class="muted">No comments yet. Add the first update.</p>`}
        <form class="comment-form" data-form="comment" data-id="${i.id}"><input name="text" required maxlength="300" aria-label="Comment" placeholder="Add a comment or update"><button class="primary">Post</button></form></div></div>
    <aside class="stack"><div class="box"><h2>Support this report</h2><p class="muted small">More support moves it up the list the ward office works from.</p>${voteBtn(i)}</div>
      ${isAuth() ? `<form class="box" data-form="status" data-id="${i.id}"><h2>Officer: update status</h2><label style="margin-top:0">Status<select name="status">${statusOpts(i.status)}</select></label><button class="primary" style="margin-top:12px">Save status</button></form>` : ""}</aside></div>`;
  },

  mine: () => { const m = state.issues.filter(i => i.owner === state.user.email);
    return `<p class="eyebrow">Your activity</p><h1>My reports</h1>` + (m.length ? `<div class="list">${m.map(card).join("")}</div>` : `<div class="empty"><h3>You haven't reported anything yet</h3><p class="muted">Spotted a problem? It takes a minute.</p><a class="btn" href="#/report">Report a problem</a></div>`); },
  signin: () => authForm("signin"), signup: () => authForm("signup"),
  missing: () => `<div class="empty"><h1>Page not found</h1><p class="muted">That page does not exist or the report was removed.</p><a class="btn" href="#/home">Go home</a></div>`
};

const PRIVATE = ["report", "mine"];
const TITLES = { home: "Report and track local problems", issues: "Reports in your ward", report: "Report a problem", mine: "My reports", signin: "Sign in", signup: "Create account", issue: "Report details" };
function render(keep) {
  let [, name = "home", id] = location.hash.split("/");
  if (PRIVATE.includes(name) && !state.user) { toast("Sign in to continue"); location.hash = "#/signin"; return; }
  if ((name === "signin" || name === "signup") && state.user) { location.hash = "#/home"; return; }
  const links = { home: "Home", issues: "Reports", report: "Report", ...(state.user ? { mine: "My reports" } : {}) };
  const active = name === "issue" ? "issues" : name;
  $("#nav").innerHTML = Object.entries(links).map(([k, v]) => `<a href="#/${k}" ${k === active ? 'class="on" aria-current="page"' : ""}>${v}</a>`).join("") +
    (state.user ? `<span class="who">${esc(state.user.name)} · ${isAuth() ? "officer" : "resident"}</span><button id="out" type="button">Sign out</button>` : `<a href="#/signin" class="${name === "signin" ? "on" : ""}">Sign in</a><a class="btn" href="#/signup">Sign up</a>`);
  $("#app").innerHTML = (Object.hasOwn(views, name) ? views[name] : views.missing)(id);
  document.title = (TITLES[name] || "Page not found") + " · WardWatch";
  if (keep !== true) { window.scrollTo(0, 0); }
}
document.addEventListener("click", e => {
  if (e.target.id === "out") { state.user = null; save(); toast("Signed out"); location.hash = "#/home"; render(); return; }
  const c = e.target.closest("[data-cat]"); if (c) { filter.cat = c.dataset.cat; filter.status = "all"; filter.q = ""; if (location.hash === "#/issues") render(); return; }
  if (e.target.closest("[data-faq]")) { setTimeout(() => { const f = $("#faq"); if (f) f.scrollIntoView(); }, 50); return; }
  const b = e.target.closest("[data-act]"); if (!b) return;
  if (!state.user) { toast("Sign in to support reports"); location.hash = "#/signin"; return; }
  const i = find(b.dataset.id); if (i) { i.voted = !i.voted; i.votes += i.voted ? 1 : -1; }
  save(); render(true);
  const again = document.querySelector(`[data-act][data-id="${b.dataset.id}"]`); if (again) again.focus();
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), i = find(f.dataset.id), kind = f.dataset.form;
  const fail = m => { const el = $("#err"); if (el) el.textContent = m; else toast(m); };
  if (Object.values(d).some(v => !v.trim())) return fail("Please fill in every field.");
  if (kind === "signup" || kind === "signin") {
    if (d.pw.length < 6) return fail("Password must be at least 6 characters.");
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return fail("Enter a valid email address.");
  }
  if (kind === "signup") {
    const em = d.email.trim().toLowerCase();
    if (state.users[em]) return fail("That email already has an account. Sign in instead.");
    state.users[em] = { name: d.name.trim(), role: d.role === "authority" ? "authority" : "citizen", pw: hash(d.pw) };
    state.user = { email: em, name: state.users[em].name, role: state.users[em].role }; save(); toast("Account created"); location.hash = "#/home"; render(); return;
  }
  if (kind === "signin") {
    const em = d.email.trim().toLowerCase(), u = state.users[em];
    if (!u || u.pw !== hash(d.pw)) return fail("Email or password is wrong. Check both and try again.");
    state.user = { email: em, name: u.name, role: u.role }; save(); toast("Welcome back, " + u.name); location.hash = "#/home"; render(); return;
  }
  if (!state.user) { location.hash = "#/signin"; return; }
  if (kind === "report") {
    const n = state.nextId++;
    state.issues.push({ id: n, title: d.title.trim(), cat: d.cat, place: d.place.trim(), desc: d.desc.trim(), status: "open", votes: 1, voted: true, owner: state.user.email, by: state.user.name, comments: [], ts: Date.now() });
    toast("Report submitted. Thank you!"); save(); location.hash = "#/issue/" + n; return;
  }
  if (kind === "comment" && i) { i.comments.push({ by: state.user.name, text: d.text.trim(), officer: isAuth() }); toast("Comment posted"); }
  if (kind === "status" && i && isAuth() && STATUSES.includes(d.status)) { i.status = d.status; i.comments.push({ by: state.user.name, text: "Status changed to " + STATUS_LABEL[d.status] + ".", officer: true }); toast("Status updated"); }
  save(); render(true);
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { filter.q = e.target.value; $("#list").innerHTML = list(); }
  if (e.target.name === "desc" && $("#cnt")) $("#cnt").textContent = e.target.value.length + " / 300";
});
document.addEventListener("change", e => {
  const m = { fs: "status", fc: "cat", so: "sort" }[e.target.id]; if (!m) return;
  filter[m] = e.target.value; $("#list").innerHTML = list();
});
const themeBtn = $("#theme");
const syncTheme = () => { const dark = document.documentElement.dataset.theme === "dark"; themeBtn.setAttribute("aria-pressed", dark); themeBtn.textContent = dark ? "Light mode" : "Dark mode"; };
themeBtn.onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("ww-theme", r.dataset.theme); } catch (e) {} syncTheme(); };
syncTheme();
window.addEventListener("hashchange", () => { render(); const m = $("#app"); if (m && !location.hash.startsWith("#/home")) m.focus({ preventScroll: true }); });
render();
