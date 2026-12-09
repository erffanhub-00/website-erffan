# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub Security Advisories
("Report a vulnerability" on this repository's Security tab) instead of a
public issue. Include the affected URL/route and steps to reproduce. Do not
include real credentials or personal data in the report.

## Scope

This repository is a personal portfolio Cloudflare Worker + D1 database.
In scope: the Worker code in `src/`, the GitHub Actions workflows, and the
admin/contact/sync flows. Out of scope: Cloudflare/GitHub platform issues
(report those to the platform) and content of linked external sites.

## Secrets

No secrets live in this repository. `ADMIN_PASSWORD` and the optional
`GITHUB_TOKEN` are Cloudflare Worker secrets (`wrangler secret put ...`).
Local `.dev.vars` / `.env*` files are git-ignored and must never be
committed. If a secret is ever committed, rotate it first, then clean
history — deletion alone is not enough.
