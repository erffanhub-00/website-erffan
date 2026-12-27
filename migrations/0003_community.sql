-- Community feed: Telegram channel posts and tweets registered into the
-- site (via the bridge bot or the admin Community tab) and shown as
-- native jellykit cards on /community. The URL is unique so registering
-- the same post twice is a no-op update, never a duplicate card.
CREATE TABLE IF NOT EXISTS community_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL CHECK (source IN ('telegram', 'twitter')),
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  shelf TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS community_posts_created
  ON community_posts (created_at DESC);
