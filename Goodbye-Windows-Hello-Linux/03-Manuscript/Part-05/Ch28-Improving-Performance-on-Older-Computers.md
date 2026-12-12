# Chapter 28 – Improving Performance on Older Computers

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Measure your computer's performance before changing anything.
> - Decide whether an SSD or RAM upgrade is worthwhile for your machine.
> - Choose between staying on Cinnamon and moving to a lighter Linux Mint edition.
> - Free disk space safely and control startup applications.
> - Understand swap, zram and power management without applying risky tweaks.
> - Recognise performance "tweaks" that do more harm than good.

## 28.1 Measure first

The most common performance mistake is changing things before knowing what is slow. Start by measuring.

Open **Menu ▸ Administration ▸ System Monitor** [VERIFY: Mint 27 stable menu category]. Three tabs matter:

- **Processes** – which programs are using processor time and memory.
- **Resources** – graphs of CPU, memory and swap, and network use over time.
- **File Systems** – how full each drive is.

[SCREENSHOT SS-28-01: System Monitor – Resources tab during normal use. Annotate: (1) CPU history, (2) memory and swap, (3) network.]
*Figure 28.1 – Watch the Resources tab while you do your usual tasks.*

Record a **baseline**: how long the computer takes to reach a usable desktop, how much memory is used with your normal apps open, and whether swap is being used. Write these down with the hardware details. If you are working through the book's hardware register, record them under the machine's entry so that you can compare after each change.

Useful terminal checks:

```bash
free -h
swapon --show
lsblk -d -o NAME,ROTA,SIZE,MODEL
```

`free -h` shows memory and swap use. `swapon --show` lists swap devices. In the `lsblk` output, `ROTA` of `1` means a rotating hard disk drive (HDD); `0` means a solid-state drive (SSD).

*Example output (yours will differ):*

```text
NAME ROTA   SIZE MODEL
sda     1 465.8G ST500LM012 HN-M500MBB
```

**Interpreting the baseline:** if memory is full and swap is busy, RAM is your bottleneck. If the disk is an HDD and the system pauses whenever you open something, storage is your bottleneck. If the processor sits at 100% for long periods, the CPU or a runaway process is.

## 28.2 The SSD upgrade

For a computer with a hard disk drive, replacing it with an SSD is usually the single biggest improvement you can make.

A hard disk reads data with a moving head over spinning platters. Every time the system needs a file in a different place, the head must physically move. Starting a desktop and applications means reading thousands of small files from different places, which is the worst case for an HDD. An SSD has no moving parts, so random reads are dramatically faster.

> **[TESTING PLACEHOLDER HT-28-1]** Boot time and application launch times, HDD vs SATA SSD, same laptop, Linux Mint 27 Cinnamon, same installation cloned. *Author: run the boot/app-launch procedure for the HT-28-1 machine in the hardware register and insert measured results. Do not publish this box.*

### Compatibility: SATA and NVMe

- **2.5-inch SATA SSDs** fit most laptops and desktops that currently have a 2.5-inch hard disk. This is the safe choice for older machines.
- **M.2 SSDs** come in two kinds: **SATA M.2** and **NVMe M.2**. An M.2 slot may accept one, the other or both. Check the computer's manual or manufacturer's specification before buying. Many older machines have no M.2 slot.

### Cloning or a fresh install?

- **Fresh install** – fit the SSD, install Linux Mint (Chapter 10, *Installing Linux Mint*), and restore your files from backup (Chapter 26, *Backups and Disaster Recovery*). Clean and simple, and a good test of your backups.
- **Cloning** – copy the whole old disk to the new SSD with a cloning tool, keeping everything as it is. Useful for dual-boot systems, but more complex.

> **⚠ DATA LOSS WARNING** — Cloning copies one disk onto another and erases the destination. Selecting the source and destination the wrong way round destroys your data. Back up first, and check disk sizes and models before confirming.

If you are reviving an older machine, *Don't Throw Away Your Old Laptop* covers drive replacement step by step.

## 28.3 RAM upgrades

Linux Mint 27's minimum is 2 GB of RAM; for Cinnamon with a modern web browser, 4 GB or more is a more comfortable figure (author recommendation, not an official requirement). Before buying memory:

- **Check the maximum supported RAM** and module type (for example DDR3L or DDR4 SO-DIMM) in the manufacturer's specifications.
- **Check for soldered RAM.** Many thin laptops have some or all memory soldered to the motherboard and cannot be upgraded.
- **Dual-channel** – two matching modules usually perform better than one larger module, because the memory controller can use both channels at once.

You can see installed memory details with:

```bash
sudo dmidecode --type memory
```

> **[TESTING PLACEHOLDER HT-28-2]** Responsiveness with 4 GB vs 8 GB RAM (and single vs dual-channel), same machine, Linux Mint 27 Cinnamon, standard browser workload. *Author: run the RAM comparison for the HT-28-2 machine in the hardware register and insert measured results. Do not publish this box.*

## 28.4 Lighter desktops

Cinnamon is a full-featured desktop with visual effects. Linux Mint also comes in **Xfce** and **MATE** editions, which look similar but use fewer resources and run better on older graphics hardware. [VERIFY: Mint 27 stable – confirm MATE and Xfce editions released alongside Cinnamon.]

It is possible to install Xfce alongside Cinnamon and choose it at the login screen. I do not recommend this for beginners. Two desktops bring two sets of settings tools, duplicate applications in the menu, and occasional conflicts over themes, power management and notification services. The cleaner route is a fresh installation of the Xfce or MATE edition, restoring your files from backup.

[SCREENSHOT SS-28-02: Linux Mint Xfce edition default desktop. Annotate: (1) Whisker menu, (2) panel, (3) system tray.]
*Figure 28.2 – Linux Mint Xfce: similar layout, lighter on resources.*

Before reinstalling, try the Xfce edition from a live session (Chapter 9, *Trying Linux Without Installing It*) and see whether the difference is noticeable on your machine.

## 28.5 Startup applications and background processes

Open **System Settings ▸ Startup Applications**. It lists programs that start when you log in. Switch off anything you do not need at every login — for example, a chat app or cloud-sync client you only use occasionally. Do not remove entries you do not recognise; switch them off one at a time and note what you changed.

[SCREENSHOT SS-28-03: Startup Applications list with toggles. Annotate: (1) on/off switch, (2) Add button, (3) delay option.]
*Figure 28.3 – Switch off startup items rather than deleting them.*

For other background activity, sort System Monitor's **Processes** tab by **% CPU** or **Memory**. A single program using a lot of resources for a long time is worth investigating; many small processes are normal.

## 28.6 Storage management

A nearly full disk slows updates and can cause Timeshift and applications to fail.

1. Open **Disk Usage Analyzer** (**Menu ▸ Accessories ▸ Disk Usage Analyzer**, package `baobab`) [VERIFY: Mint 27 stable – included by default] and scan your home folder to find large files.
2. Clear the cache of downloaded package files and remove packages no longer needed:

```bash
sudo apt clean
sudo apt autoremove
```

3. Remove unused Flatpak runtimes:

```bash
flatpak uninstall --unused
```

4. Check how much space the system log (journal) uses, and trim it if large:

```bash
journalctl --disk-usage
sudo journalctl --vacuum-time=2weeks
```

The second command deletes log entries older than two weeks. Logs are useful for troubleshooting, so do not trim them to nothing.

5. In **Timeshift**, reduce the number of kept snapshots if they are on the system disk.

[SCREENSHOT SS-28-04: Disk Usage Analyzer ring chart of a home folder. Annotate: (1) largest folders, (2) ring chart, (3) scan button.]
*Figure 28.4 – Disk Usage Analyzer shows where space has gone.*

## 28.7 Swap and zram

**Swap** is disk space used as overflow when RAM is full. Linux Mint uses a **swap file** by default. On an HDD, heavy swapping makes the whole system crawl; on an SSD it is less painful.

**zram** creates a compressed swap area in RAM itself. Compressing memory uses some processor time but is often faster than swapping to a slow disk. Some distributions, such as Fedora, enable it by default; Mint does not [VERIFY: Mint 27 stable].

> **⛭ ADVANCED PROCEDURE** — Enabling zram. Prerequisite: comfort with the terminal and a recent Timeshift snapshot. Risk: low, but on very low-RAM machines it can make behaviour worse; measure before and after. Two packages provide it on Ubuntu-based systems: `zram-tools` and `systemd-zram-generator` [VERIFY: package availability and default configuration on Ubuntu 26.04 / Mint 27]. Install only one.

```bash
sudo apt install zram-tools
```

After a restart, check with `swapon --show`; a `/dev/zram0` entry indicates zram is active. To remove it, run `sudo apt remove zram-tools` and restart.

**Swappiness** is a kernel setting that influences how readily the system moves memory to swap. You will find guides urging you to lower it. The default is a reasonable balance for most systems, and changing it rarely produces a noticeable benefit on a desktop. You can view it with `cat /proc/sys/vm/swappiness`; I suggest you leave it alone unless measurements show a specific problem.

## 28.8 The browser, battery and heat

### The browser is often the bottleneck

On many older computers the operating system is not the problem — the web browser is. Each tab can use hundreds of megabytes. Close tabs you are not using, remove unnecessary extensions, and check the browser's own task manager (in Firefox, **Menu ▸ More tools ▸ Task Manager** [VERIFY: current Firefox menu path]) to find heavy pages.

### Battery management

Mint provides power profiles (such as *balanced* and *power saver*) through the system's power management service. [VERIFY: Mint 27 stable – whether power-profiles-daemon or another service is used, and where profiles appear in the panel.] **TLP** is an alternative tool that applies many laptop power settings automatically.

> **⚙ TECHNICAL NOTE** — TLP and power-profiles-daemon conflict and should not run together; installing TLP from the Ubuntu repositories typically removes power-profiles-daemon. [VERIFY: package conflict behaviour on Ubuntu 26.04.] Try the built-in profiles first.

Old batteries lose capacity. **Menu ▸ Preferences ▸ Power Management** [VERIFY] shows battery information, and `upower -i $(upower -e | grep BAT)` reports the design and current full-charge capacity. A worn battery cannot be fixed by software.

### Thermal issues

An overheating processor slows itself down (**thermal throttling**). Dust-clogged fans and dried-out thermal paste are common causes on older machines — *Don't Throw Away Your Old Laptop* covers cleaning. To read temperatures, install `lm-sensors`:

```bash
sudo apt install lm-sensors
sensors
```

*Example output (yours will differ):*

```text
coretemp-isa-0000
Package id 0:  +52.0°C  (high = +100.0°C, crit = +100.0°C)
Core 0:        +50.0°C  (high = +100.0°C, crit = +100.0°C)
```

Temperatures close to the `high` value during light use suggest cleaning is needed.

## 28.9 Tweaks to avoid

Some advice circulating online does more harm than good:

- **"preload"** and similar file-preloading daemons – developed for an earlier era of hardware; little evidence of benefit on modern systems and unmaintained.
- **Random lists of `sysctl` settings** – copied kernel parameters, often without explanation, that can cause instability or hide real problems.
- **"RAM cleaners"** – Linux uses spare memory as disk cache deliberately. "Freeing" it makes the system slower.
- **Disabling security updates or services** to save resources.

> **🔒 SECURITY WARNING** — Never disable updates, the firewall or AppArmor to improve performance. The gain is negligible and the risk is real. If you have done so, re-enable updates in Update Manager and the firewall with `sudo ufw enable`.

If a tweak has no clear explanation and no measured result, do not apply it.

## 28.10 Common mistakes

- **Changing settings before measuring.**
- **Buying the wrong SSD type** (NVMe for a SATA-only slot).
- **Buying RAM for a laptop with soldered memory.**
- **Installing several desktops on one system.**
- **Trimming logs or deleting files you do not understand.**
- **Applying "speed-up" scripts from the internet.**

## 28.11 Troubleshooting

*Table 28.1 – Performance troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Long pauses opening apps | HDD bottleneck | Plan an SSD upgrade |
| Slow after many tabs open | Memory full, heavy swapping | Fewer tabs; consider RAM or zram |
| Fan loud, system slows under load | Overheating | Check `sensors`; clean fans |
| Updates fail for lack of space | Disk full | Section 28.6 |
| Slow after installing a tweak | Tweak harmful | Undo it or restore a Timeshift snapshot |

## 28.12 Chapter summary

Measure before you change anything, and record a baseline. On HDD machines, an SSD is usually the biggest upgrade; check SATA versus NVMe compatibility. Add RAM only after checking maximum supported memory and soldered modules. Prefer a fresh install of Mint Xfce or MATE over mixing desktops. Control startup applications, free disk space with the tools in this chapter, and treat zram and swappiness as advanced, measured changes. Often the browser is the real bottleneck. Ignore unverified tweaks.

## 28.13 Practical exercises

1. Record a baseline using System Monitor and the commands in Section 28.1.
2. Use `lsblk -d -o NAME,ROTA,SIZE,MODEL` to find out whether you have an HDD or SSD.
3. Review Startup Applications and switch off one item you do not need.
4. Run `journalctl --disk-usage` and Disk Usage Analyzer and note your largest space users.
5. Install `lm-sensors` and note your idle temperatures.

## 28.14 Key terminology

- **Baseline** – measurements taken before changes, for comparison.
- **HDD / SSD** – hard disk drive (spinning platters) / solid-state drive (no moving parts).
- **SATA / NVMe** – interfaces for connecting storage; NVMe is faster but needs a compatible slot.
- **Dual-channel** – using two memory modules together for higher bandwidth.
- **Swap / zram** – disk-based / compressed in-memory overflow for RAM.
- **Swappiness** – kernel setting influencing use of swap.
- **Thermal throttling** – automatic slowing of a hot processor.
- **TLP** – a laptop power-management tool.
