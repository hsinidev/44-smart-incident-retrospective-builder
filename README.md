# Incident Amber — Smart Incident Retrospective & Post-Mortem Studio

<div align="center">

![Application ID](https://img.shields.io/badge/App%20ID-44-green?style=for-the-badge)
![Tauri v2](https://img.shields.io/badge/Tauri-v2.0-orange?style=for-the-badge&logo=tauri)
![Rust Backend](https://img.shields.io/badge/Rust-2021%20Edition-red?style=for-the-badge&logo=rust)
![React 19](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)
![SQLite WAL](https://img.shields.io/badge/SQLite-Embedded%20WAL-003B57?style=for-the-badge&logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**SRE incident retrospective workstation that aggregates PagerDuty alerts, Slack incident channels, and commit histories into a unified timeline with AI-synthesized root-cause analyses.**

[Live Documentation](https://hsini.dev) • [Architecture Specification](./SPEC.md) • [Report Issue](https://github.com/hsinidev/44-smart-incident-retrospective-builder/issues)

</div>

---

## ⚡ Overview

**Incident Amber — Smart Incident Retrospective & Post-Mortem Studio (`44-smart-incident-retrospective-builder`)** is an enterprise-grade desktop automation application designed for **Site Reliability Engineering (SRE), Incident Response, Post-Mortems & RCA**. Built with **Tauri v2**, an embedded **Rust backend**, **SQLite Write-Ahead Logging (`WAL`) local storage**, and a **React 19 + Tailwind CSS** frontend, this workstation operates completely offline with zero external server dependencies, providing sub-millisecond local latency, data privacy, and built-in multi-model AI orchestration (Google Gemini, OpenAI ChatGPT, and local Ollama).

---

## 🎨 Visual Identity & Design System

- **Theme**: Incident Amber (Incident Chronology Timeline & Root Cause Shield)
- **Base Canvas (`bg-base`)**: `#0a0604` — Deep dark desktop background.
- **Surface Elevation (`surface`)**: `#140d08` — High-contrast container cards.
- **Primary Accent (`accent`)**: `#d97706` — Focus indicators, active status badges, and telemetry sparklines.
- **Typography**: `Plus Jakarta Sans` & `Inter` for crisp UI controls, paired with `JetBrains Mono` for telemetry values, currency, and IDs.

---

## 🌟 Key Capabilities & Feature Highlights

- ⏱️ Automated Timeline Aggregation: Synchronizes incident trigger events, mitigation steps, and resolution timestamps.
- 🔍 AI 5-Whys Root Cause Analyzer: Guides engineering teams through structured root-cause discovery without finger-pointing.
- 📊 MTTR & MTTA Telemetry: Automatically calculates Mean Time to Acknowledge (MTTA) and Mean Time to Resolve (MTTR).
- 📑 Standardized Executive Post-Mortem Export: Generates polished Markdown and PDF reports ready for leadership review.
- 📦 Native Desktop Executable: Stores sensitive outage details securely in local encrypted SQLite.

---

## 🏗️ Architecture & Data Flow

```mermaid
graph TD
    A["User Interaction / External Webhooks"] --> B["Tauri v2 Native Rust Core"]
    B --> C["Embedded SQLite WAL Database"]
    C --> D["Fast Query Engine & State Cache"]
    D --> E["Tauri IPC Command Channel"]
    E --> F["React 19 High-Density Operations Canvas"]
    F --> G["Universal Multi-Model AI Engine (Gemini / OpenAI / Ollama)"]
    G --> H["Automated Local Action Execution & Export"]
```

---

## 🗄️ Embedded Database Schema (`rusqlite`)

The application persists all state in a local SQLite database utilizing Write-Ahead Logging (`WAL`) mode for concurrent reads and sub-millisecond transactions:

| Table Name | Description |
| :--- | :--- |
| `incident_reports` | Incident IDs, titles, severity levels (SEV-1, SEV-2), start/end times, and lead incident commanders |
| `incident_timeline_events` | Event timestamps, event sources (Slack, PagerDuty, GitHub), and event descriptions |
| `root_cause_factors` | 5-Whys analysis chains, contributing factors, and architectural vulnerabilities |
| `preventative_action_items` | Jira/GitHub action item links, assigned engineers, priorities, and completion dates |

---

## 🔌 Tauri v2 Native IPC Command Interface

| Command | Purpose |
| :--- | :--- |
| `fetch_incident_dossier` | Loads incident timeline, severity telemetry, and post-mortem draft |
| `synthesize_root_cause_analysis` | AI-assisted generation of 5-Whys retrospective section |
| `export_postmortem_markdown` | Compiles standardized retrospective document for engineering wiki |

---

## 📦 Dual-Distribution Directory Structure

```text
apps/44-smart-incident-retrospective-builder/dist/
├── desktop/
│   └── 44-smart-incident-retrospective-builder.exe      # Standalone Portable Windows Binary (Embedded SQLite + UI Assets)
└── web/
    ├── index.html          # Minified SPA Web Production Entrypoint
    └── assets/             # Optimized CSS & JavaScript Chunks
```

---

## 🚀 Getting Started & Local Development

### Prerequisites
1. **Node.js & pnpm**: Node.js `v20+` and pnpm `v9+` (`npm install -g pnpm`)
2. **Rust Toolchain**: `rustup default stable-x86_64-pc-windows-msvc`
3. **C++ Build Tools**: Visual Studio 2022 C++ Build Tools (MSVC v143)
4. **WebView2 Runtime**: Installed natively on Windows 10/11

### 1. Launch in Development Mode
```bash
# From the repository root
pnpm --filter @apps/44-smart-incident-retrospective-builder dev

# Or launch with Tauri native desktop window
pnpm --filter @apps/44-smart-incident-retrospective-builder tauri dev
```

### 2. Build Web Distribution (VPS / Cloud Hosting)
```bash
pnpm --filter @apps/44-smart-incident-retrospective-builder build
# Output will be located in apps/44-smart-incident-retrospective-builder/dist/web/
```

### 3. Build Standalone Portable Desktop Executable
```bash
pnpm --filter @apps/44-smart-incident-retrospective-builder exec tauri build --no-bundle
# Output standalone executable will be located in apps/44-smart-incident-retrospective-builder/dist/desktop/44-smart-incident-retrospective-builder.exe
```

---

## 🧠 Universal Multi-Model AI Engine

This application incorporates an in-app Multi-Model AI Engine allowing users to choose their preferred provider or run completely offline without an API key:

1. **Google Gemini**: High-speed cloud reasoning via `gemini-1.5-flash` or `gemini-1.5-pro`.
2. **OpenAI ChatGPT**: Flagship cloud reasoning via `gpt-4o-mini` or `gpt-4o`.
3. **Local Ollama (100% Offline & Private)**: Local LLM inference via `http://localhost:11434` (`llama3.2`, `deepseek-r1`, `mistral`, `qwen2.5`) for zero-token cost and complete privacy.

---

## 🛡️ License & Author

- **Author**: HSINI MOHAMED (<contact@hsini.dev>)
- **Repository**: [https://github.com/hsinidev/44-smart-incident-retrospective-builder](https://github.com/hsinidev/44-smart-incident-retrospective-builder)
- **License**: MIT License — Free for commercial and private use.
