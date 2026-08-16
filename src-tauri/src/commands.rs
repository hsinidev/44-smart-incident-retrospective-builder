use crate::db::DatabaseState;
use serde_json::Value;
use tauri::State;

#[tauri::command]
pub async fn fetch_incident_data(
    db: State<'_, DatabaseState>,
) -> Result<Value, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::db::queries::get_incident_overview(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn add_action_item(
    category: String,
    description: String,
    owner: String,
    priority: String,
    db: State<'_, DatabaseState>,
) -> Result<Value, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::db::queries::create_new_action_item(&conn, &category, &description, &owner, &priority)
        .map_err(|e| e.to_string())?;
    crate::db::queries::get_incident_overview(&conn).map_err(|e| e.to_string())
}
