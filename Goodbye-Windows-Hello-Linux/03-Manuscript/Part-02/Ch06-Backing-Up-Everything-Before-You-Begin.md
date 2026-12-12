# Chapter 6 – Backing Up Everything Before You Begin

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Apply the 3-2-1 backup principle to your own files.
> - Copy your documents, photos, videos and downloads to an external drive, including files OneDrive keeps only online.
> - Export browser bookmarks, passwords and email safely.
> - Record software licences and save your BitLocker recovery key.
> - Create a Windows recovery drive and understand your full disk-image options.
> - Prove that your backup works with a test-restore drill.

## 6.1 Why this chapter comes first

Installing an operating system rewrites part of your disk. Done carefully it is safe, but a single wrong click on the installer's disk screen can erase Windows and everything in it. Drives also fail on their own schedule, and they are under unusual strain during resizing.

A backup turns a disaster into an inconvenience. If you do only one chapter of this book thoroughly, make it this one.

> **⚠ DATA LOSS WARNING** — Do not start Chapter 10 or Chapter 11 until you have completed and **tested** the backup in this chapter. An untested backup is a hope, not a backup.

## 6.2 The 3-2-1 principle

Professionals use a simple rule (R-F07):

- **3** copies of anything important: the original plus two backups.
- **2** different types of storage, for example your internal disk and an external USB drive, or a USB drive and a cloud service.
- **1** copy kept off-site: at a relative's house, at work, or in a cloud service, so that fire, flood or theft cannot take everything at once.

[DIAGRAM DG-06-01: The 3-2-1 backup principle – laptop (copy 1, internal SSD) → external USB drive at home (copy 2, different medium) → cloud storage or drive kept at another address (copy 3, off-site). Label the "3", "2" and "1" clearly.]
*Figure 6.1 – Three copies, two kinds of storage, one away from home.*

For the move to Linux, the minimum practical setup is one external USB drive holding a full copy of your files, plus a second copy of irreplaceable items (photos, financial records) in cloud storage or on a second drive.

> **✔ BEGINNER TIP** — Format the external drive as **exFAT** or leave it as **NTFS**. Linux reads and writes both (R-F04). Avoid FAT32 for backups: it cannot store any single file larger than 4 GiB (R-F05), which rules out many videos.

## 6.3 The OneDrive trap: files that are not really there

Before copying anything, check whether OneDrive is managing your folders. Windows 11, and many Windows 10 setups, offer to "back up" your Desktop, Documents and Pictures to OneDrive. This feature, which Microsoft calls *Known Folder Move*, quietly moves those folders inside `C:\Users\YourName\OneDrive\`.

With *Files On-Demand* switched on, many of those files are only placeholders. They look normal in File Explorer but the content lives in the cloud. Copy them to a USB drive while offline and you may copy nothing useful, or the copy may stall while OneDrive downloads gigabytes.

Look at the **Status** column in File Explorer:

- A **cloud** icon means online-only. The file is not on your computer.
- A **green tick in a white circle** means available locally for now.
- A **solid green circle with a white tick** means always kept on this device.

[SCREENSHOT SS-06-01: File Explorer showing the OneDrive Documents folder with the Status column visible. Annotate: (1) cloud icon (online-only), (2) outline tick (locally available), (3) solid tick (always keep on this device).]
*Figure 6.2 – OneDrive status icons tell you which files are physically on your disk.*

To make everything local before backing up:

1. In File Explorer, right-click the **OneDrive** folder (or an individual folder such as **Documents**).
2. Choose **Always keep on this device**. *Files begin downloading; the icons change to solid green ticks.*
3. Wait until every icon shows a solid tick. For large libraries this can take hours.

**Check that it worked:** right-click the folder, choose **Properties**, and compare **Size** with **Size on disk**. If size on disk is far smaller, files are still online-only.

> **ℹ IMPORTANT** — Make sure your disk has enough free space for the full download first. If it does not, back up OneDrive folder by folder, freeing space after each.

## 6.4 Your personal files

Your personal files normally live under `C:\Users\YourName\` (or inside the OneDrive folder, as above). Copy at least these folders:

- **Desktop**
- **Documents** (including Office documents)
- **Pictures** and **Videos**
- **Music**
- **Downloads** – often full of installers you can delete, but also tickets, statements and forms
- Any folder you created yourself elsewhere on C: or on a second drive

### Copying with File Explorer

1. Connect your external drive. *It appears under **This PC** with a drive letter, for example E:.*
2. Create a folder on it named with today's date, for example `Backup-2026-12-12`.
3. Open `C:\Users\YourName\`, select the folders listed above, and drag them into the new folder while holding **Ctrl** (to copy rather than move).
4. If Windows reports files it cannot copy, write down their names and investigate before you continue.

[SCREENSHOT SS-06-02: File Explorer copy-progress dialog showing user folders being copied to an external drive named "BACKUP (E:)". Annotate: (1) source, (2) destination, (3) items remaining.]
*Figure 6.3 – Copying your user folders to an external drive.*

> **⛭ ADVANCED PROCEDURE** — For large folders, the built-in `robocopy` tool copies more reliably and writes a log. *Prerequisite:* comfort with a command line. *Risk:* low, as long as you do not add the `/MIR` or `/PURGE` options, which delete files at the destination. Open Terminal and run, replacing the paths:

```powershell
robocopy "C:\Users\YourName\Documents" "E:\Backup-2026-12-12\Documents" /E /R:1 /W:1 /LOG:"E:\Backup-2026-12-12\documents-log.txt"
```

Read the summary at the end of the log: the **Failed** column should be zero.

## 6.5 Browser bookmarks and passwords

### Bookmarks

The easiest route is to sign in to the browser's sync service, because Edge, Chrome and Firefox all run on Linux (R-D05). Keep an exported file as well, because sync is not a backup: delete a bookmark and sync deletes it everywhere.

*Table 6.1 – Exporting bookmarks*

| Browser | Route | Result |
|---|---|---|
| Microsoft Edge | **Favourites** (**Ctrl**+**Shift**+**O**) ▸ **More options** (…) ▸ **Export favourites** | HTML file |
| Google Chrome | **Bookmark manager** (**Ctrl**+**Shift**+**O**) ▸ ⋮ ▸ **Export bookmarks** | HTML file |
| Firefox | **Library** (**Ctrl**+**Shift**+**O**) ▸ **Import and Backup** ▸ **Export Bookmarks to HTML** | HTML file |

Save the HTML file into your backup folder. Any browser on Linux can import it. [VERIFY: current menu labels in Edge, Chrome and Firefox at time of print]

### Passwords

If you already use a dedicated password manager (such as Bitwarden, 1Password, KeePassXC or Proton Pass), your passwords travel with you: install its Linux app or browser extension and sign in. Export an encrypted backup from it if it offers one.

If your passwords are saved only in the browser, you have two options. The safer one is to sync them through the browser account. The other is to export them as a CSV file from the browser's password settings and import them elsewhere.

> **🔒 SECURITY WARNING** — A CSV password export is plain text. Anyone who opens the file can read every password in it. Export it only directly to the external drive, never to a shared or cloud folder; import it into the new browser or password manager as soon as possible; then delete the CSV and empty the Recycle Bin. This lowers your protection only for the minutes the file exists. If you must keep it, store it inside an encrypted container or password-manager vault, not as a loose file.

## 6.6 Email

How much work email needs depends on how you receive it.

- **Webmail** (Outlook.com, Gmail, Yahoo, an ISP's webmail): messages are stored on the provider's servers. Nothing to back up for the move; just make sure you know your password and that two-factor authentication works on your phone.
- **Classic Outlook desktop app with a POP account**: messages may exist only on your computer, inside an Outlook data file. Export them.
- **Thunderbird**: back up the whole profile.

### Exporting from classic Outlook

1. In Outlook, choose **File ▸ Open & Export ▸ Import/Export**.
2. Select **Export to a file**, then **Outlook Data File (.pst)**.
3. Select your mailbox at the top, tick **Include subfolders**, and save the `.pst` file to your backup drive.

The newer "new Outlook for Windows" app handles PST files differently. [VERIFY: PST export support in new Outlook for Windows at time of print] On Linux, Thunderbird can import mail from a PST file only with extra tools, which Chapter 17, *Browsing, Email and Online Services*, discusses honestly.

[SCREENSHOT SS-06-03: Classic Outlook Import and Export Wizard with "Outlook Data File (.pst)" selected. Annotate: (1) export type, (2) Next button.]
*Figure 6.4 – Exporting a classic Outlook mailbox to a PST file.*

### Backing up Thunderbird

1. In Thunderbird, open **Help ▸ Troubleshooting Information**.
2. Next to **Profile Folder**, click **Open Folder**. *File Explorer opens inside your profile.*
3. Close Thunderbird.
4. Go up one level and copy the whole profile folder to your backup drive.

Thunderbird also has a built-in export tool. [VERIFY: Thunderbird Tools ▸ Export menu location and size limit]

## 6.7 Application settings and licences

### Settings worth saving

Make notes or screenshots of anything you would hate to set up again: email account server settings, Wi-Fi passwords, printer models, VPN details, and custom templates in Word or Excel. Many applications also have an **Export settings** option; use it where available.

### Software licences

Windows itself is usually activated by a *digital licence* linked to the hardware and your Microsoft account. Check **Settings ▸ System ▸ Activation** and note what it says. Many laptops also hold the Windows product key in the firmware, which you can display in an administrator PowerShell window:

```powershell
(Get-CimInstance -ClassName SoftwareLicensingService).OA3xOriginalProductKey
```

A blank result means no key is stored in the firmware; that is normal for many upgraded or self-built PCs.

Microsoft 365 and recent Office versions are tied to your Microsoft account, not to a key on the computer. Check what you own at **account.microsoft.com/services**.

For other paid software (photo editors, accounting packages, games), find the purchase email or account page and record the licence key and how many activations remain. Deactivate the licence in the program before you remove Windows if the vendor limits installations.

> **✔ BEGINNER TIP** — Put all of this in one document called `Licences-and-accounts` on your backup drive. You will need it if you ever return to Windows (Chapter 30, *Returning to Windows If Linux Is Not Right for You*).

## 6.8 Your BitLocker recovery key

If Chapter 5 showed BitLocker or Device Encryption is on, save the recovery key now. Without it, a firmware change or a boot-order change can leave Windows asking for a 48-digit number you cannot supply, and your data becomes unreadable.

**From your Microsoft account:** sign in at **account.microsoft.com/devices/recoverykey** (R-A10) on any device. Find the entry whose **Key ID** matches your computer and its drive. Write the key down on paper and keep it with your backup drive.

**From the computer itself:** open Terminal (Admin) and run:

```powershell
manage-bde -protectors -get C:
```

Under **Numerical Password**, note the **ID** and the 48-digit **Password**. The ID lets you match the key to the drive if you ever see the recovery screen.

*Example output (yours will differ):*

```text
Volume C: [Windows]
All Key Protectors

    Numerical Password:
      ID: {EXAMPLE0-0000-0000-0000-000000000000}
      Password:
        000000-000000-000000-000000-000000-000000-000000-000000
```

[SCREENSHOT SS-06-04: account.microsoft.com recovery-key page with one device listed (key digits blurred). Annotate: (1) device name, (2) Key ID, (3) Recovery key column.]
*Figure 6.5 – Your BitLocker recovery keys are listed in your Microsoft account.*

> **🔒 SECURITY WARNING** — The recovery key unlocks your whole drive. Keep the paper copy somewhere safe, do not photograph it into a shared album, and do not email it to yourself unencrypted.

## 6.9 Windows recovery media and full disk images

Your file backup protects your data. A recovery drive and a disk image protect **Windows itself**, so you can put the computer back exactly as it was.

### Creating a recovery drive

The Recovery Drive tool lets you reinstall or repair Windows from USB.

> **⚠ DATA LOSS WARNING** — Creating a recovery drive erases everything on the USB drive you choose. Use an empty drive, not your backup drive.

1. Insert a spare USB drive of at least 16 GB. [VERIFY: current Microsoft recommended capacity]
2. Search the Start menu for **Create a recovery drive** and open it. Accept the User Account Control prompt.
3. Leave **Back up system files to the recovery drive** ticked, then click **Next**.
4. Select the USB drive, click **Next**, then **Create**. *This can take an hour or more.*
5. Label the drive "Windows recovery – [computer model]".

[SCREENSHOT SS-06-05: Recovery Drive wizard with "Back up system files to the recovery drive" ticked. Annotate: (1) checkbox, (2) Next button.]
*Figure 6.6 – The Recovery Drive tool.*

### Full disk images

A *disk image* is a complete copy of the whole drive (every partition, Windows, programs and files) that can be restored in one operation.

- **Windows System Image Backup.** Found under **Control Panel ▸ Backup and Restore (Windows 7) ▸ Create a system image**. Microsoft has deprecated it but it remains present in Windows 10 and 11. [VERIFY: still present in current Windows 11 builds] It can be unreliable to restore; treat it as a bonus, not your only copy.
- **Macrium Reflect.** Long popular with technicians, but its free edition has been discontinued. [VERIFY: Macrium Reflect Free end-of-life status and any successor]
- **Clonezilla.** A free, open-source imaging tool that runs from its own bootable USB drive.

> **⛭ ADVANCED PROCEDURE** — Clonezilla uses a text-based menu and asks you to pick source and destination disks by device name (such as `nvme0n1` or `sdb`). *Prerequisite:* you have completed Chapter 8 and can identify your disks confidently with the checklist from Chapter 5. *Risk:* choosing the wrong disk as the destination overwrites it. Follow the official Clonezilla documentation, image to a separate external drive, and never restore unless you intend to replace everything on the target disk.

> **[TESTING PLACEHOLDER HT-06-a]** Create and restore a full disk image of a Windows 11 test laptop with Clonezilla, then with Windows System Image Backup. *Author: record success or failure, time taken and any errors. Do not publish this box.*

## 6.10 Verify your backup: the test-restore drill

A backup you have never restored from is untested. Do this drill now, before you change anything.

1. **Compare counts and sizes.** Right-click your original `Documents` folder ▸ **Properties** and note **Size** and **Contains: x Files, y Folders**. Do the same on the backup copy. They should match closely.
2. **Open random files.** Pick ten files at random from different folders on the backup drive: photos, a spreadsheet, a PDF, a video. Open each one *from the backup drive*.
3. **Restore a folder.** Copy one backed-up folder to a new location, such as `C:\RestoreTest`, and open files from there.
4. **Check the exports.** Open the bookmarks HTML file in a browser; confirm the PST or Thunderbird folder has a sensible size.
5. **Test on another computer if you can.** Plug the backup drive into a different PC to prove it is readable.
6. Delete `C:\RestoreTest` when you are satisfied.

**Check that it worked:** every file opened correctly, counts matched, and you know where each type of data lives on the backup drive.

> **ℹ IMPORTANT** — After the drill, unplug the backup drive and keep it disconnected while you install Linux. A drive that is not plugged in cannot be erased by mistake.

## 6.11 Common mistakes

- **Copying OneDrive placeholders.** The backup looks complete but holds files that exist only in the cloud.
- **Backing up to the USB drive you later use for Linux.** Writing the installer erases it (Chapter 8). Use separate drives.
- **Forgetting the BitLocker recovery key.** It is the most common way people lock themselves out of Windows during a dual-boot install.
- **Leaving a password CSV lying around.** Delete it as soon as the import is complete.
- **Trusting sync as a backup.** Sync copies deletions and mistakes as faithfully as it copies files.
- **Never testing the restore.** Problems are found during the drill or during a crisis; the drill is cheaper.

## 6.12 Troubleshooting

*Table 6.2 – Backup problems*

| Problem | Likely cause | What to do |
|---|---|---|
| "File too large for the destination file system" | Drive formatted FAT32 | Reformat the backup drive as exFAT (erases it) |
| Copy is very slow or stalls | OneDrive downloading on demand, or USB 2 port | Finish "Always keep on this device" first; use a USB 3 port |
| Recovery key not in Microsoft account | Device encrypted under another account, or by an employer | Run `manage-bde -protectors -get C:`; ask your IT department for work devices |
| Recovery Drive tool fails | USB drive too small or faulty | Try a larger, different drive |
| Files will not open from backup | Incomplete or corrupt copy | Recopy the folder and repeat the drill |

## 6.13 Chapter summary

- Follow 3-2-1: three copies, two kinds of storage, one off-site.
- Make OneDrive files local with **Always keep on this device** before you copy them.
- Back up user folders, bookmarks, email, settings and licence details, and handle password exports with care.
- Save your BitLocker recovery key on paper and confirm it in your Microsoft account.
- Create a Windows recovery drive; consider a full disk image, recognising that the free tools have limitations.
- Test the backup by restoring from it, then keep the drive unplugged while you install Linux.

## 6.14 Practical exercises

1. Check the OneDrive status icons in your Documents folder and make all files local.
2. Copy your user folders to an external drive and record the file counts of original and copy.
3. Export your bookmarks from your main browser and open the HTML file to confirm it works.
4. Find your BitLocker recovery key by both methods and confirm the Key IDs match.
5. Carry out the full test-restore drill in Section 6.10.

## 6.15 Key terminology

- **3-2-1 principle** – three copies, on two types of storage, with one off-site.
- **Known Folder Move** – the OneDrive feature that relocates Desktop, Documents and Pictures into OneDrive.
- **Files On-Demand** – OneDrive's placeholder system that keeps file content online until it is opened.
- **PST file** – the Outlook data file that stores mail, contacts and calendar items.
- **Digital licence** – Windows activation linked to hardware and a Microsoft account rather than a typed key.
- **Recovery key** – the 48-digit number that unlocks a BitLocker-encrypted drive.
- **Recovery drive** – a USB drive that can repair or reinstall Windows.
- **Disk image** – a complete copy of a drive that can be restored in one step.
