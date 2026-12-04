# Print Edition Specification

| Item | Decision | Basis |
|---|---|---|
| Trim | 7 × 10 in, no bleed | Brief (screenshots/diagrams need width); KDP standard trim — see 01_Market_Research/KDP_PRINT_SPECS.md |
| Margins (print PDFs) | inside 0.875 in, outside 0.65 in, top/bottom 0.8 in (mirrored) | Meets KDP minimum for 701–828 pages (0.875 in gutter), so valid for any final length |
| Margins (digital PDF) | 0.65 in symmetric | Screen reading |
| Body type | Bitstream Charter 9.8 pt / 1.38; headings Inter; code DejaVu Sans Mono 7.6 pt | Fonts embedded by Chromium |
| Images | Diagrams are vector SVG (resolution-independent); screenshots to be supplied ≥ 1600 px wide (≈ 300 DPI at 5.4 in) | KDP ≥ 300 DPI |
| Colour edition | `Proxmox_VE_for_Beginners_Print_Colour_7x10.pdf` — **premium colour required if > 600 pages** | KDP: standard colour max 600 pp at 7×10 |
| Greyscale edition | `Proxmox_VE_for_Beginners_Print_Greyscale_7x10.pdf` — greyscale palette, images desaturated | Diagrams designed for greyscale legibility |
| Spine | pages × 0.002252 in (white, B&W) / × 0.002347 in (premium colour) — calculated by `08_Cover_Design/make_cover.py` from the FINAL page count | KDP formula (re-check in KDP cover calculator before upload) |
| Chapter starts | Chapters start on a new page (either side) to save pages; part openers on a new page | Editorial choice |

Build: `python3 tools/build.py` (all), then `python3 08_Cover_Design/make_cover.py paperback <pages> white|colour`.
