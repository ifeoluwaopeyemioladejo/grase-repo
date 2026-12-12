# Chapter 10 – Installing Linux Mint

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Boot a computer from the Linux Mint USB installer with Secure Boot left on.
> - Choose the right option from the Linux Mint boot menu, including compatibility mode.
> - Install Linux Mint 27 across a whole disk, identifying the correct disk with confidence.
> - Decide whether to use full-disk encryption and understand the consequences of losing the passphrase.
> - Create a user account and choose sensible sign-in settings.
> - Complete the essential first-boot tasks: updates, drivers and Timeshift snapshots.

## 10.1 Before you begin

This chapter installs Linux Mint as the **only** operating system on the computer. Windows, and everything on the target disk, will be erased. If you want to keep Windows, stop here and read Chapter 11, *Keeping Windows and Linux Together*, instead.

Linux Mint 27 "Adrien" is the first Mint release to use Mint's own installer, called **live-installer**, in place of the Ubiquity installer used up to Mint 22.3. Linux Mint 27 was released as a beta on 27 November 2026, with the stable release expected around Christmas 2026. Because the installer is new, some screen names and the order of screens may differ from the descriptions below. Where that is possible, the text is marked [VERIFY: Mint 27 stable]. If you are installing Mint 22.3 instead, see the sidebar in Section 10.12.

**You will need:**

- A full backup, tested by restoring at least one file (Chapter 6, *Backing Up Everything Before You Begin*).
- Your Windows product key or licence details noted, in case you ever return (Chapter 30 covers going back).
- The verified Mint USB installer from Chapters 7 and 8.
- A completed live-session checklist from Chapter 9, *Trying Linux Without Installing It*.
- Mains power for a laptop. An installation interrupted by a flat battery can leave the disk unbootable.
- An internet connection (optional but recommended).
- 30–60 minutes.

Mint 27's minimum requirements are 2 GB RAM, 20 GB of disk space and a 1024 × 768 screen, on a 64-bit processor. For a comfortable experience I recommend at least 4 GB RAM and a 50 GB or larger SSD; that is my guidance, not an official figure.

> **⚠ DATA LOSS WARNING** — A whole-disk installation permanently deletes every file, program and partition on the disk you choose, including Windows and any recovery partition supplied by the manufacturer. There is no undo. Do not continue until you have a tested backup stored on a separate device that will be disconnected during installation.

[DIAGRAM DG-10-01: Installation road map – Boot USB → Boot menu → Live desktop → Installer (language, keyboard, codecs, disk, encryption, user, time zone) → Install → Reboot → First-boot tasks.]
*Figure 10.1 – The installation from start to finish.*

## 10.2 Booting from the USB installer

**Disconnect other drives first.** Unplug external hard drives, backup drives, memory cards and any USB stick other than the installer. If your desktop PC has a second internal disk you want to keep, consider disconnecting its data cable. The fewer disks the installer can see, the less chance of erasing the wrong one.

1. Shut the computer down fully (hold **Shift** while clicking **Shut down** in Windows).
2. Insert the Mint USB installer.
3. Switch on and tap the boot menu key. Common keys are **F12** (many Dell, Lenovo and Acer models), **F9** (many HP models) and **Esc** or **F8** (many ASUS models). Chapter 8 lists more; check your manual if none work.
4. Select the USB entry marked **UEFI**.

**Secure Boot can stay on.** Secure Boot is a firmware feature that only allows signed boot software to run, which blocks some types of malware that load before the operating system. Linux Mint boots with Secure Boot on, using a small first-stage loader called **shim** that is signed by Microsoft. There is no need to switch it off for a normal installation.

> **🔒 SECURITY WARNING** — Some online guides tell you to disable Secure Boot before installing Linux. Do not do this unless you hit a specific, documented problem that requires it. If you ever do disable it, note the reason and switch it back on in the firmware settings (usually on a **Security** or **Boot** tab) once the problem is solved.

## 10.3 The live boot menu

The USB drive opens a menu provided by GRUB, the boot loader Linux Mint uses. You have a few seconds before it starts the default entry automatically. Typical options are [VERIFY: Mint 27 stable]:

- **Start Linux Mint** – the normal choice.
- **Start Linux Mint (compatibility mode)** – starts with safer, more basic graphics and hardware settings. Use it if the normal option gives a black screen, a frozen logo or garbled display. This is common on some NVIDIA graphics cards and very new or very old hardware.
- **OEM install (for manufacturers)** – for people preparing computers to sell. Ignore it.
- **Memory test** – may only appear on legacy BIOS systems.

[SCREENSHOT SS-10-01: Linux Mint 27 live USB GRUB menu. Annotate: (1) normal start option, (2) compatibility mode option, (3) countdown timer if shown.]
*Figure 10.2 – The live boot menu. Use the arrow keys to move and* ***Enter*** *to select.*

Choose the normal option. After a short wait, the live desktop appears.

> **✔ BEGINNER TIP** — If you had to use compatibility mode, you can still install from it. After installation, the installed system will try normal graphics again; if that fails, see Chapter 29, *Solving Common Linux Problems*.

## 10.4 Starting the installer

1. Connect to Wi-Fi using the network icon in the panel. With a connection, the installer can set your time zone automatically and you can download updates sooner.
2. Double-click **Install Linux Mint** on the desktop [VERIFY: Mint 27 stable].
   *The installer window opens on its first screen.*

The screens below follow a typical order; the exact sequence in the stable release is [VERIFY: Mint 27 stable]. If yours appear in a different order, answer each one using the guidance here.

## 10.5 Language, keyboard and codecs

### 10.5.1 Language

Select **English (United Kingdom)** or your preferred language and click **Next** [VERIFY: Mint 27 stable]. This sets the language of menus and the formats for dates and currency.

[SCREENSHOT SS-10-02: Live-installer language screen with English (United Kingdom) selected. Annotate: (1) language list, (2) Next button.]
*Figure 10.3 – Choosing the installation language.*

### 10.5.2 Keyboard layout

Select **English (UK)** as the layout unless you use a different keyboard. Click in the test box and type **£**, **@**, **"** and **#**. If they appear where the keys are printed, the layout is right.

[SCREENSHOT SS-10-03: Keyboard layout screen with English (UK) layout and test field showing typed characters. Annotate: (1) layout list, (2) variant list, (3) test field.]
*Figure 10.4 – Test your keyboard layout before moving on.*

### 10.5.3 Multimedia codecs

A **codec** is software that encodes or decodes audio and video formats, such as MP3 or H.264 video. Some popular codecs are not included on the ISO image because of licensing or patent restrictions in some countries.

Ubiquity offered a checkbox to install them during installation. Whether live-installer offers the same option is [VERIFY: Mint 27 stable]. If it does, tick it. If it does not, do not worry: the Welcome screen offers to install codecs after first boot (Section 10.10).

## 10.6 Choosing the disk

This is the screen that matters most. Take your time.

The installer will offer an automatic installation that uses an entire disk, and a manual (custom) option for advanced partitioning. For a whole-disk install, choose the automatic option [VERIFY: Mint 27 stable – exact label for the erase-whole-disk option].

You must then select the disk. Disks are listed by device name and size, and often by model. **Identify your target disk by size and model, not by its position in the list.**

*Table 10.1 – Recognising disk names*

| Name pattern | Type of disk | Example |
|---|---|---|
| `nvme0n1` | NVMe SSD (internal, fast) | 512 GB Samsung SSD |
| `sda`, `sdb` | SATA SSD or hard drive, or a USB drive | 1 TB WD hard drive |
| `mmcblk0` | eMMC storage (cheap laptops) or SD card | 64 GB eMMC |

The installer USB stick will also appear, usually as `sda` or `sdb`, around 8–64 GB. Never select it.

If you are unsure, open a terminal from the live desktop (**Ctrl**+**Alt**+**T**) and run:

```bash
lsblk -o NAME,SIZE,MODEL,TRAN
```

`TRAN` shows the transport: `nvme`, `sata` or `usb`. Your USB installer will show `usb`.

*Example output (yours will differ):*

```text
NAME          SIZE MODEL                  TRAN
sda          28.9G SanDisk Ultra          usb
nvme0n1     476.9G SAMSUNG MZVLB512HBJQ   nvme
├─nvme0n1p1   260M
├─nvme0n1p2    16M
├─nvme0n1p3 475.6G
└─nvme0n1p4     1G
```

[SCREENSHOT SS-10-04: Live-installer disk selection screen with the internal NVMe disk selected. Annotate: (1) automatic/whole-disk option, (2) disk list showing size and model, (3) USB installer entry – do not select, (4) Next button.]
*Figure 10.5 – Selecting the disk. Check the size and model against the* `lsblk` *output.*

> **⚠ DATA LOSS WARNING** — The next confirmation erases the selected disk completely. Check three things before you continue: the size matches your internal disk; the model is not your USB stick or backup drive; and your backup drive is unplugged. If anything is unclear, click **Back** or close the installer. Nothing has been written yet.

## 10.7 Encryption

**Full-disk encryption** scrambles everything on the disk so that it is unreadable without a passphrase. Linux uses a system called **LUKS** (Linux Unified Key Setup). With encryption on, you type the passphrase every time the computer starts, before Linux loads.

**Use encryption if** the computer is a laptop that leaves the house, holds client or business data, or would cause you real harm if stolen. Under UK data protection law, small businesses handling personal data should take the security of portable devices seriously, and encryption is the usual answer.

**Think twice if** you are likely to forget the passphrase, or the computer is a family desktop that never leaves the house.

The installer's encryption option may appear on the disk screen or as a separate step, and may be combined with **LVM** (Logical Volume Manager, a flexible way of dividing a disk) [VERIFY: Mint 27 stable – how live-installer presents encryption and LVM]. Tick the encryption option if you want it, then enter the passphrase twice.

> **🔒 SECURITY WARNING** — If you forget the LUKS passphrase, your data cannot be recovered by you, by Linux Mint or by a repair shop. There is no reset email and no back door. Write the passphrase down and store it somewhere safe and separate from the laptop, such as a password manager on another device or a sealed envelope at home. Choose a passphrase of at least four unrelated words.

[SCREENSHOT SS-10-05: Live-installer encryption option with passphrase fields. Annotate: (1) encryption checkbox, (2) passphrase and confirm fields, (3) LVM option if shown.]
*Figure 10.6 – Turning on full-disk encryption. The passphrase is asked for at every start-up.*

> **⚙ TECHNICAL NOTE** — Encryption has a small processing cost. Modern processors with AES acceleration handle it without noticeable slowdown in everyday use. On very old or low-powered processors the effect may be more noticeable.

## 10.8 User account and time zone

### 10.8.1 Your account

You will be asked for [VERIFY: Mint 27 stable – field labels]:

- **Your name** – your full name, shown on the login screen.
- **Computer name** – how the computer appears on your home network, for example `kitchen-laptop`. Use letters, numbers and hyphens only.
- **Username** – a short lower-case name, for example `sarah`. This becomes the name of your home folder (`/home/sarah`).
- **Password**, entered twice. This is also your **administrator password**: you type it whenever you install software or change system settings.

You may also see a choice between logging in automatically and requiring a password.

- **Automatic login** starts straight to the desktop. Convenient for a desktop PC in a home where everyone shares it.
- **Require my password** is the safer choice for any laptop and for anyone sharing the house with people who should not see their files.

> **🔒 SECURITY WARNING** — Automatic login means anyone who switches on the computer reaches your files, email and saved browser passwords. If you choose it, you can switch to requiring a password later under **Menu ▸ Administration ▸ Login Window** [VERIFY: Mint 27 stable]. Full-disk encryption still protects the data when the computer is switched off.

[SCREENSHOT SS-10-06: Live-installer user account screen filled in with example details. Annotate: (1) name, (2) computer name, (3) username, (4) password fields, (5) login choice.]
*Figure 10.7 – Creating your user account. Write the password down until you know it by heart.*

### 10.8.2 Time zone

Click your location on the map or choose **London** (or your city) from the list. With an internet connection this may be pre-selected. Correct time matters: secure websites and updates can fail if the clock is badly wrong.

## 10.9 Installing

You will see a summary screen listing the disk, encryption choice, language and user. Read it.

> **⚠ DATA LOSS WARNING** — Clicking the final install button begins writing to the disk immediately. From this point, the old contents of the selected disk are gone, even if you cancel.

1. Click the install button [VERIFY: Mint 27 stable].
   *A progress bar appears. Copying usually takes 10–30 minutes depending on the USB stick and disk speed.*
2. Leave the computer alone. Do not close the lid or unplug power.
3. When the installer reports that installation is complete, choose to restart.
4. When prompted, remove the USB drive and press **Enter**. If there is no prompt, remove it as soon as the screen goes black.

[SCREENSHOT SS-10-07: Installation progress screen part-way through. Annotate: (1) progress bar, (2) current task text.]
*Figure 10.8 – Installation in progress. This is a good time to make a cup of tea.*

> **[TESTING PLACEHOLDER HT-10-1]** Whole-disk install of Mint 27 stable on the author's test laptop. Record make/model, CPU, RAM, storage, firmware mode, Secure Boot state, encryption on/off, actual screen order and labels, and elapsed installation time. *Author: update all [VERIFY: Mint 27 stable] tags in this chapter from this run. Do not publish this box.*

## 10.10 First boot

If you chose encryption, a passphrase prompt appears first. Type it and press **Enter**. Then the login screen appears (unless you chose automatic login). Sign in with your password.

**Check that it worked:** the Cinnamon desktop loads from the internal disk with the USB drive removed, and the Welcome screen appears.

### 10.10.1 The Welcome screen

The Welcome screen opens automatically on first login. Its **First Steps** section links to the most important setup tools [VERIFY: Mint 27 stable]. Work through them in this order:

1. **Multimedia codecs** – click to install if you did not do so during installation. You will be asked for your password.
2. **Update Manager** – install the first updates (Section 10.10.2).
3. **Driver Manager** – check for recommended drivers (Section 10.10.3).
4. **System snapshots** – set up Timeshift (Section 10.10.4).

Untick the option to show the Welcome screen at start-up once you have finished; you can reopen it from the menu.

[SCREENSHOT SS-10-08: Linux Mint 27 Welcome screen, First Steps section. Annotate: (1) codecs, (2) Driver Manager, (3) Update Manager, (4) System Snapshots, (5) show-at-startup checkbox.]
*Figure 10.9 – The Welcome screen gathers first-boot tasks in one place.*

### 10.10.2 First updates

1. Open **Menu ▸ Administration ▸ Update Manager**, or click the shield icon in the panel.
2. If asked to choose an update policy or local mirror, accept the defaults or choose a UK mirror when offered.
3. Click **Install Updates** and enter your password.
4. Restart if prompted.

The terminal route does the same job:

```bash
sudo apt update
sudo apt upgrade
```

Chapter 25, *Security, Privacy and System Updates*, explains updates in full.

### 10.10.3 Driver Manager

Open **Menu ▸ Administration ▸ Driver Manager**. If it recommends a driver, such as a proprietary NVIDIA graphics driver or processor microcode, select the recommended option and click **Apply Changes**. Restart afterwards.

If Secure Boot is on and you install a third-party driver such as NVIDIA's, you may be asked to create a one-time password for **MOK** (Machine Owner Key) enrolment. On the next restart a blue MOK Manager screen appears: choose **Enroll MOK**, then enter that password. This allows the driver to load while Secure Boot stays on.

[SCREENSHOT SS-10-09: Driver Manager showing a recommended NVIDIA driver selected. Annotate: (1) recommended driver, (2) Apply Changes button.]
*Figure 10.10 – Driver Manager marks the safest choice as "recommended".*

### 10.10.4 Timeshift

**Timeshift** takes snapshots of the system files so you can roll back if an update or change breaks something. It does not back up your personal files by default, so it is not a replacement for the backups in Chapter 6.

1. Open **Menu ▸ Administration ▸ Timeshift**. Update Manager may also prompt you to set it up.
2. Choose **RSYNC** as the snapshot type.
3. Choose the internal disk as the location.
4. Accept a modest schedule, such as daily snapshots keeping five, and boot snapshots keeping three.
5. Leave home folders excluded.
6. Click **Create** to take a first snapshot now.

**Check that it worked:** the snapshot appears in the Timeshift list with today's date.

Chapter 26, *Backups and Disaster Recovery*, explains the difference between snapshots and backups.

## 10.11 Common mistakes

- **Erasing the backup drive.** Always unplug it before starting.
- **Choosing the disk by its position in the list.** Use size and model.
- **Disabling Secure Boot unnecessarily.** Mint works with it on.
- **Losing the encryption passphrase.** It cannot be recovered.
- **Skipping updates and Driver Manager.** First-boot problems with graphics or Wi-Fi are often solved here.
- **Treating Timeshift as a backup of personal files.** It is not.

## 10.12 Sidebar: Installing Mint 22.3 with Ubiquity

If you are installing Linux Mint 22.3 "Zena" (supported until April 2029) rather than Mint 27, the installer is Ubiquity, and the screens differ:

1. Double-click **Install Linux Mint** on the live desktop.
2. Choose language, then keyboard layout.
3. Tick **Install multimedia codecs**.
4. On the **Installation type** screen, choose **Erase disk and install Linux Mint**. Click **Advanced features** to turn on LVM and encryption.
5. Select the target disk from the drop-down list, checking size and model as in Section 10.6.
6. Click **Install Now** and confirm the partition changes.
7. Choose your time zone, then create your user account.

> **⚠ DATA LOSS WARNING** — In Ubiquity, clicking **Install Now** and then **Continue** on the confirmation dialog erases the disk immediately.

Mint 22.3 can later be upgraded to Mint 27 using the upgrade path provided by the Mint team. First-boot tasks are the same as in Section 10.10.

## 10.13 Troubleshooting

*Table 10.2 – Installation problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| Installer does not list the internal disk | Intel RST/RAID mode set in firmware | See Chapter 29; check storage mode setting (back up first) |
| Black screen after first boot | Graphics driver | Restart, choose recovery or compatibility option; then Driver Manager |
| Computer boots back into the USB | USB left in, boot order | Remove USB; set internal disk first in firmware |
| "Verification failed" or blue MOK screen | Secure Boot key enrolment | Choose **Enroll MOK** and enter the password you set |
| Installation stops with an error | Bad USB write or failing disk | Re-verify ISO, rewrite USB, check disk health |

## 10.14 Chapter summary

- A whole-disk install erases everything on the selected disk; back up, unplug other drives and identify the disk by size and model.
- Secure Boot can stay on: Mint boots through a Microsoft-signed shim.
- Use compatibility mode if the normal boot option gives a black or garbled screen.
- LUKS full-disk encryption protects a stolen laptop, but a forgotten passphrase means permanent data loss.
- After first boot, install codecs and updates, check Driver Manager and set up Timeshift.
- Mint 27's live-installer is new; confirm screen labels against the stable release.

## 10.15 Practical exercises

1. Before installing, run `lsblk -o NAME,SIZE,MODEL,TRAN` in a live session and write down the name, size and model of your internal disk.
2. Write a four-word passphrase on paper and decide where you would store it safely.
3. After installing, open Update Manager and install all available updates.
4. Open Driver Manager and record whether any drivers were recommended.
5. Create a manual Timeshift snapshot and give it the comment "Fresh install".

## 10.16 Key terminology

- **live-installer** – Linux Mint's own installer, used from Mint 27 (and previously in LMDE).
- **Ubiquity** – the installer used by Mint up to 22.3, inherited from Ubuntu.
- **Secure Boot** – a firmware feature that allows only signed boot software to run.
- **shim** – a small, Microsoft-signed boot loader that lets Linux start with Secure Boot on.
- **Compatibility mode** – a boot option using basic graphics and hardware settings.
- **Codec** – software that encodes or decodes audio or video formats.
- **LUKS** – the standard system for full-disk encryption on Linux.
- **LVM** – Logical Volume Manager, a flexible layer for dividing disk space.
- **MOK** – Machine Owner Key, used to approve third-party drivers under Secure Boot.
- **Timeshift** – Mint's tool for system snapshots.
