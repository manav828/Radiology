import React, { useMemo, useState } from "react";
import { FileText, Layers, Plus, Search, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { useStudio } from "../context/StudioContext";
import { MODALITIES, MODALITY_BY_ID, slugFromModality } from "../data/modalities";
import { ModalityId, TemplateKind } from "../types";

interface LibraryBrowsePageProps {
  kind: TemplateKind;
}

export const LibraryBrowsePage: React.FC<LibraryBrowsePageProps> = ({ kind }) => {
  const navigate = useNavigate();
  const { libraryItems, startWorkflowWithTemplate } = useStudio();

  const [modalityFilter, setModalityFilter] = useState<"all" | ModalityId>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allOfKind = useMemo(
    () => libraryItems.filter((item) => item.kind === kind),
    [kind, libraryItems]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allOfKind.filter((item) => {
      if (modalityFilter !== "all" && item.modality !== modalityFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.content.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allOfKind, modalityFilter, query]);

  const activeItem =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  const isNormal = kind === "normal";
  const pageTitle = isNormal ? "Normal Templates" : "Positive Presets";

  const openInEditor = (item: (typeof filtered)[number]) => {
    startWorkflowWithTemplate(item, isNormal ? "normal" : "positive");
    navigate(`/${slugFromModality(item.modality)}/report`);
  };

  const openInAiCreator = (item: (typeof filtered)[number]) => {
    startWorkflowWithTemplate(item, "ai");
    navigate(`/${slugFromModality(item.modality)}/create`);
  };

  return (
    <LayoutShell pageTitle={pageTitle}>
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
            Common Template Directory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D]">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#485B68]">
            {isNormal
              ? "Browse all normal report templates across every modality, filter by study type, preview, and open in the Word editor."
              : "Browse all saved positive pathology presets across every modality, filter by study type, and open in the Word editor."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/library/upload?kind=${kind}`)}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#0E6F73] px-4 text-sm font-semibold text-white hover:bg-[#0A585C]"
        >
          <Plus className="h-4 w-4" />
          Add {isNormal ? "Normal Template" : "Positive Preset"}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 space-y-3 rounded-xl border border-[#DCE4EA] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalityFilter("all")}
            className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
              modalityFilter === "all"
                ? "border-[#0E6F73] bg-[#EAF4F4] text-[#0E6F73]"
                : "border-[#DCE4EA] bg-white text-[#485B68] hover:bg-[#F5F7F9]"
            }`}
          >
            All Modalities ({allOfKind.length})
          </button>
          {MODALITIES.map((m) => {
            const count = allOfKind.filter((x) => x.modality === m.id).length;
            const active = modalityFilter === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setModalityFilter(m.id)}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#0E6F73] bg-[#EAF4F4] text-[#0E6F73]"
                    : "border-[#DCE4EA] bg-white text-[#485B68] hover:bg-[#F5F7F9]"
                }`}
              >
                {m.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70828F]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${pageTitle.toLowerCase()} by title or clinical text…`}
            aria-label={`Search ${pageTitle}`}
            className="w-full rounded-lg border border-[#C2CFD8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#11222D]"
          />
        </div>
      </div>

      {/* Split-Pane Browser */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left List */}
        <div className="overflow-hidden rounded-2xl border border-[#DCE4EA] bg-white lg:col-span-6">
          <div className="border-b border-[#EDF1F4] bg-[#F8FAFB] px-4 py-2.5 text-xs font-semibold text-[#485B68]">
            Showing {filtered.length} {isNormal ? "template(s)" : "preset(s)"}
          </div>

          {filtered.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-[#70828F]">
              No matching {pageTitle.toLowerCase()} found.
            </div>
          ) : (
            <ul className="max-h-[560px] divide-y divide-[#EDF1F4] overflow-y-auto">
              {filtered.map((item) => {
                const modMeta = MODALITY_BY_ID[item.modality];
                const isSelected = activeItem?.id === item.id;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                      isSelected ? "bg-[#EAF4F4]/70" : "hover:bg-[#F8FAFB]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={() => openInEditor(item)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EAF4F4] text-[#0E6F73]">
                        {isNormal ? (
                          <FileText className="h-4 w-4" />
                        ) : (
                          <Layers className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#11222D]">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#70828F]">
                          <span className="rounded bg-[#F5F7F9] px-1.5 py-0.5 font-mono font-semibold text-[#11222D]">
                            {modMeta.name}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-medium ${
                              item.is_system_sample
                                ? "bg-[#FFF9EB] text-[#9A6312]"
                                : "bg-[#ECFDF5] text-[#0F766E]"
                            }`}
                          >
                            {item.is_system_sample ? "Sample" : "Saved"}
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => openInEditor(item)}
                      className="min-h-[36px] shrink-0 rounded-lg bg-[#0E6F73] px-3 text-xs font-semibold text-white hover:bg-[#0A585C]"
                    >
                      Open
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Preview */}
        <div className="flex flex-col rounded-2xl border border-[#DCE4EA] bg-white p-5 lg:col-span-6">
          {activeItem ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDF1F4] pb-4">
                <div className="min-w-0">
                  <span className="rounded bg-[#EAF4F4] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0E6F73]">
                    {MODALITY_BY_ID[activeItem.modality].name}
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-[#11222D]">
                    {activeItem.title}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isNormal && (
                    <button
                      type="button"
                      onClick={() => openInAiCreator(activeItem)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0E6F73] bg-[#EAF4F4] px-3 text-xs font-semibold text-[#0E6F73] hover:bg-[#dceeed]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Add Positive Findings
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openInEditor(activeItem)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0E6F73] px-3.5 text-xs font-semibold text-white hover:bg-[#0A585C]"
                  >
                    Open in Word Editor
                  </button>
                </div>
              </div>

              <pre className="mt-4 max-h-[480px] flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#DCE4EA] bg-[#FCFDFE] p-4 font-serif text-sm leading-relaxed text-[#1E2C35]">
                {activeItem.content}
              </pre>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center py-20 text-sm text-[#70828F]">
              Select a template from the list to preview its content.
            </div>
          )}
        </div>
      </div>
    </LayoutShell>
  );
};
