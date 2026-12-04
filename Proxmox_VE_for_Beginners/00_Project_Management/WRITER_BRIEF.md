# Writer Brief (shared by every chapter writer)

You are writing part of a commercially published technical book for HTREASURE LTD: **"Proxmox VE for Beginners: Build a Real Virtualisation Server, from First Install to Backups, Containers and Remote Access"** (First Edition, British English, Proxmox VE 9.3).

The book's differentiator: the reader builds ONE progressively expanding lab — **HT Lab** — from an unused computer to a documented, secured, backed-up virtualisation server hosting real services (Samba, Docker, website, Traefik, PostgreSQL, WireGuard, monitoring, PBS). Every chapter must advance or use HT Lab concretely.

## Read first (mandatory)
- `/home/user/grase-repo/Proxmox_VE_for_Beginners/02_Book_Planning/HT_LAB_SPEC.md` — canonical hostnames, IPs, IDs, storage IDs. Use ONLY these values.
- `/home/user/grase-repo/Proxmox_VE_for_Beginners/02_Book_Planning/STYLE_GUIDE.md` — format, call-out boxes, screenshot placeholders, figure syntax.
- `/home/user/grase-repo/Proxmox_VE_for_Beginners/02_Book_Planning/TOC.md` — file names and word targets.
- `/home/user/grase-repo/Proxmox_VE_for_Beginners/05_Diagrams/DIAGRAM_LIST.md` — diagram IDs you may reference.

## Accuracy
- Use web search / web fetch to check Proxmox VE 9.x specifics against official sources (pve.proxmox.com/wiki, pve.proxmox.com/pve-docs, pbs.proxmox.com/docs, Debian, Docker, Traefik, WireGuard, Samba, PostgreSQL, OpenZFS docs). Check anything version-sensitive: repository files (deb822), package names, CLI flags, GUI labels, defaults. If you cannot verify a GUI label exactly, describe it generically rather than invent it.
- No live Proxmox lab was available during drafting. **Never write that something "was tested"** and never present invented output as captured. Label illustrative output as such.
- Explain every acronym on first use per chapter. Do not assume prior knowledge.
- Destructive operations need `::: warning` boxes with a check-first and recovery step.
- Do not copy text from documentation, books or blogs. Write original prose; paraphrase facts and cite.

## Output
1. Your chapter files at the exact paths in TOC.md, meeting the word targets with substance (concepts, walkthroughs GUI-then-CLI, commands, safety, common mistakes, troubleshooting, exercise, checklist, summary, review questions).
2. Any companion resources assigned to you under `06_Companion_Resources/` (fictional values, `<PLACEHOLDER>` secrets, comments explaining each line).
3. Review-question answers for your chapters in `07_Assessments/review_answers/chNN.md`.
4. A report at `10_Quality_Assurance/reports/<your-part>.md` containing:
   - Per chapter: word count (use `wc -w`), list of screenshot placeholder IDs with captions, diagrams referenced.
   - **Verification table**: each practical procedure → status (`Verified against official documentation` / `Not lab-tested` / `Requires additional hardware`) and the source URL.
   - **Sources**: title, URL, software version, access date (today is 2026-12-04), chapter.
   - Open issues / facts you could not verify / suggested new diagrams.
5. Do NOT run git commands. Do not edit files outside your assigned paths (except adding new rows suggestion in your report).
6. Final reply to the orchestrator: ≤ 200 words — files written, total words, unresolved issues.
