import React, { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Indent,
  Italic,
  List,
  ListOrdered,
  Minus,
  Outdent,
  Printer,
  Redo2,
  Replace,
  Search,
  Strikethrough,
  Table as TableIcon,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { richHtmlToPlainText } from "../utils/richText";

interface RichReportEditorProps {
  htmlValue: string;
  onChange: (nextHtml: string, nextPlainText: string) => void;
  titleSlot?: React.ReactNode;
}

const SYMBOLS = ["°", "±", "×", "≤", "≥", "µ", "→", "²", "³", "•"];

const TEXT_COLORS = [
  { label: "Clinical Ink", value: "#182630" },
  { label: "Clinical Teal", value: "#0E6F73" },
  { label: "Alert Red", value: "#B42318" },
  { label: "Muted Slate", value: "#526471" },
];

const HIGHLIGHT_COLORS = [
  { label: "No Highlight", value: "transparent" },
  { label: "Yellow", value: "#FEF08A" },
  { label: "Soft Teal", value: "#CCFBF1" },
  { label: "Soft Rose", value: "#FEE4E2" },
];

export const RichReportEditor: React.FC<RichReportEditorProps> = ({
  htmlValue,
  onChange,
  titleSlot,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>("");

  const [fontFamily, setFontFamily] = useState("Georgia, serif");
  const [fontSizePt, setFontSizePt] = useState("11");
  const [lineHeight, setLineHeight] = useState("1.65");
  const [zoom, setZoom] = useState("100");
  const [showFind, setShowFind] = useState(false);
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [showSymbols, setShowSymbols] = useState(false);
  const [showTableMenu, setShowTableMenu] = useState(false);

  // Sync external htmlValue into contentEditable only when changed externally
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (htmlValue !== lastEmittedRef.current && el.innerHTML !== htmlValue) {
      el.innerHTML = htmlValue || "<p><br></p>";
      lastEmittedRef.current = htmlValue;
    }
  }, [htmlValue]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    lastEmittedRef.current = html;
    onChange(html, richHtmlToPlainText(html));
  };

  const exec = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    emitChange();
  };

  const applyFontSize = (pt: string) => {
    setFontSizePt(pt);
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const span = document.createElement("span");
    span.style.fontSize = `${pt}pt`;
    const range = sel.getRangeAt(0);
    try {
      range.surroundContents(span);
    } catch {
      document.execCommand("fontSize", false, "3");
    }
    emitChange();
  };

  const applyBlockStyle = (tag: string) => {
    editorRef.current?.focus();
    document.execCommand("formatBlock", false, tag);
    emitChange();
  };

  const insertSymbol = (sym: string) => {
    setShowSymbols(false);
    exec("insertText", sym);
  };

  const insertTable = (rows: number, cols: number) => {
    setShowTableMenu(false);
    const bodyRows = Array.from({ length: rows })
      .map((_, rIdx) => {
        const cells = Array.from({ length: cols })
          .map((__, cIdx) =>
            rIdx === 0
              ? `<th style="border:1px solid #C2CFD8;background:#F5F7F9;padding:6px 10px;text-align:left;font-weight:700;">Header ${cIdx + 1}</th>`
              : `<td style="border:1px solid #C2CFD8;padding:6px 10px;">—</td>`
          )
          .join("");
        return `<tr>${cells}</tr>`;
      })
      .join("");
    const html = `<table style="width:100%;border-collapse:collapse;margin:10px 0;font-size:10.5pt;"><tbody>${bodyRows}</tbody></table><p><br></p>`;
    exec("insertHTML", html);
  };

  const handleFindReplaceAll = () => {
    const el = editorRef.current;
    if (!el || !findText) return;
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "g");
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      nodes.push(current as Text);
      current = walker.nextNode();
    }
    let replaced = 0;
    for (const node of nodes) {
      const val = node.nodeValue ?? "";
      if (regex.test(val)) {
        node.nodeValue = val.replace(regex, () => {
          replaced += 1;
          return replaceText;
        });
      }
    }
    if (replaced > 0) emitChange();
  };

  const plainStats = richHtmlToPlainText(htmlValue);
  const wordCount = plainStats.trim() ? plainStats.trim().split(/\s+/).length : 0;
  const charCount = plainStats.length;

  const toolBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#354956] hover:bg-[#EAF4F4] hover:text-[#0E6F73] transition-colors";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DCE4EA] bg-white shadow-sm">
      {/* Word-style Ribbon Toolbar */}
      <div className="no-print border-b border-[#DCE4EA] bg-[#F8FAFB] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {/* Undo / Redo */}
          <button type="button" title="Undo (Ctrl+Z)" aria-label="Undo" onClick={() => exec("undo")} className={toolBtn}>
            <Undo2 className="h-4 w-4" />
          </button>
          <button type="button" title="Redo (Ctrl+Y)" aria-label="Redo" onClick={() => exec("redo")} className={toolBtn}>
            <Redo2 className="h-4 w-4" />
          </button>

          <span className="mx-1 h-5 w-px bg-[#DCE4EA]" />

          {/* Block Style */}
          <select
            aria-label="Paragraph style"
            defaultValue="p"
            onChange={(e) => applyBlockStyle(e.target.value)}
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-2 text-xs font-medium text-[#11222D]"
          >
            <option value="p">Normal Text</option>
            <option value="h3">Section Heading</option>
            <option value="h2">Report Heading</option>
            <option value="h4">Subheading</option>
          </select>

          {/* Font Family */}
          <select
            aria-label="Font family"
            value={fontFamily}
            onChange={(e) => {
              setFontFamily(e.target.value);
              exec("fontName", e.target.value.split(",")[0]);
            }}
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-2 text-xs font-medium text-[#11222D]"
          >
            <option value="Georgia, serif">Serif (Georgia)</option>
            <option value="Calibri, sans-serif">Calibri</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="'Times New Roman', serif">Times New Roman</option>
          </select>

          {/* Font Size */}
          <select
            aria-label="Font size"
            value={fontSizePt}
            onChange={(e) => applyFontSize(e.target.value)}
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-1.5 text-xs font-medium text-[#11222D]"
          >
            {["10", "11", "12", "14", "16", "18"].map((sz) => (
              <option key={sz} value={sz}>
                {sz}pt
              </option>
            ))}
          </select>

          <span className="mx-1 h-5 w-px bg-[#DCE4EA]" />

          {/* Bold, Italic, Underline, Strike */}
          <button type="button" title="Bold (Ctrl+B)" aria-label="Bold" onClick={() => exec("bold")} className={toolBtn}>
            <Bold className="h-4 w-4" />
          </button>
          <button type="button" title="Italic (Ctrl+I)" aria-label="Italic" onClick={() => exec("italic")} className={toolBtn}>
            <Italic className="h-4 w-4" />
          </button>
          <button type="button" title="Underline (Ctrl+U)" aria-label="Underline" onClick={() => exec("underline")} className={toolBtn}>
            <Underline className="h-4 w-4" />
          </button>
          <button type="button" title="Strikethrough" aria-label="Strikethrough" onClick={() => exec("strikeThrough")} className={toolBtn}>
            <Strikethrough className="h-4 w-4" />
          </button>

          {/* Text Color & Highlight */}
          <select
            aria-label="Text color"
            defaultValue="#182630"
            onChange={(e) => exec("foreColor", e.target.value)}
            title="Text color"
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-1.5 text-xs text-[#11222D]"
          >
            {TEXT_COLORS.map((c) => (
              <option key={c.value} value={c.value}>
                A · {c.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Highlight color"
            defaultValue="transparent"
            onChange={(e) => exec("hiliteColor", e.target.value)}
            title="Highlight color"
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-1.5 text-xs text-[#11222D]"
          >
            {HIGHLIGHT_COLORS.map((c) => (
              <option key={c.value} value={c.value}>
                HL · {c.label}
              </option>
            ))}
          </select>

          <span className="mx-1 h-5 w-px bg-[#DCE4EA]" />

          {/* Alignment */}
          <button type="button" title="Align Left" aria-label="Align Left" onClick={() => exec("justifyLeft")} className={toolBtn}>
            <AlignLeft className="h-4 w-4" />
          </button>
          <button type="button" title="Align Center" aria-label="Align Center" onClick={() => exec("justifyCenter")} className={toolBtn}>
            <AlignCenter className="h-4 w-4" />
          </button>
          <button type="button" title="Align Right" aria-label="Align Right" onClick={() => exec("justifyRight")} className={toolBtn}>
            <AlignRight className="h-4 w-4" />
          </button>
          <button type="button" title="Justify" aria-label="Justify" onClick={() => exec("justifyFull")} className={toolBtn}>
            <AlignJustify className="h-4 w-4" />
          </button>

          <span className="mx-1 h-5 w-px bg-[#DCE4EA]" />

          {/* Lists & Indent */}
          <button type="button" title="Bulleted List" aria-label="Bulleted List" onClick={() => exec("insertUnorderedList")} className={toolBtn}>
            <List className="h-4 w-4" />
          </button>
          <button type="button" title="Numbered List" aria-label="Numbered List" onClick={() => exec("insertOrderedList")} className={toolBtn}>
            <ListOrdered className="h-4 w-4" />
          </button>
          <button type="button" title="Decrease Indent" aria-label="Decrease Indent" onClick={() => exec("outdent")} className={toolBtn}>
            <Outdent className="h-4 w-4" />
          </button>
          <button type="button" title="Increase Indent" aria-label="Increase Indent" onClick={() => exec("indent")} className={toolBtn}>
            <Indent className="h-4 w-4" />
          </button>

          {/* Line Spacing */}
          <select
            aria-label="Line spacing"
            value={lineHeight}
            onChange={(e) => setLineHeight(e.target.value)}
            title="Line spacing"
            className="h-8 rounded-md border border-[#DCE4EA] bg-white px-1.5 text-xs text-[#11222D]"
          >
            <option value="1.25">1.25× Space</option>
            <option value="1.5">1.5× Space</option>
            <option value="1.65">1.65× Space</option>
            <option value="2.0">2.0× Space</option>
          </select>

          <span className="mx-1 h-5 w-px bg-[#DCE4EA]" />

          {/* Insert Table */}
          <div className="relative">
            <button
              type="button"
              title="Insert Table"
              aria-label="Insert Table"
              onClick={() => {
                setShowTableMenu((v) => !v);
                setShowSymbols(false);
              }}
              className={toolBtn}
            >
              <TableIcon className="h-4 w-4" />
            </button>
            {showTableMenu && (
              <div className="absolute left-0 top-9 z-20 w-40 rounded-lg border border-[#DCE4EA] bg-white p-2 shadow-lg">
                <p className="mb-1.5 text-[11px] font-semibold text-[#70828F]">Insert Table</p>
                {[
                  [2, 2],
                  [3, 3],
                  [4, 2],
                  [4, 3],
                ].map(([r, c]) => (
                  <button
                    key={`${r}x${c}`}
                    type="button"
                    onClick={() => insertTable(r, c)}
                    className="block w-full rounded px-2.5 py-1.5 text-left text-xs font-medium text-[#11222D] hover:bg-[#EAF4F4] hover:text-[#0E6F73]"
                  >
                    {r} × {c} Table
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Horizontal Divider */}
          <button
            type="button"
            title="Insert Horizontal Divider"
            aria-label="Insert Horizontal Divider"
            onClick={() => exec("insertHorizontalRule")}
            className={toolBtn}
          >
            <Minus className="h-4 w-4" />
          </button>

          {/* Clinical Symbols */}
          <div className="relative">
            <button
              type="button"
              title="Insert Clinical Symbol"
              onClick={() => {
                setShowSymbols((v) => !v);
                setShowTableMenu(false);
              }}
              className="inline-flex h-8 items-center rounded-md border border-[#DCE4EA] bg-white px-2 text-xs font-semibold text-[#11222D] hover:bg-[#EAF4F4] hover:text-[#0E6F73]"
            >
              Ω Symbol
            </button>
            {showSymbols && (
              <div className="absolute left-0 top-9 z-20 flex w-48 flex-wrap gap-1 rounded-lg border border-[#DCE4EA] bg-white p-2 shadow-lg">
                {SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => insertSymbol(sym)}
                    className="grid h-8 w-8 place-items-center rounded border border-[#EDF1F4] text-sm font-semibold text-[#11222D] hover:bg-[#EAF4F4] hover:text-[#0E6F73]"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            title="Clear Formatting"
            aria-label="Clear Formatting"
            onClick={() => exec("removeFormat")}
            className={toolBtn}
          >
            <Eraser className="h-4 w-4" />
          </button>

          <button
            type="button"
            title="Find & Replace"
            aria-label="Find and Replace"
            onClick={() => setShowFind((v) => !v)}
            className={`${toolBtn} ${showFind ? "bg-[#EAF4F4] text-[#0E6F73]" : ""}`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            title="Print Document"
            aria-label="Print Document"
            onClick={() => window.print()}
            className={toolBtn}
          >
            <Printer className="h-4 w-4" />
          </button>
        </div>

        {/* Find & Replace Drawer */}
        {showFind && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#DCE4EA] pt-2">
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find text…"
              aria-label="Find text"
              className="h-8 w-44 rounded-md border border-[#C2CFD8] bg-white px-2.5 text-xs"
            />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with…"
              aria-label="Replace with"
              className="h-8 w-44 rounded-md border border-[#C2CFD8] bg-white px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={handleFindReplaceAll}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0E6F73] px-3 text-xs font-semibold text-white hover:bg-[#0A585C]"
            >
              <Replace className="h-3.5 w-3.5" />
              Replace All
            </button>
            <button
              type="button"
              onClick={() => setShowFind(false)}
              aria-label="Close find and replace"
              className="grid h-8 w-8 place-items-center rounded-md text-[#70828F] hover:bg-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* A4 Document Sheet */}
      <div className="bg-[#EEF2F5] p-3 sm:p-6">
        <div
          className="print-paper mx-auto max-w-[800px] rounded-lg border border-[#DCE4EA] bg-white px-6 py-7 shadow-sm sm:px-11 sm:py-9"
          style={{ zoom: `${zoom}%` }}
        >
          {titleSlot}

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Final report document editor"
            onInput={emitChange}
            onBlur={emitChange}
            style={{
              fontFamily,
              fontSize: `${fontSizePt}pt`,
              lineHeight,
            }}
            className="min-h-[480px] text-[#182630] outline-none [&_h2]:mt-4 [&_h2]:mb-1.5 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[#0E6F73] [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-[11.5pt] [&_h3]:font-bold [&_h3]:text-[#0E6F73] [&_h4]:mt-2 [&_h4]:mb-1 [&_h4]:font-semibold [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-1.5 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_hr]:my-4 [&_hr]:border-[#DCE4EA]"
          />
        </div>
      </div>

      {/* MS Word Style Status Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE4EA] bg-[#F8FAFB] px-4 py-2 text-[11px] text-[#485B68]">
        <div className="flex items-center gap-4 font-mono">
          <span>{wordCount} words</span>
          <span>{charCount} characters</span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="editor-zoom" className="text-[#70828F]">
            Zoom
          </label>
          <select
            id="editor-zoom"
            value={zoom}
            onChange={(e) => setZoom(e.target.value)}
            className="rounded border border-[#DCE4EA] bg-white px-1.5 py-0.5 font-mono text-[11px]"
          >
            <option value="90">90%</option>
            <option value="100">100%</option>
            <option value="115">115%</option>
            <option value="125">125%</option>
          </select>
        </div>
      </div>
    </div>
  );
};
