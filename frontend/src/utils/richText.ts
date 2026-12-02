const HEADING_REGEX =
  /^(EXAMINATION|STUDY|CLINICAL\s+HISTORY|INDICATION|TECHNIQUE|COMPARISON|FINDINGS|IMPRESSION|CONCLUSION|RECOMMENDATION|NOTE|ADDENDUM)\s*:?$/i;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Convert plain structured radiology text into clean rich HTML paragraphs/headings.
 */
export function plainTextToRichHtml(text: string): string {
  if (!text.trim()) return "<p><br></p>";
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: string[] = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      blocks.push("<p><br></p>");
      continue;
    }
    if (
      HEADING_REGEX.test(trimmed) ||
      (trimmed.endsWith(":") && trimmed.length <= 42 && trimmed === trimmed.toUpperCase())
    ) {
      blocks.push(
        `<h3 style="color:#0E6F73;font-weight:700;margin:10px 0 4px 0;">${escapeHtml(trimmed)}</h3>`
      );
    } else if (/^EXAMINATION:/i.test(trimmed)) {
      blocks.push(`<p style="font-weight:700;margin:0 0 6px 0;">${escapeHtml(trimmed)}</p>`);
    } else {
      blocks.push(`<p style="margin:0 0 6px 0;">${escapeHtml(raw)}</p>`);
    }
  }
  return blocks.join("");
}

/**
 * Extract clean plain text from rich HTML (for section checks, word count, and backend storage).
 */
export function richHtmlToPlainText(html: string): string {
  if (!html) return "";
  const container = document.createElement("div");
  container.innerHTML = html;

  const lines: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === "table") {
      const rows = Array.from(el.querySelectorAll("tr"));
      for (const r of rows) {
        const cells = Array.from(r.querySelectorAll("th,td")).map((c) =>
          (c.textContent ?? "").trim()
        );
        lines.push(cells.join(" | "));
      }
      return;
    }
    if (tag === "ul" || tag === "ol") {
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === "li");
      items.forEach((li, idx) => {
        const prefix = tag === "ol" ? `${idx + 1}. ` : "• ";
        lines.push(prefix + (li.textContent ?? "").trim());
      });
      return;
    }
    if (tag === "hr") {
      lines.push("---");
      return;
    }
    if (["p", "h1", "h2", "h3", "h4", "div", "blockquote"].includes(tag)) {
      const hasBlockChildren = Array.from(el.children).some((c) =>
        ["p", "div", "h1", "h2", "h3", "h4", "ul", "ol", "table", "hr"].includes(
          c.tagName.toLowerCase()
        )
      );
      if (hasBlockChildren) {
        Array.from(el.childNodes).forEach(walk);
      } else {
        const txt = (el.textContent ?? "").replace(/\u00a0/g, " ").trimEnd();
        lines.push(txt);
      }
      return;
    }
    Array.from(el.childNodes).forEach(walk);
  };

  Array.from(container.childNodes).forEach(walk);
  if (lines.length === 0) {
    return (container.textContent ?? "").trim();
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
