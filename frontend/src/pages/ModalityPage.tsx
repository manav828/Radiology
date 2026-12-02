import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  FileCheck2,
  FileText,
  Info,
  Layers,
  Plus,
  Sparkles,
} from "lucide-react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { ModalityIcon } from "../components/ModalityIcon";
import { TemplatePickerModal } from "../components/TemplatePickerModal";
import { useStudio } from "../context/StudioContext";
import { MODALITY_BY_ID, modalityFromSlug, slugFromModality } from "../data/modalities";
import { LibraryItem, TemplateKind } from "../types";

interface ModalityPageProps {
  initialModal?: "normal" | "positive";
}

export const ModalityPage: React.FC<ModalityPageProps> = ({ initialModal }) => {
  const { modality: routeParam } = useParams<{ modality: string }>();
  const navigate = useNavigate();
  const { libraryItems, setSelectedModality, startWorkflowWithTemplate } = useStudio();

  const resolvedModality = modalityFromSlug(routeParam);
  const modalityId = resolvedModality ?? "xray";
  const modMeta = MODALITY_BY_ID[modalityId];
  const modSlug = slugFromModality(modalityId);

  const [pickerState, setPickerState] = useState<{
    open: boolean;
    kind: TemplateKind;
    purpose: "normal" | "positive" | "ai_base";
  }>({
    open: Boolean(initialModal),
    kind: initialModal === "positive" ? "positive" : "normal",
    purpose: initialModal === "positive" ? "positive" : "normal",
  });

  // Remember selected modality across navigation & deep links
  useEffect(() => {
    if (resolvedModality) {
      setSelectedModality(resolvedModality);
    }
  }, [resolvedModality, setSelectedModality]);

  useEffect(() => {
    if (initialModal === "normal") {
      setPickerState({ open: true, kind: "normal", purpose: "normal" });
    } else if (initialModal === "positive") {
      setPickerState({ open: true, kind: "positive", purpose: "positive" });
    } else {
      setPickerState((prev) => ({ ...prev, open: false }));
    }
  }, [initialModal, modalityId]);

  if (!resolvedModality) {
    return <Navigate to="/" replace />;
  }

  const modalityNormals = libraryItems.filter(
    (item) => item.modality === modalityId && item.kind === "normal"
  );
  const modalityPositives = libraryItems.filter(
    (item) => item.modality === modalityId && item.kind === "positive"
  );

  const handleSelectItem = (item: LibraryItem) => {
    setPickerState((prev) => ({ ...prev, open: false }));
    if (pickerState.purpose === "ai_base") {
      startWorkflowWithTemplate(item, "ai");
      navigate(`/${modSlug}/create`);
    } else {
      startWorkflowWithTemplate(item, item.kind === "positive" ? "positive" : "normal");
      navigate(`/${modSlug}/report`);
    }
  };

  return (
    <LayoutShell pageTitle={modMeta.name}>
      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#485B68] hover:text-[#0E6F73]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Modalities
      </button>

      {/* Modality Header */}
      <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#EAF4F4] text-[#0E6F73]">
            <ModalityIcon modality={modalityId} className="h-7 w-7" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#EAF4F4] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0E6F73]">
                {modMeta.code}
              </span>
              <span className="text-xs font-medium text-[#70828F]">Active Modality</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D] sm:text-3xl">
              {modMeta.name} Reporting
            </h1>
            <p className="mt-1 text-sm text-[#485B68]">{modMeta.clinicalScope}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/library/upload?modality=${modalityId}`)}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#DCE4EA] bg-white px-4 text-xs font-semibold text-[#11222D] hover:bg-[#F5F7F9]"
        >
          <Plus className="h-4 w-4 text-[#0E6F73]" />
          Upload {modMeta.shortName} File
        </button>
      </div>

      {/* Three Reporting Options (PRD Section 4) */}
      <section aria-label="Reporting methods" className="mt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Option 1: Normal Templates */}
          <button
            type="button"
            onClick={() => setPickerState({ open: true, kind: "normal", purpose: "normal" })}
            className="group flex min-h-[214px] flex-col justify-between rounded-2xl border border-[#DCE4EA] bg-white p-6 text-left transition-all duration-200 hover:border-[#0E6F73] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73] transition-colors group-hover:bg-[#0E6F73] group-hover:text-white">
                  <FileCheck2 className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#F5F7F9] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#485B68]">
                  {modalityNormals.length}
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold text-[#11222D]">Normal Templates</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#485B68]">
                Search approved normal {modMeta.shortName} templates, edit as needed, and export to
                Word or PDF.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E6F73]">
              Browse Normal Templates
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          {/* Option 2: Positive Presets */}
          <button
            type="button"
            onClick={() => setPickerState({ open: true, kind: "positive", purpose: "positive" })}
            className="group flex min-h-[214px] flex-col justify-between rounded-2xl border border-[#DCE4EA] bg-white p-6 text-left transition-all duration-200 hover:border-[#0E6F73] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73] transition-colors group-hover:bg-[#0E6F73] group-hover:text-white">
                  <Layers className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#F5F7F9] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#485B68]">
                  {modalityPositives.length}
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold text-[#11222D]">Positive Presets</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#485B68]">
                Open saved {modMeta.shortName} positive pathology presets, customize text, and
                export immediately.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E6F73]">
              Browse Positive Presets
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          {/* Option 3: Make Your Own Report */}
          <button
            type="button"
            onClick={() => setPickerState({ open: true, kind: "normal", purpose: "ai_base" })}
            className="group flex min-h-[214px] flex-col justify-between rounded-2xl border border-[#0E6F73]/35 bg-gradient-to-b from-[#EAF4F4]/60 to-white p-6 text-left transition-all duration-200 hover:border-[#0E6F73] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0E6F73] text-white">
                  <Sparkles className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-[#0E6F73]/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0E6F73]">
                  AI Assisted
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold text-[#11222D]">Make Your Own Report</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#485B68]">
                Start from a {modMeta.shortName} normal template, enter positive findings, and
                synthesize a structured draft.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E6F73]">
              Start Custom Report
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Modality Library Quick List */}
      <section className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE4EA] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#EDF1F4] pb-3">
            <h3 className="text-sm font-semibold text-[#11222D]">
              {modMeta.shortName} Normal Templates ({modalityNormals.length})
            </h3>
            <button
              type="button"
              onClick={() => setPickerState({ open: true, kind: "normal", purpose: "normal" })}
              className="text-xs font-semibold text-[#0E6F73] hover:underline"
            >
              Search All
            </button>
          </div>
          <ul className="divide-y divide-[#EDF1F4]">
            {modalityNormals.slice(0, 5).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-[#0E6F73]" />
                  <span className="truncate text-sm font-medium text-[#11222D]">{item.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    startWorkflowWithTemplate(item, "normal");
                    navigate(`/${modSlug}/report`);
                  }}
                  className="shrink-0 rounded-md border border-[#DCE4EA] bg-white px-2.5 py-1 text-xs font-medium text-[#11222D] hover:border-[#0E6F73] hover:text-[#0E6F73]"
                >
                  Open
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#DCE4EA] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#EDF1F4] pb-3">
            <h3 className="text-sm font-semibold text-[#11222D]">
              {modMeta.shortName} Positive Presets ({modalityPositives.length})
            </h3>
            <button
              type="button"
              onClick={() => setPickerState({ open: true, kind: "positive", purpose: "positive" })}
              className="text-xs font-semibold text-[#0E6F73] hover:underline"
            >
              Search All
            </button>
          </div>
          {modalityPositives.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#70828F]">
              No positive presets added for {modMeta.name} yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#EDF1F4]">
              {modalityPositives.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Layers className="h-4 w-4 shrink-0 text-[#0E6F73]" />
                    <span className="truncate text-sm font-medium text-[#11222D]">{item.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      startWorkflowWithTemplate(item, "positive");
                      navigate(`/${modSlug}/report`);
                    }}
                    className="shrink-0 rounded-md border border-[#DCE4EA] bg-white px-2.5 py-1 text-xs font-medium text-[#11222D] hover:border-[#0E6F73] hover:text-[#0E6F73]"
                  >
                    Open
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#DCE4EA] bg-[#EAF4F4]/50 px-4 py-3 text-xs text-[#365357]">
        <Info className="h-4 w-4 shrink-0 text-[#0E6F73]" />
        <span>
          Strict modality isolation active: only templates and positive presets categorized under{" "}
          <strong>{modMeta.name}</strong> appear in these reporting pickers.
        </span>
      </div>

      <TemplatePickerModal
        open={pickerState.open}
        modality={modalityId}
        kind={pickerState.kind}
        purpose={pickerState.purpose}
        items={libraryItems}
        onSelect={handleSelectItem}
        onUploadNew={() => {
          setPickerState((prev) => ({ ...prev, open: false }));
          navigate(`/library/upload?modality=${modalityId}&kind=${pickerState.kind}`);
        }}
        onClose={() => {
          setPickerState((prev) => ({ ...prev, open: false }));
          if (initialModal) navigate(`/${modSlug}`, { replace: true });
        }}
      />
    </LayoutShell>
  );
};
