# Laboratory Test and Screenshot Capture Plan

Purpose: convert every procedure from *desk-checked* to *lab-tested* and replace every screenshot placeholder with a genuine capture. To be executed when HTREASURE LTD supplies an isolated lab (Blocker B1). **Never on production infrastructure.**

## 1. Lab requirements

| Item | Minimum | Preferred |
|---|---|---|
| pve01 | Physical PC, 4+ cores with VT-x/AMD-V, 16 GB RAM, NVMe + 2 HDD + spare disk | Spec in 02_Book_Planning/HT_LAB_SPEC.md §3 |
| pve02 / pve-old | Nested VM on pve01 (PVE 9.3 / 8.4) | Second physical host |
| pbs01 | VM on pve02 | Separate physical machine |
| nas01 | Debian VM/CT on pve02 or any NAS | Separate NAS |
| Network | Isolated router/switch on 192.168.10.0/24 | Managed VLAN switch for Ch 21 |
| Public tests (Ch 23, 27) | A test domain you control + DNS API token | Use Let's Encrypt **staging** first |

Nested virtualisation limits (record in captions where relevant): no real hardware screens (BIOS/UEFI, SMART on virtual disks is meaningless, NIC names differ), HA/fencing timing differs, performance numbers are not representative.

## 2. Capture conventions

- Browser at 100 % zoom, 1600–1920 px wide window, Proxmox light theme, English (GB) locale.
- File name = placeholder id + `.png` in `04_Screenshots/` (e.g. `fig-06-03.png`). The build swaps the placeholder automatically.
- Redact: public IPs (other than documentation ranges), real hostnames, MAC addresses if real, subscription keys, fingerprints if from a non-lab host, tokens and passwords.
- Use exactly the HT Lab names/IPs so screenshots match the text.
- Record in `04_Screenshots/SCREENSHOT_REGISTER.csv`: capture date, PVE version (`pveversion`), status → `captured`, reviewer.

## 3. Test order (follows the book; each step depends on the previous)

1. Ch 5–8: ISO verification, install (ext4 then ZFS RAID1 variant), first login, repositories (deb822), updates, users, notifications.
2. Ch 9–12: disks, data-hdd, LVM-thin, ZFS mirror `tank`, disk replacement simulation, nas01 NFS + SMB.
3. Ch 13–18: VM 100, VM 101 (VirtIO, vTPM), template 9000 + cloud-init, CT 200, CT 201 with mount points and UID mapping.
4. Ch 19–23: bridges, vmbr1, VLAN-aware bridge, firewall enablement and rollback, WireGuard CT 203 end-to-end from an external network.
5. Ch 24–29: Samba from Windows and Linux, Docker install, website, Traefik with staging then production certs, PostgreSQL with pg_hba restrictions, Uptime Kuma.
6. Ch 30–35: vzdump modes, restore to 9xxx on vmbr1, PBS install/datastore/token/verify/prune/GC/sync, pve-old → pve01 CT migration, rsync file-server migration (use a ~10 GB dataset to validate options), ESXi/OVA import (needs an ESXi or OVA sample).
7. Ch 36–40: monitoring commands, RBAC/TFA/API tokens, update routine, one 8.4 → 9.3 upgrade **on a throwaway nested host only**, every troubleshooting scenario that can be safely induced.
8. Ch 41–43: 3-node nested cluster, QDevice, HA failover, replication; Ceph only if three nodes with spare disks.
9. Ch 46: run all 20 projects start-to-finish as a reader would; time them; correct estimates.

## 4. Recording results

For each procedure update `10_Quality_Assurance/VERIFICATION_REGISTER.md` status to one of:
`Tested — physical lab` · `Tested — virtual lab (nested)` · `Verified against official documentation` · `Not tested` · `Requires additional hardware`, with date, PVE version and tester initials. Correct the manuscript where reality differs and note the change in CHANGELOG.md.
