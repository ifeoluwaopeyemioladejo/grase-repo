# Publication Strategy and Platform Requirements

**Status:** Planning. The platform requirements below are recorded from established knowledge and **must be re-verified against each platform's current help pages before final files are produced** (Research Register section E). No file in `10-Publishing/` is print-ready yet.

## 1. Editions and identifiers
| Edition | Platform(s) | Identifier | Interior | Notes |
|---|---|---|---|---|
| Paperback B&W | KDP Print + IngramSpark | Own ISBN (PB-BW) | Greyscale PDF, white or cream paper | Main print edition |
| Paperback colour | KDP Print (+ IngramSpark optional) | Own ISBN (PB-COL) | Colour PDF | Optional (AD-04): unit cost at ~300+ pages |
| Hardcover | KDP Hardcover and/or IngramSpark case laminate | Own ISBN (HC) | Same interior as B&W, separate PDF if margins differ | |
| Kindle | KDP | ASIN | Reflowable (EPUB upload) | |
| EPUB | IngramSpark / aggregator / direct | Own ISBN (EPUB) | Reflowable EPUB 3, validated with EPUBCheck | |
| PDF | Direct sale (htreasure.com) | Own ISBN (PDF) optional | Tagged, bookmarked PDF | Consider watermarking |
| Editable manuscript | Internal | — | DOCX (pandoc build) | `10-Publishing/*.docx` |

**Do not** use KDP's free ISBN for any edition that HTREASURE LTD will also distribute elsewhere. Use HTREASURE LTD as the imprint name consistently. If the same print ISBN goes to IngramSpark, turn off KDP Expanded Distribution for it.

## 2. Interior specification (proposed)
- Trim 7 × 10 in [VERIFY availability per format on KDP and IngramSpark — R-E01].
- Margins (proposed, to be checked against the platform minimums for the final page count): inside 0.875 in, outside 0.625 in, top 0.75 in, bottom 0.8 in. No bleed on interior pages unless full-bleed images are used.
- Body 10.5 pt serif, 1.45 leading; headings sans-serif; code 8.8 pt monospace. Callouts styled as in `01-Project-Planning/Sample-Interior-Layouts/`.
- Images at 300 dpi at final size; screenshots converted and checked in greyscale for the B&W edition; line art as vector PDF/SVG.
- Fonts embedded; PDF/X-1a or PDF/X-4 (IngramSpark) [VERIFY]; KDP accepts a standard print PDF with embedded fonts [VERIFY].

## 3. Production pipeline (recommended)
1. Markdown (source of truth) → pandoc → DOCX for copy-editing (tracked changes) → edits merged back into Markdown.
2. Layout: either (a) a professional typesetter in InDesign/Affinity Publisher working from the edited DOCX, or (b) a scripted pipeline (pandoc → LaTeX or HTML/CSS paged media → PDF). Option (a) is recommended for the first edition because of the screenshots, callouts and index.
3. eBook: EPUB 3 from the final text, with alt text, and validated with EPUBCheck. Kindle Previewer check before KDP upload.
4. Covers: generate each wrap from the platform's own template for the final page count and paper.

## 4. Compliance checklist (pre-upload)
- [ ] AI-generated content disclosure answered accurately on KDP (AD-08); content statement in front matter.
- [ ] Trademark notice present; no logos; no implied endorsement.
- [ ] All screenshots genuine (Screenshot Register status = Print-ready); no personal data visible.
- [ ] All [VERIFY] tags resolved; Research Register re-checked within 30 days of upload.
- [ ] Legal deposit copy to the British Library within one month of publication (R-E05).
- [ ] ISBNs registered with Nielsen (UK) with correct metadata per format.
- [ ] Price set per marketplace (AD-05).
- [ ] Companion page live before launch (AD-10).

## 5. HTREASURE.com companion page (proposal)
**Proposed URL:** `https://htreasure.com/goodbye-windows-hello-linux/` (placeholder — AD-10)

Sections:
1. About the book (formats, retailers, sample chapter PDF — Chapter 1).
2. **Free downloads:** CR-01 to CR-13 as PDF (print-friendly A4 and US Letter) plus editable DOCX/ODT versions.
3. **Official download links** (CR-10), maintained.
4. **Errata and update notices** (CR-12): a public table, newest first, with dates.
5. **Hardware test results** shared with Book 1: device, Linux version and date, published only when verified.
6. Contact / report an error form (GDPR notice; no tracking beyond what is needed).
7. Optional newsletter sign-up for update notices (explicit consent, no pre-ticked boxes).

No downloadable scripts are offered at present. If any are added later, each must be documented, security-reviewed, tested on the stated Mint version and published with a SHA-256 checksum.
