import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11222D]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DCE4EA] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#DCE4EA] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`grid h-9 w-9 place-items-center rounded-lg ${
                tone === "danger"
                  ? "bg-[#FEF3F2] text-[#B42318]"
                  : "bg-[#EAF4F4] text-[#0E6F73]"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2 id="confirm-modal-title" className="text-base font-semibold text-[#11222D]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="grid h-8 w-8 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9] hover:text-[#11222D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4">
          <p className="text-sm leading-relaxed text-[#485B68]">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE4EA] bg-[#F8FAFB] px-5 py-3.5 rounded-b-xl">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-lg border border-[#DCE4EA] bg-white px-4 text-sm font-medium text-[#11222D] hover:bg-[#F5F7F9]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold text-white transition-colors ${
              tone === "danger"
                ? "bg-[#B42318] hover:bg-[#912018]"
                : "bg-[#0E6F73] hover:bg-[#0A585C]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
