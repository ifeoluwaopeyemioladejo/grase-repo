# QA Report — Part Ten (first half): Part opener, Chapter 46, Chapter 47

Writer: Part 10a chapter writer · Date: 2026-12-04 · Target release: Proxmox VE 9.3

## 1. Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_10/part10-intro.md | 251 | — |
| 03_Manuscript/Part_10/ch46-guided-projects.md | 11,849 | 9,000 |
| 03_Manuscript/Part_10/ch47-command-reference.md | 8,291 | 6,500 |
| 06_Companion_Resources/lab_exercises/README.md | 773 | — |
| 06_Companion_Resources/command_cheatsheet.md | 700 (≈2 printed pages) | — |
| 07_Assessments/review_answers/ch46.md | — | 10 answers |
| 07_Assessments/review_answers/ch47.md | — | 10 answers |

## 2. Chapter 46 — Guided Practical Projects

Exactly 20 projects (Sections 46.2–46.21), each with learning objectives, required equipment, prerequisites with chapter references, estimated time, condensed GUI and CLI steps, 1–2 screenshot placeholders, expected results, troubleshooting, a verification checklist and clean-up/rollback. Also includes common mistakes, a summary and 10 review questions. Warning boxes: 7 (install disk wipe, network change, `qm destroy`, disk/ZFS wipe, port forwarding, `pct destroy`, `pvecm expected 1`).

### Screenshot placeholders (23)

| ID | Caption |
|---|---|
| fig-46-02 | Proxmox VE installer: management network configuration for pve01 |
| fig-46-03 | First login to the Proxmox VE web interface on pve01 |
| fig-46-04 | Network panel of pve01 showing VLAN-aware vmbr0 and isolated vmbr1 |
| fig-46-05 | Download from URL dialog for storage local, with checksum verification |
| fig-46-06 | Create VM wizard, System tab, for vm-debian01 |
| fig-46-07 | Summary panel of VM 100 showing the IP address reported by the guest agent |
| fig-46-08 | Windows Setup "Load driver" step showing the VirtIO SCSI driver |
| fig-46-09 | Create CT wizard, General tab, with Unprivileged container ticked |
| fig-46-10 | Clone dialog for VM 100 configured as a full clone to ID 190 |
| fig-46-11 | Cloud-Init panel of template 9000 |
| fig-46-12 | Create ZFS dialog with two disks selected as a mirror |
| fig-46-13 | Add NFS storage dialog for nas-nfs |
| fig-46-15 | The shared folder on ct-files01 opened from Windows File Explorer |
| fig-46-16 | SSH session on vm-docker01 after a successful Docker installation |
| fig-46-17 | The HT Lab test page served by nginx on vm-docker01 |
| fig-46-19 | Browser certificate details for the site served through Traefik |
| fig-46-21 | WireGuard client on the admin laptop with an active tunnel |
| fig-46-22 | psql session from vm-docker01 connected to the htapp database on ct-db01 |
| fig-46-24 | Backup job dialog for the daily PBS job |
| fig-46-25 | Retention settings for the daily backup job |
| fig-46-26 | Restore dialog for a container backup on nas-nfs |
| fig-46-28 | Migrate dialog for VM 100 with target node pve02 |
| fig-46-30 | Restoring ct-db01 on pve02 from Proxmox Backup Server |

### Diagrams referenced (share the figure sequence)

fig-46-01 d21-ht-lab-complete · fig-46-14 d24-lxc-uid-mapping · fig-46-18 d14-reverse-proxy · fig-46-20 d15-wireguard · fig-46-23 d16-backup-architecture · fig-46-27 d17-migration · fig-46-29 d20-disaster-recovery

## 3. Chapter 47 — Proxmox Command Reference

26 command entries (Sections 47.2–47.27): qm, pct, pvesm, pvecm, pveversion, vzdump, qmrestore, pvesh, pveum, pveam, ha-manager, systemctl, journalctl, lsblk, df, du, rsync, ssh, ip, ss, zpool, zfs, lvs, vgs, pvs, smartctl. Each entry covers purpose, syntax, practical examples using HT Lab IDs, the expected result (described, not reproduced), required privileges (with the matching API privileges) and safety notes that flag destructive subcommands. There are 8 warning boxes placed before destructive examples. The quick-reference table (Table 47.1) is in Section 47.28, followed by a summary and 10 review questions.

Screenshot placeholders: none (reference chapter). Diagrams: none.

## 4. Verification table

**Important limitation:** in this drafting session, direct fetches of `pve.proxmox.com` (man pages and wiki) were blocked by the sandbox network policy (DNS resolution refused). Web search worked, so official man-page content was checked through search-result extracts of the official pages and Proxmox mailing-list patches where possible. The remaining syntax is from the writer's knowledge of the Proxmox VE 8/9 tooling. **No procedure was lab-tested.** Before print, a reviewer should check every row marked † against `man <tool>` on a Proxmox VE 9.3 host or the online man pages.

| Procedure / item | Status | Source |
|---|---|---|
| P1 Install PVE (installer fields, ISO checksum) | Not lab-tested † | https://pve.proxmox.com/wiki/Installation |
| P2 VLAN-aware bridge, `ifreload -a`, isolated bridge | Not lab-tested † | https://pve.proxmox.com/wiki/Network_Configuration |
| P3 ISO "Download from URL" with checksum; Debian SHA512SUMS | Not lab-tested † | https://pve.proxmox.com/pve-docs/chapter-pvesm.html ; https://www.debian.org/CD/verify |
| P4 `qm create` (q35, OVMF, efidisk0, virtio-scsi-single, agent) | Not lab-tested † | https://pve.proxmox.com/pve-docs/qm.1.html |
| P5 Windows 11 VM with `tpmstate0 version=v2.0`, VirtIO drivers | Not lab-tested † | https://pve.proxmox.com/wiki/Windows_11_guest_best_practices |
| P6 `pveam` download, `pct create --unprivileged 1` | Not lab-tested † | https://pve.proxmox.com/pve-docs/pct.1.html ; https://pve.proxmox.com/pve-docs/pveam.1.html |
| P7 `qm clone --full`, identity reset | Not lab-tested † | https://pve.proxmox.com/pve-docs/qm.1.html |
| P8 Cloud image, `import-from=` disk syntax, `qm template` | Partly verified (import-from syntax confirmed via official docs extract and pve-devel patch) / Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html ; https://lists.proxmox.com/pipermail/pve-devel/2025-April/070356.html ; https://pve.proxmox.com/wiki/Cloud-Init_Support |
| P9 dir storage `--is_mountpoint`, `zpool create` mirror, `pvesm add zfspool` | Not lab-tested † | https://pve.proxmox.com/pve-docs/pvesm.1.html ; https://openzfs.github.io/openzfs-docs/man/master/8/zpool-create.8.html |
| P10 `pvesm add nfs/cifs`, `pvesm scan` | Not lab-tested † | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| P11 Bind mount `mp0`, UID mapping, Samba share | Not lab-tested † | https://pve.proxmox.com/wiki/Unprivileged_LXC_containers ; https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html |
| P12 Docker Engine install with deb822 `docker.sources` | Not lab-tested † (check current Docker docs; layout changed in 2025) | https://docs.docker.com/engine/install/debian/ |
| P13 nginx via Docker Compose | Not lab-tested | https://hub.docker.com/_/nginx ; https://docs.docker.com/compose/ |
| P14 Traefik v3 Docker provider, ACME HTTP challenge, `ipallowlist` middleware | Not lab-tested † | https://doc.traefik.io/traefik/ |
| P15 WireGuard in unprivileged LXC, wg-quick, NAT | Not lab-tested; Requires additional hardware (router port forward, external network) | https://www.wireguard.com/quickstart/ ; man wg-quick(8) |
| P16 PostgreSQL role/db, `pg_hba.conf` scram-sha-256 | Not lab-tested † (major version on Debian 13 assumed 17; text uses `<VER>`) | https://www.postgresql.org/docs/current/auth-pg-hba-conf.html |
| P17 Backup jobs via `pvesh create /cluster/backup`, retention, PBS storage | Partly verified (prune-backups keep-* and notes-template via official man page extract) / Not lab-tested | https://pve.proxmox.com/pve-docs/vzdump.1.html ; https://pve.proxmox.com/pve-docs/api-viewer/ |
| P18 `pct restore`, `pct destroy --purge` | Not lab-tested † | https://pve.proxmox.com/pve-docs/pct.1.html |
| P19 `qm migrate --online --with-local-disks --targetstorage`, `pct migrate --restart --target-storage` | Not lab-tested; Requires additional hardware (pve02) † | https://pve.proxmox.com/pve-docs/qm.1.html ; https://pve.proxmox.com/pve-docs/pct.1.html |
| P20 DR drill: `pvecm expected 1`, PBS restore, fail-back | Not lab-tested; Requires additional hardware (pve02, pbs01) | https://pve.proxmox.com/pve-docs/pvecm.1.html ; https://pve.proxmox.com/wiki/Backup_and_Restore |
| Ch47 `qm` / `qm disk *` subcommands | Not lab-tested † | https://pve.proxmox.com/pve-docs/qm.1.html |
| Ch47 `pct` subcommands (`move-volume`, `push/pull`, `df`) | Not lab-tested † | https://pve.proxmox.com/pve-docs/pct.1.html |
| Ch47 `pvesm` incl. `prune-backups --dry-run` | Not lab-tested † | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| Ch47 `pvecm` create/add/expected/delnode/qdevice | Not lab-tested † | https://pve.proxmox.com/pve-docs/pvecm.1.html |
| Ch47 `vzdump` options incl. `--fleecing` | Partly verified (prune-backups, notes-template variables, remove: official man page extract; fleecing property-string form from forum/pve-devel) | https://pve.proxmox.com/pve-docs/vzdump.1.html |
| Ch47 `qmrestore` (`--unique`, `--force`, `--live-restore`) | Not lab-tested † | https://pve.proxmox.com/pve-docs/qmrestore.1.html |
| Ch47 `pvesh` get/set/create/delete/ls/usage, output formats | Not lab-tested † | https://pve.proxmox.com/pve-docs/pvesh.1.html |
| Ch47 `pveum acl modify --roles/--tokens`, `user token add --privsep` | Verified against official documentation (search extracts of pveum.1 and pve-devel API token docs) | https://pve.proxmox.com/pve-docs/pveum.1.html ; https://pve.proxmox.com/wiki/User_Management |
| Ch47 `ha-manager rules add node-affinity ... --resources --nodes`; HA groups deprecated in PVE 9 | Verified against official documentation (search extracts of ha-manager.1 and pve-devel docs patches) | https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| Ch47 Linux tools (systemctl, journalctl, lsblk, df, du, rsync, ssh, ip, ss, zpool, zfs, lvs, vgs, pvs, smartctl) | Standard, stable syntax; Not lab-tested | Debian 13 man pages (https://manpages.debian.org/trixie/), OpenZFS docs |

## 5. Sources

| Title | URL | Version | Accessed | Chapter |
|---|---|---|---|---|
| qm(1) — QEMU/KVM Virtual Machine Manager | https://pve.proxmox.com/pve-docs/qm.1.html | PVE 9.x (via search extract) | 2026-12-04 | 46, 47 |
| pct(1) | https://pve.proxmox.com/pve-docs/pct.1.html | PVE 9.x (not fetched) | 2026-12-04 | 46, 47 |
| pvesm(1) | https://pve.proxmox.com/pve-docs/pvesm.1.html | PVE 9.x (not fetched) | 2026-12-04 | 46, 47 |
| vzdump(1) | https://pve.proxmox.com/pve-docs/vzdump.1.html | PVE 9.x (via search extract) | 2026-12-04 | 46, 47 |
| pveum(1) | https://pve.proxmox.com/pve-docs/pveum.1.html | PVE 9.x (via search extract) | 2026-12-04 | 47 |
| ha-manager(1) | https://pve.proxmox.com/pve-docs/ha-manager.1.html | PVE 9.x (via search extract) | 2026-12-04 | 47 |
| [pve-devel] docs: importing disks from import storage | https://lists.proxmox.com/pipermail/pve-devel/2025-April/070356.html | PVE 9 development | 2026-12-04 | 46, 47 |
| [pve-devel] HA node affinity rule documentation | https://lists.proxmox.com/pipermail/pve-devel/2025-July/073855.html | PVE 9.0 | 2026-12-04 | 47 |
| Proxmox VE 9.3 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 | 9.3 (25 Nov 2026) | 2026-12-04 | 46 |
| Proxmox VE Roadmap / release notes | https://pve.proxmox.com/wiki/Roadmap#Proxmox_VE_9.3 | 9.3 (not fetched) | 2026-12-04 | 46 |
| Docker Engine on Debian | https://docs.docker.com/engine/install/debian/ | current | 2026-12-04 (not fetched; from writer knowledge) | 46 |
| Traefik Proxy documentation | https://doc.traefik.io/traefik/ | v3 | 2026-12-04 (not fetched) | 46 |
| WireGuard quick start | https://www.wireguard.com/quickstart/ | — | 2026-12-04 (not fetched) | 46 |
| PostgreSQL pg_hba.conf | https://www.postgresql.org/docs/current/auth-pg-hba-conf.html | 17 | 2026-12-04 (not fetched) | 46 |
| Debian cloud images | https://cloud.debian.org/images/cloud/ | trixie | 2026-12-04 (not fetched) | 46 |

## 6. Open issues and items to verify before print

1. **Man-page verification incomplete.** pve.proxmox.com was unreachable from the drafting sandbox. A technical reviewer must check every † row against `man` on a PVE 9.3 host. In particular, check `qm migrate --targetstorage` against `pct migrate --target-storage` (the spelling differs between the two tools), the `pct create --ssh-public-keys` file usage, the `pvesm add dir --is_mountpoint` spelling, the `vzdump --fleecing` property-string format, and whether `qm disk import` options have changed after the November 2025 `qm import` rework.
2. **GUI labels** (for example "Download from URL", "Query URL", "Add additional drive for VirtIO drivers", "Purge from job configurations", Windows OS version label "11/2022/2025", "Convert to template") are from the writer's knowledge of PVE 8.x/9.x and need a screenshot pass on 9.3.
3. **Debian 13 file names.** The cloud image `debian-13-genericcloud-amd64.qcow2` under `cloud.debian.org/images/cloud/trixie/latest/`, and the PostgreSQL major version (assumed 17), need confirming.
4. **Temporary IDs not in HT_LAB_SPEC.** Practice IDs 190 (`vm-clone-test`), 191 (`vm-tpl-test`, temporary IP 192.168.10.191) and 9200 (`ct-restore-test`, consistent with the spec's 9xxx restore-test rule) are introduced and destroyed within their projects. Suggest adding a "practice IDs 190–199" line to HT_LAB_SPEC §5.
5. **data-hdd path.** The GUI "Disks → Directory" route mounts at `/mnt/pve/data-hdd`, but the spec says `/mnt/data-hdd`. Project 9 explains both and uses the CLI for the canonical path. Chapter 10's writer should be consistent with this.
6. **Disk count.** The spec puts `data-hdd` on "the second disk" and `tank` on the 2 HDDs. Project 9 assumes a spare disk for `data-hdd`. Consider clarifying the reference hardware (3 disks plus NVMe) in HT_LAB_SPEC.
7. **Cluster name** is not defined in HT_LAB_SPEC. `<CLUSTER-NAME>` is used. Suggest defining it (for example `htlab`).
8. **SMB user and PBS backup user** are not defined in the spec (`<SMB-USER>` and `<BACKUP-USER>@pbs` are used).
9. **Project 15 NAT.** Masquerading inside an unprivileged container requires the host's nf_tables/iptables modules. The alternative (a static route on the router for 10.10.10.0/24 via 192.168.10.203) is not shown. Chapter 23 should state which approach the book standardises on.
10. No new diagrams are required. Optional suggestion: **d25-project-dependency-map**, a flowchart of the 20 projects showing dependencies (1→2→3→4…), grouped into foundation, services and resilience tracks. Use it in Section 46.1 and the companion index.

## 7. Memory / reminders for the orchestrator

- Network policy blocked pve.proxmox.com, gitea.basealt.ru and other doc mirrors during this session. WebSearch still works. If later writers need man pages, allow pve.proxmox.com in the session's network settings.
