# Chapter 5 – Is Your Computer Ready for Linux?

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Identify your computer's manufacturer, model, processor, memory and storage type from inside Windows.
> - Find the make of your Wi-Fi, Bluetooth and graphics hardware, and explain why the chipset vendor matters more than the laptop brand.
> - Tell whether your computer uses UEFI firmware or legacy BIOS, whether Secure Boot is on, and whether your disk uses GPT or MBR.
> - Check whether BitLocker or Device Encryption is protecting your Windows drive.
> - Repeat the same checks from a Linux live session using graphical tools and a handful of safe terminal commands.
> - Complete the hardware compatibility checklist (companion resource CR-02) for your own machine.

## 5.1 Why check before you change anything

Most computers built in the last ten years run Linux Mint well. "Most" is not "all", and the exceptions are usually one component rather than the whole machine: a Wi-Fi card that needs an extra driver, a fingerprint reader with no Linux support, or a graphics chip that behaves better with a proprietary driver.

Ten minutes spent writing down what is inside your computer saves hours later: it tells you what to search for if something fails, which settings to leave alone, and whether an encryption key needs rescuing first.

Nothing in this chapter changes your computer. Every tool here only reads information.

> **✔ BEGINNER TIP** — Print the checklist in Section 5.8 (or download companion resource CR-02) before you start, and fill it in as you work through the chapter. You will refer back to it in Chapters 8, 10 and 11.

## 5.2 The make and model

The manufacturer and exact model number are the single most useful facts you can record. Other people have almost certainly installed Linux on the same model, and their notes are searchable.

**In Windows:**

1. Open **Settings ▸ System ▸ About**. *The device specifications show the processor, installed RAM and system type (for example, 64-bit operating system, x64-based processor).*
2. Press **Windows**+**R**, type `msinfo32` and press **Enter**. *The System Information window opens.*
3. With **System Summary** selected, note **System Manufacturer**, **System Model** and **System SKU** if shown.

[SCREENSHOT SS-05-01: Windows 11 System Information (msinfo32), System Summary pane. Annotate: (1) System Manufacturer, (2) System Model, (3) BIOS Mode, (4) Secure Boot State, (5) Installed Physical Memory.]
*Figure 5.1 – System Information gathers most of the facts you need on one screen.*

Leave System Information open; you will return to it for firmware and Secure Boot in Section 5.6.

> **ℹ IMPORTANT** — The model name on the sticker ("Inspiron 15") is often a family, not a model. The exact number ("Inspiron 15 3520") matters, because two laptops in the same family can contain different Wi-Fi cards.

## 5.3 Processor, memory and storage

### Processor

Record the processor name exactly, for example "Intel Core i5-8250U" or "AMD Ryzen 5 3500U". Linux Mint 27 needs a 64-bit processor (R-B04). Almost every Intel and AMD processor sold since the late 2000s is 64-bit; the **System type** line in **Settings ▸ System ▸ About** confirms it.

If the system type says "ARM-based processor", stop here. Linux Mint does not provide an ARM version, so it will not install on Windows-on-ARM laptops. Chapter 4 covers alternatives.

### Memory (RAM)

Mint 27's official minimum is 2 GB of RAM (R-B04). As author guidance rather than an official figure, 4 GB or more gives a comfortable experience with a modern web browser, and 8 GB lets you keep many tabs and applications open.

### Storage type

The type of drive affects how fast Linux will feel far more than the processor does.

1. Press **Ctrl**+**Shift**+**Esc** to open Task Manager.
2. Select the **Performance** tab. *Each disk is listed with its type: SSD or HDD.*
3. Click each disk to see its capacity and model name.

[SCREENSHOT SS-05-02: Task Manager Performance tab on Windows 11 with Disk 0 selected. Annotate: (1) disk type label (SSD/HDD), (2) capacity, (3) Memory entry showing total RAM, (4) Wi-Fi entry with adapter name.]
*Figure 5.2 – Task Manager's Performance tab shows disk type, memory and network adapters.*

*Table 5.1 – Storage types you may find*

| Type | What it is | How it affects Linux |
|---|---|---|
| HDD | Hard disk drive with spinning platters | Works, but start-up and app launches are slow |
| SATA SSD | Solid-state drive on the same connector as an HDD | Large improvement over HDD |
| NVMe SSD | Solid-state drive on a PCIe (M.2) slot | Fastest; fully supported by the Linux kernel |
| eMMC | Soldered flash storage in budget laptops | Works on most models, slower than SSD; often small (32–64 GB) |

Mint 27 needs 20 GB of disk space (R-B04); author guidance is 50 GB or more if you want room for your files and applications.

> **[TESTING PLACEHOLDER HT-05-a]** Boot-time and application-launch comparison, same laptop, HDD versus SATA SSD, Linux Mint 27 Cinnamon. *Author: run the standard boot-timing procedure and insert measured results, or delete this box. Do not publish this box.*

## 5.4 Graphics, Wi-Fi and Bluetooth: why the chipset matters

A laptop brand does not make its own Wi-Fi card. A Lenovo, HP or Dell machine contains a wireless chip made by a component vendor such as Intel, Realtek, MediaTek, Qualcomm (Atheros) or Broadcom. Linux drivers are written for the chip, not for the laptop, so the vendor of each chip is what you need to know.

As a broad rule:

- **Intel** Wi-Fi, Bluetooth and integrated graphics are usually supported out of the box, because Intel contributes its drivers to the Linux kernel.
- **AMD** graphics are well supported by open-source drivers included with Mint.
- **NVIDIA** graphics work with the built-in open-source driver, but most users get better performance from the proprietary driver offered by Mint's Driver Manager (R-B11).
- **Some Broadcom and some Realtek** wireless chips need an extra driver package that is not in the kernel. Mint's Driver Manager can often install it, but you may need a temporary wired connection or a phone tethered by USB to download it.

These are tendencies, not guarantees. A specific model number decides it.

### Finding the chip vendor in Windows

1. Right-click the **Start** button and choose **Device Manager**.
2. Expand **Display adapters**, **Network adapters** and **Bluetooth**. *Each entry shows a product name, such as "Intel(R) Wi-Fi 6 AX201".*
3. For a precise identifier, right-click an adapter, choose **Properties ▸ Details**, and select **Hardware Ids** from the **Property** list.
4. Note the first line, which looks like `PCI\VEN_8086&DEV_A0F0…`. The four characters after `VEN_` identify the vendor; those after `DEV_` identify the chip.

[SCREENSHOT SS-05-03: Device Manager with Network adapters expanded and the Properties ▸ Details tab open showing Hardware Ids. Annotate: (1) Network adapters branch, (2) Property drop-down set to Hardware Ids, (3) VEN_ and DEV_ values.]
*Figure 5.3 – The vendor and device codes identify the exact wireless chip.*

*Table 5.2 – Common PCI vendor codes*

| Code | Vendor | Typical Linux experience |
|---|---|---|
| 8086 | Intel | Usually works without extra steps |
| 1002 | AMD (graphics) | Usually works without extra steps |
| 10DE | NVIDIA | Works; proprietary driver recommended |
| 10EC | Realtek | Varies by chip; some need an extra driver |
| 14E4 | Broadcom | Often needs an extra driver |

USB-connected adapters show `USB\VID_xxxx&PID_xxxx` instead; the same idea applies.

> **✔ BEGINNER TIP** — Search the web for the vendor and device code together with the word "Linux", for example "8086 A0F0 Linux". The results are more reliable than a search for the laptop name.

## 5.5 Other hardware worth noting

Record anything you rely on daily, because these items have the most uneven Linux support:

- **Fingerprint readers** – many work through the `fprintd` service, but plenty of models have no driver.
- **Webcams with Windows Hello face recognition** – the camera usually works as an ordinary webcam; the face-login feature does not.
- **Printers and scanners** – covered in Chapter 23, *Connecting Printers, Scanners and Other Devices*.
- **Touchscreens and pens** – generally work; pressure sensitivity varies.
- **Manufacturer utilities** – battery-charge limits, keyboard backlight controls and fan profiles are often Windows-only software.

Be honest with yourself here. If a device you cannot do without has no Linux support, Windows may remain the better choice for that computer.

## 5.6 Firmware, Secure Boot, partition layout and encryption

These four settings decide how you create your USB drive (Chapter 8) and whether you can safely install alongside Windows (Chapter 11, *Keeping Windows and Linux Together*).

### UEFI firmware or legacy BIOS

*Firmware* is the small program built into the motherboard that starts the computer before any operating system loads. Older computers use **legacy BIOS**; computers from roughly 2012 onwards use **UEFI firmware**, which boots from a small FAT32 partition called the **EFI System Partition (ESP)** (R-F02). Windows 11 requires UEFI.

In System Information, find **BIOS Mode**. It reads **UEFI** or **Legacy**.

### Secure Boot

**Secure Boot** is a UEFI feature that only starts boot software carrying a trusted digital signature. Linux Mint boots with Secure Boot switched on, using a Microsoft-signed component called *shim* (R-F03). You do not need to turn it off.

In System Information, find **Secure Boot State**: **On**, **Off** or **Unsupported**.

> **🔒 SECURITY WARNING** — Do not disable Secure Boot "just in case". It protects against malware that loads before the operating system. Disable it only if a specific, documented problem requires it, record that you did so on your checklist, and re-enable it in the firmware settings once the problem is solved. Chapter 8 explains the rare situations where it matters.

### GPT or MBR partition layout

A *partition table* is the map at the start of a disk that records where each partition begins and ends. **GPT** (GUID Partition Table) goes with UEFI; **MBR** (Master Boot Record) is the older scheme used with legacy BIOS. MBR is limited to 2 TiB and four primary partitions (R-F01).

1. Right-click **Start** and choose **Disk Management**.
2. Right-click the disk label on the left (for example, **Disk 0**) and choose **Properties**.
3. Select the **Volumes** tab and read **Partition style**. *It shows GUID Partition Table (GPT) or Master Boot Record (MBR).*

[SCREENSHOT SS-05-04: Disk Management showing Disk 0 partitions, with Disk Properties ▸ Volumes tab open. Annotate: (1) EFI System Partition, (2) Windows C: partition, (3) Recovery partition, (4) Partition style field.]
*Figure 5.4 – Disk Management shows the partition layout and partition style.*

[DIAGRAM DG-05-01: Typical Windows 11 GPT disk layout – EFI System Partition (100–300 MB, FAT32) → Microsoft Reserved (16 MB) → Windows C: (NTFS, most of disk) → Recovery (500 MB–1 GB). Contrast with a legacy MBR layout: System Reserved → C:.]
*Figure 5.5 – What a typical Windows disk looks like inside, in GPT and MBR form.*

### BitLocker and Device Encryption

Many modern Windows computers encrypt the system drive automatically when you sign in with a Microsoft account (R-A10). Encryption is good for security, but it matters for Linux in two ways: you cannot resize an encrypted Windows partition safely without preparation, and changing firmware settings can trigger a demand for the 48-digit recovery key.

**Graphical check:** open **Settings ▸ Privacy & security ▸ Device encryption** (Windows 11) or **Settings ▸ Update & Security ▸ Device encryption** (Windows 10). If the page is missing, your edition may use full BitLocker instead; search the Start menu for **Manage BitLocker**.

**Terminal check:**

1. Right-click **Start** and choose **Terminal (Admin)** or **Windows PowerShell (Admin)**. Accept the User Account Control prompt.
2. Type the following and press **Enter**:

```powershell
manage-bde -status
```

3. Look at **Conversion Status** and **Protection Status** for volume C:.

*Example output (yours will differ):*

```text
Volume C: [Windows]
    Size:                 475.60 GB
    BitLocker Version:    2.0
    Conversion Status:    Used Space Only Encrypted
    Percentage Encrypted: 100.0%
    Protection Status:    Protection On
```

[SCREENSHOT SS-05-05: Windows 11 Settings ▸ Privacy & security ▸ Device encryption page with the toggle On. Annotate: (1) Device encryption toggle, (2) BitLocker drive encryption link.]
*Figure 5.6 – Device Encryption is BitLocker under a simpler name.*

> **ℹ IMPORTANT** — If encryption is on, do not switch it off now. Chapter 6 shows you how to save the recovery key first, and Chapter 11 explains when, if ever, you need to suspend it.

## 5.7 Running the same checks from a Linux live session

A *live session* is Linux running entirely from the USB drive without touching your disk. You will create the USB drive in Chapter 8 and explore the live session properly in Chapter 9, *Trying Linux Without Installing It*. Come back to this section then; the live session is the real test, because it shows what Linux itself detects.

### Graphical tools

- **System Info** (**Menu ▸ Preferences ▸ System Info**) shows the model, processor, memory and graphics in one window. [VERIFY: Mint 27 stable – menu location]
- **System Reports** (**Menu ▸ Administration ▸ System Reports**) includes a system information page you can copy when asking for help.

[SCREENSHOT SS-05-06: Linux Mint 27 live session, System Info window. Annotate: (1) computer model, (2) processor, (3) memory, (4) graphics card, (5) Copy to clipboard button if present.]
*Figure 5.7 – System Info in the live session. [VERIFY: Mint 27 stable – window layout]*

### Terminal commands

Open a terminal with **Ctrl**+**Alt**+**T**. These commands only read information.

A full summary, with serial numbers and network addresses hidden (`-z`), comes from `inxi`, which Mint normally includes:

```bash
inxi -Fxz
```

List disks and partitions, with transport type (`nvme`, `sata`, `usb`) and whether each disk spins (`ROTA` 1 = HDD, 0 = SSD):

```bash
lsblk -o NAME,SIZE,TYPE,ROTA,TRAN,FSTYPE,PTTYPE,MODEL
```

*Example output (yours will differ):*

```text
NAME        SIZE TYPE ROTA TRAN FSTYPE   PTTYPE MODEL
nvme0n1   476.9G disk    0 nvme          gpt    Example NVMe SSD 512GB
├─nvme0n1p1 260M part    0      vfat     gpt
├─nvme0n1p2  16M part    0               gpt
├─nvme0n1p3 476G part    0      BitLocker gpt
└─nvme0n1p4 650M part    0      ntfs     gpt
```

An `FSTYPE` of `BitLocker` on the Windows partition confirms encryption; `PTTYPE` shows `gpt` or `dos` (MBR).

List internal (PCI) devices with vendor and device codes, plus the driver Linux is using (`-k`):

```bash
lspci -nnk
```

Look for the **Network controller**, **Ethernet controller** and **VGA compatible controller** lines. A line reading `Kernel driver in use:` means Linux has a working driver. Its absence under your Wi-Fi card is the clue that an extra driver is needed.

List USB devices, which include many Bluetooth adapters, webcams and fingerprint readers:

```bash
lsusb
```

Check Secure Boot:

```bash
mokutil --sb-state
```

*Example output (yours will differ):*

```text
SecureBoot enabled
```

Check whether the live session started in UEFI or legacy BIOS mode:

```bash
[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS
```

> **⚙ TECHNICAL NOTE** — The last command tests for a folder that Linux only creates when the firmware started it in UEFI mode. If Windows reports UEFI but the live session reports BIOS, you booted the USB drive in legacy (CSM) mode. Restart and choose the UEFI entry for the USB drive from the boot menu (see Chapter 8), because installing in the wrong mode causes dual-boot problems.

**Check that it worked:** you should now have recorded a value for every row of Table 5.3, from Windows, and later confirmed the key rows from the live session.

> **[TESTING PLACEHOLDER HT-05-b]** Capture verified output of `inxi -Fxz`, `lsblk`, `lspci -nnk`, `mokutil --sb-state` and the UEFI test on a reference laptop running the Mint 27 stable live session. *Author: replace the example outputs above with verified captures and record the test machine. Do not publish this box.*

## 5.8 The hardware compatibility checklist (CR-02)

Fill in this table for each computer you plan to move to Linux. It is also available as printable companion resource **CR-02**.

*Table 5.3 – Hardware compatibility checklist (companion resource CR-02)*

| Item | Where to find it (Windows) | Where to find it (Linux live) | Your value | OK? |
|---|---|---|---|---|
| Manufacturer and exact model | msinfo32 ▸ System Model | System Info / `inxi -Fxz` | | |
| Processor (64-bit, not ARM) | Settings ▸ System ▸ About | `inxi -Fxz` | | |
| RAM (2 GB min; 4 GB+ advised) | Task Manager ▸ Performance | System Info | | |
| Storage type and size | Task Manager ▸ Performance | `lsblk` (ROTA, TRAN) | | |
| Graphics chip and vendor | Device Manager ▸ Display adapters | `lspci -nnk` | | |
| Wi-Fi chip and vendor code | Device Manager ▸ Network adapters | `lspci -nnk` / `lsusb` | | |
| Bluetooth adapter | Device Manager ▸ Bluetooth | `lsusb` | | |
| Firmware: UEFI or legacy BIOS | msinfo32 ▸ BIOS Mode | `/sys/firmware/efi` test | | |
| Secure Boot state | msinfo32 ▸ Secure Boot State | `mokutil --sb-state` | | |
| Partition style: GPT or MBR | Disk Management ▸ Properties | `lsblk` (PTTYPE) | | |
| BitLocker / Device Encryption | `manage-bde -status` | `lsblk` (FSTYPE) | | |
| Recovery key saved? (Chapter 6) | account.microsoft.com | — | | |
| Must-have devices (printer, reader) | Device Manager | Test in live session | | |

## 5.9 Common mistakes

- **Recording the model family instead of the exact model.** Two laptops called "Pavilion 15" can have entirely different internals.
- **Searching for the laptop brand rather than the chip.** Linux support follows the Wi-Fi or graphics vendor, not the badge on the lid.
- **Disabling Secure Boot pre-emptively.** Mint does not need it switched off, and turning it off on an encrypted Windows machine can trigger a BitLocker recovery prompt.
- **Missing that the drive is encrypted.** If you skip the BitLocker check and later change firmware settings, you may be locked out of Windows without the recovery key.

## 5.10 Troubleshooting

*Table 5.4 – Quick fixes for hardware checks*

| Problem | Likely cause | What to do |
|---|---|---|
| msinfo32 shows no Secure Boot State | Legacy BIOS mode, or very old firmware | Record "Unsupported"; legacy installs are covered in Chapter 8 |
| Device encryption page missing | Edition uses BitLocker, or device lacks support | Run `manage-bde -status` as administrator |
| `inxi: command not found` | Tool not included in this live image | Use `lspci -nnk`, `lsblk` and `lsusb` instead |
| No Wi-Fi in live session | Chip needs an extra driver | Note the `lspci -nn` codes; see Chapter 29, *Solving Common Linux Problems* |
| Live session reports BIOS on a UEFI PC | USB booted in legacy (CSM) mode | Choose the UEFI entry in the boot menu |

## 5.11 Chapter summary

- Record the exact manufacturer and model first; it is the key to finding other people's experience with the same hardware.
- Linux Mint 27 needs a 64-bit Intel or AMD processor, 2 GB of RAM and 20 GB of disk space; more RAM and an SSD make the biggest practical difference.
- Wi-Fi, Bluetooth and graphics support depends on the chip vendor. Intel and AMD usually work at once; some Broadcom and Realtek wireless chips need an extra driver.
- Note whether you have UEFI or legacy BIOS, whether Secure Boot is on, and whether the disk is GPT or MBR. You will need these in Chapter 8.
- Check for BitLocker or Device Encryption now, and save the recovery key before going further (Chapter 6).
- Confirm everything from a live session, which shows what Linux itself detects.

## 5.12 Practical exercises

1. Complete every row of Table 5.3 (CR-02) using only the Windows tools in this chapter.
2. Find the `VEN_` and `DEV_` codes for your Wi-Fi adapter and search the web for them together with "Linux". Write one sentence summarising what you find.
3. Run `manage-bde -status` in an administrator terminal and record the Protection Status of drive C:.
4. After completing Chapter 8, boot the live session and repeat the checks with `inxi -Fxz`, `lsblk`, `lspci -nnk`, `mokutil --sb-state` and the UEFI test. Note any differences from your Windows results.

## 5.13 Key terminology

- **Chipset vendor** – the company that makes a component's main chip (for example Intel or Realtek), which determines driver support.
- **UEFI firmware** – modern motherboard start-up software that boots from an EFI System Partition.
- **Legacy BIOS** – older start-up firmware that boots from code at the start of an MBR disk; sometimes offered by UEFI firmware as "CSM" (Compatibility Support Module).
- **EFI System Partition (ESP)** – a small FAT32 partition holding the boot files for each installed operating system.
- **Secure Boot** – a UEFI feature that only starts boot software with a trusted signature.
- **GPT / MBR** – the modern and older partition-table formats.
- **BitLocker / Device Encryption** – Microsoft's full-disk encryption for Windows drives.
- **Live session** – Linux running from a USB drive without installing or changing the internal disk.
