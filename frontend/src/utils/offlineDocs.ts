import { Document, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";
import { MODALITY_BY_ID } from "../data/modalities";
import { ModalityId } from "../types";

const HEADING_REGEX =
  /^(EXAMINATION|STUDY|CLINICAL\s+HISTORY|INDICATION|TECHNIQUE|COMPARISON|FINDINGS|IMPRESSION|CONCLUSION|RECOMMENDATION|NOTE|ADDENDUM)\s*:?$/i;

function isHeadingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (HEADING_REGEX.test(trimmed)) return true;
  return trimmed.endsWith(":") && trimmed.length <= 42 && trimmed === trimmed.toUpperCase();
}

export function safeDownloadFilename(title: string, ext: "docx" | "pdf" | "json"): string {
  const cleaned = title
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${cleaned.slice(0, 80) || "radiology-report"}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

/**
 * Client-side offline Word (.docx) extraction using native DecompressionStream without backend dependency.
 */
export async function extractDocxClientSide(
  file: File
): Promise<{ suggestedTitle: string; content: string; paragraphCount: number }> {
  if (!file.name.toLowerCase().endsWith(".docx")) {
    throw new Error("Only .docx Word files are supported.");
  }
  if (file.size === 0) {
    throw new Error("Selected file is empty.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("File exceeds the 15 MB maximum upload limit.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error("Invalid Word (.docx) archive signature.");
  }

  const xml = await readZipEntryXml(bytes, "word/document.xml");
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) {
    throw new Error("Malformed Word document XML.");
  }

  const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const paragraphs = Array.from(doc.getElementsByTagNameNS(ns, "p"));
  const lines = paragraphs.map((p) =>
    Array.from(p.getElementsByTagNameNS(ns, "t"))
      .map((t) => t.textContent ?? "")
      .join("")
  );

  const cleaned: string[] = [];
  let blankRun = 0;
  for (const l of lines) {
    if (l.trim() === "") {
      blankRun += 1;
      if (blankRun <= 1) cleaned.push("");
    } else {
      blankRun = 0;
      cleaned.push(l);
    }
  }
  const content = cleaned.join("\n").trim();
  if (!content) {
    throw new Error("No readable text content found inside the Word document.");
  }

  const suggestedTitle =
    file.name
      .replace(/\.docx$/i, "")
      .replace(/[_-]+/g, " ")
      .trim() || "Imported Radiology Report";

  return { suggestedTitle, content, paragraphCount: paragraphs.length };
}

async function readZipEntryXml(a: Uint8Array, target: string): Promise<string> {
  const view = new DataView(a.buffer, a.byteOffset, a.byteLength);
  const r16 = (o: number) => view.getUint16(o, true);
  const r32 = (o: number) => view.getUint32(o, true);
  const dec = new TextDecoder();

  let end = -1;
  for (let i = a.length - 22; i >= Math.max(0, a.length - 65557); i--) {
    if (r32(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("Invalid .docx ZIP directory.");

  let p = r32(end + 16);
  const totalEntries = r16(end + 10);
  for (let j = 0; j < totalEntries; j++) {
    if (r32(p) !== 0x02014b50) throw new Error("Corrupted .docx directory entry.");
    const n = r16(p + 28);
    const extra = r16(p + 30);
    const comment = r16(p + 32);
    const name = dec.decode(a.slice(p + 46, p + 46 + n));
    if (name === target) {
      const method = r16(p + 10);
      const len = r32(p + 20);
      const outlen = r32(p + 24);
      const off = r32(p + 42);
      if (outlen > 20 * 1024 * 1024) throw new Error("Document XML exceeds safe size limit.");
      if (r32(off) !== 0x04034b50) throw new Error("Invalid .docx local header.");
      const start = off + 30 + r16(off + 26) + r16(off + 28);
      const data = a.slice(start, start + len);
      if (method === 0) return dec.decode(data);
      if (method === 8) {
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return await new Response(stream).text();
      }
      throw new Error("Unsupported ZIP compression inside .docx file.");
    }
    p += 46 + n + extra + comment;
  }
  throw new Error("Missing word/document.xml inside .docx file.");
}

/**
 * Offline Word (.docx) generation using `docx` package, preserving exact reviewed title & content.
 */
export async function exportDocxClientSide(
  title: string,
  content: string,
  modality: ModalityId
): Promise<void> {
  const modLabel = MODALITY_BY_ID[modality]?.name ?? modality.toUpperCase();
  const children: Paragraph[] = [
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: modLabel,
          bold: true,
          size: 18,
          color: "0E6F73",
          font: "Calibri",
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 220 },
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 30,
          color: "11222D",
          font: "Calibri",
        }),
      ],
    }),
  ];

  for (const line of content.replace(/\r\n/g, "\n").split("\n")) {
    if (line.trim() === "") {
      children.push(new Paragraph({ spacing: { after: 80 } }));
      continue;
    }
    const heading = isHeadingLine(line);
    children.push(
      new Paragraph({
        spacing: { before: heading ? 120 : 0, after: 80, line: 276 },
        children: [
          new TextRun({
            text: line,
            bold: heading,
            size: 22,
            color: heading ? "0E6F73" : "1A2830",
            font: "Calibri",
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 twips
            margin: { top: 1224, right: 1224, bottom: 1224, left: 1224 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, safeDownloadFilename(title, "docx"));
}

function pdfAsciiNormalize(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2013/g, "-")
    .replace(/\u2014/g, "--")
    .replace(/\u00b0/g, " deg")
    .replace(/\u00b1/g, "+/-")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/[\u00b5\u03bc]/g, "u")
    .replace(/\u00d7/g, "x")
    .replace(/\u00a0/g, " ");
}

/**
 * Offline PDF export using jsPDF in crisp clinical A4 layout.
 */
export function exportPdfClientSide(title: string, content: string, modality: ModalityId): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 18;
  const maxWidth = 210 - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > 297 - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(14, 111, 115);
  doc.text(MODALITY_BY_ID[modality]?.name ?? modality.toUpperCase(), margin, y);
  y += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(17, 34, 45);
  const titleLines = doc.splitTextToSize(pdfAsciiNormalize(title), maxWidth) as string[];
  for (const tl of titleLines) {
    ensureSpace(7);
    doc.text(tl, margin, y);
    y += 7;
  }

  y += 2;
  doc.setDrawColor(216, 226, 232);
  doc.line(margin, y, 210 - margin, y);
  y += 7;

  for (const rawLine of content.replace(/\r\n/g, "\n").split("\n")) {
    if (rawLine.trim() === "") {
      y += 3.5;
      continue;
    }
    const heading = isHeadingLine(rawLine);
    if (heading) {
      y += 1.5;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(14, 111, 115);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(26, 40, 48);
    }
    const wrapped = doc.splitTextToSize(pdfAsciiNormalize(rawLine), maxWidth) as string[];
    for (const w of wrapped) {
      ensureSpace(5.5);
      doc.text(w, margin, y);
      y += 5.5;
    }
  }

  const blob = doc.output("blob");
  triggerBlobDownload(blob, safeDownloadFilename(title, "pdf"));
}
