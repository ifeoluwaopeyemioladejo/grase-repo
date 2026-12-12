# Manuscript Progress Register

**Persistent record for continuing work across sessions.** Update this file at the end of every working session. Start a new session by reading: this file → `Author-Decisions-Register.md` → `CHANGELOG.md` → `../09-Editorial-Review/Editorial-Review-Report-01.md`.

Last updated: **12 December 2026** (session 1)

## Stage key
`Not started` → `First draft` → `Tech-reviewed` → `Tested (virtual)` → `Tested (physical)` → `Copy-edited` → `Proofed` → `Final`

## Chapters
Word counts and placeholder counts: `../09-Editorial-Review/Manuscript-Statistics.md` (regenerate with `python3 09-Editorial-Review/tools/build_registers.py`).

| Ch | Title | Stage | Blocking items |
|---|---|---|---|
| 1 | Is It Time to Say Goodbye to Windows? | First draft | ESU 2027 primary source |
| 2 | What Exactly Is Linux? | First draft | — |
| 3 | Windows Versus Linux | First draft | HT-03 comparison data |
| 4 | Choosing the Right Linux Distribution | First draft | Other distros' requirements (VERIFY) |
| 5 | Is Your Computer Ready for Linux? | First draft | Live-session command captures |
| 6 | Backing Up Everything Before You Begin | First draft | Windows tool availability (VERIFY) |
| 7 | Downloading Linux Safely | First draft | Mint 27 ISO name, key fingerprint |
| 8 | Creating a Bootable Linux USB Drive | First draft | Rufus/Etcher/Ventoy screenshots |
| 9 | Trying Linux Without Installing It | First draft | Mint 27 stable live menu |
| 10 | Installing Linux Mint | First draft | **Mint 27 stable installer — rewrite labels after testing** |
| 11 | Keeping Windows and Linux Together | First draft | **Mint 27 stable: "install alongside" present?** TP-03 |
| 12 | Installing Linux on Unusual and Older Computers | First draft | HT-12-1…9 real devices |
| 13 | Your First Day With Linux | First draft | Mint 27 defaults (lock key, applets) |
| 14 | Understanding Files and Folders | First draft | — |
| 15 | Installing and Removing Software | First draft | Software Manager labels |
| 16 | Replacing Your Favourite Windows Applications | First draft | HT-16-A Office round-trip |
| 17 | Browsing, Email and Online Services | First draft | Thunderbird/Online Accounts checks |
| 18 | Office Work, Education and Productivity | First draft | LibreOffice version labels |
| 19 | Photographs, Music and Video | First draft | Default apps (VERIFY ×11) |
| 20 | Gaming on Linux | First draft | Anti-cheat examples (AD-14) |
| 21 | Learning the Linux Terminal | First draft | Run all commands (sudo-rs behaviour) |
| 22 | Running Windows Applications on Linux | First draft | VirtualBox/KVM VM test |
| 23 | Connecting Printers, Scanners and Other Devices | First draft | HT-23 peripheral matrix |
| 24 | Networking and File Sharing | First draft | HT-24 SMB tests |
| 25 | Security, Privacy and System Updates | First draft | Firewall default, telemetry claim |
| 26 | Backups and Disaster Recovery | First draft | Timeshift/mintbackup in Mint 27 |
| 27 | Making Linux Look and Feel Like Windows | First draft | Theme/shortcut labels |
| 28 | Improving Performance on Older Computers | First draft | HT-28 measurements |
| 29 | Solving Common Linux Problems | First draft | HT-29-b command check |
| 30 | Returning to Windows If Linux Is Not Right for You | First draft | HT-30 tests |
| 31 | Your First 30 Days With Linux | First draft | — |
| 32 | What Comes Next? | First draft | AD-12 other titles |

## Front and back matter
| Item | Stage | Notes |
|---|---|---|
| Title, copyright, trademarks, disclaimer | First draft | ISBNs, company details, content statement (AD-06, AD-08) |
| Preface, How to use, Conventions | First draft | Author to personalise and sign |
| Dedication, Acknowledgements | Placeholder | AD-13 |
| Contents, lists of figures and tables | Generated at layout | |
| Appendix A (commands), Appendix B (links) | Generated | Rebuild with `build_back_matter.py` |
| Glossary (213 terms) | Generated draft | Harmonise duplicates |
| Bibliography | Draft | † entries to check |
| About the author / series / index | Placeholder | AD-03, AD-12; index at layout |

## Phase 1 deliverables
| Deliverable | File | Status |
|---|---|---|
| Book proposal and project plan | `Book-Proposal-and-Project-Plan.md` | Done (v1) |
| Refined TOC and word allocation | `Refined-TOC-and-Word-Allocation.md` | Done (v1) |
| Style guide | `Style-Guide.md` | Done (v1.0) |
| Research register | `../02-Research/Research-Register.md` | Done (v1); keep updating |
| Hardware testing register, methodology, worksheet | `../04-Hardware-Testing/` | Done; no tests run |
| Screenshot production register (173 entries) | `../05-Screenshots/Screenshot-Register.md` | Generated; 0 captured |
| Diagram register (36) + 11 draft SVGs | `../06-Diagrams/` | 11 drafted, 25 to draw |
| Sample interior layouts | `Sample-Interior-Layouts/` | Done (HTML/PDF/PNG) |
| Three cover concepts | `../08-Book-Cover/` | Done (drafts) — AD-09 |
| Publication strategy | `../10-Publishing/Publication-Strategy-and-Platform-Requirements.md` | Done (v1) |
| Marketing pack | `../11-Marketing/Marketing-Pack.md` | Draft |
| Companion resources CR-01–13 | `../07-Companion-Resources/` | Drafts (Markdown) |

## Next session — recommended order
1. Record the author's decisions (AD-01 to AD-14).
2. When Mint 27 stable is released: update R-B03–R-B06, test the installer in VM-01, and revise Chapters 9–11 (clearing their [VERIFY] tags).
3. Clear the Research Register "facts not in register" list (Editorial Review §3.1.2).
4. Run all terminal commands in a Mint 27 VM and replace the "example output" blocks where useful.
5. Start the physical testing programme (TP-01 first, on DEV-07).
6. Draw the remaining 25 diagrams.
7. Technical review by a qualified Linux technician.
