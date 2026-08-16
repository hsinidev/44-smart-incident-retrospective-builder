use rusqlite::{params, Connection, Result};

pub fn seed_initial_incident(conn: &Connection) -> Result<()> {
    let mut count_stmt = conn.prepare("SELECT COUNT(*) FROM incidents")?;
    let count: i64 = count_stmt.query_row([], |r| r.get(0))?;
    if count > 0 {
        return Ok(());
    }

    conn.execute(
        "INSERT INTO incidents (id, title, severity, commander, ttd_minutes, mttr_minutes, loss_estimate, impact_tickets) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params!["INC-2026-4820", "Production Database Connection Pool Exhaustion (502 Gateway)", "sev1", "Alex Thorne (Staff SRE)", 4, 38, 14200.0, 142],
    )?;

    let events = vec![
        ("INC-2026-4820", "14:18:02 UTC", "pagerduty", "Datadog AlertBot", "Triggered P1 alert: API 502 error rate exceeds 15%", 1),
        ("INC-2026-4820", "14:19:15 UTC", "slack", "Alex Thorne", "Acknowledged P1. Declared SEV-1 outage. Opening Zoom bridge.", 0),
        ("INC-2026-4820", "14:22:40 UTC", "slack", "Sarah Lin (DBA)", "Investigating PgBouncer logs. Total active connections = 100/100 max.", 0),
        ("INC-2026-4820", "14:27:10 UTC", "github", "CI/CD Deployment", "Deployment release-2026-08-15-v4 completed without replica check", 0),
        ("INC-2026-4820", "14:38:00 UTC", "slack", "Sarah Lin (DBA)", "Identified locked query PID 91842 running unindexed table scan. Terminating query.", 1),
        ("INC-2026-4820", "14:44:20 UTC", "slack", "Alex Thorne", "Connection pool drained to 18%. 502 error rate dropped to 0.01%.", 0),
        ("INC-2026-4820", "14:56:00 UTC", "slack", "Alex Thorne", "All health checks green for 12 mins. Outage officially resolved.", 1),
    ];

    for e in events {
        conn.execute(
            "INSERT INTO timeline_events (incident_id, event_timestamp, source, author, description, is_milestone) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![e.0, e.1, e.2, e.3, e.4, e.5],
        )?;
    }

    let whys = vec![
        ("INC-2026-4820", 1, "Why did checkout payment fail?", "The API server returned 502 Bad Gateway to 142 users."),
        ("INC-2026-4820", 2, "Why did it return 502 Bad Gateway?", "All 100 database connection pool slots were completely exhausted."),
        ("INC-2026-4820", 3, "Why were all pool slots exhausted?", "A slow unindexed analytics query locked tables without a statement timeout."),
        ("INC-2026-4820", 4, "Why was the analytics query hitting the primary DB?", "Read-replica routing fallback was silently triggered during deployment."),
        ("INC-2026-4820", 5, "Why was there no automated failover check?", "The pre-flight deployment check did not verify read-replica availability."),
    ];

    for w in whys {
        conn.execute(
            "INSERT INTO five_whys (incident_id, level, question, answer) VALUES (?1, ?2, ?3, ?4)",
            params![w.0, w.1, w.2, w.3],
        )?;
    }

    let actions = vec![
        ("act_01", "INC-2026-4820", "prevention", "Enforce 5000ms global statement_timeout on all primary database connections", "Sarah Lin", "P0", "INFRA-482", "open"),
        ("act_02", "INC-2026-4820", "detection", "Add PagerDuty alert when PgBouncer pool utilization reaches 80% for > 60s", "Alex Thorne", "P1", "INFRA-483", "completed"),
        ("act_03", "INC-2026-4820", "process", "Update deployment pipeline to gate releases on read-replica health", "Dave Miller", "P1", "INFRA-484", "open"),
    ];

    for a in actions {
        conn.execute(
            "INSERT INTO action_items (id, incident_id, category, description, owner, priority, jira_key, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![a.0, a.1, a.2, a.3, a.4, a.5, a.6, a.7],
        )?;
    }

    Ok(())
}
