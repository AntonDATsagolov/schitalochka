-- Считалочка: players, friends and reminders. No names, emails or passwords:
-- a player is a random id + secret token kept on the device, a generated nickname
-- and a 6-digit friend code.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  nick TEXT NOT NULL,          -- "adjective.animal.number" indexes; each device shows it in its own language
  name TEXT NOT NULL DEFAULT '', -- first name typed by the parent; shown only to friends
  age INTEGER,                 -- 3..14 or NULL; never shown to others
  look TEXT NOT NULL DEFAULT '{}',
  xp INTEGER NOT NULL DEFAULT 0,
  day INTEGER NOT NULL DEFAULT 1,
  lang TEXT NOT NULL DEFAULT 'ru',
  push TEXT,                   -- Web Push subscription JSON
  push_at INTEGER,             -- when the hearts are full again (ms); the reminder goes out then
  tries INTEGER NOT NULL DEFAULT 0,
  tries_day TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS users_push_at ON users(push_at);
-- a -> b means "a typed b's code". A friendship is shown only when both directions exist.
CREATE TABLE IF NOT EXISTS links (
  a TEXT NOT NULL,
  b TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (a, b)
);
CREATE INDEX IF NOT EXISTS links_b ON links(b);
