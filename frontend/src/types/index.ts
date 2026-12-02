export type ModalityId = "xray" | "usg" | "ct" | "mri";
export type ModalitySlug = "x-ray" | "usg-doppler" | "ct-scan" | "mri";
export type TemplateKind = "normal" | "positive";
export type UserRole = "owner_admin" | "radiologist" | "viewer";
export type WorkflowOrigin = "normal" | "positive" | "ai" | "manual";

export interface ModalityMeta {
  id: ModalityId;
  slug: ModalitySlug;
  code: string;
  name: string;
  shortName: string;
  description: string;
  clinicalScope: string;
}

export interface LibraryItem {
  id: string;
  kind: TemplateKind;
  modality: ModalityId;
  title: string;
  content: string;
  original_file_ref?: string | null;
  version: number;
  is_system_sample: boolean;
  owner_id?: string;
  created_at: string;
  updated_at: string;
  local_only?: boolean;
}

export interface UserSession {
  id: string;
  username: string;
  full_name: string;
  role: UserRole;
  status: string;
}

export interface SystemStatus {
  app_name: string;
  version: string;
  environment: string;
  database_connected: boolean;
  database_dialect: string;
  auth_required?: boolean;
  ai_configured: boolean;
  ai_model: string;
  cloud_storage_enabled: boolean;
  cloud_storage_provider: string;
  encryption_at_rest: boolean;
  template_counts: {
    normal: number;
    positive: number;
  };
}

export interface GenerateReportResponse {
  request_id: string;
  status: "success" | "unconfigured" | "error";
  report_title: string;
  report_content: string;
  review_warnings: string[];
  model_version: string;
  prompt_version: string;
  error_code?: string | null;
  message?: string | null;
}

export interface ReportDraftState {
  modality: ModalityId | null;
  workflowOrigin: WorkflowOrigin;
  selectedTemplate: LibraryItem | null;
  editedNormalTemplate: string;
  positiveFindings: string;
  reportTitle: string;
  reportContent: string;
  reportHtml: string;
  aiGeneratedContent: string;
  reviewWarnings: string[];
  isReviewed: boolean;
  savedReportId: string | null;
  hasUnsavedChanges: boolean;
}

export interface SyncBundle {
  exported_at: string;
  source: string;
  items: Array<{
    id: string;
    kind: TemplateKind;
    modality: ModalityId;
    title: string;
    content: string;
    version: number;
    original_file_ref?: string | null;
    is_system_sample?: boolean;
  }>;
}

export interface RevisionRecord {
  id: string;
  item_kind: TemplateKind;
  item_id: string;
  version: number;
  title: string;
  modality: ModalityId;
  content: string;
  edited_by: string;
  created_at: string;
}
