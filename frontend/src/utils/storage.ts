import { LibraryItem, ModalityId, ReportDraftState } from "../types";

// Non-PHI library cache key (stores only approved/user-created templates and presets, never patient report drafts)
const LOCAL_LIBRARY_KEY = "rrs.library.items.v2";
const SESSION_TOKEN_KEY = "rrs.session.token";
const SESSION_MODALITY_KEY = "rrs.session.modality";
const SESSION_SIDEBAR_KEY = "rrs.ui.sidebar.collapsed";
const SESSION_DRAFT_KEY = "rrs.session.draft.v1";

export function loadLocalCustomLibrary(): LibraryItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCustomLibrary(items: LibraryItem[]): boolean {
  try {
    localStorage.setItem(LOCAL_LIBRARY_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function getSessionToken(): string | null {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // ignore
  }
}

export function getSavedModality(): ModalityId | null {
  try {
    const val = sessionStorage.getItem(SESSION_MODALITY_KEY);
    if (val === "xray" || val === "usg" || val === "ct" || val === "mri") return val;
    return null;
  } catch {
    return null;
  }
}

export function setSavedModality(mod: ModalityId | null): void {
  try {
    if (mod) sessionStorage.setItem(SESSION_MODALITY_KEY, mod);
    else sessionStorage.removeItem(SESSION_MODALITY_KEY);
  } catch {
    // ignore
  }
}

export function getSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SESSION_SIDEBAR_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSidebarCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(SESSION_SIDEBAR_KEY, collapsed ? "1" : "0");
  } catch {
    // ignore
  }
}

/**
 * Draft clinical work is stored ONLY in ephemeral sessionStorage (never persisted to unencrypted localStorage),
 * complying with PRD Section 14 ("Avoid storing identifiable patient information in unencrypted browser localStorage").
 */
export function loadSessionDraft(): ReportDraftState | null {
  try {
    const raw = sessionStorage.getItem(SESSION_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ReportDraftState;
  } catch {
    return null;
  }
}

export function saveSessionDraft(draft: ReportDraftState): void {
  try {
    sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function clearSessionDraft(): void {
  try {
    sessionStorage.removeItem(SESSION_DRAFT_KEY);
  } catch {
    // ignore
  }
}
