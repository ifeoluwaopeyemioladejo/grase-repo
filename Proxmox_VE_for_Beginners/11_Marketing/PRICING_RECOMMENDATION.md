# Pricing Recommendation

Full working and sources: `01_Market_Research/MARKET_RESEARCH_REPORT.md` §10 and `01_Market_Research/KDP_PRINT_SPECS.md` §7–8. Prepared 2026-12-04.

## Recommendation

| Format | UK (Amazon.co.uk) | US (Amazon.com) | Notes |
|---|---|---|---|
| **Paperback, 7 × 10 in, black ink on white paper, ~330 pp** | **£24.99** | **$29.99** | EUR marketplaces €27.99 (Assumption) |
| Paperback if final length ≈ 600–620 pp | £29.99 | $34.99 | See page-count risk below |
| **Kindle** | **£9.99** | **$9.99** | Keep within KDP 70 % band (Assumption — confirm) |
| Kindle launch offer (optional, 1–2 weeks) | £4.99 | $4.99 | Stay at or above the 70 % minimum |
| Colour paperback | Not recommended | Not recommended | Print cost too high (below) |

## Why

- **Competitor anchors (Verified, few data points):** self-published Proxmox VE 9 paperbacks seen at $20.00 (Darian) and CA$28.20 (Drakov); Leanpub Proxmox ebooks $18.99–$34.99. Few competitors show any reviews.
- **Positioning:** priced slightly above the self-published cluster to signal depth (≈50 chapters, assessments, companion resources) while staying well below typical enterprise IT book prices (Assumption — not benchmarked this session).
- **Royalty threshold:** list ≥ £7.99 / $9.99 earns 60 % (Verified — KDP Help G201834330).

## Unit economics at ~330 pages (Estimate; cost rates Verified (secondary) — confirm in KDP calculator)

Formula: `royalty = 0.60 × list − (fixed + pages × per-page)`; Expanded Distribution `0.40 × list − print`.

| | UK | US |
|---|---|---|
| Print cost, black ink, large trim | £0.85 + 330 × £0.012 = **£4.81** | $1.00 + 330 × $0.017 = **$6.61** |
| Royalty at recommended price | 0.6 × 24.99 − 4.81 = **£10.18** | 0.6 × 29.99 − 6.61 = **$11.38** |
| Expanded Distribution royalty | 0.4 × 24.99 − 4.81 = **£5.19** | 0.4 × 29.99 − 6.61 = **$5.39** |
| Author copy cost (print cost, excl. shipping/VAT) | ≈ £4.81 | ≈ $6.61 |

Colour comparison (330 pp): standard colour print £9.76 / $14.27; premium colour £20.58 / $27.40. At £24.99 / $29.99 premium colour would yield ≈ −£5.59 / −$9.41 (loss) — **not viable**; standard colour would yield ≈ £5.23 / $3.73.

## Page-count risk

The TOC targets ≈205,000 words; at the planned 330 words per page that is ≈620 pages (Estimate). At 620 pages (black ink): print ≈ £8.29 / $11.54; at £29.99 / $34.99 royalty ≈ £9.70 / $9.45. Standard colour is unavailable above 600 pages at 7 × 10 (Verified (KDP) trim table). **Confirm final page count before setting prices.**

## Actions before publication

1. Enter final page count in KDP Bookshelf → read the printing cost and royalty for UK and US directly.
2. Re-check competitor prices on Amazon UK/US with normal browser access (not possible in this research session).
3. Decide on Expanded Distribution (worth enabling for libraries/training providers at ≥ £24.99).
4. Review prices 90 days after launch against sales and reviews.
