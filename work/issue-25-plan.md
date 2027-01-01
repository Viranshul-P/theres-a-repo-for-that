# Plan for Issue #25: Make a tool that blacks out text in a PDF for good

> **Status:** Draft plan for maintainer approval (`Hard` label — "Comment your plan first"). No implementation files in `public/made/` or `tools/` have been created or edited yet.

## Summary & Recommended Route

I checked existing free, open-source PDF redaction tools first (per the issue) and verified how they work in source code, along with this repo's security policy and duplicate-repo rules.

**Recommendation:** Ask the maintainer to confirm **Option A** (build the self-contained single-file tool in `public/made/redact-pdf/index.html` + `tools/redact-pdf.json`) **or** **Option B** (write up an existing tool — either extending `tools/stirling-pdf.json` or adding `tools/bentopdf.json` after independent synthetic-PDF verification).

- If the maintainer wants a guaranteed zero-overlay, zero-upload tool that meets every literal checkbox (`public/made/redact-pdf/`, `tools/redact-pdf.json`, phone + keyboard support, works offline in one file), **Option A** is the cleanest match.
- If the maintainer prefers avoiding a ~1.7 MB inline HTML file and wants to rely on an existing tool instead, **Option B** avoids vendoring PDF.js, though it comes with trade-offs documented below (including the `tools/redact-pdf.json` vs `tools/stirling-pdf.json` conflict).

---

## Findings from Existing Open-Source Tools

| Tool | Repo & License | Maintained | Redaction method (verified) | Why / trade-off |
| --- | --- | --- | --- | --- |
| **Stirling PDF** | `Stirling-Tools/Stirling-PDF` (MIT core; proprietary carve-outs in `app/proprietary/`, `app/saas/`, `engine/`) | Yes (100k+ stars, pushed `2027-01-01`) | Verified in `RedactController.java`: `/auto-redact` and `/redact-execute` use `JPDFium PdfRedactor` with `removeContent(true)`, `redactMetadata(true)`, optional full-page rasterization (`convertPDFToImage=true` / `IMAGE_FINALIZE`), and verification-failure rejection. | **Already in `tools/stirling-pdf.json`.** `test/tools.test.ts` fails if two files share a `repo` ("lists every GitHub project once"), so it cannot be added again as `tools/redact-pdf.json` without changing the test/dedupe design. Desktop/self-hosted only (no simple browser tool for nontechnical users on a phone). |
| **BentoPDF** | `alam00000/bentopdf` (`AGPL-3.0`) | Yes (16.9k stars, pushed `2026-12-30`) | **Mixed in repo:** legacy `src/js/logic/redact.ts` literally draws black rectangles via `page.drawRectangle({ color: rgb(0, 0, 0) })`. Newer `src/pages/edit-pdf.html` uses PDFium compiled to WebAssembly (`bentopdf-pdfium`) client-side and states applying a redaction removes underlying content, metadata, comments, and attachments on download. | Not yet in `tools/` (no duplicate-repo conflict). However, the live `bentopdf.com/edit-pdf` flow has **not yet been verified** with a synthetic `SECRET-TEST-7391` extraction check, and its filename would normally be `tools/bentopdf.json` rather than `tools/redact-pdf.json`. |
| **KillerPDF** | `SteveTheKiller/KillerPDF` (`GPL-3.0`) | Yes (4.8k stars, pushed `2026-12-29`) | README & site describe area/search/pattern redaction removing underlying text streams with verification before saving. | Windows, Linux, and Android only (no Mac, iPhone, or browser). Already present in `data/github.json`. |
| **CoverUP** | `digidigital/CoverUP` (`GPL-3.0`) | Moderate (72 stars, pushed `2026-01-18`) | README states it converts PDF pages into images after drawing bars so underlying text and invisible layers cannot be copied. | Desktop app (Snap / pip / Windows installer); smaller adoption and no phone/browser workflow. |
| **LocalDoc** | `liuguowei4/LocalDoc` (`MIT`) | Active (505 stars, pushed `2027-01-01`) | Offline HTML bundle (desktop Chrome/Edge) with OCR and batch redaction. | Requires downloading/extracting a portable ZIP with bundled OCR models; targets desktop Chrome/Edge rather than phones or a single hosted page. |

*(Unlicensed / cloned repos such as `xodo-pdf-tanomar`, `updf-ravelin`, and `acrobat-pro-fabeven` were excluded as untrustworthy.)*

---

## Option A (Proposed Custom Tool): `public/made/redact-pdf/index.html`

### 1. Security policy & iframe constraints (verified in repo)
- Host iframe (`src/pages/ToolPage.tsx`):
  ```html
  sandbox="allow-scripts allow-downloads" allow="clipboard-write" referrerPolicy="no-referrer"
  ```
- Required CSP (`public/made/collect-emails/index.html`, enforced verbatim by `test/tools.test.ts`):
  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; media-src blob: data:; form-action 'none'">
  ```
- Consequences:
  - **No network requests** (`connect-src` falls back to `'none'`).
  - **No external scripts, fonts, styles, or CDNs.**
  - **No Web Workers** (`worker-src` falls back to `'none'`).
  - **No WebAssembly compilation** (`wasm-unsafe-eval` is absent).
  - **No `eval` / `new Function`** (`unsafe-eval` is absent).

### 2. Why redaction is real (never an overlay)
Instead of modifying or placing rectangles over the original PDF objects, the tool **discards the original PDF entirely**:
1. Parse and render each page of the input PDF onto an offscreen `<canvas>` bitmap.
2. Composite user-selected **100% opaque solid rectangles** (black by default; optional white) directly onto the page bitmap pixels (with full integer-pixel rounding + a small safety margin so antialiased edge fringes around glyphs are completely overwritten).
3. Encode **only the flattened raster canvas** (JPEG quality ~0.92 or PNG for crisp monochrome/line art — no alpha channel, always flattened onto an opaque white background before encoding).
4. Generate a **brand-new PDF 1.4 file** containing *only* one image XObject per page and minimal `/Page`, `/Pages`, `/Catalog`, `/XObject`, and `/Info` (empty/no original title/author/creator/XMP) structures.
5. Zero text operators, zero original fonts, zero annotations, zero bookmarks, zero form fields, zero comments, zero embedded attachments, zero XMP metadata, and zero original incremental updates are ever copied into the output file.

**Honest limitation to display prominently in the UI:**
- Redacted text is removed as data, *but* output is image-only (larger file size, not searchable/selectable).
- Warn users clearly: **"Redaction is permanent and removes text searchability. Always open the saved file and check every page (and try selecting/copying text) before sharing it. This tool is not certified for legal or compliance filings."**

### 3. Single-file PDF import / render / export mechanism (no network)
Writing a full spec-compliant PDF renderer from scratch in vanilla JS is unsafe for real-world PDFs (Flate/LZW/ASCII85/CCITT/JBIG2 streams, subset/CID/Type0 fonts, CMaps, vector clipping paths, transparency groups, shading, Form XObjects). Instead:

- **PDF reading & rasterization (vendored inline):** Bundle pinned `pdfjs-dist` (`4.10.38`, **Apache-2.0**, upstream `mozilla/pdf.js`) **inline** inside `public/made/redact-pdf/index.html` — configured for **single-threaded main-thread execution** (`globalThis.pdfjsWorker` fake-worker mode so zero Web Worker is spawned), `isEvalSupported: false`, no WASM decoders, and no external `cMapUrl` / `standardFontDataUrl` fetches.
  - Measured sizes (checked directly against unpkg):
    - `pdf.min.mjs`: **344 KB raw (~97 KB gzipped)**
    - `pdf.worker.min.mjs`: **1,344 KB raw (~394 KB gzipped)**
    - Total inline JS: **~1.7 MB raw (~491 KB gzipped)** (comparable to `data/github.json`, which is ~1.88 MB raw / ~606 KB gzipped).
  - **Full dependency disclosure:** Although `package.json` is unchanged, bundling `pdfjs-dist` inline *is* vendoring a third-party library inside `public/made/redact-pdf/index.html`. Its exact version, upstream URL, and Apache-2.0 license notice will be included in an HTML comment and in the PR description.
- **PDF export (custom pure-JS writer, no `pdf-lib` needed):** A minimal (~150-line) pure-JS PDF 1.4 writer that embeds each flattened JPEG (`DCTDecode`, `DeviceRGB`) directly into a fresh PDF with exact page dimensions in points (72 pt/in), valid xref byte offsets, no original objects/metadata, and triggers download via a `Blob` URL (`allow-downloads` in the iframe sandbox).
- **Pre-approval spike check:** Before writing the full UI, confirm in headless Chromium under the **exact** repo CSP and `sandbox="allow-scripts allow-downloads"` that `pdfjs-dist@4.10.38` renders a synthetic PDF with zero CSP violations, zero Worker errors, and zero `eval`/WASM errors. If `4.10.38` triggers any CSP error, evaluate an older/configured pure-JS build or fall back to **Option B** rather than relaxing the CSP.

### 4. Resolution, limits, UX, and failure handling
- **Render resolution:** Default **150 DPI** (`scale = 150 / 72 ≈ 2.083`), optional choice between **120 DPI (smaller file)**, **150 DPI (balanced)**, and **200 DPI (sharper)**.
- **Memory & size safety limits:**
  - Input file size cap warning/guard (e.g., reject > 50 MB or warn > 20 MB on mobile).
  - Page count limit (e.g., warn > 25 pages; cap per-page canvas dimensions at e.g. `4096 × 4096` px to avoid crashing phone tabs).
  - Process one page at a time during export and release canvas buffers (`width = 0; height = 0`) between pages.
- **Keyboard & phone accessibility:**
  - Drag to draw a redaction box with pointer events (works for mouse, touch, and stylus; `touch-action: none` on the active drawing canvas with a toggleable "Scroll / Draw boxes" mode on phones so users don't get trapped scrolling).
  - Full keyboard workflow: `Tab` through controls, labeled numeric inputs or arrow-key box placement/nudge + resize (`Shift+Arrow` for larger steps) and `Delete`/`Undo` button, **Add box by coordinates** / keyboard-moveable active box, clear page Previous/Next buttons, visible focus outlines, `role="status"` live region announcing box count, page number, progress, and errors.
  - Responsive single-column layout tested at 390px mobile width.
- **Input validation & failure handling:**
  - Check `%PDF-` header magic bytes and `.pdf` MIME/extension; reject non-PDFs cleanly.
  - Handle password-protected/encrypted, corrupted, or unreadable PDFs with a plain-language error and **never** emit a partial or falsely successful download.
  - Handle empty redaction lists with a confirmation prompt (Wait: flattening all pages with zero boxes is also valid to strip hidden text/metadata, so label clearly: *"0 boxes added — save flattened copy?"*).
  - Use safe DOM APIs only (`textContent`, `createElement`); no `innerHTML` with untrusted PDF text/filenames.

### 5. Verification plan (synthetic PDF only)
1. Generate a synthetic multi-page PDF containing a distinctive marker string such as `SECRET-TEST-7391`, unredacted readable text, PDF metadata (`Author: Secret Test Author`), and an embedded test annotation.
2. Open the actual `tools/redact-pdf` page (inside the real sandboxed iframe with exact CSP) in Chromium and verify:
   - zero console errors, zero CSP violations, zero network requests;
   - keyboard-only box creation/move/delete/export works;
   - mobile viewport (390×844) layout and touch/scroll controls work cleanly;
   - warning text to inspect the output is prominently visible.
3. Redact `SECRET-TEST-7391`, export the new PDF, and verify:
   - **Independent text extraction:** Extract text using Python/PDF parser (and inspect raw PDF bytes + compressed streams after inflating with `zlib`!) confirming `SECRET-TEST-7391` and `Secret Test Author` appear **nowhere** in the output bytes or extracted text.
   - **Separate viewer check:** Render/open the output PDF in Chromium's built-in PDF viewer (and macOS Preview / QuickLook check if available) — verify redacted region is solid and opaque, unredacted text remains legible, and copying/selecting text yields nothing.
   - **Negative tests:** Verify corrupt file, non-PDF file, and malformed input show clear errors without offering a partial download.
4. Run `npm run check`, `npm run build`, verify `dist/tool/redact-pdf/` and `dist/made/redact-pdf/index.html` exist, and verify plain-language searches like `"black out text in a PDF"` find `tools/redact-pdf.json`.

---

## Ambiguity / Conflict to Resolve Before Starting

1. **`tools/redact-pdf.json` vs `tools/stirling-pdf.json`:**
   - Issue #25 lists `tools/redact-pdf.json` in "Done when", AND also says *"Look for an existing free tool first. If a good one exists, write that one up instead: it counts just the same."*
   - Because `test/tools.test.ts` rejects two files with the same `"repo"`, **Stirling PDF** cannot have both `tools/stirling-pdf.json` and `tools/redact-pdf.json`. If the maintainer prefers Stirling PDF, we would extend `tools/stirling-pdf.json` instead of creating `tools/redact-pdf.json` (and note the filename deviation).
2. **Inline vendoring size (~1.7 MB raw / ~491 KB gzipped):**
   - Confirm the maintainer is comfortable bundling pinned `pdfjs-dist@4.10.38` (Apache-2.0) inline inside `public/made/redact-pdf/index.html` so the single-file tool can render real PDFs with zero network requests and no CSP relaxation.
3. **If preferring Option B (no custom HTML):**
   - Ask whether the maintainer prefers:
     - **B1:** Extend existing `tools/stirling-pdf.json` with redaction `solves` queries + verified `convertPDFToImage` steps, OR
     - **B2:** Add `tools/bentopdf.json` (after running a real synthetic `SECRET-TEST-7391` verification test against `bentopdf.com/edit-pdf` to prove its PDFium path truly removes content).

---

## Next Step

Wait for maintainer approval on issue #25 before creating `public/made/redact-pdf/index.html` or editing `tools/`. (Do **not** post this plan to GitHub automatically — the user will review and comment it manually.)
