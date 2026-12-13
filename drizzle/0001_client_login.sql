CREATE TABLE client_credentials (client_id TEXT PRIMARY KEY REFERENCES clients(id), password_hash TEXT, setup_hash TEXT UNIQUE, setup_expires INTEGER, version INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE client_sessions (token_hash TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id), version INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX client_sessions_client ON client_sessions(client_id);
--> statement-breakpoint
CREATE TABLE login_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL);
