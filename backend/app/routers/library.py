from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, NormalTemplate, PositivePreset, TemplateRevision, User
from ..schemas import (
    DocxImportResponse,
    Modality,
    RevisionOut,
    TemplateCreate,
    TemplateItemOut,
    TemplateKind,
    TemplateRename,
    TemplateUpdate,
)
from ..security import decrypt_sensitive, encrypt_sensitive, get_current_user, require_roles
from ..services.documents import validate_and_extract_docx

router = APIRouter(prefix="/api/library", tags=["library"])


def _model_for_kind(kind: TemplateKind):
    return NormalTemplate if kind == "normal" else PositivePreset


def _to_out(item: NormalTemplate | PositivePreset, kind: TemplateKind) -> TemplateItemOut:
    return TemplateItemOut(
        id=item.id,
        kind=kind,
        title=item.title,
        modality=item.modality,  # type: ignore[arg-type]
        content=decrypt_sensitive(item.encrypted_content),
        original_file_ref=item.original_file_ref,
        version=item.version,
        is_system_sample=item.is_system_sample,
        owner_id=item.owner_id,
        created_at=item.created_at,
        updated_at=item.updated_at,
    )


@router.get("/items", response_model=list[TemplateItemOut])
def list_items(
    kind: TemplateKind | None = Query(default=None),
    modality: Modality | None = Query(default=None),
    q: str = Query(default=""),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query_text = q.strip().lower()
    results: list[TemplateItemOut] = []

    kinds_to_fetch: list[TemplateKind] = [kind] if kind else ["normal", "positive"]
    for k in kinds_to_fetch:
        model = _model_for_kind(k)
        stmt = select(model)
        if modality:
            stmt = stmt.where(model.modality == modality)
        stmt = stmt.order_by(model.is_system_sample.asc(), model.updated_at.desc())
        rows = db.scalars(stmt).all()
        for row in rows:
            if query_text and query_text not in row.title.lower():
                continue
            results.append(_to_out(row, k))

    return results


@router.post("/import-docx", response_model=DocxImportResponse)
async def import_docx_file(
    file: UploadFile = File(...),
    _: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    filename = file.filename or "uploaded.docx"
    raw = await file.read()
    try:
        extracted, para_count, warnings = validate_and_extract_docx(filename, raw)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    suggested_title = filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").strip()
    return DocxImportResponse(
        filename=filename,
        suggested_title=suggested_title or "Imported Radiology Report",
        extracted_content=extracted,
        paragraph_count=para_count,
        warnings=warnings,
    )


@router.post("/items", response_model=TemplateItemOut, status_code=status.HTTP_201_CREATED)
def create_item(
    payload: TemplateCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    model = _model_for_kind(payload.kind)
    encrypted = encrypt_sensitive(payload.content)
    item = model(
        title=payload.title.strip(),
        modality=payload.modality,
        encrypted_content=encrypted,
        original_file_ref=payload.original_file_ref,
        version=1,
        is_system_sample=False,
        owner_id=user.id,
    )
    db.add(item)
    db.flush()

    db.add(
        TemplateRevision(
            item_kind=payload.kind,
            item_id=item.id,
            version=1,
            title=item.title,
            modality=item.modality,
            encrypted_content=encrypted,
            edited_by=user.id,
        )
    )
    db.add(
        AuditLog(
            user_id=user.id,
            action="library.create",
            resource_type=payload.kind,
            resource_id=item.id,
            detail_safe=f"modality={item.modality},v=1",
        )
    )
    db.commit()
    db.refresh(item)
    return _to_out(item, payload.kind)


@router.put("/items/{kind}/{item_id}", response_model=TemplateItemOut)
def update_item(
    kind: TemplateKind,
    item_id: str,
    payload: TemplateUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    model = _model_for_kind(kind)
    item = db.get(model, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Library item not found.")

    if item.is_system_sample and user.role != "owner_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Built-in sample templates cannot be modified directly. Save a copy instead.",
        )

    if item.version != payload.expected_version:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Version conflict: expected v{payload.expected_version}, "
                f"but server is on v{item.version}. Reload before saving to avoid overwriting changes."
            ),
        )

    encrypted = encrypt_sensitive(payload.content)
    item.title = payload.title.strip()
    item.modality = payload.modality
    item.encrypted_content = encrypted
    item.version += 1

    db.add(
        TemplateRevision(
            item_kind=kind,
            item_id=item.id,
            version=item.version,
            title=item.title,
            modality=item.modality,
            encrypted_content=encrypted,
            edited_by=user.id,
        )
    )
    db.add(
        AuditLog(
            user_id=user.id,
            action="library.update",
            resource_type=kind,
            resource_id=item.id,
            detail_safe=f"modality={item.modality},v={item.version}",
        )
    )
    db.commit()
    db.refresh(item)
    return _to_out(item, kind)


@router.patch("/items/{kind}/{item_id}/rename", response_model=TemplateItemOut)
def rename_item(
    kind: TemplateKind,
    item_id: str,
    payload: TemplateRename,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    model = _model_for_kind(kind)
    item = db.get(model, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Library item not found.")
    if item.is_system_sample and user.role != "owner_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the library owner can rename built-in sample templates.",
        )
    if item.version != payload.expected_version:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Version conflict: expected v{payload.expected_version}, server is v{item.version}.",
        )

    item.title = payload.title.strip()
    item.version += 1
    db.add(
        TemplateRevision(
            item_kind=kind,
            item_id=item.id,
            version=item.version,
            title=item.title,
            modality=item.modality,
            encrypted_content=item.encrypted_content,
            edited_by=user.id,
        )
    )
    db.add(
        AuditLog(
            user_id=user.id,
            action="library.rename",
            resource_type=kind,
            resource_id=item.id,
            detail_safe=f"v={item.version}",
        )
    )
    db.commit()
    db.refresh(item)
    return _to_out(item, kind)


@router.delete("/items/{kind}/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    kind: TemplateKind,
    item_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(["owner_admin", "radiologist"])),
):
    model = _model_for_kind(kind)
    item = db.get(model, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Library item not found.")
    if item.is_system_sample and user.role != "owner_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Built-in sample items can only be removed by the clinic owner.",
        )
    if item.owner_id != user.id and user.role != "owner_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete items you created.",
        )

    db.delete(item)
    db.add(
        AuditLog(
            user_id=user.id,
            action="library.delete",
            resource_type=kind,
            resource_id=item_id,
            detail_safe=f"modality={item.modality}",
        )
    )
    db.commit()
    return None


@router.get("/items/{kind}/{item_id}/revisions", response_model=list[RevisionOut])
def get_revisions(
    kind: TemplateKind,
    item_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    revs = db.scalars(
        select(TemplateRevision)
        .where(TemplateRevision.item_kind == kind, TemplateRevision.item_id == item_id)
        .order_by(TemplateRevision.version.desc())
    ).all()
    return [
        RevisionOut(
            id=r.id,
            item_kind=r.item_kind,
            item_id=r.item_id,
            version=r.version,
            title=r.title,
            modality=r.modality,  # type: ignore[arg-type]
            content=decrypt_sensitive(r.encrypted_content),
            edited_by=r.edited_by,
            created_at=r.created_at,
        )
        for r in revs
    ]
