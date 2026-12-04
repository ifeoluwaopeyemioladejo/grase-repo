# HTREASURE LTD — Manuscript Style Guide (Proxmox VE for Beginners)

## Language and voice
- **British English** throughout: virtualisation, organisation, licence (noun) / license (verb), colour, behaviour, centre, programme (but "program" for software), catalogue, recognise, optimise, judgement, artefact (except quoting software), "disk" for storage devices.
- Second person, friendly, precise, never condescending. Assume no prior virtualisation knowledge. **Explain every acronym on first use in each chapter** (e.g. "Logical Volume Manager (LVM)").
- No hype, no unsupported claims ("best", "always superior", "bestseller"). Present trade-offs honestly.
- Never invent statistics, test results, benchmark figures, or author credentials.
- Do not reference HTREASURE LTD production infrastructure. Use only the HT Lab values in `HT_LAB_SPEC.md`.

## File format (Pandoc Markdown)
- One file per chapter: `03_Manuscript/Part_XX/chNN-short-slug.md` (two-digit chapter number).
- Chapter starts with a level-1 heading: `# Chapter N — Title {#chN}`.
- Sections: `## N.1 Title`, subsections `### N.1.1 Title`. Do not skip levels.
- Commands in fenced blocks with language tag (`bash`, `ini`, `yaml`, `text`, `powershell`, `conf`). Show the prompt context in prose, not inside the block, except where output is shown — then use `text` blocks for output and label it "Example output (abridged)". Keep lines ≤ 80 characters where possible (wrap with `\`) — readability in 7×10 print and Kindle.
- **Never fabricate terminal output as if captured.** Illustrative output must be labelled `Example output (illustrative — your values will differ)`. Keep it plausible and consistent with real tool formats.

## Required chapter structure (instructional chapters)
1. Introduction paragraph(s) — what the reader will build in HT Lab this chapter.
2. `## N.1 Learning objectives` (bullets) and prerequisites (bullets, linking earlier chapters).
3. Concept sections.
4. Practical walkthrough sections — GUI first, then CLI equivalent.
5. Security and safety considerations.
6. Common mistakes.
7. Troubleshooting (symptom → cause → fix).
8. Practical exercise (HT Lab task).
9. Verification checklist (`- [ ]` items).
10. Chapter summary.
11. Review questions (5–10, numbered; answers in Chapter 49 answer key or `07_Assessments/review_answers.md`).

## Call-out boxes (Pandoc fenced divs — the build renders them as styled boxes)
```
::: warning
**Destructive operation.** This erases all data on /dev/sdb ...
:::

::: note
...
:::

::: tip
...
:::

::: version
**Proxmox VE 8.x difference.** ...
:::

::: production
**Lab versus production.** ...
:::
```
Every destructive command (disk wipe, `zpool destroy`, `pct destroy`, `qm destroy`, network/firewall change, major upgrade, cluster change, backup deletion, `rsync --delete`) MUST be preceded by a `::: warning` box with what it destroys, how to check first, and how to recover.

## Figures
### Screenshots (to be captured in the lab — NOT yet available)
Use this exact placeholder syntax; the build renders a labelled frame and the register tracks capture:
```
::: {.screenshot id="fig-06-03"}
**Figure 6.3 —** Proxmox VE installer: target disk and filesystem options.
*Capture:* Installer screen "Target Harddisk", Options dialog open, ZFS RAID1 selected. Hide nothing sensitive.
:::
```
- Number figures per chapter: Figure N.1, N.2 … (screenshots and diagrams share one sequence per chapter).
- Aim for 4–8 screenshot placeholders per practical chapter.
- Refer to figures in text ("as shown in Figure 6.3").

### Diagrams (original vector diagrams, produced from `05_Diagrams/DIAGRAM_LIST.md`)
```
![Figure 1.2 — Type 1 versus Type 2 hypervisors](../../05_Diagrams/svg/d01-hypervisor-types.svg){#fig-01-02}
```
Use only diagram IDs in `05_Diagrams/DIAGRAM_LIST.md`. If you need a new diagram, add it to that list (with a precise description) in your report.

## Tables
Pipe tables with a caption line directly beneath: `Table N.1 — Caption`. Keep to ≤ 5 columns for print.

## Cross-references
"see Chapter 11", "Section 20.4". Do not use page numbers.

## Accuracy rules
- Write for **Proxmox VE 9.3** (Debian 13 Trixie). Repositories on PVE 9 use **deb822** `.sources` files (e.g. `/etc/apt/sources.list.d/proxmox.sources`), components `pve-no-subscription` / `pve-enterprise`, suite `trixie`. Verify every such detail against official documentation before writing; if uncertain, say "check the current documentation" rather than guess.
- Prefer commands whose syntax you are confident in; check `man` pages / official docs online where possible.
- Do not recommend hiding the subscription notice, bypassing Windows licensing/TPM requirements, or exposing port 8006 to the internet.
- Mark each practical procedure's status in your report: *Verified against official docs* / *Not lab-tested* (no live lab was available during drafting — **never claim a procedure was tested**).

## Length
Target words per chapter are given in `TOC.md`. Substance over padding.
