# website-erffan

> [فارسی](README_fa.md)

Live: [website-erffan.erffanhub.workers.dev](https://website-erffan.erffanhub.workers.dev)

My personal portfolio site. English is the main language and Persian is
second. One TypeScript Cloudflare Worker with a D1 database serves the
public site, the project and gist pages, and the admin panel — no
framework.

## What it is

- **Home `/` (EN) and `/fa` (FA, RTL)** — hero first, with separate
  `/projects`, `/gists`, `/skills`, `/about` and `/contact` pages, each
  with a `/fa/` variant.
- **Project pages `/project/<slug>`** — the project's own README rendered
  from GitHub (`README.md` in English, `README_fa.md` in Persian; if the
  Persian README is missing, the English one is shown and marked), plus
  repo facts, a live link when one exists, and the latest GitHub release
  with a direct download link per file. A project with no release says
  so plainly and shows no download link — nothing is invented.
- **Gist pages `/gists` and `/gist/<id>`** — public gists are read on
  this site instead of sending the reader straight to gist.github.com.
  A bilingual gist shows the file matching the page language; a
  single-language gist keeps its own language and canonical URL.
- **Admin `/admin`** — login with the `ADMIN_PASSWORD` Worker secret
  (no default password). Tabs for Projects, Gists, Settings, Stats and
  Messages, with Sync now in the header.
- **Look** — cream paper background (`#EEE9DF`), near-black ink, 2px
  black borders, hard offset shadows, one pale-yellow accent
  (`#FADD7C`), bold uppercase headings, pastel icon tiles, a persistent
  sidebar with counts, and a live search filter over projects and
  gists. The admin uses the same visual language.

## How the data stays current

A Cron trigger runs the same sync as the admin "Sync now" button. It
fetches the public repos (with the latest release and both READMEs per
repo) and the public gists (with file contents), stores the snapshot
in D1, and the public pages read that snapshot. READMEs and gist
contents come from raw URLs, which cost no GitHub API quota, so a sync
stays inside the Workers Free subrequest budget. A failed fetch keeps
the previous value instead of wiping it; only a genuine 404 means
"absent". Forks and archived repos are skipped by the sync.

One owner per field, no duplicates:

- **GitHub owns** name, README, stars, language, last update and
  release.
- **Admin owns** visibility, order, featured, live URL and note per
  project, hidden state per gist, and the site's own text.

The profile repo `erffanhub-00` and this site itself are hidden by
default. Before the first sync the site serves the seed fallback in
`src/data.ts`, so it never renders empty. The language switch keeps
the exact page; README and gist text direction follows the content's
own language, while code blocks always stay LTR.

## Seed fallback

`src/data.ts` is only the pre-sync fallback. It currently covers the
13 public repos and 7 public gists, including `worker-auto-deploy`.
Verified live links in the seed: blood-test-explainer
(`blood-test-explainer.erffanhub.workers.dev`), web-cheat-terminal
(`web-cheat-terminal.erffanhub.workers.dev`), Website-Status-Checker
(GitHub Pages) and erffanhub-bot (Telegram). Real releases exist for
KeyLayoutFixer-Ultimate, gist-sync, cheat-terminal and server-tester;
`net-tester` has no release yet and is shown as source only.
`server-tester` and `Network-Ping-Pro` are marked as merged into
net-tester and are not featured.

## Run locally

```sh
npm install
cp .dev.vars.example .dev.vars   # put a local ADMIN_PASSWORD in it
npm run db:migrate:local
npm run dev                      # http://localhost:8787
```

Optional local snapshot seed (generates `seed.sql`, then loads it into
local D1):

```sh
npm run db:seed:local
```

## Deploy

Deploys run through GitHub Actions on code changes to `main`
(`src/**`, `wrangler.toml`, package files, `migrations/**`). A
README-only push does not deploy. Manual deploy:

```sh
wrangler d1 create portfolio
# put the printed database_id in wrangler.toml
wrangler d1 migrations apply portfolio --remote
wrangler secret put ADMIN_PASSWORD
npm run deploy
```

## Project structure

- `src/index.ts` — the Worker: routing, rendering, admin, sync.
- `src/data.ts` — seed fallback projects, gists and skills.
- `migrations/` — D1 schema migrations.
- `scripts/seed-local.py` — generates the optional local `seed.sql`.
- `scripts/make-icons.py` — regenerates the PWA icons.

## License

MIT — see [LICENSE](LICENSE).

---

## Me
[![Telegram](https://img.shields.io/badge/Telegram-erffan__hub-blue?style=for-the-badge&logo=telegram)](https://t.me/erffan_hub)
[![Twitter](https://img.shields.io/badge/Twitter-@Erffanhub__00-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Erffanhub_00)
[![Gist](https://img.shields.io/badge/Gist-Profile-000000?style=for-the-badge&logo=github)](https://gist.github.com/erffanhub-00)
[![Github](https://img.shields.io/badge/Github-Profile-000000?style=for-the-badge&logo=github)](https://github.com/erffanhub-00)
