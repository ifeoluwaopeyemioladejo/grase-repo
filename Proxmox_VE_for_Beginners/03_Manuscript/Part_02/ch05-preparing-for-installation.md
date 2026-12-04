# Chapter 5 — Preparing for Installation {#ch5}

A smooth installation is mostly decided before the installer ever starts. In this chapter you prepare everything that the HT Lab host, **pve01**, needs: a genuine and undamaged copy of the Proxmox Virtual Environment (Proxmox VE) 9.3 installer, a bootable USB flash drive made from it, firmware settings that switch on the processor's virtualisation features, a clear decision about which disk will be erased, and a reserved network address — `192.168.10.10` — that no other device can take.

None of the steps is difficult, but several of them are the kind of thing that causes an hour of confusion later if skipped: a corrupted download that fails half-way through installing, a USB drive written in the wrong mode that will not boot, a server that installs happily but then refuses to start virtual machines because virtualisation was disabled in firmware, or an address clash that makes the web interface appear and disappear at random. Ten careful minutes here save that hour.

## 5.1 Learning objectives

By the end of this chapter you will be able to:

- Download the official Proxmox VE installer image (ISO file) from the Proxmox website.
- Verify the image's SHA-256 checksum on Linux, Windows or macOS and explain why this matters.
- Create a bootable USB flash drive with balenaEtcher, Rufus (in DD mode) or the `dd` command, without overwriting the wrong disk.
- Find and set the firmware options that matter for Proxmox VE: UEFI boot mode, hardware virtualisation (Intel VT-x / AMD-V), the input/output memory management unit (IOMMU), Secure Boot and boot order.
- Decide which disk will receive the operating system and protect the disks that will not.
- Reserve a static management address for pve01 outside the router's DHCP pool and confirm that it is free.

**Prerequisites**

- Chapter 3 — you have chosen the hardware for pve01 (the reference machine has a 6–8 core CPU, 32 GB RAM, a 500 GB NVMe drive, two 2 TB SATA hard disks and a spare 1 TB disk).
- Chapter 4 — you have the HT Lab address plan: network `192.168.10.0/24`, router and gateway `192.168.10.1`, DHCP pool `192.168.10.150`–`192.168.10.199`.
- An administrator workstation (`admin-pc`) with internet access, and a USB flash drive of at least 8 GB that contains nothing you want to keep.
- A monitor and keyboard you can connect to pve01 for the installation.

## 5.2 The preparation workflow at a glance

Table 5.1 lists every preparation task, where it is done and what it produces. Treat it as your running order.

| Step | Where | Result |
|---|---|---|
| Download ISO | admin-pc | `proxmox-ve_9.3-*.iso` file |
| Verify checksum | admin-pc | Proof the file is intact and genuine |
| Write USB drive | admin-pc | Bootable installer stick |
| Set firmware | pve01 | UEFI, VT-x/AMD-V, IOMMU, boot order |
| Plan disks | pve01 | OS disk chosen, others protected |
| Reserve address | router | 192.168.10.10 kept free for pve01 |

Table 5.1 — Preparation steps for pve01

Figure 5.1 shows where pve01 sits in the physical HT Lab you designed in Chapter 4. Keep it in mind while preparing the network: pve01 connects to the same switch and router as your workstation.

![Figure 5.1 — HT Lab physical layout: pve01 at 192.168.10.10 behind router 192.168.10.1](../../05_Diagrams/svg/d06-ht-lab-physical.svg){#fig-05-01}

## 5.3 Downloading the official installer image

An **ISO image** (named after the International Organization for Standardization standard for optical disc file systems) is a single file containing everything that would be on an installation disc. Proxmox publishes its installer only from its own website. Use that source and nothing else: unofficial mirrors, video-site links and "pre-configured" images may be outdated or deliberately modified.

On admin-pc:

1. Open a browser and go to `https://www.proxmox.com/`, then choose **Downloads** and the **Proxmox Virtual Environment** ISO section.
2. Find the entry for **Proxmox VE 9.3 ISO Installer**. If a later 9.3 point release (a "-2" build, for instance) is listed, choose the newest one; the steps in this book apply to any 9.3 build.
3. Before you click **Download**, note the **SHA256SUM** value shown alongside the file. Copy it into a text file called `proxmox-checksum.txt` in your Downloads folder. You will compare against it in Section 5.4.
4. Download the ISO file. At roughly 1.5–2 GB it may take a few minutes.

::: {.screenshot id="fig-05-02"}
**Figure 5.2 —** The Proxmox VE 9.3 ISO entry on the official downloads page, showing the file name and its SHA-256 checksum.
*Capture:* proxmox.com downloads page, Proxmox VE ISO section; highlight the checksum field. Crop browser bookmarks and personal tabs.
:::

::: note
**File names in this book.** The examples use `proxmox-ve_9.3-1.iso`. Your downloaded file may have a different build number. Wherever you see that name, substitute the exact name of your file.
:::

::: tip
**Use a fast, reliable connection.** Most corrupted downloads come from interrupted transfers on flaky Wi-Fi. If the checksum in the next section does not match, simply download again before suspecting anything more sinister.
:::

## 5.4 Verifying the SHA-256 checksum

A **checksum** is a short fingerprint calculated from every byte of a file. SHA-256 (Secure Hash Algorithm, 256-bit) is a cryptographic hash: change a single bit of the file and the fingerprint changes completely, and it is not practical to construct a different file with the same fingerprint. If the value you calculate on your own computer matches the value published by Proxmox, you can be confident that the file arrived complete and unaltered.

You only need to do this once per download, using whichever operating system admin-pc runs.

### 5.4.1 Linux

Open a terminal in the folder containing the ISO and run:

```bash
cd ~/Downloads
sha256sum proxmox-ve_9.3-1.iso
```

The command prints a 64-character hexadecimal value followed by the file name. Compare it with the value you saved. Comparing 64 characters by eye is error-prone, so let the computer do it. Paste the published value in place of `<PUBLISHED-SHA256>` (keep the **two** spaces before the file name):

```bash
echo "<PUBLISHED-SHA256>  proxmox-ve_9.3-1.iso" | sha256sum -c -
```

Example output (illustrative — your values will differ):

```text
proxmox-ve_9.3-1.iso: OK
```

If you see `FAILED` instead, the file does not match.

### 5.4.2 Windows

Windows includes the `Get-FileHash` cmdlet in PowerShell. Open **Windows PowerShell** (no administrator rights needed) and run:

```powershell
cd $HOME\Downloads
Get-FileHash .\proxmox-ve_9.3-1.iso -Algorithm SHA256
```

To compare automatically, paste the published value into this one-liner. PowerShell's `-eq` comparison ignores upper and lower case, which matters because Windows prints the hash in capitals while the website may show lower case:

```powershell
(Get-FileHash .\proxmox-ve_9.3-1.iso -Algorithm SHA256).Hash `
  -eq "<PUBLISHED-SHA256>"
```

The result is `True` for a match and `False` otherwise.

### 5.4.3 macOS

macOS ships with the `shasum` tool. In **Terminal**:

```bash
cd ~/Downloads
shasum -a 256 proxmox-ve_9.3-1.iso
```

The `-a 256` option selects SHA-256; without it, `shasum` uses the older SHA-1 algorithm and the result will never match. To compare automatically:

```bash
echo "<PUBLISHED-SHA256>  proxmox-ve_9.3-1.iso" | shasum -a 256 -c -
```

::: {.screenshot id="fig-05-03"}
**Figure 5.3 —** Verifying the installer checksum with `Get-FileHash` in Windows PowerShell; the comparison returns `True`.
*Capture:* PowerShell window on admin-pc showing both commands from Section 5.4.2 and the `True` result. Use the real ISO name; no personal folder names visible.
:::

::: warning
**A mismatch means stop.** Never write an ISO whose checksum does not match to a USB drive. Delete the file, download it again from the official site, and recheck. If a fresh download still does not match, do not use it — check that you copied the checksum for the same file and version, and if it still fails, report it on the official Proxmox forum.
:::

## 5.5 Creating a bootable USB flash drive

The Proxmox VE ISO is a **hybrid image**: it can be burned to an optical disc, or copied byte-for-byte to a USB flash drive. Proxmox recommends the USB route because it is faster. The important phrase is *byte-for-byte*. Tools that unpack the ISO and rebuild their own boot loader on the stick — UNetbootin is specifically named by Proxmox as not working — produce a drive that may refuse to boot or fail part-way through installation.

::: warning
**Destructive operation.** Writing the image erases *everything* on the target USB drive, and if you choose the wrong device it erases *that* device instead — including your workstation's own disk.
**Check first:** unplug every other USB storage device; confirm the target device by its size (an 8 GB stick shows as roughly 7.5 GB); make sure the stick holds nothing you need.
**Recovery:** if you overwrite the wrong USB drive, its previous contents are gone unless backed up elsewhere. If you overwrite a system disk, stop immediately, do not reboot, and restore from your workstation's backup.
:::

Pick **one** of the methods below.

### 5.5.1 balenaEtcher (Windows, macOS, Linux)

balenaEtcher (usually just called Etcher) writes images byte-for-byte by default and is the simplest choice for most readers.

1. Download Etcher from its official site, `https://etcher.balena.io/`, and install or run it.
2. Click **Flash from file** and choose the verified ISO.
3. Click **Select target** and choose your USB drive. Check the size shown.
4. Click **Flash!** and approve the administrator prompt. Etcher writes the image and then validates the write.
5. When finished, Windows may say the drive needs formatting because it cannot read the Linux file system. **Click Cancel.** Formatting would destroy the installer you just wrote.

::: {.screenshot id="fig-05-04"}
**Figure 5.4 —** balenaEtcher ready to flash the Proxmox VE ISO to an 8 GB USB drive.
*Capture:* Etcher main window with ISO and target selected, before clicking Flash. Target drive size clearly visible.
:::

### 5.5.2 Rufus in DD mode (Windows)

Rufus is a lightweight Windows tool from `https://rufus.ie/`. It works with the Proxmox ISO **only in DD image mode**.

1. Run Rufus and select your USB drive under **Device**.
2. Click **SELECT** and choose the verified ISO.
3. Click **START**. If Rufus offers to download a different version of the GRUB boot loader, answer **No** — the ISO already contains the right one.
4. When Rufus asks how to write the image, choose **Write in DD Image mode** and click **OK**.
5. Confirm the warning that all data on the device will be destroyed.

If you choose the default "ISO Image mode" by mistake, the stick may boot to an error or fail to find the installation files. Simply repeat the process in DD mode.

::: {.screenshot id="fig-05-05"}
**Figure 5.5 —** Rufus asking for the write mode, with "Write in DD Image mode" selected.
*Capture:* Rufus dialog after clicking START, DD mode radio button selected.
:::

### 5.5.3 The `dd` command (Linux)

`dd` copies raw data from one place to another. It does exactly what it is told, with no "are you sure?" prompt — which is why it is nicknamed "disk destroyer". Use it only if you are comfortable at the command line.

First identify the USB drive. Run `lsblk` *before* inserting the stick, insert it, then run `lsblk` again. The new entry is your stick:

```bash
lsblk -d -o NAME,SIZE,MODEL,TRAN
```

Example output (illustrative — your values will differ):

```text
NAME     SIZE MODEL               TRAN
nvme0n1 476.9G Samsung SSD 980    nvme
sdb       7.5G USB Flash Drive    usb
```

Here the stick is `/dev/sdb` — 7.5 GB, transport `usb`. If your desktop automatically mounted the stick, unmount any partitions (for example `sudo umount /dev/sdb1`). Then write the image, replacing `/dev/sdX` with **your** device, never a partition such as `/dev/sdb1`:

```bash
sudo dd bs=1M conv=fdatasync status=progress \
  if=proxmox-ve_9.3-1.iso of=/dev/sdX
```

`bs=1M` copies in 1 MiB blocks for speed, `conv=fdatasync` makes `dd` wait until data is physically written before reporting success, and `status=progress` shows how far it has got. When the prompt returns, run `sync` and remove the stick.

### 5.5.4 The `dd` command (macOS)

Proxmox documents a macOS method using `hdiutil` to convert the ISO and `dd` to write it to the raw disk device (`/dev/rdiskN`). Because `diskutil` device numbers change every time you plug something in, and the internal disk is usually `disk0`, most macOS readers will find Etcher safer. If you do use the command line, follow the official "Prepare Installation Media" page step by step and double-check the disk number with `diskutil list` immediately before writing.

## 5.6 Firmware settings for a virtualisation host

Every PC has **firmware** — the built-in software that runs before any operating system. Modern machines use the Unified Extensible Firmware Interface (UEFI); older ones use the legacy Basic Input/Output System (BIOS), and many UEFI machines can pretend to be a BIOS through a Compatibility Support Module (CSM). The firmware setup screen is entered by pressing a key during power-on — commonly **F2**, **Del**, **F10** or **F1** on business workstations; the machine usually shows the key briefly on screen, and the manufacturer's manual will confirm it.

Menu names differ between manufacturers. Use Table 5.2 as a map of *what* to find rather than *where* it lives.

| Setting | Typical names | HT Lab value |
|---|---|---|
| Boot mode | UEFI / Legacy / CSM | UEFI only (CSM off) |
| CPU virtualisation | Intel VT-x, Virtualization Technology, AMD-V, SVM Mode | Enabled |
| IOMMU | Intel VT-d, AMD-Vi, IOMMU | Enabled |
| Secure Boot | Secure Boot | Either (see 5.6.4) |
| SATA mode | AHCI / RAID / Intel RST | AHCI |
| Boot order | Boot sequence, Boot priority | USB first (for install) |

Table 5.2 — Firmware settings to check on pve01

::: {.screenshot id="fig-05-06"}
**Figure 5.6 —** Firmware setup screen on a business workstation with Intel Virtualization Technology and VT-d enabled.
*Capture:* Photograph or capture of the UEFI setup "Virtualization Support" page on the reference pve01 hardware. Any vendor; blur serial numbers and asset tags.
:::

### 5.6.1 UEFI boot mode

Proxmox VE installs on both UEFI and legacy BIOS machines, but UEFI is the modern default, is required for Secure Boot, and is what this book assumes. If your firmware offers a CSM or "Legacy" option, turn it off so that the USB stick and the installed system both boot in UEFI mode. Mixing modes — installing in legacy mode then later switching the firmware to UEFI — leaves the installed system unbootable until you switch back.

### 5.6.2 Hardware virtualisation: Intel VT-x and AMD-V

Kernel-based Virtual Machine (KVM), the hypervisor inside Proxmox VE, needs the CPU's hardware virtualisation extensions: **Intel VT-x** (often labelled "Intel Virtualization Technology") or **AMD-V** (often labelled "SVM Mode", for Secure Virtual Machine). On many PCs this is switched *off* by default. Proxmox VE will install without it, and containers will even run, but virtual machines will refuse to start with KVM hardware virtualisation. Enable it now.

### 5.6.3 IOMMU: Intel VT-d and AMD-Vi

The IOMMU lets the system safely hand a physical device, such as a network card or graphics card, directly to a virtual machine — known as **PCI passthrough** (Peripheral Component Interconnect). HT Lab does not need passthrough, but turning on IOMMU now costs nothing and avoids a trip back into firmware later. Look for **VT-d** on Intel systems or **IOMMU** / **AMD-Vi** on AMD systems. According to the Proxmox documentation, current kernels (6.8 and newer, which Proxmox VE 9 uses) enable the IOMMU automatically on both AMD and Intel CPUs once the firmware option is on, so no extra kernel parameter is needed for HT Lab.

### 5.6.4 Secure Boot

**Secure Boot** is a UEFI feature that only runs boot software signed by a trusted key, which helps stop malicious code loading before the operating system. Since version 8.1, Proxmox VE supports Secure Boot out of the box through signed packages: the installer boots with Secure Boot enabled and a new installation sets up the signed boot chain automatically.

You can therefore leave Secure Boot **on** for pve01. Two caveats apply:

- The installer's built-in memory test (memtest86+) only runs with Secure Boot turned off.
- Some third-party kernel modules that are not signed (for example certain out-of-tree drivers) will not load with Secure Boot on. HT Lab uses none.

If the firmware refuses to boot the installer with a "security violation" message, check that the firmware's Secure Boot keys are set to the factory defaults (often an option called "Restore Factory Keys"), or temporarily disable Secure Boot for the installation and see the Chapter 6 troubleshooting section.

### 5.6.5 SATA mode and RAID controllers

Set the SATA controller to **AHCI** (Advanced Host Controller Interface). Some desktops ship in "RAID" or "Intel RST" (Rapid Storage Technology) mode, which can hide disks from Linux. If your machine has a dedicated hardware RAID card and you intend to use ZFS later (Chapter 11), the card must be in **HBA** (host bus adapter) or "IT" mode so that ZFS sees the raw disks: the Proxmox documentation states that ZFS on top of hardware RAID is not supported and can lose data.

::: warning
**Changing SATA mode on a machine that already has an operating system** can stop that operating system booting. On pve01 this does not matter because the disk will be erased in Chapter 6 — but double-check that you are in the firmware of the right machine.
:::

### 5.6.6 Boot order and other useful options

- **Boot order:** put USB devices first for the installation, or use the one-time boot menu key (often **F12**, **F11** or **Esc**) to choose the stick just once. After installation, the internal NVMe drive should be the first permanent boot device.
- **Fast Boot:** disable it if it prevents the keyboard or USB stick being detected at power-on.
- **Restore on AC power loss:** set to "Power On" or "Last State" so pve01 restarts by itself after a power cut. This is optional but useful for an always-on server.
- **Firmware update:** if the manufacturer offers a newer firmware version, consider applying it *now*, before anything is installed. Follow the manufacturer's instructions exactly and never interrupt a firmware update.

### 5.6.7 Checking virtualisation support from a running Linux system

If you are unsure whether your settings took effect, you can check from any Linux live USB, or after installation in Chapter 6:

```bash
grep -E -c '(vmx|svm)' /proc/cpuinfo
```

A number greater than zero means the CPU advertises VT-x (`vmx`) or AMD-V (`svm`). Zero means it is unsupported or disabled in firmware. For the IOMMU, after installation, run:

```bash
dmesg | grep -e DMAR -e IOMMU -e AMD-Vi
```

Look for lines mentioning that the IOMMU, DMAR (DMA Remapping) or interrupt remapping is enabled; the exact wording varies by hardware.

## 5.7 Preparing the storage

The Proxmox VE installer **removes all existing data on the disks you select** and does not add boot menu entries for other operating systems. pve01 is a dedicated server, so this is intended — but only for the disk you choose.

### 5.7.1 Decide the target disk

In HT Lab, the operating system and the `local` and `local-lvm` storage live on the **500 GB NVMe** drive. The hard disks (two 2 TB and the spare 1 TB) are reserved for Part 3 (Chapters 10 and 11). Write down the distinguishing details of each disk — model, size and type — so that you can recognise them on the installer's disk list:

| Disk | Size | Use in HT Lab |
|---|---|---|
| NVMe SSD | 500 GB | Proxmox VE OS, `local`, `local-lvm` |
| SATA HDD 1 | 2 TB | Part 3 storage (keep untouched) |
| SATA HDD 2 | 2 TB | Part 3 storage (keep untouched) |
| SATA HDD 3 (spare) | 1 TB | Part 3 `data-hdd` (keep untouched) |

Table 5.3 — pve01 disk plan

::: tip
**Disconnect what you do not want touched.** The surest way to avoid erasing the hard disks by accident is to unplug their data cables (with the power off) until installation is finished. Reconnect them before Chapter 10.
:::

### 5.7.2 Rescue anything you need

If pve01 is a recycled computer, its disks may still hold old files or a previous operating system. Copy off anything you want to keep *now* and confirm the copy opens on another machine. Remember that BitLocker-encrypted Windows disks need their recovery key to be read elsewhere.

::: warning
**Destructive operation — whole-disk erase in Chapter 6.** The installer will wipe the disk you select, including every partition and any other operating system on it.
**Check first:** list the disks in the firmware's storage information page or from a Linux live USB with `lsblk -o NAME,SIZE,MODEL`; make sure any data you need has been copied to another device and verified.
**Recovery:** there is no undo once the installer starts writing. Your only recovery is a backup made beforehand.
:::

## 5.8 Preparing the network

pve01 is a server: other machines connect to *it*, so its address must never change. In Chapter 4 you planned for pve01 to use the **static** address `192.168.10.10`, with gateway and DNS server `192.168.10.1`.

### 5.8.1 Why the address must sit outside the DHCP pool

Your router runs a Dynamic Host Configuration Protocol (DHCP) server that hands out addresses automatically to phones, laptops and so on. In HT Lab its pool is `192.168.10.150`–`192.168.10.199`. Because `192.168.10.10` is outside that range, the router will never give it to another device — so pve01 can safely claim it with a static configuration.

If your real router uses a different pool (many default to something like `.100`–`.254` or even the whole range), you have two options:

- **Shrink the pool** in the router's DHCP settings so that the low addresses, including `.10`, are outside it. This is the cleanest solution.
- **Create a DHCP reservation** for pve01's network card, binding its MAC (Media Access Control) address to `192.168.10.10`. You will still configure the address statically in the installer; the reservation simply guarantees the router never lends it to anyone else.

::: {.screenshot id="fig-05-07"}
**Figure 5.7 —** Router DHCP settings with the address pool set to 192.168.10.150–192.168.10.199, leaving 192.168.10.10 free for pve01.
*Capture:* Any home/office router's LAN/DHCP page. Hide the router's public IP, Wi-Fi keys and any device names that identify people.
:::

### 5.8.2 Confirm that the address is free

From admin-pc, check that nothing already answers on `192.168.10.10`:

```bash
ping -c 4 192.168.10.10
```

On Windows use `ping -n 4 192.168.10.10`. You want "Destination host unreachable" or 100% packet loss. A reply means another device already has the address; find and move it (check the router's list of connected clients) before continuing. Some devices block ping, so also look in the router's client list for the address.

### 5.8.3 Cabling and record keeping

Connect pve01's first onboard network port (the book calls it `eno1`; the installer will show its real name) to the switch with a known-good cable. Wired Ethernet is essential: Proxmox VE's networking design is built around wired bridges, and Wi-Fi is not suitable for a virtualisation host.

Finally, fill in Table 5.4 and keep it next to pve01. You will type these values into the installer in Chapter 6.

| Setting | HT Lab value |
|---|---|
| Hostname (FQDN) | pve01.htlab.internal |
| IP address / prefix | 192.168.10.10/24 |
| Gateway | 192.168.10.1 |
| DNS server | 192.168.10.1 |
| Time zone / keyboard | Europe/London / United Kingdom |
| Admin email | alerts@example.com |

Table 5.4 — Installation values for pve01

The *fully qualified domain name* (FQDN) combines the short hostname, `pve01`, with HT Lab's internal domain, `htlab.internal`. The `.internal` top-level domain is reserved for private networks and will never clash with a public internet name.

## 5.9 Security and safety considerations

- **Only use the official ISO** from proxmox.com and always verify its checksum. A tampered installer would compromise every guest you ever run on the host.
- **Treat the USB stick as installation media, not storage.** Label it "Proxmox VE 9.3 installer" and keep it; you may need its rescue options later (Chapter 40).
- **Firmware password:** on a machine in a shared space, consider setting a firmware (setup) password so that nobody can change boot order and boot their own media.
- **Physical safety:** power off and unplug the machine before connecting or disconnecting disks. Use an anti-static strap or touch a grounded metal surface first.
- **Never plan to expose the server directly to the internet.** pve01's management address stays on your internal network; remote access arrives through WireGuard in Chapter 23.

## 5.10 Common mistakes

- **Copying the checksum for a different version or build.** Make sure the value and the file name belong together.
- **Using Rufus in ISO mode, or using UNetbootin.** The result usually fails to boot or stops part-way. Use DD mode or Etcher.
- **Formatting the stick when Windows asks.** Click Cancel; the "unreadable" stick is correct.
- **Forgetting to enable VT-x/AMD-V.** Proxmox installs fine but virtual machines will not start in Chapter 13.
- **Leaving the target address inside the DHCP pool.** Sooner or later the router hands `192.168.10.10` to a phone and pve01's web interface vanishes.
- **Leaving data disks connected and selecting the wrong one.** Unplug them or note their sizes carefully.

## 5.11 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Checksum does not match | Incomplete or corrupted download, or wrong published value | Re-download from the official site; compare with the value for the same file |
| USB stick not shown in boot menu | Fast Boot, CSM/UEFI mismatch, or stick written in ISO mode | Disable Fast Boot; use UEFI mode; rewrite with Etcher or Rufus DD mode |
| "Secure Boot violation" on boot | Firmware keys customised or out of date | Restore factory Secure Boot keys, update firmware, or temporarily disable Secure Boot |
| `grep -c '(vmx\|svm)'` returns 0 | Virtualisation disabled in firmware | Enable VT-x/AMD-V (SVM) and power-cycle fully |
| Ping to .10 gets replies | Address already in use | Find the device in the router's client list and move it |
| Windows says "format disk" after writing | Normal: Windows cannot read the installer's file system | Click Cancel; do not format |

Table 5.5 — Preparation troubleshooting

## 5.12 Practical exercise — make pve01 ready

1. Download the Proxmox VE 9.3 ISO and record its published SHA-256 value in `proxmox-checksum.txt`.
2. Verify the checksum using the method for your workstation's operating system. Take a screenshot of the matching result for your lab notes.
3. Write the ISO to a USB stick with Etcher or Rufus (DD mode). Label the stick.
4. Enter pve01's firmware setup. Enable UEFI-only boot, VT-x/AMD-V, VT-d/AMD-Vi and AHCI. Record the original values first in case you need to revert them.
5. Unplug the hard disks (or note their models and sizes) so only the NVMe drive is a candidate for installation.
6. Confirm `192.168.10.10` is outside the DHCP pool and does not respond to ping.
7. Complete Table 5.4 and keep it with the stick.

## 5.13 Verification checklist

- [ ] ISO downloaded from proxmox.com; file name recorded.
- [ ] SHA-256 checksum calculated and matches the published value.
- [ ] USB stick written with Etcher, Rufus (DD mode) or `dd`, and labelled.
- [ ] Firmware: UEFI mode, CSM off, VT-x/AMD-V on, VT-d/AMD-Vi on, SATA in AHCI.
- [ ] Secure Boot decision made (on, with factory keys, is fine for HT Lab).
- [ ] Boot order or one-time boot key confirmed for USB.
- [ ] Target disk (500 GB NVMe) identified; data disks protected.
- [ ] Any needed data copied off the old disks and verified.
- [ ] `192.168.10.10` outside the DHCP pool and not responding.
- [ ] pve01 cabled to the switch; Table 5.4 completed.

## 5.14 Chapter summary

You now have everything the installer needs. You downloaded the Proxmox VE 9.3 ISO from the official site and proved its integrity with a SHA-256 checksum using `sha256sum`, `Get-FileHash` or `shasum -a 256`. You wrote it byte-for-byte to a USB drive, understood why tools must run in DD mode, and treated `dd` with the respect it deserves. In firmware you switched to UEFI, enabled VT-x/AMD-V and the IOMMU, and learned that Proxmox VE has supported Secure Boot since 8.1. You protected the disks that must not be erased and reserved `192.168.10.10` outside the DHCP pool. In Chapter 6 you will put all of this to use and install pve01.

## 5.15 Review questions

1. Why should you download the Proxmox VE ISO only from proxmox.com, and what does verifying the SHA-256 checksum prove?
2. Give the command used to calculate a SHA-256 checksum on Linux, on Windows PowerShell and on macOS.
3. Rufus offers ISO mode and DD mode. Which must you choose for the Proxmox VE installer, and why?
4. What is the difference between Intel VT-x and Intel VT-d, and which one is essential for running virtual machines?
5. Can the Proxmox VE 9.3 installer boot with Secure Boot enabled? Name one installer feature that needs Secure Boot turned off.
6. The HT Lab router's DHCP pool is 192.168.10.150–192.168.10.199. Explain why pve01 is given 192.168.10.10 and what would happen if its address were inside the pool.
7. Name two precautions that reduce the risk of the installer erasing the wrong disk.
8. Why should a hardware RAID controller be set to HBA/IT mode if you plan to use ZFS?
