# Editorial Review Report 01 — First-Draft Pass

**Date:** 12 December 2026 · **Scope:** all 32 first-draft chapters, front matter and generated back matter · **Type:** automated checks plus editor spot-reading. This is **not** the full Phase 4 review.

## 1. How the drafts were produced (provenance)
Chapters were drafted with AI assistance in eight parallel batches. All batches worked from the same binding Style Guide, Research Register and TOC, and were told never to invent test results, screenshots, statistics, anecdotes or credentials. Every draft therefore needs **human technical review and real-hardware verification** before publication. This provenance matters for the AI-content disclosure decision (AD-08).

## 2. Automated checks run
| Check | Result |
|---|---|
| All 32 chapters present | ✔ 32/32 |
| Mandatory skeleton (objectives, common mistakes, troubleshooting, summary, exercises, key terminology) | ✔ all chapters |
| Figure numbering sequential per chapter; placeholders = captions | ✔ no errors |
| Table numbering sequential | ✔ no errors |
| Duplicate screenshot/diagram IDs | ✔ none |
| Cross-references "Chapter N, *Title*" match actual titles | ✔ no mismatches |
| Hype vocabulary (seamless, effortless, delve, harness, game-changer…) | ✔ none (four uses of "unlock" all literal: unlocking a phone/screen) |
| American spellings (colour/organise/favourite etc.) outside code | ✔ none found |
| Body word count (excl. code, tables, placeholders) | 69,180 — within the 55,000–75,000 target |

## 3. Findings requiring action

### 3.1 Technical accuracy (HIGH)
1. **207 open `[VERIFY]` tags** — listed in `Verify-Register.md`. The largest clusters are Ch 10 and Ch 11 (Mint 27 live-installer labels and behaviour), Ch 4 (other distributions' requirements), Ch 19 (multimedia defaults) and Ch 22 (VirtualBox/licensing). The installer tags can only be cleared against the Mint 27 **stable** ISO.
2. **Facts used but not yet in the Research Register.** The drafting batches reported these. Add each to the register with a source, or remove it:
   - *Windows:* Fast Startup path; `powercfg /h off`; `manage-bde -protectors -disable C: -RebootCount 3`; `bcdedit /enum firmware`; `mountvol S: /S`; `bcdboot`; PST export in new Outlook; Recovery Drive size; System Image Backup availability; Macrium Reflect Free end-of-life; OEM key in firmware (`OA3xOriginalProductKey`); digital licence behaviour; msinfo32 field names; `tpm.msc`.
   - *Linux / Mint:* live GRUB menu entries (compatibility mode, OEM install, memory test); `timedatectl set-local-rtc`; `efibootmgr`; GRUB variables; os-prober default; Boot-Repair PPA for 26.04; ESP folder name (`EFI/ubuntu`); `bcmwl-kernel-source`; PipeWire/WirePlumber unit names; `sudo-rs` / Rust coreutils in Ubuntu 26.04 and their effect on password feedback; Mint firewall default state; mintbackup in Mint 27; swap file vs zram default; `mint-meta-codecs`; Snap disabling mechanism; Software Manager labels; default apps (Celluloid, Rhythmbox, Pix, Xreader, Document Scanner, Remmina).
   - *Applications:* Skype retirement (May 2025); Thunderbird native Exchange (EWS) support; LibreOffice support for XLOOKUP/FILTER/UNIQUE/LET; GIMP 3 CMYK; DaVinci Resolve Linux restrictions; VirtualBox Extension Pack PUEL terms and TPM 2.0 support; CrossOver pricing; Linux clients for VPNs (Cisco, GlobalProtect, FortiClient); DisplayLink on 26.04; Warpinator clients for Windows and Android.
   - *Other:* the 2016 Linux Mint ISO compromise (date and details); xz-utils details; Mint signing key fingerprint (must be copied from the official page, never from memory); certification names (LPI, CompTIA Linux+); anti-cheat game examples (prefer general guidance, AD-14).
3. **Commands not executed.** No command has been run on Linux Mint 27. Procedure HT-29-b, plus a VM pass (VM-01), must run every `bash` block in Chapters 5, 11, 14, 15, 21, 24–29 and record the real output.

### 3.2 Safety and security (HIGH)
- DATA LOSS and SECURITY callouts appear before the destructive steps in Ch 6, 8, 10, 11, 21, 26, 29 and 30 (spot-checked). The technical reviewer must confirm every partitioning, `bcdedit`, `diskpart`, `rm`, `dd`/write and GRUB-reinstall step individually.
- Chromebook firmware replacement is signposted, not taught step by step. This matches the recommended default for AD-11.
- No steps disable Secure Boot or BitLocker permanently. BitLocker suspension is described with resume steps.

### 3.3 Style and consistency (MEDIUM)
- Windows commands use `powershell` and `cmd` fences. The Style Guide now permits this. Ch 11 and Ch 30 tell readers when Command Prompt is needed instead of PowerShell (for example, `bcdedit` with braces). Confirm this is consistent everywhere.
- Example usernames differ: `reader` (Style Guide and diagrams) versus `sam` (DG-14-01 brief) and others. Standardise on `reader` / `mint-laptop`.
- The lock shortcut is given as **Super**+**L** in some chapters and **Ctrl**+**Alt**+**L** in others. Verify the Mint 27 default and harmonise (Ch 13, 29, 31).
- The Glossary has near-duplicate entries (for example "3-2-1 principle" and "3-2-1 rule"). Harmonise definitions during copy-edit.
- Ch 32 mentions Book 1 twice. That is acceptable, because Ch 32 is the designated series chapter. Elsewhere the limit is one mention per chapter.
- Word balance: Ch 16 body text is 22% under target because its content is mostly tables. That is acceptable. Ch 31 is mostly tables by design.

### 3.4 Copyright and licensing (MEDIUM)
- No third-party text was intentionally reproduced. Still to do: a plagiarism-detection pass and checks of all quoted UI strings.
- No logos are used. The cover concepts avoid trademarked imagery.
- Fonts in the drafts (DejaVu) are free. Final fonts are to be confirmed.

### 3.5 Accessibility (MEDIUM)
- Alt text is not yet written. It is required for every figure in the eBook editions (register column).
- The callout styles are distinguishable in greyscale (sample layout). Emoji icons may not render in every eBook reader, so replace them with embedded SVG icons at layout.

## 4. Reviews still to do (Phase 4)
Technical accuracy review (qualified Linux technician) · Beginner accessibility read-through (2–3 non-technical readers) · Security review · Full copy-edit and proofread (British English) · Copyright/plagiarism check · Screenshot verification · Index.
