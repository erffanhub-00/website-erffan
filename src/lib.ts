// Pure helpers shared by the Worker and the unit tests (test/lib.test.mjs).
// No Worker/D1 APIs here, so Node can import this file directly.

export type Lang = "en" | "fa";

// Repos that must never be shown publicly, whatever an override or a
// backup import says: this site itself and the profile README repo.
export const SYSTEM_SLUGS = new Set(["website-erffan", "erffanhub-00"]);

// Settings keys an admin save / backup import may write. Anything else is
// rejected, so an import can never plant arbitrary settings rows.
export const SETTINGS_ALLOWLIST = new Set([
  "hero_tagline", "hero_sub", "about", "skills",
  "social_github", "social_gist", "social_telegram", "social_x", "social_website",
]);

// Only http(s) URLs are ever stored as a live/social URL or rendered as a
// link — a javascript: URL smuggled in via sync/import must never execute.
export function isSafeWebUrl(u: string): boolean {
  try {
    const parsed = new URL(u);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch { return false; }
}

// Gist raw content is fetched server-side during sync: only GitHub's raw
// hosts over https, so a poisoned raw_url cannot make the Worker fetch
// arbitrary URLs (SSRF / budget burn).
export function isAllowedGistRawUrl(u: string): boolean {
  try {
    const parsed = new URL(u);
    return parsed.protocol === "https:" &&
      (parsed.hostname === "gist.githubusercontent.com" ||
       parsed.hostname === "raw.githubusercontent.com");
  } catch { return false; }
}

// Search normalization: case-fold, unify Arabic/Persian letter variants
// (ي/ی, ك/ک, ة/ه, ؤ/و), strip diacritics/tatweel and ZWNJ so a query typed
// either way matches. Applied to both the haystack and the query.
export function normalizeSearch(s: string): string {
  return s.toLowerCase()
    .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه")
    .replace(/ؤ/g, "و").replace(/إ|أ/g, "ا")
    .replace(/[ً-ٰٟـ‌]/g, "")
    .replace(/\s+/g, " ").trim();
}

// Locale date for an ISO yyyy-mm-dd (or full ISO) string. Invalid input is
// returned as-is rather than "Invalid Date".
export function formatLocaleDate(lang: Lang, iso: string): string {
  const d = new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-GB", {
    dateStyle: "medium", timeZone: "UTC",
  }).format(d);
}

// Notice shown when a project README falls back to the other language.
// Derived from the language actually shown, in the page language.
export function fallbackNotice(pageLang: Lang, shownLang: Lang): string {
  if (pageLang === shownLang) return "";
  return pageLang === "fa"
    ? "نسخه فارسی هنوز آماده نیست — متن انگلیسی نمایش داده می‌شود."
    : "English version not ready yet — showing the Persian text.";
}

export type AssetPlatform = "windows" | "macos" | "linux" | "checksums" | "other";

export function assetPlatform(name: string): AssetPlatform {
  const n = name.toLowerCase();
  if (/sha256|checksums?|sums\.txt/.test(n)) return "checksums";
  if (/windows|win32|win64|\.exe$|\.msi$/.test(n)) return "windows";
  if (/macos|darwin|osx|\.dmg$/.test(n)) return "macos";
  if (/linux|\.deb$|\.rpm$|\.appimage$/.test(n)) return "linux";
  return "other";
}

// Group release assets by platform, in a stable display order; empty
// groups are dropped.
export function groupAssets<T extends { name: string }>(assets: T[]): { platform: AssetPlatform; assets: T[] }[] {
  const order: AssetPlatform[] = ["windows", "macos", "linux", "other", "checksums"];
  return order
    .map((platform) => ({ platform, assets: assets.filter((a) => assetPlatform(a.name) === platform) }))
    .filter((g) => g.assets.length > 0);
}

// Topics for a gist, derived from its description + file names (never a
// hardcoded list on the page).
const TOPIC_KEYWORDS: [string, RegExp][] = [
  ["Git", /\bgit\b/i], ["Linux", /linux|اومارچی|omarchy/i],
  ["PowerShell", /powershell/i], ["Docker", /docker/i],
  ["Omarchy", /omarchy|اومارچی/i], ["Hermes", /hermes|هرمس/i],
];
export function gistTopics(description: string, files: string[]): string[] {
  const hay = `${description} ${files.join(" ")}`;
  return TOPIC_KEYWORDS.filter(([, re]) => re.test(hay)).map(([name]) => name);
}

// Shape validation for GitHub API list payloads: a malformed 200 must be
// rejected whole (snapshot unchanged), never cast and trusted.
export function isValidRepoList(v: unknown): v is Record<string, unknown>[] {
  return Array.isArray(v) && v.every((r) =>
    typeof r === "object" && r !== null &&
    typeof (r as Record<string, unknown>).name === "string" &&
    typeof (r as Record<string, unknown>).html_url === "string" &&
    typeof (r as Record<string, unknown>).updated_at === "string" &&
    typeof (r as Record<string, unknown>).stargazers_count === "number");
}

export function isValidGistList(v: unknown): v is Record<string, unknown>[] {
  return Array.isArray(v) && v.every((g) =>
    typeof g === "object" && g !== null &&
    typeof (g as Record<string, unknown>).id === "string" &&
    typeof (g as Record<string, unknown>).html_url === "string" &&
    typeof (g as Record<string, unknown>).updated_at === "string" &&
    typeof (g as Record<string, unknown>).files === "object" &&
    (g as Record<string, unknown>).files !== null);
}

// Latest stable release from a /releases list: drafts and prereleases are
// never presented as "latest". Returns null when there is none.
export function pickLatestRelease(v: unknown): { tag: string; published: string; assets: { name: string; sizeMB: number }[] } | null {
  if (!Array.isArray(v)) return null;
  for (const rel of v as Record<string, unknown>[]) {
    if (typeof rel !== "object" || rel === null) continue;
    if (rel.draft === true || rel.prerelease === true) continue;
    if (typeof rel.tag_name !== "string" || typeof rel.published_at !== "string") continue;
    const assets = Array.isArray(rel.assets)
      ? (rel.assets as Record<string, unknown>[])
          .filter((a) => typeof a?.name === "string" && typeof a?.size === "number")
          .map((a) => ({ name: a.name as string, sizeMB: Math.round((a.size as number) / 1024 / 1024 * 10) / 10 }))
      : [];
    return { tag: rel.tag_name, published: rel.published_at, assets };
  }
  return null;
}

// First real paragraph of a README as plain text, for project cards,
// meta descriptions and RSS. Banner images, headings, the language-switch
// blockquote and badge lines ([![alt](shield)](url)) are not prose and
// must never become the snippet: a badge line used to leak through as
// raw markdown on the erffanhub-post-bot card. Wrapped paragraph lines
// are joined; inline markdown is stripped and link text is kept.
export function readmeSnippet(md: string | null | undefined, maxLen = 160): string {
  if (!md) return "";
  const plain = (s: string): string => s
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "") // linked image / badge
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")               // image
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")            // link -> its text
    .replace(/<[^>]+>/g, "")                                 // raw HTML tags
    .replace(/[*`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const truncate = (s: string): string =>
    s.length > maxLen ? s.slice(0, maxLen - 1).trimEnd() + "…" : s;
  let para: string[] = [];
  // A finished paragraph counts only if it says something; a stub line
  // ("Live: …" alone is fine, "Hi." is not) falls through to the next one.
  const take = (): string | null => {
    const joined = para.join(" ");
    para = [];
    return joined.length > 10 ? truncate(joined) : null;
  };
  let inFence = false;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (/^```/.test(line)) {
      inFence = !inFence;
      const done = para.length ? take() : null;
      if (done) return done;
      continue;
    }
    if (inFence) continue;
    const isProse = line !== "" &&
      !/^(#{1,6}(\s|$)|>|[-*+]\s|\d+[.)]\s|\||-{3,}$|={3,}$|(Live|نسخه زنده)\s*:)/.test(line);
    const text = isProse ? plain(line) : "";
    if (!text) { // blank, heading, list, badge/image-only line, …
      const done = para.length ? take() : null;
      if (done) return done;
      continue;
    }
    para.push(text);
    if (para.join(" ").length >= maxLen) return truncate(para.join(" "));
  }
  return take() ?? "";
}
