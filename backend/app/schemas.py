from __future__ import annotations

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


Modality = Literal["xray", "usg", "ct", "mri"]
TemplateKind = Literal["normal", "positive"]
UserRole = Literal["owner_admin", "radiologist", "viewer"]


class LoginRequest(BaseModel):
    username: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=4, max_length=128)


class RegisterRequest(BaseModel):
    username: str = Field(min_length=2, max_length=80)
    full_name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=6, max_length=128)
    role: UserRole = "radiologist"


class UserOut(BaseModel):
    id: str
    username: str
    full_name: str
    role: str
    status: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class TemplateItemOut(BaseModel):
    id: str
    kind: TemplateKind
    title: str
    modality: Modality
    content: str
    original_file_ref: str | None = None
    version: int
    is_system_sample: bool
    owner_id: str
    created_at: datetime
    updated_at: datetime


class TemplateCreate(BaseModel):
    kind: TemplateKind
    modality: Modality
    title: str = Field(min_length=2, max_length=200)
    content: str = Field(min_length=10)
    original_file_ref: str | None = None


class TemplateUpdate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    modality: Modality
    content: str = Field(min_length=10)
    expected_version: int = Field(ge=1)


class TemplateRename(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    expected_version: int = Field(ge=1)


class RevisionOut(BaseModel):
    id: str
    item_kind: str
    item_id: str
    version: int
    title: str
    modality: Modality
    content: str
    edited_by: str
    created_at: datetime


class DocxImportResponse(BaseModel):
    filename: str
    suggested_title: str
    extracted_content: str
    paragraph_count: int
    warnings: list[str] = Field(default_factory=list)


class GenerateReportRequest(BaseModel):
    modality: Modality
    selected_template_id: str | None = None
    template_version: int | None = None
    report_title: str = Field(min_length=2, max_length=200)
    edited_normal_template: str = Field(min_length=10)
    positive_findings: str = Field(min_length=1)


class GenerateReportResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    request_id: str
    status: Literal["success", "unconfigured", "error"]
    report_title: str
    report_content: str
    review_warnings: list[str] = Field(default_factory=list)
    model_version: str
    prompt_version: str
    error_code: str | None = None
    message: str | None = None


class ReportSaveRequest(BaseModel):
    id: str | None = None
    modality: Modality
    title: str = Field(min_length=2, max_length=200)
    selected_template_id: str | None = None
    template_version: int | None = None
    edited_normal_template: str = ""
    positive_findings: str = ""
    ai_generated_content: str = ""
    final_report_content: str = Field(min_length=1)
    review_status: Literal["draft", "reviewed", "exported"] = "draft"


class ReportOut(BaseModel):
    id: str
    modality: Modality
    title: str
    selected_template_id: str | None = None
    template_version: int | None = None
    final_report_content: str
    review_status: str
    reviewer_name: str | None = None
    reviewed_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class ExportRequest(BaseModel):
    modality: Modality
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    reviewed: bool
    report_id: str | None = None


class SyncBundleItem(BaseModel):
    id: str
    kind: TemplateKind
    modality: Modality
    title: str
    content: str
    version: int
    original_file_ref: str | None = None
    is_system_sample: bool = False


class SyncBundle(BaseModel):
    exported_at: datetime
    source: str
    items: list[SyncBundleItem]


class SyncImportResponse(BaseModel):
    created: int
    updated: int
    conflicts: list[dict] = Field(default_factory=list)


class SystemStatusOut(BaseModel):
    app_name: str
    version: str
    environment: str
    database_connected: bool
    database_dialect: str
    ai_configured: bool
    ai_model: str
    cloud_storage_enabled: bool
    cloud_storage_provider: str
    encryption_at_rest: bool
    template_counts: dict[str, int]
