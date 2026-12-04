# QA Report — Part Four: Virtual Machines and Containers (Chapters 13–18)

Prepared: 2026-12-04. Target platform: Proxmox VE 9.3 (Debian 13 "Trixie").
**No live Proxmox lab was available. No procedure has been lab-tested.**

**Network limitation during drafting:** `pve.proxmox.com` (wiki and pve-docs) could not be fetched directly from the drafting environment (host blocked by the session's network policy). Facts were checked through web search results that index official Proxmox pages, the Proxmox forum (staff announcements), the pve-devel mailing list (lore.proxmox.com / lists.proxmox.com) and Debian sources. Every row marked "Verified against official documentation" below should be re-checked directly against pve.proxmox.com before print; rows where only secondary sources were available are marked accordingly.

## 1. Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_04/part04-intro.md | 441 | — |
| 03_Manuscript/Part_04/ch13-first-virtual-machine.md | 4,852 | 3,800 |
| 03_Manuscript/Part_04/ch14-windows-virtual-machine.md | 4,093 | 3,500 |
| 03_Manuscript/Part_04/ch15-managing-virtual-machines.md | 4,242 | 3,500 |
| 03_Manuscript/Part_04/ch16-introduction-to-lxc.md | 3,291 | 2,800 |
| 03_Manuscript/Part_04/ch17-creating-lxc-containers.md | 3,985 | 3,800 |
| 03_Manuscript/Part_04/ch18-lxc-storage-mount-points.md | 3,340 | 3,200 |
| **Total manuscript** | **24,244** | 20,600 |
| 06_Companion_Resources/scripts/create-lab-container.sh | — | dry-run default; `bash -n` passes |
| 06_Companion_Resources/examples/lxc/201.conf.example | — | annotated |
| 07_Assessments/review_answers/ch13.md … ch18.md | — | answers to all review questions |

(Word counts include code blocks and tables, as `wc -w` does.)

## 2. Per-chapter figures

### Chapter 13 (4,852 words)
Diagram: Figure 13.1 — d03-vm-vs-lxc.
Screenshots:
- fig-13-02 — Downloading the Debian 13 netinst ISO directly to `local` storage.
- fig-13-03 — Create VM wizard, General tab, with Advanced ticked.
- fig-13-04 — System tab: q35, SeaBIOS, VirtIO SCSI single, Qemu Agent ticked.
- fig-13-05 — Disks tab: scsi0 on local-lvm, 32 GiB, Discard, IO thread, SSD emulation.
- fig-13-06 — vm-debian01 Hardware panel after creation.
- fig-13-07 — Debian installer network screen in noVNC console with static address.
- fig-13-08 — vm-debian01 Summary panel with guest agent reporting IP.

### Chapter 14 (4,093 words)
Diagrams: none.
Screenshots:
- fig-14-01 — OS tab with Windows ISO and additional VirtIO drivers ISO.
- fig-14-02 — System tab: q35, OVMF, EFI disk pre-enrolled keys, VirtIO SCSI single, agent, TPM v2.0.
- fig-14-03 — vm-win11 Hardware panel (EFI disk, TPM state, two CD drives, scsi0).
- fig-14-04 — Windows Setup "Load driver" browsing to `vioscsi\w11\amd64`.
- fig-14-05 — 80 GB VirtIO disk visible after loading vioscsi.
- fig-14-06 — Device Manager with VirtIO devices, no warnings.

### Chapter 15 (4,242 words)
Diagram: Figure 15.4 — d23-snapshot-vs-backup.
Screenshots:
- fig-15-01 — Cloud-Init panel for tpl-debian13.
- fig-15-02 — Clone dialog from template 9000 (Full Clone, vm-test120).
- fig-15-03 — Snapshots panel for vm-debian01.
- fig-15-05 — Resize Disk dialog, +8 GiB.
- fig-15-06 — Resource tree with tags and rendered Notes.

### Chapter 16 (3,291 words)
Diagrams: Figure 16.1 — d03-vm-vs-lxc; Figure 16.2 — d04-lxc-vs-docker.
Screenshots: none (concept chapter).

### Chapter 17 (3,985 words)
Diagrams: none.
Screenshots:
- fig-17-01 — Template list filtered to debian-13.
- fig-17-02 — Create CT General tab: Unprivileged and Nesting ticked.
- fig-17-03 — Create CT Network tab: 192.168.10.200/24, gw .1.
- fig-17-04 — ct-debian01 Summary panel.

### Chapter 18 (3,340 words)
Diagram: Figure 18.2 — d24-lxc-uid-mapping.
Screenshots:
- fig-18-01 — Add Mount Point dialog (tank-zfs, 4 GiB, /srv/data, Backup ticked).
- fig-18-03 — Resize volume dialog for rootfs, +4 GiB.
- fig-18-04 — ct-files01 Resources panel with mp0 bind mount.

## 3. Verification table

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

## 4. Sources

| Title | URL | Version | Accessed | Chapter |
|---|---|---|---|---|
| Proxmox VE wiki — Qemu/KVM Virtual Machines | https://pve.proxmox.com/wiki/Qemu/KVM_Virtual_Machines | PVE 9.x | 2026-12-04 (via search index; direct fetch blocked) | 13, 14, 15 |
| Proxmox VE `qm` manual | https://pve.proxmox.com/pve-docs/qm.1.html | PVE 9.x | 2026-12-04 (not fetched directly) | 13–15 |
| pve-devel: default CPU to x86-64-v2-AES (API) | https://lists.proxmox.com/pipermail/pve-devel/2024-October/065726.html | qemu-server 2024 | 2026-12-04 | 13 |
| pve-devel: UI default CPU patch (2026) | https://lore.proxmox.com/all/20260203102118.1430545-18-d.csapak@proxmox.com/ | 2026 | 2026-12-04 | 13 |
| Proxmox VE 9.2 available (forum announcement) | https://forum.proxmox.com/threads/proxmox-virtual-environment-9-2-available.183741/ | PVE 9.2 | 2026-12-04 | 14 |
| pve-devel: enrol Windows UEFI CA 2023 (ms-cert) | https://lore.proxmox.com/all/20260113105440.68336-1-f.ebner@proxmox.com | qemu-server ≥ 9.1.4 | 2026-12-04 | 14 |
| Forum: Microsoft UEFI CA 2023 not included in EFI disk | https://forum.proxmox.com/posts/817357/ | PVE 9.x | 2026-12-04 | 14 |
| Proxmox wiki — Windows VirtIO Drivers | https://pve.proxmox.com/wiki/Windows_VirtIO_Drivers | — | 2026-12-04 (not fetched directly) | 14 |
| Proxmox wiki — WinX install steps template | https://pve.proxmox.com/wiki/Template:WinX-install-steps | — | 2026-12-04 | 14 |
| Proxmox wiki — Cloud-Init Support | https://pve.proxmox.com/wiki/Cloud-Init_Support | PVE 9.x | 2026-12-04 | 15 |
| Forum tutorial: PVE9 Debian Trixie cloud-init template | https://forum.proxmox.com/posts/849215/ | PVE 9 / Debian 13 | 2026-12-04 | 15 |
| Debian Official Cloud Images | https://cloud.debian.org/images/cloud/ | Debian 13 | 2026-12-04 | 15 |
| Proxmox wiki — Linux Container | https://pve.proxmox.com/wiki/Linux_Container | PVE 9.x | 2026-12-04 (not fetched directly) | 16–18 |
| Proxmox wiki — Unprivileged LXC containers | https://pve.proxmox.com/wiki/Unprivileged_LXC_containers | — | 2026-12-04 | 16, 18 |
| pve-devel: CreateWizard nesting checkbox default | https://lists.proxmox.com/pipermail/pve-devel/2021-August/049634.html | 2021 | 2026-12-04 | 16, 17 |
| Proxmox VE 9.1 press release (OCI images) | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-1 | PVE 9.1 | 2026-12-04 | 16 |
| Forum: debian-13-standard template versions | https://forum.proxmox.com/threads/trying-to-download-debian-13-template-gives-debian-13-standard_13-1-1_amd64-tar-zst-not-found.173175/ | PVE 9 | 2026-12-04 | 17, 18 |
| `pct` and `pveam` manuals | https://pve.proxmox.com/pve-docs/pct.1.html ; https://pve.proxmox.com/pve-docs/pveam.1.html | PVE 9.x | 2026-12-04 (not fetched directly) | 17, 18 |
| PVE-User: LXC mount point not in backup | https://pve.proxmox.com/pipermail/pve-user/2021-January/015808.html | — | 2026-12-04 | 18 |
| Debian — Verifying authenticity of Debian images | https://www.debian.org/CD/verify | Debian 13 | 2026-12-04 | 13 |
| OpenZFS zfsprops(7) | https://openzfs.github.io/openzfs-docs/man/master/7/zfsprops.7.html | OpenZFS 2.3 | 2026-12-04 | 18 |

## 5. Open issues and facts not fully verified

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

## 6. Suggested new diagrams

- **d25-cloud-init-template-flow** (Ch 15): cloud image (qcow2) → import to VM 9000 scsi0 + cloud-init drive (ide2) → `qm template` → `qm clone` → per-clone settings (name, ipconfig0, sshkeys) → first boot cloud-init applies settings.
- **d26-lxc-mountpoints** (Ch 18): container ct-files01 with rootfs (local-lvm, backed up), storage-backed mp (tank-zfs, backed up with backup=1), and bind mount from host /tank/shared (not backed up by vzdump), annotated with backup inclusion.

## 7. Memory/preferences note
No user memory notes existed for this repository; nothing from memory was used.
