# Chapter 26 – Backups and Disaster Recovery

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain the difference between a system snapshot and a personal file backup.
> - Set up Timeshift with a sensible snapshot type, location and schedule.
> - Restore a Timeshift snapshot from the desktop and from a live USB session.
> - Back up personal files with Déjà Dup, a simple copy or `rsync`.
> - Plan off-site and network backups and practise restoring from them.
> - Create and look after recovery media.

## 26.1 Snapshots are not backups

In Chapter 6, *Backing Up Everything Before You Begin*, you protected your Windows files before installing Linux. This chapter sets up the ongoing protection for your new system. It starts with the single most common misunderstanding.

> **ℹ IMPORTANT** — **Timeshift snapshots are NOT backups of your personal files.** By default Timeshift excludes your home folder — your documents, photos, email and browser data. Snapshots are also usually stored on the same disk as the system, so if that disk fails or the laptop is stolen, the snapshots go with it. Timeshift protects the *operating system*. You need a separate backup for your *files*.

Think of it as two jobs:

- **System snapshot** – a copy of the operating system files (programs, settings in `/etc`, the kernel) at a point in time. It lets you undo a bad update or a broken driver. Linux Mint uses **Timeshift**.
- **File backup** – a copy of your personal data on a separate device, ideally including one copy somewhere else entirely. Tools include Déjà Dup, a manual copy, or `rsync`.

[DIAGRAM DG-26-01: Two protection layers – Timeshift snapshot covering system files (/, /etc, /usr) on internal disk vs file backup covering /home copied to external drive and off-site/cloud.]
*Figure 26.1 – Timeshift and file backups protect different things. You need both.*

## 26.2 Setting up Timeshift

Prerequisites: an administrator account; ideally a second internal drive or an external drive formatted with a Linux filesystem (ext4) for snapshots.

### RSYNC or BTRFS?

Timeshift offers two snapshot types:

- **RSYNC** – copies system files and then uses hard links so unchanged files take no extra space. Works on the standard **ext4** filesystem that Mint uses by default.
- **BTRFS** – uses the snapshot feature of the Btrfs filesystem. Very fast, but only works if Mint was installed on Btrfs with the expected subvolume layout.

If you accepted the installer defaults, your system is on ext4 and you should choose **RSYNC**.

### Running the setup wizard

1. Open **Menu ▸ Administration ▸ Timeshift** and enter your password. *The Setup Wizard starts on first run.*
2. **Snapshot Type:** choose **RSYNC**.
3. **Snapshot Location:** select the drive to hold snapshots. Choose a second drive if you have one; the internal disk is acceptable if not, as long as you understand it does not survive disk failure.
4. **Snapshot Levels (schedule):** a sensible starting point is **Daily** keeping 5 and **Weekly** keeping 3, plus **Boot** keeping 3 if you change things often.
5. **User Home Directories:** leave both users set to **Exclude All**. Your files belong in the file backup.
6. Click **Finish**, then **Create** to take the first snapshot now.

[SCREENSHOT SS-26-01: Timeshift Setup Wizard – Snapshot Type page. Annotate: (1) RSYNC selected, (2) BTRFS option, (3) Next button.]
*Figure 26.2 – On a default ext4 installation, choose RSYNC.*

[SCREENSHOT SS-26-02: Timeshift Setup Wizard – Snapshot Location page listing internal and external drives. Annotate: (1) external drive selected, (2) free space column.]
*Figure 26.3 – A separate drive is the better snapshot location.*

[SCREENSHOT SS-26-03: Timeshift Setup Wizard – Schedule page. Annotate: (1) Daily 5, (2) Weekly 3, (3) Boot option.]
*Figure 26.4 – A modest schedule balances protection against disk space.*

> **⚙ TECHNICAL NOTE** — Scheduled snapshots only run if the snapshot drive is connected. If you use an external drive, either leave it attached or take a manual snapshot (**Create**) before installing updates or drivers.

**Check that it worked:** the main Timeshift window lists your snapshot with a date, time and tag (O for on-demand, D for daily, and so on).

[SCREENSHOT SS-26-04: Timeshift main window with several snapshots listed. Annotate: (1) Create, (2) Restore, (3) snapshot tags column, (4) snapshot location and free space in status bar.]
*Figure 26.5 – Timeshift's main window. Take an on-demand snapshot before any risky change.*

## 26.3 Restoring with Timeshift

### From the desktop

If Mint still starts but an update has caused problems:

1. Save your work and close other applications.
2. Open **Timeshift**, select a snapshot from before the problem, and click **Restore**.
3. Leave the target device as your current system disk and accept the default options.
4. Click **Next** through the dry-run summary, then confirm. *The computer restarts when the restore finishes.*

Your personal files in `/home` are not changed, because they were excluded.

### From a live USB when Mint will not start

> **⚠ DATA LOSS WARNING** — In the live session, Timeshift asks which disk to restore *to*. Choosing the wrong target overwrites that disk's system files. Check disk names and sizes carefully (see Section 26.6 on labelling), and if you dual-boot, make sure you are not selecting the Windows partition.

1. Boot from your Mint USB installer and choose to start the live session.
2. Open **Timeshift** from the menu. [VERIFY: Mint 27 stable – confirm Timeshift is included in the live session; if not, install it in the live session with `sudo apt install timeshift`.]
3. When asked, select the drive that holds your snapshots.
4. Select a snapshot and click **Restore**.
5. Set **Target Device** for `/` to your Mint system partition — not the snapshot drive and not Windows.
6. Review the summary, confirm, and restart without the USB drive when finished.

[SCREENSHOT SS-26-05: Timeshift restore in live session – Select Target Device page. Annotate: (1) target device dropdown for /, (2) disk size and label, (3) warning to check carefully.]
*Figure 26.6 – The most important decision when restoring from a live session: the target device.*

**Check that it worked:** Mint starts normally and the problem has gone. Install updates again cautiously, one group at a time.

## 26.4 Personal file backups

### Linux Mint Backup Tool

Mint has included its own **Backup Tool** (`mintbackup`), which saves your home folder to a chosen location and can also save a list of installed software. [VERIFY: Mint 27 stable – confirm Backup Tool is still included and how it is named in the menu.] It suits a one-off copy, such as before reinstalling. It does not schedule backups.

### Déjà Dup (Backups)

**Déjà Dup**, shown as **Backups**, is the better choice for regular, automatic file backups. Install it from **Software Manager** (search for *Déjà Dup*) if it is not already present.

1. Open **Backups** and click **Create My First Backup**.
2. Choose folders to back up (your home folder is the default) and folders to ignore, such as **Downloads** or the **Trash**.
3. Choose a storage location: an external drive, a network folder, or a supported cloud service.
4. Choose **Encrypt backup** and set a password. Store this password in your password manager *and* on paper.
5. Click **Back Up**. *The first backup takes the longest.*
6. In **Preferences**, switch on **Back Up Automatically** and choose how often and how long to keep old backups.

[SCREENSHOT SS-26-06: Déjà Dup Preferences – automatic backup switch, frequency and keep period. Annotate: (1) Back Up Automatically, (2) frequency, (3) keep duration, (4) storage location.]
*Figure 26.7 – Automatic, encrypted backups with Déjà Dup.*

> **⚠ DATA LOSS WARNING** — An encrypted backup is useless if you lose its password. There is no recovery. Record it somewhere you will still have access to if this computer is lost.

**Check that it worked:** open **Backups ▸ Restore**, browse to a file, and restore it to a different folder. Open the restored file.

### A simple copy to an external drive

Dragging your **Documents**, **Pictures** and other folders to an external drive in the **Files** manager is a valid backup, especially for beginners. Its weaknesses: you must remember to do it, and it keeps only one version.

### rsync basics

> **⛭ ADVANCED PROCEDURE** — `rsync` copies only files that have changed, which makes repeated backups fast. Prerequisite: comfort with the terminal (Chapter 21, *Learning the Linux Terminal*). Risk: a mistyped path can copy to the wrong place; adding `--delete` (not shown) removes files from the destination.

Always run with `--dry-run` first. It shows what *would* happen without copying anything:

```bash
rsync -av --dry-run ~/Documents/ /media/$USER/BACKUP/Documents/
```

If the list looks right, run it again without `--dry-run`:

```bash
rsync -av ~/Documents/ /media/$USER/BACKUP/Documents/
```

The trailing `/` on the source means "the contents of this folder". Replace `BACKUP` with your drive's name as shown in **Files**.

## 26.5 Network and off-site backups

An off-site copy protects against fire, flood and theft.

- **NAS (network-attached storage)** – a small file server at home. Connect in **Files** using **Other Locations** and an `smb://` address (see Chapter 24, *Networking and File Sharing*), then point Déjà Dup at it. A NAS in the same house is not off-site.
- **Nextcloud** – a self-hosted or provider-hosted file-sync service with a Linux desktop client. Sync is not the same as backup: a deleted or encrypted file can sync its damage across devices, so check that version history is enabled.
- **Cloud storage via rclone** – `rclone` is a command-line tool that copies files to many cloud services, including Backblaze B2, and can encrypt them before upload. It is powerful but terminal-based.

```bash
sudo apt install rclone
```

> **🔒 SECURITY WARNING** — Encrypt any backup stored off-site or in the cloud, using Déjà Dup's encryption or rclone's encryption feature. Unencrypted cloud copies can be read by anyone who gains access to the account.

This book does not recommend a particular cloud provider. Compare price, location of data (UK/EU data protection may matter to you), and whether the service offers a Linux client or rclone support.

## 26.6 Restore drills and recovery media

A backup you have never restored is a hope, not a plan.

### Drill 1: restoring personal files

Monthly, restore one or two files from each backup to a test folder and open them. Note the date in your backup worksheet.

### Drill 2: restoring the operating system

You have two routes:

1. **Timeshift restore** – fastest when snapshots exist (Section 26.3).
2. **Reinstall and restore home** – when the disk has failed or Timeshift is unavailable: install Mint fresh (Chapter 10, *Installing Linux Mint*), then restore your home folder from Déjà Dup and reinstall your applications.

> **✔ BEGINNER TIP** — Keep a short text file in your backups listing the applications you use and any special settings. It makes route 2 much quicker.

### Creating recovery media

Keep a Mint USB installer permanently. Write it with **Menu ▸ Accessories ▸ USB Image Writer** (or the tools in Chapter 8, *Creating a Bootable Linux USB Drive*).

> **⚠ DATA LOSS WARNING** — Writing an ISO image erases the USB drive completely. Select the correct drive in USB Image Writer.

Label it physically with the Mint version and date, and refresh it when you upgrade to a new Mint release. Label backup drives too ("BACKUP-A", "BACKUP-B") so you never mistake one for the system disk when restoring.

[SCREENSHOT SS-26-07: USB Image Writer with ISO selected and USB drive chosen. Annotate: (1) ISO image, (2) target USB drive, (3) Write button.]
*Figure 26.8 – Keep a labelled Mint USB installer with your backup drives.*

## 26.7 The 3-2-1 rule, retention and a backup worksheet

The **3-2-1 rule**: keep three copies of important data, on two different types of media, with one copy off-site. For a home user this might be the computer itself, an external drive backed up weekly with Déjà Dup, and an encrypted cloud copy via rclone.

**Retention** is how long you keep old versions. Keep enough history to recover from a mistake you notice late — several weeks at least. Ransomware or accidental deletion may go unnoticed for days.

*Table 26.1 – Backup plan worksheet (fill in for your own computer)*

| What | Tool | Where stored | How often | Last tested |
|---|---|---|---|---|
| System (OS) | Timeshift (RSYNC) | | Daily / weekly | |
| Home folder | Déjà Dup (encrypted) | External drive | | |
| Off-site copy | rclone / cloud / NAS elsewhere | | | |
| Recovery USB | USB Image Writer | Drawer with backup drives | On each Mint upgrade | |
| Passwords for backups | Password manager + paper | | — | |

## 26.8 Common mistakes

- **Relying on Timeshift alone.** It does not protect your personal files by default.
- **Keeping snapshots and backups on the same disk as the system.**
- **Never testing a restore.**
- **Forgetting the encryption password** for Déjà Dup or rclone.
- **Choosing the wrong target disk** when restoring from a live session.
- **Treating file sync as backup.** Sync replicates deletions.

## 26.9 Troubleshooting

*Table 26.2 – Backup troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Timeshift says "not enough space" | Too many snapshots or small drive | Reduce snapshot counts or choose a larger drive |
| Scheduled snapshots missing | External drive not connected at scheduled time | Leave drive attached or create snapshots manually |
| Déjà Dup cannot find the backup drive | Drive name changed or not mounted | Open it in Files first, then retry |
| Restored system still broken | Problem predates snapshot, or is in home settings | Try an older snapshot; see Chapter 29 |

## 26.10 Chapter summary

Timeshift snapshots protect the operating system, not your personal files, and usually live on the same disk. Set Timeshift up with RSYNC on ext4, store snapshots on another drive if possible, and know how to restore from the desktop and from a live USB — checking the target disk carefully. Back up personal files separately with Déjà Dup (encrypted and scheduled), a simple copy or `rsync`. Add an encrypted off-site copy to meet the 3-2-1 rule, keep a labelled recovery USB, and practise restores regularly.

## 26.11 Practical exercises

1. Set up Timeshift and create an on-demand snapshot.
2. Install Déjà Dup, run an encrypted backup to an external drive and enable automatic backups.
3. Restore one file from Déjà Dup into a test folder and open it.
4. Run the `rsync --dry-run` example against a practice folder and read the output.
5. Write and label a Mint USB installer.
6. Complete Table 26.1.

## 26.12 Key terminology

- **Snapshot** – a point-in-time copy of system files used to roll back changes.
- **Timeshift** – Mint's system snapshot tool.
- **RSYNC / BTRFS (Timeshift modes)** – snapshot methods for ext4 and Btrfs filesystems respectively.
- **Déjà Dup** – a backup application for personal files with scheduling and encryption.
- **rsync** – a command-line tool that copies only changed files.
- **rclone** – a command-line tool for copying files to cloud storage.
- **NAS** – network-attached storage; a file server on your home network.
- **Retention** – how long old backup versions are kept.
- **3-2-1 rule** – three copies, two media types, one off-site.
