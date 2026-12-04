# Hardware Selection Checklist — Proxmox VE Host

Companion to *Proxmox VE for Beginners*, Chapter 3 (Planning Your Virtualisation Server) and Chapter 4 (Designing the HT Lab).

Use one copy of this checklist per machine you are evaluating. The "HT Lab reference" column shows the example `pve01` (a used business workstation); it is an example, not a requirement. Record your findings in `server_planning.xlsx` (sheet *Host*).

> No passwords, serial numbers or licence keys belong in this checklist.

Machine being evaluated: `<MACHINE-DESCRIPTION>`   Date checked: `<YYYY-MM-DD>`

---

## 1. Workload requirements (from your Chapter 1 audit)

| Check | HT Lab reference | Your value |
|---|---|---|
| Total guest RAM (GB) | 20 | |
| Total vCPUs | 16 | |
| Total guest disk (GB) | 212 + 32 template | |
| Windows VM required? | Yes (vm-win11) | |
| Device passthrough required? | No | |
| Target reference configuration (Table 3.5) | 32 GB | |

- [ ] I have totalled RAM, vCPU and disk for every guest I plan to run at the same time.
- [ ] I have added host reserve (about 2 GB), ZFS cache (if using ZFS) and 10–20% headroom.

## 2. Processor (CPU)

| Check | HT Lab reference | Your value |
|---|---|---|
| Model | 6–8 core, recent generation | |
| Physical cores / threads | 6 / 12 (or 8 / 16) | |
| VT-x or AMD-V supported | Yes | |
| VT-x or AMD-V enabled in firmware | Yes (Chapter 5) | |
| VT-d or AMD-Vi (IOMMU) available | Yes (optional) | |
| Sockets | 1 | |

How to check (from a Linux live USB stick):

```bash
# Prints the virtualisation technology (VT-x or AMD-V) if present and enabled
lscpu | grep -i virtualization
# Counts CPU threads with the vmx (Intel) or svm (AMD) flag; >0 means enabled
grep -E -c '(vmx|svm)' /proc/cpuinfo
```

- [ ] VT-x/AMD-V confirmed (or noted as "supported, enable in firmware").
- [ ] No single planned guest needs more vCPUs than the host has threads.
- [ ] If dual-socket: I understand the extra power, noise, NUMA and per-socket subscription implications.

## 3. Memory (RAM)

| Check | HT Lab reference | Your value |
|---|---|---|
| Installed (GB) | 32 | |
| Maximum supported (GB) | Check manual | |
| Free slots | Check | |
| ECC supported (CPU + board + modules) | Check platform | |

- [ ] Installed RAM covers guests + host + ZFS cache + headroom.
- [ ] Upgrade path known (maximum RAM, free slots, module type).
- [ ] Memory test run for several hours on used hardware.

## 4. Storage

| Check | HT Lab reference | Your value |
|---|---|---|
| System disk type / size | NVMe SSD, 500 GB | |
| SSD endurance (TBW or DWPD) | Check datasheet | |
| SSD power-loss protection (PLP) | Not required for lab | |
| Data disks | 2 × 2 TB SATA HDD | |
| HDD recording method | **CMR** (not SMR) | |
| Spare drive bays / ports | Check | |
| Disk controller | Motherboard SATA | |

- [ ] HDDs intended for ZFS confirmed **CMR** from the manufacturer's datasheet (full model number checked).
- [ ] No plan to run ZFS on top of a hardware RAID volume (use onboard SATA or an HBA in IT mode).
- [ ] SMART health and remaining life checked on any used SSD or HDD.
- [ ] Any disks that came with a used machine will be securely wiped before use.

## 5. Networking

| Check | HT Lab reference | Your value |
|---|---|---|
| NIC 1 name / chipset / speed | `eno1`, onboard, 1GbE | |
| NIC 2 (optional) | `eno2`, add-in, 1GbE | |
| Free PCIe slot for extra NIC | Yes | |
| Switch port speed matches | 1GbE | |

- [ ] NIC chipset searched on the Proxmox community forum with "Proxmox VE 9" for known issues.
- [ ] Interface names will be read after installation (they may differ from `eno1`).

## 6. Power, cooling and noise

| Check | HT Lab reference | Your value |
|---|---|---|
| Measured idle power (W) | 40 (illustrative) | |
| Unit price (£/kWh) — from your own bill | £0.26 (assumption only) | |
| Annual cost = W × 24 × 365 ÷ 1000 × price | £91.10 (illustrative) | |
| UPS (type, USB/network monitoring) | Line-interactive, USB | |
| PSU quality / efficiency rating | Check label | |
| Location ventilated, acceptable noise | Yes | |

- [ ] Annual electricity cost calculated with my own tariff.
- [ ] UPS capacity covers server, router and switch.
- [ ] Server location is ventilated, secure and away from heat sources.

## 7. Firmware and security (used hardware)

- [ ] Firmware reset to defaults and updated from the manufacturer's website.
- [ ] Firmware administrator password set (stored in a password manager, not here).
- [ ] Any remote management controller (BMC) has had its default credentials changed and is not reachable from the internet.
- [ ] Secure Boot and boot order noted for installation (Chapter 5).

## 8. Decision

| Outcome | Tick one |
|---|---|
| Suitable as is | |
| Suitable with upgrades (list below) | |
| Unsuitable (reason below) | |

Upgrades or reasons:

```text
<NOTES>
```

Record the decision with today's date in `server_planning.xlsx`, sheet *Decisions*.
