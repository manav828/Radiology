import React from "react";
import { ArrowRight, FolderCog, Info, Plus, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { ModalityIcon } from "../components/ModalityIcon";
import { useStudio } from "../context/StudioContext";
import { MODALITIES } from "../data/modalities";

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { libraryItems, setSelectedModality, systemStatus, user } = useStudio();

  const handleSelectModality = (modId: (typeof MODALITIES)[number]["id"], slug: string) => {
    setSelectedModality(modId);
    navigate(`/${slug}`);
  };

  const totalNormal = libraryItems.filter((i) => i.kind === "normal").length;
  const totalPositive = libraryItems.filter((i) => i.kind === "positive").length;

  return (
    <LayoutShell pageTitle="Dashboard">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
            Diagnostic Reporting Workstation
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#11222D] sm:text-3xl">
            Select Imaging Modality
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#485B68]">
            Choose a modality to access approved normal templates, predefined positive presets, or
            draft a custom structured report with background AI assistance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/library/upload")}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0E6F73] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0A585C]"
          >
            <Plus className="h-4 w-4" />
            Add / Upload Preset
          </button>
          <button
            type="button"
            onClick={() => navigate("/library/manage")}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCE4EA] bg-white px-4 text-sm font-semibold text-[#11222D] transition-colors hover:bg-[#F5F7F9]"
          >
            <FolderCog className="h-4 w-4 text-[#0E6F73]" />
            Manage Library
          </button>
        </div>
      </div>

      {/* 3-Step Reporting Orientation Strip */}
      <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-[#DCE4EA] bg-white p-4 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EAF4F4] font-mono text-xs font-bold text-[#0E6F73]">
            1
          </span>
          <div className="text-xs">
            <p className="font-semibold text-[#11222D]">Select Modality</p>
            <p className="text-[#70828F]">Context remembered across workflow</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EAF4F4] font-mono text-xs font-bold text-[#0E6F73]">
            2
          </span>
          <div className="text-xs">
            <p className="font-semibold text-[#11222D]">Choose Method or AI Draft</p>
            <p className="text-[#70828F]">Normal, Positive Preset, or Custom</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EAF4F4] font-mono text-xs font-bold text-[#0E6F73]">
            3
          </span>
          <div className="text-xs">
            <p className="font-semibold text-[#11222D]">Verify & Export</p>
            <p className="text-[#70828F]">Clinician sign-off to Word (.docx) & PDF</p>
          </div>
        </div>
      </div>

      {/* Four Selectable Modality Cards (PRD Section 3) */}
      <section aria-label="Imaging modalities" className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {MODALITIES.map((mod) => {
            const normCount = libraryItems.filter(
              (i) => i.modality === mod.id && i.kind === "normal"
            ).length;
            const posCount = libraryItems.filter(
              (i) => i.modality === mod.id && i.kind === "positive"
            ).length;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleSelectModality(mod.id, mod.slug)}
                className="group relative flex min-h-[192px] flex-col justify-between rounded-2xl border border-[#DCE4EA] bg-white p-6 text-left transition-all duration-200 hover:border-[#0E6F73] hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#EAF4F4] text-[#0E6F73] transition-colors group-hover:bg-[#0E6F73] group-hover:text-white">
                      <ModalityIcon modality={mod.id} className="h-6 w-6" />
                    </span>
                    <span className="rounded-md border border-[#DCE4EA] bg-[#F8FAFB] px-2.5 py-1 font-mono text-xs font-semibold text-[#485B68]">
                      {mod.code}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold tracking-tight text-[#11222D]">
                    {mod.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#485B68]">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EDF1F4] pt-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#70828F]">
                    <span className="rounded bg-[#F5F7F9] px-2 py-0.5 font-medium text-[#11222D]">
                      {normCount} Normal
                    </span>
                    <span className="rounded bg-[#F5F7F9] px-2 py-0.5 font-medium text-[#11222D]">
                      {posCount} Positive
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6F73] transition-transform group-hover:translate-x-0.5">
                    Open Workspace
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Library Summary & Clinical Governance Footer */}
      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#DCE4EA] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#11222D]">
                Modality Template Library
              </h3>
              <p className="mt-0.5 text-xs text-[#70828F]">
                Upload approved Word (.docx) templates or manage clinic presets without overwriting originals.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] px-3 py-1.5 font-semibold text-[#11222D]">
                {totalNormal} Normal
              </span>
              <span className="rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] px-3 py-1.5 font-semibold text-[#11222D]">
                {totalPositive} Positive
              </span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EAF4F4] px-2.5 py-1 font-medium text-[#0E6F73]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {user ? `Encrypted backend library active (${user.role})` : "De-identified local library mode"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5F7F9] px-2.5 py-1 font-medium text-[#485B68]">
              {systemStatus?.ai_configured
                ? `AI Engine: ${systemStatus.ai_model}`
                : "AI Engine: Manual fallback unless API key configured on server"}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#DCE4EA] bg-[#EAF4F4]/60 p-5 text-xs leading-relaxed text-[#365357] lg:col-span-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0E6F73]" />
          <div>
            <p className="font-semibold text-[#11222D]">Clinical Governance & Safety</p>
            <p className="mt-1">
              Built-in sample templates are de-identified placeholders for workflow evaluation. AI
              outputs are drafts only and never interpret images. Every final report requires
              clinician verification before Word or PDF export.
            </p>
          </div>
        </div>
      </section>
    </LayoutShell>
  );
};
