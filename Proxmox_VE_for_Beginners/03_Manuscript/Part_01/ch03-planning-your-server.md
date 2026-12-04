# Chapter 3 — Planning Your Virtualisation Server {#ch3}

A virtualisation server is only as good as the hardware underneath it. The right choice is rarely the most expensive one: a carefully chosen used business workstation can run every service in this book quietly and cheaply, while an impressive second-hand rack server may cost more in electricity each year than it did to buy.

In this chapter you will learn what matters in each component — processor, memory, disks, network card, disk controller, power protection and cooling — and how to size a machine for the workloads you identified in your Chapter 1 audit. You will finish by choosing hardware for `pve01`, the main HT Lab host, and recording that choice in the companion hardware selection checklist.

## 3.1 Learning objectives

By the end of this chapter you will be able to:

- Explain how processor cores, threads and virtual CPUs relate.
- Check whether a processor supports hardware virtualisation (VT-x or AMD-V) and device passthrough (VT-d or AMD-Vi).
- Estimate memory requirements, including the host's own needs and the ZFS cache.
- Explain the value of error-correcting code (ECC) memory.
- Choose between hard disk drives, SATA solid-state drives and NVMe drives, and between consumer and enterprise SSDs.
- Recognise shingled magnetic recording (SMR) drives and explain why they are unsuitable for ZFS.
- Choose a suitable network card and disk controller.
- Plan power protection, cooling and running costs, including an electricity cost calculation.
- Match one of five reference configurations (8 GB to 128 GB of memory) to your workloads.

**Prerequisites**

- Chapter 1 (your consolidation audit and RAM total).
- Chapter 2 (what Proxmox VE is).

## 3.2 How much hardware do you need?

There is no single answer, because **capacity depends entirely on workload requirements**. Ten idle Linux containers might fit comfortably in 8 GB of memory; one busy Windows VM running a database might need 16 GB on its own. Always start from the workloads, not from the hardware.

Proxmox's own documentation sets out minimum and recommended requirements. Paraphrased, the essentials are:

- A **64-bit processor** (Intel 64 or AMD64) with **Intel VT-x or AMD-V** support.
- **At least 1 GB of RAM** for the host for evaluation purposes only, and realistically a few gigabytes for the host plus the memory of every guest you plan to run. ZFS and Ceph need additional memory.
- **Fast, preferably redundant storage.** SSDs give much better results than hard disks.
- At least one **network card**; more allow you to separate traffic.

Those minimums tell you whether Proxmox VE will install, not whether it will run your services well. The rest of this chapter shows how to plan properly.

::: tip
**Use your audit.** The RAM total from your Chapter 1 audit is the single most useful number for sizing your server. Keep it beside you as you read.
:::

## 3.3 Processors (CPUs)

### 3.3.1 Cores, threads and vCPUs

A modern processor (central processing unit, CPU) contains several **cores**, each of which can execute instructions independently. Many processors also support **simultaneous multithreading** (Intel calls it Hyper-Threading), which lets each core run two **threads**. The operating system sees each thread as a logical CPU.

When you create a VM or container, you give it a number of **virtual CPUs (vCPUs)**. Each vCPU is scheduled by the host onto a logical CPU when it has work to do. Figure 3.1 shows this relationship, together with how memory is divided.

![Figure 3.1 — How physical cores and threads, and host memory, are shared between guests](../../05_Diagrams/svg/d08-cpu-memory-allocation.svg){#fig-03-01}

Because most guests are idle most of the time, the total number of vCPUs across all guests can safely exceed the number of logical CPUs on the host. This is called **overcommitment**. A ratio of two to four vCPUs per physical core is common for light, mixed workloads. However:

- **No single guest should have more vCPUs than the host has logical CPUs.**
- Giving a guest more vCPUs than it needs does not make it faster and can make scheduling less efficient. Start small and increase if monitoring shows the guest is CPU-limited (Chapter 36).
- Busy workloads (compiling software, video transcoding, heavy databases) should be planned at close to one vCPU per physical core.

### 3.3.2 What to look for in a CPU

- **Core count.** For a home lab, 4 cores is a practical minimum, 6–8 is comfortable, and more helps if you run many busy VMs.
- **Generation.** Newer processors offer better performance per watt and better security mitigations. A CPU from the last several generations is usually a better buy than an older, higher-core-count server CPU that uses far more power.
- **Hybrid designs.** Some recent Intel desktop and mobile processors mix performance cores (P-cores) and efficiency cores (E-cores). Proxmox VE runs on them, but the two core types perform differently, which can make per-guest performance less predictable. This is rarely a problem for home-lab workloads.
- **Integrated graphics.** Useful for local console access during installation, and on some platforms for hardware video transcoding inside a guest, an advanced topic.
- **Idle power.** For an always-on server, idle power consumption matters more than peak performance (Section 3.10).

### 3.3.3 Virtualisation extensions: VT-x, AMD-V, VT-d and AMD-Vi

Two families of processor features matter:

| Feature | Intel name | AMD name | Needed for |
|---|---|---|---|
| CPU virtualisation | VT-x | AMD-V (also called SVM) | Running KVM virtual machines (essential) |
| I/O virtualisation (IOMMU) | VT-d | AMD-Vi | Passing physical devices through to guests (optional) |

Table 3.1 — Processor virtualisation features

**VT-x / AMD-V** is essential. Without it, Proxmox VE cannot run KVM virtual machines at all (containers would still work).

**VT-d / AMD-Vi** provides an input–output memory management unit (IOMMU), which is needed to give a guest direct control of a physical device such as a graphics card, a network card or a disk controller (*PCI passthrough*). Beginners do not need it, but if you might want passthrough later, choose a platform that supports it in the processor, chipset and firmware.

Both features are frequently **disabled by default** in firmware settings. You will enable them in Chapter 5. In the firmware setup screens they appear under names such as *Intel Virtualization Technology*, *SVM Mode*, *VT-d* or *IOMMU*; the exact wording varies by manufacturer.

::: {.screenshot id="fig-03-02"}
**Figure 3.2 —** A typical UEFI firmware setup screen showing the processor virtualisation option enabled.
*Capture:* Firmware setup of the pve01 reference workstation, Advanced > CPU Configuration (or equivalent), "Intel Virtualization Technology" or "SVM Mode" set to Enabled. Photograph or capture via KVM if no screenshot facility.
:::

::: {.screenshot id="fig-03-03"}
**Figure 3.3 —** Firmware setup showing the VT-d (or AMD IOMMU) option.
*Capture:* Same machine, option for VT-d / IOMMU visible. Include the menu path in the image if possible.
:::

**Checking an existing computer.** If the machine currently runs Linux (for example, booted from a Debian or Ubuntu live USB stick), open a terminal and run:

```bash
lscpu | grep -i virtualization
```

On a capable processor with the feature enabled, the output names the technology:

```text
Example output (illustrative — your values will differ)
Virtualization:                       VT-x
```

An AMD processor reports `AMD-V`. You can also count the processor flags directly; any number greater than zero means support is present and enabled:

```bash
grep -E -c '(vmx|svm)' /proc/cpuinfo
```

On Windows, open Task Manager, select **Performance** and then **CPU**, and read the virtualisation line in the lower panel (Figure 1.5 in Chapter 1). If it says *Disabled*, the processor supports the feature but it is switched off in firmware. If the line is missing altogether, the processor may not support it; check the manufacturer's specification page for the exact model.

::: note
**If you see a result of 0 or no "Virtualization" line,** do not give up on the machine yet. Many computers ship with the feature turned off. Enable it in firmware and check again. Also note that if Windows is using Hyper-V or related security features, some tools inside Windows may report the feature differently; checking from a Linux live USB stick gives a clearer answer.
:::

### 3.3.4 Dual-socket servers and NUMA

Larger servers may have **two processor sockets**. Each processor has its own directly attached memory. Access to the other processor's memory is slower, an arrangement called **Non-Uniform Memory Access (NUMA)**.

For a beginner, a dual-socket server is rarely necessary and has drawbacks:

- **Higher power use and noise.** Two processors, more memory slots and more fans.
- **Subscription cost.** Proxmox subscriptions are priced per socket, so a dual-socket host costs twice as much to subscribe.
- **NUMA awareness.** For best performance, a large VM should fit within one processor's cores and memory. Proxmox VE has a NUMA option for VMs, discussed in Chapter 36.

A single modern processor with enough cores is usually the simpler, cheaper and quieter choice.

## 3.4 Memory (RAM)

Memory is almost always the first resource you run out of on a virtualisation host. Processor time can be shared flexibly, but memory given to a running guest is largely in use.

### 3.4.1 Estimating memory

Add up:

1. **The host itself.** Allow around 2 GB for Proxmox VE and its services on a small host, more on busy hosts.
2. **The ZFS cache, if you use ZFS.** ZFS uses memory for its Adaptive Replacement Cache (ARC), which speeds up reads. On new Proxmox VE installations, the installer limits the ARC to a share of total memory (10 per cent, capped at 16 GiB, in recent releases; check Chapter 11 for how to view and adjust it). Plan this memory as unavailable to guests.
3. **Every guest's allocation.** Use the figures from your audit or from Table 3.6 later in this chapter.
4. **Headroom.** Leave 10–20 per cent free for growth and for temporary peaks such as backups.

Figure 3.1 shows these slices of memory together.

**Ballooning** lets Proxmox VE reclaim unused memory from VMs that have the balloon driver installed, and **Kernel Samepage Merging (KSM)** can merge identical memory pages between VMs. Both help, but neither is a substitute for enough physical memory. Plan as though the full allocations will be used.

### 3.4.2 ECC memory

**Error-correcting code (ECC)** memory detects and corrects the most common kind of memory error (a single flipped bit) and detects more serious ones. Ordinary desktop memory does not.

ECC matters most where data integrity is important: file servers, databases and storage pools. It is standard in servers and many business workstations. To use it, the processor, motherboard and memory modules must all support ECC.

ECC is **recommended, not required**. Many home labs run reliably on non-ECC memory. ZFS works without ECC and still protects data on disk with checksums; ECC simply protects data while it is in memory. If you are choosing between two similar machines and one supports ECC, prefer that one, especially if it will hold irreplaceable files.

::: tip
**Test memory before you trust it.** Used memory can be faulty. Run a memory test (the Proxmox VE installer boot menu offers *Advanced Options > Test Memory (memtest86+)*, which needs Secure Boot turned off; otherwise use a separate memory-testing tool) for several hours before you put a used machine into service.
:::

## 3.5 Storage devices

Storage performance has more effect on how a virtualisation host *feels* than almost anything else. Many guests reading and writing at once create lots of small, random operations, and that is where hard disks struggle and solid-state storage shines.

### 3.5.1 HDD, SATA SSD and NVMe

| Type | Interface | Random performance | Typical role in HT Lab |
|---|---|---|---|
| Hard disk drive (HDD) | SATA | Low | Bulk data, backups (`tank`, `data-hdd`) |
| SATA solid-state drive (SSD) | SATA | High | OS and guest disks |
| NVMe SSD | PCI Express (M.2/U.2) | Very high | OS and guest disks (`local-lvm`) |

Table 3.2 — Storage device types

- **HDDs** offer the lowest cost per terabyte and are good for large files, archives and backups. They are slow at random access and noisy.
- **SATA SSDs** are many times faster than HDDs for random access and work in almost any machine.
- **NVMe** (Non-Volatile Memory Express) SSDs connect directly to the PCI Express (PCIe) bus and are faster still. Most modern workstations and mini PCs have at least one M.2 NVMe slot.

A sensible pattern, used by HT Lab, is to put the Proxmox VE system and guest operating system disks on an SSD or NVMe drive, and bulk data on larger HDDs.

### 3.5.2 Consumer versus enterprise SSDs

SSDs wear out as they are written to. Manufacturers specify endurance as **terabytes written (TBW)** or **drive writes per day (DWPD)** over the warranty period. A virtualisation host writes more than a typical desktop: logs, guest updates, databases and, with ZFS, additional metadata writes all add up.

**Consumer SSDs** are inexpensive and fine for most home labs, but:

- Their endurance ratings are lower.
- Many lack **power-loss protection (PLP)**, capacitors that let the drive safely finish writing its cache if power is suddenly lost.
- Some slow down sharply during long, sustained writes once their fast cache fills.

**Enterprise (data-centre) SSDs** have higher endurance, include PLP and deliver more consistent performance under sustained and synchronous writes, which ZFS and databases use heavily. Used enterprise SATA and NVMe SSDs can be good value; check their remaining life with the drive's Self-Monitoring, Analysis and Reporting Technology (SMART) data before buying.

For HT Lab, a good-quality consumer NVMe drive is acceptable. Keep an eye on its wear indicator (Chapter 37). For business use, prefer enterprise SSDs with PLP, mirrored.

### 3.5.3 SMR drives: a warning for ZFS users

Hard disks record data in one of two main ways:

- **Conventional magnetic recording (CMR)**, where tracks are written independently.
- **Shingled magnetic recording (SMR)**, where tracks overlap like roof tiles to squeeze in more data. Rewriting data on SMR drives requires rewriting neighbouring tracks, which can make sustained writes very slow.

SMR drives are fine for occasional archival writes, but they behave badly in ZFS pools. Rebuilding a mirror or RAID-Z after a disk failure (*resilvering*) can take far longer than expected, or drives may stall long enough to be reported as faulty. Some drives marketed for NAS use have been SMR, and drive labels do not always make the recording method obvious.

::: warning
**Avoid SMR hard disks for ZFS pools.** Before buying HDDs for the `tank` pool in Chapter 11, check the manufacturer's datasheet for the exact model number and confirm it uses **CMR** (sometimes called PMR). **Check first:** search the full model number together with "CMR" or "SMR" on the manufacturer's website. **Recovery:** if you already own SMR drives, use them for the `data-hdd` directory storage or for cold backups rather than in a ZFS pool.
:::

### 3.5.4 Redundancy

A single disk is a single point of failure. Proxmox VE can mirror disks using ZFS (Chapter 11), which keeps your guests running if one disk dies. Redundancy is not a backup — a deleted file is deleted on both mirror halves — but it reduces downtime. HT Lab starts with a single NVMe drive for the system and later adds two HDDs as a ZFS mirror; a business host should mirror its system disks as well.

## 3.6 Disk controllers: HBA versus hardware RAID

Servers often include a **hardware RAID controller**: a card that combines several disks into one logical volume (Redundant Array of Independent Disks, RAID) and presents it to the operating system as a single disk.

**ZFS should not be run on top of hardware RAID.** ZFS needs to see and manage each physical disk directly so that it can detect and repair errors with its checksums. A RAID controller hides individual disks and their health information. Proxmox's documentation advises against combining them.

If you plan to use ZFS, you need either:

- The **motherboard's own SATA ports** (perfectly adequate for HT Lab), or
- A **host bus adapter (HBA)**: a controller that simply passes disks through to the operating system. Many RAID controllers can be set to an HBA or "IT" mode; some cannot. Check before you buy.

Hardware RAID is still a valid choice if you use LVM or ext4 storage instead of ZFS and your controller has a battery- or flash-backed cache. Choose one approach per set of disks and do not mix them.

## 3.7 Network interface cards

Every Proxmox VE host needs at least one network interface card (NIC). Guests share it through a virtual bridge (Chapter 20).

- **1 gigabit Ethernet (1GbE)** is enough for HT Lab and for most small offices.
- **2.5GbE** is now common on mini PCs and newer motherboards, and helps with backups and large file transfers if your switch supports it.
- **10GbE** is useful for clusters, network storage and Proxmox Backup Server traffic, but needs compatible switches and cabling.

**Chipset matters.** Intel network controllers have long had excellent Linux driver support and are a safe choice. Realtek controllers are very common in consumer hardware and generally work with the drivers in the Proxmox VE kernel, but some models have historically had driver or stability issues under sustained load. Some early revisions of Intel's I225-V 2.5GbE controller also had widely reported connection problems. Before buying, search the Proxmox community forum for the exact NIC model with "Proxmox VE 9" to see current experiences.

**Two NICs are better than one.** A second port lets you separate traffic later: for example, storage, backup or cluster traffic on a separate network, as HT Lab does with `eno2` in Part Nine. An inexpensive Intel-based add-in card is a common upgrade for workstations with a free PCIe slot. Mini PCs may support only USB network adapters, which are less reliable for server use.

::: note
**Interface names.** Linux names network interfaces according to their hardware location, so your first port might be `eno1`, `enp1s0` or `enp0s31f6`. This book uses `eno1` and `eno2`; substitute your own names throughout.
:::

## 3.8 Power protection: the UPS

An **uninterruptible power supply (UPS)** keeps the server running through short power cuts and allows a clean shutdown during long ones. Sudden power loss can corrupt data, particularly on consumer SSDs without power-loss protection.

For HT Lab:

- Choose a **line-interactive** UPS sized for the server, the router and the switch, with some margin.
- Prefer a model with a **USB or network connection** so that the host can monitor it and shut down automatically. On Linux this is usually done with Network UPS Tools (NUT); Chapter 39 discusses routine maintenance tasks such as this, and the NUT project's documentation covers configuration in detail.
- Replace UPS batteries according to the manufacturer's schedule.

## 3.9 Cooling, power supplies and noise

- **Cooling.** Servers run continuously. Put the host where air can circulate, away from radiators and enclosed cupboards without ventilation. Clean dust filters periodically.
- **Power supply unit (PSU).** A good-quality PSU, ideally with an 80 PLUS efficiency rating, wastes less energy as heat. Oversized PSUs can be inefficient at the low loads typical of an idle server.
- **Noise.** Business workstations and mini PCs are usually quiet. Rack servers are designed for data centres and can be loud enough to be unpleasant in a home or office, even at idle.

## 3.10 Choosing a platform: workstations, mini PCs and servers

| Platform | Strengths | Weaknesses |
|---|---|---|
| Used business workstation | Quiet, affordable, expandable, often ECC-capable | Larger than a mini PC; limited drive bays |
| Mini PC | Very low power, small, silent or near-silent | Few drive slots, limited RAM, often one NIC |
| Used enterprise server | Many cores, lots of RAM slots, drive bays, remote management | Loud, power-hungry, heavy, may include hardware RAID |
| New self-built PC | Choose exactly what you want, modern efficiency | Cost; ECC support varies by platform |

Table 3.3 — Hardware platform options

**Used business workstations** (the tower and small-form-factor desktops sold to companies by the major PC manufacturers) are the HT Lab reference choice. They are widely available second-hand when companies refresh their fleets, are built to run continuously, and typically have several memory slots, room for two or more disks and a free PCIe slot for a second NIC.

**Mini PCs** are excellent for low-power labs and for second or third nodes (`pve02`, `pve03`). Check how many internal drives they accept, the maximum supported memory and the NIC chipset.

**Enterprise rack or tower servers** offer remote management controllers, hot-swap drive bays and redundant power supplies, but older models can draw well over 100 watts at idle. Calculate the running cost (Section 3.11) before buying.

## 3.11 Power, noise and electricity cost

An always-on server runs for 8,760 hours a year (24 × 365). Small differences in power draw become noticeable on your electricity bill.

The formula is:

```text
Annual cost (£) = Average power (W) × 24 × 365 ÷ 1000
                  × unit price (£ per kWh)
```

The division by 1,000 converts watt-hours to kilowatt-hours (kWh), the unit on your bill.

::: note
**Assumption used in this example.** The calculations below assume an electricity unit price of **£0.26 per kWh**. This is an illustrative figure chosen for the arithmetic, **not a quoted tariff**. UK prices change regularly and vary by supplier, tariff and region. Use the unit rate shown on your own latest bill.
:::

| Example machine | Average power | kWh per year | Annual cost at £0.26/kWh |
|---|---|---|---|
| Mini PC | 15 W | 131.4 | £34.16 |
| Business workstation (pve01-like) | 40 W | 350.4 | £91.10 |
| Older rack server | 150 W | 1,314.0 | £341.64 |
| Three old desktops at 60 W each | 180 W | 1,576.8 | £409.97 |

Table 3.4 — Worked electricity cost examples (power figures are illustrative assumptions)

**Worked example.** Suppose your Chapter 1 audit found three old desktops, each drawing about 60 W, running continuously. Together they draw 180 W:

- 180 W × 24 × 365 = 1,576,800 Wh = 1,576.8 kWh per year.
- 1,576.8 kWh × £0.26 = **£409.97 per year**.

If HT Lab's `pve01` replaces all three and averages 40 W:

- 40 W × 24 × 365 = 350.4 kWh per year.
- 350.4 kWh × £0.26 = **£91.10 per year**.

The estimated saving is £409.97 − £91.10 = **£318.87 per year**, under these assumptions.

**Measuring real power.** The wattages above are placeholders. To measure your own, use a plug-in power meter between the wall socket and the computer, and note the reading at idle and under typical load. Use the average for the calculation.

::: {.screenshot id="fig-03-04"}
**Figure 3.4 —** A plug-in power meter measuring the idle power draw of the pve01 workstation.
*Capture:* Photograph of a generic plug-in energy meter display showing watts, with the workstation idle at the Proxmox VE login console. Avoid brand names and serial numbers in frame.
:::

## 3.12 Five reference configurations

Table 3.5 sets out five example configurations, from a minimal learning setup to a substantial business host. They are starting points, not rules: the right size depends on what your guests actually need.

| Memory | CPU and storage (example) | Example workloads | Suitable for |
|---|---|---|---|
| 8 GB | 4 cores; one 256–500 GB SSD | ct-debian01, ct-files01, ct-wg01, vm-debian01 (no Windows) | Learning the basics |
| 16 GB | 4–6 cores; 500 GB NVMe + 1 HDD | All four HT Lab containers, vm-debian01, vm-docker01; Windows only occasionally | Small home server |
| 32 GB | 6–8 cores; 500 GB NVMe + 2 × 2 TB HDD (ZFS mirror) | Full HT Lab inventory running together (Chapter 4) | HT Lab reference |
| 64 GB | 8–16 cores; mirrored enterprise SSDs + HDD pool; ECC | Several Windows VMs, larger ZFS cache, test clusters in VMs | Advanced lab, small office |
| 128 GB | 16+ cores (possibly dual socket); ECC; HBA; 10GbE | Dozens of guests, Windows Server domain lab, multiple databases | Business or education host |

Table 3.5 — Five reference configurations

Some notes on each:

- **8 GB.** After about 2 GB for the host, you have roughly 6 GB for guests. Containers are the key to fitting several services in. A Windows 11 VM (8 GB in HT Lab) does not fit. Avoid ZFS on the boot disk, which would take memory for its cache.
- **16 GB.** Enough for every HT Lab container plus the Docker VM. You can start the Windows VM when needed, but not run everything at once.
- **32 GB.** The HT Lab reference. The full inventory needs about 20 GB of guest memory (Chapter 4), leaving room for the host, a modest ZFS cache and growth.
- **64 GB.** Comfortable for running multiple Windows VMs, larger ZFS pools with a bigger cache, or nested Proxmox VE VMs to practise clustering (Part Nine) before buying extra hardware.
- **128 GB.** Server-class hardware. ECC memory, enterprise SSDs with PLP, an HBA and redundant power supplies become the norm. Consider whether two smaller hosts (allowing migration and maintenance without downtime) would serve you better than one large one.

Table 3.6 lists typical starting allocations for common guest types, which you can use to build your own totals.

| Guest type | vCPU | RAM | Disk |
|---|---|---|---|
| Minimal Linux LXC container | 1 | 512 MB | 4–8 GB |
| Linux service container (Samba, PostgreSQL) | 2 | 1–2 GB | 8–16 GB + data |
| Minimal Linux VM | 2 | 2 GB | 32 GB |
| Docker host VM (several small apps) | 4 | 6 GB | 64 GB |
| Windows 11 VM | 4 | 8 GB | 80 GB |

Table 3.6 — Typical starting allocations (adjust after monitoring)

::: production
**Lab versus production.** In a lab, it is fine to start small and resize. In production, base allocations on measurements from the current systems, add headroom, and plan for the failure of one host: if you have two hosts, can one carry the essential workloads alone?
:::

## 3.13 Security and safety considerations

- **Buying used hardware.** Reset firmware to defaults, update the firmware from the manufacturer's site, and securely erase any disks that came with the machine before use. Never trust data or software left on a second-hand device.
- **Firmware passwords and remote management.** Set a firmware (BIOS/UEFI) administrator password. If a server has a remote management controller (a baseboard management controller, BMC), change its default credentials and never expose it to the internet.
- **Electrical safety.** Do not overload extension leads; plug the UPS directly into a wall socket.
- **Physical security.** Anyone with physical access can boot from a USB stick or remove disks. Keep the server somewhere secure.

## 3.14 Common mistakes

- **Buying for peak specifications, not workloads.** A 24-core server is wasted on four idle containers and costs more to run.
- **Forgetting the host and ZFS cache** when adding up memory.
- **Using SMR disks in a ZFS pool.**
- **Putting ZFS on a hardware RAID volume.**
- **Ignoring idle power draw** of old enterprise servers.
- **Relying on a single disk** with no backup plan.
- **Assuming a disabled virtualisation setting means an unsupported CPU.**
- **Giving every guest many vCPUs** "just in case".

## 3.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `lscpu` shows no Virtualization line | VT-x/AMD-V disabled in firmware, or unsupported CPU | Enable in firmware; check CPU specification |
| Passthrough option unavailable later | VT-d/AMD-Vi disabled, or unsupported platform | Enable in firmware; check chipset support (advanced topic) |
| ZFS pool resilver extremely slow | SMR disks in the pool | Replace with CMR disks |
| Disks missing in installer on a server | Hardware RAID controller hiding disks | Switch controller to HBA/IT mode, or use a RAID volume with LVM instead of ZFS |
| Network drops under heavy load | Problematic NIC chipset or driver | Check forum reports; add an Intel-based NIC |

Table 3.7 — Hardware troubleshooting

## 3.16 Practical exercise: choose hardware for pve01

Open the companion checklist `06_Companion_Resources/planning/hardware_selection_checklist.md` and the spreadsheet `server_planning.xlsx`.

1. **Workloads.** Copy the services and RAM total from your Chapter 1 audit into the spreadsheet's workload rows. If you are following HT Lab exactly, the example rows already contain the HT Lab inventory.
2. **Pick a reference configuration** from Table 3.5 that covers your RAM total plus the host, ZFS cache and 10–20 per cent headroom.
3. **Check the CPU.** Confirm VT-x/AMD-V support using `lscpu` from a live USB stick, Task Manager or the manufacturer's specification. Note whether VT-d/AMD-Vi is available.
4. **Check memory.** Record the installed amount, the maximum supported, the number of free slots and whether ECC is supported.
5. **Check storage.** Record each disk's type, capacity and, for HDDs, whether it is CMR or SMR. For SSDs, record the endurance rating and whether it has PLP.
6. **Check networking.** Record the NIC chipset and speed, and whether there is a free slot for a second NIC.
7. **Measure power** at idle with a plug-in meter if you have one, and calculate the annual cost with your own unit price.
8. **Decide.** Mark the machine as suitable, suitable with upgrades (list them), or unsuitable.

## 3.17 Verification checklist

- [ ] I have confirmed my processor supports VT-x or AMD-V, and know whether it is enabled.
- [ ] I know whether VT-d or AMD-Vi is available.
- [ ] I have calculated total memory, including host, ZFS cache and headroom.
- [ ] My chosen HDDs for ZFS are confirmed CMR, not SMR.
- [ ] I am not planning to put ZFS on a hardware RAID volume.
- [ ] I know my NIC chipset and interface speed.
- [ ] I have calculated the annual electricity cost using my own unit price.
- [ ] I have selected a reference configuration and recorded it in the checklist.

## 3.18 Chapter summary

Good hardware planning starts with workloads. Add up what your guests need, then add the host's own memory, any ZFS cache and headroom. The processor must support VT-x or AMD-V; VT-d or AMD-Vi is needed only for device passthrough. Memory is usually the first limit you hit, and ECC memory is a worthwhile, though optional, protection for important data.

SSDs, and especially NVMe drives, make the biggest difference to how responsive guests feel. Enterprise SSDs add endurance and power-loss protection. Avoid SMR hard disks in ZFS pools, and give ZFS direct access to disks through motherboard ports or an HBA rather than a hardware RAID controller. Intel NICs are a safe choice; check other chipsets against current community experience. A UPS, sensible cooling and attention to idle power complete the picture.

A used business workstation with 32 GB of RAM, an NVMe drive and two CMR hard disks is the HT Lab reference, but the five reference configurations show how to scale down for learning or up for business use. In Chapter 4 you will turn these choices into a complete written design for HT Lab.

## 3.19 Review questions

1. What is the difference between a core, a thread and a vCPU?
2. Why should a single guest never have more vCPUs than the host has logical CPUs?
3. Which processor feature is essential for KVM, and which is needed only for PCI passthrough?
4. Give two ways to check whether a computer's processor supports hardware virtualisation.
5. List the four components to add together when estimating a host's memory requirements.
6. What does ECC memory protect against, and is it required for ZFS?
7. What is power-loss protection in an SSD, and why does it matter for a virtualisation host?
8. Why are SMR hard disks unsuitable for ZFS pools?
9. Why should ZFS not be used on top of a hardware RAID controller?
10. Using an assumed unit price of £0.26 per kWh, calculate the annual electricity cost of a server averaging 25 W.
