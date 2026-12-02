import React, { useEffect, useState } from "react";
import {
  Cloud,
  Database,
  Download,
  HardDrive,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { useStudio } from "../context/StudioContext";
import { ApiError, api } from "../services/api";
import { SyncBundle } from "../types";
import { safeDownloadFilename, triggerBlobDownload } from "../utils/offlineDocs";

export const SettingsStoragePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "storage" ? "storage" : "overview";

  const {
    user,
    setAuthModalOpen,
    systemStatus,
    backendReachable,
    refreshSystemStatus,
    libraryItems,
    refreshLibrary,
    toast,
  } = useStudio();

  const [syncConflicts, setSyncConflicts] = useState<
    Array<{ id: string; kind: string; title: string; reason: string }>
  >([]);
  const [auditData, setAuditData] = useState<{
    audit_logs: Array<{
      id: string;
      action: string;
      resource_type: string;
      detail_safe: string;
      timestamp: string;
    }>;
    ai_generation_records: Array<{
      request_id: string;
      ai_model_version: string;
      prompt_version: string;
      generation_status: string;
      error_code: string | null;
      timestamp: string;
    }>;
  } | null>(null);

  useEffect(() => {
    if (user?.role === "owner_admin" && backendReachable) {
      api
        .getAuditEvents()
        .then(setAuditData)
        .catch(() => setAuditData(null));
    } else {
      setAuditData(null);
    }
  }, [backendReachable, user]);

  const handleExportBackup = async () => {
    try {
      let bundle: SyncBundle;
      if (user && backendReachable) {
        bundle = await api.exportSyncBundle();
      } else {
        bundle = {
          exported_at: new Date().toISOString(),
          source: "offline-browser-library",
          items: libraryItems.map((i) => ({
            id: i.id,
            kind: i.kind,
            modality: i.modality,
            title: i.title,
            content: i.content,
            version: i.version,
            original_file_ref: i.original_file_ref,
            is_system_sample: i.is_system_sample,
          })),
        };
      }
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
      triggerBlobDownload(blob, safeDownloadFilename("radiology-library-backup", "json"));
      toast("Library backup exported.", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.detail : "Backup export failed.", "error");
    }
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    if (!user || !backendReachable) {
      toast("Sign in to the backend server to run conflict-checked bundle restore.", "warn");
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SyncBundle;
      const res = await api.importSyncBundle(parsed);
      setSyncConflicts(res.conflicts);
      await refreshLibrary();
      toast(
        `Restore complete: ${res.created} created, ${res.updated} updated, ${res.conflicts.length} conflict(s).`,
        res.conflicts.length > 0 ? "warn" : "success"
      );
    } catch (err) {
      toast(err instanceof ApiError ? err.detail : "Invalid backup file.", "error");
    }
  };

  return (
    <LayoutShell pageTitle={activeTab === "storage" ? "Storage & Sync" : "Settings"}>
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
            System Configuration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D]">
            Storage, Sync & Clinical Security
          </h1>
          <p className="mt-1 text-sm text-[#485B68]">
            Manage local offline capability, encrypted backend persistence, backup/restore, and AI
            integration status.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#DCE4EA] bg-white p-1 text-xs">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`rounded-md px-3 py-1.5 font-semibold ${
              activeTab === "overview"
                ? "bg-[#EAF4F4] text-[#0E6F73]"
                : "text-[#485B68] hover:text-[#11222D]"
            }`}
          >
            Overview & AI
          </button>
          <button
            type="button"
            onClick={() => setSearchParams({ tab: "storage" })}
            className={`rounded-md px-3 py-1.5 font-semibold ${
              activeTab === "storage"
                ? "bg-[#EAF4F4] text-[#0E6F73]"
                : "text-[#485B68] hover:text-[#11222D]"
            }`}
          >
            Storage & Backup
          </button>
        </div>
      </div>

      {/* Status Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#DCE4EA] bg-white p-6">
          <div className="flex items-start justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73]">
              <HardDrive className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
              Active
            </span>
          </div>
          <h2 className="mt-4 text-base font-bold text-[#11222D]">Local Workstation & Offline Mode</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#485B68]">
            Templates and presets are cached locally so manual reporting and Word (.docx) / PDF
            exports continue working even without network access. Draft patient reports stay only
            in session memory (<code className="rounded bg-[#F5F7F9] px-1 py-0.5 font-mono text-[11px]">sessionStorage</code>) and are never written to unencrypted{" "}
            <code className="rounded bg-[#F5F7F9] px-1 py-0.5 font-mono text-[11px]">localStorage</code>.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4EA] bg-white p-6">
          <div className="flex items-start justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73]">
              <Database className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                backendReachable
                  ? "bg-[#ECFDF5] text-[#0F766E]"
                  : "bg-[#FFFBEB] text-[#9A6312]"
              }`}
            >
              {backendReachable
                ? `Connected (${systemStatus?.database_dialect ?? "sql"})`
                : "Offline"}
            </span>
          </div>
          <h2 className="mt-4 text-base font-bold text-[#11222D]">
            Encrypted Backend Database
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#485B68]">
            FastAPI persists templates, positive presets, version revisions, and saved clinical
            records using Fernet encryption at rest (<code className="rounded bg-[#F5F7F9] px-1 py-0.5 font-mono text-[11px]">enc:v1:</code>) and optimistic version conflict
            protection (<code className="rounded bg-[#F5F7F9] px-1 py-0.5 font-mono text-[11px]">409 Conflict</code>).
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4EA] bg-white p-6">
          <div className="flex items-start justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73]">
              <Sparkles className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                systemStatus?.ai_configured
                  ? "bg-[#ECFDF5] text-[#0F766E]"
                  : "bg-[#FFFBEB] text-[#9A6312]"
              }`}
            >
              {systemStatus?.ai_configured ? "Configured" : "Not Configured"}
            </span>
          </div>
          <h2 className="mt-4 text-base font-bold text-[#11222D]">Server-Side AI Engine</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#485B68]">
            AI keys live strictly on the backend via <code className="rounded bg-[#F5F7F9] px-1 py-0.5 font-mono text-[11px]">OPENAI_API_KEY</code> and are never sent to the
            browser. Background drafting enforces the fixed PRD prompt, preserves measurements and
            laterality, and flags ambiguities separately without displaying a chatbot interface.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4EA] bg-white p-6">
          <div className="flex items-start justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73]">
              <Cloud className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                systemStatus?.cloud_storage_enabled
                  ? "bg-[#ECFDF5] text-[#0F766E]"
                  : "bg-[#F5F7F9] text-[#485B68]"
              }`}
            >
              {systemStatus?.cloud_storage_enabled
                ? systemStatus.cloud_storage_provider
                : "Not Connected"}
            </span>
          </div>
          <h2 className="mt-4 text-base font-bold text-[#11222D]">Cloud Object Sync</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#485B68]">
            {systemStatus?.cloud_storage_enabled
              ? `Connected to ${systemStatus.cloud_storage_provider}.`
              : "Remote encrypted cloud object storage is not configured in this local environment. Use portable JSON backup & conflict-checked restore below to synchronize between workstations."}
          </p>
        </div>
      </div>

      {/* Backup & Conflict-Checked Sync */}
      <section className="mt-6 rounded-2xl border border-[#DCE4EA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#11222D]">
              Library Backup & Conflict-Checked Sync
            </h2>
            <p className="mt-1 text-xs text-[#485B68]">
              Export or restore Normal Templates and Positive Presets with version conflict checks
              that prevent silent overwriting.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refreshSystemStatus()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DCE4EA] bg-white px-3.5 text-xs font-semibold text-[#11222D] hover:bg-[#F5F7F9]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Status
            </button>
            <button
              type="button"
              onClick={() => void handleExportBackup()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0E6F73] px-4 text-xs font-semibold text-white hover:bg-[#0A585C]"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup (.json)
            </button>
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#0E6F73] bg-[#EAF4F4] px-4 text-xs font-semibold text-[#0E6F73] hover:bg-[#dceeed]">
              <Upload className="h-3.5 w-3.5" />
              Restore Backup
              <input
                type="file"
                accept=".json"
                onChange={(e) => void handleImportBackup(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {syncConflicts.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#F1E2BE] bg-[#FFFBEB] p-4 text-xs text-[#7D5211]">
            <p className="font-bold text-[#11222D]">
              Skipped Conflicting Items (Not Silently Overwritten):
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {syncConflicts.map((c, idx) => (
                <li key={idx}>
                  <strong>{c.title}</strong>: {c.reason}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Access Control & Non-PHI Audit Log */}
      <section className="mt-6 rounded-2xl border border-[#DCE4EA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-[#0E6F73]" />
            <div>
              <h2 className="text-base font-bold text-[#11222D]">Role-Based Access & Audit Trail</h2>
              <p className="text-xs text-[#70828F]">
                {user
                  ? `Signed in as ${user.full_name} (${user.role})`
                  : "Not signed in — backend endpoints require authentication"}
              </p>
            </div>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0E6F73] px-4 text-xs font-semibold text-white hover:bg-[#0A585C]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}
        </div>

        {auditData && (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#70828F]">
                Recent Non-PHI Audit Events
              </h3>
              <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-[#DCE4EA] divide-y divide-[#EDF1F4]">
                {auditData.audit_logs.map((a) => (
                  <div key={a.id} className="px-3.5 py-2.5 text-xs">
                    <div className="flex justify-between font-semibold text-[#11222D]">
                      <span>{a.action}</span>
                      <span className="font-mono text-[10px] text-[#70828F]">
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#485B68]">
                      {a.resource_type} · {a.detail_safe}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#70828F]">
                AI Generation Metadata (Zero Clinical Content Logged)
              </h3>
              <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-[#DCE4EA] divide-y divide-[#EDF1F4]">
                {auditData.ai_generation_records.length === 0 ? (
                  <p className="p-4 text-xs text-[#70828F]">No AI generation requests recorded yet.</p>
                ) : (
                  auditData.ai_generation_records.map((r) => (
                    <div key={r.request_id} className="px-3.5 py-2.5 text-xs">
                      <div className="flex justify-between font-semibold text-[#11222D]">
                        <span className="font-mono">{r.generation_status}</span>
                        <span className="font-mono text-[10px] text-[#70828F]">
                          {r.ai_model_version}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[#485B68]">
                        {r.prompt_version} {r.error_code ? `· ${r.error_code}` : ""}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </LayoutShell>
  );
};
