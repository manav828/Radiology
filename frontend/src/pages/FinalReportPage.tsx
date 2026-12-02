import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Save,
  ShieldAlert,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { useStudio } from "../context/StudioContext";
import { MODALITY_BY_ID, modalityFromSlug, slugFromModality } from "../data/modalities";
import { ApiError, api } from "../services/api";
import {
  exportDocxClientSide,
  exportPdfClientSide,
  safeDownloadFilename,
  triggerBlobDownload,
} from "../utils/offlineDocs";

export const FinalReportPage: React.FC = () => {
  const { modality: routeParam } = useParams<{ modality: string }>();
  const navigate = useNavigate();
  const {
    draft,
    updateDraft,
    selectedModality,
    setSelectedModality,
    user,
    backendReachable,
    setAuthModalOpen,
    toast,
  } = useStudio();

  const modalityId = modalityFromSlug(routeParam) ?? draft.modality ?? selectedModality ?? "xray";
  const modMeta = MODALITY_BY_ID[modalityId];
  const modSlug = slugFromModality(modalityId);

  const [fontStyle, setFontStyle] = useState<"serif" | "sans">("serif");
  const [exporting, setExporting] = useState<"docx" | "pdf" | null>(null);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const regenRef = useRef(false);

  useEffect(() => {
    setSelectedModality(modalityId);
  }, [modalityId, setSelectedModality]);

  // Warn before closing tab with unreviewed/unsaved edits
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (draft.hasUnsavedChanges && draft.reportContent.trim()) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [draft.hasUnsavedChanges, draft.reportContent]);

  const sectionsDetected = useMemo(() => {
    const text = draft.reportContent;
    return {
      technique: /(^|\n)\s*TECHNIQUE\s*:?/i.test(text),
      findings: /(^|\n)\s*FINDINGS\s*:?/i.test(text),
      impression: /(^|\n)\s*IMPRESSION\s*:?/i.test(text),
    };
  }, [draft.reportContent]);

  const hasManualMarker = draft.reportContent.includes(
    "[MANUAL RECONCILIATION — ENTERED POSITIVE FINDINGS]"
  );
  const hasSamplePlaceholder =
    draft.selectedTemplate?.is_system_sample ||
    draft.reportContent.includes("[Sample placeholder");

  const canExport =
    draft.isReviewed &&
    draft.reportTitle.trim().length > 0 &&
    draft.reportContent.trim().length > 0 &&
    !hasManualMarker;

  const handleTitleChange = (val: string) => {
    // PRD Section 11: Any change made after review confirmation requires re-review
    updateDraft({
      reportTitle: val,
      isReviewed: false,
      hasUnsavedChanges: true,
    });
  };

  const handleBodyChange = (val: string) => {
    // PRD Section 11: Any change made after review confirmation requires re-review
    updateDraft({
      reportContent: val,
      isReviewed: false,
      hasUnsavedChanges: true,
    });
  };

  const handleSaveRecord = async () => {
    if (!backendReachable) {
      toast("Backend is offline. Use Download Word / PDF to save locally.", "warn");
      return;
    }
    if (!user) {
      setAuthModalOpen(true);
      toast("Sign in to persist report record to the encrypted backend.", "info");
      return;
    }
    setSaving(true);
    try {
      const saved = await api.saveReport({
        id: draft.savedReportId,
        modality: modalityId,
        title: draft.reportTitle.trim() || `${modMeta.name} Report`,
        selected_template_id: draft.selectedTemplate?.id ?? null,
        template_version: draft.selectedTemplate?.version ?? null,
        edited_normal_template: draft.editedNormalTemplate,
        positive_findings: draft.positiveFindings,
        ai_generated_content: draft.aiGeneratedContent,
        final_report_content: draft.reportContent,
        review_status: draft.isReviewed ? "reviewed" : "draft",
      });
      updateDraft({ savedReportId: saved.id, hasUnsavedChanges: false });
      toast("Report saved to encrypted database.", "success");
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : "Could not save report.";
      toast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (format: "docx" | "pdf") => {
    if (!canExport) {
      toast(
        hasManualMarker
          ? "Resolve and remove the manual reconciliation marker before exporting."
          : "Please confirm clinician review before downloading.",
        "warn"
      );
      return;
    }

    const title = draft.reportTitle.trim() || `${modMeta.name} Report`;
    const content = draft.reportContent;
    setExporting(format);

    try {
      if (user && backendReachable) {
        const blob = await api.exportReportBinary(format, {
          modality: modalityId,
          title,
          content,
          reviewed: true,
          report_id: draft.savedReportId,
        });
        triggerBlobDownload(blob, safeDownloadFilename(title, format));
      } else if (format === "docx") {
        await exportDocxClientSide(title, content, modalityId);
      } else {
        exportPdfClientSide(title, content, modalityId);
      }
      updateDraft({ hasUnsavedChanges: false });
      toast(`${format.toUpperCase()} report downloaded.`, "success");
    } catch {
      // Fallback cleanly to offline generator if server export fails
      if (format === "docx") {
        await exportDocxClientSide(title, content, modalityId);
      } else {
        exportPdfClientSide(title, content, modalityId);
      }
      toast(`${format.toUpperCase()} downloaded via offline exporter.`, "info");
    } finally {
      setExporting(null);
    }
  };

  const handleRegenerate = async () => {
    if (regenRef.current || regenerating) return;
    if (!draft.positiveFindings.trim() || !draft.editedNormalTemplate.trim()) {
      navigate(`/${modSlug}/create`);
      return;
    }
    if (!user || !backendReachable) {
      navigate(`/${modSlug}/create`);
      return;
    }
    regenRef.current = true;
    setRegenerating(true);
    try {
      const res = await api.generateReport({
        modality: modalityId,
        selected_template_id: draft.selectedTemplate?.id ?? null,
        template_version: draft.selectedTemplate?.version ?? null,
        report_title: draft.reportTitle.trim() || `${modMeta.name} Report`,
        edited_normal_template: draft.editedNormalTemplate,
        positive_findings: draft.positiveFindings,
      });
      if (res.status === "success") {
        updateDraft({
          reportTitle: res.report_title,
          reportContent: res.report_content,
          aiGeneratedContent: res.report_content,
          reviewWarnings: res.review_warnings ?? [],
          isReviewed: false,
          hasUnsavedChanges: true,
        });
        toast("Report regenerated. Review confirmation reset — verify again.", "success");
      } else {
        toast(res.message || "Regeneration failed; current draft preserved.", "error");
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : "Unable to regenerate report.";
      toast(msg, "error");
    } finally {
      regenRef.current = false;
      setRegenerating(false);
    }
  };

  if (!draft.reportContent && !draft.selectedTemplate) {
    return (
      <LayoutShell pageTitle="Report Editor">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#DCE4EA] bg-white p-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#0E6F73]" />
          <h1 className="mt-4 text-xl font-bold text-[#11222D]">No Active Report Selected</h1>
          <p className="mt-2 text-sm text-[#485B68]">
            Choose a Normal Template, Positive Preset, or Make Your Own Report from the{" "}
            {modMeta.name} workspace to open the report editor.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/${modSlug}`)}
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0E6F73] px-5 text-sm font-semibold text-white hover:bg-[#0A585C]"
          >
            Go to {modMeta.name} Workspace
          </button>
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell pageTitle="Report Editor">
      {/* Top Navigation & Status */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            navigate(
              draft.workflowOrigin === "ai" || draft.workflowOrigin === "manual"
                ? `/${modSlug}/create`
                : `/${modSlug}`
            )
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#485B68] hover:text-[#0E6F73]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {draft.workflowOrigin === "ai" || draft.workflowOrigin === "manual"
            ? "Back to Editor"
            : `Back to ${modMeta.name}`}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md border border-[#DCE4EA] bg-white px-2.5 py-1 font-mono font-semibold text-[#0E6F73]">
            {modMeta.code} · {modMeta.name}
          </span>
          <span
            className={`rounded-md px-2.5 py-1 font-semibold ${
              draft.isReviewed
                ? "bg-[#ECFDF5] text-[#0F766E]"
                : "bg-[#FFFBEB] text-[#9A6312]"
            }`}
          >
            {draft.isReviewed ? "Clinician Reviewed" : "Pending Verification"}
          </span>
        </div>
      </div>

      {/* Review Warnings (Separate from Report Content per PRD Section 9) */}
      {draft.reviewWarnings.length > 0 && (
        <div
          role="region"
          aria-label="Clinical review warnings"
          className="no-print mt-4 rounded-xl border border-[#F1E2BE] bg-[#FFFBEB] p-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#9A6312]" />
            <div className="text-xs text-[#7D5211]">
              <p className="font-bold text-[#11222D]">
                Clinician Review Flags (Not included in exported Word/PDF)
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {draft.reviewWarnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {hasSamplePlaceholder && (
        <div className="no-print mt-4 flex items-start gap-2.5 rounded-xl border border-[#F1E2BE] bg-[#FFFDF5] px-4 py-3 text-xs text-[#7D5211]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6312]" />
          <span>
            This draft originated from a sample template containing placeholder text. Replace any
            sample brackets with verified findings prior to clinical sign-off.
          </span>
        </div>
      )}

      {/* A4 Document Sheet */}
      <div className="print-paper mx-auto mt-5 max-w-[840px] rounded-2xl border border-[#DCE4EA] bg-white p-6 shadow-sm sm:p-10">
        {/* Document Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-5 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0E6F73]">
                {modMeta.name} Diagnostic Report
              </span>
              <span className="rounded bg-[#F5F7F9] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#485B68]">
                {draft.workflowOrigin === "ai"
                  ? "AI-Assisted Draft"
                  : draft.workflowOrigin === "positive"
                    ? "Positive Preset"
                    : draft.workflowOrigin === "manual"
                      ? "Manual Reconciliation"
                      : "Normal Template"}
              </span>
            </div>

            <label htmlFor="final-report-title" className="sr-only">
              Editable Report Title
            </label>
            <input
              id="final-report-title"
              type="text"
              value={draft.reportTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="mt-2 w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-xl font-bold tracking-tight text-[#11222D] hover:border-[#DCE4EA] focus:border-[#0E6F73] focus:bg-white sm:text-2xl"
              placeholder="Enter Report Title…"
            />
          </div>

          <div className="no-print flex shrink-0 items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setFontStyle("serif")}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  fontStyle === "serif" ? "bg-white text-[#11222D] shadow-xs" : "text-[#70828F]"
                }`}
              >
                Serif Paper
              </button>
              <button
                type="button"
                onClick={() => setFontStyle("sans")}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  fontStyle === "sans" ? "bg-white text-[#11222D] shadow-xs" : "text-[#70828F]"
                }`}
              >
                Clinical Sans
              </button>
            </div>
          </div>
        </div>

        {/* Section Indicators */}
        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF1F4] pb-3 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#70828F]">Detected sections:</span>
            {[
              ["TECHNIQUE", sectionsDetected.technique],
              ["FINDINGS", sectionsDetected.findings],
              ["IMPRESSION", sectionsDetected.impression],
            ].map(([name, present]) => (
              <span
                key={String(name)}
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono font-medium ${
                  present
                    ? "bg-[#EAF4F4] text-[#0E6F73]"
                    : "bg-[#F5F7F9] text-[#70828F]"
                }`}
              >
                {present && <CheckCircle2 className="h-3 w-3" />}
                {name}
              </span>
            ))}
          </div>
          <span className="font-mono text-[#70828F]">
            {draft.reportContent.trim() ? draft.reportContent.trim().split(/\s+/).length : 0} words
          </span>
        </div>

        {/* Editable Report Body */}
        <div className="mt-4">
          <label htmlFor="final-report-body" className="sr-only">
            Final report content
          </label>
          <textarea
            id="final-report-body"
            rows={19}
            value={draft.reportContent}
            onChange={(e) => handleBodyChange(e.target.value)}
            className={`min-h-[460px] w-full resize-y rounded-xl border border-transparent bg-transparent p-2 text-[15px] leading-[1.8] text-[#182630] hover:border-[#E5ECEF] focus:border-[#0E6F73] focus:bg-[#FCFDFE] ${
              fontStyle === "serif" ? "font-serif" : "font-sans"
            }`}
          />
        </div>
      </div>

      {/* Clinician Sign-Off Gate & Export Controls */}
      <div className="no-print mx-auto mt-5 max-w-[840px] rounded-2xl border border-[#DCE4EA] bg-white p-5 sm:p-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={draft.isReviewed}
            onChange={(e) => updateDraft({ isReviewed: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-[#C2CFD8] accent-[#0E6F73]"
          />
          <span className="text-sm leading-relaxed text-[#11222D]">
            <strong>Clinician Verification Confirmation:</strong> I have verified this entire
            report against the actual imaging study, confirmed anatomical laterality and
            measurements, and assume final clinical responsibility.{" "}
            <span className="text-xs text-[#70828F]">
              (Any edit automatically resets confirmation.)
            </span>
          </span>
        </label>

        {hasManualMarker && (
          <p className="mt-2.5 text-xs font-medium text-[#B42318]">
            Remove the bracketed `[MANUAL RECONCILIATION — ENTERED POSITIVE FINDINGS]` section after
            integrating your findings to enable export.
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF1F4] pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!canExport || exporting !== null}
              onClick={() => void handleExport("docx")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0E6F73] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0A585C] disabled:opacity-45"
            >
              {exporting === "docx" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download Word (.docx)
            </button>

            <button
              type="button"
              disabled={!canExport || exporting !== null}
              onClick={() => void handleExport("pdf")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C2CFD8] bg-white px-4 text-sm font-semibold text-[#11222D] transition-colors hover:bg-[#F5F7F9] disabled:opacity-45"
            >
              {exporting === "pdf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-[#0E6F73]" />
              )}
              Download PDF (.pdf)
            </button>

            {backendReachable && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveRecord()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4EA] bg-[#F8FAFB] px-4 text-sm font-medium text-[#11222D] hover:bg-[#EAF4F4]"
              >
                <Save className="h-4 w-4 text-[#0E6F73]" />
                {saving ? "Saving…" : "Save Record"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(draft.workflowOrigin === "ai" || draft.workflowOrigin === "manual") && (
              <>
                <button
                  type="button"
                  disabled={regenerating}
                  onClick={() => void handleRegenerate()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4EA] bg-white px-3.5 text-xs font-semibold text-[#0E6F73] hover:bg-[#EAF4F4]/60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
                  Regenerate Report
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/${modSlug}/create`)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4EA] bg-white px-3.5 text-xs font-semibold text-[#485B68] hover:bg-[#F5F7F9]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Editor
                </button>
              </>
            )}
          </div>
        </div>

        <p className="mt-3 text-[11px] text-[#70828F]">
          Exports reproduce the exact reviewed report title and content above without modification.
        </p>
      </div>
    </LayoutShell>
  );
};
