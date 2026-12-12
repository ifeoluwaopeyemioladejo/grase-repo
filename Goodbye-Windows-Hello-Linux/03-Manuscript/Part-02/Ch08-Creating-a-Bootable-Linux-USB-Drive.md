# Chapter 8 – Creating a Bootable Linux USB Drive

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Choose a suitable USB drive and understand why writing an ISO image erases it.
> - Explain the difference between UEFI and legacy BIOS booting, and GPT and MBR partition schemes.
> - Create a bootable Linux Mint USB drive with Rufus or balenaEtcher on Windows, or USB Image Writer on Linux.
> - Describe what Ventoy offers and the extra Secure Boot step it needs.
> - Start a computer from the USB drive using the boot menu or Windows Advanced startup.
> - Diagnose the most common reasons a USB drive will not boot.

## 8.1 What a bootable USB drive is

A *bootable USB drive* (or USB installer) is a USB flash drive prepared so that the computer's firmware can start an operating system from it. Writing your verified ISO image from Chapter 7 to the drive is not the same as copying a file onto it: the tool rebuilds the drive's partitions and boot code so the firmware recognises it.

The result lets you run Linux Mint as a live session (Chapter 9, *Trying Linux Without Installing It*) and install it (Chapter 10, *Installing Linux Mint*).

## 8.2 Choosing a USB drive

- **Capacity:** 8 GB or larger. [VERIFY: Mint 27 stable ISO size and minimum recommended USB capacity] Larger drives work; the spare space is not usable for files with most tools.
- **Speed:** USB 3 drives (often with a blue connector, or marked "SS") in a USB 3 port make the live session and installation noticeably quicker than USB 2. USB 2 drives still work, more slowly.
- **Quality:** cheap, unbranded or very old drives are a common cause of failed writes and strange installer errors. Use a reputable brand.

> **[TESTING PLACEHOLDER HT-08-a]** Live-session start-up time and installation time from a USB 2 drive versus a USB 3 drive, same laptop, Mint 27 Cinnamon. *Author: run and record, or delete this box. Do not publish this box.*

> **⚠ DATA LOSS WARNING** — Every method in this chapter **erases the entire USB drive**. All files on it will be lost and cannot be recovered. Copy anything you need off the drive first. Never use your backup drive from Chapter 6. Before writing, unplug every other external drive so you cannot pick the wrong one by mistake.

## 8.3 UEFI or legacy BIOS, GPT or MBR

You recorded your firmware type and partition style on the checklist in Chapter 5. Here is why they matter.

**UEFI firmware** looks for a FAT32 partition containing boot files in a standard location. **Legacy BIOS** reads boot code from the very first sector of the disk, the Master Boot Record (R-F02). Most modern UEFI computers can also imitate a legacy BIOS through a *Compatibility Support Module* (CSM), but many newer machines have removed it.

The **partition scheme** you choose when creating the USB drive should match how your computer will start it:

- **GPT** for computers that boot in UEFI mode (nearly everything that shipped with Windows 10 or 11).
- **MBR** for older computers that boot in legacy BIOS mode.

[DIAGRAM DG-08-01: Side-by-side boot sequences. UEFI: power on → UEFI firmware → reads GPT → finds EFI System Partition (FAT32) → runs boot loader file (shim/GRUB) → Linux. Legacy BIOS: power on → BIOS → reads boot code in MBR (first sector) → boot loader → Linux.]
*Figure 8.1 – How UEFI firmware and legacy BIOS find something to start.*

[DIAGRAM DG-08-02: Partition table comparison. GPT: protective MBR → GPT header → up to 128 partition entries → partitions → backup GPT at end of disk. MBR: single sector with boot code + four primary partition slots, 2 TiB limit.]
*Figure 8.2 – GPT keeps a backup copy of the partition table and supports large disks; MBR is a single sector with four slots (R-F01).*

> **ℹ IMPORTANT** — Install Linux in the same mode Windows uses. If Windows boots in UEFI mode, start the USB drive in UEFI mode too. Mixing modes is the most common cause of dual-boot problems in Chapter 11.

## 8.4 Method 1: Rufus (Windows)

Rufus is a free, open-source Windows tool from **rufus.ie** that offers ISO and DD write modes and a choice of partition scheme (R-D01). It is the most flexible option.

*Prerequisites:* your verified ISO image; the USB drive plugged in; all other external drives unplugged.

1. Download Rufus from **rufus.ie** (the portable version needs no installation) and run it. Accept the User Account Control prompt.
2. Under **Device**, select your USB drive. *Check the name and capacity carefully.*
3. Under **Boot selection**, click **SELECT** and choose your ISO image.
4. Under **Partition scheme**, choose **GPT** for a UEFI computer or **MBR** for a legacy BIOS computer.
5. Leave **Target system** as Rufus sets it: **UEFI (non CSM)** with GPT, or **BIOS (or UEFI-CSM)** with MBR.
6. Leave **Volume label**, **File system** and **Cluster size** at their defaults.

[SCREENSHOT SS-08-01: Rufus main window with a Linux Mint ISO selected. Annotate: (1) Device, (2) Boot selection and SELECT button, (3) Partition scheme set to GPT, (4) Target system, (5) START button.]
*Figure 8.3 – Rufus set up for a UEFI computer.*

7. Click **START**.
8. If Rufus says newer boot files are needed and offers to download them, click **Yes**.
9. When Rufus reports an *ISOHybrid* image, it asks how to write it:
   - **Write in ISO Image mode (Recommended)** – copies the files onto a drive Rufus prepares. Choose this first.
   - **Write in DD Image mode** – makes an exact byte-for-byte copy of the ISO image.

   If the drive later fails to boot, rewrite it in DD mode. [VERIFY: Linux Mint 27 stable – whether the official guide recommends ISO or DD mode in Rufus]

[SCREENSHOT SS-08-02: Rufus "ISOHybrid image detected" dialog. Annotate: (1) ISO Image mode option, (2) DD Image mode option, (3) OK button.]
*Figure 8.4 – Rufus asks how to write a hybrid ISO image.*

> **⚠ DATA LOSS WARNING** — The next confirmation is your last chance. Rufus warns that all data on the selected device will be destroyed. Read the device name in the warning before clicking **OK**.

10. Click **OK** to the warning. *Writing takes a few minutes; the status bar shows **READY** when finished.*
11. Click **CLOSE** and eject the drive safely.

**Check that it worked:** reconnect the drive. File Explorer should show a drive labelled with the Linux Mint name containing folders such as `boot` and `casper`. (A drive written in DD mode may show as unreadable in Windows; that is normal.) Then boot from it as in Section 8.8.

## 8.5 Method 2: balenaEtcher (Windows, macOS, Linux)

balenaEtcher, from **etcher.balena.io**, is simpler than Rufus and checks the drive after writing (R-D02). It always writes an exact image copy, so it has no mode or partition-scheme choices.

1. Install and open balenaEtcher.
2. Click **Flash from file** and choose your ISO image.
3. Click **Select target** and tick your USB drive.

> **⚠ DATA LOSS WARNING** — Etcher erases the selected target. Confirm the drive name and size before the next step.

4. Click **Flash!** and accept the administrator prompt. *Etcher writes, then validates the drive.*
5. Wait for **Flash Completed!**, then close Etcher.

[SCREENSHOT SS-08-03: balenaEtcher three-step window. Annotate: (1) Flash from file, (2) Select target, (3) Flash! button.]
*Figure 8.5 – balenaEtcher's three steps.*

**Check that it worked:** Etcher reports successful validation. Windows may then offer to format the drive because it cannot read it. Click **Cancel**; formatting would erase the installer.

## 8.6 Method 3: Ventoy (multiple ISO images on one drive)

Ventoy, from **ventoy.net**, installs a small boot menu on the USB drive. You then copy ISO images onto it like ordinary files, and choose one at start-up (R-D03). It is popular with technicians who carry several distributions.

> **⛭ ADVANCED PROCEDURE** — Ventoy adds complexity a first-time user does not need. *Prerequisite:* comfortable with Sections 8.3 and 8.8. *Risk:* installing Ventoy erases the drive; with Secure Boot on, the first boot requires you to enrol a key in a blue text-mode screen, and a wrong choice there simply means trying again. Ventoy's development practices have attracted public discussion about binary components in its source repository. [VERIFY: current state of the Ventoy binary-blob discussion] If in doubt, use Rufus or Etcher.

1. Download the Windows package from **ventoy.net**, extract it, and run `Ventoy2Disk.exe`.
2. In **Option**, make sure **Secure Boot Support** is ticked, and set **Partition Style** to **GPT** for UEFI computers.

> **⚠ DATA LOSS WARNING** — The next step erases the USB drive completely. Ventoy shows two confirmation warnings; read the device name in both.

3. Select your USB drive under **Device** and click **Install**.
4. When finished, copy your verified ISO image onto the large Ventoy partition in File Explorer.

**First boot with Secure Boot on:** the firmware shows a *Verification failed* or *Security Violation* message, followed by a blue **MOK management** screen. MOK stands for Machine Owner Key, a list of extra signing keys you allow through Secure Boot (R-F03).

5. Choose **Enroll key from disk**, select the Ventoy partition (**VTOYEFI**), then the file `ENROLL_THIS_KEY_IN_MOKMANAGER.cer`.
6. Choose **Continue**, then **Yes**, then **Reboot**.

[SCREENSHOT SS-08-04: Blue MOK management screen showing "Enroll key from disk". Annotate: (1) Enroll key from disk option, (2) navigation hint (arrow keys and Enter). Capture by photographing the screen.]
*Figure 8.6 – Enrolling Ventoy's key lets it start with Secure Boot left on.*

> **🔒 SECURITY WARNING** — Enrolling a MOK tells your computer to trust anything signed by that key in future, which slightly widens what Secure Boot accepts. Only enrol keys from software you obtained from its official site. To remove the key later, run `sudo mokutil --delete` with the same certificate file from Linux and confirm at the next reboot, or use your firmware's key-management options.

## 8.7 Method 4: USB Image Writer (from an existing Linux machine)

If you already have Linux Mint on another computer, its own **USB Image Writer** works well (R-B09).

1. Open **Menu ▸ Accessories ▸ USB Image Writer**.
2. Next to **Write image**, choose your ISO image.
3. Next to **to**, select your USB drive.

> **⚠ DATA LOSS WARNING** — USB Image Writer erases the selected drive. Check the device name before you click **Write**.

4. Click **Write** and enter your password. *A message confirms when the image has been written.*

[SCREENSHOT SS-08-05: Linux Mint USB Image Writer window. Annotate: (1) image selector, (2) target USB drive, (3) Write button. VERIFY: Mint 27 stable layout]
*Figure 8.7 – Linux Mint's USB Image Writer.*

## 8.8 Starting the computer from the USB drive

Plug the USB drive into the computer you want to test (a USB port directly on the computer, not a hub), then use one of two routes.

### Route A: the one-time boot menu

Switch the computer off. Switch it on and immediately tap the boot menu key repeatedly until a menu of devices appears. Choose the USB drive, picking the entry that begins **UEFI** if there are two.

*Table 8.1 – Common boot menu keys*

| Manufacturer | Usual boot menu key | Firmware setup key |
|---|---|---|
| Dell | F12 | F2 |
| Lenovo | F12 (some models: Novo button) | F1 or F2 |
| HP | F9 (or Esc, then F9) | F10 |
| Acer | F12 (may need enabling in setup) | F2 |
| ASUS | Esc or F8 | F2 or Del |

[VERIFY: boot menu and setup keys for each manufacturer; keys vary between models] Check your computer's manual or the manufacturer's support site for your exact model.

[SCREENSHOT SS-08-06: Example one-time boot menu listing Windows Boot Manager and "UEFI: USB drive" entries. Annotate: (1) Windows Boot Manager, (2) UEFI USB entry to choose, (3) legacy/non-UEFI USB entry to avoid on a UEFI system. Capture by photographing the screen.]
*Figure 8.8 – Choose the UEFI entry for your USB drive.*

> **✔ BEGINNER TIP** — Many Windows 10 and 11 computers start too quickly to catch the key, because of Fast Startup (R-A11). Hold **Shift** while you click **Restart** in Windows, or use Route B.

### Route B: Windows Advanced startup

1. Open **Settings ▸ System ▸ Recovery** (Windows 11) or **Settings ▸ Update & Security ▸ Recovery** (Windows 10).
2. Next to **Advanced startup**, click **Restart now**.
3. On the blue **Choose an option** screen, select **Use a device**.
4. Choose your USB drive. *The computer restarts from it.*

[SCREENSHOT SS-08-07: Windows "Choose an option" recovery screen with "Use a device" highlighted. Annotate: (1) Use a device tile.]
*Figure 8.9 – Advanced startup's "Use a device" option.*

If **Use a device** is missing, your computer either boots in legacy BIOS mode or its firmware does not offer this route; use Route A.

**Check that it worked:** a Linux Mint start menu (the GRUB boot loader) appears with an option to start Linux Mint. Chapter 9 continues from here.

[SCREENSHOT SS-08-08: Linux Mint 27 live USB GRUB menu. Annotate: (1) Start Linux Mint entry, (2) compatibility mode entry if present. VERIFY: Mint 27 stable menu entries]
*Figure 8.10 – The Linux Mint boot menu means the USB drive works.*

## 8.9 Common mistakes

- **Writing to the wrong drive.** Unplug every other external drive first.
- **Letting Windows format the drive.** After an image write, Windows may say the drive needs formatting. Click **Cancel**.
- **Copying the ISO image onto the drive as a file** (except with Ventoy). The firmware cannot boot from it.
- **Choosing the legacy USB entry on a UEFI computer.** Pick the entry beginning **UEFI**.
- **Disabling Secure Boot at the first error.** Most Secure Boot errors come from a bad write or Ventoy's key step, not from Mint.

## 8.10 Troubleshooting

*Table 8.2 – USB boot problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| USB drive not listed in boot menu | Partition scheme does not match firmware mode; CSM disabled; poor port | Rewrite with GPT for UEFI; try another port; check boot settings in firmware setup |
| "Secure Boot violation" | Ventoy key not enrolled; outdated firmware; bad write | Enrol Ventoy's MOK (Section 8.6); rewrite with Rufus or Etcher; update firmware |
| "No bootable device" | Wrong mode or failed write | Rewrite in DD mode; check UEFI vs MBR choice |
| Stuck at GRUB prompt or black screen | Corrupt write, or graphics driver issue | Rewrite and verify; try the compatibility option (Chapter 9) |
| Errors during live session or install | Corrupt ISO image or faulty USB drive | Re-check the SHA-256 checksum (Chapter 7); rewrite with Etcher's validation; use another drive |

> **🔒 SECURITY WARNING** — If you disable Secure Boot to work around a documented problem, write it on your Chapter 5 checklist and switch it back on in the firmware setup screen once Linux is installed. Linux Mint runs with Secure Boot enabled (R-F03). On BitLocker-encrypted computers, changing Secure Boot can trigger the recovery-key prompt, so have the key from Chapter 6 ready first.

Chapter 29, *Solving Common Linux Problems*, covers boot failures in more depth.

## 8.11 Chapter summary

- Use a reputable USB 3 drive of 8 GB or more, and expect every tool to erase it.
- Match the USB partition scheme to the firmware mode: GPT for UEFI, MBR for legacy BIOS.
- Rufus is the most flexible Windows tool; balenaEtcher is the simplest and validates its writes; USB Image Writer is built into Mint.
- Ventoy carries several ISO images but needs a one-off MOK enrolment with Secure Boot.
- Start from the USB drive with the boot menu key or Windows Advanced startup ▸ Use a device, choosing the UEFI entry.
- Most boot failures are fixed by rewriting the drive, choosing the right mode, or using another USB drive or port.

## 8.12 Practical exercises

1. Look up the boot menu key for your exact computer model and record it on your checklist.
2. Create a Linux Mint USB drive with Rufus, using the partition scheme that matches your Chapter 5 results.
3. Boot the drive using Advanced startup ▸ Use a device, and confirm the Linux Mint boot menu appears.
4. (Advanced) Install Ventoy on a spare drive, copy two verified ISO images, and complete the MOK enrolment.

## 8.13 Key terminology

- **Bootable USB drive** – a USB drive prepared so the firmware can start an operating system from it.
- **ISO mode / DD mode** – Rufus's two ways of writing a hybrid ISO image: rebuilt file copy, or exact byte copy.
- **CSM (Compatibility Support Module)** – a UEFI feature that imitates legacy BIOS.
- **Boot menu** – a one-time list of start-up devices shown by the firmware.
- **GRUB** – the boot loader used by Linux Mint.
- **MOK (Machine Owner Key)** – an extra signing key you allow through Secure Boot.
- **Advanced startup** – Windows' recovery menu, which can restart the computer from a chosen device.
