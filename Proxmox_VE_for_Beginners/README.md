# Proxmox VE for Beginners — HTREASURE LTD publication workspace

*Build a Real Virtualisation Server, from First Install to Backups, Containers and Remote Access* · First Edition · Proxmox VE 9.3 · British English

| Folder | Contents |
|---|---|
| 00_Project_Management | Writer brief, blockers & decisions log |
| 01_Market_Research | Market research report, KDP print specs |
| 02_Book_Planning | HT Lab specification (canonical values), style guide, final TOC and word targets |
| 03_Manuscript | Pandoc Markdown source: front matter, Parts 1–10 (50 chapters), back matter |
| 04_Screenshots | Screenshot register (placeholders → drop captured PNGs here as `<id>.png`) |
| 05_Diagrams | 24 original diagrams: `src/diagrams.py` (editable source) → `svg/`, `png/` |
| 06_Companion_Resources | Checklists, spreadsheets, templates, example configs, safe scripts, lab exercises |
| 07_Assessments | Review-question answers, final assessment key, marking guide, answer sheet |
| 08_Cover_Design | Cover generator, ebook cover, paperback wraps |
| 09_References | Source & reference register |
| 10_Quality_Assurance | Verification register, per-part technical reports, QA reports |
| 11_Marketing | KDP descriptions, keywords, website copy, social posts, email, pricing, author bio template |
| 12–15 | Final DOCX, digital PDF, EPUB (Kindle-compatible), print PDFs |
| 16_Release_Archive | Versioned release archives |
| tools | Build system (`build.py`, `book.lua`, CSS, renderers, registers) |

## Build
```bash
python3 tools/build.py              # PDFs (digital, print colour, print greyscale), DOCX, EPUB
python3 tools/registers.py          # screenshot register, diagram usage, PROGRESS.md
python3 05_Diagrams/src/diagrams.py && node tools/render_svgs.js 05_Diagrams/svg 05_Diagrams/png
python3 08_Cover_Design/make_cover.py ebook
python3 08_Cover_Design/make_cover.py paperback <final-pages> white
```
Requirements: pandoc ≥ 3.1, Node + Playwright Chromium, Python 3 with PyMuPDF, python-docx, openpyxl, bs4; `epubcheck` (pip) + Java for EPUB validation.

**Status: pre-publication draft. Not for release** — see PROGRESS.md and 00_Project_Management/BLOCKERS_AND_DECISIONS.md.
