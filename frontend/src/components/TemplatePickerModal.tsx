import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, FileText, Plus, Search, Sparkles, X } from "lucide-react";
import { MODALITY_BY_ID } from "../data/modalities";
import { LibraryItem, ModalityId, TemplateKind } from "../types";

interface TemplatePickerModalProps {
  open: boolean;
  modality: ModalityId;
  kind: TemplateKind;
  purpose: "normal" | "positive" | "ai_base";
  items: LibraryItem[];
  onSelect: (item: LibraryItem) => void;
  onUploadNew?: () => void;
  onClose: () => void;
}

export const TemplatePickerModal: React.FC<TemplatePickerModalProps> = ({
  open,
  modality,
  kind,
  purpose,
  items,
  onSelect,
  onUploadNew,
  onClose,
}) => {
  const [query, setQuery] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, open]);

  // Strict modality & category isolation per PRD Sections 5, 6, 8
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        item.modality === modality &&
        item.kind === kind &&
        (!q ||
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q))
    );
  }, [items, kind, modality, query]);

  useEffect(() => {
    if (open && filtered.length > 0 && !filtered.some((f) => f.id === previewId)) {
      setPreviewId(filtered[0].id);
    } else if (filtered.length === 0) {
      setPreviewId(null);
    }
  }, [filtered, open, previewId]);

  if (!open) return null;

  const modMeta = MODALITY_BY_ID[modality];
  const heading =
    purpose === "ai_base"
      ? "Step 1: Select Normal Template"
      : kind === "positive"
        ? "Positive Presets"
        : "Normal Templates";
  const subtitle =
    purpose === "ai_base"
      ? `Choose a starting ${modMeta.name} normal template before entering positive findings`
      : `Approved and sample ${modMeta.name} ${kind === "positive" ? "positive presets" : "normal templates"} only`;

  const activePreview = filtered.find((f) => f.id === previewId) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11222D]/45 p-3 sm:p-5 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE4EA] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#DCE4EA] px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#EAF4F4] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0E6F73]">
                {modMeta.code}
              </span>
              <span className="text-xs font-medium text-[#70828F]">{modMeta.name}</span>
            </div>
            <h2 id="picker-modal-title" className="mt-1 text-lg font-semibold text-[#11222D]">
              {heading}
            </h2>
            <p className="text-xs text-[#70828F]">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] text-[#485B68] hover:bg-[#EAF4F4] hover:text-[#0E6F73]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="border-b border-[#DCE4EA] bg-[#F8FAFB] px-5 py-3 sm:px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70828F]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${modMeta.name} ${kind === "positive" ? "positive presets" : "normal templates"}…`}
              aria-label="Search modality reports"
              className="w-full rounded-lg border border-[#C2CFD8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#11222D] placeholder:text-[#70828F]"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#70828F]">
            <span>
              Showing <strong className="text-[#11222D]">{filtered.length}</strong>{" "}
              {modMeta.name} {kind === "positive" ? "preset(s)" : "template(s)"}
            </span>
            <span>Other modalities are hidden</span>
          </div>
        </div>

        {/* Body: List + Live Preview on desktop */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
          <div className="min-h-0 overflow-y-auto border-b border-[#DCE4EA] md:col-span-6 md:border-b-0 md:border-r">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <FileText className="h-9 w-9 text-[#C2CFD8]" />
                <p className="mt-3 text-sm font-medium text-[#11222D]">
                  No matching {modMeta.name} {kind === "positive" ? "presets" : "templates"}
                </p>
                <p className="mt-1 text-xs text-[#70828F]">
                  Clear the search filter or upload a Word (.docx) file for {modMeta.name}.
                </p>
                {onUploadNew && (
                  <button
                    type="button"
                    onClick={onUploadNew}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0E6F73] bg-[#EAF4F4] px-3.5 text-xs font-semibold text-[#0E6F73] hover:bg-[#dceeed]"
                  >
                    <Plus className="h-4 w-4" />
                    Add {modMeta.name} {kind === "positive" ? "Preset" : "Template"}
                  </button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-[#EDF1F4]">
                {filtered.map((item) => {
                  const isActive = item.id === previewId;
                  return (
                    <li key={item.id}>
                      <div
                        className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                          isActive ? "bg-[#EAF4F4]/65" : "hover:bg-[#F8FAFB]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewId(item.id)}
                          onDoubleClick={() => onSelect(item)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[#11222D]">
                              {item.title}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#70828F]">
                            <span
                              className={`rounded px-1.5 py-0.5 font-medium ${
                                item.is_system_sample
                                  ? "bg-[#FFF9EB] text-[#9A6312]"
                                  : "bg-[#ECFDF5] text-[#0F766E]"
                              }`}
                            >
                              {item.is_system_sample ? "Sample" : "Saved"}
                            </span>
                            <span className="font-mono">v{item.version}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg bg-[#0E6F73] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0A585C]"
                        >
                          Select
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Live snippet preview pane */}
          <div className="hidden min-h-0 flex-col bg-[#F8FAFB] p-5 md:col-span-6 md:flex">
            {activePreview ? (
              <>
                <div className="flex items-center justify-between gap-2 border-b border-[#DCE4EA] pb-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0E6F73]">
                      Template Preview
                    </p>
                    <h3 className="truncate text-sm font-semibold text-[#11222D]">
                      {activePreview.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect(activePreview)}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0E6F73] px-3.5 text-xs font-semibold text-white hover:bg-[#0A585C]"
                  >
                    {purpose === "ai_base" && <Sparkles className="h-3.5 w-3.5" />}
                    Use This {kind === "positive" ? "Preset" : "Template"}
                  </button>
                </div>
                <pre className="mt-3 min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE4EA] bg-white p-4 font-sans text-xs leading-relaxed text-[#485B68]">
                  {activePreview.content}
                </pre>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-xs text-[#70828F]">
                Select an item from the left list to preview its structure.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4EA] bg-white px-5 py-3 sm:px-6">
          <p className="text-[11px] text-[#70828F]">
            Double-click any row or press <span className="font-semibold">Select</span> to open in editor.
          </p>
          {onUploadNew && (
            <button
              type="button"
              onClick={onUploadNew}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-semibold text-[#11222D] hover:bg-[#F5F7F9]"
            >
              <Plus className="h-3.5 w-3.5 text-[#0E6F73]" />
              Add / Upload {kind === "positive" ? "Preset" : "Template"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
