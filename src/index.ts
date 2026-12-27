// website-erffan v2.2 — portfolio Worker (TypeScript, no framework).
// Jellykit look: cream #EEE9DF, 2px black borders, hard offset shadows.
// EN main (/), FA second (/fa, RTL). Admin at /admin, ADMIN_PASSWORD secret.
// Mobile-first CSS: the sidebar is a top bar below 900px.
// Sync: hourly Cron + Sync now in admin + background refresh on public
// requests when the snapshot is older than 1 hour (guarded to once per
// 10 minutes). GitHub owns repos/READMEs/stars/language/releases;
// admin owns only visibility/order/featured/live URL/note/site text.
import { PROJECTS, GISTS, SKILLS_EN, SKILLS_FA, directDownload } from "./data";
import type { Project, Gist } from "./data";
import {
  SYSTEM_SLUGS, SETTINGS_ALLOWLIST, isSafeWebUrl, isAllowedGistRawUrl,
  normalizeSearch, formatLocaleDate, fallbackNotice,
  groupAssets, gistTopics, isValidRepoList, isValidGistList, pickLatestRelease,
} from "./lib";

interface Env {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
  GITHUB_USER?: string;
  GITHUB_TOKEN?: string;
}

type Lang = "en" | "fa";

// Public strings only. Admin is English-only (one admin: Erfan).
const T: Record<Lang, Record<string, string>> = {
  en: {
    tagline: "I build tools that solve real problems.",
    sub: "Learn · Build · Share — Go, Python, PowerShell, TypeScript. Linux, networking, Telegram bots and Cloudflare Workers.",
    projects: "Projects", gists: "Gists", skills: "Skills", about: "About", contact: "Contact",
    view: "View project", live: "Open live site", source: "Source code",
    latest: "Latest release",
    download: "Download", back: "← All projects", updated: "Updated",
    stars: "stars", language: "Language", files: "Files",
    file: "File", size: "Size", lastSynced: "Last synced", backHome: "Back to home",
    contactFormTitle: "Send me a message",
    contactFormName: "Name", contactFormContact: "Email or Telegram *", contactFormContactPh: "you@email.com or @username", contactFormMessage: "Message",
    contactFormSend: "Send message", contactFormSent: "Message sent — thanks! I'll get back to you.",
    contactErrName: "Name must be 2–100 characters.", contactErrMessage: "Message must not be empty and at most 5000 characters.",
    contactErrContact: "Enter a valid email or Telegram @username",
    contactErrRate: "Too many messages — please wait a minute and try again.",
    contactErrStore: "Sorry — your message could not be saved. Please try again in a moment.",
    aboutText: "I'm Erfan — Erfan Hub. I learn by building: network tools, terminal tools, Telegram bots and small web apps, mostly in Go and Python, and I write about what I learn. This site is my portfolio: everything I built, with the code and the downloads.",
    allGists: "All gists", openGist: "Open gist",
    featured: "Featured",
    latestDownloads: "Latest downloads", newestGists: "Newest gists",
    searchProjects: "Search projects…", searchGists: "Search gists…",
    sortBy: "Sort by", sortCurated: "Curated order", sortUpdated: "Recently updated",
    sortStars: "Stars", sortName: "Name", allLanguages: "All languages",
    hasLive: "Has live site", hasDownload: "Has download",
    clearSearch: "Clear", results: "results", noResults: "Nothing matches — clear the search to see everything.",
    home: "Home", breadcrumb: "Breadcrumb", allReleases: "All releases",
    downloadLatest: "Download latest",
    originalGist: "Original gist on GitHub", copyRaw: "Copy raw", copied: "Copied!",
    gistLead: "cheat sheets and guides", topics: "Topics", prevGist: "Previous gist", nextGist: "Next gist",
    contactCta: "Want to talk? Send me a message.", viewAllProjects: "View all projects", viewAllGists: "View all gists",
    langFa: "Persian", langEn: "English", langBoth: "Bilingual", themeToggle: "Toggle dark mode",
    community: "Community", communityLead: "Posts from the Telegram channel and X, collected here — the channel is home, this page is the archive.",
    latestCommunity: "Latest from the community", viewCommunity: "View community", viewPost: "View post",
    sourceTelegram: "Telegram", sourceTwitter: "X", joinChannel: "Join the channel", joinGroup: "Discussion group",
    communityEmpty: "No community posts yet — the first ones are on their way.",
  },
  fa: {
    tagline: "ابزار می‌سازم که مشکل واقعی حل می‌کند.",
    sub: "Learn · Build · Share — Go، پایتون، پاورشل، تایپ‌اسکریپت. لینوکس، شبکه، ربات تلگرام و Cloudflare Workers.",
    projects: "پروژه‌ها", gists: "گیست‌ها", skills: "مهارت‌ها", about: "درباره من", contact: "تماس",
    view: "مشاهده پروژه", live: "باز کردن سایت زنده", source: "سورس کد",
    latest: "آخرین ریلیز",
    download: "دانلود", back: "← همه پروژه‌ها", updated: "آخرین به‌روزرسانی",
    stars: "ستاره", language: "زبان", files: "فایل‌ها",
    file: "فایل", size: "اندازه", lastSynced: "آخرین همگام‌سازی", backHome: "بازگشت به خانه",
    contactFormTitle: "پیام بفرست",
    contactFormName: "نام", contactFormContact: "ایمیل یا تلگرام *", contactFormContactPh: "you@email.com یا @username", contactFormMessage: "پیام",
    contactFormSend: "ارسال پیام", contactFormSent: "پیام ارسال شد — ممنون! به‌زودی جواب می‌دهم.",
    contactErrName: "نام باید ۲ تا ۱۰۰ کاراکتر باشد.", contactErrMessage: "پیام نباید خالی باشد و حداکثر ۵۰۰۰ کاراکتر باشد.",
    contactErrContact: "یک ایمیل معتبر یا آیدی تلگرام معتبر وارد کنید",
    contactErrRate: "پیام‌های زیادی فرستادی — یک دقیقه صبر کن و دوباره امتحان کن.",
    contactErrStore: "متأسفم — پیام ذخیره نشد. کمی بعد دوباره تلاش کن.",
    aboutText: "من عرفان هستم — Erfan Hub. با ساختن یاد می‌گیرم: ابزار شبکه، ابزار ترمینال، ربات تلگرام و وب‌اپ‌های کوچک، بیشتر با Go و پایتون، و درباره چیزی که یاد می‌گیرم می‌نویسم. این سایت پورتفولیوی من است: همه چیزی که ساختم، با کد و دانلود.",
    allGists: "همه گیست‌ها", openGist: "باز کردن گیست",
    featured: "ویژه",
    latestDownloads: "آخرین دانلودها", newestGists: "تازه‌ترین گیست‌ها",
    searchProjects: "جستجو در پروژه‌ها…", searchGists: "جستجو در گیست‌ها…",
    sortBy: "مرتب‌سازی", sortCurated: "ترتیب دستی", sortUpdated: "تازه‌ترین به‌روزرسانی",
    sortStars: "ستاره", sortName: "نام", allLanguages: "همه زبان‌ها",
    hasLive: "سایت زنده دارد", hasDownload: "دانلود دارد",
    clearSearch: "پاک کردن", results: "نتیجه", noResults: "چیزی پیدا نشد — جستجو را پاک کن تا همه را ببینی.",
    home: "خانه", breadcrumb: "مسیر صفحه", allReleases: "همه ریلیزها",
    downloadLatest: "دانلود آخرین نسخه",
    originalGist: "گیست اصلی در گیت‌هاب", copyRaw: "کپی متن خام", copied: "کپی شد!",
    gistLead: "چیت‌شیت و راهنما", topics: "موضوع‌ها", prevGist: "گیست قبلی", nextGist: "گیست بعدی",
    contactCta: "می‌خواهی حرف بزنیم؟ پیام بفرست.", viewAllProjects: "مشاهده همه پروژه‌ها", viewAllGists: "مشاهده همه گیست‌ها",
    langFa: "فارسی", langEn: "انگلیسی", langBoth: "دوزبانه", themeToggle: "تغییر حالت تاریک",
    community: "کامیونیتی", communityLead: "پست‌های کانال تلگرام و توییتر، همه اینجا جمع شده‌اند — کانال خانه است و این صفحه آرشیوش.",
    latestCommunity: "تازه‌ترین‌های کامیونیتی", viewCommunity: "مشاهده کامیونیتی", viewPost: "مشاهده پست",
    sourceTelegram: "تلگرام", sourceTwitter: "توییتر", joinChannel: "عضویت در کانال", joinGroup: "گروه بحث و کمک",
    communityEmpty: "هنوز پستی از کامیونیتی ثبت نشده — اولین‌ها در راه‌اند.",
  },
};

// Mobile-first jellykit CSS. Below 900px the sidebar is a top bar with a
// horizontal scrolling menu and every grid is one column; at 900px and up
// the persistent left sidebar and multi-column grids come back.
const CSS = `:root{--bg:#EEE9DF;--bg2:#ECE6DA;--fg:#111111;--muted:#5a544a;--line:#111111;--card:#FFFDF5;--accent:#111111;--yellow:#FADD7C;--code-bg:#E7E0D2;--shadow:4px 4px 0 #111111}
[data-theme="dark"]{--bg:#111111;--bg2:#161616;--fg:#EEE9DF;--muted:#a8a29a;--line:#EEE9DF;--card:#1b1b1b;--accent:#FADD7C;--yellow:#FADD7C;--code-bg:#222;--shadow:4px 4px 0 #000}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--fg);font-family:-apple-system,"Segoe UI",Inter,Vazirmatn,Tahoma,system-ui,sans-serif;line-height:1.7;margin:0;-webkit-font-smoothing:antialiased;transition:background .3s,color .3s}
html[dir="rtl"] body{font-family:Vazirmatn,Tahoma,-apple-system,"Segoe UI",system-ui,sans-serif}
html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,html[dir="rtl"] .eyebrow,html[dir="rtl"] .tag,html[dir="rtl"] .side-label{letter-spacing:0}
a{color:var(--fg);text-decoration:none}a:hover{text-decoration:underline}
img{max-width:100%;height:auto}
h1,h2,h3{font-family:"Archivo Black","Arial Black",Vazirmatn,Tahoma,-apple-system,"Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:-.01em}
h1{font-size:34px;line-height:1.02;margin:8px 0 14px;animation:fadeUp .5s ease both}
h2{font-size:24px;margin:0}
p.lead{color:var(--muted);font-size:18px;animation:fadeUp .5s .08s ease both}.muted{color:var(--muted);font-size:14px}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
.app{display:block;min-height:100vh}
.app-sidebar{background:var(--bg2);border-bottom:2px solid var(--fg);padding:14px 16px}
.logo{display:flex;align-items:center;gap:10px;font-family:"Archivo Black","Arial Black",sans-serif;font-size:20px;color:var(--fg)}
.logo img{width:28px;height:28px;border:2px solid var(--fg);border-radius:8px}
.side-nav{display:flex;gap:6px;overflow-x:auto;margin-top:12px;padding-bottom:2px}
.side-nav a{display:inline-flex;justify-content:space-between;align-items:center;gap:8px;white-space:nowrap;min-height:44px;padding:10px 14px;border-radius:10px;color:var(--fg);font-size:14px;font-weight:700;border:2px solid transparent;transition:background .15s ease,border-color .15s ease}
.side-nav a:hover{background:var(--card);border-color:var(--fg);text-decoration:none}
.side-nav a.active{background:var(--fg);color:var(--bg)}
.side-nav a .count{font-size:12px;opacity:.75}
.side-label{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding:18px 14px 6px}
.app-main{padding:24px 16px 48px;max-width:1180px;width:100%;margin:0 auto}
.hero{display:grid;grid-template-columns:1fr;gap:24px;align-items:start;animation:fadeUp .5s ease both}
.eyebrow{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.hero-panel{background:var(--yellow);border:2px solid #111;border-radius:14px;box-shadow:5px 5px 0 #111;padding:20px;color:#111;overflow-wrap:anywhere}
[data-theme="dark"] .hero-panel{box-shadow:5px 5px 0 #000}
.hero-panel b{font-family:"Archivo Black","Arial Black",sans-serif;font-size:22px;text-transform:uppercase;display:block;line-height:1.15}
.section-head{display:flex;align-items:center;gap:16px;margin:48px 0 16px}
.section-head::after{content:"";flex:1;height:2px;background:var(--fg)}
.grid{display:grid;grid-template-columns:1fr;gap:18px}
.card{background:var(--card);border:2px solid var(--fg);border-radius:12px;padding:22px;margin:0;box-shadow:var(--shadow);transition:transform .2s ease,box-shadow .2s ease;animation:fadeUp .5s ease both;overflow-wrap:anywhere;word-break:break-word}
.card:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--fg)}
.card:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--fg)}
.card h3{margin:0 0 8px;font-size:19px;text-transform:none;letter-spacing:0;overflow-wrap:anywhere}
.card p{margin:8px 0;color:var(--muted);font-size:15px;overflow-wrap:anywhere}
.card-top{display:flex;gap:14px;align-items:flex-start}
.card-top>*{min-width:0}
.card-top>div{flex:1;min-width:0}
.icon-tile{flex:0 0 46px;width:46px;height:46px;border:2px solid #111;border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:"Archivo Black","Arial Black",sans-serif;font-size:15px;color:#111}
.tag{display:inline-flex;align-items:center;min-height:28px;border:1.5px solid var(--fg);border-radius:999px;padding:4px 11px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--fg);margin:0;margin-inline-end:6px;margin-bottom:6px;overflow-wrap:anywhere}
a.tag{min-height:44px;padding:10px 14px}
.badge{display:inline-flex;align-items:center;min-height:28px;background:var(--fg);color:var(--bg);border-radius:999px;padding:4px 11px;font-size:12px;font-weight:700}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:2px solid var(--fg);border-radius:10px;padding:11px 20px;color:var(--fg);font-size:14px;font-weight:800;margin:8px 0 0;margin-inline-end:8px;transition:transform .15s ease,box-shadow .15s ease,background .15s ease;cursor:pointer;background:var(--card);box-shadow:3px 3px 0 var(--fg);overflow-wrap:anywhere}
.btn:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--fg);text-decoration:none}
.btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--fg)}
.btn.primary{background:var(--fg);color:var(--bg)}
.btn.yellow{background:var(--yellow);color:#111}
.search{width:100%;max-width:420px;padding:12px 16px;border:2px solid var(--fg);border-radius:10px;background:var(--card);color:var(--fg);font:inherit;font-weight:600;margin:4px 0 14px;box-shadow:3px 3px 0 var(--fg)}
.empty{color:var(--muted);border:2px dashed var(--fg);border-radius:12px;padding:22px;text-align:center;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{border-bottom:1px solid var(--fg);padding:10px 6px;text-align:start;overflow-wrap:anywhere;word-break:break-word}
input,textarea,select{width:100%;padding:10px 12px;border:2px solid var(--fg);border-radius:10px;background:var(--card);color:var(--fg);font:inherit;margin:4px 0 14px}
input[type=checkbox]{width:auto}
input:focus,textarea:focus,.search:focus{outline:none;border-color:var(--fg);box-shadow:3px 3px 0 var(--fg),0 0 0 3px rgba(250,221,124,.7)}
label{font-size:14px;font-weight:700}
.check{display:flex;gap:8px;align-items:center;font-weight:700;margin:4px 0 10px}
.check input{margin:0}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}
.skip-link{position:absolute;left:-9999px;top:0;background:var(--card);color:var(--fg);border:2px solid var(--fg);border-radius:10px;padding:10px 14px;z-index:100}
.skip-link:focus{left:8px;top:8px}
.hp{position:absolute;left:-9999px}
.topbar{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap}.topbar .btn{margin:0}
.table-wrap{overflow-x:auto;max-width:100%}
.table-wrap .btn{margin:0}
.readme{overflow-wrap:anywhere;word-break:break-word}
.readme h2{font-size:22px;margin:28px 0 10px}.readme h3{font-size:18px;margin:24px 0 8px}.readme h4{font-size:16px;margin:20px 0 8px}
.readme pre{background:var(--code-bg);border:2px solid var(--fg);border-radius:10px;padding:14px;overflow-x:auto;max-width:100%;font-size:13px;direction:ltr;text-align:left}
.readme code{background:var(--code-bg);border-radius:4px;padding:1px 5px;font-size:13px;unicode-bidi:plaintext;overflow-wrap:anywhere}.readme pre code{background:none;padding:0}
.readme img{max-width:100%;height:auto}
.readme ul,.readme ol{padding-inline-start:22px}
.readme blockquote{border-inline-start:3px solid var(--accent);margin:12px 0;padding:4px 14px;color:var(--muted)}.readme blockquote.callout{background:var(--code-bg);color:var(--fg);padding:12px 14px;border-radius:0 10px 10px 0}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.admin-page{max-width:980px;margin:0 auto;padding:24px 16px 64px;animation:pop .35s ease both}
.admin-header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.admin-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.admin-actions form{margin:0}
.admin-actions .btn{margin:0}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}
.tabs a{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;border:2px solid var(--fg);border-radius:10px;font-weight:800;background:var(--card)}
.tabs a:hover{text-decoration:none}
.tabs a.active{background:var(--fg);color:var(--bg)}
.admin-grid{display:grid;gap:16px;grid-template-columns:1fr}
.admin-notice{margin:16px 0}
.link-btn{background:none;border:none;color:var(--muted);text-decoration:underline;font:inherit;cursor:pointer;padding:10px 0;min-height:44px}
@media (min-width:900px){
.app{display:grid;grid-template-columns:250px 1fr}
.app-sidebar{position:sticky;top:0;height:100vh;overflow-y:auto;border-bottom:none;border-inline-end:2px solid var(--fg);padding:24px 16px}
.side-nav{display:block;overflow:visible;margin-top:28px}
.side-nav a{display:flex;margin:3px 0}
.app-main{padding:40px 48px 64px}
.hero{grid-template-columns:1.25fr .75fr;gap:32px}
h1{font-size:52px}h2{font-size:30px}
.grid{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.section-head{margin:72px 0 20px}
.hero-panel{padding:26px}
.admin-grid{grid-template-columns:1fr 1fr}
}
.controls{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin:4px 0 14px}.controls label{display:flex;flex-direction:column;gap:4px}.controls select,.controls input[type=search]{margin:0;width:auto;min-height:44px}.controls .check{flex-direction:row;align-items:center;min-height:44px;margin:0}.card{display:flex;flex-direction:column}.card .quick{margin-top:auto;padding-top:8px}.card p.desc{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.breadcrumbs{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.tabs [role=tab][aria-selected=true]{background:var(--fg);color:var(--bg)}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function langOf(path: string): Lang { return path === "/fa" || path.startsWith("/fa/") ? "fa" : "en"; }
function prefix(lang: Lang): string { return lang === "fa" ? "/fa" : ""; }
function otherLang(lang: Lang): Lang { return lang === "fa" ? "en" : "fa"; }
function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// isSafeWebUrl lives in ./lib (unit-tested); see S4 in the security audit.

// A 404 body always links back home, in the page language.
function notFoundBody(lang: Lang, msg: string): string {
  const home = prefix(lang) || "/";
  return `<h1>404</h1><p>${msg}</p><p><a href="${home}">${T[lang].backHome} →</a></p>`;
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

// Canonical public URL of this site — used for canonical links, og:url,
// sitemap and robots.txt. One place, so the URL can never drift per-page.
const SITE_URL = "https://website-erffan.erffanhub.workers.dev";

// OG image (1200x630, jellykit look) — generated deterministically with
// PIL from /home/hatch/workspace/website-erffan-rebuild/og.png (source of
// truth; regenerate there and re-embed if it ever changes). Base64 so the
// Worker stays a single file with no asset upload.
const OG_IMAGE_BASE64 = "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";
const OG_IMAGE_BYTES = Uint8Array.from(atob(OG_IMAGE_BASE64), (c) => c.charCodeAt(0));
// App icons (same black rounded square + white "ff" as the favicon),
// generated by scripts/make-icons.py and embedded like OG_IMAGE_BASE64.
const APPLE_TOUCH_ICON_BASE64 = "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";
const APPLE_TOUCH_ICON_BYTES = Uint8Array.from(atob(APPLE_TOUCH_ICON_BASE64), (c) => c.charCodeAt(0));

const ICON_192_BASE64 = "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";
const ICON_192_BYTES = Uint8Array.from(atob(ICON_192_BASE64), (c) => c.charCodeAt(0));

const ICON_512_BASE64 = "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ZBDGshf/OI71+c9/Xm9+85sJnCAAAIMo/r/yK7+iz3/+84qiiBkYlpWZyXuvEIK+8IUv6Morr1Sj0Rjq2/ICBAAMlSiKNDc3pwsvvFB33nmnoihSt9tlBoZlDwD1el133HEHxR+rFneswOBOPufUbre1fv163XnnnarVaup0OtxIBcs764lj7d+/Xx/+8Id13XXXqdlsUvxBAABW2vz8vG655RZt2bKlt/4KLJfsxlIXX3yx/uRP/qR3PwmAAACs8Czs2muv1dve9jbW/LHszExJkqhSqejWW29VqVTq3bcfIAAAKzQQz8/Pa3p6WjfddBPPE8eKzf4bjYbe//73a9u2bXScQADgEGDFTzrnND8/rw996EPauHGj2u026/5Y9nOu1Wrp1FNP1e/+7u+y0RQgAGBQA/HmzZv1nve8h4EYK3betdttfeADH9C6devU6XToOoF/FxwCrPRA3Ol0dMMNN2jt2rUMxFiRc67ZbOq0007Tu971LiVJQugECABYSWamVqulU045Rddcc03vwT7ASoTO6667TpOTk2q324ROgACAlRRFkdrttt7ylrdoenqagRgrEjrb7bbWrl2rd77znQohsN8EIABgpSVJomKxqHe84x29wRlY7tl/q9XSZZddps2bN7PhFCAAYBADcbPZ1LZt23T++edzxz+sqLe+9a2SJO89BwMgAGClA4D3XldeeaUKhYK63S4HBcuqf8/J9u3b2XMCEAAwCFn7/4orrugNzsByh85Op6NLL71U69evZ88JQADAIAbiVqulM888U1u3blWSJLT/sSIdAEm67LLLJEkhBA4KQADASgeAJEl00UUXqVKpcO0/VkSn09HY2Jguvvji3nkI4Hk8fQXLLpt5XXLJJSM1E8vD7xFC6H3g4NDZaDR0zjnnaMuWLep2uyMTAPJ03oEAABxR9gS2bdu2De1MzHvfG/TMTM653scguxnZ38+TFA89Lt57bdu2TaVSSa1Wa+g2AIYQeuedmfXOuyiKev896POOTh4BADjiQNFsNrV582adfvrpQ/fkv+z1lkqlQ77WbDbVbrfV7XYHNiPy3qtUKml2dpaTbRHnnXdebmbNx/Keeu9VLBZVLBYP+lqn01Gj0VC321WSJAP7vbLzjo2VBADgsLJnsJ955pmq1Wqan58fig6A917OOZXLZUnSE088oR/+8Ie6//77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";
const ICON_512_BYTES = Uint8Array.from(atob(ICON_512_BASE64), (c) => c.charCodeAt(0));


// Live /robots.txt preamble, preserved verbatim (Cloudflare's content-signals
// framework comment). The Worker route appends Allow + Sitemap below it.
const ROBOTS_PREAMBLE = `# As a condition of accessing this website, you agree to abide by the following
# content signals:

# (a)  If a content-signal = yes, you may collect content for the corresponding
#      use.
# (b)  If a content-signal = no, you may not collect content for the
#      corresponding use.
# (c)  If the website operator does not include a content signal for a
#      corresponding use, the website operator neither grants nor restricts
#      permission via content signal with respect to the corresponding use.

# The content signals and their meanings are:

# search:   building a search index and providing search results (e.g., returning
#           hyperlinks and short excerpts from your website's contents). Search does not
#           include providing AI-generated search summaries.
# ai-input: inputting content into one or more AI models (e.g., retrieval
#           augmented generation, grounding, or other real-time taking of content for
#           generative AI search answers).
# ai-train: training or fine-tuning AI models.

# ANY RESTRICTIONS EXPRESSED VIA CONTENT SIGNALS ARE EXPRESS RESERVATIONS OF
# RIGHTS UNDER ARTICLE 4 OF THE EUROPEAN UNION DIRECTIVE 2019/790 ON COPYRIGHT
# AND RELATED RIGHTS IN THE DIGITAL SINGLE MARKET.`;

// Structured data for every public page (JSON-LD in layout()). Built with
// JSON.stringify, never hand-written, so it is always valid JSON.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "Erfan Hub",
      alternateName: "Erfan Jafari",
      url: SITE_URL,
      sameAs: [
        "https://github.com/erffanhub-00",
        "https://gist.github.com/erffanhub-00",
        "https://t.me/erffan_hub",
        "https://x.com/Erffanhub_00",
      ],
      knowsAbout: ["Go", "Python", "PowerShell", "Linux", "Docker", "Git", "Networking", "Cloudflare Workers"],
    },
    { "@type": "WebSite", name: "Erfan Hub", url: SITE_URL, inLanguage: ["en", "fa"] },
  ],
}).replace(/</g, "\\u003c");

// Social links are editable in admin Settings; the saved URLs win, the
// constants above are only the fallback when nothing is saved yet.
function getSocials(settings: Record<string, string>): { name: string; url: string }[] {
  const keys = ["github", "gist", "telegram", "x", "website"];
  return SOCIALS.map((s, i) => {
    const saved = (settings[`social_${keys[i]}_en`] || "").trim();
    // A saved social URL is only used when it is http(s) (S4).
    return saved && isSafeWebUrl(saved) ? { name: s.name, url: saved } : s;
  });
}

// Per-page head metadata, threaded from the routes that need it. Pages
// that pass nothing get the home/about description and og:type website.
interface PageMeta {
  description?: string;
  ogType?: "website" | "article";
  // Languages this page exists in. A single-language page (a
  // single-language gist) advertises only that hreflang (+ x-default).
  langs?: "fa" | "en" | "both";
  // Hide the topbar language switch: on a single-language page it would
  // only redirect back to the same page.
  hideLangSwitch?: boolean;
  // Absolute URL of the page's own OG image. When unset, layout() falls
  // back to the default /og.png (and only then emits width/height).
  ogImage?: string;
}

// Meta descriptions stay short: collapse whitespace, cut at ~160 chars.
function truncate160(s: string): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > 160 ? t.slice(0, 159).trimEnd() + "…" : t;
}

function layout(lang: Lang, title: string, body: string, counts?: { projects?: number; gists?: number; community?: number }, active = "", socials: { name: string; url: string }[] = SOCIALS, currentPath = "/", syncedAt: number | null = null, meta: PageMeta = {}, search = ""): string {
  const dir = lang === "fa" ? "rtl" : "ltr";
  const p = prefix(lang);
  const t = T[lang];
  // Home is just "Erfan Hub"; every inner page keeps the " — Erfan Hub"
  // suffix. A caller that already includes the suffix is left as-is.
  const fullTitle = title === "Erfan Hub" ? "Erfan Hub"
    : title.endsWith(" — Erfan Hub") ? title : `${title} — Erfan Hub`;
  const desc = truncate160(meta.description ?? t.aboutText);
  const canonical = SITE_URL + currentPath;
  const ogType = meta.ogType ?? "website";
  // Per-page OG image: the default /og.png unless a route passed its own.
  const ogImage = meta.ogImage ?? `${SITE_URL}/og.png`;
  const isDefaultOg = !meta.ogImage;
  const locale = lang === "fa" ? "fa_IR" : "en_US";
  const altLocale = lang === "fa" ? "en_US" : "fa_IR";
  const home = p || "/";
  // Language switch keeps the exact page: same path, other language prefix.
  // The query string is preserved too, so a gist's ?file= selection
  // survives the switch (hreflang/canonical stay query-free, below).
  const langHref = lang === "fa"
    ? (currentPath === "/fa" ? "/" : currentPath.replace(/^\/fa/, "") || "/")
    : (currentPath === "/" ? "/fa" : "/fa" + currentPath);
  const langHrefWithSearch = langHref + search;
  // hreflang: the English and Persian URLs of this exact page, plus
  // x-default pointing at the English (default) version. A page that
  // exists in only one language (a single-language gist) advertises
  // only that language, with x-default pointing at it.
  const langs = meta.langs ?? "both";
  const enPath = lang === "fa" ? langHref : currentPath;
  const faPath = lang === "fa" ? currentPath : langHref;
  const hreflangLinks = langs === "both"
    ? `<link rel="alternate" hreflang="en" href="${esc(SITE_URL + enPath)}">
<link rel="alternate" hreflang="fa" href="${esc(SITE_URL + faPath)}">
<link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + enPath)}">`
    : `<link rel="alternate" hreflang="${langs}" href="${esc(canonical)}">
<link rel="alternate" hreflang="x-default" href="${esc(canonical)}">`;
  const navItem = (key: string, href: string, label: string, count?: number) =>
    `<a class="${active === key ? "active" : ""}"${active === key ? ' aria-current="page"' : ""} href="${href}">${label}${count !== undefined ? ` <span class="count">${count}</span>` : ""}</a>`;
  const syncNote = syncedAt
    ? `<br><span>${t.lastSynced}: ${esc(new Date(syncedAt).toLocaleString(lang === "fa" ? "fa-IR" : "en-GB"))}</span>`
    : "";
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
<meta name="theme-color" content="#EEE9DF">
<link rel="manifest" href="/manifest.json">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
${hreflangLinks}
<link rel="alternate" type="application/rss+xml" title="Erfan Hub" href="${SITE_URL}/rss.xml">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">${isDefaultOg ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ""}
<meta property="og:locale" content="${locale}">${langs === "both" ? `
<meta property="og:locale:alternate" content="${altLocale}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<script type="application/ld+json">${JSON_LD}</script>
<style>${CSS}</style>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch(e){}</script>
</head><body><a class="skip-link" href="#main">${lang === "fa" ? "پرش به محتوا" : "Skip to content"}</a><div class="app"><aside class="app-sidebar">
<a class="logo" href="${home}"><img src="/favicon.svg" alt="Erfan Hub" width="28" height="28">ERFAN HUB</a>
<nav class="side-nav">
${navItem("home", home, lang === "fa" ? "خانه" : "Home")}
${navItem("projects", `${p}/projects`, t.projects, counts?.projects)}
${navItem("gists", `${p}/gists`, t.gists, counts?.gists)}
${navItem("community", `${p}/community`, t.community, counts?.community)}
${navItem("skills", `${p}/skills`, t.skills)}
${navItem("about", `${p}/about`, t.about)}
${navItem("contact", `${p}/contact`, t.contact)}
</nav>
</aside><main class="app-main" id="main">
<div class="topbar"><span style="display:flex;gap:8px;flex-wrap:wrap">${meta.hideLangSwitch ? "" : `<a class="btn" href="${langHrefWithSearch}">${lang === "fa" ? "EN" : "فارسی"}</a>`}<a class="btn" href="#" role="button" aria-pressed="false" aria-label="${t.themeToggle}" onclick="const d=document.documentElement;const n=d.dataset.theme==='dark'?'':'dark';d.dataset.theme=n;this.setAttribute('aria-pressed',n==='dark'?'true':'false');try{localStorage.setItem('theme',n)}catch(e){};return false">${lang === "fa" ? "تم تیره" : "Dark mode"}</a></span></div>
${body}<footer style="margin-top:72px;border-top:2px solid var(--fg);padding-top:16px" class="muted">${socials.map((s) => `<a href="${esc(s.url)}">${esc(s.name)}</a>`).join(" · ")}${syncNote}<br><a href="/admin">${lang === "fa" ? "ورود ادمین" : "Admin login"}</a></footer>
</main></div></body></html>`;
}

// ---------- data: seed + D1 overrides + GitHub snapshot ----------
interface GHRepo {
  name: string; description: string | null; language: string | null;
  stargazers_count: number; updated_at: string; homepage: string | null;
  html_url: string; fork?: boolean; archived?: boolean; default_branch?: string;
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
      // An empty string is a real override ("cleared") and must survive:
      // only NULL means "no override". A cleared live URL / note stays
      // cleared after a re-sync instead of resurrecting the GitHub value.
      const strOrNull = (v: unknown): string | null => (v == null ? null : String(v));
      map.set(String(r.slug), {
        descriptionEn: (r.description_en as string) || undefined,
        descriptionFa: (r.description_fa as string) || undefined,
        liveUrl: strOrNull(r.live_url),
        hidden: r.hidden === 1, featured: r.featured === 1,
        sortOrder: Number(r.sort_order ?? 100),
        noteEn: strOrNull(r.note_en), noteFa: strOrNull(r.note_fa),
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

// The seed is shared module state: always work on copies, never mutate it.
// When the sync shows a repo with no release or no homepage, the seed's
// release/homepage is cleared too — a deleted release or removed homepage
// must not stay displayed forever.
async function getProjects(env: Env): Promise<Project[]> {
  const ov = await loadOverrides(env);
  const sync = await loadSyncState(env);
  let list: Project[] = PROJECTS.map((p) => ({ ...p, release: p.release ? { ...p.release, assets: [...p.release.assets] } : null }));
  if (sync && sync.repos.length > 0) {
    const bySlug = new Map(list.map((p) => [p.slug, p]));
    const seen = new Set<string>();
    for (const r of sync.repos) {
      if (r.fork || r.archived) continue;
      const slug = slugify(r.name);
      if (!slug || seen.has(slug)) continue; // slug collision: first wins
      seen.add(slug);
      const seed = bySlug.get(slug);
      const release = r.latest_release
        ? { tag: r.latest_release.tag, published: r.latest_release.published.slice(0, 10), assets: r.latest_release.assets }
        : null;
      if (seed) {
        seed.stars = r.stargazers_count;
        seed.updated = r.updated_at.slice(0, 10);
        seed.language = r.language;
        seed.liveUrl = r.homepage && isSafeWebUrl(r.homepage) ? r.homepage : null;
        if (isSafeWebUrl(r.html_url)) seed.repoUrl = r.html_url;
        seed.release = release;
        seed.readmeEn = r.readme_en ?? null;
        seed.readmeFa = r.readme_fa ?? null;
      } else {
        const desc = r.description ?? "";
        list.push({
          slug, name: r.name, language: r.language, stars: r.stargazers_count,
          updated: r.updated_at.slice(0, 10),
          repoUrl: isSafeWebUrl(r.html_url) ? r.html_url : `https://github.com/erffanhub-00/${encodeURIComponent(r.name)}`,
          liveUrl: r.homepage && isSafeWebUrl(r.homepage) ? r.homepage : null,
          descriptionEn: desc || "No description yet.", descriptionFa: desc || "بدون توضیح.",
          readmeEn: r.readme_en ?? null, readmeFa: r.readme_fa ?? null,
          release, noteEn: null, noteFa: null, featured: false,
          hidden: SYSTEM_SLUGS.has(slug),
          sortOrder: 100 + list.length,
        });
      }
    }
    // Deleted/archived/forked repos disappear even if an override row
    // remains; a truncated sync never reaches here (sync keeps the old
    // snapshot instead), so this cannot mass-delete on a partial list.
    list = list.filter((p) => seen.has(p.slug));
  }
  // An override field left NULL means "no override": fall back to the
  // GitHub/seed value, so an override row can never wipe a homepage, a
  // note or a description by being empty.
  return list.map((p) => {
    const o = ov.get(p.slug);
    if (!o) return SYSTEM_SLUGS.has(p.slug) ? { ...p, hidden: true } : p;
    return {
      ...p,
      descriptionEn: o.descriptionEn ?? p.descriptionEn,
      descriptionFa: o.descriptionFa ?? p.descriptionFa,
      liveUrl: o.liveUrl ?? p.liveUrl,
      // System repos stay hidden whatever an override/import says.
      hidden: SYSTEM_SLUGS.has(p.slug) ? true : (o.hidden ?? p.hidden),
      featured: o.featured ?? p.featured,
      sortOrder: o.sortOrder ?? p.sortOrder,
      noteEn: o.noteEn ?? p.noteEn,
      noteFa: o.noteFa ?? p.noteFa,
    };
  }).sort((a, b) => a.sortOrder - b.sortOrder);
}

async function loadGistOverrides(env: Env): Promise<Map<string, { hidden: boolean; sortOrder: number }>> {
  const map = new Map<string, { hidden: boolean; sortOrder: number }>();
  if (!env.DB) return map;
  try {
    const rows = await env.DB.prepare("SELECT id, hidden, sort_order FROM gist_overrides").all();
    for (const r of (rows.results as { id: string; hidden: number; sort_order: number }[])) {
      map.set(r.id, { hidden: r.hidden === 1, sortOrder: Number(r.sort_order ?? 100) });
    }
  } catch { /* ignore */ }
  return map;
}

async function getAllGists(env: Env): Promise<Gist[]> {
  const sync = await loadSyncState(env);
  const ov = await loadGistOverrides(env);
  const base: Gist[] = sync && sync.gists.length > 0
    ? sync.gists.map((g) => ({
        id: g.id, description: g.description ?? "", files: Object.keys(g.files || {}),
        updated: g.updated_at.slice(0, 10),
        url: isSafeWebUrl(g.html_url) ? g.html_url : `https://gist.github.com/${encodeURIComponent(g.id)}`,
        contents: g.contents ?? {},
        rawUrls: Object.fromEntries(Object.entries(g.files || {}).map(([k, v]) => [k, v.raw_url ?? ""])),
      }))
    : GISTS.map((g) => ({ ...g }));
  for (const g of base) g.sortOrder = ov.get(g.id)?.sortOrder ?? 100;
  // Curated order first (admin sort_order), newest first within a rank.
  return base.sort((a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100) || (a.updated < b.updated ? 1 : -1));
}

async function getGists(env: Env): Promise<Gist[]> {
  const hidden = await loadHiddenGistIds(env);
  return (await getAllGists(env)).filter((g) => !hidden.has(g.id));
}

async function loadHiddenGistIds(env: Env): Promise<Set<string>> {
  const hidden = new Set<string>();
  if (!env.DB) return hidden;
  try {
    const rows = await env.DB.prepare("SELECT id FROM gist_overrides WHERE hidden=1").all();
    for (const r of (rows.results as { id: string }[])) hidden.add(r.id);
  } catch { /* ignore */ }
  return hidden;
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

// Language of one gist file: the -fa / -en (or _fa / _en) name marker
// wins; otherwise, when synced content exists, detect from the content
// (Persian script vs Latin letters, same counting as detectDir).
// Returns null when neither a marker nor content is available, so an
// unsynced unmarked file never votes.
function fileLang(name: string, content?: string): "fa" | "en" | null {
  const low = name.toLowerCase();
  if (low.includes("-fa") || low.includes("_fa")) return "fa";
  if (low.includes("-en") || low.includes("_en")) return "en";
  if (content) return detectDir(content) === "rtl" ? "fa" : "en";
  return null;
}

// One detection for the whole gist, used everywhere (pages, cards,
// sitemap, RSS, llms): 'fa' | 'en' | 'both'. Files that disagree split
// the gist into 'both'; a gist with no detectable language falls back
// to 'en', the site's default language.
function gistLangs(g: Gist): "fa" | "en" | "both" {
  const langs = new Set<"fa" | "en">();
  for (const f of g.files) {
    const l = fileLang(f, g.contents?.[f]);
    if (l) langs.add(l);
  }
  if (langs.size === 2) return "both";
  if (langs.size === 1) return langs.has("fa") ? "fa" : "en";
  return "en";
}

function gistCanonicalLang(g: Gist): Lang {
  return gistLangs(g) === "fa" ? "fa" : "en";
}

function gistCanonicalPath(g: Gist): string {
  return `${prefix(gistCanonicalLang(g))}/gist/${g.id}`;
}

function renderMarkdown(md: string, base?: { imgBase?: string; linkBase?: string; readmeSwitch?: { slug: string; repo: string } }): string {
  // Strip raw HTML block-wrapper tags (div/p/span/center/section/article/
  // details/summary/br/hr, any attributes) that GitHub-flavoured sources
  // use for layout/RTL — outside fenced code blocks and outside inline
  // code spans. The tags carry no meaning here (the .readme container
  // already gets its direction from content detection), and escaping them
  // renders them as visible text. The tag-name boundary (whitespace, "/"
  // or ">") keeps placeholders such as <branch-name> untouched: "branch"
  // is not a whitelisted name, and "br" only matches when followed by
  // whitespace, "/" or ">".
  const WRAP_TAG = /<\/?(div|p|span|center|section|article|details|summary|br|hr)(\s[^>]*)?\/?>/gi;
  const CODE_SPAN_RE = /``((?:[^`]|`[^`])*)``|`([^`]+)`/g;
  const cleanLines: string[] = [];
  let inFence = false;
  for (const rawLine of md.split("\n")) {
    if (/^ {0,3}```(\w*)\s*$/.test(rawLine)) { inFence = !inFence; cleanLines.push(rawLine); continue; }
    if (inFence) { cleanLines.push(rawLine); continue; }
    let stripped = "";
    let last = 0;
    let m: RegExpExecArray | null;
    CODE_SPAN_RE.lastIndex = 0;
    while ((m = CODE_SPAN_RE.exec(rawLine)) !== null) {
      stripped += rawLine.slice(last, m.index).replace(WRAP_TAG, "");
      stripped += m[0];
      last = m.index + m[0].length;
    }
    stripped += rawLine.slice(last).replace(WRAP_TAG, "");
    cleanLines.push(stripped);
  }
  md = cleanLines.join("\n");
  const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  // Relative URLs resolve against the file's own repo/gist: images against
  // the raw base, links against the blob base. Without a base they stay
  // dropped, as before.
  const resolve = (url: string, b?: string): string | null => {
    if (/^(https?:\/\/|mailto:|#|data:)/.test(url)) return url;
    if (!b) return null;
    try { return new URL(url.replace(/^\//, ""), b).href; } catch { return null; }
  };
  // README-file link -> on-site project page in the matching language.
  // Matches README.md / README-en.md (English page) and README_fa.md /
  // README-fa.md (Persian page), case-insensitive, optional ./ prefix,
  // top-level only (docs/README.md is a different file and stays a blob
  // link). Absolute github.com/<owner>/<repo>/blob/<branch>/README*.md
  // URLs map too, but only for this repo. Returns null for anything else.
  const readmeTarget = (href: string): string | null => {
    const sw = base?.readmeSwitch;
    if (!sw) return null;
    const README_RE = /^README(?:_fa|-fa|-en)?\.md$/i;
    let file = "";
    let frag = "";
    const abs = href.match(/^https:\/\/github\.com\/erffanhub-00\/([^/]+)\/blob\/[^/]+\/([^#?]+)(?:#(.*))?$/i);
    if (abs) {
      if (abs[1].toLowerCase() !== sw.repo.toLowerCase()) return null;
      file = abs[2];
      frag = abs[3] ?? "";
    } else {
      if (/^(https?:\/\/|mailto:|#|data:)/.test(href)) return null;
      const hash = href.indexOf("#");
      const pathPart = (hash >= 0 ? href.slice(0, hash) : href).replace(/^\.\//, "").replace(/^\//, "");
      if (pathPart.includes("/")) return null;
      file = pathPart;
      frag = hash >= 0 ? href.slice(hash + 1) : "";
    }
    if (!README_RE.test(file)) return null;
    const target = /_fa|-fa/i.test(file) ? `/fa/project/${sw.slug}` : `/project/${sw.slug}`;
    return frag ? `${target}#${headingSlug(frag)}` : target;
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
      // A link to one of the repo's own README files is the language
      // switch inside the README itself: it must stay ON-SITE, on the
      // project page in the matching language — never the GitHub blob.
      // Relative (README.md, ./README_fa.md, …) and absolute blob URLs
      // (github.com/<owner>/<repo>/blob/<branch>/README*.md) both map.
      // A #fragment is kept, normalized like a heading id so it lands.
      // Every other relative link (LICENSE, docs/*.md, …) still goes to
      // the blob, and images are untouched (handled above).
      const sw = readmeTarget(href);
      if (sw) return `<a href="${sw}">${text}</a>`;
      // A #fragment is normalized exactly like a heading id (headingSlug),
      // so TOC links containing a ZWNJ still land on their heading.
      const frag = href.startsWith("#") ? `#${headingSlug(href.slice(1))}` : href;
      const r = resolve(frag, base?.linkBase);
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
    const fence = line.match(/^( {0,3})```(\w*)\s*$/);
    if (fence) {
      // CommonMark: up to N spaces of indentation are removed from each
      // content line, where N is the opening fence's own indent.
      const indent = fence[1].length;
      const dedent = new RegExp(`^ {0,${indent}}`);
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^ {0,3}```/.test(lines[i])) { buf.push(lines[i].replace(dedent, "")); i++; }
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
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,3}\s| {0,3}```|\s*[-*]\s|\s*\d+[.)]\s|>\s?|\s*\|)/.test(lines[i])) { para.push(lines[i]); i++; }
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

// The first raster image in a README, resolved to an absolute URL — used
// as the page's og:image. Relative URLs resolve against the repo's raw
// base, exactly like renderMarkdown's image resolver. SVGs are excluded:
// most README "images" are badges or diagrams, and an SVG cannot be an
// OG image, so those pages fall back to the default /og.png.
function firstReadmeImage(md: string | null | undefined, imgBase?: string): string | null {
  if (!md || !imgBase) return null;
  // Scan every image, not just the first: an SVG first image (badge,
  // diagram) must not hide a raster image further down.
  for (const m of md.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    let src = m[1];
    if (!/^https?:\/\//.test(src)) {
      try { src = new URL(src.replace(/^\//, ""), imgBase).href; } catch { continue; }
    }
    if (!/^https?:\/\//.test(src)) continue;
    if (!/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(src)) continue;
    return src;
  }
  return null;
}

// One shared base for a repo's README: raw (images) + blob (links).
// Used by projectHtml() and by the project route's og:image lookup.
// readmeSwitch gives renderMarkdown the project context it needs to
// keep the README's own language-switch links on-site (see readmeTarget);
// gist rendering passes no readmeSwitch and is unaffected.
function readmeBase(p: Project): { imgBase: string; linkBase: string; readmeSwitch: { slug: string; repo: string } } {
  return {
    imgBase: `https://raw.githubusercontent.com/erffanhub-00/${p.name}/main/`,
    linkBase: `https://github.com/erffanhub-00/${p.name}/blob/main/`,
    readmeSwitch: { slug: p.slug, repo: p.name },
  };
}

// Shared list controls script: search (normalized, same rules as
// normalizeSearch in ./lib), language/filter selects, sort, result count
// (aria-live) and URL query sync (?q=&lang=&sort=) so a filtered view is
// shareable. Cards carry data-* attributes; sections hide when empty.
const FILTER_SCRIPT = `<script>
function normQ(s){return (s||'').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/[ً-ٰٟـ‌]/g,'').replace(/\\s+/g,' ').trim()}
function applyFilters(){
  const q=normQ(document.getElementById('filter')?.value||'');
  const lang=document.getElementById('lang-filter')?.value||'';
  const sort=document.getElementById('sort')?.value||'curated';
  const live=document.getElementById('f-live')?.checked;
  const dl=document.getElementById('f-download')?.checked;
  let n=0;
  document.querySelectorAll('.card[data-search]').forEach(c=>{
    let show=(!q||c.dataset.search.includes(q))&&(!lang||c.dataset.lang===lang)
      &&(!live||c.dataset.live==='1')&&(!dl||c.dataset.download==='1');
    c.style.display=show?'':'none'; if(show)n++;
  });
  document.querySelectorAll('[data-section]').forEach(sec=>{
    const any=[...sec.querySelectorAll('.card[data-search]')].some(c=>c.style.display!=='none');
    sec.style.display=any?'':'none';
    const grid=sec.querySelector('.grid'); if(!grid)return;
    const cards=[...grid.children];
    cards.sort((a,b)=>{
      if(sort==='updated')return (b.dataset.updated||'').localeCompare(a.dataset.updated||'');
      if(sort==='stars')return (+b.dataset.stars||0)-(+a.dataset.stars||0);
      if(sort==='name')return (a.dataset.title||'').localeCompare(b.dataset.title||'');
      return (+a.dataset.order||100)-(+b.dataset.order||100)||(b.dataset.updated||'').localeCompare(a.dataset.updated||'');
    });
    cards.forEach(c=>grid.appendChild(c));
  });
  const nr=document.getElementById('no-results'); if(nr)nr.hidden=n>0;
  const rc=document.getElementById('result-count'); if(rc)rc.textContent=n+' '+rc.dataset.label;
  const params=new URLSearchParams(location.search);
  const set=(k,v)=>{if(v)params.set(k,v);else params.delete(k)};
  set('q',document.getElementById('filter')?.value.trim()||'');
  set('lang',lang); set('sort',sort==='curated'?'':sort);
  history.replaceState(null,'',location.pathname+(params.toString()?'?'+params.toString():''));
}
function clearFilters(){['filter'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});
  ['lang-filter'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});
  ['f-live','f-download'].forEach(id=>{const e=document.getElementById(id);if(e)e.checked=false});
  const so=document.getElementById('sort'); if(so)so.value='curated'; applyFilters();}
(function(){const p=new URLSearchParams(location.search);
  const f=document.getElementById('filter'); if(f&&p.get('q'))f.value=p.get('q');
  const l=document.getElementById('lang-filter'); if(l&&p.get('lang'))l.value=p.get('lang');
  const so=document.getElementById('sort'); if(so&&p.get('sort'))so.value=p.get('sort');
  if(f||l||so)applyFilters();})();
</script>`;

function updatedTag(lang: Lang, iso: string): string {
  return `<span class="tag">${T[lang].updated}: <time datetime="${esc(iso)}" title="${esc(iso)}">${esc(formatLocaleDate(lang, iso))}</time></span>`;
}

function projectCard(lang: Lang, p: Project, i: number): string {
  const t = T[lang];
  const readme = lang === "fa" ? p.readmeFa : p.readmeEn;
  const otherReadme = lang === "fa" ? p.readmeEn : p.readmeFa;
  const desc = readmeSnippet(readme) || readmeSnippet(otherReadme) || (lang === "fa" ? p.descriptionFa : p.descriptionEn);
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  const tile = (p.language || p.name).slice(0, 2).toUpperCase();
  const search = normalizeSearch([p.name, p.descriptionEn, p.descriptionFa, desc, p.language ?? "", p.noteEn ?? "", p.noteFa ?? ""].join(" "));
  const firstAsset = p.release?.assets[0];
  return `<article class="card" data-search="${esc(search)}" data-lang="${esc(p.language ?? "")}" data-title="${esc(p.name.toLowerCase())}" data-updated="${esc(p.updated)}" data-stars="${p.stars}" data-order="${p.sortOrder}" data-live="${p.liveUrl ? 1 : 0}" data-download="${p.release ? 1 : 0}" style="animation-delay:${Math.min(i * 60, 480)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(p.slug)}">${esc(tile)}</span><div><h3><a href="${prefix(lang)}/project/${p.slug}" style="color:inherit">${esc(p.name)}</a></h3></div></div>
<p class="desc">${esc(desc)}</p><p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}${updatedTag(lang, p.updated)}${p.release ? `<span class="tag">${esc(p.release.tag)}</span>` : ""}<span class="tag">★ ${p.stars}</span>${note ? `<span class="badge">${esc(note)}</span>` : ""}</p>
<p class="quick">${p.liveUrl && isSafeWebUrl(p.liveUrl) ? `<a class="btn" href="${esc(p.liveUrl)}">${t.live} ↗</a> ` : ""}${p.release && firstAsset ? `<a class="btn" href="${esc(directDownload(p.name, p.release.tag, firstAsset.name))}">${t.download} ${esc(p.release.tag)} ↓</a> ` : ""}<a class="btn" href="${esc(p.repoUrl)}">${t.source} ↗</a></p></article>`;
}

function gistCard(lang: Lang, g: Gist, i: number): string {
  const t = T[lang];
  const tile = (g.description || "G").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "G";
  const langs = gistLangs(g);
  const href = langs === "both" ? `${prefix(lang)}/gist/${g.id}` : gistCanonicalPath(g);
  const badge = langs === "both" ? t.langBoth : langs === "fa" ? t.langFa : t.langEn;
  const topics = gistTopics(g.description, g.files);
  const search = normalizeSearch([g.description, ...g.files, ...topics].join(" "));
  return `<article class="card" data-search="${esc(search)}" data-lang="${langs}" data-title="${esc(g.description.toLowerCase())}" data-updated="${esc(g.updated)}" data-stars="0" data-order="${g.sortOrder ?? 100}" data-live="0" data-download="0" style="animation-delay:${Math.min(i * 60, 480)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(g.id)}">${esc(tile)}</span><div><h3><a href="${href}" style="color:inherit">${esc(g.description)}</a></h3></div></div>
<p><span class="tag">${esc(badge)}</span><span class="tag">${g.files.length} ${t.files}</span>${updatedTag(lang, g.updated)}${topics.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</p>
<p class="quick"><a class="btn" href="${esc(g.url)}">Gist ↗</a></p></article>`;
}


// ---------- community feed (Telegram posts + tweets on the site) ----------
// Registered via the bridge bot (Erfan forwards/sends a post or tweet
// link to @erffan_atlas_bot, Atlas registers it) or the admin Community
// tab. Cards are native jellykit; each links to the exact original post.
interface CommunityPost {
  id: number; source: "telegram" | "twitter"; title: string; body: string;
  shelf: string; url: string; created_at: number; hidden: number;
}

const SHELVES: Record<string, { emoji: string; color: string }> = {
  Learn: { emoji: "📚", color: "#B8C6FF" },
  CheatSheet: { emoji: "⌨️", color: "#E3C6FF" },
  Tools: { emoji: "🧰", color: "#B8E6B8" },
  Help: { emoji: "💬", color: "#FFE3B8" },
  Showcase: { emoji: "🚀", color: "#FADD7C" },
};

async function loadCommunityPosts(env: Env, includeHidden = false): Promise<CommunityPost[]> {
  if (!env.DB) return [];
  try {
    const r = await env.DB.prepare(
      `SELECT id, source, title, body, shelf, url, created_at, hidden FROM community_posts ${includeHidden ? "" : "WHERE hidden=0"} ORDER BY created_at DESC, id DESC LIMIT 200`).all();
    return r.results as unknown as CommunityPost[];
  } catch { return []; }
}

function communityCard(lang: Lang, post: CommunityPost, i: number): string {
  const t = T[lang];
  const shelf = SHELVES[post.shelf];
  const sourceLabel = post.source === "telegram" ? t.sourceTelegram : t.sourceTwitter;
  const tile = post.source === "telegram" ? "TG" : "X";
  const tileBg = shelf ? shelf.color : tileColor(post.url);
  const date = new Date(post.created_at).toISOString().slice(0, 10);
  return `<article class="card" style="animation-delay:${Math.min(i * 60, 480)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileBg}">${tile}</span><div><h3><a href="${esc(post.url)}" style="color:inherit">${esc(post.title || sourceLabel)}</a></h3></div></div>
${post.body ? `<p class="desc">${esc(post.body)}</p>` : ""}
<p>${shelf ? `<span class="tag" style="background:${shelf.color}">${shelf.emoji} #${esc(post.shelf)}</span>` : ""}<span class="tag">${esc(sourceLabel)}</span><span class="tag"><time datetime="${date}">${esc(formatLocaleDate(lang, date))}</time></span></p>
<p class="quick"><a class="btn" href="${esc(post.url)}">${t.viewPost} ↗</a></p></article>`;
}

function communityHtml(lang: Lang, posts: CommunityPost[]): string {
  const t = T[lang];
  return `<div class="section-head" style="margin-top:0"><h2>${t.community}</h2></div>
<p class="lead">${t.communityLead}</p>
<p><a class="btn primary" href="https://t.me/erffan_hub">${t.joinChannel} ↗</a> <a class="btn" href="https://t.me/erffanhub">${t.joinGroup} ↗</a> <a class="btn" href="https://x.com/Erffanhub_00">X ↗</a></p>
${posts.length ? `<div class="grid">${posts.map((post, i) => communityCard(lang, post, i)).join("")}</div>` : `<p class="empty">${t.communityEmpty}</p>`}`;
}

function homeHtml(lang: Lang, projects: Project[], gists: Gist[], settings: Record<string, string>, community: CommunityPost[] = []): string {
  const t = T[lang];
  const visible = projects.filter((p) => !p.hidden);
  const tagline = settings[`hero_tagline_${lang}`] || t.tagline;
  const sub = settings[`hero_sub_${lang}`] || t.sub;
  const featured = visible.filter((p) => p.featured).slice(0, 6);
  const downloads = visible.filter((p) => p.release)
    .sort((a, b) => (a.release!.published < b.release!.published ? 1 : -1)).slice(0, 4);
  const newestGists = [...gists].sort((a, b) => (a.updated < b.updated ? 1 : -1)).slice(0, 3);
  const savedSkills = (settings[`skills_${lang}`] || "").split(",").map((s) => s.trim()).filter(Boolean);
  const skills = (savedSkills.length > 0 ? savedSkills : (lang === "fa" ? SKILLS_FA : SKILLS_EN)).slice(0, 8);
  return `<section class="hero"><div><p class="eyebrow">Erfan Hub · ${lang === "fa" ? "پورتفولیو" : "Portfolio"}</p>
<h1>${esc(tagline)}</h1><p class="lead">${esc(sub)}</p>
<p>${esc(settings[`about_${lang}`] || t.aboutText)}</p>
<p><a class="btn primary" href="${prefix(lang)}/projects">${t.viewAllProjects} →</a> <a class="btn" href="${prefix(lang)}/contact">${t.contact}</a></p></div>
<div class="hero-panel"><span class="eyebrow">Erfan Hub · ${lang === "fa" ? "آمار" : "At a glance"}</span><b>${visible.length} ${t.projects} · ${gists.length} ${t.gists}</b>
<p style="color:#111;margin:10px 0">${lang === "fa" ? "همه پروژه‌ها متن‌باز‌اند؛ کد و دانلود مستقیم، بدون ثبت‌نام." : "Everything is open source — code and direct downloads, no sign-up."}</p></div></section>
${featured.length ? `<div class="section-head"><h2>${t.featured}</h2></div><div class="grid">${featured.map((p, i) => projectCard(lang, p, i)).join("")}</div>` : ""}
${downloads.length ? `<div class="section-head"><h2>${t.latestDownloads}</h2></div><div class="grid">${downloads.map((p) => `<article class="card"><h3><a href="${prefix(lang)}/project/${p.slug}#downloads" style="color:inherit">${esc(p.name)} ${esc(p.release!.tag)}</a></h3><p>${updatedTag(lang, p.release!.published.slice(0, 10))}</p><p class="quick">${p.release!.assets[0] ? `<a class="btn" href="${esc(directDownload(p.name, p.release!.tag, p.release!.assets[0].name))}">${t.download} ↓</a>` : ""}</p></article>`).join("")}</div>` : ""}
${newestGists.length ? `<div class="section-head"><h2>${t.newestGists}</h2></div><div class="grid">${newestGists.map((g, i) => gistCard(lang, g, i)).join("")}</div><p><a class="btn" href="${prefix(lang)}/gists">${t.viewAllGists} →</a></p>` : ""}
${community.length ? `<div class="section-head"><h2>${t.latestCommunity}</h2></div><div class="grid">${community.slice(0, 3).map((post, i) => communityCard(lang, post, i)).join("")}</div><p><a class="btn" href="${prefix(lang)}/community">${t.viewCommunity} →</a></p>` : ""}
<div class="section-head"><h2>${t.skills}</h2></div><p>${skills.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</p>
<div class="card" style="margin-top:32px"><h2 style="margin-top:0">${t.contact}</h2><p>${t.contactCta}</p><p><a class="btn primary" href="${prefix(lang)}/contact">${t.contactFormTitle} →</a></p></div>`;
}

function listControls(lang: Lang, kind: "projects" | "gists", languages: string[]): string {
  const t = T[lang];
  const langOptions = kind === "projects"
    ? languages.map((l) => `<option value="${esc(l)}">${esc(l)}</option>`).join("")
    : `<option value="fa">${t.langFa}</option><option value="en">${t.langEn}</option><option value="both">${t.langBoth}</option>`;
  return `<div class="controls" role="search">
<label>${kind === "projects" ? t.searchProjects : t.searchGists}<input class="search" id="filter" type="search" aria-label="${kind === "projects" ? t.searchProjects : t.searchGists}" placeholder="${kind === "projects" ? t.searchProjects : t.searchGists}" oninput="applyFilters()"></label>
<label>${t.language}<select id="lang-filter" aria-label="${t.language}" onchange="applyFilters()"><option value="">${t.allLanguages}</option>${langOptions}</select></label>
<label>${t.sortBy}<select id="sort" aria-label="${t.sortBy}" onchange="applyFilters()"><option value="curated">${t.sortCurated}</option><option value="updated">${t.sortUpdated}</option>${kind === "projects" ? `<option value="stars">${t.sortStars}</option>` : ""}<option value="name">${t.sortName}</option></select></label>
${kind === "projects" ? `<label class="check"><input type="checkbox" id="f-live" onchange="applyFilters()"> ${t.hasLive}</label><label class="check"><input type="checkbox" id="f-download" onchange="applyFilters()"> ${t.hasDownload}</label>` : ""}
<button class="btn" type="button" onclick="clearFilters()">${t.clearSearch}</button>
<span id="result-count" aria-live="polite" data-label="${t.results}"></span></div>
<p class="empty" id="no-results" hidden>${t.noResults} <button class="btn" type="button" onclick="clearFilters()">${t.clearSearch}</button></p>`;
}

function projectsHtml(lang: Lang, projects: Project[]): string {
  const t = T[lang];
  const visible = projects.filter((p) => !p.hidden);
  if (visible.length === 0) {
    return `<div class="section-head" style="margin-top:0"><h2>${t.projects}</h2></div>
<p class="empty">${lang === "fa" ? "هنوز پروژه‌ای برای نمایش نیست." : "No projects to show yet."}</p>`;
  }
  const languages = [...new Set(visible.map((p) => p.language).filter((x): x is string => !!x))].sort();
  return `<div class="section-head" style="margin-top:0"><h2>${t.projects}</h2></div>
${listControls(lang, "projects", languages)}
<section data-section><div class="grid">${visible.map((p, i) => projectCard(lang, p, i)).join("")}</div></section>${FILTER_SCRIPT}`;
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

function contactHtml(lang: Lang, socials: { name: string; url: string }[] = SOCIALS, form?: { error?: string; name?: string; contact?: string; message?: string }): string {
  const t = T[lang];
  const f = form ?? {};
  return `<div class="section-head" style="margin-top:0"><h2>${t.contact}</h2></div>
<div class="grid">${socials.map((s, i) => `<article class="card" style="animation-delay:${Math.min(i * 60, 300)}ms"><div class="card-top"><span class="icon-tile" style="background:${tileColor(s.name)}">${esc(s.name.slice(0, 2).toUpperCase())}</span><div><h3>${esc(s.name)}</h3></div></div>
<p><a class="btn" href="${esc(s.url)}">${esc(s.url.replace("https://", ""))} ↗</a></p></article>`).join("")}</div>
<div class="card" style="margin-top:24px"><h2 style="margin-top:0">${t.contactFormTitle}</h2>
${f.error ? `<p style="color:#c00">${esc(f.error)}</p>` : ""}
<form method="post" action="${prefix(lang)}/contact/message">
<label>${t.contactFormName}<input name="name" required maxlength="100" value="${esc(f.name ?? "")}"></label>
<label>${t.contactFormContact}<input name="contact" required maxlength="200" placeholder="${esc(t.contactFormContactPh)}" value="${esc(f.contact ?? "")}"></label>
<label>${t.contactFormMessage}<textarea name="message" required rows="5" maxlength="5000">${esc(f.message ?? "")}</textarea></label>
<p class="hp"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></p>
<button class="btn primary" type="submit">${t.contactFormSend}</button></form></div>`;
}

function breadcrumbs(lang: Lang, section: string, sectionHref: string, current: string): string {
  const t = T[lang];
  return `<nav class="breadcrumbs" aria-label="${t.breadcrumb}"><a href="${prefix(lang) || "/"}">${t.home}</a> <span aria-hidden="true">/</span> <a href="${sectionHref}">${section}</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(current)}</span></nav>`;
}

function projectHtml(lang: Lang, p: Project): string {
  const t = T[lang];
  const readme = lang === "fa" ? p.readmeFa : p.readmeEn;
  const otherReadme = lang === "fa" ? p.readmeEn : p.readmeFa;
  const note = lang === "fa" ? p.noteFa : p.noteEn;
  const shownLang: Lang = readme ? lang : otherReadme ? otherLang(lang) : lang;
  const showingFa = shownLang === "fa";
  const base = readmeBase(p);
  const desc = readmeSnippet(readme) || readmeSnippet(otherReadme) || (lang === "fa" ? p.descriptionFa : p.descriptionEn);
  const readmeHtml = readme
    ? renderMarkdown(readme, base)
    : otherReadme
      ? `<p class="muted">${fallbackNotice(lang, shownLang)}</p>` + renderMarkdown(otherReadme, base)
      : `<p>${esc(lang === "fa" ? p.descriptionFa : p.descriptionEn)}</p><p class="muted">${lang === "fa" ? "README هنوز همگام نشده است." : "README not synced yet."}</p>`;
  const rel = p.release;
  const platformLabel: Record<string, string> = { windows: "Windows", macos: "macOS", linux: "Linux", other: lang === "fa" ? "سایر" : "Other", checksums: "SHA256SUMS" };
  // Release downloads go at the END of the page, after the README.
  // No release = no card at all; nothing to announce.
  const releaseHtml = rel
    ? `<div class="card" id="downloads" style="margin-top:24px"><h2 style="margin-top:0">${t.latest} — ${esc(rel.tag)}</h2><p class="muted">${t.updated}: <time datetime="${esc(rel.published.slice(0, 10))}">${esc(formatLocaleDate(lang, rel.published.slice(0, 10)))}</time></p>
${groupAssets(rel.assets).map((g) => `<h3>${platformLabel[g.platform]}</h3><div class="table-wrap"><table><tr><th scope="col">${t.file}</th><th scope="col">${t.size}</th><th scope="col"></th></tr>${g.assets.map((a) => `<tr><td>${esc(a.name)}</td><td>${a.sizeMB} MB</td><td><a class="btn" href="${esc(directDownload(p.name, rel.tag, a.name))}">${t.download} ↓</a></td></tr>`).join("")}</table></div>`).join("")}</div>`
    : "";
  return `${breadcrumbs(lang, t.projects, `${prefix(lang)}/projects`, p.name)}
<header><h1>${esc(p.name)}</h1><p class="lead">${esc(desc)}</p>
<p>${p.language ? `<span class="tag">${esc(p.language)}</span>` : ""}${updatedTag(lang, p.updated)}<span class="tag">★ ${p.stars} ${t.stars}</span>${rel ? `<span class="tag">${esc(rel.tag)}</span>` : ""}${note ? `<span class="badge">${esc(note)}</span>` : ""}</p>
<p>${p.liveUrl && isSafeWebUrl(p.liveUrl) ? `<a class="btn primary" href="${esc(p.liveUrl)}">${t.live} ↗</a> ` : ""}${rel ? `<a class="btn" href="#downloads">${t.downloadLatest} ${esc(rel.tag)} ↓</a> ` : ""}<a class="btn" href="${esc(p.repoUrl)}">${t.source} ↗</a> <a class="btn" href="${esc(p.repoUrl)}/releases">${t.allReleases} ↗</a></p></header>
<div class="readme" dir="${showingFa ? "rtl" : "ltr"}">${readmeHtml}</div>
${releaseHtml}`;
}

function gistsHtml(lang: Lang, gists: Gist[]): string {
  const t = T[lang];
  if (gists.length === 0) {
    return `<div class="section-head" style="margin-top:0"><h2>${t.gists}</h2></div>
<p class="empty">${lang === "fa" ? "هنوز گیستی برای نمایش نیست." : "No gists to show yet."}</p>`;
  }
  const topics = [...new Set(gists.flatMap((g) => gistTopics(g.description, g.files)))];
  const lead = lang === "fa"
    ? `${gists.length} ${t.gistLead}${topics.length ? ` — ${topics.join("، ")}` : ""}.`
    : `${gists.length} ${t.gistLead}${topics.length ? ` — ${topics.join(", ")}` : ""}.`;
  return `<div class="section-head" style="margin-top:0"><h2>${t.gists}</h2></div><p class="lead">${esc(lead)}</p>
${listControls(lang, "gists", [])}
<section data-section><div class="grid">${gists.map((g, i) => gistCard(lang, g, i)).join("")}</div></section>${FILTER_SCRIPT}`;
}

// Gist reader: file tabs (aria-selected) are how the reader picks a
// file/language — no separate language button. Actions: copy raw text
// + original gist. Prev/next in curated order. Single-language
// canonical model preserved.
function gistDetailHtml(lang: Lang, g: Gist, selectedFile: string | null, neighbors?: { prev?: Gist; next?: Gist }): string {
  const t = T[lang];
  const fa = lang === "fa";
  const contents = g.contents ?? {};
  const pick = (suffix: string) => g.files.find((f) => f.toLowerCase().includes(suffix));
  const langFile = fa ? (pick("-fa") || pick("_fa")) : (pick("-en") || pick("_en"));
  const file = (selectedFile && g.files.includes(selectedFile)) ? selectedFile : (langFile || g.files[0] || "");
  const content = contents[file];
  const fileL = fileLang(file, content);
  const contentDir = fileL === "fa" ? "rtl" : fileL === "en" ? "ltr" : (fa ? "rtl" : "ltr");
  const langs = gistLangs(g);
  const onlyNote = langs === "both" ? "" : `<p class="muted">${langs === "fa" ? "فقط به فارسی" : "Only available in English"}</p>`;
  const raw = g.rawUrls?.[file] || "";
  const base = raw ? { imgBase: raw.slice(0, raw.lastIndexOf("/") + 1), linkBase: raw.slice(0, raw.lastIndexOf("/") + 1) } : undefined;
  const copyScript = content ? `<script>function copyRaw(btn){navigator.clipboard.writeText(document.getElementById('gist-raw').textContent).then(()=>{btn.textContent='${t.copied}'})}</script><pre id="gist-raw" hidden>${esc(content)}</pre>` : "";
  const neighborLink = (x: Gist | undefined, label: string) => x
    ? `<a class="btn" href="${gistLangs(x) === "both" ? `${prefix(lang)}/gist/${x.id}` : gistCanonicalPath(x)}">${label}: ${esc(x.description)}</a>` : "";
  return `${breadcrumbs(lang, t.gists, `${prefix(lang)}/gists`, g.description)}
<h1>${esc(g.description)}</h1>
${onlyNote}<p><span class="tag">${g.files.length} ${t.files}</span>${updatedTag(lang, g.updated)}</p>
<div class="tabs" role="tablist" aria-label="${t.files}">${g.files.map((f) => `<a role="tab" aria-selected="${f === file}" class="${f === file ? "active" : ""}" href="${prefix(lang)}/gist/${g.id}?file=${encodeURIComponent(f)}">${esc(f)}</a>`).join("")}</div>
<p>${content ? `<button class="btn" type="button" onclick="copyRaw(this)">${t.copyRaw}</button> ` : ""}<a class="btn" href="${esc(g.url)}">${t.originalGist} ↗</a></p>
${content ? `<div class="readme" dir="${contentDir}">${renderMarkdown(content, base)}</div>` : `<p class="muted">${fa ? "متن این گیست هنوز همگام نشده — از لینک اصلی بخوان." : "This gist's text has not synced yet — read it at the original link."}</p>`}
${copyScript}
<p class="row">${neighborLink(neighbors?.prev, t.prevGist)}${neighborLink(neighbors?.next, t.nextGist)}</p>`;
}

// ---------- auth ----------
// Sessions live in D1 and expire after 24 hours. Stale ones are deleted
// when found. Without a DB there is no session store, so auth fails closed.
const SESSION_MAX_AGE = 24 * 60 * 60 * 1000;
const COOKIE_MAX_AGE = 24 * 60 * 60;

// Admin login rate limit: 5 failed attempts from one IP, then a 15-minute
// lockout. Stored in D1 (login_attempts); a missing table never breaks
// login — every access is wrapped in try/catch.
const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

function timingSafeEqual(a: string, b: string): boolean {
  // Callers pass equal-length hex digests (hash-then-compare), so length
  // never leaks and the loop always runs full width.
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i % a.length) || 0) ^ (b.charCodeAt(i % b.length) || 0);
  return diff === 0;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getSessionToken(req: Request): string | null {
  const m = req.headers.get("Cookie")?.match(/(?:^|;\s*)session=([^;]+)/);
  if (!m) return null;
  // A malformed cookie (e.g. session=%) must never 500 the Worker:
  // decodeURIComponent throws URIError on a lone %.
  try { return decodeURIComponent(m[1]); } catch { return null; }
}

// Sessions are stored as SHA-256(token) only (S2): a D1 leak yields no
// usable cookie. Existing plaintext sessions are invalidated by this
// change — the admin simply logs in again.
async function isAuthed(req: Request, env: Env): Promise<boolean> {
  const tok = getSessionToken(req);
  if (!tok || !env.DB) return false;
  try {
    const hash = await sha256Hex(tok);
    const row = await env.DB.prepare("SELECT created_at FROM sessions WHERE token=?").bind(hash).first() as { created_at: number } | null;
    if (!row) return false;
    if (Date.now() - row.created_at > SESSION_MAX_AGE) {
      await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(hash).run().catch(() => undefined);
      return false;
    }
    return true;
  } catch { return false; }
}

async function createSession(env: Env): Promise<string | null> {
  if (!env.DB) return null;
  const tok = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  try {
    // Single admin: a fresh login invalidates every other session and
    // purges expired rows.
    await env.DB.prepare("DELETE FROM sessions WHERE created_at < ?").bind(Date.now() - SESSION_MAX_AGE).run();
    await env.DB.prepare("DELETE FROM sessions").run();
    await env.DB.prepare("INSERT INTO sessions (token, created_at) VALUES (?, ?)").bind(await sha256Hex(tok), Date.now()).run();
  } catch { return null; }
  return tok;
}

// ---- CSRF (S1): per-session token derived from the session token, plus
// an Origin/Referer same-origin check on every admin POST (login too).
async function csrfToken(req: Request): Promise<string> {
  const tok = getSessionToken(req);
  return tok ? sha256Hex(tok + ":csrf") : "";
}
function csrfField(token: string): string {
  return `<input type="hidden" name="csrf" value="${esc(token)}">`;
}
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("Origin");
  const referer = req.headers.get("Referer");
  const self = new URL(req.url).origin;
  if (origin) return origin === self;
  if (referer) { try { return new URL(referer).origin === self; } catch { return false; } }
  return false; // browsers send Origin on POST; absence is not trusted
}
// Body size cap checked before parsing (S8). Missing Content-Length is
// allowed (chunked) but the parsed fields are still length-checked.
function bodyTooLarge(req: Request, maxBytes: number): boolean {
  const len = Number(req.headers.get("Content-Length") ?? 0);
  return Number.isFinite(len) && len > maxBytes;
}
// Verifies Origin + CSRF token and returns the parsed form (handlers must
// reuse it — the body can only be read once), or null to reject.
async function verifiedAdminForm(req: Request, maxBytes = 65536): Promise<FormData | null> {
  if (!sameOrigin(req) || bodyTooLarge(req, maxBytes)) return null;
  let form: FormData;
  try { form = await req.formData(); } catch { return null; }
  const sent = String(form.get("csrf") ?? "");
  const expected = await csrfToken(req);
  if (!expected || !timingSafeEqual(await sha256Hex(sent), await sha256Hex(expected))) return null;
  return form;
}

// ---------- admin ----------
// One page, no sidebar, no dashboard, no edit page. English only.
// Header: Sync now / View site / Logout. Tabs: Projects / Gists / Settings.
// Contact-form validation (server-side is authoritative).
// Accepted contact values, after trimming: a valid email, a Telegram
// @username (5–32 chars after @, starts with a letter), a Telegram link
// (t.me/username or https://t.me/username), or a numeric Telegram user ID
// (5–19 digits). Max 200 chars. Anything else is rejected.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TG_USER_RE = /^@[A-Za-z][A-Za-z0-9_]{4,31}$/;
const TG_LINK_RE = /^(?:https:\/\/)?t\.me\/([A-Za-z][A-Za-z0-9_]{4,31})$/;
const TG_ID_RE = /^\d{5,19}$/;
function isValidContact(contact: string): boolean {
  if (contact.length === 0 || contact.length > 200) return false;
  return EMAIL_RE.test(contact) || TG_USER_RE.test(contact) || TG_LINK_RE.test(contact) || TG_ID_RE.test(contact);
}
// A name must be 2–100 chars, contain at least one Unicode letter, contain
// no URL, and must not itself be a valid contact value.
function isValidName(name: string): boolean {
  if (name.length < 2 || name.length > 100) return false;
  if (!/\p{L}/u.test(name)) return false;
  if (/https?:\/\/|www\./i.test(name)) return false;
  if (isValidContact(name)) return false;
  return true;
}

// The client IP for rate limits: Cloudflare's header only, else "unknown".
function clientIp(req: Request): string {
  // CF-Connecting-IP only (S3): X-Forwarded-For is client-spoofable and
  // must never reset a rate limit.
  const cf = req.headers.get("CF-Connecting-IP");
  return cf ? cf.trim() : "unknown";
}

type AdminTab = "projects" | "gists" | "community" | "settings" | "stats" | "messages";

function adminLayout(title: string, body: string): string {
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${esc(title)} — Erfan Hub</title><style>${CSS}</style>
<script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch(e){}</script>
</head><body><a class="skip-link" href="#main">Skip to content</a><main class="admin-page" id="main">${body}</main></body></html>`;
}

function adminLoginHtml(disabled: boolean, error = ""): string {
  return `<div class="card" style="max-width:420px;margin:40px auto"><h1 style="font-size:26px;margin-top:0">Admin</h1>${error ? `<p style="color:#c00">${esc(error)}</p>` : ""}
${disabled ? `<p>This site has no admin password set yet. Set it with <code>wrangler secret put ADMIN_PASSWORD</code>, then log in here.</p>`
: `<form method="post" action="/admin/login"><label>Password<input type="password" name="password" required></label><button class="btn primary" type="submit">Log in</button></form>`}</div>`;
}

function adminHeader(tab: AdminTab, notice = "", unreadMessages = 0, csrf = ""): string {
  const tabLink = (key: AdminTab, label: string) =>
    `<a class="${tab === key ? "active" : ""}" href="/admin?tab=${key}">${label}</a>`;
  return `<div class="admin-header">
<a class="logo" href="/"><img src="/favicon.svg" alt="Erfan Hub" width="28" height="28">ERFAN HUB · ADMIN</a>
<span class="admin-actions">
<form method="post" action="/admin/sync">${csrfField(csrf)}<button class="btn" type="submit">Sync now</button></form>
<a class="btn" href="/">View site</a>
<form method="post" action="/admin/logout">${csrfField(csrf)}<button class="btn" type="submit">Logout</button></form>
</span></div>
<nav class="tabs">${tabLink("projects", "Projects")}${tabLink("gists", "Gists")}${tabLink("community", "Community")}${tabLink("settings", "Settings")}${tabLink("stats", "Stats")}${tabLink("messages", unreadMessages > 0 ? `Messages (${unreadMessages})` : "Messages")}</nav>
${notice ? `<div class="card admin-notice"><b>${esc(notice)}</b></div>` : ""}`;
}

function adminProjectCard(p: Project, csrf = "", index = 0, total = 1): string {
  const tile = (p.language || p.name).slice(0, 2).toUpperCase();
  const moveBtn = (dir: "up" | "down", label: string, disabled: boolean) =>
    `<form method="post" action="/admin/projects/${p.slug}/move">${csrfField(csrf)}<input type="hidden" name="dir" value="${dir}"><button class="btn" type="submit" aria-label="Move ${dir}" ${disabled ? "disabled" : ""}>${label}</button></form>`;
  return `<article class="card" id="p-${p.slug}"><div class="row" style="justify-content:space-between"><span class="badge">#${index + 1}</span><span class="row">${moveBtn("up", "↑", index === 0)}${moveBtn("down", "↓", index === total - 1)}</span></div>
<div class="card-top"><span class="icon-tile" style="background:${tileColor(p.slug)}">${esc(tile)}</span><div><h3>${esc(p.name)}</h3>
<p class="muted">${p.language ? esc(p.language) + " · " : ""}★ ${p.stars} · ${p.release ? esc(p.release.tag) : "no release"} · README EN ${p.readmeEn ? "✓" : "✗"} · FA ${p.readmeFa ? "✓" : "✗"}</p></div></div>
<form method="post" action="/admin/projects/${p.slug}/save">${csrfField(csrf)}
<label class="check"><input type="checkbox" name="visible" ${p.hidden ? "" : "checked"}> Visible</label>
<label class="check"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> Featured on homepage</label>
<label>Note (EN)<input name="note_en" value="${esc(p.noteEn ?? "")}"></label>
<label>Note (FA)<input name="note_fa" value="${esc(p.noteFa ?? "")}"></label>
<label>Live URL<input name="live_url" value="${esc(p.liveUrl ?? "")}"></label>
<button class="btn primary" type="submit">Save</button></form>
<form method="post" action="/admin/projects/${p.slug}/reset" onsubmit="return confirm('Reset this project to the GitHub / seed values? Your edits will be lost.')">${csrfField(csrf)}<button class="link-btn" type="submit">Reset to default</button></form></article>`;
}

async function adminProjectsTab(env: Env, csrf = ""): Promise<string> {
  const projects = await getProjects(env);
  const gists = await getGists(env);
  const sync = await loadSyncState(env);
  const lastSync = sync && sync.syncedAt
    ? new Date(sync.syncedAt).toLocaleString("en-GB")
    : "never synced";
  const visible = projects.filter((p) => !p.hidden).length;
  return `<div class="card"><div class="row" style="justify-content:space-between"><div><b>Sync</b> — last sync: ${esc(lastSync)} · ${projects.length} projects · ${gists.length} gists</div></div>
<p class="muted">Automatic from GitHub: repos, READMEs, stars, language, releases. Yours here: show / hide, featured on the homepage, live link and note. Use ↑ ↓ on a card to move it in the projects list — positions are always 1, 2, 3, … README and release status is read-only — edit the README or release in the repo itself, then press Sync now.</p>
${env.GITHUB_TOKEN ? "" : `<p class="muted">For reliable hourly sync, set a GITHUB_TOKEN secret in Cloudflare — without it GitHub allows only 60 requests per hour.</p>`}</div>
<p class="muted">${projects.length} projects — ${visible} visible</p>
<div class="admin-grid">${projects.map((p, i) => adminProjectCard(p, csrf, i, projects.length)).join("")}</div>`;
}

async function adminGistsTab(env: Env, csrf = ""): Promise<string> {
  const hidden = await loadHiddenGistIds(env);
  const all = await getAllGists(env);
  return `<h1 style="margin-top:0">Gists</h1><p class="muted">${all.length} gists — tick Hidden to hide one from the site, then Save. Use ↑ ↓ to reorder — positions are always 1, 2, 3, …</p>
<div class="card"><form method="post" action="/admin/gists/save">${csrfField(csrf)}
${all.map((g, i) => `<div class="row" id="g-${g.id}"><span class="badge">#${i + 1}</span><label class="check" style="font-weight:400"><input type="checkbox" name="hide_${g.id}" ${hidden.has(g.id) ? "checked" : ""}> Hidden</label><span>${esc(g.description)} <span class="muted">(${esc(g.files.join(", "))})</span></span><button class="btn" type="submit" formaction="/admin/gists/${g.id}/move" name="dir" value="up" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button><button class="btn" type="submit" formaction="/admin/gists/${g.id}/move" name="dir" value="down" aria-label="Move down" ${i === all.length - 1 ? "disabled" : ""}>↓</button></div>`).join("")}
<button class="btn primary" type="submit">Save</button></form></div>`;
}


async function adminCommunityTab(env: Env, csrf = ""): Promise<string> {
  const posts = await loadCommunityPosts(env, true);
  const shelfOptions = ["", ...Object.keys(SHELVES)]
    .map((k) => `<option value="${k}">${k ? `${SHELVES[k].emoji} #${k}` : "No shelf"}</option>`).join("");
  return `<h1 style="margin-top:0">Community</h1>
<p class="muted">${posts.length} posts on the site. Register a channel post or a tweet by its exact link — or send the link to the bridge bot (@erffan_atlas_bot) and Atlas registers it. Only @erffan_hub posts and @Erffanhub_00 tweets are accepted.</p>
<div class="card"><form method="post" action="/admin/community/add">${csrfField(csrf)}
<label>Source<select name="source"><option value="telegram">Telegram channel post</option><option value="twitter">Tweet</option></select></label>
<label>Exact post link<input name="url" required placeholder="https://t.me/erffan_hub/32 or https://x.com/Erffanhub_00/status/…"></label>
<label>Title<input name="title" maxlength="200" placeholder="Short clear title"></label>
<label>Body<textarea name="body" rows="3" maxlength="1000" placeholder="One or two plain sentences"></textarea></label>
<label>Shelf<select name="shelf">${shelfOptions}</select></label>
<button class="btn primary" type="submit">Register post</button></form></div>
<div class="admin-grid" style="margin-top:16px">${posts.map((post) => `<article class="card" style="${post.hidden ? "opacity:.55" : ""}"><div class="card-top"><div><h3>${esc(post.title || post.source)}</h3>
<p class="muted">${esc(post.source)}${post.shelf ? " · #" + esc(post.shelf) : ""} · ${esc(new Date(post.created_at).toLocaleString("en-GB"))}${post.hidden ? " · hidden" : ""}<br><a href="${esc(post.url)}">${esc(post.url)}</a></p></div></div>
${post.body ? `<p>${esc(post.body)}</p>` : ""}
<div class="row"><form method="post" action="/admin/community/${post.id}/toggle">${csrfField(csrf)}<button class="btn" type="submit">${post.hidden ? "Show" : "Hide"}</button></form>
<form method="post" action="/admin/community/${post.id}/delete" onsubmit="return confirm('Delete this community card? The original post stays. ')">${csrfField(csrf)}<button class="link-btn" type="submit">Delete card</button></form></div></article>`).join("")}</div>`;
}

async function adminSettingsTab(env: Env, csrf = ""): Promise<string> {
  const s = await loadSettings(env);
  const v = (k: string, fallback: string) => esc(s[k] ?? fallback);
  return `<h1 style="margin-top:0">Settings</h1>
<div class="card"><form method="post" action="/admin/settings/save">${csrfField(csrf)}
<label>Hero tagline (EN)<input name="hero_tagline_en" value="${v("hero_tagline_en", T.en.tagline)}"></label>
<label>Hero tagline (FA)<input name="hero_tagline_fa" value="${v("hero_tagline_fa", T.fa.tagline)}"></label>
<label>Hero subtitle (EN)<textarea name="hero_sub_en" rows="2">${v("hero_sub_en", T.en.sub)}</textarea></label>
<label>Hero subtitle (FA)<textarea name="hero_sub_fa" rows="2">${v("hero_sub_fa", T.fa.sub)}</textarea></label>
<label>About (EN)<textarea name="about_en" rows="3">${v("about_en", T.en.aboutText)}</textarea></label>
<label>About (FA)<textarea name="about_fa" rows="3">${v("about_fa", T.fa.aboutText)}</textarea></label>
<label>Skills (EN, comma-separated)<textarea name="skills_en" rows="2">${v("skills_en", SKILLS_EN.join(", "))}</textarea></label>
<label>Skills (FA, comma-separated)<textarea name="skills_fa" rows="2">${v("skills_fa", SKILLS_FA.join(", "))}</textarea></label>
<h2 style="margin-top:24px">Contact — social links</h2>
<p class="muted">These links show in the footer and on the contact page.</p>
<label>GitHub<input name="social_github" value="${v("social_github_en", "https://github.com/erffanhub-00")}"></label>
<label>Gist<input name="social_gist" value="${v("social_gist_en", "https://gist.github.com/erffanhub-00")}"></label>
<label>Telegram<input name="social_telegram" value="${v("social_telegram_en", "https://t.me/erffan_hub")}"></label>
<label>X<input name="social_x" value="${v("social_x_en", "https://x.com/Erffanhub_00")}"></label>
<label>Website<input name="social_website" value="${v("social_website_en", "https://website-erffan.erffanhub.workers.dev")}"></label>
<button class="btn primary" type="submit">Save</button></form></div>
<div class="card" style="margin-top:24px"><h2 style="margin-top:0">Backup</h2>
<p class="muted">Download everything that is yours — project and gist overrides, settings, contact messages, page-view stats and community posts — as one JSON file. Importing a backup replaces the matching rows. Sessions, sync state and login attempts are never exported; sync rebuilds itself from GitHub.</p>
<p><a class="btn" href="/admin/export">Download backup (JSON)</a></p>
<form method="post" action="/admin/import" enctype="multipart/form-data" onsubmit="return confirm('Import this backup? Matching rows will be replaced with the backup values.')">${csrfField(csrf)}
<label>Import a backup file<input type="file" name="backup" accept="application/json" required></label>
<button class="btn" type="submit">Import backup</button></form></div>`;
}

// Page views, counted in recordView(): UTC days, bots included — the
// numbers are a rough read of traffic, not a filtered analytics product.
async function adminStatsTab(env: Env, csrf = ""): Promise<string> {
  const fmt = (n: number) => n.toLocaleString("en-US");
  let total = 0;
  let daily: { day: string; n: number }[] = [];
  let paths: { path: string; total: number }[] = [];
  if (env.DB) {
    try {
      const t = await env.DB.prepare("SELECT COALESCE(SUM(views), 0) AS n FROM page_views").first() as { n: number } | null;
      total = t?.n ?? 0;
      const d = await env.DB.prepare("SELECT day, SUM(views) AS n FROM page_views WHERE day >= date('now','-29 days') GROUP BY day ORDER BY day").all();
      daily = d.results as { day: string; n: number }[];
      const rows = await env.DB.prepare("SELECT path, SUM(views) AS total FROM page_views GROUP BY path ORDER BY total DESC").all();
      paths = rows.results as { path: string; total: number }[];
    } catch { /* table missing — stats stay zero */ }
  }
  const head = `<h1 style="margin-top:0">Stats</h1>
<p class="muted">UTC days, bots included — a rough read of traffic.</p>`;
  if (total === 0) return `${head}<div class="card"><p class="muted">No views recorded yet.</p></div>`;
  // Last 30 UTC days, oldest first, gaps filled with zero.
  const byDay = new Map(daily.map((r) => [r.day, r.n]));
  const days: { day: string; n: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    days.push({ day, n: byDay.get(day) ?? 0 });
  }
  const sumLast = (k: number) => days.slice(-k).reduce((a, d) => a + d.n, 0);
  const bestDay = Math.max(...days.map((d) => d.n));
  // Aggregate all-time path views: sections, projects, gists, language.
  const sections = new Map<string, number>();
  const projectViews = new Map<string, number>();
  const gistViews = new Map<string, number>();
  let en = 0, fa = 0;
  for (const r of paths) {
    const p = r.path;
    if (p === "/fa" || p.startsWith("/fa/")) fa += r.total; else en += r.total;
    const bare = p === "/fa" ? "/" : p.startsWith("/fa/") ? p.slice(3) : p;
    const section = bare === "/" ? "Home"
      : bare === "/projects" ? "Projects list"
      : bare.startsWith("/project/") ? "Project pages"
      : bare === "/gists" ? "Gists list"
      : bare.startsWith("/gist/") ? "Gist pages"
      : bare === "/community" ? "Community"
      : bare === "/skills" ? "Skills"
      : bare === "/about" ? "About"
      : bare === "/contact" ? "Contact" : "Other";
    sections.set(section, (sections.get(section) ?? 0) + r.total);
    const pm = bare.match(/^\/project\/([a-z0-9-]+)$/);
    if (pm) projectViews.set(pm[1], (projectViews.get(pm[1]) ?? 0) + r.total);
    const gm = bare.match(/^\/gist\/([a-z0-9]+)$/);
    if (gm) gistViews.set(gm[1], (gistViews.get(gm[1]) ?? 0) + r.total);
  }
  const gistNames = new Map((await getAllGists(env)).map((g) => [g.id, g.description]));
  const topOf = (m: Map<string, number>, k: number): [string, number][] =>
    [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k);
  const ranked = (items: [string, number][], empty: string) => items.length === 0
    ? `<p class="muted">${empty}</p>`
    : items.map(([label, n]) => `<div class="row" style="justify-content:space-between"><span>${esc(label)}</span><b>${fmt(n)}</b></div><div style="height:8px;background:var(--bg2);border:1px solid var(--line);margin:2px 0 10px"><div style="height:100%;width:${Math.max(2, Math.round(n / items[0][1] * 100))}%;background:var(--yellow)"></div></div>`).join("");
  const card = (label: string, n: number) =>
    `<div class="card"><b style="font-size:28px">${fmt(n)}</b><p class="muted">${label}</p></div>`;
  const pct = (n: number) => total > 0 ? Math.round(n / total * 100) : 0;
  return `${head}
<div class="grid">${card("Today", days[29].n)}${card("Yesterday", days[28].n)}${card("Last 7 days", sumLast(7))}${card("Last 30 days", sumLast(30))}${card("Total page views", total)}</div>
<div class="card" style="margin-top:16px"><h2 style="margin-top:0">Last 30 days</h2>
<div style="display:flex;align-items:flex-end;gap:2px;height:120px;border-bottom:2px solid var(--line)">${days.map((d) => `<div title="${d.day} — ${fmt(d.n)} views" style="flex:1;min-height:2px;height:${Math.max(2, Math.round(d.n / (bestDay || 1) * 100))}%;background:var(--yellow);border:1px solid var(--line);border-bottom:none"></div>`).join("")}</div>
<div class="row" style="justify-content:space-between"><span class="muted">${days[0].day}</span><span class="muted">best day: ${fmt(bestDay)} views</span><span class="muted">${days[29].day} (today)</span></div></div>
<div class="admin-grid" style="margin-top:16px">
<div class="card"><h2 style="margin-top:0">Top projects</h2>${ranked(topOf(projectViews, 10), "No project page views yet.")}</div>
<div class="card"><h2 style="margin-top:0">Top gists</h2>${ranked(topOf(gistViews, 10).map(([id, n]): [string, number] => [gistNames.get(id) || id.slice(0, 8) + "…", n]), "No gist page views yet.")}</div>
<div class="card"><h2 style="margin-top:0">Sections</h2>${ranked(topOf(sections, 10), "Nothing yet.")}</div>
<div class="card"><h2 style="margin-top:0">Language</h2>${ranked(([[`English (${pct(en)}%)`, en], [`Persian (${pct(fa)}%)`, fa]] as [string, number][]).filter(([, n]) => n > 0), "Nothing yet.")}</div>
</div>
<div class="card" style="margin-top:16px"><h2 style="margin-top:0">Top paths</h2>
<div class="table-wrap"><table><tr><th>Path</th><th>Views</th></tr>${paths.slice(0, 20).map((r) => `<tr><td>${esc(r.path)}</td><td>${fmt(r.total)}</td></tr>`).join("")}</table></div></div>`;
}

interface ContactMessageRow { id: number; name: string; contact: string; message: string; ip: string; created_at: number; read: number; }

async function countUnreadMessages(env: Env): Promise<number> {
  if (!env.DB) return 0;
  try {
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE read=0").first() as { n: number } | null;
    return row?.n ?? 0;
  } catch { return 0; }
}

async function adminMessagesTab(env: Env, csrf = ""): Promise<string> {
  let rows: ContactMessageRow[] = [];
  if (env.DB) {
    try {
      const r = await env.DB.prepare("SELECT id, name, contact, message, ip, created_at, read FROM contact_messages ORDER BY created_at DESC LIMIT 100").all();
      rows = r.results as unknown as ContactMessageRow[];
    } catch { /* table missing — empty list */ }
  }
  const unread = rows.filter((r) => !r.read).length;
  if (rows.length === 0) return `<h1 style="margin-top:0">Messages</h1><p class="empty">No messages yet.</p>`;
  return `<h1 style="margin-top:0">Messages</h1><p class="muted">${rows.length} messages — ${unread} unread.</p>
<div class="admin-grid">${rows.map((r) => `<article class="card" style="${r.read ? "" : "border-color:#c00"}"><div class="card-top"><div><h3>${esc(r.name)}</h3>
<p class="muted">${r.contact ? esc(r.contact) + " · " : ""}${esc(new Date(r.created_at).toLocaleString("en-GB"))} · ${esc(r.ip)}${r.read ? "" : " · <b>unread</b>"}</p></div></div>
<p style="white-space:pre-wrap">${esc(r.message)}</p>
<div class="row">${r.read ? "" : `<form method="post" action="/admin/messages/${r.id}/read">${csrfField(csrf)}<button class="btn" type="submit">Mark read</button></form>`}<form method="post" action="/admin/messages/${r.id}/delete" onsubmit="return confirm('Delete this message?')">${csrfField(csrf)}<button class="link-btn" type="submit">Delete</button></form></div></article>`).join("")}</div>`;
}

async function adminPage(env: Env, tab: AdminTab, notice = "", csrf = ""): Promise<string> {
  const unread = await countUnreadMessages(env);
  const body = tab === "gists"
    ? await adminGistsTab(env, csrf)
    : tab === "community"
      ? await adminCommunityTab(env, csrf)
    : tab === "settings"
      ? await adminSettingsTab(env, csrf)
      : tab === "stats"
        ? await adminStatsTab(env, csrf)
        : tab === "messages"
          ? await adminMessagesTab(env, csrf)
          : await adminProjectsTab(env, csrf);
  return adminHeader(tab, notice, unread, csrf) + body;
}

// ---------- GitHub sync ----------
// On failure the old syncedAt is returned (or null when there never was
// one) — never a fresh timestamp without a DB write. This function never
// throws: every failure is a structured { error, code } and the previous
// snapshot stays in place.
type SyncResult = { repos: number; gists: number; syncedAt: number | null; error?: string; code?: string };
let syncInFlight: Promise<SyncResult> | null = null;

function syncFromGitHub(env: Env): Promise<SyncResult> {
  // Concurrency guard (per isolate): cron + admin + auto-sync share one
  // run. Across isolates, the compare-and-swap write below stops an older
  // snapshot overwriting a newer one.
  if (!syncInFlight) {
    syncInFlight = doSyncFromGitHub(env)
      .catch((): SyncResult => ({ repos: 0, gists: 0, syncedAt: null, error: "Sync failed unexpectedly — snapshot unchanged.", code: "sync" }))
      .finally(() => { syncInFlight = null; });
  }
  return syncInFlight;
}

async function doSyncFromGitHub(env: Env): Promise<SyncResult> {
  const user = env.GITHUB_USER || "erffanhub-00";
  const headers: Record<string, string> = { "User-Agent": "website-erffan-portfolio", Accept: "application/vnd.github+json" };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  const prev = await loadSyncState(env);
  const prevSyncedAt = prev?.syncedAt ?? null;
  const prevRepos = new Map((prev?.repos ?? []).map((r) => [r.name, r]));
  const prevGists = new Map((prev?.gists ?? []).map((g) => [g.id, g]));
  // Workers Free allows 50 subrequests per invocation. Budget 48, spent in
  // deterministic priority order: lists (paginated) -> releases -> READMEs
  // -> gist contents, each sorted newest-first. Whatever the budget cannot
  // reach keeps its previous value instead of losing the whole sync.
  let fetchCount = 0;
  const FETCH_BUDGET = 48;
  async function countedFetch(url: string, init?: RequestInit): Promise<Response | null> {
    if (fetchCount >= FETCH_BUDGET) return null;
    fetchCount++;
    try { return await fetch(url, init); } catch { return null; }
  }
  const fail = (error: string, code = "github"): SyncResult =>
    ({ repos: 0, gists: 0, syncedAt: prevSyncedAt, error, code });

  // Paginated list fetch. If more pages exist than the page cap allows,
  // the sync aborts with the old snapshot intact — a truncated list must
  // never silently drop projects from display.
  async function fetchList(kind: "repos" | "gists"): Promise<unknown[] | SyncResult> {
    const all: unknown[] = [];
    const MAX_PAGES = 3;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await countedFetch(
        `https://api.github.com/users/${encodeURIComponent(user)}/${kind}?per_page=100&page=${page}${kind === "repos" ? "&sort=updated" : ""}`,
        { headers });
      if (!res || !res.ok) return fail(`GitHub API returned ${res?.status ?? "network error"} for ${kind} — snapshot unchanged, seed data still serves.`);
      let body: unknown;
      try { body = await res.json(); } catch { return fail(`GitHub ${kind} response was not valid JSON — snapshot unchanged.`); }
      if (!Array.isArray(body)) return fail(`GitHub ${kind} response had an unexpected shape — snapshot unchanged.`);
      all.push(...body);
      const hasNext = (res.headers.get("Link") ?? "").includes('rel="next"');
      if (!hasNext && body.length < 100) return all;
      if (page === MAX_PAGES) return fail(`More than ${MAX_PAGES * 100} ${kind} — refusing a truncated snapshot; old data still shows.`, "truncated");
    }
    return all;
  }

  const reposRaw = await fetchList("repos");
  if (!Array.isArray(reposRaw)) return reposRaw;
  const gistsRaw = await fetchList("gists");
  if (!Array.isArray(gistsRaw)) return gistsRaw;
  if (!isValidRepoList(reposRaw) || !isValidGistList(gistsRaw)) {
    return fail("GitHub response failed shape validation — snapshot unchanged.");
  }
  const repos = reposRaw as unknown as GHRepo[];
  const gists = gistsRaw as unknown as GHGist[];
  // Sanitize synced URLs at the boundary (S4).
  for (const r of repos) {
    if (r.homepage && !isSafeWebUrl(r.homepage)) r.homepage = null;
    if (!isSafeWebUrl(r.html_url)) r.html_url = `https://github.com/${encodeURIComponent(user)}/${encodeURIComponent(r.name)}`;
  }
  for (const g of gists) {
    if (!isSafeWebUrl(g.html_url)) g.html_url = `https://gist.github.com/${encodeURIComponent(g.id)}`;
  }

  // Forks, archived and system repos are skipped entirely — they must not
  // burn release/README fetches.
  const eligible = repos
    .filter((r) => !r.fork && !r.archived && !SYSTEM_SLUGS.has(slugify(r.name)))
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : a.updated_at > b.updated_at ? -1 : a.name.localeCompare(b.name)));
  for (const r of repos) {
    if (!eligible.includes(r)) { r.latest_release = null; r.readme_en = null; r.readme_fa = null; }
  }

  // 1) Releases (stable only — prereleases/drafts never surface as latest).
  for (const r of eligible) {
    const prevRel = prevRepos.get(r.name)?.latest_release ?? null;
    const res = await countedFetch(
      `https://api.github.com/repos/${encodeURIComponent(user)}/${encodeURIComponent(r.name)}/releases?per_page=10`,
      { headers });
    if (res === null || (!res.ok && res.status !== 404)) { r.latest_release = prevRel; continue; }
    if (res.status === 404) { r.latest_release = null; continue; }
    try { r.latest_release = pickLatestRelease(await res.json()); }
    catch { r.latest_release = prevRel; }
  }

  // 2) READMEs, capped like gist contents. 404 = absent (try legacy name),
  // any other failure keeps the previous README.
  const README_CAP = 200_000;
  const fetchReadme = async (repo: string, branch: string, candidates: string[], prevValue: string | null | undefined): Promise<string | null> => {
    for (const file of candidates) {
      const branchPath = branch.split("/").map(encodeURIComponent).join("/");
      const res = await countedFetch(
        `https://raw.githubusercontent.com/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/${branchPath}/${encodeURIComponent(file)}`,
        { headers: { "User-Agent": "website-erffan-portfolio" } });
      if (res === null) return prevValue ?? null;
      if (res.status === 404) continue;
      if (!res.ok) return prevValue ?? null;
      const text = (await res.text()).slice(0, README_CAP);
      if (text.trim().length > 0) return text;
    }
    return null;
  };
  for (const r of eligible) {
    const prevR = prevRepos.get(r.name);
    const branch = r.default_branch || "main";
    r.readme_en = await fetchReadme(r.name, branch, ["README.md", "README-en.md"], prevR?.readme_en);
    r.readme_fa = await fetchReadme(r.name, branch, ["README_fa.md", "README-fa.md"], prevR?.readme_fa);
  }

  // 3) Gist contents, newest first, raw-host allowlist only.
  const sortedGists = [...gists].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  for (const g of sortedGists) {
    const contents: Record<string, string> = { ...(prevGists.get(g.id)?.contents ?? {}) };
    for (const f of Object.values(g.files || {})) {
      const raw = f.raw_url;
      const name = f.filename || "";
      if (!raw || !name || !isAllowedGistRawUrl(raw)) continue;
      const res = await countedFetch(raw, { headers: { "User-Agent": "website-erffan-portfolio" } });
      if (res && res.ok) contents[name] = (await res.text()).slice(0, 200_000);
    }
    g.contents = contents;
  }

  const now = Date.now();
  if (!env.DB) {
    return { repos: repos.length, gists: gists.length, syncedAt: prevSyncedAt, error: "Database not configured — snapshot was not saved.", code: "db" };
  }
  try {
    // Compare-and-swap on synced_at: if a newer sync landed while this one
    // fetched, this (older) snapshot is discarded instead of regressing.
    const res = prev
      ? await env.DB.prepare("UPDATE sync_state SET repos_json=?, gists_json=?, synced_at=? WHERE id=1 AND synced_at=?")
          .bind(JSON.stringify(repos), JSON.stringify(gists), now, prevSyncedAt).run()
      : await env.DB.prepare("INSERT INTO sync_state (id, repos_json, gists_json, synced_at) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO NOTHING")
          .bind(JSON.stringify(repos), JSON.stringify(gists), now).run();
    if ((res.meta?.changes ?? 0) === 0) {
      return { repos: repos.length, gists: gists.length, syncedAt: prevSyncedAt, error: "A newer sync already saved — this snapshot was discarded.", code: "concurrent" };
    }
  } catch {
    return { repos: repos.length, gists: gists.length, syncedAt: prevSyncedAt, error: "Snapshot could not be saved to the database — old data still shows.", code: "db" };
  }
  return { repos: repos.length, gists: gists.length, syncedAt: now };
}

// ---------- auto-sync ----------
// Public requests refresh a stale snapshot in the background and serve the
// stale snapshot/seed meanwhile. Guarded to at most one attempt per
// 10 minutes (module-level timestamp; no schema change).
let lastSyncAttempt = 0;
const SYNC_STALE_MS = 60 * 60 * 1000;
const SYNC_GUARD_MS = 10 * 60 * 1000;

async function maybeAutoSync(env: Env, ctx: ExecutionContext): Promise<void> {
  const now = Date.now();
  if (now - lastSyncAttempt < SYNC_GUARD_MS) return;
  const state = await loadSyncState(env);
  if (state && state.syncedAt > 0 && now - state.syncedAt < SYNC_STALE_MS) return;
  lastSyncAttempt = now;
  ctx.waitUntil(syncFromGitHub(env).catch(() => undefined));
}

// ---------- analytics (page_views) ----------
// Counts GETs of countable public pages only — never admin, API, assets,
// SEO files or 404s. The day is UTC (toISOString), so the admin Stats tab
// labels it "UTC days". A failed write never breaks the page it counts.
async function recordView(env: Env, path: string): Promise<void> {
  if (!env.DB) return;
  const day = new Date().toISOString().slice(0, 10); // UTC day
  try {
    await env.DB.prepare("INSERT INTO page_views (path, day, views) VALUES (?, ?, 1) ON CONFLICT(path, day) DO UPDATE SET views=views+1")
      .bind(path, day).run();
  } catch { /* analytics must never break a page */ }
}

function isCountablePage(path: string): boolean {
  if (["/", "/fa", "/projects", "/fa/projects", "/gists", "/fa/gists", "/community", "/fa/community", "/skills", "/fa/skills", "/about", "/fa/about", "/contact", "/fa/contact"].includes(path)) return true;
  return /^\/(?:fa\/)?(project\/[a-z0-9-]+|gist\/[a-z0-9]+)$/.test(path);
}

// ---------- SEO: sitemap, robots, llms.txt ----------
// Built from the same snapshot the pages use, so they can never list a
// project or gist the site itself hides.
function sitemapXml(projects: Project[], gists: Gist[]): string {
  const urls: { loc: string; lastmod?: string }[] = [];
  for (const s of ["", "/projects", "/gists", "/community", "/skills", "/about", "/contact"]) {
    urls.push({ loc: `${SITE_URL}${s || "/"}` });
    urls.push({ loc: `${SITE_URL}/fa${s}` });
  }
  for (const p of projects.filter((x) => !x.hidden)) {
    urls.push({ loc: `${SITE_URL}/project/${p.slug}`, lastmod: p.updated });
    urls.push({ loc: `${SITE_URL}/fa/project/${p.slug}`, lastmod: p.updated });
  }
  for (const g of gists) {
    if (gistLangs(g) === "both") {
      urls.push({ loc: `${SITE_URL}/gist/${g.id}`, lastmod: g.updated });
      urls.push({ loc: `${SITE_URL}/fa/gist/${g.id}`, lastmod: g.updated });
    } else {
      // Single-language gists have one real page: the canonical URL.
      urls.push({ loc: `${SITE_URL}${gistCanonicalPath(g)}`, lastmod: g.updated });
    }
  }
  const entries = urls.map((u) =>
    `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function rssXml(projects: Project[], gists: Gist[]): string {
  // Newest first: up to 10 visible projects + 10 gists, capped at 20.
  const byUpdatedDesc = <T extends { updated: string }>(list: T[]) =>
    [...list].sort((a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0));
  const items: { title: string; link: string; description: string; pubDate: string; updated: string }[] = [];
  for (const p of byUpdatedDesc(projects.filter((x) => !x.hidden)).slice(0, 10)) {
    items.push({
      title: p.name,
      link: `${SITE_URL}/project/${p.slug}`,
      description: readmeSnippet(p.readmeEn) || p.descriptionEn,
      pubDate: new Date(p.updated + "T00:00:00Z").toUTCString(),
      updated: p.updated,
    });
  }
  for (const g of byUpdatedDesc(gists).slice(0, 10)) {
    items.push({
      title: g.description,
      link: `${SITE_URL}${gistCanonicalPath(g)}`,
      description: g.description,
      pubDate: new Date(g.updated + "T00:00:00Z").toUTCString(),
      updated: g.updated,
    });
  }
  const sorted = byUpdatedDesc(items);
  const newest = sorted[0];
  const lastBuildDate = newest ? new Date(newest.updated + "T00:00:00Z").toUTCString() : new Date().toUTCString();
  const entries = sorted.map((it) =>
    `  <item><title>${esc(it.title)}</title><link>${esc(it.link)}</link><guid isPermaLink="true">${esc(it.link)}</guid><description>${esc(it.description)}</description><pubDate>${it.pubDate}</pubDate></item>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n  <title>Erfan Hub</title>\n  <link>${SITE_URL}/</link>\n  <description>${esc(T.en.aboutText)}</description>\n  <language>en</language>\n  <lastBuildDate>${lastBuildDate}</lastBuildDate>\n${entries}\n</channel>\n</rss>\n`;
}

function robotsTxt(): string {
  return `${ROBOTS_PREAMBLE}\n\nUser-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

// One-line section summaries for llms.txt (English — the llms.txt
// convention is an English index for AI readers).
const SECTION_SUMMARIES: Record<string, string> = {
  projects: "All open-source projects by Erfan Hub — network tools, terminal tools, Telegram bots and web apps in Go, Python and PowerShell, with code and direct downloads.",
  gists: "Cheat sheets and guides by Erfan Hub — Git, Linux, Docker, PowerShell and Omarchy, in English and Persian.",
  skills: "Skills of Erfan Hub — Go, Python, PowerShell, TypeScript, Linux, networking, Cloudflare Workers and Telegram bots.",
  about: "About Erfan Hub — Erfan Jafari learns by building: network tools, terminal tools, Telegram bots and small web apps, mostly in Go and Python.",
  contact: "Contact Erfan Hub — GitHub, Gist, Telegram and X.",
  community: "Erfan Hub community — Telegram channel posts and tweets collected on the site, each linking to the exact original post.",
};

function llmsTxt(projects: Project[], gists: Gist[]): string {
  const visible = projects.filter((p) => !p.hidden);
  const lines: string[] = [
    "# Erfan Hub",
    "",
    "> Erfan Hub (Erfan Jafari) — portfolio of a builder who learns by building: network tools, terminal tools, Telegram bots and small web apps, mostly in Go and Python. Everything is open source, with code and direct downloads, no sign-up.",
    "",
    "## Pages",
    "",
    `- [Home](${SITE_URL}/)`,
    `- [Projects](${SITE_URL}/projects): ${SECTION_SUMMARIES.projects}`,
    `- [Gists](${SITE_URL}/gists): ${SECTION_SUMMARIES.gists}`,
    `- [Skills](${SITE_URL}/skills): ${SECTION_SUMMARIES.skills}`,
    `- [About](${SITE_URL}/about): ${SECTION_SUMMARIES.about}`,
    `- [Community](${SITE_URL}/community): ${SECTION_SUMMARIES.community}`,
    `- [Contact](${SITE_URL}/contact): ${SECTION_SUMMARIES.contact}`,
    "",
    "## Projects",
    "",
    ...visible.map((p) => `- [${p.name}](${SITE_URL}/project/${p.slug}): ${p.descriptionEn}`),
    "",
    "## Gists",
    "",
    ...gists.map((g) => `- [${g.description}](${SITE_URL}${gistCanonicalPath(g)})`),
    "",
    "## Full content",
    "",
    "See /llms-full.txt for every project README and every gist file in full.",
    "",
  ];
  return lines.join("\n");
}

function llmsFullTxt(projects: Project[], gists: Gist[]): string {
  const visible = projects.filter((p) => !p.hidden);
  const lines: string[] = [
    "# Erfan Hub — full content",
    "",
    "> Every project README and every gist file on this site, in full. Source URLs are given under each heading.",
    "",
    "## Projects",
    "",
  ];
  for (const p of visible) {
    lines.push(`### ${p.name}`, "", `Project page: ${SITE_URL}/project/${p.slug}`, `Repository: ${p.repoUrl}`, "");
    if (p.readmeEn) {
      lines.push("#### README (English)", "", p.readmeEn.trim(), "");
    } else {
      lines.push(`README (English) not synced yet — see ${p.repoUrl}`, "");
    }
    if (p.readmeFa) {
      lines.push("#### README (Persian)", "", p.readmeFa.trim(), "");
    }
  }
  lines.push("## Gists", "");
  for (const g of gists) {
    lines.push(`### ${g.description}`, "", `Gist page: ${SITE_URL}${gistCanonicalPath(g)}`, `Original gist: ${g.url}`, "");
    const contents = g.contents ?? {};
    for (const f of g.files) {
      lines.push(`#### ${f}`, "");
      if (contents[f]) lines.push(contents[f].trim(), "");
      else lines.push(`Content not synced yet — see ${g.url}`, "");
    }
  }
  return lines.join("\n");
}

// Security headers, applied to every response this Worker sends.
// CSP keeps 'unsafe-inline' for script and style: the theme script, the
// dark-mode onclick, FILTER_SCRIPT and the admin confirm() all live inline
// and there is no build pipeline to hash them. No CORP/COEP: README images
// load cross-origin from raw.githubusercontent.com and must keep working.
const SECURITY_HEADERS: Record<string, string> = {
  "strict-transport-security": "max-age=31536000; includeSubDomains; preload",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "cross-origin-opener-policy": "same-origin",
  "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
};

// Merges the security headers into a response without touching the ones
// already set (Cache-Control on assets, Set-Cookie on redirects).
function withSecurity(res: Response): Response {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!res.headers.has(k)) res.headers.set(k, v);
  }
  return res;
}

function json(data: unknown, status = 200): Response {
  return withSecurity(new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } }));
}
function html(body: string, status = 200): Response {
  return withSecurity(new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } }));
}
// Admin responses are never cached (S9).
function adminHtml(body: string, status = 200): Response {
  const res = html(body, status);
  res.headers.set("cache-control", "no-store");
  return res;
}
function redirect(location: string, cookie?: string): Response {
  const headers: Record<string, string> = { Location: location };
  if (cookie) headers["Set-Cookie"] = cookie;
  return withSecurity(new Response(null, { status: 303, headers }));
}

// ---------- backup import validation ----------
// A backup is only valid when it is exactly what /admin/export produces:
// version 1, only the exported tables, every row an object with only
// known columns and correct types. Anything else rejects the whole import.
// page_views is optional so backups taken before it was added still import.
interface BackupData {
  version: 1;
  exported_at: string;
  project_overrides: {
    slug: string; title_en?: string | null; title_fa?: string | null;
    description_en?: string | null; description_fa?: string | null; live_url?: string | null;
    hidden?: 0 | 1; featured?: 0 | 1; sort_order?: number; note_en?: string | null; note_fa?: string | null;
  }[];
  gist_overrides: { id: string; hidden?: 0 | 1; sort_order?: number }[];
  settings: { key: string; value_en: string; value_fa: string }[];
  contact_messages: {
    id?: number; name: string; contact?: string; message: string; ip?: string;
    created_at: number; read: 0 | 1;
  }[];
  page_views?: { path: string; day: string; views: number }[];
  community_posts?: {
    id?: number; source: "telegram" | "twitter"; title?: string; body?: string;
    shelf?: string; url: string; created_at: number; hidden: 0 | 1;
  }[];
}

type Validators = {
  isObj: (v: unknown) => v is Record<string, unknown>;
  isStr: (v: unknown) => v is string;
  isStrOrNull: (v: unknown) => v is string | null;
  is01: (v: unknown) => v is 0 | 1;
  isInt: (v: unknown) => v is number;
  onlyKeys: (o: Record<string, unknown>, keys: string[]) => boolean;
};

// A community card may only point at Erfan's own channel post or tweet:
// exact host, exact account, numeric post id. Nothing else registers.
function isCommunityPostUrl(source: string, url: string): boolean {
  return source === "telegram"
    ? /^https:\/\/t\.me\/erffan_hub\/\d+$/.test(url)
    : source === "twitter"
      ? /^https:\/\/(?:x|twitter)\.com\/Erffanhub_00\/status\/\d+$/.test(url)
      : false;
}

function validateBackup(parsed: unknown, v: Validators): boolean {
  if (!v.isObj(parsed)) return false;
  if (!v.onlyKeys(parsed, ["version", "exported_at", "project_overrides", "gist_overrides", "settings", "contact_messages", "page_views", "community_posts"])) return false;
  if (parsed.version !== 1 || !v.isStr(parsed.exported_at)) return false;
  const tables = ["project_overrides", "gist_overrides", "settings", "contact_messages"] as const;
  for (const tbl of tables) {
    if (!Array.isArray(parsed[tbl]) || (parsed[tbl] as unknown[]).length > 1000) return false;
  }
  // Page views grow with paths × days, so their cap is far higher.
  if (parsed.page_views !== undefined &&
      (!Array.isArray(parsed.page_views) || parsed.page_views.length > 50000)) return false;
  if (parsed.community_posts !== undefined &&
      (!Array.isArray(parsed.community_posts) || parsed.community_posts.length > 5000)) return false;
  // Duplicate primary keys in one file are rejected, never last-wins.
  const dup = (rows: unknown[], key: string) => {
    const seen = new Set<unknown>();
    for (const r of rows) {
      const k = (r as Record<string, unknown>)?.[key];
      if (k === undefined) continue;
      if (seen.has(k)) return true;
      seen.add(k);
    }
    return false;
  };
  if (dup(parsed.project_overrides as unknown[], "slug")) return false;
  if (dup(parsed.gist_overrides as unknown[], "id")) return false;
  if (dup(parsed.settings as unknown[], "key")) return false;
  if (dup(parsed.contact_messages as unknown[], "id")) return false;
  if (parsed.community_posts !== undefined && dup(parsed.community_posts as unknown[], "url")) return false;
  const strCap = (val: unknown, max: number) => val === undefined || val === null || (typeof val === "string" && val.length <= max);
  for (const r of parsed.project_overrides as unknown[]) {
    if (!v.isObj(r) || !v.onlyKeys(r, ["slug", "title_en", "title_fa", "description_en", "description_fa", "live_url", "hidden", "featured", "sort_order", "note_en", "note_fa"])) return false;
    if (!v.isStr(r.slug) || !/^[a-z0-9-]{1,100}$/.test(r.slug)) return false;
    if (!strCap(r.description_en, 2000) || !strCap(r.description_fa, 2000) ||
        !strCap(r.live_url, 500) || !strCap(r.note_en, 500) || !strCap(r.note_fa, 500)) return false;
    for (const k of ["title_en", "title_fa", "description_en", "description_fa", "live_url", "note_en", "note_fa"]) {
      if (r[k] !== undefined && !v.isStrOrNull(r[k])) return false;
    }
    if (r.hidden !== undefined && !v.is01(r.hidden)) return false;
    if (r.featured !== undefined && !v.is01(r.featured)) return false;
    if (r.sort_order !== undefined && !v.isInt(r.sort_order)) return false;
    // A live URL must be http(s): a javascript: URL in a backup must
    // never be imported. (title_en/title_fa are accepted for backward
    // compat with old exports but ignored on import — dead columns.)
    if (r.live_url !== undefined && r.live_url !== null && r.live_url !== "" && !isSafeWebUrl(r.live_url as string)) return false;
  }
  for (const r of parsed.gist_overrides as unknown[]) {
    if (!v.isObj(r) || !v.onlyKeys(r, ["id", "hidden", "sort_order"])) return false;
    if (!v.isStr(r.id) || !/^[a-z0-9]{1,64}$/.test(r.id)) return false;
    if (r.hidden !== undefined && !v.is01(r.hidden)) return false;
    if (r.sort_order !== undefined && !v.isInt(r.sort_order)) return false;
  }
  for (const r of parsed.settings as unknown[]) {
    if (!v.isObj(r) || !v.onlyKeys(r, ["key", "value_en", "value_fa"])) return false;
    if (!v.isStr(r.key) || !SETTINGS_ALLOWLIST.has(r.key)) return false;
    if (!v.isStr(r.value_en) || !v.isStr(r.value_fa)) return false;
    if (r.value_en.length > 5000 || r.value_fa.length > 5000) return false;
    if (r.key.startsWith("social_") && r.value_en !== "" && !isSafeWebUrl(r.value_en)) return false;
  }
  for (const r of parsed.contact_messages as unknown[]) {
    if (!v.isObj(r) || !v.onlyKeys(r, ["id", "name", "contact", "message", "ip", "created_at", "read"])) return false;
    if (r.id !== undefined && !v.isInt(r.id)) return false;
    if (!v.isStr(r.name) || r.name.length > 100 || !v.isStr(r.message) || r.message.length > 5000) return false;
    if (!strCap(r.contact, 200) || !strCap(r.ip, 64)) return false;
    if (r.contact !== undefined && !v.isStr(r.contact)) return false;
    if (r.ip !== undefined && !v.isStr(r.ip)) return false;
    if (!v.isInt(r.created_at)) return false;
    if (!v.is01(r.read)) return false;
  }
  if (parsed.page_views !== undefined) {
    const seen = new Set<string>();
    for (const r of parsed.page_views as unknown[]) {
      if (!v.isObj(r) || !v.onlyKeys(r, ["path", "day", "views"])) return false;
      if (!v.isStr(r.path) || r.path.length < 1 || r.path.length > 500 || !r.path.startsWith("/")) return false;
      if (!v.isStr(r.day) || !/^\d{4}-\d{2}-\d{2}$/.test(r.day)) return false;
      if (!v.isInt(r.views) || r.views < 0 || r.views > 10000000) return false;
      const k = `${r.path}\n${r.day}`;
      if (seen.has(k)) return false;
      seen.add(k);
    }
  }
  if (parsed.community_posts !== undefined) {
    for (const r of parsed.community_posts as unknown[]) {
      if (!v.isObj(r) || !v.onlyKeys(r, ["id", "source", "title", "body", "shelf", "url", "created_at", "hidden"])) return false;
      if (r.id !== undefined && !v.isInt(r.id)) return false;
      if (r.source !== "telegram" && r.source !== "twitter") return false;
      if (!strCap(r.title, 200) || !strCap(r.body, 1000) || !strCap(r.shelf, 32)) return false;
      if (!v.isStr(r.url) || !isCommunityPostUrl(r.source, r.url)) return false;
      if (!v.isInt(r.created_at) || !v.is01(r.hidden)) return false;
    }
  }
  return true;
}

const worker = {
  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    await syncFromGitHub(env);
  },
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // Canonical trailing-slash redirect (301): /projects/ -> /projects.
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      const target = url.pathname.replace(/\/+$/, "") || "/";
      return withSecurity(new Response(null, {
        status: 301, headers: { Location: target + url.search },
      }));
    }
    const path = url.pathname;
    const lang = langOf(path);
    const t = T[lang];
    // HEAD is GET without a body (and never counts as a page view).
    if (request.method === "HEAD") {
      const hdrs = new Headers(request.headers); hdrs.set("x-head-request", "1");
      const getReq = new Request(request.url, { method: "GET", headers: hdrs });
      const res = await worker.fetch(getReq, env, ctx);
      return new Response(null, { status: res.status, headers: res.headers });
    }
    // Only the contact form and admin actions accept POST; everything
    // else is GET/HEAD only.
    const postAllowed = path.startsWith("/admin/") ||
      path === "/contact/message" || path === "/fa/contact/message";
    if (request.method !== "GET" && !(request.method === "POST" && postAllowed)) {
      const res = json({ error: "method not allowed" }, 405);
      res.headers.set("Allow", postAllowed ? "GET, HEAD, POST" : "GET, HEAD");
      return res;
    }

    // Original favicon (black square, "ff") — served for both /favicon.svg and /favicon.ico.
    if (path === "/favicon.svg" || path === "/favicon.ico") {
      return withSecurity(new Response(FAVICON_SVG, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } }));
    }

    // OG image (1200x630 PNG, embedded base64 — see OG_IMAGE_BASE64).
    if (path === "/og.png") {
      return withSecurity(new Response(OG_IMAGE_BYTES, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } }));
    }

    // App icons (same mark as the favicon, PNG — see scripts/make-icons.py).
    if (path === "/apple-touch-icon.png") {
      return withSecurity(new Response(APPLE_TOUCH_ICON_BYTES, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } }));
    }
    if (path === "/icon-192.png") {
      return withSecurity(new Response(ICON_192_BYTES, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } }));
    }
    if (path === "/icon-512.png") {
      return withSecurity(new Response(ICON_512_BYTES, { headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } }));
    }

    // Web app manifest. Icons are purpose "any" only — the "ff" mark fills
    // the canvas edge-to-edge, so it is not a safe maskable icon. No
    // service worker: assets already cache for 24h and a worker could
    // intercept admin/sync requests with no versioning to roll it back.
    if (path === "/manifest.json") {
      return withSecurity(new Response(JSON.stringify({
        name: "Erfan Hub",
        short_name: "Erfan Hub",
        description: "Erfan Hub — portfolio of a builder: network tools, terminal tools, Telegram bots and web apps.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#EEE9DF",
        theme_color: "#EEE9DF",
        lang: "en",
        dir: "ltr",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        ],
      }), { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=86400" } }));
    }

    // robots.txt: Cloudflare's content-signals preamble verbatim, then
    // Allow + Sitemap. No AI crawler is blocked.
    if (path === "/robots.txt") {
      return withSecurity(new Response(robotsTxt(), { headers: { "content-type": "text/plain; charset=utf-8" } }));
    }

    if (path === "/api/projects") return json((await getProjects(env)).filter((p) => !p.hidden));
    if (path === "/api/gists") return json(await getGists(env));
    if (path === "/api/community") return json(await loadCommunityPosts(env));

    // --- Admin: the ONLY admin POST routes ---
    if (path === "/admin/login" && request.method === "POST") {
      if (!sameOrigin(request) || bodyTooLarge(request, 4096)) return json({ error: "forbidden" }, 403);
      if (!env.ADMIN_PASSWORD) return adminHtml(adminLayout("Admin", adminLoginHtml(true)), 403);
      const ip = clientIp(request);
      // Rate limit BEFORE the password is even checked: 5 failures in
      // 15 minutes locks this IP out (429 + Retry-After, no password check).
      if (env.DB) {
        try {
          const row = await env.DB.prepare("SELECT failures, last_attempt FROM login_attempts WHERE ip=?").bind(ip).first() as { failures: number; last_attempt: number } | null;
          if (row && row.failures >= LOGIN_MAX_FAILURES && Date.now() - row.last_attempt < LOGIN_LOCKOUT_MS) {
            const res = adminHtml(adminLayout("Admin", adminLoginHtml(false, "Too many failed attempts. Try again in 15 minutes.")), 429);
            res.headers.set("Retry-After", "900");
            return res;
          }
        } catch { /* missing table — login proceeds unthrottled */ }
      }
      let form: FormData;
      try { form = await request.formData(); } catch { return json({ error: "bad request" }, 400); }
      const pw = String(form.get("password") ?? "").slice(0, 1024);
      // Hash both sides before comparing: no length/timing leak (S3).
      const pwOk = timingSafeEqual(await sha256Hex(pw), await sha256Hex(env.ADMIN_PASSWORD));
      if (!pwOk) {
        if (env.DB) {
          try {
            // One atomic upsert (S3): parallel guesses cannot read-then-
            // write past the threshold; an expired window resets to 1.
            const now = Date.now();
            await env.DB.prepare(
              "INSERT INTO login_attempts (ip, failures, last_attempt) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET failures=CASE WHEN ? - last_attempt >= ? THEN 1 ELSE failures + 1 END, last_attempt=excluded.last_attempt")
              .bind(ip, now, now, LOGIN_LOCKOUT_MS).run();
          } catch { /* never break login on a missing table */ }
        }
        return adminHtml(adminLayout("Admin", adminLoginHtml(false, "Wrong password.")), 401);
      }
      if (env.DB) {
        try { await env.DB.prepare("DELETE FROM login_attempts WHERE ip=?").bind(ip).run(); } catch { /* best-effort */ }
      }
      const tok = await createSession(env);
      if (!tok) return adminHtml(adminLayout("Admin", adminLoginHtml(false, "Database not configured — sessions cannot be created.")), 500);
      return redirect("/admin", `session=${tok}; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}`);
    }
    if (path === "/admin/logout" && request.method === "POST") {
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      const tok = getSessionToken(request);
      if (tok && env.DB) {
        try { await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(await sha256Hex(tok)).run(); } catch { /* ignore */ }
      }
      return redirect("/admin", "session=; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=0");
    }
    if (path === "/admin/sync" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      const res = await syncFromGitHub(env);
      if (res.error) return redirect(`/admin?tab=projects&sync=error&code=${encodeURIComponent(res.code ?? "sync")}`);
      return redirect(`/admin?tab=projects&sync=ok&repos=${res.repos}&gists=${res.gists}`);
    }
    const saveMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/save$/);
    if (saveMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      // The slug is checked before any DB branch: without a DB the old
      // code skipped the check and reported ?saved=1 for a ghost project.
      const current = (await getProjects(env)).find((p) => p.slug === saveMatch[1]);
      if (!current) return adminHtml(adminLayout("404", `<h1>404</h1><p>Project not found.</p><p><a href="/admin">Back to admin →</a></p>`), 404);
      if (!env.DB) return redirect("/admin?tab=projects&saved=error");
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      const get = (k: string) => { const v = form.get(k); return v === null ? null : String(v).slice(0, 500); };
      // An emptied live URL / note is stored as "" (cleared), not NULL:
      // NULL would fall back to the GitHub homepage / seed note and the
      // old value would silently resurrect. An invalid (non-http) live
      // URL keeps the current value instead of being stored.
      const liveRaw = get("live_url")?.trim() ?? null;
      const liveUrl = liveRaw === null ? null
        : liveRaw === "" ? ""
        : isSafeWebUrl(liveRaw) ? liveRaw : current.liveUrl;
      try {
        // Only admin-owned fields are written (S6): descriptions belong
        // to GitHub and are stored NULL, so a save can never freeze the
        // current GitHub description into an override.
        await env.DB.prepare(`INSERT INTO project_overrides (slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa)
          VALUES (?, NULL, NULL, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET description_en=NULL, description_fa=NULL, live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
          .bind(current.slug,
            liveUrl,
            SYSTEM_SLUGS.has(current.slug) ? 1 : form.has("visible") ? 0 : 1, form.has("featured") ? 1 : 0,
            current.sortOrder,
            get("note_en")?.trim() ?? null, get("note_fa")?.trim() ?? null).run();
      } catch {
        return redirect("/admin?tab=projects&saved=error");
      }
      return redirect("/admin?tab=projects&saved=1");
    }
    const resetMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/reset$/);
    if (resetMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      const exists = (await getProjects(env)).some((p) => p.slug === resetMatch[1]);
      if (!exists) return adminHtml(adminLayout("404", `<h1>404</h1><p>Project not found.</p><p><a href="/admin">Back to admin →</a></p>`), 404);
      if (!env.DB) return redirect("/admin?tab=projects&saved=error");
      try { await env.DB.prepare("DELETE FROM project_overrides WHERE slug=?").bind(resetMatch[1]).run(); } catch {
        return redirect("/admin?tab=projects&saved=error");
      }
      return redirect("/admin?tab=projects&saved=1");
    }
    const moveMatch = path.match(/^\/admin\/projects\/([a-z0-9-]+)\/move$/);
    if (moveMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      const projects = await getProjects(env);
      const i = projects.findIndex((p) => p.slug === moveMatch[1]);
      if (i < 0) return adminHtml(adminLayout("404", `<h1>404</h1><p>Project not found.</p><p><a href="/admin">Back to admin →</a></p>`), 404);
      if (!env.DB) return redirect("/admin?tab=projects&saved=error");
      const j = form.get("dir") === "up" ? i - 1 : i + 1;
      if (j >= 0 && j < projects.length) [projects[i], projects[j]] = [projects[j], projects[i]];
      try {
        // Renumber everything 1..N: positions stay clean and unique,
        // never colliding or gappy. Existing rows only get the new
        // sort_order; a new row carries the project's current
        // visible/featured state and leaves live URL / notes as
        // "no override" (NULL), so nothing else can change.
        const stmts = projects.map((p, idx) => env.DB!.prepare(
          "INSERT INTO project_overrides (slug, hidden, featured, sort_order) VALUES (?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET sort_order=excluded.sort_order")
          .bind(p.slug, p.hidden ? 1 : 0, p.featured ? 1 : 0, idx + 1));
        await env.DB.batch(stmts);
      } catch {
        return redirect("/admin?tab=projects&saved=error");
      }
      return redirect(`/admin?tab=projects#p-${moveMatch[1]}`);
    }
    if (path === "/admin/gists/save" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!env.DB) return redirect("/admin?tab=gists&saved=error");
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      const gists = await getAllGists(env);
      // One batch: hidden flags saved atomically; order is owned by
      // the ↑ ↓ move buttons, so sort_order is preserved as-is.
      try {
        const stmts = gists.map((g) => env.DB!.prepare("INSERT INTO gist_overrides (id, hidden, sort_order) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET hidden=excluded.hidden, sort_order=excluded.sort_order")
          .bind(g.id, form.has(`hide_${g.id}`) ? 1 : 0, g.sortOrder ?? 100));
        if (stmts.length > 0) await env.DB.batch(stmts);
      } catch {
        return redirect("/admin?tab=gists&saved=error");
      }
      return redirect("/admin?tab=gists&saved=1");
    }
    const gistMoveMatch = path.match(/^\/admin\/gists\/([a-z0-9]+)\/move$/);
    if (gistMoveMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      const gists = await getAllGists(env);
      const i = gists.findIndex((g) => g.id === gistMoveMatch[1]);
      if (i < 0) return adminHtml(adminLayout("404", `<h1>404</h1><p>Gist not found.</p><p><a href="/admin?tab=gists">Back to admin →</a></p>`), 404);
      if (!env.DB) return redirect("/admin?tab=gists&saved=error");
      const hidden = await loadHiddenGistIds(env);
      const j = form.get("dir") === "up" ? i - 1 : i + 1;
      if (j >= 0 && j < gists.length) [gists[i], gists[j]] = [gists[j], gists[i]];
      try {
        // Same rule as projects: renumber 1..N, touch nothing else.
        const stmts = gists.map((g, idx) => env.DB!.prepare(
          "INSERT INTO gist_overrides (id, hidden, sort_order) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET sort_order=excluded.sort_order")
          .bind(g.id, hidden.has(g.id) ? 1 : 0, idx + 1));
        await env.DB.batch(stmts);
      } catch {
        return redirect("/admin?tab=gists&saved=error");
      }
      return redirect(`/admin?tab=gists#g-${gistMoveMatch[1]}`);
    }
    if (path === "/admin/settings/save" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!env.DB) return redirect("/admin?tab=settings&saved=error");
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      try {
        const stmts: D1PreparedStatement[] = [];
        for (const key of ["hero_tagline", "hero_sub", "about", "skills"]) {
          const en = String(form.get(`${key}_en`) ?? "").slice(0, 5000);
          const fa = String(form.get(`${key}_fa`) ?? "").slice(0, 5000);
          stmts.push(env.DB.prepare("INSERT INTO settings (key, value_en, value_fa) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_en=excluded.value_en, value_fa=excluded.value_fa")
            .bind(key, en, fa));
        }
        // Contact links: stored under social_<name>; an empty field keeps
        // the previous value so a half-filled form cannot wipe a link.
        // A non-http(s) URL is skipped the same way. Social links are not
        // language-specific, so value_fa stores the same URL (never "").
        for (const key of ["social_github", "social_gist", "social_telegram", "social_x", "social_website"]) {
          const urlVal = String(form.get(key) ?? "").trim();
          if (!urlVal || !isSafeWebUrl(urlVal)) continue;
          stmts.push(env.DB.prepare("INSERT INTO settings (key, value_en, value_fa) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_en=excluded.value_en, value_fa=excluded.value_fa")
            .bind(key, urlVal, urlVal));
        }
        if (stmts.length > 0) await env.DB.batch(stmts);
      } catch {
        return redirect("/admin?tab=settings&saved=error");
      }
      return redirect("/admin?tab=settings&saved=1");
    }
    const msgReadMatch = path.match(/^\/admin\/messages\/(\d+)\/read$/);
    if (msgReadMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      if (!env.DB) return redirect("/admin?tab=messages&saved=error");
      try { await env.DB.prepare("UPDATE contact_messages SET read=1 WHERE id=?").bind(Number(msgReadMatch[1])).run(); } catch {
        return redirect("/admin?tab=messages&saved=error");
      }
      return redirect("/admin?tab=messages&saved=1");
    }
    const msgDeleteMatch = path.match(/^\/admin\/messages\/(\d+)\/delete$/);
    if (msgDeleteMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      if (!env.DB) return redirect("/admin?tab=messages&saved=error");
      try { await env.DB.prepare("DELETE FROM contact_messages WHERE id=?").bind(Number(msgDeleteMatch[1])).run(); } catch {
        return redirect("/admin?tab=messages&saved=error");
      }
      return redirect("/admin?tab=messages&saved=1");
    }

    // --- Community registration (admin form; the bridge bot registers
    // the same rows from Atlas's side when Erfan sends it a post link) ---
    if (path === "/admin/community/add" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!env.DB) return redirect("/admin?tab=community&saved=error");
      const form = await verifiedAdminForm(request);
      if (!form) return json({ error: "forbidden" }, 403);
      const source = String(form.get("source") ?? "");
      const urlRaw = String(form.get("url") ?? "").trim()
        .replace(/^https:\/\/twitter\.com\//, "https://x.com/");
      const shelfRaw = String(form.get("shelf") ?? "");
      const shelf = Object.prototype.hasOwnProperty.call(SHELVES, shelfRaw) ? shelfRaw : "";
      if (!isCommunityPostUrl(source, urlRaw)) return redirect("/admin?tab=community&saved=error");
      try {
        await env.DB.prepare("INSERT INTO community_posts (source, title, body, shelf, url, created_at, hidden) VALUES (?, ?, ?, ?, ?, ?, 0) ON CONFLICT(url) DO UPDATE SET title=excluded.title, body=excluded.body, shelf=excluded.shelf, hidden=0")
          .bind(source, String(form.get("title") ?? "").trim().slice(0, 200),
            String(form.get("body") ?? "").trim().slice(0, 1000), shelf, urlRaw, Date.now()).run();
      } catch { return redirect("/admin?tab=community&saved=error"); }
      return redirect("/admin?tab=community&saved=1");
    }
    const communityToggleMatch = path.match(/^\/admin\/community\/(\d+)\/toggle$/);
    if (communityToggleMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      if (!env.DB) return redirect("/admin?tab=community&saved=error");
      try {
        await env.DB.prepare("UPDATE community_posts SET hidden=1-hidden WHERE id=?")
          .bind(Number(communityToggleMatch[1])).run();
      } catch { return redirect("/admin?tab=community&saved=error"); }
      return redirect("/admin?tab=community&saved=1");
    }
    const communityDeleteMatch = path.match(/^\/admin\/community\/(\d+)\/delete$/);
    if (communityDeleteMatch && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      if (!(await verifiedAdminForm(request))) return json({ error: "forbidden" }, 403);
      if (!env.DB) return redirect("/admin?tab=community&saved=error");
      try {
        await env.DB.prepare("DELETE FROM community_posts WHERE id=?")
          .bind(Number(communityDeleteMatch[1])).run();
      } catch { return redirect("/admin?tab=community&saved=error"); }
      return redirect("/admin?tab=community&saved=1");
    }
    // --- Backup: export everything that is Erfan's, import it back strictly ---
    // NEVER exported: sessions, sync_state, login_attempts.
    if (path === "/admin/export" && request.method === "GET") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const out: Record<string, unknown> = { version: 1, exported_at: new Date().toISOString() };
      // Explicit columns: title_en/title_fa are dead (never read) and are
      // not exported. A failed table read is a 500, never a valid-looking
      // empty backup.
      const tables: [string, string][] = [
        ["project_overrides", "SELECT slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa FROM project_overrides ORDER BY slug"],
        ["gist_overrides", "SELECT * FROM gist_overrides ORDER BY id"],
        ["settings", "SELECT * FROM settings ORDER BY key"],
        ["contact_messages", "SELECT * FROM contact_messages ORDER BY created_at DESC"],
        ["page_views", "SELECT path, day, views FROM page_views ORDER BY day, path"],
        ["community_posts", "SELECT id, source, title, body, shelf, url, created_at, hidden FROM community_posts ORDER BY created_at"],
      ];
      let exportFailed = false;
      for (const [name, sql] of tables) {
        if (!env.DB) { exportFailed = true; break; }
        try {
          const rows = await env.DB.prepare(sql).all();
          out[name] = rows.results ?? [];
        } catch { exportFailed = true; break; }
      }
      if (exportFailed) return json({ error: "Backup export failed — the database could not be read." }, 500);
      const date = new Date().toISOString().slice(0, 10);
      return withSecurity(new Response(JSON.stringify(out, null, 2), {
        headers: {
          "content-type": "application/json",
          "content-disposition": `attachment; filename="erfan-hub-backup-${date}.json"`,
          "cache-control": "no-store",
        },
      }));
    }
    if (path === "/admin/import" && request.method === "POST") {
      if (!(await isAuthed(request, env))) return json({ error: "unauthorized" }, 401);
      const fail = () => redirect("/admin?tab=settings&import=error");
      if (!env.DB) return fail();
      let parsed: unknown;
      try {
        const form = await verifiedAdminForm(request, 5_200_000);
        if (!form) return json({ error: "forbidden" }, 403);
        const file = form.get("backup");
        if (!(file instanceof File) || file.size === 0 || file.size > 5_000_000) return fail();
        parsed = JSON.parse(await file.text());
      } catch { return fail(); }
      // Strict validation BEFORE any write: the whole import is rejected
      // on the first unknown field or wrong type — nothing is half-written.
      const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
      const isStr = (v: unknown): v is string => typeof v === "string";
      const isStrOrNull = (v: unknown): v is string | null => v === null || typeof v === "string";
      const is01 = (v: unknown): v is 0 | 1 => v === 0 || v === 1;
      const isInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);
      const onlyKeys = (o: Record<string, unknown>, keys: string[]) => Object.keys(o).every((k) => keys.includes(k));
      const valid = validateBackup(parsed, { isObj, isStr, isStrOrNull, is01, isInt, onlyKeys });
      if (!valid) return fail();
      const data = parsed as BackupData;
      try {
        const stmts: D1PreparedStatement[] = [];
        for (const r of data.project_overrides) {
          // title_en/title_fa are dead columns: never written, even when
          // an old backup still carries them.
          stmts.push(env.DB.prepare(`INSERT INTO project_overrides (slug, description_en, description_fa, live_url, hidden, featured, sort_order, note_en, note_fa)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET description_en=excluded.description_en, description_fa=excluded.description_fa, live_url=excluded.live_url, hidden=excluded.hidden, featured=excluded.featured, sort_order=excluded.sort_order, note_en=excluded.note_en, note_fa=excluded.note_fa`)
            .bind(r.slug, r.description_en ?? null, r.description_fa ?? null, r.live_url ?? null, SYSTEM_SLUGS.has(r.slug) ? 1 : (r.hidden ?? 1), r.featured ?? 0, r.sort_order ?? 100, r.note_en ?? null, r.note_fa ?? null));
        }
        for (const r of data.gist_overrides) {
          stmts.push(env.DB.prepare("INSERT INTO gist_overrides (id, hidden, sort_order) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET hidden=excluded.hidden, sort_order=excluded.sort_order")
            .bind(r.id, r.hidden ?? 0, r.sort_order ?? 100));
        }
        for (const r of data.settings) {
          stmts.push(env.DB.prepare("INSERT INTO settings (key, value_en, value_fa) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_en=excluded.value_en, value_fa=excluded.value_fa")
            .bind(r.key, r.value_en, r.value_fa));
        }
        for (const r of data.contact_messages) {
          if (r.id !== undefined) {
            stmts.push(env.DB.prepare("INSERT INTO contact_messages (id, name, contact, message, ip, created_at, read) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, contact=excluded.contact, message=excluded.message, ip=excluded.ip, created_at=excluded.created_at, read=excluded.read")
              .bind(r.id, r.name, r.contact ?? "", r.message, r.ip ?? "", r.created_at, r.read));
          } else {
            stmts.push(env.DB.prepare("INSERT INTO contact_messages (name, contact, message, ip, created_at, read) VALUES (?, ?, ?, ?, ?, ?)")
              .bind(r.name, r.contact ?? "", r.message, r.ip ?? "", r.created_at, r.read));
          }
        }
        for (const r of data.page_views ?? []) {
          stmts.push(env.DB.prepare("INSERT INTO page_views (path, day, views) VALUES (?, ?, ?) ON CONFLICT(path, day) DO UPDATE SET views=excluded.views")
            .bind(r.path, r.day, r.views));
        }
        for (const r of data.community_posts ?? []) {
          stmts.push(env.DB.prepare("INSERT INTO community_posts (source, title, body, shelf, url, created_at, hidden) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(url) DO UPDATE SET source=excluded.source, title=excluded.title, body=excluded.body, shelf=excluded.shelf, created_at=excluded.created_at, hidden=excluded.hidden")
            .bind(r.source, r.title ?? "", r.body ?? "", r.shelf ?? "", r.url, r.created_at, r.hidden));
        }
        if (stmts.length > 0) await env.DB.batch(stmts);
      } catch { return fail(); }
      return redirect(`/admin?tab=settings&imported=1&p=${data.project_overrides.length}&g=${data.gist_overrides.length}&s=${data.settings.length}&m=${data.contact_messages.length}&v=${data.page_views?.length ?? 0}&c=${data.community_posts?.length ?? 0}`);
    }

    // --- Admin page (GET /admin, one page with ?tab=) ---
    if (path === "/admin") {
      if (!(await isAuthed(request, env))) return adminHtml(adminLayout("Admin", adminLoginHtml(!env.ADMIN_PASSWORD)));
      const tabParam = url.searchParams.get("tab");
      const tab: AdminTab = tabParam === "gists" || tabParam === "community" || tabParam === "settings" || tabParam === "stats" || tabParam === "messages" ? tabParam : "projects";
      let notice = "";
      if (url.searchParams.get("sync") === "ok") {
        notice = `Synced: ${url.searchParams.get("repos") ?? "?"} repos, ${url.searchParams.get("gists") ?? "?"} gists.`;
      } else if (url.searchParams.get("sync") === "error") {
        const code = url.searchParams.get("code");
        notice = `Sync failed (${code ?? "sync"}) — GitHub limit, network, or the database could not save the snapshot; the old data still shows. Try again in a few minutes.`;
      } else if (url.searchParams.get("saved") === "1") {
        notice = "Saved.";
      } else if (url.searchParams.get("saved") === "error") {
        notice = "Save failed — the database could not be written. Nothing was changed; try again.";
      } else if (url.searchParams.get("imported") === "1") {
        const n = (k: string) => Math.max(0, Math.trunc(Number(url.searchParams.get(k))) || 0);
        notice = `Backup imported: ${n("p")} projects, ${n("g")} gists, ${n("s")} settings, ${n("m")} messages, ${n("v")} view rows, ${n("c")} community posts.`;
      } else if (url.searchParams.get("import") === "error") {
        notice = "Import failed — the backup file is not valid. Nothing was changed.";
      }
      return adminHtml(adminLayout("Admin", await adminPage(env, tab, notice, await csrfToken(request))));
    }
    if (path === "/admin/login") return redirect("/admin");

    // --- Public pages ---
    // Auto-sync and page-view counting happen ONLY for a 200 public-page
    // GET (see trackPublicPage, used by the success returns below):
    // 404s, SEO files, admin and API responses never count and never
    // trigger a sync. The module-level guard in maybeAutoSync dedupes
    // within one isolate only; a fleet of isolates may each attempt once
    // per 10 minutes, which the stale-check keeps harmless.
    const trackPublicPage = (res: Response): Response => {
      if (res.status === 200 && request.method === "GET" && !request.headers.get("x-head-request") && isCountablePage(path)) {
        ctx.waitUntil(recordView(env, path).catch(() => undefined));
        ctx.waitUntil(maybeAutoSync(env, ctx));
      }
      return res;
    };
    const projects = await getProjects(env);
    const gists = await getGists(env);
    const settings = await loadSettings(env);
    const socials = getSocials(settings);
    const sync = await loadSyncState(env);
    const syncedAt = sync?.syncedAt || null;
    const community = await loadCommunityPosts(env);
    const counts = { projects: projects.filter((p) => !p.hidden).length, gists: gists.length, community: community.length };

    // --- Contact form: honeypot + validation + 1 message/min/IP ---
    // The form posts to the language-prefixed path, so a Persian visitor
    // stays on the Persian page for errors and for the sent=1 redirect.
    if ((path === "/contact/message" || path === "/fa/contact/message") && request.method === "POST") {
      if (bodyTooLarge(request, 16384)) return json({ error: "too large" }, 413);
      let form: FormData;
      try { form = await request.formData(); } catch { return json({ error: "bad request" }, 400); }
      const get = (k: string) => String(form.get(k) ?? "");
      const name = get("name").trim();
      const contact = get("contact").trim();
      const message = get("message").trim();
      const contactPath = lang === "fa" ? "/fa/contact" : "/contact";
      const fail = (error: string, status = 400) =>
        html(layout(lang, t.contact, contactHtml(lang, socials, { error, name, contact, message }), counts, "contact", socials, contactPath, syncedAt), status);
      // Honeypot filled: a bot. Pretend success, store nothing.
      if (get("website").trim()) return redirect(`${contactPath}?sent=1`);
      if (!isValidName(name)) return fail(t.contactErrName);
      if (message.length === 0 || message.length > 5000) return fail(t.contactErrMessage);
      if (!isValidContact(contact)) return fail(t.contactErrContact);
      const ip = clientIp(request);
      if (!env.DB) return fail(t.contactErrStore, 500);
      // Atomic rate limit + insert in one statement: two parallel POSTs
      // cannot both read count 0 and both insert. Zero inserted rows
      // means the minute's message already exists.
      try {
        // Retention: contact messages (incl. IP) older than 180 days go.
        await env.DB.prepare("DELETE FROM contact_messages WHERE created_at < ?")
          .bind(Date.now() - 180 * 24 * 60 * 60 * 1000).run().catch(() => undefined);
        const res = await env.DB.prepare(
          "INSERT INTO contact_messages (name, contact, message, ip, created_at, read) SELECT ?, ?, ?, ?, ?, 0 WHERE (SELECT COUNT(*) FROM contact_messages WHERE ip=? AND created_at > ?) = 0")
          .bind(name, contact, message, ip, Date.now(), ip, Date.now() - 60000).run();
        if ((res.meta?.changes ?? 0) === 0) {
          const r = html(layout(lang, t.contact, contactHtml(lang, socials, { error: t.contactErrRate, name, contact, message }), counts, "contact", socials, contactPath, syncedAt), 429);
          r.headers.set("Retry-After", "60");
          return r;
        }
      } catch {
        // The message was NOT stored: say so (500) instead of showing
        // the success banner for a message that never arrived.
        return fail(t.contactErrStore, 500);
      }
      return redirect(`${contactPath}?sent=1`);
    }

    // --- SEO / AI-readability files (from the same snapshot as the pages) ---
    if (path === "/sitemap.xml") {
      return withSecurity(new Response(sitemapXml(projects, gists), { headers: { "content-type": "application/xml; charset=utf-8" } }));
    }
    if (path === "/rss.xml") {
      return withSecurity(new Response(rssXml(projects, gists), { headers: { "content-type": "application/rss+xml; charset=utf-8" } }));
    }
    if (path === "/feed") return redirect("/rss.xml");
    if (path === "/llms.txt") {
      return withSecurity(new Response(llmsTxt(projects, gists), { headers: { "content-type": "text/plain; charset=utf-8" } }));
    }
    if (path === "/llms-full.txt") {
      return withSecurity(new Response(llmsFullTxt(projects, gists), { headers: { "content-type": "text/plain; charset=utf-8" } }));
    }

    if (path === "/" || path === "/fa") return trackPublicPage(html(layout(lang, "Erfan Hub", homeHtml(lang, projects, gists, settings, community), counts, "home", socials, path, syncedAt, { description: settings[`about_${lang}`] || t.aboutText })));
    if (path === "/projects" || path === "/fa/projects") return trackPublicPage(html(layout(lang, t.projects, projectsHtml(lang, projects), counts, "projects", socials, path, syncedAt, { description: lang === "fa" ? "همه پروژه‌های متن‌باز عرفان هاب — ابزار شبکه، ابزار ترمینال، ربات تلگرام و وب‌اپ با Go و پایتون و پاورشل، با کد و دانلود مستقیم." : SECTION_SUMMARIES.projects })));
    if (path === "/gists" || path === "/fa/gists") return trackPublicPage(html(layout(lang, t.gists, gistsHtml(lang, gists), counts, "gists", socials, path, syncedAt, { description: lang === "fa" ? "چیت‌شیت‌ها و راهنماهای عرفان هاب — گیت، لینوکس، داکر، پاورشل و اومارچی، به فارسی و انگلیسی." : SECTION_SUMMARIES.gists })));
    if (path === "/community" || path === "/fa/community") return trackPublicPage(html(layout(lang, t.community, communityHtml(lang, community), counts, "community", socials, path, syncedAt, { description: lang === "fa" ? "کامیونیتی عرفان هاب — پست‌های کانال تلگرام و توییتر، همه در سایت با لینک دقیق پست اصلی." : SECTION_SUMMARIES.community })));
    if (path === "/skills" || path === "/fa/skills") return trackPublicPage(html(layout(lang, t.skills, skillsHtml(lang, settings), counts, "skills", socials, path, syncedAt, { description: lang === "fa" ? "مهارت‌های عرفان هاب — Go، پایتون، پاورشل، تایپ‌اسکریپت، لینوکس، شبکه، Cloudflare Workers و ربات تلگرام." : SECTION_SUMMARIES.skills })));
    if (path === "/about" || path === "/fa/about") return trackPublicPage(html(layout(lang, t.about, aboutHtml(lang, settings), counts, "about", socials, path, syncedAt, { description: settings[`about_${lang}`] || t.aboutText })));
    if (path === "/contact" || path === "/fa/contact") {
      const banner = url.searchParams.get("sent") === "1"
        ? `<div class="card" style="margin-bottom:16px"><b>${esc(t.contactFormSent)}</b></div>`
        : "";
      return trackPublicPage(html(layout(lang, t.contact, banner + contactHtml(lang, socials), counts, "contact", socials, path, syncedAt, { description: lang === "fa" ? "تماس با عرفان هاب — گیت‌هاب، گیست، تلگرام و ایکس." : SECTION_SUMMARIES.contact })));
    }

    const m = path.match(/^\/(?:fa\/)?gist\/([a-z0-9]+)$/);
    if (m) {
      const g = gists.find((x) => x.id === m[1]);
      if (!g) return html(layout(lang, "404", notFoundBody(lang, "Gist not found."), counts, "gists", socials, path, syncedAt), 404);
      const langs = gistLangs(g);
      if (langs !== "both" && lang !== gistCanonicalLang(g)) {
        // Single-language gist requested in its other language: there is
        // only one real page — redirect to it, keeping a valid ?file=.
        const f = url.searchParams.get("file");
        const q = f && g.files.includes(f) ? `?file=${encodeURIComponent(f)}` : "";
        return redirect(`${gistCanonicalPath(g)}${q}`);
      }
      return trackPublicPage(html(layout(lang, g.description, gistDetailHtml(lang, g, url.searchParams.get("file"), { prev: gists[gists.indexOf(g) - 1], next: gists[gists.indexOf(g) + 1] }), counts, "gists", socials, path, syncedAt, { description: g.description, ogType: "article", langs, hideLangSwitch: langs !== "both" }, url.search)));
    }
    const pm = path.match(/^\/(?:fa\/)?project\/([a-z0-9-]+)$/);
    if (pm) {
      const p = projects.find((x) => x.slug === pm[1]);
      if (!p || p.hidden) return html(layout(lang, "404", notFoundBody(lang, "Project not found."), counts, "", socials, path, syncedAt), 404);
      const readme = lang === "fa" ? p.readmeFa : p.readmeEn;
      const otherReadme = lang === "fa" ? p.readmeEn : p.readmeFa;
      const projDesc = readmeSnippet(readme) || readmeSnippet(otherReadme) || (lang === "fa" ? p.descriptionFa : p.descriptionEn);
      // Per-page OG image: the README's first raster image, else the
      // default /og.png. An SVG first image (e.g. cheat-terminal's
      // docs/screenshots/01-main.svg) falls back to the default.
      const base = readmeBase(p);
      const ogImage = firstReadmeImage(readme, base.imgBase) ?? firstReadmeImage(otherReadme, base.imgBase) ?? undefined;
      return trackPublicPage(html(layout(lang, p.name, projectHtml(lang, p), counts, "projects", socials, path, syncedAt, { description: projDesc, ogType: "article", ogImage })));
    }
    return html(layout(lang, "404", notFoundBody(lang, "Page not found."), counts, "", socials, path, syncedAt), 404);
  },
};
export default worker;
