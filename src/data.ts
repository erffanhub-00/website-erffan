// Seed fallback — releases and live URLs verified live on 2026-12-04;
// repo/gist list refreshed 2026-12-10 (worker-auto-deploy added, gist
// file names and descriptions aligned with the planned renames).
// This is only the pre-sync fallback: the GitHub sync and admin
// overrides in D1 win over it.

export interface ReleaseAsset { name: string; sizeMB: number; }
export interface Release { tag: string; published: string; assets: ReleaseAsset[]; }

export interface Project {
  slug: string;
  name: string;
  language: string | null;
  stars: number;
  updated: string; // YYYY-MM-DD
  repoUrl: string;
  liveUrl: string | null;
  descriptionEn: string;
  descriptionFa: string;
  // Project README, fetched from GitHub by the sync (README.md = EN,
  // README_fa.md = FA). The README is the project's description on the site;
  // descriptionEn/Fa above are only the fallback when no README is synced yet.
  readmeEn?: string | null;
  readmeFa?: string | null;
  release: Release | null;
  noteEn: string | null;
  noteFa: string | null;
  featured: boolean;
  hidden: boolean;
  sortOrder: number;
}

export interface Gist {
  id: string;
  description: string;
  files: string[];
  updated: string;
  url: string;
  // File contents, fetched by the sync (raw gist URLs) so the site can show
  // each gist in-site instead of linking straight out to gist.github.com.
  contents?: Record<string, string>;
  // Raw URL per file, so relative images/links inside a gist resolve.
  rawUrls?: Record<string, string>;
  // Admin-curated order (gist_overrides.sort_order); default 100.
  sortOrder?: number;
}

const GH = "https://github.com/erffanhub-00";

export const PROJECTS: Project[] = [
  {
    slug: "net-tester", name: "net-tester", language: "Go", stars: 1,
    updated: "2026-11-25", repoUrl: `${GH}/net-tester`, liveUrl: null,
    descriptionEn: "A single Go GUI network tester merging Network-Ping-Pro and server-tester. Live ping with a big current readout, continuous ping graph and stats, editable categories and targets, bulk import, and a ranking tab. Windows is the priority platform.",
    descriptionFa: "یک ابزار گرافیکی تست شبکه با Go که Network-Ping-Pro و server-tester را در یک پروژه ادغام می‌کند. پینگ زنده با نمایش بزرگ مقدار فعلی، نمودار و آمار، دسته‌بندی و هدف‌های قابل ویرایش، ایمپورت دسته‌ای و تب رتبه‌بندی. پلتفرم اصلی ویندوز است.",
    release: null, noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 1,
  },
  {
    slug: "blood-test-explainer", name: "blood-test-explainer", language: "TypeScript", stars: 1,
    updated: "2026-11-25", repoUrl: `${GH}/blood-test-explainer`,
    liveUrl: "https://blood-test-explainer.erffanhub.workers.dev/",
    descriptionEn: "Upload a blood-test sheet (PDF or photo) and it explains only the numbers on that sheet, in simple Persian — using the reference range only as printed on the sheet. No diagnosis, no treatment advice.",
    descriptionFa: "برگه آزمایش را (PDF یا عکس) آپلود می‌کنی و فقط عددهای همان برگه را به زبان ساده فارسی توضیح می‌دهد — بازه مرجع فقط همان چیزی که روی برگه چاپ شده. بدون تشخیص بیماری و بدون توصیه درمان.",
    release: null, noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 2,
  },
  {
    slug: "keylayoutfixer-ultimate", name: "KeyLayoutFixer-Ultimate", language: "Python", stars: 1,
    updated: "2026-11-11", repoUrl: `${GH}/KeyLayoutFixer-Ultimate`, liveUrl: null,
    descriptionEn: "A cross-platform Persian-English keyboard layout converter, rebuilt from an old AutoHotkey project. A `klf` terminal tool (interactive + pipe) and a `klf tray` mode with a global hotkey. The mapping was verified against ISIRI 9147.",
    descriptionFa: "تبدیل‌کننده چیدمان صفحه‌کلید فارسی و انگلیسی، کراس‌پلتفرم، بازسازی‌شده از یک پروژه قدیمی AutoHotkey. ابزار ترمینالی `klf` و حالت tray با کلید میانبر سراسری. جدول تبدیل با استاندارد ISIRI 9147 بررسی و اصلاح شده است.",
    release: { tag: "v1.0.1", published: "2026-11-18", assets: [
      { name: "klf-windows-x86_64.exe", sizeMB: 16.7 },
      { name: "klf-macos-arm64", sizeMB: 15.0 },
      { name: "klf-linux-x86_64", sizeMB: 32.1 },
      { name: "keylayoutfixer-1.0.0-py3-none-any.whl", sizeMB: 0.1 },
      { name: "keylayoutfixer-1.0.0.tar.gz", sizeMB: 0.1 },
    ]},
    noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 3,
  },
  {
    slug: "gist-sync", name: "gist-sync", language: "Python", stars: 1,
    updated: "2026-11-18", repoUrl: `${GH}/gist-sync`, liveUrl: null,
    descriptionEn: "A stdlib-only Python program that manages all of my GitHub gists from one folder — pull, push, auto-sync and clone, without renaming any file. Ships as a standalone Linux binary too.",
    descriptionFa: "برنامه‌ای با پایتون خالص (بدون وابستگی) که همه گیست‌های گیت‌هابم را از یک پوشه مدیریت می‌کند — pull و push و همگام‌سازی خودکار، بدون تغییر نام هیچ فایلی. نسخه باینری مستقل لینوکس هم دارد.",
    release: { tag: "v1.9.0", published: "2026-11-18", assets: [
      { name: "gist-sync-linux-x86_64", sizeMB: 7.2 },
      { name: "gist-sync-v1.9.0.zip", sizeMB: 0.1 },
    ]},
    noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 4,
  },
  {
    slug: "cheat-terminal", name: "cheat-terminal", language: "Go", stars: 1,
    updated: "2026-11-18", repoUrl: `${GH}/cheat-terminal`, liveUrl: null,
    descriptionEn: "A Go, SQLite and Bubbletea terminal cheat-sheet search tool. Search Linux, PowerShell, Docker and Git cheat sheets from the terminal, with a web version as well.",
    descriptionFa: "ابزار جست‌وجوی چیت‌شیت در ترمینال با Go و SQLite و Bubbletea. چیت‌شیت‌های لینوکس، پاورشل، داکر و گیت را از ترمینال می‌گردی؛ نسخه وب هم دارد.",
    release: { tag: "v1.5.0", published: "2026-11-18", assets: [
      { name: "cheat-terminal-windows-amd64.exe", sizeMB: 12.5 },
      { name: "cheat-terminal-linux-amd64", sizeMB: 12.4 },
      { name: "cheat-terminal-darwin-arm64", sizeMB: 12.0 },
      { name: "cheat-terminal-darwin-amd64", sizeMB: 12.4 },
    ]},
    noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 5,
  },
  {
    slug: "web-cheat-terminal", name: "web-cheat-terminal", language: "JavaScript", stars: 1,
    updated: "2026-11-18", repoUrl: `${GH}/web-cheat-terminal`,
    liveUrl: "https://web-cheat-terminal.erffanhub.workers.dev",
    descriptionEn: "The web version of cheat-terminal: search the same cheat sheets from the browser, with live search, categories, favourites and history — no install, no login. Content is managed from its own /admin panel.",
    descriptionFa: "نسخه وب cheat-terminal: همان چیت‌شیت‌ها را از مرورگر می‌گردی، با جست‌وجوی زنده، دسته‌بندی، علاقه‌مندی‌ها و تاریخچه — بدون نصب و بدون ورود. محتوا از پنل /admin خودش مدیریت می‌شود.",
    release: null, noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 6,
  },
  {
    slug: "worker-auto-deploy", name: "worker-auto-deploy", language: null, stars: 0,
    updated: "2026-12-08", repoUrl: `${GH}/worker-auto-deploy`, liveUrl: null,
    descriptionEn: "One shared auto-deploy flow for Cloudflare Workers: onboard a repo with one workflow run, then code pushes to main deploy themselves. Docs-only pushes deploy nothing.",
    descriptionFa: "یک جریان دیپلوی خودکار مشترک برای ورکرهای کلودفلر: هر ریپو با یک اجرای ورک‌فلو وصل می‌شود و بعد پوش کد به main خودش دیپلوی می‌شود. پوشی که فقط مستندات را عوض کند دیپلوی نمی‌شود.",
    release: null, noteEn: null, noteFa: null, featured: true, hidden: false, sortOrder: 7,
  },
  {
    slug: "erffanhub-bot", name: "erffanhub-bot", language: "JavaScript", stars: 1,
    updated: "2026-11-07", repoUrl: `${GH}/erffanhub-bot`,
    liveUrl: "https://t.me/erffanhubbot",
    descriptionEn: "A public Telegram file-library bot: I send it files in a private group, it gives each one an ID, and anyone can request a file by ID or search by name. Premium files, wallet payments by receipt, and an owner dashboard.",
    descriptionFa: "یک ربات عمومی تلگرام برای کتابخانه فایل: فایل‌ها را در گروه خصوصی برایش می‌فرستم، به هر کدام یک شماره می‌دهد و هر کسی می‌تواند با شماره یا جست‌وجوی نام، فایل را بگیرد. فایل پریمیوم، پرداخت با رسید و داشبورد مالک هم دارد.",
    release: null, noteEn: null, noteFa: null, featured: false, hidden: false, sortOrder: 8,
  },
  {
    slug: "website-status-checker", name: "Website-Status-Checker", language: "JavaScript", stars: 1,
    updated: "2026-11-06", repoUrl: `${GH}/Website-Status-Checker`,
    liveUrl: "https://erffanhub-00.github.io/Website-Status-Checker/",
    descriptionEn: "A small tool that checks whether a website is up and shows its status.",
    descriptionFa: "ابزار کوچکی برای بررسی اینکه یک وب‌سایت بالا است یا نه و نمایش وضعیت آن.",
    release: null, noteEn: null, noteFa: null, featured: false, hidden: false, sortOrder: 9,
  },
  {
    slug: "server-tester", name: "server-tester", language: "PowerShell", stars: 1,
    updated: "2026-11-07", repoUrl: `${GH}/server-tester`, liveUrl: null,
    descriptionEn: "A PowerShell server tester. Superseded: merged into net-tester, kept here for the record.",
    descriptionFa: "ابزار تست سرور با پاورشل. جایگزین شده است: در net-tester ادغام شد و اینجا فقط برای سابقه مانده است.",
    release: { tag: "v2.2.0", published: "2026-11-18", assets: [
      { name: "server-tester-v2.2.0.zip", sizeMB: 0.1 },
    ]},
    noteEn: "Merged into net-tester", noteFa: "در net-tester ادغام شد",
    featured: false, hidden: false, sortOrder: 10,
  },
  {
    slug: "network-ping-pro", name: "Network-Ping-Pro", language: "Python", stars: 1,
    updated: "2026-11-06", repoUrl: `${GH}/Network-Ping-Pro`, liveUrl: null,
    descriptionEn: "A Python network ping tool. Superseded: merged into net-tester, kept here for the record.",
    descriptionFa: "ابزار پینگ شبکه با پایتون. جایگزین شده است: در net-tester ادغام شد و اینجا فقط برای سابقه مانده است.",
    release: null,
    noteEn: "Merged into net-tester", noteFa: "در net-tester ادغام شد",
    featured: false, hidden: false, sortOrder: 11,
  },
  {
    slug: "website-erffan", name: "website-erffan", language: "TypeScript", stars: 1,
    updated: "2026-12-08", repoUrl: `${GH}/website-erffan`,
    liveUrl: "https://website-erffan.erffanhub.workers.dev/",
    descriptionEn: "This site itself — a TypeScript Cloudflare Worker with a D1 database, English main and Persian second, no framework.",
    descriptionFa: "خود همین سایت — یک Cloudflare Worker با TypeScript و دیتابیس D1، انگلیسی اصلی و فارسی دوم، بدون فریم‌ورک.",
    release: null, noteEn: null, noteFa: null, featured: false, hidden: true, sortOrder: 12,
  },
  {
    slug: "erffanhub-00", name: "erffanhub-00", language: null, stars: 1,
    updated: "2026-11-11", repoUrl: `${GH}/erffanhub-00`, liveUrl: null,
    descriptionEn: "My GitHub profile README repository.",
    descriptionFa: "ریپوی README پروفایل گیت‌هابم.",
    release: null, noteEn: null, noteFa: null, featured: false, hidden: true, sortOrder: 13,
  },
];

export const GISTS: Gist[] = [
  { id: "b9defe688de21764d08e613a68953836", description: "راهنمای جامع اومارچی (Omarchy — Arch + Hyprland) — فارسی، از دستورات پایه تا پیشرفته برای برنامه‌نویسی، کار روزمره و وب‌گردی", files: ["omarchy-linux-guide-fa.md"], updated: "2026-11-11", url: "https://gist.github.com/erffanhub-00/b9defe688de21764d08e613a68953836" },
  { id: "2c1ba425a3ca0b937937368e94b9cb46", description: "Docker Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)", files: ["docker-cheatsheet-en.md", "docker-cheatsheet-fa.md"], updated: "2026-11-07", url: "https://gist.github.com/erffanhub-00/2c1ba425a3ca0b937937368e94b9cb46" },
  { id: "708d3c1617d9d044873536179f878c36", description: "PowerShell Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)", files: ["powershell-cheatsheet-en.md", "powershell-cheatsheet-fa.md"], updated: "2026-11-07", url: "https://gist.github.com/erffanhub-00/708d3c1617d9d044873536179f878c36" },
  { id: "7fcbf8721443ea30143bc76d40c21747", description: "Linux Commands Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)", files: ["linux-cheatsheet-en.md", "linux-cheatsheet-fa.md"], updated: "2026-11-07", url: "https://gist.github.com/erffanhub-00/7fcbf8721443ea30143bc76d40c21747" },
  { id: "25a903f2ee822b97c9132ef0e80186f1", description: "Git Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)", files: ["git-cheatsheet-en.md", "git-cheatsheet-fa.md"], updated: "2026-11-07", url: "https://gist.github.com/erffanhub-00/25a903f2ee822b97c9132ef0e80186f1" },
  { id: "91ca6cf9de61fbd124926103387507f8", description: "راهنمای جامع دستورات هرمس (Hermes Agent) — فارسی، بررسی‌شده با مرجع رسمی", files: ["hermes-commands-guide-fa.md"], updated: "2026-11-06", url: "https://gist.github.com/erffanhub-00/91ca6cf9de61fbd124926103387507f8" },
  { id: "d8f291636141e097d66f2a93a3982cbe", description: "Minimal prompt to turn a project tree into CMD & PowerShell commands.", files: ["prompt-build-tree-structure-en.md"], updated: "2026-11-06", url: "https://gist.github.com/erffanhub-00/d8f291636141e097d66f2a93a3982cbe" },
];

export const SKILLS_EN = ["Go", "Python", "PowerShell", "TypeScript / JavaScript", "GitHub Actions", "Linux / Omarchy", "Networking", "Cloudflare Workers + D1", "Telegram bots", "SQLite"];
export const SKILLS_FA = ["Go", "پایتون", "پاورشل", "تایپ‌اسکریپت / جاوااسکریپت", "GitHub Actions", "لینوکس / اومارچی", "شبکه", "Cloudflare Workers + D1", "ربات تلگرام", "SQLite"];

export function directDownload(repo: string, tag: string, file: string): string {
  return `https://github.com/erffanhub-00/${encodeURIComponent(repo)}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(file)}`;
}
