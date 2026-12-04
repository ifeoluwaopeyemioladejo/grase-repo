# Technical Verification Register

Generated 2026-12-04 by `tools/aggregate_reports.py` from the part reports.

**Status key:** `Tested — physical lab` · `Tested — virtual lab` · `Verified against official documentation` · `Not tested` · `Requires additional hardware`.

> **Overall position at this draft:** no procedure has yet been tested in a laboratory (Blocker B1). Statements marked *verified* were desk-checked against official documentation or official source files (pve-docs source mirror, Debian, Docker, Traefik, WireGuard, Samba, PostgreSQL, OpenZFS docs) or, where the official sites were blocked, against search-result extracts (⚑ — re-check). Update this register as the lab test plan (`LAB_TEST_PLAN.md`) is executed.


## QA Report — Part One: Understanding Virtualisation (Chapters 1–4)

### Verification table

| Procedure / fact | Chapter | Status | Source |
|---|---|---|---|
| Consolidation audit thought exercise | 1 | Not lab-tested (no Proxmox steps) | — |
| PVE 9.3 released 25 Nov 2026, Debian 13 base | 2 | Verified against official documentation (press release via search) | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 |
| PVE 9.0 released 5 Aug 2025, Debian 13, kernel 6.14 | 2 | Verified against official documentation (press release via search) | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-0 |
| PVE 8 EOL August 2026 | 2 | Verified against official documentation (via forum/roadmap summaries; date commonly given as 2026-08-31) — re-check Roadmap page | https://pve.proxmox.com/wiki/Roadmap ; https://forum.proxmox.com/goto/post?id=786304 |
| AGPLv3 licensing | 2 | Verified against official documentation | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-0 |
| Subscription levels Community/Basic/Standard/Premium, per socket, all include enterprise repo, same level across cluster | 2 | Verified against official documentation (pricing page via search; page fetch blocked) | https://www.proxmox.com/en/products/proxmox-virtual-environment/pricing |
| Repositories pve-enterprise / pve-no-subscription / pve-test; deb822 `.sources` example | 2 | Verified against official documentation (wording consistent with Ch 8 author's verification); not lab-tested | https://pve.proxmox.com/wiki/Package_Repositories |
| `pve8to9` checklist and 8→9 upgrade guide | 2 | Verified against official documentation (mentioned only; procedure in Ch 39) | https://pve.proxmox.com/wiki/Upgrade_from_8_to_9 |
| PBS 4.x on Debian 13 | 2 | Verified against official documentation (PBS 4.1 press release, Nov 2025) | https://proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-1 |
| Proxmox Datacenter Manager 1.0 stable, Dec 2025, AGPLv3, Debian 13 | 2 | Verified against official documentation (press release via search) | https://proxmox.com/en/about/company-details/press-releases/proxmox-datacenter-manager-1-0 |
| Free ESXi withdrawn Feb 2024, reinstated with 8.0 U3e (Apr 2025), unsupported | 2 | Verified against vendor KB (via search) | https://knowledge.broadcom.com/external/article/399823 |
| Interface-name pinning tool in PVE 9 (mentioned without command) | 2 | Verified against forum staff posts only; details deferred | https://forum.proxmox.com/threads/pve-9-0-beta-and-proxmox-network-interface-pinning.168685/ |
| Check CPU virtualisation: `lscpu \| grep -i virtualization`, `grep -E -c '(vmx\|svm)' /proc/cpuinfo` | 3 | Not lab-tested (standard util-linux / procfs behaviour) | https://man7.org/linux/man-pages/man1/lscpu.1.html |
| System requirements (64-bit CPU with VT-x/AMD-V; RAM for host + guests; extra for ZFS/Ceph) | 3 | Verified against official documentation (from prior knowledge of admin guide; page fetch blocked — re-check) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html#install_recommended_requirements |
| Do not use ZFS on hardware RAID | 3 | Verified against official documentation (admin guide ZFS chapter; re-check) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html#chapter_zfs |
| ZFS ARC default limit 10% RAM capped 16 GiB on new installs | 3, 4 | Verified against official documentation (consistent with Ch 11 author's verification) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html#sysadmin_zfs_limit_memory_usage |
| Electricity cost formula and worked example | 3 | Arithmetic checked; unit price £0.26/kWh is a labelled assumption | — |
| Hardware selection checklist | 3 | Not lab-tested | — |
| HT Lab IP plan, inventories, storage plan, backups, resource worksheet | 4 | Derived from HT_LAB_SPEC.md; not lab-tested | — |


### Open issues / facts not fully verified

1. **Network access:** pve.proxmox.com and www.proxmox.com could not be fetched; re-verify all Ch 2 and Ch 3 facts against the live pages before print.
2. **Subscription details:** Ch 2 names the four levels and describes support in general terms only (no ticket counts, response times or prices). Search summaries mention 24/7 ticket support being added to Premium from 19 Oct 2026 and to Standard by end of 2026 — deliberately not included; verify before adding.
3. **PVE 8 EOL exact day:** text says "August 2026" (sources indicate 31 August 2026).
4. **Kernel versions:** Ch 2 table states 6.14 at 9.0 and "newer series in later 9.x releases". Search results indicate 9.3 defaults to a 7.0-series kernel with 7.3 opt-in, and a Debian 13.8 base — not stated in text because unconfirmed by a page fetch. Proxmox VE 8 "6.8 for most of the 8.x life" also needs confirming.
5. **First release year 2008** for Proxmox VE (Ch 2) — from general knowledge; verify.
6. **Hyper-V statement** ("Microsoft no longer releases a new free standalone Hyper-V Server") and **VirtualBox base GPLv3 / Extension Pack licence** — from general knowledge; verify on vendor sites.
7. **Memory test in installer boot menu** (Ch 3 tip) is hedged ("on many releases"); confirm whether the PVE 9.3 ISO still includes it.
8. **Realtek / Intel I225-V NIC notes** (Ch 3) are deliberately general; no specific driver package names given.
9. **Cross-reference dependencies:** Ch 3 refers to Ch 36 (NUMA, vCPU tuning), Ch 37 (SSD wear monitoring) and Ch 39 (UPS/NUT discussion); Ch 4 refers to Ch 10's two-disk route and Ch 11's 4 GiB ARC limit (both confirmed present in Part 3 drafts). Editors should confirm Ch 36/37/39 cover those topics.
10. **Consistency note:** Ch 4 and the spreadsheets were aligned with Part Three drafts: `data-hdd` on a third disk (`sdc`, 1 TB example) and ZFS ARC limit 4 GiB on pve01. HT_LAB_SPEC lists only "2 × 2 TB SATA HDD" in the reference hardware; suggest adding "optional third disk (e.g. 1 TB) for data-hdd" to the spec.
11. **IP plan ranges** (.20–.49 storage, .100–.149 VMs, .200–.249 CTs; VM IDs 150–199 to be avoided on the flat LAN) are a Part One design elaboration consistent with, but not stated in, HT_LAB_SPEC. Suggest adding them to the spec.


## QA Report — Part Two: Installing and Configuring Proxmox (Chapters 5–8)

### 3. Verification table

Primary source: the official Proxmox VE documentation sources (`pve-docs` repository, version **9.3.1**, changelog dated 25 Nov 2026), read via the GitHub mirror `raw.githubusercontent.com/proxmox/pve-docs/master/` because `pve.proxmox.com` and `proxmox.com` were not reachable from the drafting environment. These `.adoc` files are what pve.proxmox.com/wiki and /pve-docs are generated from; the canonical URLs are listed.

| Procedure (chapter) | Status | Source |
|---|---|---|
| Download ISO from proxmox.com (5.3) | Verified against official docs (URL path); download-page layout Not lab-tested | pve-docs `pve-installation-media.adoc` → https://pve.proxmox.com/wiki/Prepare_Installation_Media |
| SHA-256 check: `sha256sum`, `Get-FileHash`, `shasum -a 256` (5.4) | Not lab-tested (standard OS tools; syntax from man pages / Microsoft docs) | https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/get-filehash ; GNU coreutils `sha256sum(1)` |
| USB via Etcher, Rufus DD mode, `dd` (5.5) | Verified against official docs; Not lab-tested | https://pve.proxmox.com/wiki/Prepare_Installation_Media |
| Firmware: VT-x/AMD-V, IOMMU auto-enabled on kernel ≥ 6.8 (5.6) | Verified against official docs | pve-docs `pve-system-requirements.adoc`, `qm-pci-passthrough.adoc` → https://pve.proxmox.com/wiki/System_Requirements , https://pve.proxmox.com/wiki/PCI(e)_Passthrough |
| Secure Boot supported since 8.1; memtest needs SB off (5.6.4, 6.3) | Verified against official docs | pve-docs `system-booting.adoc`, `pve-installation.adoc` → https://pve.proxmox.com/wiki/Host_Bootloader , https://pve.proxmox.com/wiki/Installation |
| Boot menu options incl. TUI, serial, debug, automated, rescue, memtest (6.3) | Verified against official docs | https://pve.proxmox.com/wiki/Installation |
| `nomodeset` procedure (6.3.1) | Verified against official docs | same |
| Automated installation overview (6.3.2) | Verified against official docs (summary only) | https://pve.proxmox.com/wiki/Automated_Installation (via `pve-installation.adoc`) |
| File systems ext4/XFS/ZFS RAID0/1/10/RAIDZ-1/2/3/Btrfs tech preview, minimum disks (6.5.1) | Verified against official docs | `pve-installation.adoc`, `local-zfs.adoc` → https://pve.proxmox.com/wiki/ZFS_on_Linux |
| hdsize/swapsize/maxroot/minfree/maxvz defaults (6.5.2) | Verified against official docs; worked example is a calculation, Not lab-tested | https://pve.proxmox.com/wiki/Installation |
| ZFS/Btrfs advanced options (6.5.3) | Verified against official docs | same |
| Location, password (≥8 chars), email, network screens (6.6–6.8) | Verified against official docs; exact field labels Not lab-tested | same |
| Network Advanced Options: pinning (nic0…), bond, VLAN (6.8.1) | Verified against official docs | same |
| Post-install verification commands (6.11) | Not lab-tested | standard tools; `pvesm`/`pveversion` man pages |
| Certificate fingerprint check, cert file locations, ACME options (7.3) | Verified against official docs (file paths); `pvenode cert info` output format Not lab-tested | pve-docs `certificate-management.adoc` → https://pve.proxmox.com/wiki/Certificate_Management |
| Login, realms pam/pve (7.4) | Verified against official docs | `pve-gui.adoc`, `pveum.adoc` → https://pve.proxmox.com/wiki/Graphical_User_Interface , https://pve.proxmox.com/wiki/User_Management |
| GUI regions, tree views, Datacenter/node panels, consoles (7.5–7.10) | Verified against official docs | https://pve.proxmox.com/wiki/Graphical_User_Interface |
| Repositories deb822: files, contents, `Enabled: no`, proxmox.sources, Ceph (8.3) | Verified against official docs | pve-docs `pve-package-repos.adoc` → https://pve.proxmox.com/wiki/Package_Repositories |
| GUI repository Disable/Add (8.3.3) | Verified against official docs (feature exists); exact dialog labels Not lab-tested | same |
| `apt update` / `apt full-upgrade`, never `apt upgrade` (8.4) | Verified against official docs | pve-docs `system-software-updates.adoc` → https://pve.proxmox.com/wiki/System_Software_Updates |
| `proxmox-boot-tool kernel list` / `pin` (8.4) | Verified against official docs (tool documented in `system-booting.adoc`); Not lab-tested | https://pve.proxmox.com/wiki/Host_Bootloader |
| Hostname resolution requirement (8.6) | Verified against official docs | pve-docs `pvecm.adoc`, `pmxcfs.adoc` → https://pve.proxmox.com/wiki/Cluster_Manager |
| chrony default, custom servers (8.8) | Verified against official docs | pve-docs `system-timesync.adoc` → https://pve.proxmox.com/wiki/Time_Synchronization |
| Notifications: targets, matchers, SMTP options, 9.3 expression matchers, pve-notify-worker (8.9) | Verified against official docs; GUI field labels Not lab-tested | pve-docs `notifications.adoc` → https://pve.proxmox.com/wiki/Notifications |
| Create user / ACL with `pveum` and GUI (8.10) | Verified against official docs (doc examples use `-user/-role`; book uses full `--users/--roles` option names) — Not lab-tested | https://pve.proxmox.com/wiki/User_Management |
| TFA methods (8.10.4) | Verified against official docs | same |
| SSH key-only root; cluster SSH role; API-based `pvecm add` (8.11) | Verified against official docs (cluster SSH facts); drop-in procedure Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager ; Debian `sshd_config(5)` |
| Config backup paths, config.db recovery (8.13) | Verified against official docs (paths); script Not lab-tested on PVE | pve-docs `pmxcfs.adoc` → https://pve.proxmox.com/wiki/Proxmox_Cluster_File_System_(pmxcfs) |


### 5. Open issues / facts not verified

1. **Network access:** pve.proxmox.com, www.proxmox.com and forum.proxmox.com could not be reached; facts were taken from the official pve-docs sources on GitHub (same content). Re-check against the live wiki before print, and record in `VERIFICATION_REGISTER.md`.
2. **ISO file name** `proxmox-ve_9.3-1.iso` and the downloads-page layout/"SHA256SUM" label are assumed; check the real file name for 9.3.
3. **Installer field labels** ("Target Harddisk", "Hostname (FQDN)", "IP Address (CIDR)", the automatic-reboot checkbox, keyboard list entry "United Kingdom"/"U.K. English") are from memory of earlier installers plus docs; confirm on the 9.3 ISO during screenshot capture.
4. **Installer email validation**: the text says the installer rejects the placeholder `mail@example.invalid`. Believed correct for recent installers; verify.
5. **When the network Advanced Options (pinning/bond/VLAN) were introduced** within 9.x is not pinned down; text says "added during the 9.x series". Also unverified whether pinning is on by default in 9.3 — text tells the reader to note the actual name either way.
6. **Default notification target/matcher names** (`mail-to-root`, default matcher) not confirmed in the 9.3 docs (widely used name); text hedges with "usually named". SMTP dialog labels ("Endpoint Name", "Authenticate", "Recipient(s)") need confirming.
7. **Ceph release in the default `ceph.sources`** on a fresh 9.3 install (docs table lists ceph-tentacle recommended, ceph-squid available). Text tells readers to reuse the release from their own file; example uses `ceph-tentacle`.
8. **`htadmin@pve` node Shell behaviour** (login prompt rather than root shell for non-`root@pam` users) stated from experience; verify.
9. **Subscription level names** (Community/Basic/Standard/Premium) "at the time of writing" — verify on proxmox.com pricing page.
10. **Cross-references to future chapters** assumed from TOC: ACME/TFA enforcement → Ch 38; kernel pinning → Ch 39; notification matcher for phone → Ch 37; Ceph → Ch 43; firewall → Ch 22. Editors should confirm these chapters cover the promised topics.
11. **pveversion example output** uses placeholder kernel/component versions (`6.x.y-z-pve`), labelled illustrative.
12. **HT_LAB_SPEC tension (not mine to fix):** data-hdd is "ext4 on second disk (Ch 10)" and tank is a "mirror of 2 HDDs (Ch 11)" with only two HDDs in the reference hardware. Part 2 just says both HDDs are reserved for Part 3.
13. Ch 7 states Chromium-based browsers may not persist certificate exceptions — behaviour varies by version; worded softly.


## QA Report — Part Three: Storage Management (Chapters 9–12)

### Verification table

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


### Open issues / unverified facts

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


## QA Report — Part Four: Virtual Machines and Containers (Chapters 13–18)

### 3. Verification table

| Procedure | Ch | Status | Source |
|---|---|---|---|
| Download ISO from URL to `local` with checksum | 13 | Not lab-tested; GUI flow per official docs (re-check labels) | https://pve.proxmox.com/pve-docs/chapter-pvesm.html |
| Debian ISO download + `sha512sum -c SHA512SUMS` | 13 | Verified against official documentation (Debian) | https://www.debian.org/CD/verify |
| Create VM wizard options (q35/i440fx, SeaBIOS/OVMF, EFI disk, VirtIO SCSI single, discard, iothread, ssd, ballooning, VirtIO NIC, firewall) | 13 | Not lab-tested; options per official docs | https://pve.proxmox.com/wiki/Qemu/KVM_Virtual_Machines |
| Default CPU type x86-64-v2-AES in wizard/API | 13 | Verified against developer sources (pve-devel patches 2023/2024/2026); re-check pve-docs | https://lists.proxmox.com/pipermail/pve-devel/2024-October/065726.html ; https://lore.proxmox.com/all/20260203102118.1430545-18-d.csapak@proxmox.com/ |
| Debian install with static IP; qemu-guest-agent install | 13 | Not lab-tested | https://pve.proxmox.com/wiki/Qemu-guest-agent |
| `qm create 150 ...` full example; `qm start/status/config/list/shutdown/stop/destroy --purge` | 13 | Not lab-tested; syntax per `qm` manual | https://pve.proxmox.com/pve-docs/qm.1.html |
| Start/shutdown order `--startup order=2,up=30` | 13 | Verified against official documentation (syntax); not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html |
| Windows 11 VM: OVMF + EFI disk pre-enrolled keys, TPM v2.0, VirtIO ISO, vioscsi/NetKVM in setup | 14 | Not lab-tested; per Proxmox Windows guidance (secondary-indexed) | https://pve.proxmox.com/wiki/Windows_11_guest_best_practices ; https://pve.proxmox.com/wiki/Windows_VirtIO_Drivers |
| OS tab "Add additional drive for VirtIO drivers" | 14 | Not verified (label from memory of PVE 8.x+) — check | https://pve.proxmox.com/wiki/Windows_11_guest_best_practices |
| `qm create 101` with `--efidisk0 ...,efitype=4m,pre-enrolled-keys=1 --tpmstate0 ...,version=v2.0` | 14 | Not lab-tested; syntax per `qm` manual | https://pve.proxmox.com/pve-docs/qm.1.html |
| Enrolment of Microsoft/Windows UEFI CA 2023 certificates (PVE 9.2 GUI/API; `ms-cert` marker; `qm enroll-efi-keys`) | 14 | Partially verified: feature confirmed in PVE 9.2 announcement; option details from pve-devel patches/forum only | https://forum.proxmox.com/threads/proxmox-virtual-environment-9-2-available.183741/ ; https://lore.proxmox.com/all/20260113105440.68336-1-f.ebner@proxmox.com |
| PowerShell Secure Boot `db` check | 14 | Not lab-tested (Microsoft guidance pattern) | https://learn.microsoft.com/powershell/module/secureboot/get-securebootuefi |
| RDP enable, NLA, firewall scope | 14 | Not lab-tested | https://learn.microsoft.com/windows-server/remote/remote-desktop-services/clients/remote-desktop-allow-access |
| Power operations (`qm shutdown --timeout --forceStop`, `reset`, `suspend --todisk`) | 15 | Verified against official documentation (syntax); not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html |
| Full vs linked clones | 15 | Verified against official documentation | https://pve.proxmox.com/wiki/VM_Templates_and_Clones |
| Cloud-init template: genericcloud image, `import-from`, `qm disk import`, `--ide2 <storage>:cloudinit`, `--boot order=scsi0`, `--serial0 socket --vga serial0`, `--ciuser/--sshkeys/--ipconfig0`, `qm template`, `qm clone` | 15 | Verified against official documentation (Cloud-Init Support wiki, indexed) and Debian cloud image path; not lab-tested | https://pve.proxmox.com/wiki/Cloud-Init_Support ; https://cloud.debian.org/images/cloud/ |
| Snapshots with/without RAM (`qm snapshot --vmstate`, rollback, delsnapshot) | 15 | Not lab-tested; syntax per `qm` manual | https://pve.proxmox.com/pve-docs/qm.1.html |
| Snapshot support by storage type (Table 15.2) | 15 | Summarised from storage table; thick-LVM row hedged — check PVE 9 changes | https://pve.proxmox.com/pve-docs/chapter-pvesm.html |
| Hotplug defaults (disk, network, usb); memory/CPU hotplug need NUMA | 15 | Verified against official documentation; not lab-tested | https://pve.proxmox.com/wiki/Hotplug_(qemu_disk,nic,cpu,memory) |
| `qm disk resize` + `growpart`/`resize2fs` | 15 | Not lab-tested | https://pve.proxmox.com/wiki/Resize_disks |
| `qm disk move ... --delete 1` | 15 | Not lab-tested; syntax per `qm` manual | https://pve.proxmox.com/pve-docs/qm.1.html |
| Notes (Markdown), tags (`--tags`) | 15 | Verified against official documentation; not lab-tested | https://pve.proxmox.com/pve-docs/pve-admin-guide.html |
| LXC concepts: unprivileged default, 100000 mapping, AppArmor/seccomp | 16 | Verified against official documentation | https://pve.proxmox.com/wiki/Linux_Container ; https://pve.proxmox.com/wiki/Unprivileged_LXC_containers |
| Nesting enabled by default for unprivileged CTs in wizard | 16, 17 | Verified against developer source (2021 patch); forum reports mixed — confirm in PVE 9.3 wizard | https://lists.proxmox.com/pipermail/pve-devel/2021-August/049634.html |
| Docker recommended in VM, not on host/LXC | 16 | Verified against official documentation (Linux Container chapter) | https://pve.proxmox.com/wiki/Linux_Container |
| OCI images for LXC (tech preview, PVE 9.1) | 16 | Verified (Proxmox press release / announcement) | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-1 |
| Template download (GUI, `pveam update/available/download/list`) | 17 | Verified against official documentation; template filename `debian-13-standard_13.1-2_amd64.tar.zst` confirmed via forum — will change | https://pve.proxmox.com/pve-docs/pveam.1.html ; https://forum.proxmox.com/threads/trying-to-download-debian-13-template-gives-debian-13-standard_13-1-1_amd64-tar-zst-not-found.173175/ |
| Create CT wizard, static IP, DNS | 17 | Not lab-tested | https://pve.proxmox.com/wiki/Linux_Container |
| htadmin + sudo; sudoers fix; SSH drop-in hardening | 17 | Not lab-tested (standard Debian) | https://wiki.debian.org/sudo |
| `pct list/status/start/stop/shutdown/enter/exec/config/set/clone/snapshot/destroy/create`, `--protection`, `--timezone host`, `start --debug` | 17 | Not lab-tested; syntax per `pct` manual | https://pve.proxmox.com/pve-docs/pct.1.html |
| Companion script create-lab-container.sh | 17 | Not lab-tested (bash syntax check only) | https://pve.proxmox.com/pve-docs/pct.1.html |
| Storage-backed mount point `-mp0 tank-zfs:4,mp=/srv/data,backup=1` | 18 | Verified against official documentation (syntax); not lab-tested | https://pve.proxmox.com/wiki/Linux_Container |
| Bind mount `-mp0 /tank/shared,mp=/srv/samba/shared`; root@pam only | 18 | Verified against official documentation; not lab-tested | https://pve.proxmox.com/wiki/Linux_Container |
| Bind mounts excluded from vzdump | 18 | Verified (official docs + forum log line) | https://pve.proxmox.com/wiki/Linux_Container ; https://pve.proxmox.com/pipermail/pve-user/2021-January/015808.html |
| Custom `lxc.idmap` + `/etc/subuid` `/etc/subgid` `root:1000:1` | 18 | Verified against official documentation (wiki example pattern); not lab-tested | https://pve.proxmox.com/wiki/Unprivileged_LXC_containers |
| `ro=1`, `pct resize` | 18 | Verified against official documentation (syntax); not lab-tested | https://pve.proxmox.com/pve-docs/pct.1.html |
| ZFS dataset tank/shared with compression/xattr/acltype | 18 | Not lab-tested; per OpenZFS properties | https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html |


### 5. Open issues and facts not fully verified

1. **pve.proxmox.com was unreachable** from the drafting environment; all official-doc rows need a direct re-check (especially GUI labels: "Add additional drive for VirtIO drivers", "Disk Action → Resize/Move Storage", CT "Volume Action → Resize", "Regenerate Image", "Pre-Enroll keys").
2. **2023 Secure Boot certificates (Ch 14.9):** exact GUI path and `ms-cert` values (`2023`, `2023w`) and whether new EFI disks get them by default in 9.3 need confirmation from the 9.2/9.3 release notes and `man qm`. Written with hedging.
3. **Default CPU type:** wizard pre-selects x86-64-v2-AES; a 2026 patch discussed UI default behaviour — confirm in PVE 9.3 (and whether `host` or v3 became default).
4. **Nesting default** for unprivileged CTs: confirm in the 9.3 wizard.
5. **Snapshot support on thick LVM:** PVE 9 introduced changes to LVM snapshot handling (possibly as a preview); Table 15.2 hedges — verify.
6. **Template version** `debian-13-standard_13.1-2` will change; text instructs readers to substitute.
7. **Debian installer partition layout** (swap after root) stated as "typically"; verify with Debian 13 installer.
8. **Cross-part consistency for Part Seven:** ct-files01 share data is a **bind mount** and is excluded from vzdump. The HT_LAB_SPEC weekly backup of 201 to nas-nfs will NOT contain share data; Part Seven writers must cover protecting `tank/shared` separately (ZFS snapshots / `proxmox-backup-client` file-level backup / rsync to nas01).
9. **Cross-part consistency for Chapter 24:** HT Lab design decision made here — share group `htshare` with container GID 10000 (host GID 110000); `/tank/shared` owned 100000:110000 mode 2770; ZFS `xattr=sa`, `acltype=posixacl`. Chapter 24 should use the same group. Suggest adding to HT_LAB_SPEC.
10. **Chapter 25** should create vm-docker01 (110) by cloning tpl-debian13 (9000) as described in 15.4.7.
11. Start-order convention introduced (203/202 order 1; 100/200/201 order 2; 110/101 order 3) — suggest adding to HT_LAB_SPEC.
12. Ch 15 exercise uses temporary VM 120 and Ch 17 uses temporary CTs 210/250; these are destroyed at end of exercises and do not conflict with canonical IDs.


## QA Report — Part Nine: Clustering and Business Deployment (Chapters 41–45)

### Verification table

| Procedure / fact | Chapter | Status | Source |
|---|---|---|---|
| Cluster create/join via GUI (Datacenter → Cluster → Create/Join, Join Information) | 41 | Verified against official documentation (via search summary); Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| `pvecm create <name> --link0 … --link1 …`; `pvecm add <ip> --link0 …` | 41 | Verified against official documentation (pvecm man page, from training knowledge + search); Not lab-tested | https://pve.proxmox.com/pve-docs/pvecm.1.html |
| `pvecm status`, `pvecm nodes`, `corosync-cfgtool -s` | 41 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| Corosync latency "under 5 ms" | 41 | Partially verified — figure appears in Proxmox forum quotations of the docs; current admin guide wording not directly confirmed | https://forum.proxmox.com/threads/high-latency-clusters.141098/ ; https://pve.proxmox.com/wiki/Cluster_Manager |
| Corosync up to 8 links; dedicated NIC recommended; bond = one link | 41 | Verified (docs patch on lore.proxmox.com) | https://lore.proxmox.com/all/20250429135749.1335521-5-a.lauterer@proxmox.com/ |
| QDevice: `corosync-qnetd` on external host, `corosync-qdevice` on nodes, `pvecm qdevice setup <ip>`, TCP 5403 | 41 | Verified (docs + forum); Requires additional hardware; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager ; https://forum.proxmox.com/threads/qdevice-unable-to-start-no-corosync-config-generated-port-5403-tcp-required-not-open.138465/ |
| `pvecm delnode` procedure (power off first, never rejoin with old config) | 41 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| `qm migrate … --online --with-local-disks`, `pct migrate … --restart` | 41 | Verified against official documentation (qm/pct man pages); Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html ; https://pve.proxmox.com/pve-docs/pct.1.html |
| Nested virtualisation lab (CPU type host, kvm_intel nested parameter) | 41 | Verified against official documentation; Not lab-tested; Requires ~12–16 GB spare RAM | https://pve.proxmox.com/wiki/Nested_Virtualization |
| HA groups replaced by HA rules (node/resource affinity) in PVE 9; groups auto-migrated | 42 | Verified (mailing-list docs patch, forum, Pulumi/Ansible docs) | https://lore.proxmox.com/all/20250805075944.35405-1-d.kral@proxmox.com/T ; https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| `ha-manager add vm:110 …`, `ha-manager rules add node-affinity … --resources … --nodes pve01:2,pve02:1`, `resource-affinity --affinity negative` | 42 | Verified against ha-manager man page summary; exact option spelling should be rechecked; Not lab-tested | https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| Watchdog fencing with softdog default, ~60 s | 42 | Verified against official documentation (HA chapter); Not lab-tested | https://pve.proxmox.com/wiki/High_Availability |
| `pvesr create-local-job 110-0 pve02 --schedule "*/15"`, `pvesr status` | 42 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Storage_Replication |
| `ha-manager crm-command node-maintenance enable/disable <node>` | 42 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| PVE 9.3 GUI "Node Maintenance" control in HA status panel | 42 | Verified via release announcement coverage; exact GUI label not confirmed | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 |
| PVE 9.2 `ha-manager crm-command disarm-ha <freeze|ignore>` / `arm-ha` | 42 | Verified via mailing-list patches, forum and 9.2 press coverage; re-check man page | https://lore.proxmox.com/all/20260330134019.419391-4-m.sandoval@proxmox.com ; https://forum.proxmox.com/threads/disarm-ha-and-arm-ha-commands.182914/ ; https://www.proxmox.com/en/about/press-releases/proxmox-virtual-environment-9-2 |
| HA shutdown policy default "conditional" | 42 | From training knowledge of official docs; not re-verified this session | https://pve.proxmox.com/wiki/High_Availability |
| GUI label for HA rules panel ("Affinity Rules") | 42 | NOT verified — text hedges ("exact label may vary") | — |
| Ceph Tentacle 20.2 default in PVE 9.3; Umbrella 21.2 tech preview | 43 | Verified via release coverage (sources differ on Umbrella's status wording) | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 ; https://www.it-connect.fr/proxmox-ve-9-3-nouveautes/ ; https://www.channelpartner.de/article/4254018/proxmox-ve-9-3-erleichtert-einsatz-von-enterprise-storage.html |
| PVE 9.0 shipped Ceph Squid 19.2 | 43 | From training knowledge; not re-verified this session | https://pve.proxmox.com/wiki/Roadmap |
| Ceph GUI wizard (version, repository, networks, MON/MGR/OSD/pool) | 43 | Verified against official documentation (description generic); Not lab-tested | https://pve.proxmox.com/wiki/Deploy_Hyper-Converged_Ceph_Cluster |
| `pveceph install --repository no-subscription`, `pveceph init --network`, `mon/mgr create`, `osd create`, `pool create --add_storages` | 43 | Verified against official documentation (pveceph man page, training knowledge); Not lab-tested | https://pve.proxmox.com/pve-docs/pveceph.1.html |
| size 3 / min_size 2 defaults; 10 GbE+ recommendation; PLP SSDs; no RAID | 43 | Verified against official documentation | https://pve.proxmox.com/wiki/Deploy_Hyper-Converged_Ceph_Cluster |
| `osd_memory_target` default 4 GiB | 43 | Verified against Ceph documentation (training knowledge) | https://docs.ceph.com/en/latest/rados/configuration/bluestore-config-ref/ |
| `pveum pool add/modify`, `pveum acl modify`, `pveum user permissions` | 44 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/pveum.1.html |
| Subscription model (per CPU socket, enterprise repo, support) | 44 | Verified (general model); prices/levels deliberately omitted | https://www.proxmox.com/en/products/proxmox-virtual-environment/pricing |
| Documentation export commands (`pveversion -v`, `pvesm status`, `pvesh get /cluster/backup`) | 45 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/pvesh.1.html |
| Restore to new ID on vmbr1, full-host recovery rehearsal | 45 | Not lab-tested; Requires additional hardware (pve02 or nested lab) for full rehearsal | https://pve.proxmox.com/wiki/Backup_and_Restore |


### Open issues / unverified facts

1. **Network access:** pve.proxmox.com, forum.proxmox.com and www.proxmox.com could not be fetched from the drafting sandbox. Before print, re-verify directly: corosync latency wording; `ha-manager rules` option names (`--resources`, `--nodes`, `--affinity`, `--strict`); `disarm-ha` argument syntax; GUI labels for the HA rules panel and the 9.3 Node Maintenance control; `pveceph install` options (`--repository`, `--version`); HA shutdown policy default.
2. **Ceph Umbrella 21.2 status** — one source calls it an option, another a technology preview; chapter says "technology preview". Confirm against the 9.3 roadmap.
3. **PVE 9.0 default Ceph = Squid 19.2** stated from memory — confirm on the Roadmap page.
4. **New guest IDs 141–143** (nested nodes vm-npve01..03, hostnames pve0x.nested.htlab.internal on vmbr1 10.99.0.10/.11/.13) are not in HT_LAB_SPEC §5. Suggest adding them to the spec (or the orchestrator may rename).
5. **Ceph network example** uses STORAGE VLAN 40 (192.168.40.0/24) as Ceph public network; no separate Ceph cluster subnet exists in the spec — the chapter deliberately leaves it unnumbered. Consider adding one (e.g. a dedicated subnet) to HT_LAB_SPEC §6.
6. **Example VMs 120/121** appear only in a hypothetical resource-affinity command (Ch 42) — they are not created in the lab; consider reserving or replacing.
7. **Test user `devtest@pve` and pool `pool-dev`** (Ch 44 exercise) are new, temporary names; not in spec.
8. Cross-references assumed from TOC (e.g. Chapter 13 CPU types, Chapter 21 VLANs, Chapter 22 firewall, Chapter 36 ARC, Chapter 37 hardening, Chapter 38 notifications) should be checked against final chapter content.
9. Chapter 41 exceeds target by ~2,300 words; trimming candidates: 41.11 nested lab, 41.15 table.


## QA Report — Part Ten (first half): Part opener, Chapter 46, Chapter 47

### 4. Verification table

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


### 6. Open issues and items to verify before print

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

