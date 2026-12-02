from __future__ import annotations

import io
import zipfile
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _login(client: TestClient, username: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


def test_health_and_status(client: TestClient):
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    st = client.get("/api/status")
    assert st.status_code == 200
    data = st.json()
    assert data["encryption_at_rest"] is True
    assert data["template_counts"]["normal"] >= 20
    assert data["template_counts"]["positive"] >= 4


def test_unauthorized_access_rejected(client: TestClient):
    assert client.get("/api/library/items").status_code == 401
    assert (
        client.post(
            "/api/reports/generate",
            json={
                "modality": "xray",
                "report_title": "Chest X-Ray",
                "edited_normal_template": "FINDINGS: Clear lung fields bilaterally.",
                "positive_findings": "Right lower zone opacity",
            },
        ).status_code
        == 401
    )


def test_modality_filtering_and_crud_conflict_protection(client: TestClient):
    token = _login(client, "admin", "Admin@1234")
    headers = {"Authorization": f"Bearer {token}"}

    # Modality filter must only return requested modality
    xray_normals = client.get("/api/library/items?kind=normal&modality=xray", headers=headers)
    assert xray_normals.status_code == 200
    items = xray_normals.json()
    assert len(items) >= 5
    assert all(i["modality"] == "xray" and i["kind"] == "normal" for i in items)

    # Create a positive preset
    created = client.post(
        "/api/library/items",
        headers=headers,
        json={
            "kind": "positive",
            "modality": "ct",
            "title": "CT Chest — Pulmonary Embolism Test",
            "content": "FINDINGS:\nFilling defect in right main pulmonary artery.\n\nIMPRESSION:\nRight pulmonary embolism.",
        },
    )
    assert created.status_code == 201
    created_item = created.json()
    assert created_item["version"] == 1

    # Optimistic concurrency conflict check (stale expected_version)
    stale_update = client.put(
        f"/api/library/items/positive/{created_item['id']}",
        headers=headers,
        json={
            "title": "Updated title",
            "modality": "ct",
            "content": "FINDINGS:\nUpdated clinical text here.",
            "expected_version": 99,
        },
    )
    assert stale_update.status_code == 409

    # Valid update increments version and saves revision
    valid_update = client.put(
        f"/api/library/items/positive/{created_item['id']}",
        headers=headers,
        json={
            "title": "CT Chest — PE Updated",
            "modality": "ct",
            "content": "FINDINGS:\nSegmental pulmonary embolism in right lower lobe.\n\nIMPRESSION:\nRight lower lobe PE.",
            "expected_version": 1,
        },
    )
    assert valid_update.status_code == 200
    assert valid_update.json()["version"] == 2

    revs = client.get(f"/api/library/items/positive/{created_item['id']}/revisions", headers=headers)
    assert revs.status_code == 200
    assert len(revs.json()) == 2

    # Delete created item
    deleted = client.delete(f"/api/library/items/positive/{created_item['id']}", headers=headers)
    assert deleted.status_code == 204


def test_docx_import_validation_and_export_review_gate(client: TestClient):
    token = _login(client, "radiologist", "Doctor@1234")
    headers = {"Authorization": f"Bearer {token}"}

    # Reject non-docx
    bad = client.post(
        "/api/library/import-docx",
        headers=headers,
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad.status_code == 400

    # Valid docx upload
    doc = Document()
    doc.add_paragraph("EXAMINATION: MRI Brain")
    doc.add_paragraph("FINDINGS:")
    doc.add_paragraph("Normal brain parenchyma. Ventricles measure 8 mm.")
    buf = io.BytesIO()
    doc.save(buf)

    good = client.post(
        "/api/library/import-docx",
        headers=headers,
        files={
            "file": (
                "MRI_Brain_Sample.docx",
                buf.getvalue(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert good.status_code == 200
    assert "Normal brain parenchyma" in good.json()["extracted_content"]

    # Export blocked if reviewed=False
    blocked = client.post(
        "/api/reports/export/docx",
        headers=headers,
        json={
            "modality": "mri",
            "title": "MRI Brain",
            "content": "FINDINGS:\nNormal study.",
            "reviewed": False,
        },
    )
    assert blocked.status_code == 400

    # Valid Word and PDF exports preserve special measurements & characters
    special_body = "FINDINGS:\nLesion measures 12 × 8 mm (±0.5 mm), angle 45°, ≤ 2 cm."
    docx_res = client.post(
        "/api/reports/export/docx",
        headers=headers,
        json={"modality": "mri", "title": "MRI Brain Special", "content": special_body, "reviewed": True},
    )
    assert docx_res.status_code == 200
    with zipfile.ZipFile(io.BytesIO(docx_res.content)) as zf:
        doc_xml = zf.read("word/document.xml").decode("utf-8")
        assert "12 × 8 mm" in doc_xml
        assert "45°" in doc_xml

    pdf_res = client.post(
        "/api/reports/export/pdf",
        headers=headers,
        json={"modality": "mri", "title": "MRI Brain Special", "content": special_body, "reviewed": True},
    )
    assert pdf_res.status_code == 200
    assert pdf_res.content.startswith(b"%PDF-")


def test_ai_generation_unconfigured_and_mocked_success(client: TestClient):
    token = _login(client, "radiologist", "Doctor@1234")
    headers = {"Authorization": f"Bearer {token}"}

    # Unconfigured returns honest status without faking AI
    with patch("app.services.ai_engine.get_settings") as mock_unconf:
        su = mock_unconf.return_value
        su.gemini_api_key = ""
        su.openai_api_key = ""
        su.openai_model = "gpt-4o-mini"
        su.gemini_model = "gemini-flash-latest"
        res_unconf = client.post(
            "/api/reports/generate",
            headers=headers,
            json={
                "modality": "xray",
                "report_title": "Chest X-Ray PA View",
                "edited_normal_template": "FINDINGS:\nLung fields are clear bilaterally.",
                "positive_findings": "Right lower zone consolidation.",
            },
        )
        assert res_unconf.status_code == 200
        assert res_unconf.json()["status"] == "unconfigured"
        assert res_unconf.json()["error_code"] == "AI_NOT_CONFIGURED"

    # Mocked OpenAI response verifies fixed prompt integration & separate warnings
    mock_choice = MagicMock()
    mock_choice.message.content = (
        '{"report_title":"Chest X-Ray PA View",'
        '"report_content":"TECHNIQUE:\\nPA view.\\n\\nFINDINGS:\\nConsolidation in right lower lung zone. Left lung is clear.\\n\\nIMPRESSION:\\nRight lower zone consolidation.",'
        '"review_warnings":["Confirm clinical history of fever/cough."]}'
    )
    mock_completion = MagicMock()
    mock_completion.choices = [mock_choice]

    with patch("app.services.ai_engine.get_settings") as mock_settings, patch(
        "app.services.ai_engine.AsyncOpenAI"
    ) as mock_openai:
        s = mock_settings.return_value
        s.gemini_api_key = ""
        s.openai_api_key = "sk-test-123"
        s.openai_model = "gpt-4o-mini"
        s.openai_base_url = ""
        mock_openai.return_value.chat.completions.create = AsyncMock(return_value=mock_completion)

        res_ok = client.post(
            "/api/reports/generate",
            headers=headers,
            json={
                "modality": "xray",
                "report_title": "Chest X-Ray PA View",
                "edited_normal_template": "FINDINGS:\nLung fields are clear bilaterally.",
                "positive_findings": "Right lower zone consolidation.",
            },
        )
        assert res_ok.status_code == 200
        body = res_ok.json()
        assert body["status"] == "success"
        assert "Right lower zone consolidation" in body["report_content"]
        assert body["review_warnings"] == ["Confirm clinical history of fever/cough."]


def test_rbac_sync_report_save_and_spa_routes(client: TestClient):
    rad_token = _login(client, "radiologist", "Doctor@1234")
    rad_headers = {"Authorization": f"Bearer {rad_token}"}
    admin_token = _login(client, "admin", "Admin@1234")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Radiologist cannot delete built-in sample template or read admin audit log
    del_sample = client.delete("/api/library/items/normal/sample-xray-chest-pa", headers=rad_headers)
    assert del_sample.status_code == 403
    assert client.get("/api/audit", headers=rad_headers).status_code == 403

    # Admin can access non-PHI audit logs & AI generation records
    audit = client.get("/api/audit", headers=admin_headers)
    assert audit.status_code == 200
    assert "audit_logs" in audit.json()
    assert "ai_generation_records" in audit.json()

    # Save & list report record
    saved = client.post(
        "/api/reports/save",
        headers=rad_headers,
        json={
            "modality": "usg",
            "title": "USG Whole Abdomen",
            "selected_template_id": "sample-usg-whole-abdomen",
            "template_version": 1,
            "final_report_content": "FINDINGS:\nNormal abdomen.",
            "review_status": "reviewed",
        },
    )
    assert saved.status_code == 200
    assert saved.json()["review_status"] == "reviewed"

    reports = client.get("/api/reports", headers=rad_headers)
    assert reports.status_code == 200
    assert len(reports.json()) >= 1

    # Sync export & conflict protection
    bundle = client.get("/api/sync/export", headers=admin_headers).json()
    assert len(bundle["items"]) >= 24
    # Simulate stale version conflict on first item
    stale_bundle = {
        "exported_at": bundle["exported_at"],
        "source": "test",
        "items": [{**bundle["items"][0], "version": 0, "title": "Stale Overwrite Attempt"}],
    }
    sync_res = client.post("/api/sync/import", headers=admin_headers, json=stale_bundle)
    assert sync_res.status_code == 200
    assert len(sync_res.json()["conflicts"]) == 1

    # SPA routes return built index.html cleanly
    for route in ["/", "/x-ray", "/usg-doppler", "/ct-scan", "/mri", "/library/upload", "/settings"]:
        r = client.get(route)
        assert r.status_code == 200
        assert "Radiology Report Studio" in r.text
