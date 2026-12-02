import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { OFFLINE_SAMPLE_LIBRARY } from "../data/modalities";
import { api } from "../services/api";
import {
  LibraryItem,
  ModalityId,
  ReportDraftState,
  SystemStatus,
  TemplateKind,
  UserSession,
  WorkflowOrigin,
} from "../types";
import {
  clearSessionDraft,
  getSavedModality,
  getSessionToken,
  loadLocalCustomLibrary,
  loadSessionDraft,
  saveLocalCustomLibrary,
  saveSessionDraft,
  setSavedModality,
  setSessionToken,
} from "../utils/storage";
import { plainTextToRichHtml } from "../utils/richText";

interface ToastMessage {
  id: number;
  text: string;
  tone: "info" | "success" | "warn" | "error";
}

const EMPTY_DRAFT: ReportDraftState = {
  modality: null,
  workflowOrigin: "normal",
  selectedTemplate: null,
  editedNormalTemplate: "",
  positiveFindings: "",
  reportTitle: "",
  reportContent: "",
  reportHtml: "",
  aiGeneratedContent: "",
  reviewWarnings: [],
  isReviewed: false,
  savedReportId: null,
  hasUnsavedChanges: false,
};

interface StudioContextValue {
  selectedModality: ModalityId | null;
  setSelectedModality: (mod: ModalityId | null) => void;

  user: UserSession | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;

  systemStatus: SystemStatus | null;
  backendReachable: boolean;
  refreshSystemStatus: () => Promise<void>;

  libraryItems: LibraryItem[];
  libraryLoading: boolean;
  refreshLibrary: () => Promise<void>;
  createLibraryItem: (payload: {
    kind: TemplateKind;
    modality: ModalityId;
    title: string;
    content: string;
    original_file_ref?: string;
  }) => Promise<LibraryItem>;
  updateLibraryItem: (
    item: LibraryItem,
    updates: { title: string; modality: ModalityId; content: string }
  ) => Promise<LibraryItem>;
  renameLibraryItem: (item: LibraryItem, title: string) => Promise<LibraryItem>;
  deleteLibraryItem: (item: LibraryItem) => Promise<void>;

  draft: ReportDraftState;
  startWorkflowWithTemplate: (item: LibraryItem, origin: WorkflowOrigin) => void;
  updateDraft: (patch: Partial<ReportDraftState>) => void;
  resetDraft: () => void;

  toast: (text: string, tone?: ToastMessage["tone"]) => void;
  currentToast: ToastMessage | null;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedModality, setSelectedModalityState] = useState<ModalityId | null>(() =>
    getSavedModality()
  );
  const [user, setUser] = useState<UserSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [backendReachable, setBackendReachable] = useState(false);

  const [serverItems, setServerItems] = useState<LibraryItem[] | null>(null);
  const [localItems, setLocalItems] = useState<LibraryItem[]>(() => loadLocalCustomLibrary());
  const [libraryLoading, setLibraryLoading] = useState(false);

  const [draft, setDraft] = useState<ReportDraftState>(() => loadSessionDraft() ?? EMPTY_DRAFT);
  const [currentToast, setCurrentToast] = useState<ToastMessage | null>(null);

  const toast = useCallback((text: string, tone: ToastMessage["tone"] = "info") => {
    const id = Date.now();
    setCurrentToast({ id, text, tone });
    window.setTimeout(() => {
      setCurrentToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  }, []);

  const setSelectedModality = useCallback((mod: ModalityId | null) => {
    setSelectedModalityState(mod);
    setSavedModality(mod);
  }, []);

  const refreshSystemStatus = useCallback(async () => {
    try {
      const status = await api.getStatus();
      setSystemStatus(status);
      setBackendReachable(true);
    } catch {
      setBackendReachable(false);
    }
  }, []);

  const refreshLibrary = useCallback(async () => {
    if (!getSessionToken()) {
      setServerItems(null);
      return;
    }
    setLibraryLoading(true);
    try {
      const items = await api.listLibrary();
      setServerItems(items);
    } catch {
      setServerItems(null);
    } finally {
      setLibraryLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSystemStatus();
    const token = getSessionToken();
    if (token) {
      api
        .getMe()
        .then((me) => {
          setUser(me);
          return refreshLibrary();
        })
        .catch(() => {
          setSessionToken(null);
          setUser(null);
          setServerItems(null);
        });
    }
  }, [refreshLibrary, refreshSystemStatus]);

  useEffect(() => {
    saveSessionDraft(draft);
  }, [draft]);

  const libraryItems = useMemo(() => {
    if (serverItems && user) {
      return serverItems;
    }
    // Offline/unauthenticated mode merges custom local items + de-identified sample placeholders
    const merged = [...localItems, ...OFFLINE_SAMPLE_LIBRARY];
    const seen = new Set<string>();
    return merged.filter((item) => {
      const key = `${item.kind}:${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [localItems, serverItems, user]);

  const login = useCallback(
    async (username: string, password: string) => {
      const res = await api.login(username, password);
      setSessionToken(res.access_token);
      setUser(res.user);
      setAuthModalOpen(false);
      await refreshLibrary();
      await refreshSystemStatus();
      toast(`Signed in as ${res.user.full_name}`, "success");
    },
    [refreshLibrary, refreshSystemStatus, toast]
  );

  const logout = useCallback(() => {
    setSessionToken(null);
    setUser(null);
    setServerItems(null);
    toast("Signed out. Workstation switched to local offline mode.", "info");
  }, [toast]);

  const createLibraryItem = useCallback(
    async (payload: {
      kind: TemplateKind;
      modality: ModalityId;
      title: string;
      content: string;
      original_file_ref?: string;
    }): Promise<LibraryItem> => {
      if (user && backendReachable) {
        const created = await api.createLibraryItem(payload);
        await refreshLibrary();
        await refreshSystemStatus();
        return created;
      }

      const now = new Date().toISOString();
      const localItem: LibraryItem = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: payload.kind,
        modality: payload.modality,
        title: payload.title.trim(),
        content: payload.content,
        original_file_ref: payload.original_file_ref ?? null,
        version: 1,
        is_system_sample: false,
        created_at: now,
        updated_at: now,
        local_only: true,
      };
      const next = [localItem, ...localItems];
      if (!saveLocalCustomLibrary(next)) {
        throw new Error("Local browser storage is full or unavailable.");
      }
      setLocalItems(next);
      return localItem;
    },
    [backendReachable, localItems, refreshLibrary, refreshSystemStatus, user]
  );

  const updateLibraryItem = useCallback(
    async (
      item: LibraryItem,
      updates: { title: string; modality: ModalityId; content: string }
    ): Promise<LibraryItem> => {
      if (user && backendReachable && !item.local_only) {
        const updated = await api.updateLibraryItem(item.kind, item.id, {
          ...updates,
          expected_version: item.version,
        });
        await refreshLibrary();
        return updated;
      }

      const now = new Date().toISOString();
      if (item.is_system_sample) {
        // Preserve original sample library template by saving an owner copy locally
        const copy: LibraryItem = {
          ...item,
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: updates.title.trim(),
          modality: updates.modality,
          content: updates.content,
          version: 1,
          is_system_sample: false,
          created_at: now,
          updated_at: now,
          local_only: true,
        };
        const next = [copy, ...localItems];
        saveLocalCustomLibrary(next);
        setLocalItems(next);
        return copy;
      }

      const next = localItems.map((x) =>
        x.id === item.id && x.kind === item.kind
          ? {
              ...x,
              title: updates.title.trim(),
              modality: updates.modality,
              content: updates.content,
              version: x.version + 1,
              updated_at: now,
            }
          : x
      );
      saveLocalCustomLibrary(next);
      setLocalItems(next);
      return next.find((x) => x.id === item.id && x.kind === item.kind) ?? item;
    },
    [backendReachable, localItems, refreshLibrary, user]
  );

  const renameLibraryItem = useCallback(
    async (item: LibraryItem, title: string): Promise<LibraryItem> => {
      if (user && backendReachable && !item.local_only) {
        const updated = await api.renameLibraryItem(item.kind, item.id, title, item.version);
        await refreshLibrary();
        return updated;
      }
      return updateLibraryItem(item, {
        title,
        modality: item.modality,
        content: item.content,
      });
    },
    [backendReachable, refreshLibrary, updateLibraryItem, user]
  );

  const deleteLibraryItem = useCallback(
    async (item: LibraryItem): Promise<void> => {
      if (user && backendReachable && !item.local_only) {
        await api.deleteLibraryItem(item.kind, item.id);
        await refreshLibrary();
        await refreshSystemStatus();
        return;
      }
      if (item.is_system_sample) {
        throw new Error("Built-in sample templates cannot be deleted in offline mode.");
      }
      const next = localItems.filter((x) => !(x.id === item.id && x.kind === item.kind));
      saveLocalCustomLibrary(next);
      setLocalItems(next);
    },
    [backendReachable, localItems, refreshLibrary, refreshSystemStatus, user]
  );

  const startWorkflowWithTemplate = useCallback(
    (item: LibraryItem, origin: WorkflowOrigin) => {
      setSelectedModality(item.modality);
      setDraft({
        modality: item.modality,
        workflowOrigin: origin,
        selectedTemplate: item,
        editedNormalTemplate: item.content,
        positiveFindings: "",
        reportTitle: item.title,
        reportContent: item.content,
        reportHtml: plainTextToRichHtml(item.content),
        aiGeneratedContent: "",
        reviewWarnings: [],
        isReviewed: false,
        savedReportId: null,
        hasUnsavedChanges: false,
      });
    },
    [setSelectedModality]
  );

  const updateDraft = useCallback((patch: Partial<ReportDraftState>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    clearSessionDraft();
  }, []);

  return (
    <StudioContext.Provider
      value={{
        selectedModality,
        setSelectedModality,
        user,
        authModalOpen,
        setAuthModalOpen,
        login,
        logout,
        systemStatus,
        backendReachable,
        refreshSystemStatus,
        libraryItems,
        libraryLoading,
        refreshLibrary,
        createLibraryItem,
        updateLibraryItem,
        renameLibraryItem,
        deleteLibraryItem,
        draft,
        startWorkflowWithTemplate,
        updateDraft,
        resetDraft,
        toast,
        currentToast,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside StudioProvider");
  return ctx;
}
