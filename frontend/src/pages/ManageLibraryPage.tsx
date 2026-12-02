import React, { useMemo, useState } from "react";
import {
  Copy,
  Edit3,
  FileText,
  History,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ConfirmModal } from "../components/ConfirmModal";
import { LayoutShell } from "../components/LayoutShell";
import { useStudio } from "../context/StudioContext";
import { MODALITIES, MODALITY_BY_ID, slugFromModality } from "../data/modalities";
import { ApiError, api } from "../services/api";
import { LibraryItem, ModalityId, RevisionRecord } from "../types";

export const ManageLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    libraryItems,
    selectedModality,
    updateLibraryItem,
    createLibraryItem,
    deleteLibraryItem,
    startWorkflowWithTemplate,
    user,
    backendReachable,
    toast,
  } = useStudio();

  const [modFilter, setModFilter] = useState<string>(selectedModality ?? "all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const [editing, setEditing] = useState<LibraryItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editModality, setEditModality] = useState<ModalityId>("xray");
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<LibraryItem | null>(null);
  const [revisionsFor, setRevisionsFor] = useState<{
    item: LibraryItem;
    revisions: RevisionRecord[];
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return libraryItems.filter((item) => {
      if (modFilter !== "all" && item.modality !== modFilter) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.content.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [kindFilter, libraryItems, modFilter, query]);

  const openEditModal = (item: LibraryItem) => {
    setEditing(item);
    setEditTitle(item.title);
    setEditModality(item.modality);
    setEditContent(item.content);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const mustDuplicateSample =
        editing.is_system_sample && (!user || user.role !== "owner_admin");

      if (mustDuplicateSample) {
        await createLibraryItem({
          kind: editing.kind,
          modality: editModality,
          title: editTitle.trim(),
          content: editContent,
        });
        toast("Saved as a new copy; original built-in template preserved.", "success");
      } else {
        await updateLibraryItem(editing, {
          title: editTitle.trim(),
          modality: editModality,
          content: editContent,
        });
        toast("Library item updated.", "success");
      }
      setEditing(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : err instanceof Error ? err.message : "Update failed.";
      toast(msg, "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteLibraryItem(deleteTarget);
      toast(`Deleted "${deleteTarget.title}".`, "success");
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : err instanceof Error ? err.message : "Delete failed.";
      toast(msg, "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const openRevisions = async (item: LibraryItem) => {
    if (!user || !backendReachable || item.local_only) {
      toast("Revision history is available when signed in to the backend server.", "info");
      return;
    }
    try {
      const revs = await api.getRevisions(item.kind, item.id);
      setRevisionsFor({ item, revisions: revs });
    } catch {
      toast("Unable to load revision history.", "error");
    }
  };

  return (
    <LayoutShell pageTitle="Manage Templates">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4EA] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E6F73]">
            Template & Preset Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#11222D]">
            Manage Templates & Presets
          </h1>
          <p className="mt-1 text-sm text-[#485B68]">
            Search, rename, edit, duplicate, inspect versions, or remove saved templates and
            positive presets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/library/upload")}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-[#0E6F73] px-4 text-sm font-semibold text-white hover:bg-[#0A585C]"
        >
          <Plus className="h-4 w-4" />
          Add / Upload Report
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#DCE4EA] bg-white p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70828F]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by report title or text…"
            aria-label="Search saved reports"
            className="w-full rounded-lg border border-[#C2CFD8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#11222D]"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            aria-label="Filter by modality"
            value={modFilter}
            onChange={(e) => setModFilter(e.target.value)}
            className="rounded-lg border border-[#C2CFD8] bg-white px-3 py-2.5 text-sm text-[#11222D]"
          >
            <option value="all">All Modalities</option>
            {MODALITIES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="rounded-lg border border-[#C2CFD8] bg-white px-3 py-2.5 text-sm text-[#11222D]"
          >
            <option value="all">All Categories</option>
            <option value="normal">Normal Templates</option>
            <option value="positive">Positive Presets</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#DCE4EA] bg-white">
        {filtered.length === 0 ? (
          <div className="py-14 text-center text-sm text-[#70828F]">
            No templates or presets match your current filters.
          </div>
        ) : (
          <ul className="divide-y divide-[#EDF1F4]">
            {filtered.map((item) => {
              const modMeta = MODALITY_BY_ID[item.modality];
              const canDelete = !item.is_system_sample || user?.role === "owner_admin";
              return (
                <li
                  key={`${item.kind}:${item.id}`}
                  className="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F8FAFB] sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#EAF4F4] text-[#0E6F73]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#11222D]">{item.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#70828F]">
                        <span className="rounded bg-[#F5F7F9] px-1.5 py-0.5 font-mono font-semibold text-[#11222D]">
                          {modMeta.name}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-medium ${
                            item.kind === "positive"
                              ? "bg-[#FEF3F2] text-[#B42318]"
                              : "bg-[#EAF4F4] text-[#0E6F73]"
                          }`}
                        >
                          {item.kind === "positive" ? "Positive Preset" : "Normal Template"}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-medium ${
                            item.is_system_sample
                              ? "bg-[#FFF9EB] text-[#9A6312]"
                              : "bg-[#ECFDF5] text-[#0F766E]"
                          }`}
                        >
                          {item.is_system_sample ? "Sample Placeholder" : "Saved"}
                        </span>
                        <span className="font-mono">v{item.version}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        startWorkflowWithTemplate(item, item.kind === "positive" ? "positive" : "normal");
                        navigate(`/${slugFromModality(item.modality)}/report`);
                      }}
                      className="min-h-[36px] rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-semibold text-[#11222D] hover:border-[#0E6F73] hover:text-[#0E6F73]"
                    >
                      Open in Editor
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DCE4EA] bg-white px-3 text-xs font-semibold text-[#485B68] hover:bg-[#F5F7F9] hover:text-[#11222D]"
                    >
                      {item.is_system_sample && user?.role !== "owner_admin" ? (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Customize Copy
                        </>
                      ) : (
                        <>
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit / Rename
                        </>
                      )}
                    </button>

                    {user && backendReachable && !item.local_only && (
                      <button
                        type="button"
                        onClick={() => void openRevisions(item)}
                        aria-label={`View revision history for ${item.title}`}
                        title="Revision history"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DCE4EA] bg-white px-2.5 text-xs font-medium text-[#485B68] hover:bg-[#F5F7F9]"
                      >
                        <History className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#FECDCA] bg-white px-2.5 text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Edit / Rename Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#11222D]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEdit}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#DCE4EA] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#DCE4EA] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#11222D]">
                  {editing.is_system_sample && user?.role !== "owner_admin"
                    ? "Create Editable Copy (Preserves Built-In Template)"
                    : "Edit & Rename Library Item"}
                </h2>
                <p className="text-xs text-[#70828F]">Current version: v{editing.version}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close edit modal"
                className="grid h-8 w-8 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="edit-title" className="block text-xs font-semibold text-[#11222D]">
                    Report Title
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2 text-sm text-[#11222D]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-mod" className="block text-xs font-semibold text-[#11222D]">
                    Modality
                  </label>
                  <select
                    id="edit-mod"
                    value={editModality}
                    onChange={(e) => setEditModality(e.target.value as ModalityId)}
                    className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3 py-2 text-sm text-[#11222D]"
                  >
                    {MODALITIES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edit-content" className="block text-xs font-semibold text-[#11222D]">
                  Report Content
                </label>
                <textarea
                  id="edit-content"
                  rows={13}
                  required
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#C2CFD8] bg-[#FCFDFE] p-3.5 text-sm leading-relaxed text-[#11222D]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE4EA] bg-[#F8FAFB] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[40px] rounded-lg border border-[#DCE4EA] bg-white px-4 text-sm font-medium text-[#11222D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="min-h-[40px] rounded-lg bg-[#0E6F73] px-4 text-sm font-semibold text-white hover:bg-[#0A585C] disabled:opacity-50"
              >
                {savingEdit ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Revision History Modal */}
      {revisionsFor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#11222D]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#DCE4EA] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DCE4EA] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#11222D]">
                  Version History — {revisionsFor.item.title}
                </h2>
                <p className="text-xs text-[#70828F]">Preserved immutable revision snapshots</p>
              </div>
              <button
                type="button"
                onClick={() => setRevisionsFor(null)}
                aria-label="Close revisions"
                className="grid h-8 w-8 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="divide-y divide-[#EDF1F4] overflow-y-auto px-6 py-4">
              {revisionsFor.revisions.map((r) => (
                <div key={r.id} className="py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0E6F73]">v{r.version}</span>
                    <span className="text-[#70828F]">
                      {new Date(r.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#11222D]">{r.title}</p>
                  <pre className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] p-3 text-[11px] text-[#485B68]">
                    {r.content}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Library Report?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title ?? ""}"? Existing finalized reports are not altered, but this item will no longer appear in template pickers.`}
        confirmLabel="Delete Report"
        tone="danger"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </LayoutShell>
  );
};
