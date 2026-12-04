# Blockers, Approvals Required and Decisions Log

Last updated: 2026-12-04

## A. Blockers (prevent publication)

| # | Blocker | Impact | What is needed | Owner |
|---|---|---|---|---|
| B1 | **No authorised Proxmox laboratory access.** The production environment of this project (a cloud container) has no KVM (`/dev/kvm` absent, no VT-x/AMD-V flags), so a nested Proxmox lab could not be built, and no Proxmox host credentials were supplied. | No procedure has been lab-tested; **0 of ~300 screenshots captured** (all are labelled placeholders with capture instructions). | HTREASURE LTD to provide a dedicated lab host (physical, or a VM with nested virtualisation) with management IP and credentials delivered securely — never production systems. Then run the capture/test programme in `10_Quality_Assurance/LAB_TEST_PLAN.md`. | HTREASURE LTD |
| B2 | **Official Proxmox websites unreachable from the build environment** (pve.proxmox.com, www.proxmox.com, forum.proxmox.com blocked by the network policy). | Version-specific facts were checked through search-engine summaries, release coverage and mailing-list archives instead of the official pages. Items marked ⚑ in part reports must be re-checked. | Allow those hosts in the environment, or perform the desk check from a normal workstation. | HTREASURE LTD / editor |
| B3 | **Author identity and biography not supplied.** | Title page, About the Author, marketing bio contain placeholders. | Approved author name, biography facts, photo (optional). | Author |
| B4 | **ISBNs, publisher address, companion download URL** not assigned. | Copyright page placeholders. | Publisher decision (KDP free ISBN vs own ISBN — financial/legal decision). | HTREASURE LTD |
| B5 | **Brand guidelines** not supplied. | Provisional palette (navy #12324f / teal #1f7a7a / amber #c98a00) and fonts used for interior and cover. | Approved logo, colours, fonts. | HTREASURE LTD |

## B. Decisions requiring approval

| # | Decision | Recommendation | Notes |
|---|---|---|---|
| D1 | **Book length.** Drafted manuscript ≈ 250,000 words → ≈ 750 typeset pages at 7×10 (target in brief: 200–300, "more where justified"; editorial estimate 330). | Options: (a) publish as one large reference (≈ 750 pp, B&W only — standard colour max is 600 pp; premium colour very expensive); (b) **edit down to ≈ 450–500 pp** by trimming overlap (Ch 46 projects restate chapters; FAQ 48 is ≈ 14k words; several chapters 40–70 % over target); (c) **split into two volumes** aligned with the proposed series (Vol 1: Parts 1–6 "Build"; Vol 2: Parts 7–10 "Protect and Scale"). | Recommendation: (b) or (c). Do not pad; do not cut safety content. |
| D2 | Colour paperback | Only viable as premium colour; at > 600 pp print cost alone exceeds typical retail price — see 01_Market_Research/PRICING_RECOMMENDATION.md. | Recommend B&W paperback + colour PDF/ebook. |
| D3 | Title differentiation | At least three existing titles use "Proxmox VE for Beginners" (market report). Keep subtitle/series branding prominent or consider a distinct main title. | Commercial decision. |
| D4 | Companion repository publication (github.com/HTREASURE-LTD/proxmox-ve-for-beginners) | Prepared locally in `06_Companion_Resources/`; **not published**. | Needs approval per brief. |
| D5 | Dedication | Placeholder page; remove if none. | Author. |

## C. Editorial decisions already taken (reversible)

- Teaching version Proxmox VE 9.3 (released 25 Nov 2026; PVE 8 EOL Aug 2026); PBS 4.x (4.2 latest found).
- 7 × 10 in trim, no bleed; mirrored margins 0.875 in inside / 0.65 in outside (valid up to 828 pp).
- Chapters start on a new page, either side (saves pages); Part Ten extended to hold chapters 46–50.
- Example NIC names `eno1`/`eno2`; internal domain `htlab.internal`; public `example.com`; public IP 203.0.113.10.
- Spare 1 TB disk added to the reference hardware for `data-hdd` (Chapter 10 consistency).
- Index generated automatically from a curated term list (`tools/index_terms.txt`) — requires human editorial review before print.
- Kindle: KDP accepts EPUB directly; the EPUB is the Kindle package (no MOBI).
