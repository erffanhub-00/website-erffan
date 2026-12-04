// website-erffan v2.1 — portfolio Worker (TypeScript, no framework).
// Same black-and-white e-paper theme as v1, rebuilt UI: animated cards,
// smooth buttons, grid layouts. Admin is a plain management area with a sidebar
// menu — Dashboard / Projects / Gists / Settings — not one long page.
// EN main (/), FA second (/fa, RTL). Admin at /admin, ADMIN_PASSWORD secret.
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
    dashboard: "Dashboard", settings: "Settings", edit: "Edit", overview: "Overview",
    lastSync: "Last sync", releases: "Releases", visible: "Visible",
    viewSite: "View site", backToDashboard: "← Dashboard",
    heroTagline: "Hero tagline", heroSub: "Hero subtitle", aboutEn: "About (EN)", aboutFa: "About (FA)",
    descriptionEn: "Description (EN)", descriptionFa: "Description (FA)",
    liveUrl: "Live URL", noteEn: "Note (EN)", noteFa: "Note (FA)",
    sortOrder: "Sort order", hidden: "Hidden", featured: "Featured",
    neverSynced: "Never synced — press Sync now",
    syncedAt: "Synced",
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
    dashboard: "داشبورد", settings: "تنظیمات", edit: "ویرایش", overview: "نمای کلی",
    lastSync: "آخرین همگام‌سازی", releases: "ریلیزها", visible: "قابل نمایش",
    viewSite: "مشاهده سایت", backToDashboard: "← داشبورد",
    heroTagline: "عنوان اصلی", heroSub: "زیرعنوان", aboutEn: "درباره (انگلیسی)", aboutFa: "درباره (فارسی)",
    descriptionEn: "توضیح (انگلیسی)", descriptionFa: "توضیح (فارسی)",
    liveUrl: "لینک زنده", noteEn: "یادداشت (انگلیسی)", noteFa: "یادداشت (فارسی)",
    sortOrder: "ترتیب", hidden: "مخفی", featured: "شاخص",
    neverSynced: "هنوز همگام نشده — Sync now را بزن",
    syncedAt: "همگام شده",
  },
};

// Same e-paper palette as v1 — black / white / --accent blue — with motion.
const CSS = `:root{--bg:#EEE9DF;--bg2:#ECE6DA;--fg:#111111;--muted:#5a544a;--line:#111111;--card:#FFFDF5;--accent:#111111;--yellow:#FADD7C;--code-bg:#E7E0D2;--shadow:4px 4px 0 #111111}
[data-theme="dark"]{--bg:#111111;--bg2:#161616;--fg:#EEE9DF;--muted:#a8a29a;--line:#EEE9DF;--card:#1b1b1b;--accent:#FADD7C;--yellow:#FADD7C;--code-bg:#222;--shadow:4px 4px 0 #000}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--fg);font-family:-apple-system,"Segoe UI",Inter,Vazirmatn,Tahoma,system-ui,sans-serif;line-height:1.7;margin:0;-webkit-font-smoothing:antialiased;transition:background .3s,color .3s}
html[dir="rtl"] body{font-family:Vazirmatn,Tahoma,-apple-system,"Segoe UI",system-ui,sans-serif}
html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,html[dir="rtl"] .eyebrow,html[dir="rtl"] .tag,html[dir="rtl"] .stat span,html[dir="rtl"] .side-label{letter-spacing:0}
a{color:var(--fg);text-decoration:none}a:hover{text-decoration:underline}
h1,h2,h3{font-family:"Archivo Black","Arial Black",Vazirmatn,Tahoma,-apple-system,"Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:-.01em}
h1{font-size:52px;line-height:1.02;margin:8px 0 14px;animation:fadeUp .5s ease both}
h2{font-size:30px;margin:0}
p.lead{color:var(--muted);font-size:18px;animation:fadeUp .5s .08s ease both}.muted{color:var(--muted);font-size:14px}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
.app{display:grid;grid-template-columns:250px 1fr;min-height:100vh}
.app-sidebar{position:sticky;top:0;height:100vh;overflow-y:auto;background:var(--bg2);border-inline-end:2px solid var(--fg);padding:24px 16px}
.logo{display:flex;align-items:center;gap:10px;font-family:"Archivo Black","Arial Black",sans-serif;font-size:20px;color:var(--fg)}
.logo img{width:28px;height:28px;border:2px solid var(--fg);border-radius:8px}
.side-nav{margin-top:28px}.side-nav a{display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-radius:10px;color:var(--fg);font-size:14px;font-weight:700;margin:3px 0;border:2px solid transparent;transition:background .15s ease,border-color .15s ease}
.side-nav a:hover{background:var(--card);border-color:var(--fg);text-decoration:none}
.side-nav a.active{background:var(--fg);color:var(--bg)}
.side-nav a .count{font-size:12px;opacity:.75}
.side-label{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding:18px 14px 6px}
.app-main{padding:40px 48px 64px;max-width:1180px;width:100%}
.hero{display:grid;grid-template-columns:1.25fr .75fr;gap:32px;align-items:start;animation:fadeUp .5s ease both}
.eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.hero-panel{background:var(--yellow);border:2px solid #111;border-radius:14px;box-shadow:5px 5px 0 #111;padding:26px;color:#111}
[data-theme="dark"] .hero-panel{box-shadow:5px 5px 0 #000}
.hero-panel b{font-family:"Archivo Black","Arial Black",sans-serif;font-size:22px;text-transform:uppercase;display:block;line-height:1.15}
.section-head{display:flex;align-items:center;gap:16px;margin:72px 0 20px}
.section-head::after{content:"";flex:1;height:2px;background:var(--fg)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
.card{background:var(--card);border:2px solid var(--fg);border-radius:12px;padding:22px;margin:0;box-shadow:var(--shadow);transition:transform .2s ease,box-shadow .2s ease;animation:fadeUp .5s ease both}
.card:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--fg)}
.card:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--fg)}
.card h3{margin:0 0 8px;font-size:19px;text-transform:none;letter-spacing:0}.card p{margin:8px 0;color:var(--muted);font-size:15px}
.card-top{display:flex;gap:14px;align-items:flex-start}
.icon-tile{flex:0 0 46px;width:46px;height:46px;border:2px solid #111;border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:"Archivo Black","Arial Black",sans-serif;font-size:15px;color:#111}
.tag{display:inline-block;border:1.5px solid var(--fg);border-radius:999px;padding:3px 11px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--fg);margin:0;margin-inline-end:6px;margin-bottom:6px}
.badge{display:inline-block;background:var(--fg);color:var(--bg);border-radius:999px;padding:3px 11px;font-size:12px;font-weight:700}
.btn{display:inline-block;border:2px solid var(--fg);border-radius:10px;padding:11px 20px;color:var(--fg);font-size:14px;font-weight:800;margin:8px 0 0;margin-inline-end:8px;transition:transform .15s ease,box-shadow .15s ease,background .15s ease;cursor:pointer;background:var(--card);box-shadow:3px 3px 0 var(--fg)}
.btn:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--fg);text-decoration:none}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--fg)}
.btn.primary{background:var(--fg);color:var(--bg)}
.btn.yellow{background:var(--yellow);color:#111}
.search{width:100%;max-width:420px;padding:12px 16px;border:2px solid var(--fg);border-radius:10px;background:var(--card);color:var(--fg);font:inherit;font-weight:600;margin:4px 0 14px;box-shadow:3px 3px 0 var(--fg)}
.stat{background:var(--card);border:2px solid var(--fg);border-radius:12px;padding:18px 20px;box-shadow:var(--shadow);animation:fadeUp .5s ease both}
.stat b{font-family:"Archivo Black","Arial Black",sans-serif;font-size:34px;display:block;line-height:1.1}.stat span{color:var(--muted);font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{border-bottom:1px solid var(--fg);padding:10px 6px;text-align:start}
input,textarea,select{width:100%;padding:10px 12px;border:2px solid var(--fg);border-radius:10px;background:var(--card);color:var(--fg);font:inherit;margin:4px 0 14px}
input:focus,textarea:focus,.search:focus{outline:none;border-color:var(--fg);box-shadow:3px 3px 0 var(--fg),0 0 0 3px rgba(250,221,124,.7)}
label{font-size:14px;font-weight:700}button{cursor:pointer}
:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}
.admin{display:grid;grid-template-columns:230px 1fr;gap:28px;align-items:start;animation:pop .35s ease both}
.sidebar{position:sticky;top:20px;background:var(--card);border:2px solid var(--fg);border-radius:12px;padding:12px;box-shadow:var(--shadow)}
.sidebar a{display:block;padding:11px 14px;border-radius:10px;color:var(--fg);font-size:14px;font-weight:700;margin:2px 0;transition:background .15s ease}
.sidebar a.logo{display:flex;padding:11px 14px}
.sidebar a.logo:hover{background:none}
.sidebar a:hover{background:var(--code-bg);text-decoration:none}
.sidebar a.active{background:var(--fg);color:var(--bg)}
.sidebar .side-title{font-size:11px;font-weight:800;color:var(--muted);padding:8px 14px 4px;text-transform:uppercase;letter-spacing:.12em}
.topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap}.topbar .btn{margin:0}
.app.nav-closed{grid-template-columns:1fr}.app.nav-closed .app-sidebar{display:none}
.admin.nav-closed{grid-template-columns:1fr}.admin.nav-closed .sidebar{display:none}
.table-wrap{overflow-x:auto}
.readme h2{font-size:22px;margin:28px 0 10px}.readme h3{font-size:18px;margin:24px 0 8px}.readme h4{font-size:16px;margin:20px 0 8px}
.readme pre{background:var(--code-bg);border:2px solid var(--fg);border-radius:10px;padding:14px;overflow-x:auto;font-size:13px;direction:ltr;text-align:left}
.readme code{background:var(--code-bg);border-radius:4px;padding:1px 5px;font-size:13px;unicode-bidi:plaintext}.readme pre code{background:none;padding:0}
.readme img{max-width:100%}
.readme ul,.readme ol{padding-inline-start:22px}
.readme blockquote{border-inline-start:3px solid var(--accent);margin:12px 0;padding:4px 14px;color:var(--muted)}.readme blockquote.callout{background:var(--code-bg);color:var(--fg);padding:12px 14px;border-radius:0 10px 10px 0}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
@media (max-width:860px){.app{grid-template-columns:1fr}.app-sidebar{position:static;height:auto;border-inline-end:none;border-bottom:2px solid var(--fg);padding:16px}.side-nav{display:flex;gap:6px;overflow-x:auto;margin-top:12px}.side-nav a{white-space:nowrap}.app-main{padding:24px 18px 48px}.hero{grid-template-columns:1fr}h1{font-size:34px}h2{font-size:24px}.admin{grid-template-columns:1fr}.sidebar{position:static}.grid{grid-template-columns:1fr}table{font-size:12px}.section-head{margin:48px 0 16px}.hero-panel{padding:20px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function langOf(path: string): Lang { return path === "/fa" || path.startsWith("/fa/") ? "fa" : "en"; }
function prefix(lang: Lang): string { return lang === "fa" ? "/fa" : ""; }
function otherLang(lang: Lang): Lang { return lang === "fa" ? "en" : "fa"; }
function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// The original favicon (black rounded square, "ff"), recovered from the
// repo history (public/favicon.svg, commit 7447165) — Erfan asked for it back.
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#0a0a0a"/>
  <text x="16" y="22" font-family="monospace" font-size="18" font-weight="700"
        fill="#fafafa" text-anchor="middle" letter-spacing="-1">ff</text>
</svg>`;

// Every social link from Erfan's GitHub profile README (verified 2026-12-04).
const SOCIALS: { name: string; url: string }[] = [
  { name: "GitHub", url: "https://github.com/erffanhub-00" },
  { name: "Gist", url: "https://gist.github.com/erffanhub-00" },
  { name: "Telegram", url: "https://t.me/erffan_hub" },
  { name: "X", url: "https://x.com/Erffanhub_00" },
  { name: "Website", url: "https://website-erffan.erffanhub.workers.dev" },
];

// Social links are editable in admin Settings; the saved URLs win, the
// constants above are only the fallback when nothing is saved yet.
function getSocials(settings: Record<string, string>): { name: string; url: string }[] {
  const keys = ["github", "gist", "telegram", "x", "website"];
  return SOCIALS.map((s, i) => {
    const saved = (settings[`social_${keys[i]}_en`] || "").trim();
    return saved ? { name: s.name, url: saved } : s;
  });
}

function layout(lang: Lang, title: string, body: string, counts?: { projects?: number; gists?: number }, active = "", socials: { name: string; url: string }[] = SOCIALS, currentPath = "/"): string {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const p = prefix(lang);
  const t = T[lang];
  const home = p || "/";
  // Language switch keeps the exact page: same path, other language prefix.
  const langHref = lang === "fa"
    ? (currentPath === "/fa" ? "/" : currentPath.replace(/^\/fa/, "") || "/")
    : (currentPath === "/" ? "/fa" : "/fa" + currentPath);
  const navItem = (key: string, href: string, label: string, count?: number) =>
    `<a class="${active === key ? "active" : ""}" href="${href}">${label}${count !== undefined ? ` <span class="count">${count}</span>` : ""}</a>`;
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${esc(title)} — Erfan Hub</title><style>${CSS}</style>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch(e){}</script>
</head><body><div class="app"><aside class="app-sidebar">
<a class="logo" href="${home}"><img src="/favicon.svg" alt="Erfan Hub" width="28" height="28">ERFAN HUB</a>
<nav class="side-nav">
${navItem("home", home, "⌂ " + (lang === "fa" ? "خانه" : "Home"))}
${navItem("projects", `${p}/projects`, t.projects, counts?.projects)}
${navItem("gists", `${p}/gists`, t.gists, counts?.gists)}
${navItem("skills", `${p}/skills`, t.skills)}
${navItem("about", `${p}/about`, t.about)}
${navItem("contact", `${p}/contact`, t.contact)}
</nav>
</aside><main class="app-main">
<div class="topbar"><button class="btn" type="button" onclick="const a=document.querySelector('.app');a.classList.toggle('nav-closed');try{localStorage.setItem('nav',a.classList.contains('nav-closed')?'closed':'open')}catch(e){}">☰ ${lang === "fa" ? "منو" : "Menu"}</button><span style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="${langHref}">${lang === "fa" ? "EN" : "فارسی"}</a><a class="btn" href="#" onclick="const d=document.documentElement;const n=d.dataset.theme==='dark'?'':'dark';d.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){};return false">◐ ${lang === "fa" ? "تم تیره" : "Dark mode"}</a></span></div>
${body}<footer style="margin-top:72px;border-top:2px solid var(--fg);padding-top:16px" class="muted">${socials.map((s) => `<a href="${s.url}">${s.name}</a>`).join(" · ")}<br><a href="/admin">⚙ ${lang === "fa" ? "ورود ادمین" : "Admin login"}</a></footer>
</main></div><script>try{if(localStorage.getItem('nav')==='closed')document.querySelector('.app').classList.add('nav-closed')}catch(e){}</script></body></html>`;
}

// ---------- data: seed + D1 overrides + GitHub snapshot ----------
interface GHRepo {
  name: string; description: string | null; language: string | null;
  stargazers_count: number; updated_at: string; homepage: string | null;
  html_url: string; fork?: boolean; archived?: boolean;
  latest_release?: { tag: string; published: string; assets: { name: string; sizeMB: number }[] } | null;
  readme_en?: string | null;
  readme_fa?: string | null;
}
interface GHGist {
  id: string; description: string | null; files: Record<string, { raw_url?: string; filename?: string }>;
  updated_at: string; html_url: string;
  // File contents fetched by the sync, so gist pages render in-site.
  contents?: Record<string, string>;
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

async function loadSyncState(env: Env): Promise<{ repos: GHRepo[]; gists: GHGist[]; syncedAt: number } | null> {
  if (!env.DB) return null;
  try {
    const row = await env.DB.prepare("SELECT repos_json, gists_json, synced_at FROM sync_state WHERE id=1").first() as
      { repos_json: string; gists_json: string; synced_at: number } | null;
    if (!row || !row.repos_json) return null;
    return { repos: JSON.parse(row.repos_json) as GHRepo[], gists: JSON.parse(row.gists_json || "[]") as GHGist[], syncedAt: row.synced_at };
  } catch { return null; }
}

async function loadSettings(env: Env): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!env.DB) return out;
  try {
    const rows = await env.DB.prepare("SELECT key, value_en, value_fa FROM settings").all();
    for (const r of (rows.results as { key: string; value_en: string; value_fa: string }[])) {
      out[`${r.key}_en`] = r.value_en; out[`${r.key}_fa`] = r.value_fa;
    }
  } catch { /* ignore */ }
  return out;
}

async function getProjects(env: Env): Promise<Project[]> {
  const ov = await loadOverrides(env);
  const sync = await loadSyncState(env);
  let list: Project[] = [...PROJECTS];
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
        seed.readmeEn = r.readme_en ?? null;
        seed.readmeFa = r.readme_fa ?? null;
      } else {
        const desc = r.description ?? "";
        list.push({
          slug, name: r.name, language: r.language, stars: r.stargazers_count,
          updated: r.updated_at.slice(0, 10), repoUrl: r.html_url,
          liveUrl: r.homepage || null, description: desc,
          descriptionEn: desc || "No description yet.", descriptionFa: desc || "بدون توضیح.",
          readmeEn: r.readme_en ?? null, readmeFa: r.readme_fa ?? null,
          release, noteEn: null, noteFa: null, featured: false,
          hidden: slug === "erffanhub-00" || slug === "website-erffan",
          sortOrder: 100 + list.length,
        });
      }
    }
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
      .map((g) => ({ id: g.id, description: g.description ?? "", files: Object.keys(g.files || {}), updated: g.updated_at.slice(0, 10), url: g.html_url, contents: g.contents ?? {}, rawUrls: Object.fromEntries(Object.entries(g.files || {}).map(([k, v]) => [k, v.raw_url ?? ""])) }))
      .filter((g) => !hidden.has(g.id));
  }
  return GISTS.filter((g) => !hidden.has(g.id));
}

// ---------- public pages ----------
// Pastel icon tiles (Jellykit style): one soft colour per item, nothing competes.
const PASTELS = ["#B8C6FF", "#FADD7C", "#B8E6B8", "#FFC9B8", "#E3C6FF", "#B8E8E8", "#FFD6E8", "#FFE3B8"];
function tileColor(key: string): string {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 997;
  return PASTELS[h % PASTELS.length];
}

// ---------- Markdown (safe subset): renders a project's README as HTML ----------
// HTML is escaped first, then only tags this function generates are emitted.
// Links keep only http/https/mailto/# targets.
// GitHub-style heading slug: lowercase, strip everything that is not a
// letter, number, space or hyphen (emoji, punctuation, ZWNJ all go), spaces
// become hyphens. Matches GitHub's own anchors so TOC links work.
function headingSlug(text: string): string {
  return text.replace(/[*`_~]/g, "").trim().toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");
}

// Direction from content: Persian-script characters vs Latin letters. Used
// for files with no -fa / -en marker in their name.
function detectDir(text: string): "rtl" | "ltr" {
  const fa = (text.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  return fa > en ? "rtl" : "ltr";
}

function renderMarkdown(md: string, base?: { imgBase?: string; linkBase?: string }): string {
  const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Relative URLs resolve against the file's own repo/gist: images against
  // the raw base, links against the blob base. Without a base they stay
  // dropped, as before.
  const resolve = (url: string, b?: string): string | null => {
    if (/^(https?:\/\/|mailto:|#|data:)/.test(url)) return url;
    if (!b) return null;
    try { return new URL(url.replace(/^\//, ""), b).href; } catch { return null; }
  };
  const inline = (s: string): string => {
    let out = escHtml(s);
    // One pass for both ``double`` and `single` code spans, so the inner
    // backticks of a double span are not re-processed as a single span.
    out = out.replace(/``((?:[^`]|`[^`])*)``|`([^`]+)`/g, (_m, d: string, s: string) => `<code>${(d ?? s).trim()}</code>`);
    out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, alt: string, src: string) => {
      const r = resolve(src, base?.imgBase);
      return r && /^https?:\/\//.test(r) ? `<img src="${r}" alt="${alt}" loading="lazy">` : alt;
    });
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, href: string) => {
      const r = resolve(href, base?.linkBase);
      return r && /^(https?:\/\/|mailto:|#)/.test(r) ? `<a href="${r}">${text}</a>` : text;
    });
    // Bare URLs become links — but never inside <code> or <a> or <img>.
    out = out.split(/(<code>.*?<\/code>|<a\b[^>]*>.*?<\/a>|<img\b[^>]*>)/g).map((part) => {
      if (part.startsWith("<")) return part;
      return part.replace(/https?:\/\/[^\s<>"')\]]+/g, (m) => {
        const trail = m.match(/[.,;:!?)\]]+$/);
        const url = trail ? m.slice(0, -trail[0].length) : m;
        return url ? `<a href="${url}">${url}</a>${trail ? trail[0] : ""}` : m;
      });
    }).join("");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    return out;
  };
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const blocks: string[] = [];
  const seenSlugs = new Map<string, number>();
  // Split a table row on unescaped pipes, respecting code spans; \| becomes |.
  const splitCells = (row: string): string[] => {
    const cells: string[] = [];
    let cur = "";
    let inCode = false;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j];
      if (ch === "`") { inCode = !inCode; cur += ch; continue; }
      if (ch === "|") {
        if (j > 0 && row[j - 1] === "\\") { cur = cur.slice(0, -1) + "|"; continue; }
        if (!inCode) { cells.push(cur); cur = ""; continue; }
      }
      cur += ch;
    }
    cells.push(cur);
    if (cells.length > 0 && cells[0].trim() === "") cells.shift();
    if (cells.length > 0 && cells[cells.length - 1].trim() === "") cells.pop();
    return cells;
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*$/.test(line)) { i++; continue; }
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) { buf.push(lines[i]); i++; }
      i++;
      blocks.push(`<pre><code>${escHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const level = h[1].length + 1;
      let id = headingSlug(h[2]);
      const n = seenSlugs.get(id) ?? 0;
      seenSlugs.set(id, n + 1);
      if (n > 0) id = `${id}-${n}`;
      blocks.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
      i++; continue;
    }
    if (/^---+$/.test(line.trim())) { blocks.push("<hr>"); i++; continue; }
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, "")); i++; }
      // GitHub callouts: > [!WARNING] / [!TIP] / [!NOTE] / ...
      const call = (buf[0] || "").match(/^\[!(WARNING|TIP|NOTE|IMPORTANT|CAUTION)\]\s*/i);
      if (call) {
        const kind = call[1].toLowerCase();
        const label = { warning: "Warning", tip: "Tip", note: "Note", important: "Important", caution: "Caution" }[kind] || "Note";
        buf[0] = (buf[0] || "").slice(call[0].length);
        blocks.push(`<blockquote class="callout callout-${kind}"><strong>${label}</strong> ${inline(buf.join(" "))}</blockquote>`);
      } else {
        blocks.push(`<blockquote>${inline(buf.join(" "))}</blockquote>`);
      }
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (r: string) => splitCells(r).map((c) => `<td>${inline(c.trim())}</td>`).join("");
      const head = splitCells(line).map((c) => `<th>${inline(c.trim())}</th>`).join("");
      const rows: string[] = [];
      i += 2;
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(`<tr>${cells(lines[i])}</tr>`); i++; }
      blocks.push(`<div class="table-wrap"><table><tr>${head}</tr>${rows.join("")}</table></div>`);
      continue;
    }
    const list = line.match(/^(\s*)[-*]\s+(.*)$/) || line.match(/^(\s*)\d+[.)]\s+(.*)$/);
    if (list) {
      const ordered = /^\s*\d/.test(line);
      const items: string[] = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)[-*]\s+(.*)$/) || lines[i].match(/^(\s*)\d+[.)]\s+(.*)$/);
        if (!m) break;
        items.push(`<li>${inline(m[2])}</li>`);
        i++;
      }
      blocks.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
      continue;
    }
    const para: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,3}\s|```|\s*[-*]\s|\s*\d+[.)]\s|>\s?|\s*\|)/.test(lines[i])) { para.push(lines[i]); i++; }
    blocks.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return blocks.join("\n");
}

function readmeSnippet(md: string | null | undefined, maxLen = 160): string {
  if (!md) return "";
  const lines = md.split("\n");
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#") || t.startsWith("!") || t.startsWith("|") || t.startsWith("```") || /^[-*]\s/.test(t)) continue;
    const plain = t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`_]/g, "").trim();
    if (plain.length > 10) return plain.length > maxLen ? plain.slice(0, maxLen - 1) + "…" : plain;
  }
  return "";
}

function projectCard(lang: Lang, p: Project, i: number): string {
  const t = T[lang];
  const readme = lang === "fa" ? p.readmeFa : p.readmeEn;
  const otherReadme = lang === "fa" ? p.readmeEn : p.readmeFa;
  const desc = readmeSnippet(readme) || readmeSnippet(otherReadme) || (lang === "fa" ? p.descriptionFa : p.descriptionEn);
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  const tile = (p.language || p.name).slice(0, 2).toUpperCase();
  return `<article class="card" data-name="${esc(p.name.toLowerCase() + " " + (p.language || "").toLowerCase())}" style="animation-delay:${Math.min(i * 60, 480)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(p.slug)}">${esc(tile)}</span><div><h3><a href="${prefix(lang)}/project/${p.slug}" style="color:inherit">${esc(p.name)}</a></h3></div></div>
<p>${esc(desc)}</p><p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}<span class="tag">★ ${p.stars}</span>${p.release ? `<span class="tag">${esc(p.release.tag)}</span>` : ""}${note ? `<span class="badge">${esc(note)}</span>` : ""}</p>
<p><a class="btn" href="${prefix(lang)}/project/${p.slug}">${t.view} →</a></p></article>`;
}

function gistCard(lang: Lang, g: Gist, i: number): string {
  const t = T[lang];
  const tile = (g.description || "G").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "G";
  return `<article class="card" data-name="${esc(g.description.toLowerCase())}" style="animation-delay:${Math.min(i * 60, 480)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(g.id)}">${esc(tile)}</span><div><h3><a href="${prefix(lang)}/gist/${g.id}" style="color:inherit">${esc(g.description)}</a></h3></div></div>
<p>${g.files.map((f) => `<span class="tag">${esc(f)}</span>`).join("")}<span class="tag">${t.updated}: ${g.updated}</span></p>
<p><a class="btn" href="${prefix(lang)}/gist/${g.id}">${t.openGist} →</a> <a href="${esc(g.url)}" class="muted">Gist ↗</a></p></article>`;
}

function homeHtml(lang: Lang, projects: Project[], gists: Gist[], settings: Record<string, string>): string {
  const t = T[lang];
  const visible = projects.filter((p) => !p.hidden);
  const tagline = settings[`hero_tagline_${lang}`] || t.tagline;
  const sub = settings[`hero_sub_${lang}`] || t.sub;
  // Home is the hero only — every menu item is its own page, nothing stacks below.
  return `<section class="hero"><div><p class="eyebrow">Erfan Hub · ${lang === "fa" ? "پورتفولیو" : "Portfolio"}</p>
<h1>${esc(tagline)}</h1><p class="lead">${esc(sub)}</p>
<p>${esc(settings[`about_${lang}`] || t.aboutText)}</p></div>
<div class="hero-panel"><span class="eyebrow">Erfan Hub · ${lang === "fa" ? "آمار" : "At a glance"}</span><b>${visible.length} ${t.projects} · ${gists.length} ${t.gists}</b>
<p style="color:#111;margin:10px 0">${lang === "fa" ? "همه پروژه‌ها متن‌باز‌اند؛ کد و دانلود مستقیم، بدون ثبت‌نام." : "Everything is open source — code and direct downloads, no sign-up."}</p></div></section>`;
}

function projectsHtml(lang: Lang, projects: Project[]): string {
  const t = T[lang];
  const visible = projects.filter((p) => !p.hidden);
  const searchLabel = lang === "fa" ? "جستجو در پروژه‌ها…" : "Search projects…";
  return `<div class="section-head" style="margin-top:0"><h2>${t.projects}</h2></div>
<input class="search" id="filter" type="search" placeholder="${esc(searchLabel)}" oninput="const q=this.value.toLowerCase();document.querySelectorAll('.card[data-name]').forEach(c=>{c.style.display=c.dataset.name.includes(q)?'':'none'})">
<div class="grid">${visible.map((p, i) => projectCard(lang, p, i)).join("")}</div>`;
}

function skillsHtml(lang: Lang, settings: Record<string, string>): string {
  const t = T[lang];
  const saved = (settings[`skills_${lang}`] || "").split(",").map((s) => s.trim()).filter(Boolean);
  const skills = saved.length > 0 ? saved : (lang === "fa" ? SKILLS_FA : SKILLS_EN);
  return `<div class="section-head" style="margin-top:0"><h2>${t.skills}</h2></div><p>${skills.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>`;
}

function aboutHtml(lang: Lang, settings: Record<string, string>): string {
  const t = T[lang];
  const about = settings[`about_${lang}`] || t.aboutText;
  return `<div class="section-head" style="margin-top:0"><h2>${t.about}</h2></div><p>${esc(about)}</p>`;
}

function contactHtml(lang: Lang, socials: { name: string; url: string }[] = SOCIALS): string {
  const t = T[lang];
  return `<div class="section-head" style="margin-top:0"><h2>${t.contact}</h2></div>
<div class="grid">${socials.map((s, i) => `<article class="card" style="animation-delay:${Math.min(i * 60, 300)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(s.name)}">${esc(s.name.slice(0, 2).toUpperCase())}</span><div><h3>${esc(s.name)}</h3></div></div>
<p><a class="btn" href="${esc(s.url)}">${esc(s.url.replace("https://", ""))} ↗</a></p></article>`).join("")}</div>`;
}

function projectHtml(lang: Lang, p: Project): string {
  const t = T[lang];
  // The README is the description: show it in the page language when it
  // exists, otherwise the other language (marked), otherwise the seed text.
  const readme = lang === "fa" ? p.readmeFa : p.readmeEn;
  const otherReadme = lang === "fa" ? p.readmeEn : p.readmeFa;
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  // The README's direction follows the README shown, not the page: a
  // Persian README on the English page (fallback) is still RTL.
  const showingFa = readme ? lang === "fa" : (otherReadme ? lang !== "fa" : lang === "fa");
  // Relative images/links in the README resolve against this repo.
  const base = {
    imgBase: `https://raw.githubusercontent.com/erffanhub-00/${p.name}/main/`,
    linkBase: `https://github.com/erffanhub-00/${p.name}/blob/main/`,
  };
  const readmeHtml = readme
    ? renderMarkdown(readme, base)
    : otherReadme
      ? `<p class="muted">${lang === "fa" ? "نسخه فارسی هنوز آماده نیست — متن انگلیسی نمایش داده می‌شود." : "Persian version not ready yet — showing the English text."}</p>` + renderMarkdown(otherReadme, base)
      : `<p>${esc(lang === "fa" ? p.descriptionFa : p.descriptionEn)}</p><p class="muted">${lang === "fa" ? "README هنوز همگام نشده است." : "README not synced yet."}</p>`;
  const rel = p.release;
  const releaseHtml = rel
    ? `<div class="card" style="animation-delay:120ms"><h2 style="margin-top:0">${t.latest} — ${esc(rel.tag)}</h2><p class="muted">${t.updated}: ${rel.published}</p>
<div class="table-wrap"><table><tr><th>File</th><th>Size</th><th></th></tr>${rel.assets.map((a) => {
        const url = directDownload(p.name, rel.tag, a.name);
        return `<tr><td>${esc(a.name)}</td><td>${a.sizeMB} MB</td><td><a class="btn" style="margin:0;padding:6px 14px" href="${esc(url)}">${t.download} ↓</a></td></tr>`;
      }).join("")}</table></div></div>`
    : ``;
  return `<p><a href="${prefix(lang)}/projects">${t.back}</a></p><h1>${esc(p.name)}</h1>
<p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}<span class="tag">★ ${p.stars} ${t.stars}</span>${p.release ? `<span class="tag">${t.updated}: ${p.updated}</span>` : ""}${note ? `<span class="badge">${esc(note)}</span>` : ""}</p>
<p><a class="btn primary" href="${esc(p.repoUrl)}">${t.source} ↗</a>${p.liveUrl ? ` <a class="btn" href="${esc(p.liveUrl)}">${t.live} ↗</a>` : ""}</p>
<div class="readme" dir="${showingFa ? "rtl" : "ltr"}">${readmeHtml}</div>
${releaseHtml}`;
}

function gistsHtml(lang: Lang, gists: Gist[]): string {
  const t = T[lang];
  const searchLabel = lang === "fa" ? "جستجو در گیست‌ها…" : "Search gists…";
  return `<div class="section-head" style="margin-top:0"><h2>${t.gists}</h2></div><p class="lead">${gists.length} gists — Git, Linux, PowerShell, Docker and more.</p>
<input class="search" id="filter" type="search" placeholder="${esc(searchLabel)}" oninput="const q=this.value.toLowerCase();document.querySelectorAll('.card[data-name]').forEach(c=>{c.style.display=c.dataset.name.includes(q)?'':'none'})">
<div class="grid">${gists.map((g, i) => gistCard(lang, g, i)).join("")}</div>`;
}

// Gist reader: the gist is read on this site, in the page language when the
// gist has an -en / -fa file for it. The original gist link stays on the page.
function gistDetailHtml(lang: Lang, g: Gist, selectedFile: string | null): string {
  const t = T[lang];
  const fa = lang === "fa";
  const contents = g.contents ?? {};
  const pick = (suffix: string) => g.files.find((f) => f.toLowerCase().includes(suffix));
  const langFile = fa ? (pick("-fa") || pick("_fa")) : (pick("-en") || pick("_en"));
  const otherFile = fa ? (pick("-en") || pick("_en")) : (pick("-fa") || pick("_fa"));
  const file = (selectedFile && g.files.includes(selectedFile)) ? selectedFile : (langFile || g.files[0] || "");
  const content = contents[file];
  // The gist text direction follows the FILE's language (-fa / -en); for
  // files with no marker, detect it from the content itself, so an
  // unmarked Persian file is RTL even on the English page and vice versa.
  const low = file.toLowerCase();
  const contentDir = (low.includes("-fa") || low.includes("_fa")) ? "rtl"
    : (low.includes("-en") || low.includes("_en")) ? "ltr"
    : content ? detectDir(content) : (fa ? "rtl" : "ltr");
  // Relative images/links inside the gist resolve against its raw dir.
  const raw = g.rawUrls?.[file] || "";
  const base = raw ? { imgBase: raw.slice(0, raw.lastIndexOf("/") + 1), linkBase: raw.slice(0, raw.lastIndexOf("/") + 1) } : undefined;
  return `<p><a href="${prefix(lang)}/gists">${t.back}</a></p><h1>${esc(g.description)}</h1>
<p>${g.files.map((f) => `<a class="tag" href="${prefix(lang)}/gist/${g.id}?file=${encodeURIComponent(f)}" style="${f === file ? "background:var(--fg);color:var(--bg)" : ""}">${esc(f)}</a>`).join("")}<span class="tag">${t.updated}: ${g.updated}</span></p>
${otherFile && otherFile !== file ? `<p><a class="btn" href="${prefix(otherLang(lang))}/gist/${g.id}">${fa ? "Read in English" : "خواندن به فارسی"} →</a></p>` : ""}
${content ? `<div class="readme" dir="${contentDir}">${renderMarkdown(content, base)}</div>` : `<p class="muted">${fa ? "متن این گیست هنوز همگام نشده — از لینک اصلی بخوان." : "This gist's text has not synced yet — read it at the original link."}</p>`}
<p><a class="btn" href="${esc(g.url)}">${fa ? "گیست اصلی در گیت‌هاب" : "Original gist on GitHub"} ↗</a></p>`;
}

// ---------- auth ----------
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

// ---------- admin ----------
// Admin has its own layout: no public sidebar, no public topbar, one Menu
// button only. (Rendering admin inside the public layout put two Menu buttons
// on the page and left the site nav open behind the admin — that was the mess.)
function adminLayout(lang: Lang, title: string, body: string, active = "", showNav = true): string {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const head = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${esc(title)} — Erfan Hub</title><style>${CSS}</style>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch(e){}</script>`;
  if (!showNav) {
    return `<!doctype html><html lang="${lang}" dir="${dir}"><head>${head}</head><body><main style="max-width:520px;margin:0 auto;padding:24px 18px">${body}</main></body></html>`;
  }
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head>${head}</head><body>${adminShell(lang, active, body)}</body></html>`;
}

function adminShell(lang: Lang, active: string, body: string): string {
  const t = T[lang];
  const item = (key: string, href: string, label: string) =>
    `<a class="${active === key ? "active" : ""}" href="${href}">${label}</a>`;
  return `<div class="admin"><aside class="sidebar">
<a class="logo" href="/"><img src="/favicon.svg" alt="Erfan Hub" width="28" height="28">ERFAN HUB</a>
<div class="side-title">${t.adminTitle}</div>
${item("projects", "/admin/projects", "▤ " + t.projects)}
${item("gists", "/admin/gists", "✎ " + t.gists)}
${item("settings", "/admin/settings", "⚙ " + t.settings)}
<div class="side-title">—</div>
<a href="/">↗ ${t.viewSite}</a>
<a href="/admin/export">⇩ ${t.export}</a>
<form method="post" action="/admin/sync" style="margin-top:8px"><button class="btn" type="submit" style="width:100%">↻ ${lang === "fa" ? "همگام‌سازی" : "Sync now"}</button></form>
</aside><main><div class="topbar"><button class="btn" type="button" onclick="const a=document.querySelector('.admin');a.classList.toggle('nav-closed');try{localStorage.setItem('admin-nav',a.classList.contains('nav-closed')?'closed':'open')}catch(e){}">☰ ${lang === "fa" ? "منو" : "Menu"}</button></div>${body}</main></div><script>try{if(localStorage.getItem('admin-nav')==='closed')document.querySelector('.admin').classList.add('nav-closed')}catch(e){}</script>`;
}

function adminLoginHtml(lang: Lang, disabled: boolean, error = ""): string {
  const t = T[lang];
  return `<div class="card" style="max-width:420px;margin:40px auto"><h1 style="font-size:26px;margin-top:0">${t.adminTitle}</h1>${error ? `<p style="color:#c00">${esc(error)}</p>` : ""}
${disabled ? `<p>This site has no admin password set yet. Set it with <code>wrangler secret put ADMIN_PASSWORD</code>, then log in here.</p>`
: `<form method="post" action="/admin/login"><label>${t.password}<input type="password" name="password" required></label><button class="btn primary" type="submit">${t.login}</button></form>`}</div>`;
}

// One management table: the Projects page, the admin's home.
// Status columns come from GitHub (read-only); the rest is yours to edit
// right here — note and live link inline, one Save per row.
function projectManageTable(lang: Lang, projects: Project[]): string {
  const t = T[lang];
  const fa = lang === "fa";
  const toggle = (slug: string, field: "hidden" | "featured", on: boolean, label: string) =>
    `<form method="post" action="/admin/projects/${slug}/toggle" style="display:inline"><input type="hidden" name="field" value="${field}"><button class="btn" style="margin:0;padding:6px 12px" type="submit">${on ? "✓" : "✗"} ${label}</button></form>`;
  const rows = projects.map((p) => {
    const note = fa ? (p.noteFa ?? "") : (p.noteEn ?? "");
    const noteField = fa ? "note_fa" : "note_en";
    return `<tr>
<td><a href="/project/${p.slug}">${esc(p.name)}</a>${p.language ? ` <span class="muted">(${esc(p.language)})</span>` : ""}<br><span class="muted">EN ${p.readmeEn ? "✓" : "✗"} · FA ${p.readmeFa ? "✓" : "✗"} · ★ ${p.stars} · ${p.release ? esc(p.release.tag) : "—"} · #${p.sortOrder}</span></td>
<td><form method="post" action="/admin/projects/${p.slug}/quick-save" style="display:flex;gap:6px;flex-wrap:wrap"><input name="${noteField}" value="${esc(note)}" placeholder="${fa ? "یادداشت…" : "Note…"}" style="min-width:140px;flex:1"><input name="live_url" value="${esc(p.liveUrl ?? "")}" placeholder="https://…" style="min-width:160px;flex:1"><button class="btn" style="margin:0;padding:6px 12px" type="submit">${t.save}</button></form></td>
<td>${toggle(p.slug, "hidden", !p.hidden, fa ? "نمایش" : "Visible")}</td>
<td>${toggle(p.slug, "featured", p.featured, fa ? "برجسته" : "Featured")}</td>
<td><a class="btn" style="margin:0;padding:6px 12px" href="/admin/projects/${p.slug}">${t.edit} →</a></td>
</tr>`;
  }).join("");
  return `<div class="table-wrap"><table>
<tr><th>${fa ? "پروژه" : "Project"}</th><th>${fa ? "یادداشت و لینک زنده" : "Note and live link"}</th><th>${fa ? "نمایش" : "Visible"}</th><th>${fa ? "برجسته" : "Featured"}</th><th></th></tr>
${rows}
</table></div>`;
}

async function adminProjectsHtml(env: Env, lang: Lang, notice = ""): Promise<string> {
  const t = T[lang];
  const fa = lang === "fa";
  const projects = await getProjects(env);
  const gists = await getGists(env);
  const sync = await loadSyncState(env);
  const totalGists = sync && sync.gists.length > 0 ? sync.gists.length : GISTS.length;
  const lastSync = sync && sync.syncedAt
    ? new Date(sync.syncedAt).toLocaleString(fa ? "fa-IR" : "en-GB")
    : t.neverSynced;
  return `<h1 style="margin-top:0">${t.projects}</h1>
${notice ? `<div class="card"><b>${esc(notice)}</b></div>` : ""}
<div class="card"><div class="row" style="justify-content:space-between"><div><b>${fa ? "همگام‌سازی" : "Sync"}</b> — ${t.lastSync}: ${esc(lastSync)} · ${projects.length} ${t.projects} · ${totalGists} ${t.gists}</div>
<form method="post" action="/admin/sync"><button class="btn primary" type="submit">${t.sync}</button></form></div>
<p class="muted">${fa
    ? "خودکار از گیت‌هاب: ریپوها، ریدمی‌ها، ستاره، زبان، ریلیز. دست تو: نمایش / مخفی، ترتیب، برجسته، لینک زنده و یادداشت — و متن‌های خود سایت (هیرو، درباره، مهارت‌ها، تماس)."
    : "Automatic from GitHub: repos, READMEs, stars, language, releases. Yours: show / hide, order, featured, live link and note — and the site's own text (hero, about, skills, contact)."}</p>
${env.GITHUB_TOKEN ? "" : `<p class="muted">${fa ? "برای همگام‌سازی مطمئن ساعتی، GITHUB_TOKEN را در Cloudflare ست کن؛ بدون آن گیت‌هاب فقط ۶۰ درخواست در ساعت می‌دهد." : "For reliable hourly sync, set a GITHUB_TOKEN secret in Cloudflare — without it GitHub allows only 60 requests per hour."}</p>`}</div>
<p class="muted">${projects.length} projects — ${projects.filter((p) => !p.hidden).length} visible</p>
${projectManageTable(lang, projects)}
<p class="muted">${fa ? "وضعیت ریدمی و ریلیز فقط برای دیدن است — از گیت‌هاب می‌آید. برای تغییرشان ریدمی یا ریلیز را در خود ریپو عوض کن و Sync now بزن." : "README and release status is for viewing only — it comes from GitHub. To change it, edit the README or release in the repo itself, then press Sync now."}</p>`;
}

async function adminProjectEditHtml(env: Env, lang: Lang, slug: string): Promise<string | null> {
  const t = T[lang];
  const projects = await getProjects(env);
  const p = projects.find((x) => x.slug === slug);
  if (!p) return null;
  return `<p><a href="/admin/projects">${t.backToDashboard}</a></p><h1 style="margin-top:0">${esc(p.name)}</h1>
<div class="card"><p><b>${lang === "fa" ? "وضعیت ریدمی (از گیت‌هاب)" : "README status (from GitHub)"}</b></p>
<p>EN: ${p.readmeEn ? `✓ ${p.readmeEn.length.toLocaleString()} chars` : "✗ missing"} · FA: ${p.readmeFa ? `✓ ${p.readmeFa.length.toLocaleString()} chars` : "✗ missing"}</p>
<p class="muted">${lang === "fa" ? "متن پروژه از ریدمی می‌آید؛ برای تغییرش، ریدمی را در خود ریپو ویرایش کن و بعد اینجا Sync now بزن. ادمین فقط این‌ها را مدیریت می‌کند: نمایش، ترتیب، برجسته، لینک زنده و یادداشت." : "The project text comes from its README; edit the README in the repo, then press Sync now here. Admin only manages visibility, order, featured, live URL and note."}</p>
<form method="post" action="/admin/projects/${p.slug}/save">
<label>${t.liveUrl}<input name="live_url" value="${esc(p.liveUrl ?? "")}"></label>
<label>${t.noteEn}<input name="note_en" value="${esc(p.noteEn ?? "")}"></label>
<label>${t.noteFa}<input name="note_fa" value="${esc(p.noteFa ?? "")}"></label>
<label>${t.sortOrder}<input type="number" name="sort_order" value="${p.sortOrder}"></label>
<label><input type="checkbox" name="hidden" ${p.hidden ? "checked" : ""} style="width:auto"> ${t.hidden}</label>
<label><input type="checkbox" name="featured" ${p.featured ? "checked" : ""} style="width:auto"> ${t.featured}</label>
<button class="btn primary" type="submit">${t.save}</button></form>
<form method="post" action="/admin/projects/${p.slug}/reset" onsubmit="return confirm('Reset this project to the GitHub / seed text? Your edits will be lost.')" style="margin-top:12px"><button class="btn" type="submit">${lang === "fa" ? "بازنشانی به حالت پیش‌فرض" : "Reset to default"}</button></form></div>`;
}

async function adminGistsHtml(env: Env, lang: Lang): Promise<string> {
  const t = T[lang];
  let hidden = new Set<string>();
  if (env.DB) {
    try {
      const rows = await env.DB.prepare("SELECT id FROM gist_overrides WHERE hidden=1").all();
      hidden = new Set((rows.results as { id: string }[]).map((r) => r.id));
    } catch { /* ignore */ }
  }
  const sync = await loadSyncState(env);
  const all: Gist[] = sync && sync.gists.length > 0
    ? sync.gists.map((g) => ({ id: g.id, description: g.description ?? "", files: Object.keys(g.files || {}), updated: g.updated_at.slice(0, 10), url: g.html_url }))
    : [...GISTS];
  return `<h1 style="margin-top:0">${t.gists}</h1><p class="muted">${all.length} gists — tick Hidden to hide one from the site, then save.</p>
<div class="card"><form method="post" action="/admin/gists/save">
${all.map((g) => `<label style="display:block;font-weight:400"><input type="checkbox" name="hide_${g.id}" ${hidden.has(g.id) ? "checked" : ""} style="width:auto"> ${esc(g.description)} <span class="muted">(${g.files.join(", ")})</span></label>`).join("")}
<button class="btn primary" type="submit">${t.save}</button></form></div>`;
}

async function adminSettingsHtml(env: Env, lang: Lang): Promise<string> {
  const t = T[lang];
  const s = await loadSettings(env);
  const v = (k: string, fallback: string) => esc(s[k] ?? fallback);
  return `<h1 style="margin-top:0">${t.settings}</h1>
<div class="card"><form method="post" action="/admin/settings/save">
<label>${t.heroTagline} (EN)<input name="hero_tagline_en" value="${v("hero_tagline_en", T.en.tagline)}"></label>
<label>${t.heroTagline} (FA)<input name="hero_tagline_fa" value="${v("hero_tagline_fa", T.fa.tagline)}"></label>
<label>${t.heroSub} (EN)<textarea name="hero_sub_en" rows="2">${v("hero_sub_en", T.en.sub)}</textarea></label>
<label>${t.heroSub} (FA)<textarea name="hero_sub_fa" rows="2">${v("hero_sub_fa", T.fa.sub)}</textarea></label>
<label>${t.aboutEn}<textarea name="about_en" rows="3">${v("about_en", T.en.aboutText)}</textarea></label>
<label>${t.aboutFa}<textarea name="about_fa" rows="3">${v("about_fa", T.fa.aboutText)}</textarea></label>
<label>${t.skills} (EN, comma-separated)<textarea name="skills_en" rows="2">${v("skills_en", SKILLS_EN.join(", "))}</textarea></label>
<label>${t.skills} (FA, comma-separated)<textarea name="skills_fa" rows="2">${v("skills_fa", SKILLS_FA.join(", "))}</textarea></label>
<h2 style="margin-top:24px">${lang === "fa" ? "تماس — لینک‌های اجتماعی" : "Contact — social links"}</h2>
<p class="muted">${lang === "fa" ? "این لینک‌ها در فوتر و صفحه تماس نشان داده می‌شوند." : "These links show in the footer and on the contact page."}</p>
<label>GitHub<input name="social_github" value="${v("social_github", "https://github.com/erffanhub-00")}"></label>
<label>Gist<input name="social_gist" value="${v("social_gist", "https://gist.github.com/erffanhub-00")}"></label>
<label>Telegram<input name="social_telegram" value="${v("social_telegram", "https://t.me/erffan_hub")}"></label>
<label>X<input name="social_x" value="${v("social_x", "https://x.com/Erffanhub_00")}"></label>
<label>Website<input name="social_website" value="${v("social_website", "https://website-erffan.erffanhub.workers.dev")}"></label>
<button class="btn primary" type="submit">${t.save}</button></form></div>`;
}

// ---------- GitHub sync ----------
async function syncFromGitHub(env: Env): Promise<{ repos: number; gists: number; syncedAt: number; error?: string }> {
  const user = env.GITHUB_USER || "erffanhub-00";
  const headers: Record<string, string> = { "User-Agent": "website-erffan-portfolio", Accept: "application/vnd.github+json" };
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
  // README is the project's description on the site: README.md is English,
  // README_fa.md is Persian (README-en.md / README-fa.md accepted as legacy
  // names). Fetched raw so the page shows exactly what GitHub shows — and
  // raw.githubusercontent.com costs NO API quota, which is what kept the
  // old API-based fetch failing at the 60/hour unauthenticated limit and
  // left some READMEs missing. API contents is only the last fallback.
  const fetchReadme = async (repo: string, candidates: string[]): Promise<string | null> => {
    for (const file of candidates) {
      for (const branch of ["main", "master"]) {
        try {
          const res = await fetch(`https://raw.githubusercontent.com/${user}/${repo}/${branch}/${file}`, {
            headers: { "User-Agent": "website-erffan-portfolio" },
          });
          if (res.ok) {
            const text = await res.text();
            if (text.trim().length > 0) return text;
          }
        } catch { /* try next */ }
      }
      try {
        const res = await fetch(`https://api.github.com/repos/${user}/${repo}/contents/${file}`, {
          headers: { ...headers, Accept: "application/vnd.github.raw" },
        });
        if (res.ok) {
          const text = await res.text();
          if (text.trim().length > 0) return text;
        }
      } catch { /* try next candidate */ }
    }
    return null;
  };
  await Promise.all(repos.map(async (r) => {
    const [en, fa] = await Promise.all([
      fetchReadme(r.name, ["README.md", "README-en.md"]),
      fetchReadme(r.name, ["README_fa.md", "README-fa.md"]),
    ]);
    r.readme_en = en;
    r.readme_fa = fa;
  }));
  // Gist file contents, so the site reads each gist in-site instead of
  // sending the reader straight to gist.github.com. Raw gist URLs cost no
  // API quota either. Contents are capped so one huge file cannot blow up
  // the snapshot.
  await Promise.all(gists.map(async (g) => {
    const contents: Record<string, string> = {};
    await Promise.all(Object.values(g.files || {}).map(async (f) => {
      const raw = f.raw_url;
      const name = f.filename || "";
      if (!raw || !name) return;
      try {
        const res = await fetch(raw, { headers: { "User-Agent": "website-erffan-portfolio" } });
        if (res.ok) contents[name] = (await res.text()).slice(0, 200_000);
      } catch { /* file stays unloaded; the list still shows */ }
    }));
    g.contents = contents;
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
    await syncFromGitHub(env);
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";
    const lang = langOf(path);
    const t = T[lang];

    // Original favicon (black square, "ff") — served for both /favicon.svg and /favicon.ico.
    if (path === "/favicon.svg" || path === "/favicon.ico") {
      return new Response(FAVICON_SVG, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
    }

    if (path === "/api/projects") return json(await getProjects(env));
    if (path === "/api/gists") return json(await getGists(env));
    if (path === "/api/sync" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      return json(await syncFromGitHub(env));
    }

    // --- Admin (no dashboard: /admin goes straight to Projects, the work) ---
    // Save routes are handled below, before this block would 404 them.
    if (path === "/admin") {
      if (!(await isAuthed(request, env))) return html(adminLayout(lang, t.adminTitle, adminLoginHtml(lang, !env.ADMIN_PASSWORD), "", false));
      return new Response(null, { status: 303, headers: { Location: "/admin/projects" } });
    }
    if ((path === "/admin/projects" || path === "/admin/gists" || path === "/admin/settings" || path.startsWith("/admin/projects/")) && !path.endsWith("/save") && !path.endsWith("/reset") && !path.endsWith("/toggle") && !path.endsWith("/quick-save")) {
      if (!(await isAuthed(request, env))) return html(adminLayout(lang, t.adminTitle, adminLoginHtml(lang, !env.ADMIN_PASSWORD), "", false));
      const active = path.startsWith("/admin/projects") ? "projects" : path.startsWith("/admin/gists") ? "gists" : "settings";
      let body = "";
      if (path === "/admin/projects") {
        let notice = "";
        const syncParam = url.searchParams.get("sync");
        if (syncParam === "ok") {
          notice = lang === "fa"
            ? `همگام شد: ${url.searchParams.get("repos") ?? "?"} ریپو، ${url.searchParams.get("gists") ?? "?"} گیست.`
            : `Synced: ${url.searchParams.get("repos") ?? "?"} repos, ${url.searchParams.get("gists") ?? "?"} gists.`;
        } else if (syncParam === "error") {
          notice = lang === "fa"
            ? "همگام‌سازی ناموفق بود — محدودیت گیت‌هاب یا شبکه؛ داده‌های قبلی هنوز نشان داده می‌شوند. چند دقیقه دیگر دوباره بزن."
            : "Sync failed — GitHub limit or network; the old data still shows. Try again in a few minutes.";
        }
        body = await adminProjectsHtml(env, lang, notice);
      }
      else if (path === "/admin/gists") body = await adminGistsHtml(env, lang);
      else if (path === "/admin/settings") body = await adminSettingsHtml(env, lang);
      else {
        const m = path.match(/^\/admin\/projects\/([a-z0-9-]+)$/);
        const edit = m ? await adminProjectEditHtml(env, lang, m[1]) : null;
        if (!edit) return html(adminLayout(lang, "404", `<h1>404</h1><p>Project not found.</p>`, "projects"), 404);
        body = edit;
      }
      return html(adminLayout(lang, t.adminTitle, body, active));
    }
    if (path === "/admin/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD) return html(adminLayout(lang, t.adminTitle, adminLoginHtml(lang, true), "", false), 403);
      const form = await request.formData();
      const pw = String(form.get("password") ?? "");
      if (!timingSafeEqual(pw, env.ADMIN_PASSWORD)) {
        return html(adminLayout(lang, t.adminTitle, adminLoginHtml(lang, false, "Wrong password."), "", false), 401);
      }
      const tok = await createSession(env);
      return new Response(null, { status: 303, headers: { Location: "/admin/projects", "Set-Cookie": `session=${tok}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400` } });
    }
    if (path === "/admin/sync" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const res = await syncFromGitHub(env);
      if (res.error) return new Response(null, { status: 303, headers: { Location: "/admin/projects?sync=error" } });
      return new Response(null, { status: 303, headers: { Location: `/admin/projects?sync=ok&repos=${res.repos}&gists=${res.gists}` } });
    }
    if (path === "/admin/export") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      return json({ projects: await getProjects(env), gists: await getGists(env) });
    }
    const saveMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/save$/);
    if (saveMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (env.DB) {
        const form = await request.formData();
        const current = (await getProjects(env)).find((p) => p.slug === saveMatch[1]);
        if (!current) return html(adminLayout(lang, "404", `<h1>404</h1>`, "projects"), 404);
        const get = (k: string) => { const v = form.get(k); return v === null ? null : String(v); };
        await env.DB.prepare(`INSERT INTO project_overrides (slug, live_url, hidden, featured, sort_order, note_en, note_fa)
          VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
          .bind(current.slug,
            get("live_url") || null, form.has("hidden") ? 1 : 0, form.has("featured") ? 1 : 0,
            Number(get("sort_order") ?? current.sortOrder), get("note_en") || null, get("note_fa") || null).run();
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/projects" } });
    }
    // Dashboard quick toggle: flip Visible or Featured for one project.
    // It upserts the full merged override so every other field is preserved.
    const toggleMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/toggle$/);
    if (toggleMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const form = await request.formData();
      const field = String(form.get("field") ?? "");
      if (field !== "hidden" && field !== "featured") return json({ error: "bad field" }, 400);
      const current = (await getProjects(env)).find((p) => p.slug === toggleMatch[1]);
      if (!current) return html(adminLayout(lang, "404", `<h1>404</h1>`, "projects"), 404);
      if (env.DB) {
        const hidden = field === "hidden" ? !current.hidden : current.hidden;
        const featured = field === "featured" ? !current.featured : current.featured;
        await env.DB.prepare(`INSERT INTO project_overrides (slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET description_en=excluded.description_en, description_fa=excluded.description_fa, live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
          .bind(current.slug, current.descriptionEn, current.descriptionFa, current.liveUrl,
            hidden ? 1 : 0, featured ? 1 : 0, current.sortOrder, current.noteEn, current.noteFa).run();
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/projects" } });
    }
    // Dashboard quick save: note + live link only, everything else is kept
    // from the project's current merged values (same pattern as toggle).
    const quickMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/quick-save$/);
    if (quickMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const form = await request.formData();
      const current = (await getProjects(env)).find((p) => p.slug === quickMatch[1]);
      if (!current) return html(adminLayout(lang, "404", `<h1>404</h1>`, "projects"), 404);
      if (env.DB) {
        const noteEn = form.get("note_en");
        const noteFa = form.get("note_fa");
        const live = form.get("live_url");
        const nextNoteEn = noteEn === null ? current.noteEn : (String(noteEn).trim() || null);
        const nextNoteFa = noteFa === null ? current.noteFa : (String(noteFa).trim() || null);
        const nextLive = live === null ? current.liveUrl : (String(live).trim() || null);
        await env.DB.prepare(`INSERT INTO project_overrides (slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET description_en=excluded.description_en, description_fa=excluded.description_fa, live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
          .bind(current.slug, current.descriptionEn, current.descriptionFa, nextLive,
            current.hidden ? 1 : 0, current.featured ? 1 : 0, current.sortOrder, nextNoteEn, nextNoteFa).run();
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/projects" } });
    }
    const resetMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/reset$/);
    if (resetMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (env.DB) {
        try { await env.DB.prepare("DELETE FROM project_overrides WHERE slug=?").bind(resetMatch[1]).run(); } catch { /* ignore */ }
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/projects" } });
    }
    if (path === "/admin/gists/save" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (env.DB) {
        const form = await request.formData();
        const all = await getGists(env);
        // Hidden gists are filtered out of getGists, so also read the raw list.
        const sync = await loadSyncState(env);
        const ids = new Set<string>(all.map((g) => g.id));
        if (sync) for (const g of sync.gists) ids.add(g.id);
        for (const g of GISTS) ids.add(g.id);
        for (const id of ids) {
          await env.DB.prepare("INSERT INTO gist_overrides (id, hidden, sort_order) VALUES (?, ?, 100) ON CONFLICT(id) DO UPDATE SET hidden=excluded.hidden")
            .bind(id, form.has(`hide_${id}`) ? 1 : 0).run();
        }
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/gists" } });
    }
    if (path === "/admin/settings/save" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (env.DB) {
        const form = await request.formData();
        for (const key of ["hero_tagline", "hero_sub", "about", "skills"]) {
          const en = String(form.get(`${key}_en`) ?? "");
          const fa = String(form.get(`${key}_fa`) ?? "");
          await env.DB.prepare("INSERT INTO settings (key, value_en, value_fa) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_en=excluded.value_en, value_fa=excluded.value_fa")
            .bind(key, en, fa).run();
        }
        // Contact links: stored under social_<name>; an empty field keeps
        // the previous value so a half-filled form cannot wipe a link.
        for (const key of ["social_github", "social_gist", "social_telegram", "social_x", "social_website"]) {
          const urlVal = String(form.get(key) ?? "").trim();
          if (!urlVal) continue;
          await env.DB.prepare("INSERT INTO settings (key, value_en, value_fa) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_en=excluded.value_en, value_fa=excluded.value_fa")
            .bind(key, urlVal, "").run();
        }
      }
      return new Response(null, { status: 303, headers: { Location: "/admin/settings" } });
    }
    // --- Public pages: one page per menu item, nothing stacks below ---
    const counts = { projects: 0, gists: 0 };
    const projects = await getProjects(env);
    const gists = await getGists(env);
    const settings = await loadSettings(env);
    const socials = getSocials(settings);
    counts.projects = projects.filter((p) => !p.hidden).length;
    counts.gists = gists.length;
    if (path === "/" || path === "/fa") return html(layout(lang, "Erfan Hub", homeHtml(lang, projects, gists, settings), counts, "home", socials, path));
    if (path === "/projects" || path === "/fa/projects") return html(layout(lang, t.projects, projectsHtml(lang, projects), counts, "projects", socials, path));
    if (path === "/gists" || path === "/fa/gists") return html(layout(lang, t.gists, gistsHtml(lang, gists), counts, "gists", socials, path));
    if (path === "/skills" || path === "/fa/skills") return html(layout(lang, t.skills, skillsHtml(lang, settings), counts, "skills", socials, path));
    if (path === "/about" || path === "/fa/about") return html(layout(lang, t.about, aboutHtml(lang, settings), counts, "about", socials, path));
    if (path === "/contact" || path === "/fa/contact") return html(layout(lang, t.contact, contactHtml(lang, socials), counts, "contact", socials, path));

    const m = path.match(/^\/(?:fa\/)?gist\/([a-z0-9]+)$/);
    if (m) {
      const g = gists.find((x) => x.id === m[1]);
      if (!g) return html(layout(lang, "404", `<h1>404</h1><p>Gist not found.</p>`, counts, "gists"), 404);
      return html(layout(lang, g.description, gistDetailHtml(lang, g, url.searchParams.get("file")), counts, "gists", socials, path));
    }
    const pm = path.match(/^\/(?:fa\/)?project\/([a-z0-9-]+)$/);
    if (pm) {
      const p = projects.find((x) => x.slug === pm[1]);
      if (!p || p.hidden) return html(layout(lang, "404", `<h1>404</h1><p>Project not found.</p>`, counts, "", socials, path), 404);
      return html(layout(lang, p.name, projectHtml(lang, p), counts, "projects", socials, path));
    }
    return html(layout(lang, "404", `<h1>404</h1><p>Page not found.</p>`, counts, "", socials, path), 404);
  },
};
