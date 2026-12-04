# QA Report — Part Two: Installing and Configuring Proxmox (Chapters 5–8)

Writer: Part Two chapter writer · Report date: 2026-12-04 · Target version: Proxmox VE 9.3 (Debian 13 "Trixie")

No live Proxmox VE lab was available. **No procedure in Part Two has been lab-tested.** All example output is labelled illustrative. The companion script was syntax-checked (`bash -n`) and dry-run on a generic Debian container (not a Proxmox host) to confirm it only writes into the destination directory and refuses destinations under `/etc`.

## 1. Files written

| File | Words (`wc -w`) |
|---|---|
| 03_Manuscript/Part_02/part02-intro.md | 395 |
| 03_Manuscript/Part_02/ch05-preparing-for-installation.md | 4,860 (target 3,000) |
| 03_Manuscript/Part_02/ch06-installing-proxmox-ve.md | 5,225 (target 3,500) |
| 03_Manuscript/Part_02/ch07-exploring-the-web-interface.md | 4,292 (target 3,200) |
| 03_Manuscript/Part_02/ch08-post-installation-configuration.md | 5,893 (target 4,000) |
| **Total manuscript** | **20,665** |
| 06_Companion_Resources/scripts/backup-host-config.sh | script |
| 06_Companion_Resources/checklists/post_install_checklist.md | checklist |
| 07_Assessments/review_answers/ch05.md – ch08.md | answer keys |

(`wc -w` counts include Markdown markup, code and call-out syntax.)

## 2. Figures per chapter

### Chapter 5
Diagrams: Figure 5.1 — `d06-ht-lab-physical` (fig-05-01).
Screenshots:
- fig-05-02 — Proxmox VE 9.3 ISO entry on official downloads page with SHA-256 checksum.
- fig-05-03 — `Get-FileHash` verification in PowerShell returning `True`.
- fig-05-04 — balenaEtcher ready to flash ISO to 8 GB USB drive.
- fig-05-05 — Rufus write-mode dialog with DD Image mode selected.
- fig-05-06 — Firmware setup with Intel VT-x and VT-d enabled.
- fig-05-07 — Router DHCP pool 192.168.10.150–199 leaving .10 free.

### Chapter 6
Diagrams: none.
Screenshots (13):
- fig-06-01 — Installer boot menu, Graphical highlighted.
- fig-06-02 — EULA screen.
- fig-06-03 — Target disk selection, NVMe selected.
- fig-06-04 — Options dialog, ext4 and advanced LVM fields.
- fig-06-05 — Location/time zone: United Kingdom, Europe/London, UK keyboard.
- fig-06-06 — Password and email screen.
- fig-06-07 — Management network screen with HT Lab values.
- fig-06-08 — Network Advanced Options (pinning, bond, VLAN).
- fig-06-09 — Installation summary.
- fig-06-10 — Installation progress.
- fig-06-11 — Boot loader menu on first boot.
- fig-06-12 — Console banner with https://192.168.10.10:8006/ and login prompt.
- fig-06-13 — Browser certificate warning.

### Chapter 7
Diagrams: Figure 7.1 — `d05-proxmox-architecture` (fig-07-01).
Screenshots (9):
- fig-07-02 — Browser certificate viewer fingerprint beside `pvenode cert info`.
- fig-07-03 — Login dialog, root, Linux PAM realm.
- fig-07-04 — "No valid subscription" notice.
- fig-07-05 — Four interface regions labelled.
- fig-07-06 — Resource tree view selector.
- fig-07-07 — Datacenter → Summary.
- fig-07-08 — pve01 → Summary dashboard.
- fig-07-09 — pve01 → System → Network (eno1, vmbr0).
- fig-07-10 — Node shell in xterm.js with Shell drop-down.

### Chapter 8
Diagrams: none.
Screenshots (10):
- fig-08-01 — Updates → Repositories after changes.
- fig-08-02 — Add Repository dialog, No-Subscription.
- fig-08-03 — Updates panel with Refresh/Upgrade/Changelog.
- fig-08-04 — System → DNS with HT Lab values.
- fig-08-05 — System → Time, Europe/London.
- fig-08-06 — Add SMTP notification target `smtp-htlab`.
- fig-08-07 — Default matcher, Targets to Notify.
- fig-08-08 — Add User htadmin (pve realm).
- fig-08-09 — Add User Permission: Administrator on `/`.
- fig-08-10 — Add TOTP for htadmin@pve (QR blurred).

## 3. Verification table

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

## 4. Sources

| Title | URL | Software version | Accessed | Chapter |
|---|---|---|---|---|
| Prepare Installation Media (pve-installation-media.adoc) | https://pve.proxmox.com/wiki/Prepare_Installation_Media | PVE docs 9.3.1 | 2026-12-04 | 5 |
| System Requirements (pve-system-requirements.adoc) | https://pve.proxmox.com/wiki/System_Requirements | PVE docs 9.3.1 | 2026-12-04 | 5 |
| PCI(e) Passthrough (qm-pci-passthrough.adoc) | https://pve.proxmox.com/wiki/PCI(e)_Passthrough | PVE docs 9.3.1 | 2026-12-04 | 5 |
| Host Bootloader / Secure Boot (system-booting.adoc) | https://pve.proxmox.com/wiki/Host_Bootloader | PVE docs 9.3.1 | 2026-12-04 | 5, 6, 8 |
| Installation (pve-installation.adoc) | https://pve.proxmox.com/wiki/Installation | PVE docs 9.3.1 | 2026-12-04 | 6 |
| ZFS on Linux (local-zfs.adoc) | https://pve.proxmox.com/wiki/ZFS_on_Linux | PVE docs 9.3.1 | 2026-12-04 | 6 |
| Graphical User Interface (pve-gui.adoc) | https://pve.proxmox.com/wiki/Graphical_User_Interface | PVE docs 9.3.1 | 2026-12-04 | 7 |
| Certificate Management (certificate-management.adoc) | https://pve.proxmox.com/wiki/Certificate_Management | PVE docs 9.3.1 | 2026-12-04 | 7 |
| User Management (pveum.adoc) | https://pve.proxmox.com/wiki/User_Management | PVE docs 9.3.1 | 2026-12-04 | 7, 8 |
| Package Repositories (pve-package-repos.adoc) | https://pve.proxmox.com/wiki/Package_Repositories | PVE docs 9.3.1 | 2026-12-04 | 8 |
| System Software Updates (system-software-updates.adoc) | https://pve.proxmox.com/wiki/System_Software_Updates | PVE docs 9.3.1 | 2026-12-04 | 8 |
| Time Synchronization (system-timesync.adoc) | https://pve.proxmox.com/wiki/Time_Synchronization | PVE docs 9.3.1 | 2026-12-04 | 8 |
| Notifications (notifications.adoc) | https://pve.proxmox.com/wiki/Notifications | PVE docs 9.3.1 | 2026-12-04 | 8 |
| Cluster Manager (pvecm.adoc) | https://pve.proxmox.com/wiki/Cluster_Manager | PVE docs 9.3.1 | 2026-12-04 | 8 |
| pmxcfs (pmxcfs.adoc) | https://pve.proxmox.com/wiki/Proxmox_Cluster_File_System_(pmxcfs) | PVE docs 9.3.1 | 2026-12-04 | 7, 8 |
| pve-docs source mirror (access route used) | https://raw.githubusercontent.com/proxmox/pve-docs/master/ | 9.3.1 (debian/changelog, 25 Nov 2026) | 2026-12-04 | 5–8 |
| Get-FileHash (Microsoft) | https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/get-filehash | PowerShell 5.1/7.x | 2026-12-04 (not fetched; from knowledge) | 5 |
| balenaEtcher | https://etcher.balena.io/ | current | 2026-12-04 (not fetched) | 5 |
| Rufus | https://rufus.ie/ | current | 2026-12-04 (not fetched) | 5 |

## 5. Open issues / facts not verified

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

## 6. Suggested new diagrams

- **d25-installer-disk-layout** (Ch 6): single NVMe disk → partitions (BIOS boot, ESP, LVM PV) → VG `pve` → LVs `root` (ext4, `/`, storage `local` at /var/lib/vz), `swap`, `data` (thin pool, storage `local-lvm`), with unallocated `minfree`; annotate default size formulae.
- **d26-repository-layout** (Ch 8): `/etc/apt/sources.list.d/` with `debian.sources` (deb.debian.org, security), `pve-enterprise.sources` (disabled), `proxmox.sources` (pve-no-subscription), `ceph.sources` (no-subscription) → APT → signed by `proxmox-archive-keyring.gpg` / `debian-archive-keyring.gpg`.
- **d27-notification-flow** (Ch 8): events (backup, updates, replication, fencing) → matchers (rules: severity/field/calendar) → targets (Sendmail→Postfix, SMTP relay, Gotify, Webhook) → alerts@example.com.
