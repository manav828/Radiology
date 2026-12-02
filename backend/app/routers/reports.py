from __future__ import annotations

import re
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, ReportRecord, User
from ..schemas import (
    ExportRequest,
    GenerateReportRequest,
    GenerateReportResponse,
    ReportOut,
    ReportSaveRequest,
)
from ..security import decrypt_sensitive, encrypt_sensitive, get_current_user, require_roles
from ..services.ai_engine import generate_structured_report
from ..services.documents import build_docx_bytes, build_pdf_bytes

router = APIRouter(prefix="/api/reports", tags=["reports"])


def _safe_filename(title: str, ext: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "-", title.strip()).strip("-")
    base = cleaned[:80] or "radiology-report"
    return f"{base}.{ext}"


@router.post("/generate", response_model=GenerateReportResponse)
async def generate_report_endpoint(
    payload: GenerateReportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    if not payload.positive_findings.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Positive findings cannot be empty when requesting AI synthesis.",
        )

    result = await generate_structured_report(
        db,
        modality=payload.modality,
        report_title=payload.report_title,
        edited_normal_template=payload.edited_normal_template,
        positive_findings=payload.positive_findings,
    )

    db.add(
        AuditLog(
            user_id=user.id,
            action="report.ai_generate",
            resource_type="ai_request",
            resource_id=result.request_id,
            detail_safe=f"modality={payload.modality},status={result.status}",
        )
    )
    db.commit()

    return GenerateReportResponse(
        request_id=result.request_id,
        status=result.status,  # type: ignore[arg-type]
        report_title=result.report_title,
        report_content=result.report_content,
        review_warnings=result.review_warnings,
        model_version=result.model_version,
        prompt_version=result.prompt_version,
        error_code=result.error_code,
        message=result.message,
    )


@router.post("/save", response_model=ReportOut)
def save_report(
    payload: ReportSaveRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    record: ReportRecord | None = None
    if payload.id:
        record = db.get(ReportRecord, payload.id)
        if record and record.owner_id != user.id and user.role != "owner_admin":
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to report.")

    reviewed_at = datetime.now(timezone.utc) if payload.review_status in ("reviewed", "exported") else None
    reviewer_id = user.id if reviewed_at else None
    reviewer_name = user.full_name if reviewed_at else None

    if not record:
        record = ReportRecord(
            modality=payload.modality,
            title=payload.title.strip(),
            selected_template_id=payload.selected_template_id,
            template_version=payload.template_version,
            encrypted_edited_normal_template=encrypt_sensitive(payload.edited_normal_template),
            encrypted_positive_findings=encrypt_sensitive(payload.positive_findings),
            encrypted_ai_generated_content=encrypt_sensitive(payload.ai_generated_content),
            encrypted_final_report_content=encrypt_sensitive(payload.final_report_content),
            review_status=payload.review_status,
            reviewer_id=reviewer_id,
            reviewer_name=reviewer_name,
            reviewed_at=reviewed_at,
            owner_id=user.id,
        )
        db.add(record)
    else:
        record.modality = payload.modality
        record.title = payload.title.strip()
        record.selected_template_id = payload.selected_template_id
        record.template_version = payload.template_version
        if payload.edited_normal_template:
            record.encrypted_edited_normal_template = encrypt_sensitive(payload.edited_normal_template)
        if payload.positive_findings:
            record.encrypted_positive_findings = encrypt_sensitive(payload.positive_findings)
        if payload.ai_generated_content:
            record.encrypted_ai_generated_content = encrypt_sensitive(payload.ai_generated_content)
        record.encrypted_final_report_content = encrypt_sensitive(payload.final_report_content)
        record.review_status = payload.review_status
        record.reviewer_id = reviewer_id
        record.reviewer_name = reviewer_name
        record.reviewed_at = reviewed_at

    db.flush()
    db.add(
        AuditLog(
            user_id=user.id,
            action="report.save",
            resource_type="report",
            resource_id=record.id,
            detail_safe=f"modality={record.modality},status={record.review_status}",
        )
    )
    db.commit()
    db.refresh(record)

    return ReportOut(
        id=record.id,
        modality=record.modality,  # type: ignore[arg-type]
        title=record.title,
        selected_template_id=record.selected_template_id,
        template_version=record.template_version,
        final_report_content=decrypt_sensitive(record.encrypted_final_report_content),
        review_status=record.review_status,
        reviewer_name=record.reviewer_name,
        reviewed_at=record.reviewed_at,
        created_at=record.created_at,
        updated_at=record.updated_at,
    )


@router.get("", response_model=list[ReportOut])
def list_reports(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    stmt = select(ReportRecord).order_by(ReportRecord.updated_at.desc()).limit(50)
    if user.role != "owner_admin":
        stmt = stmt.where(ReportRecord.owner_id == user.id)
    rows = db.scalars(stmt).all()
    return [
        ReportOut(
            id=r.id,
            modality=r.modality,  # type: ignore[arg-type]
            title=r.title,
            selected_template_id=r.selected_template_id,
            template_version=r.template_version,
            final_report_content=decrypt_sensitive(r.encrypted_final_report_content),
            review_status=r.review_status,
            reviewer_name=r.reviewer_name,
            reviewed_at=r.reviewed_at,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )
        for r in rows
    ]


@router.post("/export/docx")
def export_docx(
    payload: ExportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    if not payload.reviewed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Clinician review confirmation is required before exporting.",
        )

    data = build_docx_bytes(payload.title, payload.content, payload.modality)
    db.add(
        AuditLog(
            user_id=user.id,
            action="report.export_docx",
            resource_type="report",
            resource_id=payload.report_id,
            detail_safe=f"modality={payload.modality}",
        )
    )
    db.commit()

    filename = _safe_filename(payload.title, "docx")
    return Response(
        content=data,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/export/pdf")
def export_pdf(
    payload: ExportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    if not payload.reviewed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Clinician review confirmation is required before exporting.",
        )

    data = build_pdf_bytes(payload.title, payload.content, payload.modality)
    db.add(
        AuditLog(
            user_id=user.id,
            action="report.export_pdf",
            resource_type="report",
            resource_id=payload.report_id,
            detail_safe=f"modality={payload.modality}",
        )
    )
    db.commit()

    filename = _safe_filename(payload.title, "pdf")
    return Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
