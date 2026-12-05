#!/usr/bin/env python3
"""Seed local D1 sync_state from ~/workspace/readme-audit/ (real data).

Builds the same repos/gists snapshot the GitHub sync would produce, using
the audit copies of every README and gist file, and writes seed.sql for
`wrangler d1 execute portfolio --local --file=seed.sql`.
"""
import json, os, re, sys

AUDIT = "/home/hatch/workspace/readme-audit"
OUT = "/home/hatch/workspace/website-erffan-rebuild/seed.sql"
USER = "erffanhub-00"

# Releases from the seed data in src/data.ts (verified live 2026-12-04).
RELEASES = {
    "KeyLayoutFixer-Ultimate": ("v1.0.1", "2026-11-18", [("klf-windows-x86_64.exe", 16.7), ("klf-macos-arm64", 15.0), ("klf-linux-x86_64", 32.1), ("keylayoutfixer-1.0.0-py3-none-any.whl", 0.1), ("keylayoutfixer-1.0.0.tar.gz", 0.1)]),
    "gist-sync": ("v1.9.0", "2026-11-18", [("gist-sync-linux-x86_64", 7.2), ("gist-sync-v1.9.0.zip", 0.1)]),
    "cheat-terminal": ("v1.5.0", "2026-11-18", [("cheat-terminal-windows-amd64.exe", 12.5), ("cheat-terminal-linux-amd64", 12.4), ("cheat-terminal-darwin-arm64", 12.0), ("cheat-terminal-darwin-amd64", 12.4)]),
    "server-tester": ("v2.2.0", "2026-11-18", [("server-tester-v2.2.0.zip", 0.1)]),
}
UPDATED = {
    "net-tester": "2026-11-25", "blood-test-explainer": "2026-11-25",
    "KeyLayoutFixer-Ultimate": "2026-11-11", "gist-sync": "2026-11-18",
    "cheat-terminal": "2026-11-18", "web-cheat-terminal": "2026-11-18",
    "erffanhub-bot": "2026-11-07", "Website-Status-Checker": "2026-11-06",
    "server-tester": "2026-11-07", "Network-Ping-Pro": "2026-11-06",
    "website-erffan": "2026-11-06", "erffanhub-00": "2026-11-11",
}
LANG = {"net-tester": "Go", "blood-test-explainer": "TypeScript",
        "KeyLayoutFixer-Ultimate": "Python", "gist-sync": "Python",
        "cheat-terminal": "Go", "web-cheat-terminal": "JavaScript",
        "erffanhub-bot": "JavaScript", "Website-Status-Checker": "JavaScript",
        "server-tester": "PowerShell", "Network-Ping-Pro": "Python",
        "website-erffan": "Astro", "erffanhub-00": None}
HOMEPAGE = {
    "blood-test-explainer": "https://blood-test-explainer.erffanhub.workers.dev/",
    "web-cheat-terminal": "https://web-cheat-terminal.terminal88project.workers.dev",
    "erffanhub-bot": "https://t.me/erffanhubbot",
    "Website-Status-Checker": "https://erffanhub-00.github.io/Website-Status-Checker/",
}

def read(p):
    try:
        with open(p, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return None

repos = []
for name in sorted(os.listdir(AUDIT)):
    d = os.path.join(AUDIT, name)
    if not os.path.isdir(d) or name == "gists":
        continue
    rel = None
    if name in RELEASES:
        tag, pub, assets = RELEASES[name]
        rel = {"tag": tag, "published": pub,
               "assets": [{"name": a, "sizeMB": s} for a, s in assets]}
    repos.append({
        "name": name, "description": "", "language": LANG.get(name),
        "stargazers_count": 1, "updated_at": UPDATED.get(name, "2026-11-06") + "T00:00:00Z",
        "homepage": HOMEPAGE.get(name), "html_url": f"https://github.com/{USER}/{name}",
        "default_branch": "main", "latest_release": rel,
        "readme_en": read(os.path.join(d, "README.md")),
        "readme_fa": read(os.path.join(d, "README_fa.md")),
    })

# The two hidden repos are not in the audit (nothing to read), but the real
# sync returns them with null release/README — include them so the local
# site has the same 12 repos / 10 visible split as live.
for name in ("website-erffan", "erffanhub-00"):
    repos.append({
        "name": name, "description": "", "language": LANG.get(name),
        "stargazers_count": 1, "updated_at": UPDATED.get(name, "2026-11-06") + "T00:00:00Z",
        "homepage": None, "html_url": f"https://github.com/{USER}/{name}",
        "default_branch": "main", "latest_release": None,
        "readme_en": None, "readme_fa": None,
    })

GIST_DESC = {
    "b9defe688de21764d08e613a68953836": "راهنمای جامع اومارچی (Omarchy — Arch + Hyprland) — فارسی، از دستورات پایه تا پیشرفته برای برنامه‌نویسی، کار روزمره و وب‌گردی",
    "2c1ba425a3ca0b937937368e94b9cb46": "«Docker Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)»",
    "708d3c1617d9d044873536179f878c36": "«PowerShell Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)»",
    "7fcbf8721443ea30143bc76d40c21747": "«Linux Commands Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)»",
    "25a903f2ee822b97c9132ef0e80186f1": "Git Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)",
    "91ca6cf9de61fbd124926103387507f8": "«راهنمای جامع دستورات هرمس (Hermes Agent) — فارسی، بررسی‌شده با مرجع رسمی»",
    "d8f291636141e097d66f2a93a3982cbe": "Minimal prompt to turn a project tree into CMD & PowerShell commands.",
}
GIST_UPDATED = {"b9defe688de21764d08e613a68953836": "2026-11-11",
                "2c1ba425a3ca0b937937368e94b9cb46": "2026-11-07",
                "708d3c1617d9d044873536179f878c36": "2026-11-07",
                "7fcbf8721443ea30143bc76d40c21747": "2026-11-07",
                "25a903f2ee822b97c9132ef0e80186f1": "2026-11-07",
                "91ca6cf9de61fbd124926103387507f8": "2026-11-06",
                "d8f291636141e097d66f2a93a3982cbe": "2026-11-06"}

gists = []
gd = os.path.join(AUDIT, "gists")
for gid in sorted(os.listdir(gd)):
    d = os.path.join(gd, gid)
    if not os.path.isdir(d):
        continue
    files, contents = {}, {}
    for fn in sorted(os.listdir(d)):
        files[fn] = {"filename": fn, "raw_url": f"https://gist.githubusercontent.com/{USER}/{gid}/raw/{fn}"}
        contents[fn] = read(os.path.join(d, fn))
    gists.append({
        "id": gid, "description": GIST_DESC[gid], "files": files,
        "updated_at": GIST_UPDATED[gid] + "T00:00:00Z",
        "html_url": f"https://gist.github.com/{USER}/{gid}",
        "contents": contents,
    })

now_ms = 1764930000000  # fixed seed time; admin shows "last sync" from this
repos_j = json.dumps(repos, ensure_ascii=False)
gists_j = json.dumps(gists, ensure_ascii=False)
sql = (
    "DELETE FROM sync_state WHERE id=1;\n"
    "INSERT INTO sync_state (id, repos_json, gists_json, synced_at) VALUES (1, '%s', '%s', %d);\n"
    % (repos_j.replace("'", "''"), gists_j.replace("'", "''"), now_ms)
)
with open(OUT, "w", encoding="utf-8") as f:
    f.write(sql)
print(f"repos={len(repos)} gists={len(gists)} seed.sql bytes={len(sql)}")
print("repos with FA README:", sum(1 for r in repos if r["readme_fa"]))
print("repos with EN README:", sum(1 for r in repos if r["readme_en"]))
print("gist files:", sum(len(g["files"]) for g in gists))
