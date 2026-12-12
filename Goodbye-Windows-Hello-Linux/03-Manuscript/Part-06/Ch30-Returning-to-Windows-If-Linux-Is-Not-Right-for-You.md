# Chapter 30 – Returning to Windows If Linux Is Not Right for You

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Back up your Linux files to a drive that Windows can read.
> - Obtain official Windows installation media and create a bootable USB drive from Linux.
> - Choose between restoring a disk image and a clean installation.
> - Activate Windows and reinstall its drivers.
> - Remove Linux from a dual-boot computer and repair the Windows bootloader.

## 30.1 A reasonable decision

Going back to Windows is not failure. You may rely on software that has no Linux version, a game with anti-cheat that blocks Linux, a work system that demands Windows, or you may prefer it. Throughout this book the aim has been an informed choice, and you are now better informed than most.

Before you start, consider the middle ground. Dual-booting (see Chapter 11, *Keeping Windows and Linux Together*) lets you keep both. Running Windows in a virtual machine (see Chapter 22, *Running Windows Applications on Linux*) may cover one stubborn program. If you have decided on Windows only, this chapter takes you there safely.

> **ℹ IMPORTANT** — Check which Windows your computer can run. Windows 11 needs a supported 64-bit processor, 4 GB RAM, 64 GB storage, UEFI with Secure Boot capability and TPM 2.0; Microsoft's PC Health Check app reports eligibility (see Chapter 5, *Is Your Computer Ready for Linux?*). Windows 10 support ended on 14 October 2025. Microsoft has extended consumer Extended Security Updates to 12 October 2027 [VERIFY: Microsoft primary source], after which an unsupported Windows 10 machine receives no security fixes.

## 30.2 Backing up your Linux files

Windows cannot read ext4, the filesystem Mint uses, so copy your files to a drive formatted as exFAT (best for large files) or NTFS. Both are read and written by Linux and Windows. FAT32 also works but cannot hold files over 4 GiB.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the drive. Check the drive name and size twice before you click **Format**.

1. Connect an external drive and open **Menu ▸ Accessories ▸ Disks**.
2. Select the external drive in the left-hand list. *Check its size matches the drive you expect.*
3. Click the gear icon under the volume, choose **Format Partition**, select exFAT (it may be listed under **Other**), name the drive and confirm.
4. Copy your home folders (Documents, Pictures, Music, Videos, Desktop, Downloads) to it in the file manager.

[SCREENSHOT SS-30-01: Disks app, Format Partition dialog with exFAT selected. Annotate: (1) drive selected in left list, (2) filesystem type, (3) volume name.]
*Figure 30.1 – Formatting a backup drive as exFAT so Windows can read it.*

Also remember the data that hides in applications:

- **Browsers.** Turn on Firefox or Chrome sync, or export bookmarks and passwords from the browser's settings. Sync is the least error-prone route.
- **Email.** If you use Thunderbird with IMAP, your mail lives on the server and reappears when you add the account. For POP accounts or local folders, copy the hidden profile folder `~/.thunderbird` (press **Ctrl**+**H** in the file manager to show hidden files). If you installed Thunderbird as a Flatpak, the profile is under `~/.var/app/org.mozilla.Thunderbird/`.
- **Other data.** Export calendars, contacts and password-manager vaults; note any licence keys.

**Check that it worked:** open three or four files directly from the backup drive, ideally on a Windows PC.

## 30.3 Getting official Windows installation media

Download Windows only from microsoft.com/software-download. The Media Creation Tool offered there runs only on Windows. From Linux, download the ISO image directly: the same page offers a Windows 11 disk image (ISO) download. [VERIFY: current page layout and Windows 10 ISO availability]

Writing a Windows ISO image is different from writing a Linux one. Its main install file is usually larger than 4 GiB, and tools that copy Linux images byte-for-byte, such as Mint's USB Image Writer or balenaEtcher, may not produce a bootable Windows drive. [VERIFY: test both tools with current Windows 11 ISO]

Two tools that handle Windows ISO images from Linux:

- **Ventoy** (ventoy.net, covered in Chapter 8, *Creating a Bootable Linux USB Drive*). Install Ventoy to the drive, then copy the ISO onto it. With Secure Boot on, you enrol Ventoy's key on first boot.
- **WoeUSB** (the maintained fork is WoeUSB-ng), an open-source tool for writing Windows installers. [VERIFY: WoeUSB-ng maintenance status and Ubuntu 26.04 compatibility]

> **⚠ DATA LOSS WARNING** — Installing Ventoy or running WoeUSB erases the whole USB drive. Use a drive of at least 8 GB with nothing on it you need.

[SCREENSHOT SS-30-02: Ventoy2Disk window on Linux Mint with a USB drive selected. Annotate: (1) device selector, (2) Secure Boot support option, (3) Install button.]
*Figure 30.2 – Preparing a Ventoy drive for the Windows ISO image.*

> **[TESTING PLACEHOLDER HT-30-a]** Create a Windows 11 USB installer from Mint 27 with Ventoy and with WoeUSB-ng; boot each on a UEFI machine with Secure Boot on. Also try USB Image Writer and balenaEtcher. *Author: record which methods boot and update the [VERIFY] tags in Section 30.3. Do not publish this box.*

## 30.4 Restoring an image or installing fresh

If you followed Chapter 6, *Backing Up Everything Before You Begin*, and made a full disk image of Windows before installing Linux, restoring it brings back Windows exactly as it was, with your programs and settings. Use the same imaging tool's recovery media to restore. Be aware that the image will be missing every security update released since you made it, so run Windows Update straight away.

A clean installation gives a fresh Windows with no leftovers but means reinstalling every program.

[DIAGRAM DG-30-01: Decision flow – "Do you have a disk image of Windows from before Linux?" Yes → "Is it recent and does it restore?" → restore image, then Windows Update. No → "Is the computer Windows 11-capable?" Yes → clean install Windows 11. No → consider staying on Linux, dual-boot, or replacing hardware (Chapter 1).]
*Figure 30.3 – Choosing how to return to Windows.*

> **⚠ DATA LOSS WARNING** — A clean installation that removes Linux erases everything on the Linux partitions. Confirm your backup from Section 30.2 opens on another computer first.

For a clean installation on a Linux-only machine, boot the USB drive, follow Windows Setup, and on the screen asking where to install, delete the existing partitions on the target disk so Windows can create its own. Delete partitions only on the disk you mean to use; if more than one disk is listed, unplug any you are not installing to.

[SCREENSHOT SS-30-03: Windows Setup disk selection screen listing Linux partitions on Disk 0. Annotate: (1) Disk 0 partitions, (2) Delete option, (3) unallocated space.]
*Figure 30.4 – Deleting the Linux partitions during Windows Setup.*

## 30.5 Activation and drivers

Most Windows 10 and 11 PCs hold a **digital licence**, a record on Microsoft's servers tied to the computer's hardware. Reinstall the same edition (Home or Pro) on the same hardware and Windows activates automatically once online. If the licence is linked to your Microsoft account, the Activation troubleshooter in **Settings ▸ System ▸ Activation** can help after hardware changes. Most PCs sold with Windows since around 2012 also have a product key embedded in the firmware, which Setup detects automatically. [VERIFY: OEM firmware key detection]

> **ℹ IMPORTANT** — Never use key generators or "activators" from unofficial sites. They breach Microsoft's licence terms and frequently carry malware.

For drivers, run **Settings ▸ Windows Update**, including **Advanced options ▸ Optional updates**. For anything still missing (check Device Manager for yellow warning icons), download drivers from your computer manufacturer's support site using the model or serial number.

## 30.6 Restoring your personal files

Connect your exFAT or NTFS backup drive and copy the folders back to Documents, Pictures and so on. Sign in to your browser to restore synced data. For Thunderbird on Windows, add IMAP accounts again, or replace the new profile's contents with your copied profile while Thunderbird is closed. **Check that it worked:** open files from each folder and confirm mail and bookmarks are present.

## 30.7 Removing Linux from a dual-boot computer

Removing Linux in the right order avoids a computer that will not start.

> **⚠ DATA LOSS WARNING** — Deleting partitions destroys their contents permanently. Back up your Linux files first (Section 30.2), and never delete the EFI System Partition, the Windows (C:) partition or the Recovery partition.

1. **Make Windows start first.** In the firmware settings, move **Windows Boot Manager** to the top of the boot order. Restart and confirm Windows starts without the GRUB menu.
2. In Windows, press **Super**+**X** and choose **Disk Management**.
3. Identify the Linux partitions: they have no drive letter and Windows cannot show their filesystem. Match their sizes to what you created in Chapter 11.
4. Right-click each Linux partition and choose **Delete Volume**. *The space becomes unallocated.*
5. Right-click C: and choose **Extend Volume** to add the space. This only works when the unallocated space sits directly to the right of C:. If a Recovery partition is in the way, create a new volume in the space instead.

[SCREENSHOT SS-30-04: Disk Management showing C:, two Linux partitions without letters, EFI and Recovery partitions. Annotate: (1) EFI System Partition – do not delete, (2) Linux partitions, (3) Recovery partition – do not delete.]
*Figure 30.5 – Identify the Linux partitions carefully before deleting anything.*

**Check that it worked:** File Explorer shows C: with the extra space, and Windows restarts normally.

> **⛭ ADVANCED PROCEDURE** — *Remove the leftover Linux boot entry.* Prerequisite: Windows starts normally. Risk: deleting the wrong entry or folder can stop Windows booting. Open **Command Prompt** as administrator (not PowerShell, which handles the braces differently).

List firmware boot entries and note the identifier of the "ubuntu" or Linux Mint entry:

```cmd
bcdedit /enum firmware
```

Delete only that entry, replacing the identifier with yours:

```cmd
bcdedit /delete {identifier-of-the-ubuntu-entry}
```

Then remove Linux's folder from the ESP. Mint normally uses `EFI\ubuntu` [VERIFY: Mint 27 stable – ESP folder name]:

```cmd
mountvol S: /S
rmdir /s S:\EFI\ubuntu
mountvol S: /D
```

Do not touch `S:\EFI\Microsoft` or `S:\EFI\Boot`.

> **[TESTING PLACEHOLDER HT-30-b]** Full Linux removal from a Mint 27 / Windows 11 dual-boot test machine using Section 30.7, including the boot-entry removal. *Author: capture SS-30-04 and confirm each command's output. Do not publish this box.*

## 30.8 Recovering the Windows bootloader

If Windows will not start after removing Linux, or you see a `grub rescue>` prompt, repair the Windows bootloader from the Windows USB drive.

1. Boot the Windows USB drive and choose **Repair your computer ▸ Troubleshoot**.
2. Try **Startup Repair** first.
3. If that fails, open **Command Prompt**. Drive letters can differ here, so find the Windows volume:

```cmd
diskpart
list vol
exit
```

4. Rebuild the boot files, replacing `C:` with the letter of the volume containing Windows:

```cmd
bcdboot C:\Windows
```

5. Remove the USB drive and restart.

> **⛭ ADVANCED PROCEDURE** — If `bcdboot` cannot find the ESP, a technician-level repair is needed. If BitLocker is on, have your recovery key ready (account.microsoft.com/devices/recoverykey) before using recovery tools.

**Check that it worked:** Windows starts directly, with no GRUB menu.

## 30.9 Common mistakes

- Backing up to an ext4 drive that Windows cannot read.
- Deleting Linux partitions before setting Windows Boot Manager first.
- Deleting the EFI System Partition or Recovery partition by mistake.
- Assuming a byte-for-byte USB writer will make a working Windows installer.
- Forgetting browser passwords and local email folders.

## 30.10 Troubleshooting

*Table 30.1 – Returning to Windows: quick fixes*

| Problem | Likely cause | What to do |
|---|---|---|
| Windows USB does not boot | Written with wrong tool; Secure Boot | Use Ventoy or WoeUSB (Section 30.3) |
| Setup asks for a product key | Normal on some machines | Choose "I don't have a product key"; activation follows online |
| `grub rescue>` after removing Linux | Boot order still points to GRUB | Section 30.8 |
| Extend Volume greyed out | Space not adjacent to C: | Create a new volume instead |

## 30.11 Chapter summary

- Returning to Windows is a legitimate choice; dual-boot and virtual machines are middle grounds.
- Back up to exFAT or NTFS, and do not forget browser and email data.
- Download Windows only from Microsoft, and write it with a tool that handles Windows ISO images.
- Digital licences normally reactivate automatically on the same hardware.
- When removing Linux, set Windows Boot Manager first, then delete partitions, then tidy the ESP.

## 30.12 Practical exercises

1. Format a spare USB drive as exFAT and copy a test folder to it. Open it on a Windows PC.
2. Run PC Health Check on Windows, or note your processor model and check it against Microsoft's list.
3. In Disks, identify which partitions on your computer belong to Linux and which to Windows. Change nothing.

## 30.13 Key terminology

- **exFAT** – A filesystem read and written by both Windows and Linux, suitable for large files.
- **Digital licence** – Windows activation tied to your hardware and recorded by Microsoft.
- **Windows Boot Manager** – The Windows bootloader stored on the ESP.
- **bcdboot** – A Windows command that rebuilds Windows boot files.
- **Windows Recovery Environment (WinRE)** – The repair tools reached from the Windows installer or recovery partition.
