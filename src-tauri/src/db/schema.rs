pub const CREATE_SCHEMA_SQL: &str = r#"
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS incidents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    severity TEXT CHECK(severity IN ('sev1', 'sev2', 'sev3', 'sev4')) NOT NULL,
    commander TEXT NOT NULL,
    ttd_minutes INTEGER NOT NULL,
    mttr_minutes INTEGER NOT NULL,
    loss_estimate REAL DEFAULT 0.0,
    impact_tickets INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS timeline_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    event_timestamp TEXT NOT NULL,
    source TEXT NOT NULL,
    author TEXT NOT NULL,
    description TEXT NOT NULL,
    is_milestone INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS five_whys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    level INTEGER NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS action_items (
    id TEXT PRIMARY KEY,
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    owner TEXT NOT NULL,
    priority TEXT NOT NULL,
    jira_key TEXT,
    status TEXT DEFAULT 'open'
);
"#;
