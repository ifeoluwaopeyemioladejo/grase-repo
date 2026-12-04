# Open Technical Issues (consolidated)

Generated 2026-12-04. Each item must be resolved or confirmed in the lab before print.


## QA Report — Part One: Understanding Virtualisation (Chapters 1–4)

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

