import React, { useState } from "react";
import { Check, FileUp, Info, Upload } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LayoutShell } from "../components/LayoutShell";
import { useStudio } from "../context/StudioContext";
import { MODALITIES, modalityFromSlug, slugFromModality } from "../data/modalities";
import { ApiError, api } from "../services/api";
import { ModalityId, TemplateKind } from "../types";
import { extractDocxClientSide } from "../utils/offlineDocs";

export const UploadLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { selectedModality, createLibraryItem, user, backendReachable, toast } = useStudio();

  const paramMod = modalityFromSlug(searchParams.get("modality"));
  const paramKind = searchParams.get("kind") === "normal" ? "normal" : "positive";

  const [modality, setModality] = useState<ModalityId>(paramMod ?? selectedModality ?? "xray");
  const [kind, setKind] = useState<TemplateKind>(paramKind);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [originalFileRef, setOriginalFileRef] = useState<string | undefined>(undefined);
  const [importStatus, setImportStatus] = useState<string>("");
  const [importError, setImportError] = useState<string>("");
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);

  const handleFileImport = async (file: File | undefined) => {
    if (!file) return;
    setImportError("");
    setImportStatus("Validating and reading .docx document…");

    try {
      if (user && backendReachable) {
        const res = await api.importDocx(file);
        setContent(res.extracted_content);
        if (!title.trim()) setTitle(res.suggested_title);
        setOriginalFileRef(res.filename);
        setImportStatus(
          `Imported ${res.paragraph_count} paragraphs from ${res.filename}.${
            res.warnings.length ? " " + res.warnings.join(" ") : ""
          }`
        );
      } else {
        const res = await extractDocxClientSide(file);
        setContent(res.content);
        if (!title.trim()) setTitle(res.suggestedTitle);
        setOriginalFileRef(file.name);
        setImportStatus(`Imported ${res.paragraphCount} paragraphs from ${file.name} (offline parser).`);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail
          : err instanceof Error
            ? err.message
            : "Failed to parse Word document.";
      setImportStatus("");
      setImportError(msg);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast("Please enter both a report title and report content.", "warn");
      return;
    }
    setSaving(true);
    try {
      await createLibraryItem({
        kind,
        modality,
        title: title.trim(),
        content: content.trim(),
        original_file_ref: originalFileRef,
      });
      toast(
        `${kind === "normal" ? "Normal template" : "Positive preset"} saved to ${modality.toUpperCase()} library.`,
        "success"
      );
      navigate(`/${slugFromModality(modality)}/${kind === "normal" ? "normal" : "presets"}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save item.";
      toast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutShell pageTitle="Add / Upload Presets">
      <div className="border-b border-[#DCE4EA] pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
          Library Management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D]">
          Add / Upload Templates & Positive Presets
        </h1>
        <p className="mt-1 text-sm text-[#485B68]">
          Import a Word (.docx) report or paste verified text, review formatting, and categorize by
          modality.
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Metadata & Word Upload */}
        <div className="space-y-5 rounded-2xl border border-[#DCE4EA] bg-white p-6 lg:col-span-5">
          <div>
            <label htmlFor="upload-modality" className="block text-xs font-semibold text-[#11222D]">
              Select Modality
            </label>
            <select
              id="upload-modality"
              value={modality}
              onChange={(e) => setModality(e.target.value as ModalityId)}
              className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2.5 text-sm text-[#11222D]"
            >
              {MODALITIES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#11222D]">Select Category</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setKind("normal")}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  kind === "normal"
                    ? "border-[#0E6F73] bg-[#EAF4F4] text-[#0E6F73]"
                    : "border-[#DCE4EA] bg-white text-[#485B68] hover:bg-[#F8FAFB]"
                }`}
              >
                Normal Template
              </button>
              <button
                type="button"
                onClick={() => setKind("positive")}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  kind === "positive"
                    ? "border-[#0E6F73] bg-[#EAF4F4] text-[#0E6F73]"
                    : "border-[#DCE4EA] bg-white text-[#485B68] hover:bg-[#F8FAFB]"
                }`}
              >
                Positive Preset
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="upload-title" className="block text-xs font-semibold text-[#11222D]">
              Report Title
            </label>
            <input
              id="upload-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CT Chest — Right Lower Lobe Consolidation"
              className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2.5 text-sm text-[#11222D]"
            />
          </div>

          <div>
            <label htmlFor="docx-file" className="block text-xs font-semibold text-[#11222D]">
              Upload Word Document (.docx)
            </label>
            <label
              htmlFor="docx-file"
              className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#8DB8BA] bg-[#F8FBFB] px-4 py-6 text-center transition-colors hover:border-[#0E6F73] hover:bg-[#EAF4F4]/50"
            >
              <FileUp className="h-7 w-7 text-[#0E6F73]" />
              <span className="mt-2 text-xs font-semibold text-[#11222D]">
                Click to select a .docx file
              </span>
              <span className="mt-1 text-[11px] text-[#70828F]">
                Validates Word archive structure · Max 15 MB
              </span>
              <input
                id="docx-file"
                type="file"
                accept=".docx"
                onChange={(e) => void handleFileImport(e.target.files?.[0])}
                className="sr-only"
              />
            </label>

            {importStatus && (
              <p role="status" className="mt-2 text-xs font-medium text-[#0F766E]">
                {importStatus}
              </p>
            )}
            {importError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B42318]">
                {importError}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE4EA] bg-[#EAF4F4]/50 p-3.5 text-xs text-[#365357]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0E6F73]" />
            <span>
              Upload only de-identified template text. Original built-in templates remain preserved
              separately.
            </span>
          </div>
        </div>

        {/* Content Editor & Preview */}
        <div className="flex flex-col rounded-2xl border border-[#DCE4EA] bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F4] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#11222D]">Report Content & Preview</h2>
              <p className="text-xs text-[#70828F]">
                Review and edit extracted text before saving to the library.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewMode("edit")}
                className={`rounded-md px-3 py-1.5 font-medium ${
                  previewMode === "edit"
                    ? "bg-white text-[#11222D] shadow-xs"
                    : "text-[#70828F] hover:text-[#11222D]"
                }`}
              >
                Edit Text
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("preview")}
                className={`rounded-md px-3 py-1.5 font-medium ${
                  previewMode === "preview"
                    ? "bg-white text-[#11222D] shadow-xs"
                    : "text-[#70828F] hover:text-[#11222D]"
                }`}
              >
                Document Preview
              </button>
            </div>
          </div>

          {previewMode === "edit" ? (
            <textarea
              aria-label="Report content"
              required
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`EXAMINATION: ...\n\nTECHNIQUE:\n...\n\nFINDINGS:\n...\n\nIMPRESSION:\n...`}
              className="mt-4 min-h-[380px] w-full flex-1 resize-y rounded-xl border border-[#DCE4EA] bg-[#FCFDFE] p-4 text-sm leading-relaxed text-[#11222D]"
            />
          ) : (
            <div className="mt-4 min-h-[380px] flex-1 overflow-y-auto rounded-xl border border-[#DCE4EA] bg-[#FCFDFE] p-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0E6F73]">
                {MODALITIES.find((m) => m.id === modality)?.name}
              </p>
              <h3 className="mt-1 text-lg font-bold text-[#11222D]">
                {title.trim() || "Untitled Report"}
              </h3>
              <hr className="my-3 border-[#DCE4EA]" />
              <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-[#1E2C35]">
                {content || "No content entered yet."}
              </pre>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF1F4] pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="min-h-[42px] rounded-lg border border-[#DCE4EA] bg-white px-5 text-sm font-semibold text-[#11222D] hover:bg-[#F5F7F9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0E6F73] px-5 text-sm font-semibold text-white hover:bg-[#0A585C] disabled:opacity-50"
            >
              {saving ? <Upload className="h-4 w-4 animate-pulse" /> : <Check className="h-4 w-4" />}
              {saving ? "Saving…" : "Save Report"}
            </button>
          </div>
        </div>
      </form>
    </LayoutShell>
  );
};
