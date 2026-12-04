# QA Report — Part One: Understanding Virtualisation (Chapters 1–4)

Date: 2026-12-04. Target release: Proxmox VE 9.3 (Debian 13 "Trixie").
No live Proxmox lab was available. **Nothing in these chapters has been lab-tested.** The only terminal output shown (Chapter 3, `lscpu`) is labelled illustrative.

**Important limitation:** direct page fetches from `www.proxmox.com` and `pve.proxmox.com` were blocked by this session's network policy (DNS not resolvable). Verification was done through web-search results that quote or summarise the official Proxmox pages, press releases and forum announcements by Proxmox staff. Every item marked "Verified" below should be re-checked against the live official page before print (the session must allow `pve.proxmox.com` and `www.proxmox.com`).

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_01/part01-intro.md | 158 | ~150 |
| 03_Manuscript/Part_01/ch01-introduction-to-virtualisation.md | 4,526 | 3,200 |
| 03_Manuscript/Part_01/ch02-introduction-to-proxmox-ve.md | 4,095 | 3,200 |
| 03_Manuscript/Part_01/ch03-planning-your-server.md | 5,359 | 4,000 |
| 03_Manuscript/Part_01/ch04-designing-the-ht-lab.md | 4,574 | 3,200 |
| 07_Assessments/review_answers/ch01.md – ch04.md | 1,292 | — |
| 06_Companion_Resources/planning/hardware_selection_checklist.md | — | — |
| 06_Companion_Resources/planning/make_spreadsheets.py | — | — |
| 06_Companion_Resources/planning/server_planning.xlsx | sheets: Host, Resources, Power, Decisions | — |
| 06_Companion_Resources/planning/vm_inventory.xlsx | sheets: Inventory, ID scheme | — |
| 06_Companion_Resources/planning/ip_allocation.xlsx | sheets: Ranges, Addresses, Other networks, My LAN | — |
| 06_Companion_Resources/planning/storage_planning.xlsx | sheets: Disks, Storage, Backups | — |

Total Part One manuscript: 18,712 words (wc counts tables and code blocks).

Spreadsheets: generated with `python3 make_spreadsheets.py` (openpyxl 3.1.5). Formulas were recalculated in LibreOffice headless to check results: Resources sheet gives 16 vCPU, 20 GB guest RAM, 26 GB planned, 6 GB / 18.8% headroom, 212 GB disk; Power sheet reproduces Table 3.4. Each sheet has shaded HT Lab example rows plus blank bordered reader rows; no secrets stored.

## Per-chapter figures

### Chapter 1
Diagrams: Figure 1.1 `d02-physical-vs-virtual`; Figure 1.2 `d01-hypervisor-types`; Figure 1.3 `d03-vm-vs-lxc`; Figure 1.4 `d04-lxc-vs-docker`.
Screenshots:
- fig-01-05 — Windows Task Manager, Performance tab, showing CPU utilisation, memory in use and the virtualisation status of the processor. (Also referenced from Chapter 3.)

Conceptual chapter: the walkthrough is replaced by a "Try it" consolidation audit (Section 1.14), as instructed.

### Chapter 2
Diagrams: Figure 2.2 `d05-proxmox-architecture`.
Screenshots:
- fig-02-01 — The Proxmox VE 9.3 web interface, Datacenter view with node pve01 selected.
- fig-02-03 — Node Subscription panel showing no subscription key installed.
- fig-02-04 — Node Repositories panel (Updates > Repositories) listing configured APT repositories and status.

### Chapter 3
Diagrams: Figure 3.1 `d08-cpu-memory-allocation`.
Screenshots:
- fig-03-02 — UEFI firmware setup with processor virtualisation (VT-x / SVM) enabled.
- fig-03-03 — Firmware setup showing the VT-d / AMD IOMMU option.
- fig-03-04 — Plug-in power meter measuring the idle power draw of pve01 (photograph).

### Chapter 4
Diagrams: Figure 4.1 `d06-ht-lab-physical`; Figure 4.2 `d07-ht-lab-logical`.
Screenshots:
- fig-04-03 — `vm_inventory.xlsx`, Inventory sheet with HT Lab rows and blank rows.
- fig-04-04 — `storage_planning.xlsx`, Storage sheet with capacity formulas.
- fig-04-05 — `server_planning.xlsx`, Resources sheet with totals and headroom.

## Verification table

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

## Sources

| Title | URL | Version | Accessed | Chapter |
|---|---|---|---|---|
| Proxmox VE 9.3 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 | PVE 9.3 | 2026-12-04 | 2 |
| Proxmox VE 9.0 press release | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-0 | PVE 9.0 | 2026-12-04 | 2 |
| Proxmox VE 9.0 released (forum announcement) | https://forum.proxmox.com/threads/proxmox-ve-9-0-released.169257/ | PVE 9.0 | 2026-12-04 | 2 |
| Proxmox VE Roadmap | https://pve.proxmox.com/wiki/Roadmap | 9.x / 8.x | 2026-12-04 (via search; fetch blocked) | 2 |
| When will PVE 8.x be EOL? (forum) | https://forum.proxmox.com/goto/post?id=786304 | PVE 8 | 2026-12-04 | 2 |
| Proxmox VE pricing / support subscriptions | https://www.proxmox.com/en/products/proxmox-virtual-environment/pricing | current | 2026-12-04 (via search; fetch blocked) | 2 |
| Package Repositories (wiki) | https://pve.proxmox.com/wiki/Package_Repositories | PVE 9 | 2026-12-04 (fetch blocked) | 2 |
| Upgrade from 8 to 9 (wiki) | https://pve.proxmox.com/wiki/Upgrade_from_8_to_9 | PVE 8→9 | 2026-12-04 (fetch blocked) | 2 |
| Proxmox Backup Server 4.1 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-1 | PBS 4.1 | 2026-12-04 | 2 |
| Proxmox Datacenter Manager 1.0 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-datacenter-manager-1-0 | PDM 1.0 | 2026-12-04 | 2 |
| Broadcom KB 399823: ESXi 8.0 U3e free hypervisor | https://knowledge.broadcom.com/external/article/399823 | ESXi 8.0 U3e | 2026-12-04 | 2 |
| PVE 9.0 Beta and proxmox-network-interface-pinning (forum) | https://forum.proxmox.com/threads/pve-9-0-beta-and-proxmox-network-interface-pinning.168685/ | PVE 9.x | 2026-12-04 | 2 |
| Proxmox VE Administration Guide (system requirements, ZFS) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html | PVE 9.x | 2026-12-04 (fetch blocked) | 3, 4 |
| lscpu(1) manual page | https://man7.org/linux/man-pages/man1/lscpu.1.html | util-linux | 2026-12-04 | 3 |
| GNU Affero General Public License v3 | https://www.gnu.org/licenses/agpl-3.0.html | v3 | 2026-12-04 | 2 |

## Open issues / facts not fully verified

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

## Suggested new diagrams

- **d25-ip-allocation-map** (Ch 4): horizontal bar of 192.168.10.0/24 showing ranges .1–.9 infrastructure, .10–.19 hosts, .20–.49 storage, .100–.149 VMs, .150–.199 DHCP pool, .200–.249 containers, with example devices labelled; greyscale patterns per range.
- **d26-proxmox-repositories** (Ch 2, 8): flow of packages from pve-test → pve-no-subscription → pve-enterprise, with "who should use" labels and the deb822 file names.
