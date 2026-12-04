# KDP Paperback Print Specifications — 7 × 10 in (17.78 × 25.4 cm)

**Prepared:** 4 December 2026 for *Proxmox VE for Beginners* (HTREASURE LTD).
**Labels:** *Verified (KDP)* = stated on a kdp.amazon.com Help page (read via web-search extracts — direct fetch of kdp.amazon.com was not attempted/available in this session); *Verified (secondary)* = third-party guide quoting KDP; *Estimate* = our arithmetic; *Assumption* = unverified.
**Before upload:** re-check every value against the live KDP Help pages and the KDP cover calculator/template generator — KDP revises these tables (most recently with the June 2025 pricing change).

All access dates: 2026-12-04.

---

## 1. Trim size and page-count limits

| Item | Value | Label / source |
|---|---|---|
| Trim | 7 × 10 in (17.78 × 25.4 cm) — a standard KDP trim | Verified (KDP) — "Trim size, bleed and margins", https://kdp.amazon.com/help/topic/GVBQ3CMEQW3W2VL6 ; trim table https://kdp.amazon.com/en_US/help/topic/G201834240 |
| Classification for printing cost | **Large trim** (wider than 6.12 in or taller than 9 in) | Verified (secondary) — usabookstudios.com, kdpbook.io |
| Page range — black ink, white paper | 24–828 | Verified (KDP) trim table (column order inferred from extract; check) |
| Page range — black ink, cream paper | 24–776 | Verified (KDP) trim table (same caveat) |
| Page range — standard colour, white paper | **72–600** | Verified (KDP) trim table (same caveat) |
| Page range — premium colour, white paper | 24–828 | Verified (KDP) trim table (same caveat) |
| Page count rounding | KDP rounds page count up to an even number | Verified (KDP) — margins help page |
| Minimum page count | 24 | Verified (KDP) |

## 2. Bleed

| Item | Value | Label / source |
|---|---|---|
| Bleed amount (interior, if used) | 0.125 in (3.2 mm) on top, bottom and outside edges | Verified (KDP) — GVBQ3CMEQW3W2VL6 (secondary guides concur) |
| Interior page size with bleed | 7.125 × 10.25 in (181 × 260.4 mm) | Estimate: width + 0.125; height + 2 × 0.125 |
| Interior page size without bleed | 7 × 10 in | Verified (KDP) |
| Recommendation | **No bleed** for this book (text, screenshots and diagrams inside margins); simpler, avoids trimming of figures | Assumption (editorial choice) |

## 3. Margins (by page count)

| Page count | Inside (gutter) margin | Outside, top, bottom — no bleed | Outside, top, bottom — with bleed | Label |
|---|---|---|---|---|
| 24–150 | 0.375 in (9.6 mm) | ≥ 0.25 in (6.4 mm) | ≥ 0.375 in (9.6 mm) | Verified (KDP) |
| 151–300 | 0.5 in (12.7 mm) | ≥ 0.25 in | ≥ 0.375 in | Verified (KDP) |
| **301–500** | **0.625 in (15.9 mm)** | ≥ 0.25 in | ≥ 0.375 in | Verified (KDP) |
| 501–700 | 0.75 in (19.1 mm) | ≥ 0.25 in | ≥ 0.375 in | Verified (secondary — Scribd copy of KDP guide; publishing.co.uk) |
| 701–828 | 0.875 in (22.2 mm) | ≥ 0.25 in | ≥ 0.375 in | Verified (secondary) |

Source: https://kdp.amazon.com/help/topic/GVBQ3CMEQW3W2VL6 (via extracts); https://www.scribd.com/document/442651998/KDP-Build-Your-Book ; https://publishing.co.uk/tools/kdp-margin-calculator/

**These are minimums.** For a 7 × 10 technical book a comfortable layout is (Assumption — design recommendation, not a KDP rule):

- ~330 pages: inside 0.75 in, outside 0.625 in, top 0.75 in, bottom 0.75 in.
- ~620 pages: inside 0.875 in, outside 0.625 in, top/bottom 0.75 in.

KDP note: when mirroring margins in Word, do not also enter a separate Gutter value (Verified (KDP) — margins help page).

## 4. Images and figures

| Item | Value | Label / source |
|---|---|---|
| Image resolution | ≥ 300 DPI at printed size; upscaling a small image does not create real resolution | Verified (secondary) — convertimagedpi.com; kdpbook.io; kdpeasy.com. KDP's own figure not observed in this session ⚑ |
| Greyscale interior | Screenshots should be checked for contrast in greyscale; order a proof | Assumption |
| Fonts | Embed all fonts in the print PDF | Assumption (standard KDP PDF practice; confirm on KDP "Paperback submission guidelines") |
| Max usable text block at 7 × 10, 0.75/0.625 margins, no bleed | 5.625 in wide × 8.5 in high | Estimate: 7 − 0.75 − 0.625; 10 − 0.75 − 0.75 |

## 5. Spine width

| Paper | Formula | Label / source |
|---|---|---|
| White (black ink) | **pages × 0.002252 in** (0.0572 mm) | Verified (KDP) — cover help G201953020 |
| Cream | pages × 0.0025 in (0.0635 mm) | Verified (KDP) |
| Colour (premium) | pages × 0.002347 in (0.0596 mm) | Verified (KDP) — listed as "colour paper" |
| Standard colour | **Not confirmed** — one secondary source says 0.002252 (same as white) | Unverified — use KDP cover calculator |

Worked (Estimate):

| Pages | White | Premium colour |
|---|---|---|
| 330 | 0.743 in (18.88 mm) | 0.775 in (19.67 mm) |
| 620 | 1.396 in (35.47 mm) | 1.455 in (36.96 mm) |

Spine text: only on books with **more than 79 pages** (Cover Creator: 80) — Verified (KDP). Keep ≥ 0.0625 in (1.6 mm) clearance between spine text and spine edges — Verified (KDP). Allow 0.0625 in variance either side of each fold line — Verified (KDP).

## 6. Full-wrap cover dimensions

- **Width = bleed + back cover trim width + spine width + front cover trim width + bleed** = 0.125 + 7 + spine + 7 + 0.125 — Verified (KDP) G201953020.
- **Height = bleed + trim height + bleed** = 0.125 + 10 + 0.125 = **10.25 in** — Verified (KDP).
- Safe zone: keep text/important art ≥ 0.25 in (6.4 mm) from the outside cover edges and ≥ 0.125 in inside the trim lines; no front/back text into the spine — Verified (KDP).
- Barcode: KDP places the ISBN barcode lower-right of the back cover; leave a clear area of about **2 × 1.2 in**, ~0.25 in from spine and bottom edge — Verified (secondary — kdpbook.io, coverbynabin.com, foliostudio.app) ⚑.
- Cover PDF images ≥ 300 DPI — Verified (secondary).

Worked (Estimate, white paper):

| Pages | Spine | Full cover width | Height |
|---|---|---|---|
| 330 | 0.743 in | 0.125 + 7 + 0.743 + 7 + 0.125 = **14.993 in (380.8 mm)** | 10.25 in (260.4 mm) |
| 620 | 1.396 in | **15.646 in (397.4 mm)** | 10.25 in |

**Always generate the final template from KDP's cover template tool using the exact final page count.**

## 7. Printing cost (large trim) — for budgeting

| Interior | US (Amazon.com) | UK (Amazon.co.uk) | Label |
|---|---|---|---|
| Black ink, 110–828 pp | $1.00 + $0.017/page | £0.85 + £0.012/page | Verified (secondary) ⚑ |
| Standard colour, 72–600 pp | $1.00 + $0.0402/page | £0.85 + £0.027/page | Verified (secondary) ⚑ |
| Premium colour, 42–828 pp | $1.00 + $0.080/page | £0.85 + £0.0598/page | Verified (secondary) ⚑ |

Sources: https://usabookstudios.com/guides/kdp-print-cost/ ; https://www.bookbloom.io/blog/kdp-print-cost-pricing-guide ; https://kdpbook.io/guides/kdp-premium-color-vs-standard-color ; https://publishing.co.uk/guides/kdp-standard-vs-premium-colour/ ; https://cambric.pub/guides/kdp-printing-cost-guide/ . Official page (KDP Help "Printing cost") not read directly ⚑.

## 8. Royalties

| Channel | Formula | Label / source |
|---|---|---|
| Amazon marketplaces | 60 % × list price − printing cost if list ≥ $9.99 / £7.99 / €9.99; 50 % at or below $9.98 / £7.98 / €9.98 (since 10 June 2025) | Verified (KDP) — https://kdp.amazon.com/en_US/help/topic/G201834330 |
| Expanded Distribution | 40 % × list price − printing cost (paperback only; must be on Amazon.com or .co.uk) | Verified (KDP) — same page |
| VAT | Royalty calculated on VAT-exclusive price; UK printed books zero-rated | Assumption ⚑ |

## 9. Production checklist

- [ ] Final page count fixed → choose margin band (§3).
- [ ] Interior PDF at 7 × 10 in (no bleed) with embedded fonts; images ≥ 300 DPI.
- [ ] Spine width from KDP calculator with final page count; spine text only if > 79 pages (yes).
- [ ] Cover template downloaded from KDP for that page count and paper.
- [ ] Barcode area clear on back cover.
- [ ] Print proof ordered and greyscale screenshots checked.
- [ ] Prices entered and royalty confirmed in KDP Bookshelf calculator (UK and US).
