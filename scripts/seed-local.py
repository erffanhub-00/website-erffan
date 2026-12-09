#!/usr/bin/env python3
"""Generate seed.sql: a local D1 sync_state snapshot for development.

The metadata below mirrors the seed fallback in src/data.ts (13 public
repos, 7 public gists). README and gist contents are read from an audit
folder when one is available:

    WEBSITE_SEED_AUDIT_DIR=/path/to/readme-audit python3 scripts/seed-local.py

Without an audit folder the snapshot is metadata-only and the site
falls back to the seed descriptions in src/data.ts, exactly like it
does before the first real sync. The output is always seed.sql in the
repo root, which `npm run db:seed:local` loads into local D1.
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "seed.sql"
USER = "erffanhub-00"
AUDIT = Path(os.environ.get(
    "WEBSITE_SEED_AUDIT_DIR", Path.home() / "workspace" / "readme-audit"))

# Releases verified live 2026-12-04 (same values as src/data.ts).
RELEASES = {
    "KeyLayoutFixer-Ultimate": ("v1.0.1", "2026-11-18", [("klf-windows-x86_64.exe", 16.7), ("klf-macos-arm64", 15.0), ("klf-linux-x86_64", 32.1), ("keylayoutfixer-1.0.0-py3-none-any.whl", 0.1), ("keylayoutfixer-1.0.0.tar.gz", 0.1)]),
    "gist-sync": ("v1.9.0", "2026-11-18", [("gist-sync-linux-x86_64", 7.2), ("gist-sync-v1.9.0.zip", 0.1)]),
    "cheat-terminal": ("v1.5.0", "2026-11-18", [("cheat-terminal-windows-amd64.exe", 12.5), ("cheat-terminal-linux-amd64", 12.4), ("cheat-terminal-darwin-arm64", 12.0), ("cheat-terminal-darwin-amd64", 12.4)]),
    "server-tester": ("v2.2.0", "2026-11-18", [("server-tester-v2.2.0.zip", 0.1)]),
}

# name -> (language, updated, homepage, description)
REPOS = {
    "net-tester": ("Go", "2026-11-25", None, ""),
    "blood-test-explainer": ("TypeScript", "2026-11-25",
        "https://blood-test-explainer.erffanhub.workers.dev/", ""),
    "KeyLayoutFixer-Ultimate": ("Python", "2026-11-11", None, ""),
    "gist-sync": ("Python", "2026-11-18", None, ""),
    "cheat-terminal": ("Go", "2026-11-18", None, ""),
    "web-cheat-terminal": ("JavaScript", "2026-11-18",
        "https://web-cheat-terminal.erffanhub.workers.dev", ""),
    "worker-auto-deploy": (None, "2026-12-08", None,
        "One shared auto-deploy flow for all Cloudflare Workers — push to main and it deploys itself."),
    "erffanhub-bot": ("JavaScript", "2026-11-07",
        "https://t.me/erffanhubbot", ""),
    "Website-Status-Checker": ("JavaScript", "2026-11-06",
        "https://erffanhub-00.github.io/Website-Status-Checker/", ""),
    "server-tester": ("PowerShell", "2026-11-07", None, ""),
    "Network-Ping-Pro": ("Python", "2026-11-06", None, ""),
    "website-erffan": ("TypeScript", "2026-12-08",
        "https://website-erffan.erffanhub.workers.dev/",
        "Personal website and blog"),
    "erffanhub-00": (None, "2026-11-11", None, "profile"),
}
# Hidden by default on the site; the real sync does not fetch their
# READMEs or releases either, so the seed snapshot mirrors that.
HIDDEN = {"website-erffan", "erffanhub-00"}

# id -> (description, [files], updated). File names and descriptions
# match the planned gist renames (no «» wrappers).
GISTS = {
    "b9defe688de21764d08e613a68953836": (
        "راهنمای جامع اومارچی (Omarchy — Arch + Hyprland) — فارسی، از دستورات پایه تا پیشرفته برای برنامه‌نویسی، کار روزمره و وب‌گردی",
        ["omarchy-linux-guide-fa.md"], "2026-11-11"),
    "2c1ba425a3ca0b937937368e94b9cb46": (
        "Docker Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)",
        ["docker-cheatsheet-en.md", "docker-cheatsheet-fa.md"], "2026-11-07"),
    "708d3c1617d9d044873536179f878c36": (
        "PowerShell Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)",
        ["powershell-cheatsheet-en.md", "powershell-cheatsheet-fa.md"], "2026-11-07"),
    "7fcbf8721443ea30143bc76d40c21747": (
        "Linux Commands Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)",
        ["linux-cheatsheet-en.md", "linux-cheatsheet-fa.md"], "2026-11-07"),
    "25a903f2ee822b97c9132ef0e80186f1": (
        "Git Cheat Sheet – Complete Edition (English + Persian / فارسی + انگلیسی)",
        ["git-cheatsheet-en.md", "git-cheatsheet-fa.md"], "2026-11-07"),
    "91ca6cf9de61fbd124926103387507f8": (
        "راهنمای جامع دستورات هرمس (Hermes Agent) — فارسی، بررسی‌شده با مرجع رسمی",
        ["hermes-commands-guide-fa.md"], "2026-11-06"),
    "d8f291636141e097d66f2a93a3982cbe": (
        "Minimal prompt to turn a project tree into CMD & PowerShell commands.",
        ["prompt-build-tree-structure-en.md"], "2026-11-06"),
}
# Audit copies may still use the pre-rename file names.
LEGACY_GIST_FILES = {
    "hermes-commands-guide-fa.md": "Hermes-Commands-Guide.md",
    "prompt-build-tree-structure-en.md": "Prompt-Build-tree-structure.md",
}


def read(path):
    try:
        return path.read_text(encoding="utf-8")
    except (FileNotFoundError, NotADirectoryError):
        return None


def main():
    repos = []
    for name, (language, updated, homepage, description) in REPOS.items():
        release = None
        if name in RELEASES and name not in HIDDEN:
            tag, published, assets = RELEASES[name]
            release = {"tag": tag, "published": published,
                       "assets": [{"name": a, "sizeMB": s} for a, s in assets]}
        readme_en = readme_fa = None
        if name not in HIDDEN:
            readme_en = read(AUDIT / name / "README.md")
            readme_fa = read(AUDIT / name / "README_fa.md")
        repos.append({
            "name": name, "description": description, "language": language,
            "stargazers_count": 0 if name == "worker-auto-deploy" else 1,
            "updated_at": updated + "T00:00:00Z",
            "homepage": homepage,
            "html_url": f"https://github.com/{USER}/{name}",
            "default_branch": "main", "latest_release": release,
            "readme_en": readme_en, "readme_fa": readme_fa,
        })

    gists = []
    for gid, (description, filenames, updated) in GISTS.items():
        files, contents = {}, {}
        for fn in filenames:
            files[fn] = {"filename": fn,
                         "raw_url": f"https://gist.githubusercontent.com/{USER}/{gid}/raw/{fn}"}
            content = read(AUDIT / "gists" / gid / fn)
            if content is None and fn in LEGACY_GIST_FILES:
                content = read(AUDIT / "gists" / gid / LEGACY_GIST_FILES[fn])
            if content is not None:
                contents[fn] = content
        gists.append({
            "id": gid, "description": description, "files": files,
            "updated_at": updated + "T00:00:00Z",
            "html_url": f"https://gist.github.com/{USER}/{gid}",
            "contents": contents,
        })

    now_ms = 1764930000000  # fixed seed time; admin shows "last sync" from this
    repos_j = json.dumps(repos, ensure_ascii=False)
    gists_j = json.dumps(gists, ensure_ascii=False)
    sql = (
        "DELETE FROM sync_state WHERE id=1;\n"
        "INSERT INTO sync_state (id, repos_json, gists_json, synced_at) "
        "VALUES (1, '%s', '%s', %d);\n"
        % (repos_j.replace("'", "''"), gists_j.replace("'", "''"), now_ms)
    )
    OUT.write_text(sql, encoding="utf-8")
    print(f"repos={len(repos)} gists={len(gists)} seed.sql bytes={len(sql)}")
    print("repos with FA README:", sum(1 for r in repos if r["readme_fa"]))
    print("repos with EN README:", sum(1 for r in repos if r["readme_en"]))
    print("gist files with content:",
          sum(len(g["contents"]) for g in gists),
          "of", sum(len(g["files"]) for g in gists))


if __name__ == "__main__":
    main()
