// Copies a CV PDF to public/cv/ with every phone-number-like run of digits truly removed (not covered):
// the text is deleted from the page content via MuPDF redactions. Dates like "2023 - 2025" are kept.
// Usage: node scripts/redact-cv.mjs <input.pdf> [output.pdf]
import * as mupdf from "mupdf";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [, , input, output = "public/cv/Ahmad-Hteit-CV.pdf"] = process.argv;
if (!input) throw new Error("usage: node scripts/redact-cv.mjs <input.pdf> [output.pdf]");

const PHONE = /\+?\d[\d\s   ().-]{6,}\d/g;
const YEARS = /^\d{4}\s*[-–]\s*\d{4}$/;

const doc = mupdf.Document.openDocument(readFileSync(input), "application/pdf");
let hits = 0;
for (let p = 0; p < doc.countPages(); p++) {
  const page = doc.loadPage(p);
  const lines = [];
  let cur = { text: "", quads: [] };
  page.toStructuredText("preserve-whitespace").walk({
    beginLine() {
      cur = { text: "", quads: [] };
    },
    onChar(c, _origin, _font, _size, quad) {
      cur.text += c;
      for (let i = 0; i < c.length; i++) cur.quads.push(quad);
    },
    endLine() {
      lines.push(cur);
    },
  });
  let pageHits = 0;
  for (const line of lines) {
    for (const m of line.text.matchAll(PHONE)) {
      if (YEARS.test(m[0].trim())) continue;
      const qs = line.quads.slice(m.index, m.index + m[0].length);
      const xs = qs.flatMap((q) => [q[0], q[2], q[4], q[6]]);
      const ys = qs.flatMap((q) => [q[1], q[3], q[5], q[7]]);
      page.createAnnotation("Redact").setRect([Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1]);
      pageHits++;
    }
  }
  // Also drop tel: links.
  for (const link of page.getLinks()) if (link.getURI().startsWith("tel:")) page.deleteLink(link);
  if (pageHits) page.applyRedactions(false);
  hits += pageHits;
}
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, doc.saveToBuffer("garbage=4,compress").asUint8Array());
console.log(`${input} → ${output} (${hits} phone-like span(s) removed)`);
