# Radiology Report Studio

A clinical radiology reporting workstation built with **React + TypeScript + Tailwind CSS** and **Python + FastAPI + SQLAlchemy**.

## Features Implemented

- **Modality-First Dashboard & Routing**: Dedicated workspaces for **X-Ray** (`/x-ray`), **USG & Doppler** (`/usg-doppler`), **CT Scan** (`/ct-scan`), and **MRI** (`/mri`), remembering active modality across the workflow.
- **Three Reporting Methods per Modality**:
  - **Normal Templates**: Searchable modality-filtered popup + editable A4 document workspace.
  - **Positive Presets**: Searchable modality-filtered saved pathology presets.
  - **Make Your Own Report**: Two-pane template editor + `"Enter Positive Findings"` input with background server-side AI report synthesis (no chatbot UI, fixed PRD prompt + 16 clinical safety constraints, separate `review_warnings`, retry & manual drafting fallback).
- **Library Upload & Management**: Upload and validate `.docx` Word documents, edit/rename/duplicate/delete templates with confirmation, and preserve original library templates + version history (`TemplateRevision`).
- **Clinician Verification & Export**: A4 clinical report editor requiring explicit clinician confirmation before enabling Word (`.docx`) and PDF (`.pdf`) downloads; any post-confirmation edit automatically resets verification. Works both online (FastAPI) and offline (client-side `docx` & `jspdf`).
- **Security & Privacy**: Fernet encryption at rest in SQLite/PostgreSQL, PBKDF2-HMAC password hashing + JWT RBAC, optimistic concurrency conflict detection (`409 Conflict`), non-PHI audit logs, and zero patient report persistence in unencrypted `localStorage`.

## Quick Start

### Single-Command Run (Serves UI + API on http://127.0.0.1:8000)

```powershell
.\start.ps1
```

### Development Mode (Hot-Reload Frontend + Backend)

1. Start FastAPI backend:
   ```powershell
   $env:PYTHONPATH = "$PWD\backend"
   python -m uvicorn app.main:app --reload --port 8000
   ```
2. Start Vite dev server:
   ```powershell
   npm --prefix frontend run dev
   ```

### AI Provider Configuration

Copy `backend\.env.example` to `backend\.env` and set `OPENAI_API_KEY`. API keys remain strictly server-side. When unconfigured, the application explicitly informs the clinician and preserves entered findings for retry or manual drafting.

### Local Development Accounts (Development Environment Only)

- **Radiologist**: `radiologist` / `Doctor@1234`
- **Library Owner (Admin)**: `admin` / `Admin@1234`
