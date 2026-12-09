# Contributing to website-erffan

Thanks for looking at the code. This is a personal portfolio site, so
changes that keep it simple, fast and bilingual are the most useful.

## Before you start

- Open an issue first for anything larger than a small fix, so the
  direction can be agreed before code is written.
- Keep the sync ownership model intact: GitHub owns name, README,
  stars, language, last update and release; the admin owns visibility,
  order, featured, live URL and note. Do not add a second source of
  truth for the same field.
- Project READMEs stay `README.md` (English) and `README_fa.md`
  (Persian). Gists keep their single-language or bilingual file logic.

## Local setup

```sh
npm install
cp .dev.vars.example .dev.vars   # put a local ADMIN_PASSWORD in it
npm run db:migrate:local
npm run dev
```

## Checks

Run the type check before opening a pull request:

```sh
npm run check
```

Also click through the home, projects, gists and admin pages in both
English and Persian if your change touches rendering or routing.

## Style

- TypeScript, no framework, no new runtime dependency without a clear
  reason.
- Clear names, small functions, comments only where the why is not
  obvious.
- No emojis in code or commit messages.
