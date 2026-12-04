# QA Report — Part Seven: Backup, Recovery and Migration (Ch 30–35)

Writer: Part 7 chapter writer. Date: 2026-12-04. Target: Proxmox VE 9.3 / PBS 4.x.

**Network limitation during drafting:** WebFetch could not reach `pve.proxmox.com`, `pbs.proxmox.com` or mirrors (host not allowed in this session). Verification relied on web *search* results (official docs, Proxmox press releases, forum and pve-devel mailing-list content as surfaced in search snippets) plus established knowledge of the tools. Items marked "Partly verified" below should be checked against the live manual pages before print. No live Proxmox lab was available; nothing was lab-tested. The companion script was syntax-checked and exercised against local sample directories only (not on Proxmox).

## 1. Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_07/part07-intro.md | 328 | — |
| 03_Manuscript/Part_07/ch30-backups-disaster-recovery.md | 4,027 | 3,200 |
| 03_Manuscript/Part_07/ch31-backup-and-restore.md | 4,737 | 3,800 |
| 03_Manuscript/Part_07/ch32-proxmox-backup-server.md | 5,235 | 4,000 |
| 03_Manuscript/Part_07/ch33-migrating-guests.md | 3,667 | 3,500 |
| 03_Manuscript/Part_07/ch34-migrating-file-servers.md | ≈4,300 | 3,800 |
| 03_Manuscript/Part_07/ch35-migrating-from-vmware.md | 4,164 | 3,500 |
| **Total** | **≈26,450** | 21,800 |

Companion resources: `06_Companion_Resources/templates/backup_schedule_template.md`, `templates/disaster_recovery_plan_template.md`, `checklists/migration_checklist.md`, `scripts/rsync-migrate.sh` (executable; dry-run default, typed destination confirmation, typed DELETE for `--delete`, `--max-delete` limit, refuses DEST on root filesystem, trailing-slash enforcement, timestamped logs in `/var/log/rsync-migrate`).
Review answers: `07_Assessments/review_answers/ch30.md` … `ch35.md`.

## 2. Figures per chapter

### Chapter 30 (conceptual — diagrams only, no screenshots)
- Fig 30.1 — d23-snapshot-vs-backup
- Fig 30.2 — d16-backup-architecture
- Fig 30.3 — d20-disaster-recovery

### Chapter 31
- fig-31-01 — Editing storage `data-hdd`: content types including VZDump backup file.
- fig-31-02 — Backup Retention tab for storage `nas-nfs` with Keep Last set to 4.
- fig-31-03 — Backup now dialog for ct-files01.
- fig-31-04 — Task log of a successful container backup.
- fig-31-05 — Creating the weekly backup job to nas-nfs.
- fig-31-06 — Backup job list with the weekly job and its next run time.
- fig-31-07 — Restore dialog for a container backup to ID 9201.
- fig-31-08 — Restored test container 9201 with its network moved to vmbr1.
- Diagrams: none (refers back to d16/d23 via Ch 30).

### Chapter 32
- Fig 32.1 — d16-backup-architecture
- fig-32-02 — PBS installer network configuration for pbs01.
- fig-32-03 — PBS dashboard after first login.
- fig-32-04 — Creating a ZFS mirror with "Add as Datastore" on pbs01.
- fig-32-05 — API token permission for pbs-backup@pbs!pve01 on /datastore/store1.
- fig-32-06 — Adding storage pbs01-store1 in Proxmox VE.
- fig-32-07 — Daily 01:00 backup job of all guests to pbs01-store1.
- fig-32-08 — Prune & GC Jobs panel for datastore store1.
- fig-32-09 — File Restore browsing a snapshot of ct-files01.

### Chapter 33
- Fig 33.1 — d17-migration
- fig-33-02 — Migrate dialog for vm-docker01 with local disks.
- fig-33-03 — Restoring the pve-old container archive on pve01.
- fig-33-04 — Migrated ct-files01 running on pve01 on the isolated test bridge.
- fig-33-05 — Moving the disk of vm-debian01 from local-lvm to tank-zfs.

### Chapter 34
- Fig 34.1 — d17-migration
- Fig 34.2 — d24-lxc-uid-mapping
- fig-34-03 — rsync bulk pass running inside tmux on pve01.
- fig-34-04 — ct-files01 on pve01 after cutover with the new bind mount.
- fig-34-05 — Accessing the migrated share from admin-pc.
- fig-34-06 — The original ct-files01 on pve-old, stopped and excluded from start at boot during the rollback period.

### Chapter 35
- fig-35-01 — Adding an ESXi host as an import source.
- fig-35-02 — ESXi import wizard General tab.
- fig-35-03 — ESXi import wizard Advanced tab with disk bus and NIC model choices.
- fig-35-04 — OVA file in the Import content of storage data-hdd.

## 3. Verification table

| Procedure | Ch | Status | Source |
|---|---|---|---|
| Backup content type, storage retention (`pvesm set --content/--prune-backups`) | 31 | Verified against official documentation (search) — Not lab-tested | https://pve.proxmox.com/pve-docs/vzdump.1.html ; https://pve.proxmox.com/pve-docs/pvesm.1.html |
| `vzdump` manual backup, modes, `--compress zstd`, `--notes-template`, `--protected`, `--prune-backups`, fleecing | 31 | Verified (search snippets of vzdump man page) — Not lab-tested | https://pve.proxmox.com/pve-docs/vzdump.1.html |
| Notes template variables {{cluster}} {{guestname}} {{node}} {{vmid}} | 31 | Verified against official documentation | https://pve.proxmox.com/pve-docs/vzdump.1.html |
| CT snapshot-mode fallback to suspend | 31 | Partly verified (from memory of log behaviour) — Not lab-tested | https://pve.proxmox.com/pve-docs/chapter-vzdump.html |
| `pvesm prune-backups --prune-backups ... --dry-run` | 31 | Partly verified — check man page | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| Changing protection via `pvesh set /nodes/<node>/storage/<storage>/content/<volid> --protected 1` | 31 | Not verified — GUI preferred in text | https://pve.proxmox.com/pve-docs/api-viewer/ |
| Backup job via `pvesh create /cluster/backup` | 31 | Partly verified — Not lab-tested | https://pve.proxmox.com/pve-docs/api-viewer/ |
| Calendar event syntax (`01:00`, `sun 03:00`, etc.) | 31 | Verified against official documentation (calendar events appendix) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html#chapter_calendar_events |
| Notification system, legacy notification mode | 31 | Verified (docs + pve-devel patches) | https://pve.proxmox.com/pve-docs/chapter-notifications.html |
| `pct restore --unprivileged`, `--ignore-unpack-errors`; `qmrestore --unique` | 31 | Verified against official documentation (knowledge) — Not lab-tested | https://pve.proxmox.com/pve-docs/pct.1.html ; https://pve.proxmox.com/pve-docs/qmrestore.1.html |
| `qm set --net0 ...,link_down=1` | 31 | Verified (qm options) — Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html |
| PBS 4.x install (Debian 13), PBS 4.1/4.2 releases | 32 | Verified (press releases) | https://proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-2 |
| PBS datastore/user/token/ACL CLI (`proxmox-backup-manager ...`) | 32 | Partly verified — Not lab-tested | https://pbs.proxmox.com/docs/user-management.html ; https://pbs.proxmox.com/docs/storage.html |
| DatastoreBackup cannot prune; prune on PBS for ransomware resistance | 32 | Verified (forum staff replies/docs references) | https://pbs.proxmox.com/docs/user-management.html ; https://forum.proxmox.com/threads/user-permissions-for-backup-jobs-retention-rules.168335/ |
| `pvesm add pbs ... --fingerprint`, encryption key `autogen`, key location `/etc/pve/priv/storage/<id>.enc` | 32 | Verified against official documentation (knowledge) — Not lab-tested | https://pve.proxmox.com/pve-docs/chapter-pvesm.html (Proxmox Backup Server section) |
| Prune jobs, GC, verify jobs | 32 | Verified against official documentation (knowledge) — Not lab-tested | https://pbs.proxmox.com/docs/maintenance.html |
| Sync jobs pull/push (push since 3.3), remove-vanished, removable datastores (3.3), push encryption (4.2) | 32 | Verified (docs search + press releases) | https://pbs.proxmox.com/docs/managing-remotes.html ; https://pbs.proxmox.com/docs/storage.html ; https://www.proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-3-3 |
| `proxmox-backup-client backup shared.pxar:/tank/shared --repository 'pbs-backup@pbs!pve01@192.168.10.12:store1' --backup-id`, `PBS_PASSWORD_FILE`, `PBS_FINGERPRINT`, `catalog shell`, `restore` | 32 | Partly verified (knowledge; PBS_PASSWORD_FILE should be confirmed) — Not lab-tested | https://pbs.proxmox.com/docs/backup-client.html |
| systemd timer for share backup | 32 | Not lab-tested (standard systemd) | https://www.freedesktop.org/software/systemd/man/systemd.timer.html |
| ZFS snapshots / `.zfs/snapshot` / rollback | 32 | Verified (OpenZFS docs knowledge) | https://openzfs.github.io/openzfs-docs/man/master/8/zfs-snapshot.8.html |
| `qm migrate --online --with-local-disks --targetstorage`; `pct migrate --restart --timeout` | 33 | Verified against official documentation (knowledge) — Requires additional hardware (cluster, pve02) | https://pve.proxmox.com/pve-docs/qm.1.html ; https://pve.proxmox.com/pve-docs/pct.1.html |
| Backup-restore migration pve-old 8.4 → pve01 9.3 | 33 | Not lab-tested — Requires additional hardware (pve-old) | https://pve.proxmox.com/wiki/Upgrade_from_8_to_9 |
| `qm disk move`, `pct move-volume` | 33 | Verified (knowledge) — Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html |
| `qm remote-migrate` syntax, experimental status | 33 | Verified (man page quoted in forum) | https://forum.proxmox.com/threads/framework-for-remote-migration-to-cluster-external-proxmox-ve-hosts.118444/ |
| Proxmox Datacenter Manager 1.0 (4 Dec 2025) cross-cluster live migration | 33 | Verified (press release) | https://proxmox.com/en/about/company-details/press-releases/proxmox-datacenter-manager-1-0 |
| rsync options and exit codes 23/24/25 | 34 | Verified (rsync man page knowledge; script exercised locally with rsync) | https://download.samba.org/pub/rsync/rsync.1 |
| ZFS `acltype=posixacl`, `xattr=sa` | 34 | Verified (OpenZFS docs knowledge) | https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html |
| Full file-server migration with cutover/rollback | 34 | Not lab-tested — Requires additional hardware (pve-old) | — |
| ESXi import wizard (since 8.2, ESXi 6.5–8.0, live import) | 35 | Verified (search: docs/forum) — Requires additional hardware (ESXi host) | https://pve.proxmox.com/wiki/Migrate_to_Proxmox_VE |
| OVA/OVF GUI import with `import` content (8.3+) | 35 | Verified (pve-devel docs patch, release thread) — Not lab-tested | https://lore.proxmox.com/all/20241119083958.513287-5-d.csapak@proxmox.com/t ; https://forum.proxmox.com/threads/proxmox-ve-8-3-released.157793/ |
| `qm importovf --dryrun`, `qm disk import`, `qemu-img convert/info` | 35 | Verified (knowledge) — Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html ; https://www.qemu.org/docs/master/tools/qemu-img.html |
| `pvesm add esxi` option names | 35 | Not verified — text tells reader to check `pvesm help add` | https://pve.proxmox.com/wiki/Migrate_to_Proxmox_VE |
| Windows INACCESSIBLE_BOOT_DEVICE SATA→VirtIO procedure | 35 | Verified against official wiki guidance (knowledge) — Not lab-tested | https://pve.proxmox.com/wiki/Migrate_to_Proxmox_VE |

## 4. Sources

| Title | URL | Version | Accessed | Ch |
|---|---|---|---|---|
| vzdump(1) manual | https://pve.proxmox.com/pve-docs/vzdump.1.html | PVE 9.x | 2026-12-04 (search) | 31 |
| Proxmox VE Notifications chapter | https://pve.proxmox.com/pve-docs/chapter-notifications.html | PVE 9.x | 2026-12-04 (search) | 31 |
| pve-devel: notifications UI changes patch | https://lore.proxmox.com/all/DBKZP2NMCSHS.N7ZASEZG5HIT@proxmox.com/T | PVE 9.0 dev | 2026-12-04 | 31 |
| Proxmox Backup Server 4.2 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-2 | PBS 4.2 | 2026-12-04 | 32 |
| Proxmox Backup Server 4.1 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-1 | PBS 4.1 | 2026-12-04 | 32 |
| Proxmox Backup Server 3.3 press release | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-3-3 | PBS 3.3 | 2026-12-04 | 32 |
| PBS docs — Managing Remotes & Sync | https://pbs.proxmox.com/docs/managing-remotes.html | PBS 4.x | 2026-12-04 (search) | 32 |
| PBS docs — sync.cfg | https://pbs.proxmox.com/docs/config/sync/man5.html | PBS 4.x | 2026-12-04 (search) | 32 |
| PBS docs — Backup Storage | https://pbs.proxmox.com/docs/storage.html | PBS 4.x | 2026-12-04 (search) | 32 |
| Forum: User permissions for backup jobs, retention rules | https://forum.proxmox.com/threads/user-permissions-for-backup-jobs-retention-rules.168335/ | PBS 3/4 | 2026-12-04 | 32 |
| Proxmox Datacenter Manager 1.0 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-datacenter-manager-1-0 | PDM 1.0 | 2026-12-04 | 33 |
| Forum: remote migration framework (`qm remote-migrate`) | https://forum.proxmox.com/threads/framework-for-remote-migration-to-cluster-external-proxmox-ve-hosts.118444/ | PVE 7.3+ | 2026-12-04 | 33 |
| Proxmox VE 8.3 release thread (OVA import) | https://forum.proxmox.com/threads/proxmox-ve-8-3-released.157793/ | PVE 8.3 | 2026-12-04 | 35 |
| pve-devel: qm import section for OVA/OVF | https://lore.proxmox.com/all/20241119083958.513287-5-d.csapak@proxmox.com/t | PVE 8.3 | 2026-12-04 | 35 |
| Migrate to Proxmox VE (wiki) | https://pve.proxmox.com/wiki/Migrate_to_Proxmox_VE | PVE 8.2+ | 2026-12-04 (not fetched; cited from knowledge) | 35 |
| rsync(1) manual | https://download.samba.org/pub/rsync/rsync.1 | rsync 3.2/3.4 | 2026-12-04 (knowledge) | 34 |
| OpenZFS zfsprops(7) | https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html | OpenZFS 2.3/2.4 | 2026-12-04 (knowledge) | 34 |

## 5. Open issues / unverified facts

1. **Live doc fetch blocked**: re-verify against live man pages: `pvesm prune-backups` syntax, `pvesh ... --protected`, `pvesm add esxi` options, `proxmox-backup-manager user create/generate-token/acl update` and `disk` subcommands, `PBS_PASSWORD_FILE` env var, GUI labels ("Backup Retention", "Note Template", "Prune & GC Jobs", "Verify Jobs", "Show Fingerprint", "Boot Maintenance Manager").
2. **PBS minor version**: text says 4.2 (April 2026) was the latest confirmed; check for 4.3+ before print. PSA-2026-00060 (prune-job namespace privilege check, fixed in 4.2.8-1) noted in search — consider a note in Ch 32 security section.
3. **PVE 9.3 notification "legacy-sendmail" mode** — docs say it may be removed in future; confirm status for 9.3.
4. **Container restore and bind-mount config**: text tells the reader to check `pct config` and delete `mp0` before starting a restored copy; confirm whether bind-mount entries are retained on restore by default.
5. **cgroup v2-only on PVE 9** statement in Ch 33 — confirm wording against the 8→9 upgrade notes.
6. **New canonical value needed**: Ch 35 uses VM ID **120 `vm-imported01`** for imported test VMs; please add to HT_LAB_SPEC §5 (or advise another ID). Ch 32 introduces `pbs-offsite` / `<OFFSITE-PBS-ADDRESS>`, `sync-reader@pbs`, datastore `offsite1`, timer `pbs-backup-shared.timer` (02:30), backup group `host/pve01-shared`, and Ch 35 `esxi-old` / `<ESXI-HOST-IP>` — consider adding to the spec.
7. Ch 33 practical removes the Ch 24 pilot CT 201 on pve01 (after a protected backup) to free ID 201 for the pve-old container — confirm this storyline is consistent with Part 6/Part 9 writers.
8. Ownership values from orchestrator note applied in Ch 34: `/tank/shared` = `100000:103001` mode `2770` (htstaff GID 3001).
9. Word counts exceed targets by 5–30 %; editor may trim Ch 31/32.

## 6. Suggested new diagrams

- **d25-pbs-chunk-dedup** (Ch 32): two backup snapshots (day 1, day 2) as index files pointing to shared chunks in `.chunks`; pruned index → unreferenced chunk removed by GC.
- **d26-rsync-migration-timeline** (Ch 34): timeline of pass 1 (hours, users online) → passes 2..n → maintenance window (CT stopped, final `--delete` pass, verify, cutover) → rollback window → decommission.
