# website-erffan v2 — Portfolio (TypeScript + Cloudflare Worker + D1)

English main, Persian second. Same e-paper look as v1 (black / white,
`--accent: #0066ff`), new engine underneath: no Astro, no framework.
One Worker serves the site, the project detail pages and the admin panel.
Free on Cloudflare, no card needed.

## What it is

- **Home `/` (EN) and `/fa` (FA, RTL)** — hero, projects, gists, skills,
  about, contact.
- **Project detail `/project/<slug>` and `/fa/project/<slug>`** — the
  project's README, rendered as-is from GitHub: `README.md` on the
  English page, `README_fa.md` on the Persian page (if the Persian
  README is missing, the English one is shown and marked). Plus repo
  facts (language, stars, last update), live link when one exists, and
  the latest GitHub release with a **direct download link per file**
  (`github.com/<user>/<repo>/releases/download/<tag>/<file>`).
  When a project has no release, the page says so plainly and shows
  **no download link** — nothing is invented.
- **Gists `/gists`** — replaces the old articles section. All public
  gists, fetched from GitHub with their file contents, and read **on
  this site** at `/gist/<id>` (English file on the English page,
  Persian file on the Persian page, file switcher when a gist has
  both; the original gist link stays on the page). The sync fetches
  gist contents from their raw URLs, which cost no API quota.
- **Admin `/admin`** — no link to it on the public site. Login with
  `ADMIN_PASSWORD` (wrangler secret, no default password). One owner
  per field, no duplicates: GitHub owns name, README, stars, language,
  updated and release; admin owns visibility, order, featured, live URL
  and note per project, hidden per gist, and the site's own text (hero,
  about, skills, contact links). There is **no dashboard**: `/admin`
  goes straight to the Projects manager, which is the admin's home —
  sync status + Sync now on top (with a plain-language result after
  each sync), then one row per project with the note and live link
  editable inline (one Save per row) and one-click Visible / Featured
  toggles. GitHub's columns are status only — they never change from
  the admin. Sync now is also in the header, on every admin page.
  Projects without a release show no release tag on their card and no
  release section (or Updated pill) on their detail page.
- **Pages — one per menu item:** `/` is the hero only; `/projects`,
  `/gists`, `/skills`, `/about` and `/contact` are separate pages
  (each with `/fa/` variant). No stacked sections, no releases count
  on the home page. The sidebar holds only navigation; language,
  dark mode and the full social list (GitHub, Gist, Telegram, X,
  Website — all from the GitHub profile README) live in the footer.
  The original favicon (black square, "ff", from the repo history)
  is served at `/favicon.svg` and `/favicon.ico`.
  (`#EEE9DF`), near-black ink, 2px black borders, hard offset shadows,
  one pale-yellow accent (`#FADD7C`), bold uppercase headings, pastel
  icon tiles, a persistent sidebar with counts so every section is one
  click away, and a live search filter over projects and gists. Admin
  uses the same language: one `/admin` page, no sidebar, no dashboard,
  no per-project edit pages — tabs for Projects / Gists / Settings /
  Stats / Messages, a header with Sync now / View site / Logout.
  Stats shows page views (UTC days, bots included); Messages is the
  inbox for the contact form; Settings holds the backup export and
  import (JSON, validated before any write).
  a Cron trigger runs the same sync as the admin "Sync now" button. It
  fetches all repos (with the latest release and both READMEs per repo)
  and all gists (with file contents), stores the snapshot in D1, and the
  public pages read that snapshot. READMEs come from
  raw.githubusercontent.com, one fetch per file on the repo's own
  default_branch (a 404 means absent; any other failure keeps the
  previous README instead of wiping it) and gist contents from their
  raw URLs — neither costs API quota, so a sync needs only ~13 API
  calls and at most 48 subrequests in total (Workers Free allows 50);
  without a token the shared 60/hour limit can still fail the list
  fetch, and the admin then says the sync failed instead of silently
  serving old data. A failed snapshot save is reported the same way,
  never as a success. A new repo, a new gist, a new release or an
  edited README shows up on the site within an hour — or immediately
  after "Sync now". Before the first sync the site serves the seed
  data in `src/data.ts`, so it never renders empty.
  The language switch keeps the exact page (same path, other language
  prefix); README and gist text direction follows the content's own
  language (Persian files render RTL even on the English page), while
  code blocks always stay LTR.

## Verified data (checked live 2026-12-04)

12 repos, 7 gists. Real releases exist for only 4 repos:
KeyLayoutFixer-Ultimate v1.0.1, gist-sync v1.9.0, cheat-terminal v1.5.0,
server-tester v2.2.0. `net-tester` has **no release** — source only.
Live links used only where verified: blood-test-explainer
(`blood-test-explainer.erffanhub.workers.dev`),
web-cheat-terminal
(`web-cheat-terminal.terminal88project.workers.dev`),
Website-Status-Checker (GitHub Pages), erffanhub-bot (Telegram).
`server-tester` and `Network-Ping-Pro` are marked "Merged into
net-tester" and are not featured. The profile repo `erffanhub-00` and
this site itself are hidden by default (admin can unhide them).

## Run locally

```sh
npm install
cp .dev.vars.example .dev.vars   # put a local ADMIN_PASSWORD in it
npm run db:migrate:local
npm run dev                      # http://localhost:8787
```

## Deploy

```sh
wrangler d1 create portfolio
# put the printed database_id in wrangler.toml
wrangler d1 migrations apply portfolio --remote
wrangler secret put ADMIN_PASSWORD
npm run deploy
```

## نسخه فارسی

سایت شخصی عرفان — پورتفولیو، انگلیسی اصلی و فارسی دومی. ظاهر همان
سیاه‌سفید قبلی، موتور جدید: TypeScript با Cloudflare Worker و D1،
بدون فریم‌ورک. صفحه جزئیات هر پروژه، بخش گیست‌ها به‌جای مقالات، و
پنل مدیریت در `/admin` با رمز عبور (سکرت ورکر، بدون رمز پیش‌فرض).
