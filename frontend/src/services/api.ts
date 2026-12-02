import {
  GenerateReportResponse,
  LibraryItem,
  ModalityId,
  RevisionRecord,
  SyncBundle,
  SystemStatus,
  TemplateKind,
  UserSession,
} from "../types";
import { getSessionToken } from "../utils/storage";

export class ApiError extends Error {
  status: number;
  detail: string;
  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getSessionToken();
  const headers = new Headers(init.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(init.body instanceof FormData) && init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, { ...init, headers });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) detail = String(data.detail);
    } catch {
      // ignore non-json error
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(res.status, "Backend API server is not connected.");
  }
  return (await res.json()) as T;
}

export const api = {
  async getStatus(): Promise<SystemStatus> {
    return request<SystemStatus>("/api/status");
  },

  async getDevAccounts(): Promise<{
    enabled: boolean;
    accounts: Array<{ username: string; role: string; label: string }>;
  }> {
    return request("/api/auth/dev-accounts");
  },

  async login(
    username: string,
    password: string
  ): Promise<{ access_token: string; user: UserSession }> {
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  async getMe(): Promise<UserSession> {
    return request("/api/auth/me");
  },

  async listLibrary(params?: {
    kind?: TemplateKind;
    modality?: ModalityId;
    q?: string;
  }): Promise<LibraryItem[]> {
    const sp = new URLSearchParams();
    if (params?.kind) sp.set("kind", params.kind);
    if (params?.modality) sp.set("modality", params.modality);
    if (params?.q) sp.set("q", params.q);
    const qs = sp.toString();
    return request(`/api/library/items${qs ? `?${qs}` : ""}`);
  },

  async importDocx(file: File): Promise<{
    filename: string;
    suggested_title: string;
    extracted_content: string;
    paragraph_count: number;
    warnings: string[];
  }> {
    const form = new FormData();
    form.append("file", file);
    return request("/api/library/import-docx", { method: "POST", body: form });
  },

  async createLibraryItem(payload: {
    kind: TemplateKind;
    modality: ModalityId;
    title: string;
    content: string;
    original_file_ref?: string;
  }): Promise<LibraryItem> {
    return request("/api/library/items", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updateLibraryItem(
    kind: TemplateKind,
    id: string,
    payload: {
      title: string;
      modality: ModalityId;
      content: string;
      expected_version: number;
    }
  ): Promise<LibraryItem> {
    return request(`/api/library/items/${kind}/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async renameLibraryItem(
    kind: TemplateKind,
    id: string,
    title: string,
    expected_version: number
  ): Promise<LibraryItem> {
    return request(`/api/library/items/${kind}/${encodeURIComponent(id)}/rename`, {
      method: "PATCH",
      body: JSON.stringify({ title, expected_version }),
    });
  },

  async deleteLibraryItem(kind: TemplateKind, id: string): Promise<void> {
    return request(`/api/library/items/${kind}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async getRevisions(kind: TemplateKind, id: string): Promise<RevisionRecord[]> {
    return request(`/api/library/items/${kind}/${encodeURIComponent(id)}/revisions`);
  },

  async generateReport(payload: {
    modality: ModalityId;
    selected_template_id?: string | null;
    template_version?: number | null;
    report_title: string;
    edited_normal_template: string;
    positive_findings: string;
  }): Promise<GenerateReportResponse> {
    return request("/api/reports/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async saveReport(payload: {
    id?: string | null;
    modality: ModalityId;
    title: string;
    selected_template_id?: string | null;
    template_version?: number | null;
    edited_normal_template: string;
    positive_findings: string;
    ai_generated_content: string;
    final_report_content: string;
    review_status: "draft" | "reviewed" | "exported";
  }): Promise<{ id: string; review_status: string; reviewed_at?: string | null }> {
    return request("/api/reports/save", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async exportReportBinary(
    format: "docx" | "pdf",
    payload: {
      modality: ModalityId;
      title: string;
      content: string;
      reviewed: boolean;
      report_id?: string | null;
    }
  ): Promise<Blob> {
    const token = getSessionToken();
    const headers = new Headers({ "Content-Type": "application/json" });
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const res = await fetch(`/api/reports/export/${format}`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let detail = `Export failed (${res.status})`;
      try {
        const data = await res.json();
        if (data?.detail) detail = String(data.detail);
      } catch {
        // ignore
      }
      throw new ApiError(res.status, detail);
    }
    return await res.blob();
  },

  async exportSyncBundle(): Promise<SyncBundle> {
    return request("/api/sync/export");
  },

  async importSyncBundle(bundle: SyncBundle): Promise<{
    created: number;
    updated: number;
    conflicts: Array<{ id: string; kind: string; title: string; reason: string }>;
  }> {
    return request("/api/sync/import", {
      method: "POST",
      body: JSON.stringify(bundle),
    });
  },

  async getAuditEvents(): Promise<{
    audit_logs: Array<{
      id: string;
      user_id: string | null;
      action: string;
      resource_type: string;
      resource_id: string | null;
      detail_safe: string;
      timestamp: string;
    }>;
    ai_generation_records: Array<{
      request_id: string;
      ai_model_version: string;
      prompt_version: string;
      generation_status: string;
      error_code: string | null;
      timestamp: string;
    }>;
  }> {
    return request("/api/audit");
  },
};
