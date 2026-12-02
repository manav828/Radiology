from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import engine, get_db
from ..models import (
    AIGenerationRecord,
    AuditLog,
    NormalTemplate,
    PositivePreset,
    TemplateRevision,
    User,
)
from ..schemas import SyncBundle, SyncBundleItem, SyncImportResponse, SystemStatusOut
from ..security import decrypt_sensitive, encrypt_sensitive, get_current_user, require_roles

router = APIRouter(prefix="/api", tags=["sync"])


@router.get("/status", response_model=SystemStatusOut)
def system_status(db: Session = Depends(get_db)):
    settings = get_settings()
    normal_count = db.scalar(select(func.count(NormalTemplate.id))) or 0
    positive_count = db.scalar(select(func.count(PositivePreset.id))) or 0
    has_gemini = bool(settings.gemini_api_key.strip())
    has_openai = bool(settings.openai_api_key.strip())
    ai_model = (
        settings.gemini_model
        if has_gemini
        else (settings.openai_model if has_openai else "Not configured")
    )
    return SystemStatusOut(
        app_name=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        database_connected=True,
        database_dialect=engine.dialect.name,
        ai_configured=has_gemini or has_openai,
        ai_model=ai_model,
        cloud_storage_enabled=settings.cloud_storage_enabled,
        cloud_storage_provider=settings.cloud_storage_provider,
        encryption_at_rest=True,
        template_counts={"normal": int(normal_count), "positive": int(positive_count)},
    )


@router.get("/sync/export", response_model=SyncBundle)
def export_library_bundle(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    items: list[SyncBundleItem] = []
    for kind, model in (("normal", NormalTemplate), ("positive", PositivePreset)):
        rows = db.scalars(select(model)).all()
        for r in rows:
            items.append(
                SyncBundleItem(
                    id=r.id,
                    kind=kind,  # type: ignore[arg-type]
                    modality=r.modality,  # type: ignore[arg-type]
                    title=r.title,
                    content=decrypt_sensitive(r.encrypted_content),
                    version=r.version,
                    original_file_ref=r.original_file_ref,
                    is_system_sample=r.is_system_sample,
                )
            )
    db.add(
        AuditLog(
            user_id=user.id,
            action="sync.export",
            resource_type="library",
            detail_safe=f"items={len(items)}",
        )
    )
    db.commit()
    return SyncBundle(
        exported_at=datetime.now(timezone.utc),
        source="radiology-report-studio-api",
        items=items,
    )


@router.post("/sync/import", response_model=SyncImportResponse)
def import_library_bundle(
    bundle: SyncBundle,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    created = 0
    updated = 0
    conflicts: list[dict] = []

    for item in bundle.items:
        model = NormalTemplate if item.kind == "normal" else PositivePreset
        existing = db.get(model, item.id)
        enc = encrypt_sensitive(item.content)

        if not existing:
            rec = model(
                id=item.id,
                title=item.title.strip(),
                modality=item.modality,
                encrypted_content=enc,
                original_file_ref=item.original_file_ref,
                version=max(1, item.version),
                is_system_sample=item.is_system_sample,
                owner_id=user.id,
            )
            db.add(rec)
            db.add(
                TemplateRevision(
                    item_kind=item.kind,
                    item_id=item.id,
                    version=rec.version,
                    title=rec.title,
                    modality=rec.modality,
                    encrypted_content=enc,
                    edited_by=user.id,
                )
            )
            created += 1
        else:
            existing_content = decrypt_sensitive(existing.encrypted_content)
            if existing_content == item.content and existing.title == item.title:
                continue
            if item.version < existing.version:
                conflicts.append(
                    {
                        "id": item.id,
                        "kind": item.kind,
                        "title": item.title,
                        "reason": f"Incoming version v{item.version} is older than current v{existing.version}.",
                    }
                )
                continue
            existing.title = item.title.strip()
            existing.modality = item.modality
            existing.encrypted_content = enc
            existing.version += 1
            db.add(
                TemplateRevision(
                    item_kind=item.kind,
                    item_id=existing.id,
                    version=existing.version,
                    title=existing.title,
                    modality=existing.modality,
                    encrypted_content=enc,
                    edited_by=user.id,
                )
            )
            updated += 1

    db.add(
        AuditLog(
            user_id=user.id,
            action="sync.import",
            resource_type="library",
            detail_safe=f"created={created},updated={updated},conflicts={len(conflicts)}",
        )
    )
    db.commit()
    return SyncImportResponse(created=created, updated=updated, conflicts=conflicts)


@router.get("/audit")
def list_audit_events(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["owner_admin"])),
):
    audits = db.scalars(select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(40)).all()
    ai_records = db.scalars(
        select(AIGenerationRecord).order_by(AIGenerationRecord.timestamp.desc()).limit(25)
    ).all()
    return {
        "audit_logs": [
            {
                "id": a.id,
                "user_id": a.user_id,
                "action": a.action,
                "resource_type": a.resource_type,
                "resource_id": a.resource_id,
                "detail_safe": a.detail_safe,
                "timestamp": a.timestamp.isoformat(),
            }
            for a in audits
        ],
        "ai_generation_records": [
            {
                "request_id": r.request_id,
                "ai_model_version": r.ai_model_version,
                "prompt_version": r.prompt_version,
                "generation_status": r.generation_status,
                "error_code": r.error_code,
                "timestamp": r.timestamp.isoformat(),
            }
            for r in ai_records
        ],
    }
