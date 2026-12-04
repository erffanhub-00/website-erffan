CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_en TEXT NOT NULL DEFAULT '',
  value_fa TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS project_overrides (
  slug TEXT PRIMARY KEY,
  title_en TEXT,
  title_fa TEXT,
  description_en TEXT,
  description_fa TEXT,
  live_url TEXT,
  hidden INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 100,
  note_en TEXT,
  note_fa TEXT
);

CREATE TABLE IF NOT EXISTS gist_overrides (
  id TEXT PRIMARY KEY,
  hidden INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  repos_json TEXT NOT NULL DEFAULT '[]',
  gists_json TEXT NOT NULL DEFAULT '[]',
  synced_at INTEGER NOT NULL DEFAULT 0
);
