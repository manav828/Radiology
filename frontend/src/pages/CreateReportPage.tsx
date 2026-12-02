import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  FileEdit,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { TemplatePickerModal } from "../components/TemplatePickerModal";
import { useStudio } from "../context/StudioContext";
import { MODALITY_BY_ID, modalityFromSlug, slugFromModality } from "../data/modalities";
import { ApiError, api } from "../services/api";
import { LibraryItem } from "../types";
import { plainTextToRichHtml } from "../utils/richText";

export const CreateReportPage: React.FC = () => {
  const { modality: routeParam } = useParams<{ modality: string }>();
  const navigate = useNavigate();
  const {
    libraryItems,
    selectedModality,
    setSelectedModality,
    draft,
    startWorkflowWithTemplate,
    updateDraft,
    user,
    systemStatus,
    backendReachable,
    setAuthModalOpen,
    toast,
  } = useStudio();

  const modalityId = modalityFromSlug(routeParam) ?? selectedModality ?? "xray";
  const modMeta = MODALITY_BY_ID[modalityId];
  const modSlug = slugFromModality(modalityId);

  const [pickerOpen, setPickerOpen] = useState(
    () => draft.modality !== modalityId || !draft.editedNormalTemplate
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<{
    kind: "unconfigured" | "auth" | "error";
    message: string;
  } | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    setSelectedModality(modalityId);
  }, [modalityId, setSelectedModality]);

  useEffect(() => {
    if (draft.modality !== modalityId || !draft.editedNormalTemplate) {
      setPickerOpen(true);
    }
  }, [draft.editedNormalTemplate, draft.modality, modalityId]);

  const handleSelectBaseTemplate = (item: LibraryItem) => {
    startWorkflowWithTemplate(item, "ai");
    setPickerOpen(false);
    setGenError(null);
  };

  const handleResetTemplate = () => {
    if (!draft.selectedTemplate) return;
    updateDraft({
      editedNormalTemplate: draft.selectedTemplate.content,
      reportTitle: draft.selectedTemplate.title,
      hasUnsavedChanges: false,
    });
    toast("Template reset to original library text.", "info");
  };

  const handleGenerate = async () => {
    if (inFlightRef.current || isGenerating) return;
    if (!draft.editedNormalTemplate.trim()) {
      toast("Select or enter a normal template before generating.", "warn");
      setPickerOpen(true);
      return;
    }
    if (!draft.positiveFindings.trim()) {
      toast("Enter positive findings first, or continue with manual template preview.", "warn");
      return;
    }

    if (!backendReachable) {
      setGenError({
        kind: "error",
        message:
          "Backend API server is offline. Your edited template and positive findings are preserved. Retry when online or open in manual editing mode.",
      });
      return;
    }

    const authRequired = systemStatus?.auth_required !== false;
    if (authRequired && !user) {
      setGenError({
        kind: "auth",
        message:
          "Please sign in to access the secure server-side AI drafting engine. Your entered findings are preserved.",
      });
      setAuthModalOpen(true);
      return;
    }

    inFlightRef.current = true;
    setIsGenerating(true);
    setGenError(null);

    try {
      const res = await api.generateReport({
        modality: modalityId,
        selected_template_id: draft.selectedTemplate?.id ?? null,
        template_version: draft.selectedTemplate?.version ?? null,
        report_title: draft.reportTitle.trim() || draft.selectedTemplate?.title || `${modMeta.name} Report`,
        edited_normal_template: draft.editedNormalTemplate,
        positive_findings: draft.positiveFindings,
      });

      if (res.status === "success") {
        updateDraft({
          modality: modalityId,
          workflowOrigin: "ai",
          reportTitle: res.report_title,
          reportContent: res.report_content,
          reportHtml: plainTextToRichHtml(res.report_content),
          aiGeneratedContent: res.report_content,
          reviewWarnings: res.review_warnings ?? [],
          isReviewed: false,
          hasUnsavedChanges: true,
        });
        toast("Draft report synthesized. Please verify before exporting.", "success");
        navigate(`/${modSlug}/report`);
        return;
      }

      if (res.status === "unconfigured") {
        setGenError({
          kind: "unconfigured",
          message:
            res.message ||
            "AI provider API key is not configured on the backend server. Your inputs are preserved.",
        });
      } else {
        setGenError({
          kind: "error",
          message:
            res.message ||
            "AI synthesis encountered an error. Your edited template and findings are preserved.",
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setGenError({
          kind: "auth",
          message: "Session expired. Sign in again to generate the draft; your findings are preserved.",
        });
        setAuthModalOpen(true);
      } else {
        const msg = err instanceof ApiError ? err.detail : "Network error while contacting AI backend.";
        setGenError({
          kind: "error",
          message: `${msg} Your edited template and positive findings have been preserved.`,
        });
      }
    } finally {
      inFlightRef.current = false;
      setIsGenerating(false);
    }
  };

  const handleManualReconciliation = () => {
    const base = draft.editedNormalTemplate.trim();
    const findings = draft.positiveFindings.trim();
    const combined = findings
      ? `${base}\n\n[MANUAL RECONCILIATION — ENTERED POSITIVE FINDINGS]\n${findings}`
      : base;
    updateDraft({
      modality: modalityId,
      workflowOrigin: "manual",
      reportTitle:
        draft.reportTitle.trim() || draft.selectedTemplate?.title || `${modMeta.name} Report`,
      reportContent: combined,
      reportHtml: plainTextToRichHtml(combined),
      reviewWarnings: findings
        ? [
            "Manual drafting mode: AI did not reconcile these findings. Integrate the positive findings into FINDINGS & IMPRESSION, remove contradicted normal sentences, and delete the bracketed marker before export.",
          ]
        : [],
      isReviewed: false,
      hasUnsavedChanges: true,
    });
    navigate(`/${modSlug}/report`);
  };

  return (
    <LayoutShell pageTitle="Make Your Own Report">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/${modSlug}`)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#485B68] hover:text-[#0E6F73]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {modMeta.name}
        </button>

        {/* Workflow Stepper */}
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-[#EAF4F4] px-2.5 py-1 font-semibold text-[#0E6F73]">
            1. Template
          </span>
          <span className="text-[#C2CFD8]">→</span>
          <span className="rounded-full bg-[#0E6F73] px-2.5 py-1 font-semibold text-white">
            2. Edit & Findings
          </span>
          <span className="text-[#C2CFD8]">→</span>
          <span className="rounded-full bg-[#F5F7F9] px-2.5 py-1 font-medium text-[#70828F]">
            3. Review & Export
          </span>
        </div>
      </div>

      <div className="mt-4 border-b border-[#DCE4EA] pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
          {modMeta.name} · Make Your Own Report
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D]">
          Template & Positive Findings Workstation
        </h1>
        <p className="mt-1 text-sm text-[#485B68]">
          Modify any section of the selected normal template, enter positive findings, and press{" "}
          <strong>OK / Generate Report</strong>. Original library templates remain untouched.
        </p>
      </div>

      {/* Split Workstation */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Editable Normal Template */}
        <section className="rounded-2xl border border-[#DCE4EA] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F4] pb-4">
            <div>
              <span className="inline-block rounded bg-[#EAF4F4] px-2 py-0.5 text-[11px] font-semibold text-[#0E6F73]">
                Normal Template Base · Editable
              </span>
              <p className="mt-1 text-xs text-[#70828F]">
                Source: {draft.selectedTemplate?.title ?? "None selected"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {draft.selectedTemplate && (
                <button
                  type="button"
                  onClick={handleResetTemplate}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-medium text-[#485B68] hover:bg-[#F5F7F9]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#0E6F73] bg-[#EAF4F4] px-3 text-xs font-semibold text-[#0E6F73] hover:bg-[#dceeed]"
              >
                <FileEdit className="h-3.5 w-3.5" />
                Change Template
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="create-report-title" className="block text-xs font-semibold text-[#11222D]">
              Report Title
            </label>
            <input
              id="create-report-title"
              type="text"
              value={draft.reportTitle}
              onChange={(e) =>
                updateDraft({ reportTitle: e.target.value, hasUnsavedChanges: true })
              }
              placeholder={`e.g. ${modMeta.shortName} Study`}
              className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2 text-sm font-medium text-[#11222D]"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="base-normal-editor" className="block text-xs font-semibold text-[#11222D]">
              Normal Report Template Content
            </label>
            <textarea
              id="base-normal-editor"
              rows={17}
              value={draft.editedNormalTemplate}
              onChange={(e) =>
                updateDraft({ editedNormalTemplate: e.target.value, hasUnsavedChanges: true })
              }
              placeholder="Select a normal template to begin editing…"
              className="mt-1.5 min-h-[420px] w-full resize-y rounded-xl border border-[#C2CFD8] bg-[#FCFDFE] p-4 text-sm leading-relaxed text-[#11222D]"
            />
          </div>
        </section>

        {/* Right: Enter Positive Findings */}
        <section className="rounded-2xl border border-[#DCE4EA] bg-white p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-5">
          <h2 className="text-lg font-bold text-[#11222D]">Enter Positive Findings</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#485B68]">
            Enter one or more clinician-observed positive findings with laterality, measurements,
            and clinical qualifiers (e.g., “right lower lobe 18 × 14 mm spiculated nodule”).
          </p>

          <div className="mt-4">
            <label htmlFor="positive-findings-box" className="sr-only">
              Enter Positive Findings
            </label>
            <textarea
              id="positive-findings-box"
              rows={9}
              value={draft.positiveFindings}
              onChange={(e) =>
                updateDraft({ positiveFindings: e.target.value, hasUnsavedChanges: true })
              }
              placeholder="Enter positive findings here…"
              className="min-h-[210px] w-full resize-y rounded-xl border border-[#C2CFD8] bg-white p-4 text-sm leading-relaxed text-[#11222D]"
            />
          </div>

          {/* Primary Action */}
          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              disabled={isGenerating || !draft.positiveFindings.trim()}
              onClick={() => void handleGenerate()}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0E6F73] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0A585C] disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Synthesizing Report in Background…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  OK / Generate Report
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isGenerating || !draft.editedNormalTemplate.trim()}
              onClick={handleManualReconciliation}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4EA] bg-white px-4 text-xs font-semibold text-[#485B68] hover:bg-[#F5F7F9] hover:text-[#11222D] disabled:opacity-50"
            >
              <Wrench className="h-3.5 w-3.5" />
              Continue to Manual Report Editor (No AI)
            </button>
          </div>

          {/* Background Processing Indicator (no chatbot UI!) */}
          {isGenerating && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 rounded-xl border border-[#0E6F73]/30 bg-[#EAF4F4]/70 p-4"
            >
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#0E6F73]" />
                <div className="text-xs">
                  <p className="font-semibold text-[#11222D]">
                    Generating structured report draft…
                  </p>
                  <p className="mt-0.5 text-[#485B68]">
                    Integrating positive findings, resolving normal contradictions, and verifying
                    structure in background.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error / Unconfigured Handling (preserves user inputs!) */}
          {genError && !isGenerating && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#F1E2BE] bg-[#FFFBEB] p-4 text-xs text-[#7D5211]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6312]" />
                <div className="flex-1">
                  <p className="font-semibold text-[#11222D]">
                    {genError.kind === "unconfigured"
                      ? "AI Provider Not Configured"
                      : genError.kind === "auth"
                        ? "Authentication Required"
                        : "AI Generation Unavailable"}
                  </p>
                  <p className="mt-1 leading-relaxed">{genError.message}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleGenerate()}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0E6F73] px-3 text-xs font-semibold text-white hover:bg-[#0A585C]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                    {genError.kind === "auth" && (
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        className="inline-flex min-h-[34px] items-center rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-semibold text-[#11222D]"
                      >
                        Sign In
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleManualReconciliation}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-semibold text-[#11222D] hover:bg-[#F5F7F9]"
                    >
                      Edit Manually Instead
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <p className="mt-4 text-[11px] leading-relaxed text-[#70828F]">
            AI output is strictly a draft for radiologist review. Do not enter direct patient
            identifiers where institutional de-identification policy applies.
          </p>
        </section>
      </div>

      <TemplatePickerModal
        open={pickerOpen}
        modality={modalityId}
        kind="normal"
        purpose="ai_base"
        items={libraryItems}
        onSelect={handleSelectBaseTemplate}
        onUploadNew={() => {
          setPickerOpen(false);
          navigate(`/library/upload?modality=${modalityId}&kind=normal`);
        }}
        onClose={() => {
          if (draft.editedNormalTemplate) {
            setPickerOpen(false);
          } else {
            navigate(`/${modSlug}`);
          }
        }}
      />
    </LayoutShell>
  );
};
