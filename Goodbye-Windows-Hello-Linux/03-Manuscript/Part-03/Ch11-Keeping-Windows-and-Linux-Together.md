# Chapter 11 – Keeping Windows and Linux Together

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain how a dual-boot computer starts and which parts Windows and Linux share.
> - Prepare Windows safely: backups, BitLocker, Fast Startup and pending updates.
> - Shrink the Windows partition and install Linux Mint into the free space using manual partitioning.
> - Choose which operating system starts by default and fix a clock that is an hour out.
> - Recover a missing Linux boot entry after a Windows update.
> - Remove Linux and return the disk to Windows-only if you change your mind.

## 11.1 What dual booting means

A **dual-boot** computer has two operating systems installed side by side on the same disk. Each time you switch on, you choose which one to start. Only one runs at a time.

Dual booting is a sensible halfway house: Windows stays available for the program with no Linux equivalent while you learn Linux. It is also more complicated than a single-OS install, and Windows updates occasionally interfere with it. If you only need one or two Windows programs, Chapter 22, *Running Windows Applications on Linux*, may be a simpler answer.

### 11.1.1 How the computer decides what to start

Modern computers use **UEFI firmware**, the built-in software that runs before any operating system. UEFI looks for boot programs on a small FAT32 partition called the **EFI System Partition (ESP)**. Windows puts its boot manager there. When you install Linux Mint, it adds its own boot loader, **GRUB**, to the same ESP.

The firmware keeps a list of boot entries in its own memory (called NVRAM) and starts the first one in the list. After a Mint install, GRUB is normally first, and GRUB shows a menu letting you choose Linux Mint or Windows.

[DIAGRAM DG-11-01: Dual-boot architecture – UEFI firmware boot order → EFI System Partition (containing Microsoft folder and Linux folder) → GRUB menu → Linux Mint kernel or Windows Boot Manager → Windows.]
*Figure 11.1 – How a dual-boot computer decides which operating system to start.*

[DIAGRAM DG-11-02: Disk layout before and after – Before: ESP | MSR | Windows C: | Recovery. After: ESP | MSR | Windows C: (smaller) | Linux root "/" (ext4) | Recovery.]
*Figure 11.2 – A typical disk before and after adding Linux Mint. The ESP is shared, not duplicated.*

> **⚠ DATA LOSS WARNING** — The ESP is shared by both operating systems. If you format it during installation, Windows will no longer start. You will be told exactly when to leave it unformatted in Section 11.4.

## 11.2 Preparing Windows

Do every step in this section; most dual-boot disasters come from skipping one.

### 11.2.1 Back up

Make a full, tested backup (Chapter 6, *Backing Up Everything Before You Begin*). Shrinking is normally safe, but a power cut at the wrong moment can destroy data.

### 11.2.2 Finish Windows updates

Open **Settings ▸ Windows Update** and install everything, restarting as often as asked, until it reports you are up to date.

### 11.2.3 BitLocker and Device Encryption

**BitLocker** is Windows' full-disk encryption. A simpler form called **Device Encryption** is switched on automatically on many modern computers signed in with a Microsoft account, often without the owner knowing.

Check whether it is on: open **Settings ▸ Privacy & security ▸ Device encryption**, or **Control Panel ▸ System and Security ▸ BitLocker Drive Encryption** on Windows Pro editions.

If it is on, two things follow.

First, **get your recovery key.** Changing the boot configuration, which a Linux install does, can make Windows ask for the 48-digit BitLocker recovery key at the next start. If you are signed in with a Microsoft account, the key is usually stored at account.microsoft.com/devices/recoverykey. Print it or write it down and keep it away from the computer.

Second, **shrink the partition from Windows, not Linux.** Linux cannot resize a BitLocker-encrypted volume. Windows Disk Management can shrink it while BitLocker stays on.

You may also suspend BitLocker temporarily so that the boot changes do not trigger recovery. In **BitLocker Drive Encryption**, click **Suspend protection**. Suspension normally lasts only until the next restart, and installation involves several. To suspend across several restarts, open **Terminal (Admin)** and run:

```powershell
manage-bde -protectors -disable C: -RebootCount 3
```

> **🔒 SECURITY WARNING** — While BitLocker is suspended, the decryption key is stored unprotected on the disk, so anyone with physical access can read your Windows files. Keep suspension short. When dual boot is working, resume it from **BitLocker Drive Encryption ▸ Resume protection**, or run `manage-bde -protectors -enable C:` in Terminal (Admin). Do not decrypt or switch off BitLocker permanently to make Linux "easier"; it is not necessary.

### 11.2.4 Turn off Fast Startup

**Fast Startup** makes Windows start quicker by partly hibernating instead of shutting down fully. The side effect is that the Windows partition is left in a "half-open" state. Linux will then mount it read-only or refuse to mount it, to avoid corrupting it, and some firmware settings changes may not stick.

To turn it off through the graphical route:

1. Open **Control Panel ▸ Hardware and Sound ▸ Power Options**.
2. Click **Choose what the power buttons do**.
3. Click **Change settings that are currently unavailable**.
4. Untick **Turn on fast startup (recommended)**.
5. Click **Save changes**.

[SCREENSHOT SS-11-01: Windows 11 Power Options "System settings" page with "Turn on fast startup" unticked. Annotate: (1) "Change settings that are currently unavailable" link, (2) Fast Startup checkbox, (3) Save changes.]
*Figure 11.3 – Turning off Fast Startup so Linux can safely read the Windows partition.*

Alternatively, in **Terminal (Admin)**:

```powershell
powercfg /h off
```

This switches off hibernation completely, which also removes Fast Startup and deletes the hibernation file, freeing several gigabytes. The trade-off: you lose the **Hibernate** option in Windows, and Windows takes a few seconds longer to start from cold. For a dual-boot computer that is a price worth paying. You can reverse it with `powercfg /h on`.

## 11.3 Shrinking the Windows partition

**Prerequisites:** backup done; BitLocker recovery key in hand; Fast Startup off; laptop on mains power.

**How much space?** Mint 27 needs a minimum of 20 GB. For real use, I suggest at least 50 GB, and 100 GB or more if you will keep documents and photos on the Linux side. Leave Windows at least 30–40 GB of free space for its own updates.

> **⚠ DATA LOSS WARNING** — You are about to change the partition layout. Shrinking is designed to preserve your files, but only a tested backup protects you if something goes wrong. Do not shrink a partition on a disk that is showing errors.

1. Right-click the **Start** button and choose **Disk Management**.
   *A window shows your disks and partitions.*
2. Right-click the **C:** partition and choose **Shrink Volume**.
   *Windows calculates the available space. This can take a minute.*
3. In **Enter the amount of space to shrink in MB**, type the size you want for Linux. For 100 GB, type `102400`.
4. Click **Shrink**.
   *A black bar labelled* ***Unallocated*** *appears after C:.*
5. Do **not** create a new volume in the unallocated space. Leave it empty for the Linux installer.

[SCREENSHOT SS-11-02: Windows Disk Management "Shrink C:" dialog with 102400 MB entered. Annotate: (1) total size before shrink, (2) maximum available shrink space, (3) amount entered, (4) Shrink button.]
*Figure 11.4 – Shrinking C: in Disk Management. 1 GB is 1,024 MB in this dialog.*

[SCREENSHOT SS-11-03: Disk Management after shrinking, showing EFI System Partition, C:, Unallocated space and Recovery partition. Annotate: (1) ESP, (2) C:, (3) Unallocated space – leave empty, (4) Recovery partition.]
*Figure 11.5 – The unallocated space is where Linux Mint will go.*

**Check that it worked:** Disk Management shows an **Unallocated** area of roughly the size you chose.

> **⚙ TECHNICAL NOTE** — If Windows offers far less space than expected, files that cannot be moved (such as the page file or restore points) are sitting near the end of the partition. Temporarily disabling System Restore and the page file can help, but this is fiddly. Accept a smaller Linux partition, or consider a second disk.

## 11.4 Installing Mint alongside Windows

At the time of writing, the Linux Mint 27 beta's new live-installer reportedly does not offer an automatic "install alongside Windows" option, so you partition manually [VERIFY: Mint 27 stable]. **If the stable release adds an automatic option for installing next to Windows, use it instead of the manual steps below**; it does the same job with less room for error. Mint 22.3 users have this option in Ubiquity: choose **Install Linux Mint alongside Windows Boot Manager**.

**Prerequisites:** a live session from the USB installer (Chapter 9, *Trying Linux Without Installing It*), and familiarity with the installer screens in Chapter 10, *Installing Linux Mint*. Answer the language, keyboard, user and time zone screens as described there.

> **⛭ ADVANCED PROCEDURE** — Manual partitioning is the most technical step in this book so far. Prerequisite: you can identify your disk and partitions by size (Section 10.6). Risk: selecting the wrong partition or formatting the ESP can make Windows unbootable or erase data. Read every step before starting.

Before you start, open a terminal in the live session and note your partitions:

```bash
lsblk -o NAME,SIZE,FSTYPE,LABEL
```

*Example output (yours will differ):*

```text
NAME          SIZE FSTYPE LABEL
nvme0n1     476.9G
├─nvme0n1p1   260M vfat   SYSTEM
├─nvme0n1p2    16M
├─nvme0n1p3 375.6G ntfs   Windows
└─nvme0n1p4     1G ntfs   Recovery
```

The ESP is the small `vfat` partition, usually 100–500 MB. Write down its name (here `nvme0n1p1`). Unallocated space does not appear in `lsblk`.

> **⚠ DATA LOSS WARNING** — In the following steps, touch only the unallocated space and the ESP. Do not delete, resize or format the Windows (`ntfs`) partitions or the recovery partition.

1. In the installer, choose the manual partitioning option rather than the automatic whole-disk option [VERIFY: Mint 27 stable – label].
   *A list of partitions appears, possibly with a button to open a partition editor such as GParted* [VERIFY: Mint 27 stable].
2. Select the **free space** (unallocated) on your internal disk and create a new partition in it:
   - Size: all the free space.
   - File system: **ext4**.
   - Mount point: **/** (a single forward slash, called "root").
3. Select the ESP (the small FAT32 partition you noted).
   - Mount point: **/boot/efi**.
   - Format: **No**. Make sure any "format" option is unticked.
4. Do not create a swap partition. Mint uses a **swap file** (disk space used as overflow when RAM is full) by default [VERIFY: Mint 27 stable – swap file default].
5. If asked where to install the boot loader, choose the disk itself (for example `nvme0n1`), not a partition.
6. Review the summary. It should list one new ext4 partition mounted at `/`, the ESP at `/boot/efi` **not** being formatted, and no changes to the Windows partitions.

[SCREENSHOT SS-11-04: Live-installer manual partitioning screen showing the new ext4 "/" partition and the ESP assigned to /boot/efi. Annotate: (1) new ext4 partition with "/" mount point, (2) ESP with /boot/efi mount point, (3) Format column showing "No" for ESP, (4) Windows NTFS partition untouched.]
*Figure 11.6 – A correct manual layout: new root partition in the free space, existing ESP reused without formatting.*

[SCREENSHOT SS-11-05: Installer summary screen for a dual-boot installation. Annotate: (1) root partition to be formatted, (2) ESP to be used but not formatted, (3) boot loader target disk.]
*Figure 11.7 – Read the summary line by line before you click install.*

> **⚠ DATA LOSS WARNING** — Clicking the final install button writes the new partition table immediately. If the summary mentions formatting any NTFS partition or the ESP, click **Back** and correct it.

7. Click the install button and follow the remaining steps in Section 10.9.

> **⚙ TECHNICAL NOTE** — Full-disk encryption of the Linux partition is possible in a manual dual-boot layout but needs extra steps that depend on how the new installer handles LUKS [VERIFY: Mint 27 stable]. If you need encryption on a shared computer, the simplest safe route is a whole-disk install on its own disk (Chapter 10).

> **[TESTING PLACEHOLDER HT-11-1]** Manual-partition dual boot of Mint 27 stable alongside Windows 11 with Device Encryption on. Record make/model, CPU, RAM, storage, firmware mode, Secure Boot state, BitLocker state, exact installer labels, whether GRUB detected Windows without changes, and whether BitLocker recovery was triggered. *Author: update the [VERIFY] tags in Sections 11.4–11.5 from this run. Do not publish this box.*

**Check that it worked:** after restart, the GRUB menu appears and lists both Linux Mint and **Windows Boot Manager**. Start each one in turn.

## 11.5 The GRUB menu, default OS and timeout

GRUB shows a menu for a few seconds, then starts the default entry, normally Linux Mint.

[SCREENSHOT SS-11-06: GRUB menu on a dual-boot computer listing Linux Mint, Advanced options for Linux Mint, Windows Boot Manager and UEFI Firmware Settings. Annotate: (1) default entry, (2) Windows Boot Manager entry, (3) firmware settings entry.]
*Figure 11.8 – The GRUB menu on a dual-boot computer.*

**If Windows is missing from the menu**, GRUB's helper program `os-prober`, which searches for other operating systems, may be disabled. On recent Ubuntu-based systems it is disabled by default and may need `GRUB_DISABLE_OS_PROBER=false` in the GRUB settings file. Whether Mint 27 enables it by default is [VERIFY: Mint 27 stable]. The procedure below shows how to add that line.

### 11.5.1 Changing the default and timeout

Cinnamon does not include a graphical tool for GRUB settings by default, so this is done by editing a text file.

> **⛭ ADVANCED PROCEDURE** — Prerequisite: you can open a terminal and type commands exactly. Risk: a typing mistake in this file can stop the GRUB menu appearing correctly. Take a Timeshift snapshot first (Section 10.10.4).

1. Open a terminal with **Ctrl**+**Alt**+**T**.
2. Make a safety copy of the file:

```bash
sudo cp /etc/default/grub /etc/default/grub.bak
```

3. Open the file in the `nano` text editor:

```bash
sudo nano /etc/default/grub
```

4. Find and change these lines (add any that are missing):

```text
GRUB_DEFAULT=saved
GRUB_SAVEDEFAULT=true
GRUB_TIMEOUT_STYLE=menu
GRUB_TIMEOUT=10
GRUB_DISABLE_OS_PROBER=false
```

`GRUB_DEFAULT=saved` with `GRUB_SAVEDEFAULT=true` makes GRUB remember whichever system you chose last. To always start Windows instead, set `GRUB_DEFAULT` to the position of the Windows entry, counting from 0 at the top (in Figure 11.8, `GRUB_DEFAULT=2`), and remove the `GRUB_SAVEDEFAULT` line. `GRUB_TIMEOUT` is the number of seconds before the default starts.

5. Save with **Ctrl**+**O**, press **Enter**, then exit with **Ctrl**+**X**.
6. Apply the changes:

```bash
sudo update-grub
```

*Example output (yours will differ):*

```text
Found linux image: /boot/vmlinuz-7.0.0-xx-generic
Found Windows Boot Manager on /dev/nvme0n1p1@/EFI/Microsoft/Boot/bootmgfw.efi
done
```

**Check that it worked:** restart and confirm the menu shows for 10 seconds and the default is the one you chose. If something goes wrong, restore the copy with `sudo cp /etc/default/grub.bak /etc/default/grub` and run `sudo update-grub` again.

### 11.5.2 Using the firmware boot menu instead

You can also bypass GRUB. Press your boot menu key (Section 10.2) at power-on and choose **Windows Boot Manager** or the Linux entry, which may be called **ubuntu** or similar [VERIFY: Mint 27 stable – EFI entry name]. This is useful if GRUB ever breaks.

## 11.6 The clock is an hour out

After switching between systems, you may find Windows' clock is wrong by one or more hours. This happens because Windows stores local time in the computer's hardware clock, while Linux stores **UTC** (Coordinated Universal Time) and adds your time zone. In the UK this is most obvious during British Summer Time.

The simplest fix is to tell Linux to use local time like Windows:

```bash
timedatectl set-local-rtc 1 --adjust-system-clock
```

**Check that it worked:** run `timedatectl` and look for `RTC in local TZ: yes`. Restart into Windows and check its clock.

> **⚙ TECHNICAL NOTE** — `timedatectl` will warn that local-time mode is not fully supported. The risk is small: clock changes for daylight saving may be applied twice if both systems are running around the changeover. Reverse it with `timedatectl set-local-rtc 0 --adjust-system-clock`.

## 11.7 Recovering a missing boot entry

**Example scenario:** after a large Windows feature update, the computer starts straight into Windows with no GRUB menu. Linux is still installed; Windows has simply moved its own boot manager to the top of the firmware's boot order.

**Route 1 – firmware settings (safest).** Enter the firmware settings (often **F2**, **Del** or **F10** at power-on), find the boot order or boot priority list, move the Linux entry above **Windows Boot Manager**, save and exit.

**Route 2 – `efibootmgr` from Linux.** Use the boot menu key to start Linux Mint once, then open a terminal:

```bash
sudo efibootmgr
```

*Example output (yours will differ):*

```text
BootCurrent: 0001
BootOrder: 0000,0001
Boot0000* Windows Boot Manager
Boot0001* ubuntu
```

Put the Linux entry first (using your own numbers):

```bash
sudo efibootmgr -o 0001,0000
```

**Route 3 – Boot-Repair.**

> **⛭ ADVANCED PROCEDURE** — Boot-Repair is a third-party tool distributed through a personal package archive (PPA), not by Linux Mint. Prerequisite: Routes 1 and 2 have failed. Risk: it makes wide-ranging changes to boot settings, and its option to upload a diagnostic report publishes details of your system online. Check that the PPA supports the Ubuntu 26.04 base before using it [VERIFY: Boot-Repair PPA availability for Ubuntu 26.04].

From a live session or the installed system:

```bash
sudo add-apt-repository ppa:yannubuntu/boot-repair
sudo apt update
sudo apt install boot-repair
```

Open **Boot-Repair** from the menu and choose the **Recommended repair**. Read every message before clicking.

## 11.8 Removing a dual-boot installation

If you decide to keep only Windows, the order of steps matters. Remove the Linux boot loader from the boot order **before** deleting the Linux partition, or the computer may stop at a `grub rescue>` prompt.

> **⚠ DATA LOSS WARNING** — Deleting the Linux partitions permanently destroys all files stored in Linux, including your Linux home folder. Copy anything you need to an external drive or to the Windows partition first.

> **⛭ ADVANCED PROCEDURE** — Prerequisite: comfort with Windows Terminal (Admin) and Disk Management. Risk: deleting the wrong partition or EFI entry can leave Windows unbootable. Have Windows recovery media to hand (Chapter 30, *Returning to Windows If Linux Is Not Right for You*).

1. Start Windows. Make **Windows Boot Manager** first in the firmware boot order (Route 1 above).
2. Open **Terminal (Admin)**, type `cmd` and press **Enter** so that the following commands run in Command Prompt rather than PowerShell. List the firmware entries:

```cmd
bcdedit /enum firmware
```

3. Find the entry whose `description` is the Linux one (for example `ubuntu`) and copy its identifier, the code in curly brackets. Then delete it, using your own identifier:

```cmd
bcdedit /delete "{identifier-copied-from-the-list}"
```

4. Optionally remove Linux's files from the ESP. Assign the ESP a temporary drive letter, remove the Linux folder, then remove the letter:

```cmd
mountvol S: /S
rmdir /S S:\EFI\ubuntu
mountvol S: /D
```

The folder name may differ for Mint 27 [VERIFY: Mint 27 stable – ESP folder name]. Never delete `S:\EFI\Microsoft` or `S:\EFI\Boot`.

5. Open **Disk Management**. Identify the Linux partitions by size; they show no drive letter and may be listed as **Primary Partition** with no file system Windows recognises.
6. Right-click each Linux partition and choose **Delete Volume**.
7. Right-click **C:** and choose **Extend Volume** to absorb the unallocated space. This only works if the free space sits directly after C:. If a recovery partition is in the way, leave the space unused or use it for a new data partition.

**Check that it worked:** Windows starts directly, with no GRUB menu, and C: (or a new partition) shows the reclaimed space.

## 11.9 Common mistakes

- **Formatting the ESP during installation.** Windows will no longer boot.
- **Forgetting the BitLocker recovery key.** Get it before you start.
- **Leaving Fast Startup on.** Linux cannot safely write to the Windows partition.
- **Disabling Secure Boot or BitLocker permanently.** Neither is needed for dual boot.
- **Deleting the Linux partition before fixing the boot order.**

## 11.10 Troubleshooting

*Table 11.1 – Dual-boot problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| BitLocker recovery screen | Boot configuration changed | Enter recovery key; resume protection in Windows |
| No Windows in GRUB menu | os-prober disabled | Section 11.5.1 |
| Computer goes straight to Windows | Boot order changed | Section 11.7 |
| Windows partition read-only in Linux | Fast Startup or hibernation | Section 11.2.4; shut Windows down fully |
| `grub rescue>` prompt | Linux partition deleted or moved | Firmware boot menu ▸ Windows Boot Manager; Chapter 29 |

## 11.11 Chapter summary

- Windows and Linux share one EFI System Partition; never format it.
- Before installing: back up, finish updates, secure the BitLocker recovery key, turn off Fast Startup.
- Shrink C: from Windows Disk Management, leaving unallocated space.
- In the Mint 27 beta, dual boot uses manual partitioning: ext4 `/` in the free space, ESP at `/boot/efi` unformatted.
- Edit `/etc/default/grub` and run `sudo update-grub` to change the default and timeout.
- A clock mismatch is a local time versus UTC difference, fixed with `timedatectl`.
- Remove Linux by fixing the boot order first, then deleting partitions.

## 11.12 Practical exercises

1. Check whether Device Encryption or BitLocker is on, and locate your recovery key.
2. Turn off Fast Startup using the Control Panel route.
3. In Disk Management, open **Shrink Volume** on C: and note the maximum shrink offered, then cancel.
4. In a live session, run `lsblk -o NAME,SIZE,FSTYPE,LABEL` and identify your ESP.

## 11.13 Key terminology

- **Dual boot** – two operating systems installed on one computer, chosen at start-up.
- **EFI System Partition (ESP)** – the small FAT32 partition holding boot loaders.
- **GRUB** – Linux Mint's boot loader and boot menu.
- **BitLocker / Device Encryption** – Windows' full-disk encryption.
- **Fast Startup** – Windows' partial-hibernation shutdown mode.
- **Unallocated space** – disk space not belonging to any partition.
- **Mount point** – the folder where a partition appears in Linux, such as `/` or `/boot/efi`.
- **os-prober** – the program GRUB uses to find other operating systems.
- **UTC** – Coordinated Universal Time, the time standard Linux stores in the hardware clock.
- **efibootmgr** – a Linux command for viewing and changing UEFI boot entries.
