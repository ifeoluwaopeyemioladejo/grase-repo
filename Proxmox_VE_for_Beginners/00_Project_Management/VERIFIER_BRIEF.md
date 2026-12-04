# Verifier Brief — official-source technical verification

You are the technical verifier for the HTREASURE LTD book "Proxmox VE for Beginners" (Proxmox VE 9.3, Debian 13). Chapters were drafted while pve.proxmox.com was unreachable, so version-sensitive facts were checked only via search summaries. Your job: check them against **official Proxmox source documentation**, which is available locally:

- `/tmp/claude-0/s/167282125808/scratchpad/refs/pve-docs` — official admin guide AsciiDoc sources (master, Dec 2026; e.g. `pve-package-repos.adoc`, `qm.adoc`, `pct.adoc`, `pvesm.adoc`, `pve-network.adoc`, `pve-firewall.adoc`, `vzdump.adoc`, `ha-manager.adoc`, `pvecm.adoc`, `pveceph.adoc`, `local-zfs.adoc`, `pve-installation.adoc`, `notifications.adoc`, `pveum.adoc`, release notes if present).
- `/tmp/claude-0/s/167282125808/scratchpad/refs/{qemu-server,pve-container,pve-storage,pve-manager,pve-firewall,pve-ha-manager,pve-cluster}` — source code; CLI options and defaults are defined in the Perl JSON schemas (e.g. `grep -rn "'cpu'" qemu-server/src/PVE/QemuServer*`). Use `git log` there for dates.
- `/tmp/claude-0/s/167282125808/scratchpad/refs/proxmox-backup/docs` — Proxmox Backup Server docs (reStructuredText).
- Third-party facts (Docker, Traefik, WireGuard, Samba, PostgreSQL, Debian): use web search/fetch of official docs where reachable.

Also read `02_Book_Planning/HT_LAB_SPEC.md` (canonical lab values) and the part report(s) in `10_Quality_Assurance/reports/` for your chapters — their "open issues" and ⚑ items are your priority list.

## What to do for each assigned chapter
1. Check every Proxmox CLI command/option, config-file key, file path, default value, GUI label (where docs name it), repository line, package name, version statement and "new in 9.x" claim against the sources. Check third-party commands where you can.
2. **Fix errors directly in the chapter file** with minimal, precise edits (keep style, British English, structure). If something cannot be confirmed, hedge the wording ("check the current documentation") rather than leave a confident wrong claim.
3. Check HT Lab consistency (IDs, IPs, names, storage IDs) against the spec; fix deviations.
4. Do not add length. Do not touch other chapters. Do not run git.
5. Write `10_Quality_Assurance/verification/<range>.md` with a table: Chapter | Claim/command | Result (Confirmed / Corrected / Hedged / Could not verify) | Official source file (path + line or URL) | Note. Add a short summary at the top: counts per result.
6. Final reply ≤ 150 words: counts, the most important corrections, items still unverifiable.

Never mark anything as lab-tested — this is documentation verification only.
