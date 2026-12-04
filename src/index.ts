// website-erffan v2 — portfolio Worker (TypeScript, no framework).
// EN main (/), FA second (/fa, RTL). Same e-paper look as v1.
// Admin at /admin, password via ADMIN_PASSWORD secret, no default.
import { PROJECTS, GISTS, SKILLS_EN, SKILLS_FA, directDownload } from "./data";
import type { Project, Gist } from "./data";

interface Env {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
  GITHUB_USER?: string;
  GITHUB_TOKEN?: string;
}

type Lang = "en" | "fa";

const T: Record<Lang, Record<string, string>> = {
  en: {
    tagline: "I build tools that solve real problems.",
    sub: "Learn · Build · Share — Go, Python, PowerShell, TypeScript. Linux, networking, Telegram bots and Cloudflare Workers.",
    projects: "Projects", gists: "Gists", skills: "Skills", about: "About", contact: "Contact",
    view: "View project", live: "Open live site", source: "Source code",
    latest: "Latest release", noRelease: "No release yet — source only.",
    download: "Download", back: "← All projects", updated: "Updated",
    stars: "stars", language: "Language", files: "Files",
    aboutText: "I'm Erfan — Erfan Hub. I learn by building: network tools, terminal tools, Telegram bots and small web apps, mostly in Go and Python, and I write about what I learn. This site is my portfolio: everything I built, with the code and the downloads.",
    allGists: "All gists", openGist: "Open gist",
    adminTitle: "Admin", login: "Log in", password: "Password",
    save: "Save changes", sync: "Sync now from GitHub", export: "Export JSON",
    merged: "Merged into net-tester",
  },
  fa: {
    tagline: "ابزار می‌سازم که مشکل واقعی حل می‌کند.",
    sub: "Learn · Build · Share — Go، پایتون، پاورشل، تایپ‌اسکریپت. لینوکس، شبکه، ربات تلگرام و Cloudflare Workers.",
    projects: "پروژه‌ها", gists: "گیست‌ها", skills: "مهارت‌ها", about: "درباره من", contact: "تماس",
    view: "مشاهده پروژه", live: "باز کردن سایت زنده", source: "سورس کد",
    latest: "آخرین ریلیز", noRelease: "هنوز ریلیزی ندارد — فقط سورس.",
    download: "دانلود", back: "← همه پروژه‌ها", updated: "آخرین به‌روزرسانی",
    stars: "ستاره", language: "زبان", files: "فایل‌ها",
    aboutText: "من عرفان هستم — Erfan Hub. با ساختن یاد می‌گیرم: ابزار شبکه، ابزار ترمینال، ربات تلگرام و وب‌اپ‌های کوچک، بیشتر با Go و پایتون، و درباره چیزی که یاد می‌گیرم می‌نویسم. این سایت پورتفولیوی من است: همه چیزی که ساختم، با کد و دانلود.",
    allGists: "همه گیست‌ها", openGist: "باز کردن گیست",
    adminTitle: "مدیریت", login: "ورود", password: "رمز عبور",
    save: "ذخیره تغییرات", sync: "همگام‌سازی از گیت‌هاب", export: "خروجی JSON",
    merged: "در net-tester ادغام شد",
  },
};

const CSS = `:root{--bg:#fafafa;--fg:#0a0a0a;--muted:#6e6e6e;--line:#e5e5e5;--card:#fff;--accent:#0066ff;--code-bg:#f4f4f5}
[data-theme="dark"]{--bg:#0a0a0a;--fg:#fafafa;--muted:#888;--line:#262626;--card:#141414;--accent:#4d94ff;--code-bg:#1a1a1a}
*{box-sizing:border-box}body{background:var(--bg);color:var(--fg);font-family:-apple-system,"Segoe UI",Inter,Vazirmatn,Tahoma,system-ui,sans-serif;line-height:1.75;margin:0;-webkit-font-smoothing:antialiased}
html[dir="rtl"] body{font-family:Vazirmatn,Tahoma,-apple-system,"Segoe UI",system-ui,sans-serif}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:760px;margin:0 auto;padding:24px 20px 64px}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0 16px;border-bottom:1px solid var(--line)}
header b{font-size:18px}nav a{margin-inline-start:16px;color:var(--fg);font-size:14px}
h1{font-size:34px;line-height:1.25;margin:28px 0 8px}h2{font-size:22px;margin:40px 0 12px;border-bottom:1px solid var(--line);padding-bottom:8px}
p.lead{color:var(--muted);font-size:17px}.muted{color:var(--muted);font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px 20px;margin:14px 0}
.card h3{margin:0 0 6px;font-size:19px}.card p{margin:6px 0;color:var(--muted);font-size:15px}
.tag{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:12px;color:var(--muted);margin-inline-end:6px}
.badge{display:inline-block;background:var(--fg);color:var(--bg);border-radius:999px;padding:2px 10px;font-size:12px}
.btn{display:inline-block;border:1px solid var(--fg);border-radius:8px;padding:8px 16px;color:var(--fg);font-size:14px;margin:6px 6px 0 0}
.btn.primary{background:var(--fg);color:var(--bg)}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{border-bottom:1px solid var(--line);padding:8px 4px;text-align:start}
input,textarea,select{width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit;margin:4px 0 12px}
label{font-size:14px;font-weight:600}button{cursor:pointer}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function langOf(path: string): Lang { return path === "/fa" || path.startsWith("/fa/") ? "fa" : "en"; }
function prefix(lang: Lang): string { return lang === "fa" ? "/fa" : ""; }
function otherLang(lang: Lang): Lang { return lang === "fa" ? "en" : "fa"; }

function layout(lang: Lang, title: string, body: string): string {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const p = prefix(lang);
  const t = T[lang];
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Erfan Hub</title><style>${CSS}</style>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch(e){}</script>
</head><body><div class="wrap"><header><a href="${p || "/"}" style="color:inherit"><b>Erfan Hub</b></a>
<nav><a href="${p || "/"}#projects">${t.projects}</a><a href="${p || "/"}#gists">${t.gists}</a><a href="${p || "/"}#about">${t.about}</a>
<a href="${otherLang(lang) === "fa" ? "/fa" : "/"}">فارسی / EN</a>
<a href="#" onclick="const d=document.documentElement;const n=d.dataset.theme==='dark'?'':'dark';d.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){};return false">◐</a></nav></header>
${body}<footer style="margin-top:48px;border-top:1px solid var(--line);padding-top:16px" class="muted">Erfan Hub — Learn · Build · Share · <a href="https://github.com/erffanhub-00">GitHub</a> · <a href="https://t.me/erffan_hub">Telegram</a> · <a href="https://x.com/Erffanhub_00">X</a></footer>
</div></body></html>`;
}

async function loadOverrides(env: Env): Promise<Map<string, Partial<Project>>> {
  const map = new Map<string, Partial<Project>>();
  if (!env.DB) return map;
  try {
    const rows = await env.DB.prepare("SELECT * FROM project_overrides").all();
    for (const r of (rows.results as Record<string, unknown>[])) {
      map.set(String(r.slug), {
        descriptionEn: (r.description_en as string) || undefined,
        descriptionFa: (r.description_fa as string) || undefined,
        liveUrl: (r.live_url as string) || null,
        hidden: r.hidden === 1, featured: r.featured === 1,
        sortOrder: Number(r.sort_order ?? 100),
        noteEn: (r.note_en as string) || null, noteFa: (r.note_fa as string) || null,
      });
    }
  } catch { /* DB not migrated yet — seed data still serves the site */ }
  return map;
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

interface GHRepo {
  name: string; description: string | null; language: string | null;
  stargazers_count: number; updated_at: string; homepage: string | null;
  html_url: string; fork?: boolean; archived?: boolean;
  latest_release?: { tag: string; published: string; assets: { name: string; sizeMB: number }[] } | null;
}
interface GHGist {
  id: string; description: string | null; files: Record<string, unknown>;
  updated_at: string; html_url: string;
}

async function loadSyncState(env: Env): Promise<{ repos: GHRepo[]; gists: GHGist[]; syncedAt: number } | null> {
  if (!env.DB) return null;
  try {
    const row = await env.DB.prepare("SELECT repos_json, gists_json, synced_at FROM sync_state WHERE id=1").first() as
      { repos_json: string; gists_json: string; synced_at: number } | null;
    if (!row || !row.repos_json) return null;
    return { repos: JSON.parse(row.repos_json) as GHRepo[], gists: JSON.parse(row.gists_json || "[]") as GHGist[], syncedAt: row.synced_at };
  } catch { return null; }
}

async function getProjects(env: Env): Promise<Project[]> {
  const ov = await loadOverrides(env);
  const sync = await loadSyncState(env);
  let list: Project[] = [...PROJECTS];
  // Merge the GitHub snapshot: new repos appear, stars/dates/releases update.
  // Seed data is only the fallback when no snapshot exists yet.
  if (sync && sync.repos.length > 0) {
    const bySlug = new Map(list.map((p) => [p.slug, p]));
    const seen = new Set<string>();
    for (const r of sync.repos) {
      if (r.fork || r.archived) continue;
      const slug = slugify(r.name);
      seen.add(slug);
      const seed = bySlug.get(slug);
      const release = r.latest_release
        ? { tag: r.latest_release.tag, published: r.latest_release.published.slice(0, 10), assets: r.latest_release.assets }
        : null;
      if (seed) {
        seed.stars = r.stargazers_count;
        seed.updated = r.updated_at.slice(0, 10);
        seed.language = r.language;
        if (r.homepage) seed.liveUrl = r.homepage;
        if (release) seed.release = release;
        else if (!seed.release) seed.release = null;
      } else {
        const desc = r.description ?? "";
        list.push({
          slug, name: r.name, language: r.language, stars: r.stargazers_count,
          updated: r.updated_at.slice(0, 10), repoUrl: r.html_url,
          liveUrl: r.homepage || null, description: desc,
          descriptionEn: desc || "No description yet.", descriptionFa: desc || "بدون توضیح.",
          release, noteEn: null, noteFa: null, featured: false,
          hidden: slug === "erffanhub-00" || slug === "website-erffan",
          sortOrder: 100 + list.length,
        });
      }
    }
    // Repos deleted on GitHub drop out of the list (seed entries not in snapshot are kept only as fallback when snapshot is empty — here snapshot exists, so drop them, except seeded ones the admin may have customised: keep them only if an override exists).
    list = list.filter((p) => seen.has(p.slug) || ov.has(p.slug));
  }
  return list.map((p) => {
    const o = ov.get(p.slug);
    return o ? { ...p, ...o, descriptionEn: o.descriptionEn ?? p.descriptionEn, descriptionFa: o.descriptionFa ?? p.descriptionFa } : p;
  }).sort((a, b) => a.sortOrder - b.sortOrder);
}
async function getGists(env: Env): Promise<Gist[]> {
  let hidden = new Set<string>();
  if (env.DB) {
    try {
      const rows = await env.DB.prepare("SELECT id FROM gist_overrides WHERE hidden=1").all();
      hidden = new Set((rows.results as { id: string }[]).map((r) => r.id));
    } catch { /* ignore */ }
  }
  const sync = await loadSyncState(env);
  if (sync && sync.gists.length > 0) {
    return sync.gists
      .map((g) => ({ id: g.id, description: g.description ?? "", files: Object.keys(g.files || {}), updated: g.updated_at.slice(0, 10), url: g.html_url }))
      .filter((g) => !hidden.has(g.id));
  }
  return GISTS.filter((g) => !hidden.has(g.id));
}

function projectCard(lang: Lang, p: Project): string {
  const t = T[lang];
  const desc = lang === "fa" ? p.descriptionFa : p.descriptionEn;
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  return `<article class="card"><h3><a href="${prefix(lang)}/project/${p.slug}" style="color:inherit">${esc(p.name)}</a></h3>
<p>${esc(desc)}</p><p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}<span class="tag">★ ${p.stars}</span><span class="tag">${t.updated}: ${p.updated}</span>${note ? `<span class="badge">${esc(note)}</span>` : ""}${p.release ? `<span class="tag">${esc(p.release.tag)}</span>` : ""}</p>
<p><a href="${prefix(lang)}/project/${p.slug}">${t.view} →</a></p></article>`;
}

function homeHtml(lang: Lang, projects: Project[], gists: Gist[]): string {
  const t = T[lang];
  const skills = lang === "fa" ? SKILLS_FA : SKILLS_EN;
  const visible = projects.filter((p) => !p.hidden);
  const featured = visible.filter((p) => p.featured);
  const rest = visible.filter((p) => !p.featured);
  return `<h1>Erfan — Erfan Hub</h1><p class="lead">${t.tagline}</p><p class="muted">${t.sub}</p>
<p><a class="btn primary" href="${prefix(lang)}#projects">${t.projects}</a> <a class="btn" href="https://github.com/erffanhub-00">GitHub</a> <a class="btn" href="https://t.me/erffan_hub">Telegram</a></p>
<h2 id="projects">${t.projects}</h2>${featured.map((p) => projectCard(lang, p)).join("")}${rest.map((p) => projectCard(lang, p)).join("")}
<h2 id="gists">${t.gists}</h2>${gists.map((g) => `<article class="card"><h3><a href="${esc(g.url)}" style="color:inherit">${esc(g.description)}</a></h3><p>${g.files.map((f) => `<span class="tag">${esc(f)}</span>`).join("")}<span class="tag">${t.updated}: ${g.updated}</span></p><p><a href="${esc(g.url)}">${t.openGist} →</a></p></article>`).join("")}
<p><a href="${prefix(lang)}/gists">${t.allGists} (${gists.length}) →</a></p>
<h2 id="skills">${t.skills}</h2><p>${skills.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>
<h2 id="about">${t.about}</h2><p>${t.aboutText}</p>
<h2 id="contact">${t.contact}</h2><p>GitHub: <a href="https://github.com/erffanhub-00">erffanhub-00</a><br>Telegram: <a href="https://t.me/erffan_hub">t.me/erffan_hub</a><br>X: <a href="https://x.com/Erffanhub_00">@Erffanhub_00</a></p>`;
}

function projectHtml(lang: Lang, p: Project): string {
  const t = T[lang];
  const desc = lang === "fa" ? p.descriptionFa : p.descriptionEn;
  const otherDesc = lang === "fa" ? p.descriptionEn : p.descriptionFa;
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  const rel = p.release;
  const releaseHtml = rel
    ? `<h2>${t.latest} — ${esc(rel.tag)}</h2><p class="muted">${t.updated}: ${rel.published}</p>
<table><tr><th>File</th><th>Size</th><th></th></tr>${rel.assets.map((a) => {
        const url = directDownload(p.name, rel.tag, a.name);
        return `<tr><td>${esc(a.name)}</td><td>${a.sizeMB} MB</td><td><a href="${esc(url)}">${t.download} ↓</a></td></tr>`;
      }).join("")}</table>`
    : `<h2>${t.latest}</h2><p>${t.noRelease}</p>`;
  return `<p><a href="${prefix(lang) || "/"}">${t.back}</a></p><h1>${esc(p.name)}</h1>
<p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}<span class="tag">★ ${p.stars} ${t.stars}</span><span class="tag">${t.updated}: ${p.updated}</span>${note ? `<span class="badge">${esc(note)}</span>` : ""}</p>
<p>${esc(desc)}</p>
<p class="muted">${lang === "fa" ? "English: " : "فارسی: "}${esc(otherDesc)}</p>
<p><a class="btn primary" href="${esc(p.repoUrl)}">${t.source} ↗</a>${p.liveUrl ? ` <a class="btn" href="${esc(p.liveUrl)}">${t.live} ↗</a>` : ""}</p>
${releaseHtml}`;
}

function gistsHtml(lang: Lang, gists: Gist[]): string {
  const t = T[lang];
  return `<h1>${t.gists}</h1><p class="lead">${gists.length} gists — Git, Linux, PowerShell, Docker and more.</p>
${gists.map((g) => `<article class="card"><h3><a href="${esc(g.url)}" style="color:inherit">${esc(g.description)}</a></h3><p>${g.files.map((f) => `<span class="tag">${esc(f)}</span>`).join("")}<span class="tag">${t.updated}: ${g.updated}</span></p><p><a href="${esc(g.url)}">${t.openGist} →</a></p></article>`).join("")}`;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function getSessionToken(req: Request): string | null {
  const m = req.headers.get("Cookie")?.match(/(?:^|;\s*)session=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}
async function isAuthed(req: Request, env: Env): Promise<boolean> {
  const tok = getSessionToken(req);
  if (!tok) return false;
  if (env.DB) {
    try {
      const row = await env.DB.prepare("SELECT token FROM sessions WHERE token=?").bind(tok).first();
      return !!row;
    } catch { return false; }
  }
  return (globalThis as unknown as { __sessions?: Set<string> }).__sessions?.has(tok) ?? false;
}
async function createSession(env: Env): Promise<string> {
  const tok = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (env.DB) {
    try { await env.DB.prepare("INSERT INTO sessions (token, created_at) VALUES (?, ?)").bind(tok, Date.now()).run(); } catch { /* ignore */ }
  } else {
    const g = globalThis as unknown as { __sessions?: Set<string> };
    g.__sessions ??= new Set(); g.__sessions.add(tok);
  }
  return tok;
}

function adminLoginHtml(lang: Lang, disabled: boolean, error = ""): string {
  const t = T[lang];
  return `<h1>${t.adminTitle}</h1>${error ? `<p style="color:#c00">${esc(error)}</p>` : ""}
${disabled ? `<p>This site has no admin password set yet. Set it with <code>wrangler secret put ADMIN_PASSWORD</code>, then log in here.</p>`
: `<form method="post" action="/admin/login"><label>${t.password}<input type="password" name="password" required></label><button class="btn primary" type="submit">${t.login}</button></form>`}`;
}

async function adminHtml(env: Env, lang: Lang): Promise<string> {
  const t = T[lang];
  const projects = await getProjects(env);
  const gists = await getGists(env);
  return `<h1>${t.adminTitle}</h1>
<form method="post" action="/admin/sync"><button class="btn primary" type="submit">${t.sync}</button></form>
<p><a href="/admin/export">${t.export}</a></p>
<form method="post" action="/admin/save">
${projects.map((p) => `<div class="card"><h3>${esc(p.name)}</h3>
<label>Description (EN)<textarea name="p_${p.slug}_en" rows="2">${esc(p.descriptionEn)}</textarea></label>
<label>توضیح (فارسی)<textarea name="p_${p.slug}_fa" rows="2">${esc(p.descriptionFa)}</textarea></label>
<label>Live URL<input name="p_${p.slug}_live" value="${esc(p.liveUrl ?? "")}"></label>
<label>Note (EN)<input name="p_${p.slug}_note_en" value="${esc(p.noteEn ?? "")}"></label>
<label>Note (FA)<input name="p_${p.slug}_note_fa" value="${esc(p.noteFa ?? "")}"></label>
<label>Sort order<input type="number" name="p_${p.slug}_order" value="${p.sortOrder}"></label>
<label><input type="checkbox" name="p_${p.slug}_hidden" ${p.hidden ? "checked" : ""} style="width:auto"> Hidden</label>
<label><input type="checkbox" name="p_${p.slug}_featured" ${p.featured ? "checked" : ""} style="width:auto"> Featured</label>
</div>`).join("")}
<button class="btn primary" type="submit">${t.save}</button></form>
<h2>${t.gists} (${gists.length})</h2><p class="muted">Gists come from GitHub. Hide them in D1 (gist_overrides) — add a row with the gist id and hidden=1.</p>`;
}

async function syncFromGitHub(env: Env): Promise<{ repos: number; gists: number; syncedAt: number; error?: string }> {
  const user = env.GITHUB_USER || "erffanhub-00";
  const headers: Record<string, string> = { "User-Agent": "website-erffan-portfolio", Accept: "application/vnd.github+json" };
  // Without a token GitHub allows only 60 unauthenticated requests/hour per
  // shared IP, and that limit is often already exhausted — sync then fails
  // gracefully and the seed keeps serving. With a read-only token (see
  // README) the limit is 5,000/hour and hourly sync is reliable.
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  let repos: GHRepo[];
  let gists: GHGist[];
  try {
    const [reposRes, gistsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, { headers }),
      fetch(`https://api.github.com/users/${user}/gists?per_page=100`, { headers }),
    ]);
    if (!reposRes.ok || !gistsRes.ok) return { repos: 0, gists: 0, syncedAt: Date.now(), error: `GitHub API returned ${reposRes.status}/${gistsRes.status} — snapshot unchanged, seed data still serves.` };
    repos = (await reposRes.json()) as GHRepo[];
    gists = (await gistsRes.json()) as GHGist[];
  } catch (e) {
    return { repos: 0, gists: 0, syncedAt: Date.now(), error: `GitHub fetch failed (${e instanceof Error ? e.message : "network error"}) — snapshot unchanged, seed data still serves.` };
  }
  // Latest release per repo, so detail pages always show the current download.
  await Promise.all(repos.map(async (r) => {
    try {
      const res = await fetch(`https://api.github.com/repos/${user}/${r.name}/releases?per_page=1`, { headers });
      if (!res.ok) { r.latest_release = null; return; }
      const rel = (await res.json()) as { tag_name: string; published_at: string; assets: { name: string; size: number }[] }[];
      r.latest_release = rel.length > 0
        ? { tag: rel[0].tag_name, published: rel[0].published_at, assets: rel[0].assets.map((a) => ({ name: a.name, sizeMB: Math.round(a.size / 1024 / 1024 * 10) / 10 })) }
        : null;
    } catch { r.latest_release = null; }
  }));
  const now = Date.now();
  if (env.DB) {
    try {
      await env.DB.prepare("INSERT INTO sync_state (id, repos_json, gists_json, synced_at) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET repos_json=excluded.repos_json, gists_json=excluded.gists_json, synced_at=excluded.synced_at")
        .bind(JSON.stringify(repos), JSON.stringify(gists), now).run();
    } catch { /* sync snapshot is a bonus; seed data still serves */ }
  }
  return { repos: repos.length, gists: gists.length, syncedAt: now };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}
function html(body: string, status = 200): Response {
  return new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

export default {
  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    // Hourly Cron (see wrangler.toml): new repos, gists and releases appear
    // on the site automatically, without anyone pressing Sync now.
    await syncFromGitHub(env);
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";
    const lang = langOf(path);
    const t = T[lang];

    // --- JSON API ---
    if (path === "/api/projects") return json(await getProjects(env));
    if (path === "/api/gists") return json(await getGists(env));
    if (path === "/api/sync" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      return json(await syncFromGitHub(env));
    }

    // --- Admin ---
    if (path === "/admin") {
      if (!(await isAuthed(request, env))) return html(layout(lang, t.adminTitle, adminLoginHtml(lang, !env.ADMIN_PASSWORD)));
      return html(layout(lang, t.adminTitle, await adminHtml(env, lang)));
    }
    if (path === "/admin/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD) return html(layout(lang, t.adminTitle, adminLoginHtml(lang, true)), 403);
      const form = await request.formData();
      const pw = String(form.get("password") ?? "");
      if (!timingSafeEqual(pw, env.ADMIN_PASSWORD)) {
        return html(layout(lang, t.adminTitle, adminLoginHtml(lang, false, "Wrong password.")), 401);
      }
      const tok = await createSession(env);
      return new Response(null, { status: 303, headers: { Location: "/admin", "Set-Cookie": `session=${tok}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400` } });
    }
    if (path === "/admin/sync" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const r = await syncFromGitHub(env);
      return new Response(null, { status: 303, headers: { Location: "/admin" } });
    }
    if (path === "/admin/export") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      return json({ projects: await getProjects(env), gists: await getGists(env) });
    }
    if (path === "/admin/save" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (env.DB) {
        const form = await request.formData();
        const current = await getProjects(env);
        for (const p of current) {
          const get = (k: string) => { const v = form.get(k); return v === null ? null : String(v); };
          await env.DB.prepare(`INSERT INTO project_overrides (slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET description_en=excluded.description_en, description_fa=excluded.description_fa, live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
            .bind(p.slug, get(`p_${p.slug}_en`) ?? p.descriptionEn, get(`p_${p.slug}_fa`) ?? p.descriptionFa,
              get(`p_${p.slug}_live`) || null, form.has(`p_${p.slug}_hidden`) ? 1 : 0, form.has(`p_${p.slug}_featured`) ? 1 : 0,
              Number(get(`p_${p.slug}_order`) ?? p.sortOrder), get(`p_${p.slug}_note_en`) || null, get(`p_${p.slug}_note_fa`) || null).run();
        }
      }
      return new Response(null, { status: 303, headers: { Location: "/admin" } });
    }

    // --- Public pages ---
    const projects = await getProjects(env);
    const gists = await getGists(env);
    if (path === "/" || path === "/fa") return html(layout(lang, "Erfan Hub", homeHtml(lang, projects, gists)));
    if (path === "/gists" || path === "/fa/gists") return html(layout(lang, t.gists, gistsHtml(lang, gists)));

    const m = path.match(/^\/(?:fa\/)?project\/([a-z0-9-]+)$/);
    if (m) {
      const p = projects.find((x) => x.slug === m[1]);
      if (!p || p.hidden) return html(layout(lang, "404", `<h1>404</h1><p>Project not found.</p>`), 404);
      return html(layout(lang, p.name, projectHtml(lang, p)));
    }
    return html(layout(lang, "404", `<h1>404</h1><p>Page not found.</p>`), 404);
  },
};
