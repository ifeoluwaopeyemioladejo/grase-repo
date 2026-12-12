# Editorial Style Guide

**Book:** *Goodbye Windows, Hello Linux* — HTREASURE LTD
**Status:** Version 1.0 — applies to every manuscript file, checklist and companion resource.

This guide is binding for all contributors (human or AI-assisted). Where this guide and a chapter disagree, the chapter is wrong.

---

## 1. Voice

- The narrator is an experienced computer technician teaching a capable beginner at a workbench. Calm, practical, honest, never patronising.
- Second person ("you"). The author may use "I" sparingly for workshop observations, but **never invent personal anecdotes, customers, test results or credentials**. If an anecdote would help, write a clearly labelled *Example scenario* ("Consider a small accountancy office that…").
- Balanced. Linux is presented as a strong option, not a cure-all. Every chapter that recommends Linux for a task must say where it falls short.
- No hype words: avoid "seamless", "effortless", "blazing", "game-changer", "revolutionary", "simply", "just" (when it hides difficulty), "in today's digital world", "dive in", "unlock", "harness", "robust" (unless technical), "delve".
- No filler openings ("In this chapter, we will explore…" more than once per chapter — the Learning Objectives box does that job).

## 2. Language

- **British English** spelling and usage: colour, customise, organise, licence (noun) / license (verb), programme (schedule) / program (software), disc (optical) / disk (magnetic/SSD storage), favourite, behaviour, centre, analyse, catalogue, grey, aluminium, whilst (avoid — use "while").
- Dates: 14 October 2025 (no ordinals, no commas).
- Numbers: one to nine in words, 10 and above in figures; always figures for units (2 GB, 8 GB RAM, 20 GB, 64-bit, 1024 × 768).
- Units: GB/TB with a space (16 GB). Use GB (decimal) unless discussing GiB explicitly.
- Keyboard keys in bold: **Ctrl**+**Alt**+**T**, **Enter**, **Super** (the Windows-logo key).
- Menu paths with ▸ : **Menu ▸ Administration ▸ Timeshift**.
- On-screen labels exactly as shown, in bold: click **Install Now**.
- File names, paths, commands, package names in `code` style: `/home`, `sudo apt update`, `timeshift`.

## 3. Terminology (use consistently)

| Use | Do not use |
|---|---|
| Linux Mint (first mention per chapter), Mint thereafter | LM, Mint Linux |
| distribution (distro may be introduced once as slang) | flavour (except Ubuntu "flavours", which is official) |
| desktop environment | DE (after first mention, "desktop") |
| live session | live CD, live mode |
| USB installer / bootable USB drive | boot stick, pen drive |
| Software Manager | app store |
| Update Manager | updater |
| terminal | command prompt (except when referring to Windows) |
| administrator password (on Linux, your own password used with sudo) | root password (unless explaining root) |
| UEFI firmware / legacy BIOS | "the BIOS" for everything |
| EFI System Partition (ESP) | boot partition (unless /boot) |
| Secure Boot | secure-boot |
| ISO image | ISO file (acceptable in passing) |
| SHA-256 checksum | hash code |
| Windows 10 / Windows 11 | Win10, W11 |
| Extended Security Updates (ESU) | extended support |

## 4. Mandatory chapter structure

Every chapter file follows this skeleton, in this order:

```markdown
# Chapter N – Title

> **Learning objectives**
> By the end of this chapter you will be able to:
> - …(4–7 measurable objectives)

## (Body sections — numbered N.1, N.2 …)

(explanations, examples, step-by-step procedures, callouts, figure and screenshot placeholders, tables)

## N.x Common mistakes
## N.x Troubleshooting   (may be a short table pointing to Chapter 29 for detail)
## N.x Chapter summary
## N.x Practical exercises
## N.x Key terminology
```

Target length per chapter: see `Refined-TOC-and-Word-Allocation.md`. Do not pad to hit a number; do not truncate a procedure to save words.

## 5. Callout system (visual indicators)

Use **exactly** these six callouts, as Markdown blockquotes with the bold label first. The layout team will map them to icons and shaded boxes that survive greyscale printing (distinguished by icon shape and border style, not colour alone).

```markdown
> **ℹ IMPORTANT** — …
> **⚙ TECHNICAL NOTE** — …
> **⚠ DATA LOSS WARNING** — …
> **🔒 SECURITY WARNING** — …
> **✔ BEGINNER TIP** — …
> **⛭ ADVANCED PROCEDURE** — …
```

Rules:
- Every step that can erase, overwrite or repartition storage **must** be preceded (not followed) by a DATA LOSS WARNING.
- Every step that disables or weakens a security feature (Secure Boot, BitLocker, firewall, signature checks) must carry a SECURITY WARNING explaining the trade-off and how to re-enable it.
- ADVANCED PROCEDURE marks content a beginner can safely skip; state the prerequisite and the risk.
- No more than one callout in a row without body text between them, except a DATA LOSS + SECURITY pair.

## 6. Procedures

- Number every step. One action per step. Put the expected result in italics after the step when useful: *The Disks window opens.*
- State prerequisites before step 1.
- End every significant procedure with **"Check that it worked:"** — a verification step.
- Linux commands appear in fenced code blocks with the `bash` tag; Windows PowerShell/Command Prompt commands use `powershell` / `bat` tags and the text must say which Windows tool to open (e.g. *Terminal (Admin)*). Prompt symbols are **not** included in copyable command blocks. Show output in a separate block labelled `text`, and mark illustrative output as such:

```markdown
```bash
lsblk
```

*Example output (yours will differ):*

```text
NAME   MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
sda      8:0    0 238.5G  0 disk
├─sda1   8:1    0   512M  0 part /boot/efi
└─sda2   8:2    0   238G  0 part /
```
```

- **Illustrative output must be labelled "Example output (yours will differ)"** until replaced by verified capture. Never present illustrative output as a test result.
- Destructive commands (`rm -r`, `dd`, `mkfs`, `wipefs`, `fdisk` writes, `sudo` with wildcards) must be explained, flagged with a DATA LOSS WARNING, and — in teaching exercises — run only against a practice folder or disposable USB stick.

## 7. Figures, screenshots and tables

- Screenshot placeholder (registered in `05-Screenshots/Screenshot-Register.md`):

```markdown
[SCREENSHOT SS-10-04: Mint installer – "Installation type" screen with "Erase disk" selected. Annotate: (1) Erase option, (2) target disk name, (3) Continue button.]
*Figure 10.4 – Choosing how to use the disk. Check the disk name carefully before continuing.*
```

- Diagram placeholder (registered in `06-Diagrams/Diagram-Register.md`):

```markdown
[DIAGRAM DG-11-01: Dual-boot architecture – firmware → ESP → GRUB → Windows Boot Manager / Linux kernel.]
*Figure 11.1 – How a dual-boot computer decides which operating system to start.*
```

- Hardware test placeholder (registered in `04-Hardware-Testing/Hardware-Testing-Register.md`):

```markdown
> **[TESTING PLACEHOLDER HT-07]** Boot time comparison, HDD vs SSD, same laptop, Linux Mint Cinnamon. *Author: run test procedure TP-03 and insert measured results. Do not publish this box.*
```

- Tables: caption above, numbered *Table N.x – Caption*. Keep tables to ≤ 5 columns for 7 × 10 in print.
- Never describe specific numbers (boot times, RAM usage, battery life) as measured unless they appear in the hardware testing register with status **Verified**.

## 8. Facts, versions and time-sensitive claims

- Every version number, date, price, URL, hardware requirement or support lifecycle must exist in `02-Research/Research-Register.md` with a verification date. If it isn't there, add it (status `To verify`) or don't state it.
- Prefer phrasing that ages well: "At the time of writing (December 2026), …".
- Mark claims the author must re-check before print with `[VERIFY: …]` inline. These are stripped only when cleared.
- Official download sources only: linuxmint.com, ubuntu.com, debian.org, fedoraproject.org, zorin.com, mxlinux.org, lubuntu.me, microsoft.com, rufus.ie, etcher.balena.io, ventoy.net.

## 9. Cross-references

- Write "see Chapter 11, *Keeping Windows and Linux Together*" on first cross-reference in a chapter, "see Chapter 11" thereafter.
- Section-level: "see Section 6.4".
- Book 1 references: "If you are reviving an older machine, *Don't Throw Away Your Old Laptop* covers hardware upgrades in depth" — at most once per chapter, and the text must still stand alone without it.

## 10. Legal and trademark

- Microsoft, Windows, BitLocker, Office, Excel, Outlook, OneDrive, Surface, Edge are trademarks of Microsoft Corporation. Linux® is the registered trademark of Linus Torvalds. Ubuntu is a trademark of Canonical Ltd. Other names belong to their owners. Do not use logos.
- Never imply endorsement by Microsoft, the Linux Mint project or any vendor.
- Do not reproduce third-party documentation verbatim. Paraphrase and cite.
- No instructions that bypass licensing, activation, DRM or anti-cheat.

## 11. Accessibility of the text

- Short paragraphs (≤ 5 sentences). One idea per paragraph.
- Define every technical term the first time it appears in the book, and again briefly the first time in each Part. Add it to the Glossary.
- Alt text is required for every figure in the eBook editions (recorded in the screenshot and diagram registers).
