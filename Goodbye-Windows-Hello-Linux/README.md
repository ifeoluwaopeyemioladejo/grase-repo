# Goodbye Windows, Hello Linux — Book Development Project (HTREASURE LTD)

Book 2 of the HTREASURE Practical Computing series. Development workspace for the manuscript, research, testing, design, companion resources and publishing files.

**Start here:** [`01-Project-Planning/Manuscript-Progress-Register.md`](01-Project-Planning/Manuscript-Progress-Register.md) · [`01-Project-Planning/Author-Decisions-Register.md`](01-Project-Planning/Author-Decisions-Register.md) · [`09-Editorial-Review/Publication-Readiness-Report.md`](09-Editorial-Review/Publication-Readiness-Report.md)

## Folder map
| Folder | Contents |
|---|---|
| `01-Project-Planning/` | Proposal and plan, refined TOC, style guide, decisions register, progress register, sample interior layouts |
| `02-Research/` | Research and fact register (with verification dates) |
| `03-Manuscript/` | Markdown source: front matter, Parts 1–6 (Ch01–Ch32), back matter |
| `04-Hardware-Testing/` | Shared testing register (Book 1 and Book 2), methodology, worksheet, placeholder index |
| `05-Screenshots/` | Screenshot production register; Original / Annotated / Print-Ready folders |
| `06-Diagrams/` | Diagram register, draft SVGs, generator script |
| `07-Companion-Resources/` | CR-01 to CR-13 printable resources and extraction script |
| `08-Book-Cover/` | Cover brief and three concepts (SVG and generator) |
| `09-Editorial-Review/` | Review reports, VERIFY register, statistics, build tools |
| `10-Publishing/` | Publication strategy; draft DOCX/EPUB builds; per-format folders |
| `11-Marketing/` | Blurbs, KDP description, keywords, categories, launch plan |
| `12-References/` | Source documents and citations (bibliography lives in the manuscript back matter) |
| `13-Errata-And-Updates/` | Errata and update register |

## Rebuild generated files
```bash
python3 09-Editorial-Review/tools/build_registers.py      # screenshot/diagram/HT/VERIFY registers + statistics
python3 09-Editorial-Review/tools/build_back_matter.py    # glossary + Appendix A
python3 07-Companion-Resources/build_companion.py         # companion checklists from the manuscript
python3 06-Diagrams/source/generate_diagrams.py           # draft diagrams
python3 08-Book-Cover/source/generate_covers.py           # cover concepts
10-Publishing/build/build_manuscript.sh                   # draft DOCX + EPUB (needs pandoc)
```

## Ground rules
Never fabricate test results, screenshots, references, credentials, ISBNs or endorsements. Testing gaps are marked `[TESTING PLACEHOLDER]` and unverified facts `[VERIFY]`. See the style guide.
