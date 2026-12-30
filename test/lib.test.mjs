import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isSafeWebUrl, isAllowedGistRawUrl, normalizeSearch, formatLocaleDate,
  fallbackNotice, groupAssets, gistTopics,
  isValidRepoList, isValidGistList, pickLatestRelease,
  SYSTEM_SLUGS, SETTINGS_ALLOWLIST, readmeSnippet,
} from "../src/lib.ts";

test("isSafeWebUrl rejects javascript: and friends (S4)", () => {
  assert.equal(isSafeWebUrl("javascript:alert(1)"), false);
  assert.equal(isSafeWebUrl("data:text/html,x"), false);
  assert.equal(isSafeWebUrl("//evil.example"), false);
  assert.equal(isSafeWebUrl("https://example.com"), true);
  assert.equal(isSafeWebUrl("http://example.com"), true);
});

test("gist raw host allowlist (S5)", () => {
  assert.equal(isAllowedGistRawUrl("https://gist.githubusercontent.com/u/1/raw/f.md"), true);
  assert.equal(isAllowedGistRawUrl("https://raw.githubusercontent.com/u/r/main/f"), true);
  assert.equal(isAllowedGistRawUrl("https://evil.example/f"), false);
  assert.equal(isAllowedGistRawUrl("http://gist.githubusercontent.com/f"), false);
});

test("search normalization unifies Persian/Arabic variants", () => {
  assert.equal(normalizeSearch("يك كتاب"), normalizeSearch("یک کتاب"));
  assert.equal(normalizeSearch("  Git   Linux "), "git linux");
  assert.ok(normalizeSearch("می‌شود").includes("میشود"));
});

test("fallback notice names the language actually shown (P0)", () => {
  assert.match(fallbackNotice("en", "fa"), /English version not ready.*Persian/);
  assert.match(fallbackNotice("fa", "en"), /فارسی هنوز آماده نیست/);
  assert.equal(fallbackNotice("en", "en"), "");
});

test("locale dates differ per language and never say Invalid", () => {
  assert.notEqual(formatLocaleDate("fa", "2026-11-18"), formatLocaleDate("en", "2026-11-18"));
  assert.equal(formatLocaleDate("en", "bogus"), "bogus");
});

test("assets group by platform, checksums last", () => {
  const groups = groupAssets([
    { name: "app-linux-x64" }, { name: "app-windows.exe" },
    { name: "SHA256SUMS.txt" }, { name: "app-darwin-arm64" }, { name: "src.zip" },
  ]);
  assert.deepEqual(groups.map((g) => g.platform), ["windows", "macos", "linux", "other", "checksums"]);
});

test("gist topics derive from description/files", () => {
  assert.deepEqual(gistTopics("Docker cheat sheet", ["docker-cheatsheet-en.md"]), ["Docker"]);
  assert.ok(gistTopics("راهنمای اومارچی", ["omarchy-fa.md"]).includes("Omarchy"));
});

test("GitHub list shape validation rejects malformed 200s (S5)", () => {
  assert.equal(isValidRepoList([{ name: "a", html_url: "u", updated_at: "t", stargazers_count: 1 }]), true);
  assert.equal(isValidRepoList({ message: "rate limited" }), false);
  assert.equal(isValidRepoList([{ name: 1 }]), false);
  assert.equal(isValidGistList([{ id: "x", html_url: "u", updated_at: "t", files: {} }]), true);
  assert.equal(isValidGistList("nope"), false);
});

test("latest release skips prerelease/draft (S5)", () => {
  const rel = pickLatestRelease([
    { tag_name: "v2.0.0-beta", published_at: "2026-01-02", prerelease: true, assets: [] },
    { tag_name: "v1.0.0", published_at: "2026-01-01", prerelease: false,
      assets: [{ name: "a.zip", size: 1048576 }, { name: 3, size: "x" }] },
  ]);
  assert.equal(rel.tag, "v1.0.0");
  assert.deepEqual(rel.assets, [{ name: "a.zip", sizeMB: 1 }]);
  assert.equal(pickLatestRelease([]), null);
  assert.equal(pickLatestRelease({}), null);
});

test("system slugs and settings allowlist are closed sets", () => {
  assert.ok(SYSTEM_SLUGS.has("website-erffan") && SYSTEM_SLUGS.has("erffanhub-00"));
  assert.ok(SETTINGS_ALLOWLIST.has("hero_tagline"));
  assert.equal(SETTINGS_ALLOWLIST.has("admin_password"), false);
});

test("readmeSnippet skips banner, title, language switch and badges", () => {
  // The erffanhub-post-bot README shape that leaked raw badge markdown
  // onto its project card.
  const md = [
    "![Post Bot](assets/banner-jellykit.svg)",
    "",
    "# Erffan Hub Post Bot",
    "",
    "> [فارسی](README_fa.md)",
    "",
    "[![Telegram Bot](https://img.shields.io/badge/Telegram-%40erffanhub__post__bot-2CA5E0?style=for-the-badge&logo=telegram)](https://t.me/erffanhub_post_bot)",
    "[![Mini App](https://img.shields.io/badge/Telegram-Mini%20App-2ea6ff?style=for-the-badge&logo=telegram)](https://app9129146372.tgcloud.ai/)",
    "",
    "A public SaaS post builder for Telegram channels, running",
    "entirely on Telegram Serverless.",
    "",
    "- **Bot:** [@erffanhub_post_bot](https://t.me/erffanhub_post_bot)",
  ].join("\n");
  assert.equal(
    readmeSnippet(md),
    "A public SaaS post builder for Telegram channels, running entirely on Telegram Serverless.");
});

test("readmeSnippet joins wrapped lines and strips inline markdown", () => {
  const md = "# x\n\nLive: [example.com](https://example.com)\n\nManage all your **GitHub Gists** from one root folder. One\nexecutable, no `config` files — see [the docs](https://example.com).\n\n## Next\n";
  assert.equal(
    readmeSnippet(md),
    "Manage all your GitHub Gists from one root folder. One executable, no config files — see the docs.");
  assert.equal(readmeSnippet(""), "");
  assert.equal(readmeSnippet(null), "");
  assert.equal(readmeSnippet("# Only a heading\n\n![badge](x.svg)\n"), "");
  const long = readmeSnippet("word ".repeat(60));
  assert.ok(long.length <= 160 && long.endsWith("…"));
});
