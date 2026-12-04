# QA Report — Part Three: Storage Management (Chapters 9–12)

Date: 2026-12-04. Target release: Proxmox VE 9.3 (Debian 13 "Trixie").
No live Proxmox lab was available. **Nothing in these chapters has been lab-tested.** All terminal output is labelled illustrative.

**Important limitation:** direct page fetches from `pve.proxmox.com`, `lore.proxmox.com` (and other proxmox.com hosts) were blocked by this session's network policy (DNS not resolvable). Verification was done through web-search results that quote or summarise the official pages, forum posts by Proxmox staff and mailing-list patches. Every item marked "Verified" below should be re-checked against the live admin guide before print (the session must allow `pve.proxmox.com` for that).

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_03/part03-intro.md | 329 | — |
| 03_Manuscript/Part_03/ch09-understanding-storage.md | 4,440 | 3,200 |
| 03_Manuscript/Part_03/ch10-configuring-local-storage.md | 3,884 | 3,800 |
| 03_Manuscript/Part_03/ch11-zfs-for-beginners.md | 4,233 | 3,800 |
| 03_Manuscript/Part_03/ch12-network-storage.md | 3,714 | 3,200 |
| 07_Assessments/review_answers/ch09.md – ch12.md | — | — |

Total Part Three manuscript: 16,600 words (wc counts code blocks and tables).

## Per-chapter figures

### Chapter 9
Diagrams: Figure 9.1 `d09-storage-architecture`; Figure 9.2 `d23-snapshot-vs-backup`.
Screenshots:
- fig-09-03 — Datacenter → Storage on pve01 showing `local` and `local-lvm`.
- fig-09-04 — Edit dialog for the `local` directory storage with Content drop-down expanded.
- fig-09-05 — `local-lvm (pve01)` storage summary with usage graph and VM Disks / CT Volumes entries.
- fig-09-06 — pve01 → Disks listing the NVMe system disk and the two unused hard disks.

### Chapter 10
Diagrams: none.
Screenshots:
- fig-10-01 — pve01 → Disks showing the system NVMe in use and three unused hard disks.
- fig-10-02 — Wipe Disk confirmation for `/dev/sdc` with serial visible.
- fig-10-03 — Create: Directory dialog (sdc, ext4, `data-hdd`).
- fig-10-04 — Editing `data-hdd`: content limited to backups and ISO images.
- fig-10-05 — Create: Thinpool dialog (`/dev/sdb`, `thin-test`).
- fig-10-06 — Uploading Debian 13 netinst ISO to `data-hdd` with SHA-512 verification.
- fig-10-07 — Templates dialog filtered for `debian-13`.
- fig-10-08 — Move disk dialog, Delete source unticked.

### Chapter 11
Diagrams: Figure 11.1 `d12-zfs-architecture`; Figure 11.5 `d23-snapshot-vs-backup`.
Screenshots:
- fig-11-02 — Create: ZFS dialog (`tank`, Mirror, compression on, ashift 12, Add Storage unticked).
- fig-11-03 — Disks → ZFS → `tank` detail, mirror ONLINE.
- fig-11-04 — Add: ZFS dialog (`tank-zfs`, pool `tank`, Thin provision).
- fig-11-06 — Disks → ZFS listing `practice` pool DEGRADED (fallback: shell output, labelled illustrative).

### Chapter 12
Diagrams: Figure 12.1 `d13-network-storage`.
Screenshots:
- fig-12-02 — Add: NFS dialog for `nas-nfs`.
- fig-12-03 — Backup Retention tab of the NFS storage dialog.
- fig-12-04 — Add: SMB/CIFS dialog for `nas-smb`.
- fig-12-05 — Datacenter → Storage after Part Three (six storages).
- fig-12-06 — Resource tree with `nas-nfs` grey question mark while nas01 offline.

## Verification table

| Procedure / fact | Ch | Status | Source |
|---|---|---|---|
| Storage types, shared/levels, content types, storage.cfg format | 9 | Verified against official documentation (via search summary); Not lab-tested | https://pve.proxmox.com/pve-docs/chapter-pvesm.html |
| `import` content type (OVA/OVF via file storage `import/` folder) | 9 | Partially verified (docs patch Nov 2024; exact first release in 8.x series not confirmed) | https://lore.proxmox.com/pve-devel/20241119083958.513287-2-d.csapak@proxmox.com ; https://forum.proxmox.com/threads/what-is-the-storage-content-type-of-import-used-for.167791/ |
| Thick-LVM snapshots as volume chains = technology preview in PVE 9 | 9, 12 | Verified against official documentation patch (status in 9.3 not directly confirmed) | https://lists.proxmox.com/pipermail/pve-devel/2025-September/075176.html |
| GlusterFS plugin not available in PVE 9 | 9 | Not verified in this session (from prior knowledge of PVE 9.0 release notes) | https://pve.proxmox.com/wiki/Roadmap |
| `pvesm status/list/path` | 9 | Verified against official documentation (man page via search); Not lab-tested | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| Disk identification (`lsblk`, `blkid`, by-id) | 10 | Standard Linux tools; Not lab-tested | man lsblk, blkid |
| GUI Disks → Wipe Disk / Directory (mounts at /mnt/pve/<name>) | 10 | Partially verified (forum/docs summaries); Not lab-tested | https://forum.proxmox.com/threads/i-cant-create-any-directory.70514 |
| CLI directory storage (sgdisk, mkfs.ext4, fstab nofail, `pvesm add dir --is_mountpoint yes`) | 10 | Verified against official documentation (pvesm options); Not lab-tested | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| LVM-thin create/remove (GUI & CLI) | 10 | Not lab-tested; `pvesm add lvmthin` syntax per docs | https://pve.proxmox.com/wiki/Storage:_LVM_Thin |
| ISO upload / Download from URL with checksum | 10 | Not lab-tested; GUI labels from memory — verify | https://pve.proxmox.com/pve-docs/chapter-pvesm.html |
| Debian ISO verification (SHA512SUMS, signatures) | 10 | Verified against official documentation | https://wiki.debian.org/VerifyISOImage ; https://www.debian.org/download |
| `pveam update/available/download/list`; template version must be copied | 10 | Partially verified (forum: 404 on guessed name) | https://forum.proxmox.com/threads/trying-to-download-debian-13-template-gives-debian-13-standard_13-1-1_amd64-tar-zst-not-found.173175/ |
| `qm disk move`, `--delete`, `pct move-volume` | 10 | Verified via third-party man page and wiki summary; Not lab-tested | https://pve.proxmox.com/wiki/Storage_Migration ; https://linuxcommandlibrary.com/man/qm-disk |
| ZFS ARC default 10% RAM, max 16 GiB, new installs ≥ 8.1; ext4 installs from 8.4 installer | 11 | Verified (wiki text quoted in search + staff forum post) | https://pve.proxmox.com/wiki/ZFS_on_Linux ; https://forum.proxmox.com/threads/bug-zfs-arc-cache-not-set-to-10-if-zfs-is-created-after-setup.163263/ |
| ARC rule of thumb "2 GiB + 1 GiB per TiB" | 11 | Not verified this session (recalled from admin guide) | https://pve.proxmox.com/pve-docs/chapter-sysadmin.html#sysadmin_zfs_limit_memory_usage |
| `zfs_arc_max` via /etc/modprobe.d/zfs.conf, runtime /sys, update-initramfs | 11 | Verified against official documentation (search summary); Not lab-tested | https://pve.proxmox.com/wiki/ZFS_on_Linux |
| Monthly scrub: second Sunday (cron.d/zfsutils-linux), trim first Sunday | 11 | Verified against Debian packaging source; Proxmox syncs with Debian upstream (2021 patch) — confirm file on a PVE 9.3 host | https://sources.debian.org/src/zfs-linux/2.3.2-2/debian/zfsutils-linux.cron.d ; https://lists.proxmox.com/pipermail/pve-devel/2021-June/048760.html |
| Create mirror pool (GUI & `zpool create -o ashift=12 ... mirror by-id`) | 11 | Verified against OpenZFS docs (syntax); Not lab-tested; **Requires additional hardware** (2 HDDs) | https://openzfs.github.io/openzfs-docs/man/master/8/zpool-create.8.html |
| `pvesm add zfspool --pool --sparse` | 11 | Verified against official documentation (option names); Not lab-tested | https://pve.proxmox.com/pve-docs/pvesm.1.html |
| Snapshot / rollback demo | 11 | Standard OpenZFS; Not lab-tested | https://openzfs.github.io/openzfs-docs/man/master/8/zfs-rollback.8.html |
| Disk replacement `zpool replace`; file-backed practice pool | 11 | Standard OpenZFS; Not lab-tested | https://openzfs.github.io/openzfs-docs/man/master/8/zpool-replace.8.html |
| ZED email (`ZED_EMAIL_ADDR`, `ZED_NOTIFY_VERBOSE`) | 11 | Not lab-tested; from admin guide (recalled) | https://pve.proxmox.com/pve-docs/chapter-sysadmin.html |
| nas01 NFS server (`nfs-kernel-server`, /etc/exports, exportfs) | 12 | Standard Debian; Not lab-tested; **Requires additional hardware** (nas01) | https://manpages.debian.org/trixie/nfs-kernel-server/exports.5.en.html |
| nas01 Samba share, `smbpasswd`, `testparm` | 12 | Standard Samba; Not lab-tested | https://manpages.debian.org/trixie/samba-common-bin/smb.conf.5.en.html |
| `pvesm add nfs ... --options vers=4.2`; `pvesm add cifs ... --smbversion` | 12 | Verified against official documentation (search summary of pvesm man page and Storage: NFS/CIFS) | https://pve.proxmox.com/wiki/Storage:_NFS ; https://pve.proxmox.com/wiki/Storage:_CIFS |
| SMB password in /etc/pve/priv/storage/<id>.pw (legacy `.cred`) | 12 | Partially verified (forum users incl. version notes; official page still mentions `.cred`) — check on 9.3 host | https://forum.proxmox.com/threads/problem-creating-storage-via-cli-pvesm-add-cifs-since-pve-6-1-8.70809/ |
| `--password` without value prompts | 12 | Partially verified (docs synopsis shows `[--password]`) | https://pve.proxmox.com/wiki/Storage:_CIFS |
| Grey `?` = pvestatd cannot collect status; single loop | 12 | Partially verified (forum posts) | https://forum.proxmox.com/threads/grey-question-mark-on-storages.169813/ |
| Root squash conflict with Proxmox root operations | 12 | Not verified against official docs (general NFS behaviour + community practice) | https://manpages.debian.org/trixie/nfs-kernel-server/exports.5.en.html |
| iSCSI overview (iscsi + LVM on top) | 12 | Overview only, from admin guide (recalled) | https://pve.proxmox.com/wiki/Storage:_iSCSI |

## Sources

| Title | URL | Version | Accessed | Ch |
|---|---|---|---|---|
| Proxmox VE Admin Guide — Proxmox VE Storage | https://pve.proxmox.com/pve-docs/chapter-pvesm.html | 9.x | 2026-12-04 (via search) | 9–12 |
| pvesm(1) manual | https://pve.proxmox.com/pve-docs/pvesm.1.html | 9.x | 2026-12-04 (via search) | 9–12 |
| Storage: NFS (wiki) | https://pve.proxmox.com/wiki/Storage:_NFS | current | 2026-12-04 (via search) | 12 |
| Storage: CIFS (wiki) | https://pve.proxmox.com/wiki/Storage:_CIFS | current | 2026-12-04 (via search) | 12 |
| ZFS on Linux (wiki) / sysadmin chapter | https://pve.proxmox.com/wiki/ZFS_on_Linux | 8.1+/9.x | 2026-12-04 (via search) | 11 |
| [pve-devel] docs: lvm snapshot-as-volume-chain is a technology preview | https://lists.proxmox.com/pipermail/pve-devel/2025-September/075176.html | 9.0 | 2026-12-04 | 9 |
| [pve-devel] docs: qm import section OVA/OVF (import content type) | https://lore.proxmox.com/pve-devel/20241119083958.513287-2-d.csapak@proxmox.com | 8.3 cycle | 2026-12-04 (via search) | 9 |
| Forum: ZFS ARC not set to 10% if ZFS created after setup | https://forum.proxmox.com/threads/bug-zfs-arc-cache-not-set-to-10-if-zfs-is-created-after-setup.163263/ | 8.1–8.4 | 2026-12-04 | 11 |
| Debian zfs-linux cron.d file | https://sources.debian.org/src/zfs-linux/2.3.2-2/debian/zfsutils-linux.cron.d | 2.3.2-2 (trixie) | 2026-12-04 | 11 |
| [pve-devel] sync scrub and trim cronjobs with debian upstream | https://lists.proxmox.com/pipermail/pve-devel/2021-June/048760.html | zfsonlinux pkg | 2026-12-04 | 11 |
| Forum: debian-13-standard template not found | https://forum.proxmox.com/threads/trying-to-download-debian-13-template-gives-debian-13-standard_13-1-1_amd64-tar-zst-not-found.173175/ | 9.x | 2026-12-04 | 10 |
| Forum: grey question mark on storages | https://forum.proxmox.com/threads/grey-question-mark-on-storages.169813/ | 9.x | 2026-12-04 | 12 |
| Forum: pvesm add cifs since 6.1-8 (.pw path) | https://forum.proxmox.com/threads/problem-creating-storage-via-cli-pvesm-add-cifs-since-pve-6-1-8.70809/ | 6.x–7.x | 2026-12-04 | 12 |
| Forum: qm disk move --delete data-loss report | https://forum.proxmox.com/threads/qm-disk-move-offline-delete-removes-source-although-target-file-is-missing-failed-to-stat-%E2%80%93-task-ok-data-loss.187166/ | 9.x | 2026-12-04 | 10 |
| Storage Migration (wiki) | https://pve.proxmox.com/wiki/Storage_Migration | current | 2026-12-04 (via search) | 10 |
| Debian — Verifying authenticity of Debian ISOs | https://wiki.debian.org/VerifyISOImage | Debian 13 | 2026-12-04 | 10 |
| Debian — Downloading Debian | https://www.debian.org/download | 13.x | 2026-12-04 | 10 |
| OpenZFS zpool/zfs man pages | https://openzfs.github.io/openzfs-docs/ | 2.3 | 2026-12-04 (not fetched; reference) | 11 |
| exports(5), smb.conf(5) Debian manpages | https://manpages.debian.org/ | trixie | 2026-12-04 (not fetched; reference) | 12 |

## Open issues / unverified facts

1. **Network access:** pve.proxmox.com could not be fetched. Re-verify GUI labels (Create: Directory / Thinpool / ZFS dialogs, "Add Storage" checkbox, Upload/Download from URL hash fields, VM "Disk Action → Move Storage", CT "Volume Action", Disks → LVM-Thin "More → Destroy") on a PVE 9.3 host or in the live docs.
2. **Spec conflict — `data-hdd` path:** the GUI Directory wizard mounts at `/mnt/pve/data-hdd`, not `/mnt/data-hdd` as in HT_LAB_SPEC. The chapter presents both, says later chapters reference only the storage ID, and the CLI path matches the spec. Editors may wish to amend the spec to note "/mnt/data-hdd (CLI) or /mnt/pve/data-hdd (GUI)".
3. **Spec conflict — disk count:** reference hardware lists only NVMe + 2 HDDs (both for `tank`), but `data-hdd` is "ext4 on second disk". The chapters assume a **third disk** (`/dev/sdc`) and give a fallback (Section 11.17: recreate `data-hdd` as ZFS dataset `tank/data-hdd` mounted at `/mnt/data-hdd`). Suggest updating HT_LAB_SPEC §3 to add "1 × spare disk (≥500 GB) for data-hdd".
4. **Temporary storage ID `thin-test`** (Ch 10 LVM-thin practice on /dev/sdb, removed afterwards) is not in the spec; it is explicitly temporary.
5. `import` content type: exact release that introduced it (8.2 vs 8.3) not confirmed; text says "during the Proxmox VE 8 series". Whether 9.3 lists `import` on `local` by default not confirmed.
6. SMB password file path `/etc/pve/priv/storage/<id>.pw` — confirmed only by forum reports; official CIFS wiki page still mentions `<id>.cred`. Check on a 9.3 host.
7. Thick-LVM volume-chain snapshot "technology preview" status confirmed for 9.0/9.1; confirm still preview in 9.3.
8. GlusterFS removal in PVE 9 stated from prior knowledge, not re-verified this session.
9. ARC sizing rule of thumb (2 GiB + 1 GiB/TiB) and ZED variables recalled from admin guide, not fetched.
10. Debian netinst file name uses placeholder `debian-13.N.0-amd64-netinst.iso` (current point release unknown; search showed 13.5/13.6 mirrors). Template version left as `<VERSION>`.
11. NFS root-squash guidance (HT Lab uses `no_root_squash` restricted to .10/.11/.12) is a design decision; recommend a lab test of vzdump to `nas-nfs` with both root_squash and no_root_squash before print.
12. Cross-references assumed: Ch 8 configured root@pam mail/notifications to alerts@example.com; Ch 31 first backup to nas-nfs; Ch 21 storage VLAN 40. Check consistency with those chapters' authors.

## Suggested new diagrams

- **d25-disk-to-storage-mapping** (Ch 10): pve01 physical disks (nvme0n1, sda, sdb, sdc) → partitions/VG/pool → Proxmox storage IDs (`local`, `local-lvm`, `tank-zfs`, `data-hdd`), with by-id labels. Helps beginners connect Section 10.3 to Table 9.4.
- **d26-zfs-vdev-layouts** (Ch 11): side-by-side mirror, RAIDZ1, RAIDZ2 and striped mirrors with usable capacity and failures tolerated; greyscale patterns.
