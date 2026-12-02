from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import NormalTemplate, PositivePreset, TemplateRevision, User
from ..security import encrypt_sensitive, hash_password


_CATALOG_PATH = Path(__file__).resolve().parent / "sample_catalog.json"


def _load_catalog() -> dict[str, list[dict]]:
    if not _CATALOG_PATH.exists():
        return {"normal": [], "positive": []}
    return json.loads(_CATALOG_PATH.read_text(encoding="utf-8"))


def ensure_seed_data(db: Session) -> None:
    """Seed initial workstation accounts and de-identified sample templates if missing."""
    admin = db.scalar(select(User).where(User.username == "admin"))
    if not admin:
        admin = User(
            id="usr_owner_admin",
            username="admin",
            full_name="Dr. Admin (Clinic Owner)",
            role="owner_admin",
            status="active",
            permissions_json='{"manage_library": true, "manage_users": true, "generate_reports": true}',
            password_hash=hash_password("Admin@1234"),
        )
        db.add(admin)

    radiologist = db.scalar(select(User).where(User.username == "radiologist"))
    if not radiologist:
        radiologist = User(
            id="usr_radiologist_01",
            username="radiologist",
            full_name="Dr. Radiologist",
            role="radiologist",
            status="active",
            permissions_json='{"manage_library": false, "manage_users": false, "generate_reports": true}',
            password_hash=hash_password("Doctor@1234"),
        )
        db.add(radiologist)

    db.flush()

    catalog = _load_catalog()
    existing_normal_ids = set(db.scalars(select(NormalTemplate.id)).all())
    for item in catalog.get("normal", []):
        if item["id"] not in existing_normal_ids:
            enc = encrypt_sensitive(item["content"])
            db.add(
                NormalTemplate(
                    id=item["id"],
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    original_file_ref=None,
                    version=1,
                    is_system_sample=True,
                    owner_id=admin.id,
                )
            )
            db.add(
                TemplateRevision(
                    item_kind="normal",
                    item_id=item["id"],
                    version=1,
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    edited_by=admin.id,
                )
            )

    existing_pos_ids = set(db.scalars(select(PositivePreset.id)).all())
    for item in catalog.get("positive", []):
        if item["id"] not in existing_pos_ids:
            enc = encrypt_sensitive(item["content"])
            db.add(
                PositivePreset(
                    id=item["id"],
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    original_file_ref=None,
                    version=1,
                    is_system_sample=True,
                    owner_id=admin.id,
                )
            )
            db.add(
                TemplateRevision(
                    item_kind="positive",
                    item_id=item["id"],
                    version=1,
                    title=item["title"],
                    modality=item["modality"],
                    encrypted_content=enc,
                    edited_by=admin.id,
                )
            )

    db.commit()
