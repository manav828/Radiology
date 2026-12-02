from __future__ import annotations

import io
import os
import re
import zipfile
from pathlib import Path
from typing import Tuple

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
from fpdf import FPDF


MAX_DOCX_BYTES = 15 * 1024 * 1024  # 15 MB
HEADING_PATTERN = re.compile(
    r"^(EXAMINATION|STUDY|CLINICAL\s+HISTORY|INDICATION|TECHNIQUE|COMPARISON|FINDINGS|IMPRESSION|CONCLUSION|RECOMMENDATION|NOTE|ADDENDUM)\s*:?$",
    re.IGNORECASE,
)

MODALITY_LABELS = {
    "xray": "X-Ray",
    "usg": "USG & Doppler",
    "ct": "CT Scan",
    "mri": "MRI",
}


def validate_and_extract_docx(filename: str, raw_bytes: bytes) -> Tuple[str, int, list[str]]:
    """Validate uploaded .docx archive and extract structured paragraphs & tables."""
    warnings: list[str] = []
    if not filename.lower().endswith(".docx"):
        raise ValueError("Only .docx Word documents are supported.")
    if len(raw_bytes) == 0:
        raise ValueError("Uploaded file is empty.")
    if len(raw_bytes) > MAX_DOCX_BYTES:
        raise ValueError("Uploaded file exceeds the 15 MB limit.")
    if not raw_bytes.startswith(b"PK"):
        raise ValueError("File is not a valid Word (.docx) archive.")

    try:
        with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
            names = set(zf.namelist())
            if "word/document.xml" not in names:
                raise ValueError("Missing word/document.xml in .docx archive.")
    except zipfile.BadZipFile as exc:
        raise ValueError("Corrupted .docx archive.") from exc

    try:
        doc = Document(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise ValueError(f"Unable to parse Word document: {exc}") from exc

    lines: list[str] = []
    for para in doc.paragraphs:
        text = para.text.rstrip()
        lines.append(text)

    if doc.tables:
        warnings.append(
            f"Detected {len(doc.tables)} table(s); table cell text was appended linearly for editing."
        )
        for tbl in doc.tables:
            for row in tbl.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    lines.append(row_text)

    # Collapse excessive consecutive blank lines while preserving paragraph spacing
    cleaned: list[str] = []
    blank_run = 0
    for line in lines:
        if line.strip() == "":
            blank_run += 1
            if blank_run <= 1:
                cleaned.append("")
        else:
            blank_run = 0
            cleaned.append(line)

    extracted = "\n".join(cleaned).strip()
    if not extracted:
        raise ValueError("No readable text found inside the uploaded .docx file.")

    return extracted, len(doc.paragraphs), warnings


def _is_heading_line(line: str) -> bool:
    stripped = line.strip()
    if not stripped:
        return False
    if HEADING_PATTERN.match(stripped):
        return True
    if stripped.endswith(":") and len(stripped) <= 42 and stripped == stripped.upper():
        return True
    return False


def build_docx_bytes(title: str, content: str, modality: str) -> bytes:
    """
    Generate a clean clinical Word (.docx) file containing the exact reviewed title & content.
    Per PRD Section 12: never modify or omit reviewed report text during export.
    """
    doc = Document()
    for section in doc.sections:
        section.page_width = Inches(8.27)  # A4
        section.page_height = Inches(11.69)
        section.top_margin = Inches(0.85)
        section.bottom_margin = Inches(0.85)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = RGBColor(0x18, 0x26, 0x30)

    # Modality label line
    mod_p = doc.add_paragraph()
    mod_p.paragraph_format.space_before = Pt(0)
    mod_p.paragraph_format.space_after = Pt(2)
    mod_run = mod_p.add_run(MODALITY_LABELS.get(modality, modality.upper()))
    mod_run.font.size = Pt(9)
    mod_run.font.bold = True
    mod_run.font.color.rgb = RGBColor(0x0E, 0x6F, 0x73)

    # Report Title (verbatim)
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(12)
    title_run = title_p.add_run(title)
    title_run.font.size = Pt(15)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(0x11, 0x22, 0x2D)

    # Exact report body lines
    for raw_line in content.replace("\r\n", "\n").split("\n"):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2 if _is_heading_line(raw_line) else 0)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.25
        if raw_line == "":
            continue
        run = p.add_run(raw_line)
        if _is_heading_line(raw_line):
            run.font.bold = True
            run.font.size = Pt(11)
            run.font.color.rgb = RGBColor(0x0E, 0x6F, 0x73)
        else:
            run.font.size = Pt(11)

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def _find_unicode_fonts() -> tuple[str | None, str | None]:
    candidates = [
        (r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\segoeuib.ttf"),
        (r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\arialbd.ttf"),
        (r"C:\Windows\Fonts\calibri.ttf", r"C:\Windows\Fonts\calibrib.ttf"),
        ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    ]
    for reg, bold in candidates:
        if os.path.exists(reg):
            return reg, bold if os.path.exists(bold) else reg
    return None, None


def _latin1_safe(text: str) -> str:
    replacements = {
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "--",
        "\u00b0": " deg",
        "\u00b1": "+/-",
        "\u2264": "<=",
        "\u2265": ">=",
        "\u00b5": "u",
        "\u03bc": "u",
        "\u00a0": " ",
        "\u2022": "-",
    }
    for k, v in replacements.items():
        text = text.replace(k, v)
    return text.encode("latin-1", "replace").decode("latin-1")


def build_pdf_bytes(title: str, content: str, modality: str) -> bytes:
    """
    Generate a clean A4 clinical PDF containing the exact reviewed title & report content.
    Uses Unicode TTF fonts when available on the host so clinical measurement symbols stay intact.
    """
    pdf = FPDF(format="A4", unit="mm")
    pdf.set_margins(18, 18, 18)
    pdf.set_auto_page_break(auto=True, margin=18)
    pdf.add_page()

    reg_font, bold_font = _find_unicode_fonts()
    use_unicode = reg_font is not None
    if use_unicode:
        pdf.add_font("ClinicalSans", "", reg_font)
        pdf.add_font("ClinicalSans", "B", bold_font or reg_font)
        family = "ClinicalSans"
    else:
        family = "Helvetica"

    def safe(s: str) -> str:
        return s if use_unicode else _latin1_safe(s)

    # Modality kicker
    pdf.set_x(pdf.l_margin)
    pdf.set_font(family, "B", 9)
    pdf.set_text_color(14, 111, 115)
    pdf.cell(pdf.epw, 5, safe(MODALITY_LABELS.get(modality, modality.upper())), new_x="LMARGIN", new_y="NEXT")

    # Report title
    pdf.set_x(pdf.l_margin)
    pdf.set_font(family, "B", 15)
    pdf.set_text_color(17, 34, 45)
    pdf.multi_cell(pdf.epw, 7, safe(title), new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)

    # Subtle rule
    y = pdf.get_y()
    pdf.set_draw_color(216, 226, 232)
    pdf.line(18, y, 192, y)
    pdf.ln(5)

    # Exact report body lines
    for raw_line in content.replace("\r\n", "\n").split("\n"):
        pdf.set_x(pdf.l_margin)
        if raw_line.strip() == "":
            pdf.ln(3.5)
            continue
        if _is_heading_line(raw_line):
            pdf.ln(1.5)
            pdf.set_x(pdf.l_margin)
            pdf.set_font(family, "B", 11)
            pdf.set_text_color(14, 111, 115)
            pdf.multi_cell(pdf.epw, 5.5, safe(raw_line), new_x="LMARGIN", new_y="NEXT")
        else:
            pdf.set_font(family, "", 10.5)
            pdf.set_text_color(26, 40, 48)
            pdf.multi_cell(pdf.epw, 5.5, safe(raw_line), new_x="LMARGIN", new_y="NEXT")

    return bytes(pdf.output())
