use rusqlite::{params, Connection, Result};
use serde_json::Value;

pub fn get_incident_overview(conn: &Connection) -> Result<Value> {
    let mut inc_stmt = conn.prepare(
        "SELECT id, title, severity, commander, ttd_minutes, mttr_minutes, loss_estimate, impact_tickets FROM incidents LIMIT 1"
    )?;

    let inc = inc_stmt.query_row([], |r| {
        Ok(serde_json::json!({
            "id": r.get::<_, String>(0)?,
            "title": r.get::<_, String>(1)?,
            "severity": r.get::<_, String>(2)?,
            "commander": r.get::<_, String>(3)?,
            "ttd_minutes": r.get::<_, i32>(4)?,
            "mttr_minutes": r.get::<_, i32>(5)?,
            "loss_estimate": r.get::<_, f64>(6)?,
            "impact_tickets": r.get::<_, i32>(7)?,
        }))
    })?;

    let mut event_stmt = conn.prepare(
        "SELECT event_timestamp, source, author, description, is_milestone FROM timeline_events ORDER BY id ASC"
    )?;

    let events = event_stmt.query_map([], |r| {
        Ok(serde_json::json!({
            "timestamp": r.get::<_, String>(0)?,
            "source": r.get::<_, String>(1)?,
            "author": r.get::<_, String>(2)?,
            "description": r.get::<_, String>(3)?,
            "is_milestone": r.get::<_, i32>(4)? == 1,
        }))
    })?.collect::<Result<Vec<_>, _>>()?;

    let mut why_stmt = conn.prepare(
        "SELECT level, question, answer FROM five_whys ORDER BY level ASC"
    )?;

    let whys = why_stmt.query_map([], |r| {
        Ok(serde_json::json!({
            "level": r.get::<_, i32>(0)?,
            "question": r.get::<_, String>(1)?,
            "answer": r.get::<_, String>(2)?,
        }))
    })?.collect::<Result<Vec<_>, _>>()?;

    let mut act_stmt = conn.prepare(
        "SELECT id, category, description, owner, priority, jira_key, status FROM action_items ORDER BY id ASC"
    )?;

    let actions = act_stmt.query_map([], |r| {
        Ok(serde_json::json!({
            "id": r.get::<_, String>(0)?,
            "category": r.get::<_, String>(1)?,
            "description": r.get::<_, String>(2)?,
            "owner": r.get::<_, String>(3)?,
            "priority": r.get::<_, String>(4)?,
            "jira_key": r.get::<_, String>(5)?,
            "status": r.get::<_, String>(6)?,
        }))
    })?.collect::<Result<Vec<_>, _>>()?;

    Ok(serde_json::json!({
        "incident": inc,
        "events": events,
        "five_whys": whys,
        "action_items": actions,
    }))
}

pub fn create_new_action_item(
    conn: &Connection,
    category: &str,
    description: &str,
    owner: &str,
    priority: &str,
) -> Result<()> {
    let id = format!("act_{}", uuid::Uuid::new_v4());
    let jira = format!("INFRA-{}", (chrono::Utc::now().timestamp_millis() % 900) + 100);
    conn.execute(
        "INSERT INTO action_items (id, incident_id, category, description, owner, priority, jira_key, status) VALUES (?1, 'INC-2026-4820', ?2, ?3, ?4, ?5, ?6, 'open')",
        params![id, category, description, owner, priority, jira],
    )?;
    Ok(())
}
