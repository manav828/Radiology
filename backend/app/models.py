from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(40), primary_key=True, default=lambda: gen_id("usr"))
    username: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(32), default="radiologist")  # owner_admin | radiologist | viewer
    status: Mapped[str] = mapped_column(String(24), default="active")  # active | disabled
    permissions_json: Mapped[str] = mapped_column(Text, default="{}")
    password_hash: Mapped[str] = mapped_column(String(256))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class NormalTemplate(Base):
    __tablename__ = "normal_templates"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("nt"))
    title: Mapped[str] = mapped_column(String(200), index=True)
    modality: Mapped[str] = mapped_column(String(24), index=True)  # xray | usg | ct | mri
    encrypted_content: Mapped[str] = mapped_column(Text)
    original_file_ref: Mapped[str | None] = mapped_column(String(255), nullable=True)
    version: Mapped[int] = mapped_column(Integer, default=1)
    is_system_sample: Mapped[bool] = mapped_column(Boolean, default=False)
    owner_id: Mapped[str] = mapped_column(String(40), ForeignKey("users.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class PositivePreset(Base):
    __tablename__ = "positive_presets"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("pp"))
    title: Mapped[str] = mapped_column(String(200), index=True)
    modality: Mapped[str] = mapped_column(String(24), index=True)  # xray | usg | ct | mri
    encrypted_content: Mapped[str] = mapped_column(Text)
    original_file_ref: Mapped[str | None] = mapped_column(String(255), nullable=True)
    version: Mapped[int] = mapped_column(Integer, default=1)
    is_system_sample: Mapped[bool] = mapped_column(Boolean, default=False)
    owner_id: Mapped[str] = mapped_column(String(40), ForeignKey("users.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class TemplateRevision(Base):
    __tablename__ = "template_revisions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("rev"))
    item_kind: Mapped[str] = mapped_column(String(24), index=True)  # normal | positive
    item_id: Mapped[str] = mapped_column(String(64), index=True)
    version: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(200))
    modality: Mapped[str] = mapped_column(String(24))
    encrypted_content: Mapped[str] = mapped_column(Text)
    edited_by: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class ReportRecord(Base):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("rpt"))
    modality: Mapped[str] = mapped_column(String(24), index=True)
    title: Mapped[str] = mapped_column(String(200))
    selected_template_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    template_version: Mapped[int | None] = mapped_column(Integer, nullable=True)
    encrypted_edited_normal_template: Mapped[str] = mapped_column(Text, default="")
    encrypted_positive_findings: Mapped[str] = mapped_column(Text, default="")
    encrypted_ai_generated_content: Mapped[str] = mapped_column(Text, default="")
    encrypted_final_report_content: Mapped[str] = mapped_column(Text, default="")
    review_status: Mapped[str] = mapped_column(String(32), default="draft")  # draft | reviewed | exported
    reviewer_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    reviewer_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    owner_id: Mapped[str] = mapped_column(String(40), ForeignKey("users.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AIGenerationRecord(Base):
    __tablename__ = "ai_generation_records"

    request_id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("aireq"))
    ai_model_version: Mapped[str] = mapped_column(String(100))
    prompt_version: Mapped[str] = mapped_column(String(40))
    generation_status: Mapped[str] = mapped_column(String(32))  # success | error | unconfigured
    error_code: Mapped[str | None] = mapped_column(String(64), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: gen_id("aud"))
    user_id: Mapped[str | None] = mapped_column(String(40), nullable=True)
    action: Mapped[str] = mapped_column(String(64), index=True)
    resource_type: Mapped[str] = mapped_column(String(48))
    resource_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    detail_safe: Mapped[str] = mapped_column(String(255), default="")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
