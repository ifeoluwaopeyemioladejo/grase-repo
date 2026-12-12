# Cover Design Brief and Concepts

**Status:** Three draft concepts for review (AD-09). These are **layout concepts, not final artwork**. Final print covers must not be produced until the final page count, paper type and platform are confirmed (spine width depends on all three).

Source files: `source/generate_covers.py` → `Cover-Concept-A_Open-Door.svg`, `Cover-Concept-B_Command-Line.svg`, `Cover-Concept-C_New-Life.svg` (1400 × 2000 px = 7 × 10 in at 200 px/in; final art must be 300 dpi + bleed).

## 1. Design requirements
- Communicate the move *from* Windows *to* Linux without any Microsoft, Linux Mint, Ubuntu or Tux imagery, and no four-pane window motif that could be confused with the Windows logo.
- Legible at Amazon thumbnail size (≈ 160 px tall): title words "Goodbye Windows" and "Hello Linux" must read at that size.
- Series consistency with Book 1 *Don't Throw Away Your Old Laptop* — **match Book 1's typeface, publisher mark position and spine layout** (Book 1 cover files to be supplied by author).
- No implied endorsement. No stock photography unless licence is recorded in `Cover-Licence-Log.md`.

## 2. Concepts

### Concept A – The Open Door (recommended)
Dark navy cover, an open doorway spilling warm amber light; a small figure carrying a laptop walks through. Strap line: *"Your computer still has years left in it."*
- **Strengths:** instantly readable metaphor (leaving / arriving), strong thumbnail contrast, warm and non-technical — suits beginners and retired readers.
- **Risks:** door metaphors are common; needs a distinctive illustrator's finish.

### Concept B – The Command Line
Cream background, a terminal window reading `goodbye windows` … `Backing up... verified.` … `hello linux`.
- **Strengths:** clever, signals "technical credibility", echoes the book's safety-first method (backup, verify).
- **Risks:** a terminal may intimidate the core beginner audience; window-control dots resemble macOS styling.

### Concept C – New Life
Teal-to-sunrise gradient, an older laptop silhouetted against a rising sun, screen showing `$ hello_`. Series line: *"Book 2 of the HTREASURE Practical Computing series."*
- **Strengths:** strongest link to Book 1's sustainability theme; hopeful tone.
- **Risks:** sunrise imagery is generic; must not resemble any distribution's branding.

## 3. Back cover (all concepts)
Layout top to bottom:
1. Headline: **Windows 10 support has ended. Your computer doesn't have to.**
2. Blurb (see `11-Marketing/Marketing-Pack.md`, back-cover blurb, ~150 words).
3. "Inside you'll learn how to:" — six bullets.
4. Author biography (40–60 words) [placeholder — no invented credentials].
5. Category line: *Computers / Operating Systems / Linux*.
6. Price and barcode area: 2 × 1.2 in, white box, bottom right, per platform template (KDP places barcode automatically if area left clear; IngramSpark requires barcode in file or generated).
7. Publisher mark and htreasure.com.

## 4. Spine
- Title (one line), author surname, HTREASURE LTD mark; top-to-bottom reading direction (UK/US convention).
- **Spine width: TBD.** Approximate guide only: KDP B&W white paper ≈ 0.002252 in per page; cream ≈ 0.0025 in; colour ≈ 0.002347 in [VERIFY R-E01]. Example: 320 pages white ≈ 0.72 in. Text on spine only if ≥ 79 pages (KDP).
- Keep 0.0625 in clear either side of spine text.

## 5. Formats to produce at final stage
| Item | Size / spec | Status |
|---|---|---|
| Paperback wrap (B&W) | KDP/IngramSpark template for final page count, 0.125 in bleed, CMYK PDF | Waiting on page count |
| Paperback wrap (colour) | Same; different spine width | Waiting (AD-04) |
| Hardcover case laminate | Platform template (wrap allowance and hinge) | Waiting |
| eBook cover | 1600 × 2560 px (KDP ideal), RGB JPEG | Can be produced after AD-09 |
| Paperback & hardcover mock-ups | 3D renders from final art | After final art |
| Website banner | 1920 × 600 px; 1200 × 628 px social share | After AD-09 |
| Social graphics | 1080 × 1080, 1080 × 1350, 1080 × 1920 | After AD-09 |

## 6. Trademark and licensing checklist
- [ ] No third-party logos or trade dress.
- [ ] "Windows" and "Linux" used as descriptive words in the title; trademark notice on copyright page.
- [ ] All fonts licensed for commercial print and eBook embedding (DejaVu used in drafts is free; final fonts to be confirmed).
- [ ] Any illustration or stock image: licence, source, date recorded.
- [ ] Mock-up templates: commercial-use licence recorded.
