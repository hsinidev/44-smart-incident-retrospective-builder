# Incident Timeline & Blameless Postmortem Builder (`44-smart-incident-retrospective-builder`)

**Application ID**: `44`  
**Domain**: Site Reliability Engineering (SRE), Incident Response, Postmortem Documentation & 5-Whys Analysis  
**Architecture**: Tauri v2 (Rust Backend + Native Windows WebView2) + React 19 (TypeScript + Tailwind CSS)

---

## 🎨 1. Unique Visual Identity & Design System

### Theme: "Charcoal Postmortem (Incident Timeline & Retro Studio)"
Designed to feel like a high-stakes engineering retrospectives and root-cause analysis command center, featuring deep charcoal paper surfaces, vivid severity level badges (SEV-1 Red, SEV-2 Orange), interactive chronological timeline DAGs, and 5-Whys tree explorers.

- **Primary Color Palette**:
  - `bg-base`: `#08090c` (Deep Postmortem Charcoal)
  - `surface-retro`: `#0f1218` (Dark Incident Canvas)
  - `surface-card`: `#161c26` (Elevated Event & Action Item Card)
  - `accent-sev1`: `#ef4444` (Critical SEV-1 Outage Red)
  - `accent-amber`: `#f59e0b` (Timeline Milestone Indicator)
  - `accent-cyan`: `#06b6d4` (Preventative Action Item Signal)
  - `accent-emerald`: `#10b981` (Incident Resolved / Restored Green)
  - `border-retro`: `#232d3e` (Subtle 1px Grid Line)
  - `text-primary`: `#f8fafc` (Pure White)
  - `text-secondary`: `#94a3b8` (Muted Steel Gray)

- **Typography & Font System**:
  - Primary UI Font: `Plus Jakarta Sans`, `Inter`, sans-serif
  - Monospace Timecode Font: `JetBrains Mono` (for UTC timestamps `2026-08-15 14:22:04Z`, MTTR metrics `38 mins`, and Slack message IDs)
  - Severity Badges: High-visibility pill markers (`🔴 SEV-1 CRITICAL`, `🟠 SEV-2 MAJOR`)

- **Window Layout & Structure (Incident Timeline & Postmortem Deck)**:
  - **Zone 1 (Top Incident Severity & MTTR Ribbon - 72px fixed)**:
    - Active Incident: `INC-4820: Production Payment Gateway 502 Outage (SEV-1)`.
    - Incident Telemetry: Time to Detect (`TTD: 4 mins`), Time to Resolve (`MTTR: 38 mins`), Financial Impact (`~$14,200`), Customer Tickets (`142`).
    - Quick Action: `📂 Ingest Slack War Room Chat (#incident-4820)`, `⚡ Auto-Generate Blameless Postmortem`.
  - **Zone 2 (Left Chronological Event Stream & Log Ingest - 460px fixed)**:
    - Multi-Source Unified Event Feed: Aggregates Slack war room messages, PagerDuty trigger/ack alerts, and GitHub emergency hotfix commit timestamps in strict UTC order.
  - **Zone 3 (Right 5-Whys Tree & Action Item Studio - Fluid Flex-1)**:
    - Interactive 5-Whys Root Cause Tree: Visual hierarchy tracing from surface symptom down to systemic architecture flaw.
    - Preventative Action Item Matrix: Categorized by `Mitigation`, `Detection`, `Prevention` with direct 1-click Jira ticket creation.
    - Markdown / PDF Exporter: Generates standard blameless postmortem docs for Google Docs, Notion, and Confluence.

---

## 💼 2. Business Problem & Solution Architecture

### Business Problem
Writing blameless incident retrospectives after major outages takes 4–6 hours of manual forensic work. SREs have to copy-paste timestamps across Slack channels, PagerDuty logs, and GitHub PRs to build accurate timelines, resulting in delayed or incomplete postmortems that fail to prevent repeat outages.

### Operational Solution
A native desktop retrospective builder that ingests Slack war room transcripts, PagerDuty alert histories, and GitHub deployment events in Rust, reconstructs a microsecond-accurate timeline, uses an LLM to formulate a blameless 5-Whys root-cause tree, and compiles a comprehensive PDF/Markdown postmortem report.

```mermaid
graph TD
    A["Slack War Room (#incident-4820)"] --> B["Rust Multi-Source Ingestor (Tokio)"]
    C["PagerDuty Alert Logs"] --> B
    D["GitHub Emergency Hotfix Commits"] --> B
    B --> E["Chronological UTC Timeline Normalizer"]
    E --> F["Local SQLite Incident DB"]
    F --> G["LLM Blameless 5-Whys & Action Item Synthesizer"]
    G --> H["React 19 Charcoal Postmortem Studio"]
    H -->|"1-Click Export"| I["Jira Action Tickets & Confluence / Notion Markdown"]
```

---

## 🗄️ 3. Embedded Database Schema (`rusqlite`)

```sql
-- Local Embedded Database Schema: postmortem_builder.db
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS incidents (
    id TEXT PRIMARY KEY,                       -- e.g. "INC-2026-482"
    title TEXT NOT NULL,                       -- e.g. "Payment Gateway 502 Outage"
    severity TEXT CHECK(severity IN ('sev1', 'sev2', 'sev3', 'sev4')) NOT NULL,
    incident_commander TEXT NOT NULL,
    detected_at DATETIME NOT NULL,
    resolved_at DATETIME NOT NULL,
    total_downtime_minutes INTEGER NOT NULL,
    financial_impact_estimate REAL DEFAULT 0.0,
    executive_summary TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS timeline_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    event_timestamp DATETIME NOT NULL,
    source_platform TEXT CHECK(source_platform IN ('slack', 'pagerduty', 'github', 'datadog', 'manual')) NOT NULL,
    author TEXT NOT NULL,
    event_description TEXT NOT NULL,
    is_key_milestone INTEGER DEFAULT 0         -- 1 = "Outage Began", "Root Cause Identified", etc.
);

CREATE TABLE IF NOT EXISTS five_whys_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    level INTEGER NOT NULL,                    -- 1 to 5
    question TEXT NOT NULL,
    answer TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS action_items (
    id TEXT PRIMARY KEY,                       -- UUID v4
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    category TEXT CHECK(category IN ('prevention', 'mitigation', 'detection', 'process')) NOT NULL,
    description TEXT NOT NULL,
    owner_username TEXT NOT NULL,
    priority TEXT CHECK(priority IN ('P0', 'P1', 'P2')) NOT NULL,
    jira_issue_key TEXT,
    status TEXT CHECK(status IN ('open', 'in_progress', 'completed')) DEFAULT 'open'
);

CREATE INDEX IF NOT EXISTS idx_timeline_inc ON timeline_events(incident_id, event_timestamp ASC);
```

---

## 🔌 4. Tauri v2 IPC Command Interface

### Rust Backend Commands (`src-tauri/src/commands.rs`)
```rust
use serde::{Deserialize, Serialize};
use tauri::command;

#[derive(Debug, Serialize, Deserialize)]
pub struct TimelineEventDTO {
    pub timestamp: String,
    pub source: String,
    pub author: String,
    pub description: String,
    pub is_milestone: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PostmortemAnalysisDTO {
    pub summary: String,
    pub five_whys: Vec<(String, String)>,
    pub action_items: Vec<serde_json::Value>,
    pub markdown_doc: String,
}

#[command]
pub async fn import_slack_channel_history(channel_id: String, token: String) -> Result<u32, String> {
    // Ingests Slack messages, extracts timestamps and links, and saves to SQLite
    Ok(142)
}

#[command]
pub async fn generate_blameless_postmortem(incident_id: String) -> Result<PostmortemAnalysisDTO, String> {
    // Queries LLM with structured timeline to construct 5-Whys and action items
    Ok(PostmortemAnalysisDTO {
        summary: "A connection pool exhaustion event caused 502 errors for 38 minutes...".into(),
        five_whys: vec![("Why did payment requests fail?".into(), "The database connection pool was maxed out.".into())],
        action_items: vec![],
        markdown_doc: "# Postmortem: INC-4820...".into(),
    })
}
```

### TypeScript Client Bridge (`src/types/ipc.ts`)
```typescript
export interface TimelineEvent {
  timestamp: string;
  source: 'slack' | 'pagerduty' | 'github' | 'datadog' | 'manual';
  author: string;
  description: string;
  is_milestone: boolean;
}

export interface PostmortemAnalysis {
  summary: string;
  five_whys: [string, string][];
  action_items: Record<string, any>[];
  markdown_doc: string;
}
```

---

## 🌐 5. External APIs, Chat Exporters & Issue Trackers

| Integration | Protocol | Endpoint | Auth Mechanism |
| :--- | :--- | :--- | :--- |
| **Slack Conversations API** | HTTPS REST | `GET /api/conversations.history` | `Bearer {SLACK_USER_TOKEN}` |
| **PagerDuty Incidents API** | HTTPS REST | `GET /incidents/{id}/log_entries` | `Token token={PD_KEY}` |
| **GitHub Commits API** | HTTPS REST | `GET /repos/{owner}/{repo}/commits` | `Bearer {GITHUB_PAT}` |
| **Jira Software API** | HTTPS REST | `POST /rest/api/3/issue` (Create Action Item) | `Basic {EMAIL}:{API_TOKEN}` |

---

## 📚 6. Documentation, GitHub References & Realistic Mock Data

### Official Documentation
- [Google SRE Postmortem Culture Guide](https://sre.google/sre-book/postmortem-culture/) - *Industry standard blameless guidelines*
- [Slack Conversations History API](https://api.slack.com/methods/conversations.history) - *Exporting channel messages*
- [Jira REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/) - *Creating action items*

### Reference GitHub Repositories
- [slackapi/node-slack-sdk](https://github.com/slackapi/node-slack-sdk) - *Slack API patterns*
- [pagerduty/pdpyras](https://github.com/PagerDuty/pdpyras) - *PagerDuty API client*

### Realistic Incident Postmortem Mock Payload (`test_data/incident_postmortem.json`)
```json
{
  "incident_id": "INC-2026-4820",
  "title": "Production Database Connection Pool Exhaustion (502 Bad Gateway)",
  "severity": "sev1",
  "metrics": {
    "time_to_detect_minutes": 4,
    "mean_time_to_resolve_minutes": 38,
    "estimated_revenue_loss": 14200.00
  },
  "five_whys_analysis": [
    { "level": 1, "why": "Why did checkout fail?", "answer": "The API server returned 502 Bad Gateway." },
    { "level": 2, "why": "Why did it return 502?", "answer": "All 100 database connection pool slots were blocked." },
    { "level": 3, "why": "Why were they blocked?", "answer": "A slow analytical query lacked a timeout and locked tables." },
    { "level": 4, "why": "Why was the query run on the primary DB?", "answer": "The read replica configuration had fallen back to primary during deployment." },
    { "level": 5, "why": "Why was there no automated failover check?", "answer": "Health check did not verify read-replica routing status." }
  ]
}
```

---

## 🚀 7. Core Features Checklist & Step-by-Step Milestones

- [ ] **Phase 1: Multi-Source Incident Ingestor in Rust**:
  - Ingest messages and timestamps from Slack war rooms, PagerDuty logs, and GitHub commits.
  - Reconstruct unified chronological timeline in strict UTC order.
- [ ] **Phase 2: Blameless 5-Whys Root Cause Synthesizer**:
  - Use LLM to trace causality from surface failure down to systemic procedural/code flaws.
- [ ] **Phase 3: Charcoal Postmortem React 19 Frontend**:
  - Build interactive chronological timeline DAG with milestone markers.
  - Design 5-Whys visual tree explorer and action item matrix.
- [ ] **Phase 4: Direct Jira Action Item Sync**:
  - Create Jira P0/P1 preventative tasks directly from action item cards with 1 click.
- [ ] **Phase 5: Document Exporter (PDF / Markdown)**:
  - Export executive-ready blameless postmortem reports to Markdown and Typst PDF.
- [ ] **Phase 6: Incident Metrics & Reliability Trends**:
  - Track MTTR and MTTD trends across quarterly engineering sprints.

---

- [ ] **Phase 7: Universal AI Assistant & Hybrid Model Selector (Gemini / ChatGPT / Local Ollama)**:
  - Add in-app API key configuration drawer with secure local encrypted storage for Google Gemini (`GEMINI_API_KEY`) and OpenAI ChatGPT (`OPENAI_API_KEY`).
  - Provide zero-token offline local Ollama integration (`http://localhost:11434` e.g. `llama3.2`, `deepseek-r1`, `mistral`) for privacy-sensitive users without API keys.
  - Implement interactive AI copilot assistant panel providing domain-specific intelligence and automated suggestions.
- [ ] **Phase 8: Dual-Distribution Packaging (`web-dist` & `desktop-dist`)**:
  - Compile optimized `web-dist/` production bundle ready for VPS domain hosting behind Nginx / Cloudflare.
  - Package standalone portable `desktop-dist/windows/*.exe` single-file executable for instant distribution to clients with zero installer friction.
  - Generate `desktop-dist/macos/*.dmg` universal binary bundle for macOS users.

---

## 🛡️ 8. Performance Budget & Validation Protocol
- **Timeline Ingestion**: 500 Slack messages and alert logs ingested and sorted in `< 1.2 seconds`.
- **Memory Footprint**: `< 44 MB` RAM in active retro session.
- **Blameless Culture Guarantee**: 100% adherence to blameless language conventions (focusing on system flaws, never individual blame).

---

## 🧠 9. Universal AI Engine & Hybrid Model Fallback Matrix

This application incorporates an in-app Multi-Model AI Engine allowing users to choose their preferred provider or run completely offline without an API key:

### 1. Supported AI Providers & Models
- **Google Gemini**:
  - Models: `gemini-1.5-flash` (Default ultra-fast), `gemini-1.5-pro` (Deep reasoning).
  - Auth: In-app API key input box (`AI Settings > Gemini API Key`) stored securely via local platform encryption.
- **OpenAI ChatGPT**:
  - Models: `gpt-4o-mini` (Cost-effective fast reasoning), `gpt-4o` (Flagship multimodal).
  - Auth: In-app API key input box (`AI Settings > OpenAI API Key`).
- **Local Ollama (100% Offline & Private)**:
  - Models: `llama3.2`, `deepseek-r1`, `mistral`, `qwen2.5`.
  - Endpoint: Configurable local URL (Default: `http://localhost:11434`).
  - Ideal for: Enterprise air-gapped security, zero-token cost, and private local data processing.

### 2. In-App AI Assistant & Settings Drawer
- **Model Selector Dropdown**: Switch between Gemini, OpenAI, and Ollama with 1 click.
- **Connection Health Check**: Live latency ping button testing the active API key or Ollama socket.
- **Domain AI Copilot Drawer**: Interactive side panel providing real-time recommendations, syntax checks, and automated task execution.

---

## 📦 10. Dual-Distribution Build & Packaging Protocol

To support both cloud VPS deployments and zero-install desktop distribution, the build pipeline outputs two distinct distribution artifacts:

### 1. Web Distribution (`dist/web-dist/`)
- **Target**: Cloud VPS / Dedicated Server / Shared Hosting via Custom Domain.
- **Artifacts**: Minified SPA production bundle (`index.html`, optimized JS/CSS chunks, static assets) + pre-configured `nginx-vps.conf` reverse proxy template.
- **Build Command**: `pnpm run build:web-dist`
- **Deployment**: Upload `dist/web-dist/44-smart-incident-retrospective-builder/` to `/var/www/html/` or configure Nginx/Caddy with SSL.

### 2. Desktop Distribution (`dist/desktop-dist/`)
- **Target**: Standalone desktop executables for Windows and macOS users.
- **Artifacts**:
  - **Windows**: Single portable GUI executable (`44-smart-incident-retrospective-builder.exe`) with embedded SQLite, native WebView2 bindings, and zero installer prerequisites.
  - **macOS**: Universal `.dmg` and `.app` bundles compatible with Apple Silicon (M1/M2/M3/M4) and Intel processors.
- **Build Command**: `pnpm run build:desktop-dist`
- **Distribution**: Share the single `.exe` or `.dmg` file directly with end-users for immediate double-click execution.
