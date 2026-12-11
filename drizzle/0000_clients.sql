CREATE TABLE clients (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL,
 email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
 playlist_label TEXT NOT NULL DEFAULT '',
 playlist_url TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
