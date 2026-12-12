# Chapter 14 – Understanding Files and Folders

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Find your personal files in your Home folder and explain what each standard folder is for.
> - Describe the Linux folder tree and compare it with the C:\ drive on Windows.
> - Show hidden files and explain what "dot files" are.
> - Read file permissions and make a file executable, both in Nemo and in the terminal.
> - Choose the right filesystem (ext4, NTFS, exFAT or FAT32) for a USB drive.
> - Compress, search for and recover files.

Windows and Linux both store files in folders, but they organise the bigger picture differently. Once you understand the layout, Linux is in some ways simpler: there is one tree, and almost everything you own lives in one place.

## 14.1 Your Home folder

Every user has a **Home folder** at `/home/username` – if your username is `sam`, it is `/home/sam`. It is the equivalent of `C:\Users\Sam` on Windows. Nemo opens here by default and labels it **Home** in the sidebar.

Inside are the familiar folders: **Desktop**, **Documents**, **Downloads**, **Music**, **Pictures**, **Public**, **Templates** and **Videos**.

Two are less familiar:

- **Public** – files you place here can be shared with other users on your network, if you turn on sharing (Chapter 24, *Networking and File Sharing*).
- **Templates** – files here appear under Nemo's right-click **Create New Document** menu. Save a blank letterhead here and you can create a new letter from any folder.

[SCREENSHOT SS-14-01: Nemo showing /home/sam with the standard folders. Annotate: (1) Home in sidebar, (2) Documents, Downloads etc., (3) location bar showing /home/sam, (4) Templates folder.]
*Figure 14.1 – The Home folder. Everything you create normally lives here.*

> **✔ BEGINNER TIP** — The tilde symbol `~` is shorthand for your Home folder. `~/Documents` means `/home/sam/Documents`. You will see it in the terminal and in guides.

As an ordinary user you can create, change and delete anything inside your Home folder. Outside it, most files belong to the system and you need your password to change them. This one rule prevents a great deal of accidental damage.

## 14.2 The Linux folder tree

Windows gives each drive a letter: `C:\` for the system, `D:\` for a second disk, `E:\` for a USB stick. **Linux has no drive letters.** Everything hangs from a single starting point called the **root**, written as a forward slash: `/`. Other disks and USB drives appear as folders somewhere inside that tree. Attaching a disk to a folder like this is called **mounting** it.

[DIAGRAM DG-14-01: Linux filesystem hierarchy as a tree from "/" – branches: /home (→ /home/sam → Documents, Pictures…), /etc, /usr, /var, /tmp, /media (→ /media/sam/USB-STICK), /mnt, /boot, /dev. Side panel: Windows equivalent "C:\ → Users, Windows, Program Files; D:\, E:\".]
*Figure 14.2 – One tree from `/`, compared with Windows drive letters.*

*Table 14.1 – Main Linux folders and rough Windows equivalents*

| Folder | What it holds | Nearest Windows equivalent |
|---|---|---|
| `/` | The root of everything | `C:\` (but for all disks) |
| `/home` | Users' personal folders | `C:\Users` |
| `/etc` | System-wide settings files | Parts of the Registry |
| `/usr` | Installed programs and libraries | `C:\Program Files`, `C:\Windows` |
| `/var` | Changing data: logs, caches | `C:\ProgramData`, log folders |
| `/tmp` | Temporary files, cleared at restart | `%TEMP%` |
| `/media` | USB drives and discs, mounted automatically | Drive letters D:, E: … |
| `/mnt` | Disks mounted manually | No direct equivalent |
| `/boot` | Kernel and boot loader files | Hidden boot files |
| `/dev` | Devices represented as files | Device Manager |

The comparisons are approximate. You do not need to memorise them: day to day, you will rarely leave your Home folder.

> **⚙ TECHNICAL NOTE** — Linux paths use forward slashes (`/home/sam/Documents`), not backslashes. Names are **case-sensitive**: `Report.odt` and `report.odt` are two different files. This catches out Windows users, particularly when typing in the terminal.

## 14.3 Hidden files

A file or folder whose name begins with a full stop – such as `.config` or `.bashrc` – is **hidden**. These "dot files" mostly hold program settings. Your browser profile, for example, lives in a hidden folder in your Home folder.

To show hidden files in Nemo, press **Ctrl**+**H**, or choose **View ▸ Show Hidden Files**. Press **Ctrl**+**H** again to hide them.

[SCREENSHOT SS-14-02: Nemo Home folder with hidden files shown. Annotate: (1) .config folder, (2) .local folder, (3) View menu with Show Hidden Files ticked.]
*Figure 14.3 – Hidden files revealed with **Ctrl**+**H**.*

> **⚠ DATA LOSS WARNING** — Deleting or editing hidden folders such as `.config` or `.local` can erase program settings, saved passwords or email stored locally. Leave them alone unless a guide you trust tells you otherwise – and back them up first.

## 14.4 Permissions: who can do what

Every file and folder on Linux carries **permissions** that say who can read it, change it or run it. This is one reason Linux resists casual damage.

There are three groups of people:

- **Owner** – the user who owns the file (usually whoever created it).
- **Group** – a named set of users that can share access.
- **Others** – everyone else.

And three permissions:

- **Read (r)** – view the contents (for a folder: list what is inside).
- **Write (w)** – change or delete (for a folder: add or remove files).
- **Execute (x)** – run the file as a program (for a folder: open it).

### Viewing permissions in Nemo

1. Right-click a file and choose **Properties**.
2. Click the **Permissions** tab. *You see the owner, group and drop-down lists for each permission.*
3. Look for the checkbox **Allow executing file as program**.

[SCREENSHOT SS-14-03: Nemo Properties ▸ Permissions tab for a downloaded file. Annotate: (1) Owner and access, (2) Group, (3) Others, (4) "Allow executing file as program" checkbox.]
*Figure 14.4 – The Permissions tab in Nemo's Properties window.*

### Viewing permissions in the terminal

Open a terminal (**Ctrl**+**Alt**+**T**) and list a folder in long format:

```bash
ls -l ~/Documents
```

*Example output (yours will differ):*

```text
-rw-r--r-- 1 sam sam  24576 Dec  3 10:15 budget.ods
drwxr-xr-x 2 sam sam   4096 Dec  1 09:02 Letters
```

Read the first column from the left:

- The first character is the type: `-` for a file, `d` for a folder (directory).
- The next nine characters are three sets of `rwx`: owner, group, others. A dash means the permission is missing.

So `budget.ods` is readable and writable by `sam`, and readable only by everyone else. The two `sam` columns show the owner and the group.

[DIAGRAM DG-14-02: Breakdown of "-rw-r--r--" – type character, then owner rw-, group r--, others r--, with labels read/write/execute.]
*Figure 14.5 – Reading a permission string.*

### Why "make executable" exists

On Windows, a file ending `.exe` runs when you double-click it. On Linux, a file runs only if it has the execute permission, whatever its name. Downloaded programs (such as AppImages, Chapter 15) arrive *without* that permission, so a stray download cannot run itself.

To make a file executable, tick **Allow executing file as program** in Nemo, or use `chmod` (change mode):

```bash
chmod +x ~/Downloads/example-program.AppImage
```

`+x` adds execute permission; `-x` removes it.

> **🔒 SECURITY WARNING** — Making a file executable lets it run with your permissions – it could read, change or delete anything in your Home folder. Only do this for files from sources you trust. To undo it, untick the checkbox or run `chmod -x` on the file.

Avoid commands you see online such as `chmod 777`, which gives every user full control. It is almost never the right fix.

## 14.5 USB drives and filesystems

Plug in a USB drive and Mint mounts it automatically under `/media/username/` – for example `/media/sam/BACKUP`. It appears in Nemo's sidebar with an eject button. Always eject before unplugging, so any data still being written is finished.

A **filesystem** is the method a drive uses to organise files. The choice matters when you share a drive between Windows and Linux.

*Table 14.2 – Common filesystems compared*

| Filesystem | Linux | Windows | Largest single file | Best use |
|---|---|---|---|---|
| ext4 | Read/write (default) | Not without extra software | Very large (16 TiB with 4 KiB blocks) [VERIFY: ext4 maximum file size] | Linux system and Linux-only drives |
| NTFS | Read/write | Read/write (native) | Very large | Drives shared with Windows PCs |
| exFAT | Read/write | Read/write | Very large | USB sticks and cards used everywhere, including Macs and cameras |
| FAT32 | Read/write | Read/write | 4 GiB minus 1 byte | Old devices, car stereos, EFI System Partition |

For a USB stick you move between Windows and Linux, exFAT is usually the best choice. Use FAT32 only when a device demands it – its 4 GiB file limit stops large video files. **Menu ▸ Accessories ▸ USB Stick Formatter** and the **Disks** tool can format drives.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the drive. Copy anything you need off it first, and check the drive name twice before clicking **Format**.

> **ℹ IMPORTANT** — If a Windows drive appears read-only or refuses to open, Windows probably left it in a hibernated state through Fast Startup. Turn off Fast Startup in Windows and shut Windows down fully (see Chapter 11, *Keeping Windows and Linux Together*).

## 14.6 Network drives

To open a shared folder on another computer or a NAS (network-attached storage) box:

1. In Nemo, choose **File ▸ Connect to Server**.
2. Enter the address, for example `smb://192.168.1.20/Shared`. **SMB** is the file-sharing system Windows uses.
3. Enter the username and password for the share.

The share appears in the sidebar. Chapter 24 covers network sharing in full.

## 14.7 Compressed files

Mint's **Archive Manager** opens and creates compressed files. Double-click a `.zip`, `.tar.gz` or `.7z` file to browse it, or right-click it and choose **Extract Here**. To create an archive, right-click files and choose **Compress**, then pick a format.

[SCREENSHOT SS-14-04: Nemo right-click menu on a selection of files, showing "Compress…" and the Archive Manager compress dialog with format list. Annotate: (1) Compress, (2) format drop-down, (3) file name.]
*Figure 14.6 – Creating an archive from Nemo.*

- **.zip** – the safest choice for sharing with Windows users.
- **.tar.gz** – common on Linux; a `tar` bundle compressed with gzip.
- **.7z** – good compression; Windows users need 7-Zip or a recent Windows version to open it [VERIFY: Windows 11 native 7z support].

## 14.8 Searching for files

In Nemo, press **Ctrl**+**F** (or click the magnifying glass) and type part of a file name. The search covers the current folder and the folders inside it, so start from Home to search everything you own. You can add filters such as file type or date.

[SCREENSHOT SS-14-05: Nemo search bar in use from Home, with results. Annotate: (1) search box, (2) results with location column, (3) filter options.]
*Figure 14.7 – Searching from the Home folder with **Ctrl**+**F**.*

In the terminal, `find` searches by name:

```bash
find ~ -iname "*invoice*"
```

`~` means start in your Home folder; `-iname` matches the name while ignoring upper and lower case. Some people also install `locate` (provided by the `plocate` package), which searches a pre-built index and is much faster, but it is optional.

## 14.9 Recovering deleted files

Files you delete in Nemo go to the **Trash**, Linux's Recycle Bin. Open **Trash** in Nemo's sidebar, select the file and click **Restore**.

Files deleted with **Shift**+**Delete**, deleted in the terminal with `rm`, or deleted from many USB drives *skip the Trash*. Getting them back is difficult and often impossible.

> **⚠ DATA LOSS WARNING** — If you have deleted something important outside the Trash, **stop using that disk immediately**. Every new file written may overwrite the lost data. Shut down if the lost file was on your main disk.

> **⛭ ADVANCED PROCEDURE** — **TestDisk** (recovers lost partitions) and **PhotoRec** (recovers individual files by scanning raw data) are free tools in the `testdisk` package. Prerequisite: a second drive to save recovered files to – never recover onto the same disk. Risk: misusing TestDisk's partition-writing options can make matters worse. PhotoRec recovers files without their original names, so expect sorting work.

On solid-state drives (SSDs), recovery is unlikely to succeed. SSDs use a feature called **TRIM** to tell the drive which blocks are free, and the drive soon wipes them. The real answer is a backup (Chapter 26, *Backups and Disaster Recovery*).

## 14.10 Common mistakes

- **Looking for a C: drive.** Your files are in `/home/username`.
- **Ignoring case.** `Photos` and `photos` are different folders.
- **Using `chmod 777` to fix an error.** It weakens security and rarely fixes the real problem.
- **Formatting a shared stick as ext4.** Windows cannot read it; use exFAT.
- **Unplugging without ejecting.** You can lose or corrupt files.
- **Counting on undelete.** Back up instead.

## 14.11 Troubleshooting

*Table 14.3 – File and folder problems*

| Problem | What to do |
|---|---|
| Downloaded program will not run | Make it executable (Section 14.4) |
| Windows drive read-only | Disable Windows Fast Startup; shut Windows down fully |
| "Permission denied" outside Home | System file – needs administrator rights; ask whether you really need to change it |
| USB drive not appearing | Try another port; check **Disks**; Chapter 29 |
| Can't find a settings folder | Press **Ctrl**+**H** to show hidden files |

## 14.12 Chapter summary

- Your files live in `/home/username`; `~` is shorthand for it.
- Linux has one folder tree starting at `/`, with no drive letters. Other drives are mounted as folders, USB drives under `/media/username`.
- Names starting with a full stop are hidden; **Ctrl**+**H** shows them.
- Permissions control reading, writing and executing for owner, group and others. Programs need execute permission to run.
- Use exFAT for drives shared with Windows; ext4 for Linux-only drives.
- The Trash is your safety net; outside it, recovery is hard, and on SSDs, unlikely.

## 14.13 Practical exercises

1. **Explore Home.** Open Nemo, type `/` in the location bar (**Ctrl**+**L**), then click back to Home. Note how Home sits inside `/home`.
2. **Hidden files.** Press **Ctrl**+**H** in Home, find `.config`, then hide them again.
3. **Permissions.** Create a practice folder called `Practice` in Home. Create a text file in it. Run `ls -l ~/Practice` and read the permissions.
4. **Make executable.** Tick **Allow executing file as program** on your practice file in Nemo. Run `ls -l ~/Practice` again and spot the `x`. Then untick it.
5. **Archive.** Compress the `Practice` folder as a `.zip`, and extract the zip into your Downloads folder. Then delete the extracted copy and restore it from the Trash.
6. **Search.** Use `find ~ -iname "*practice*"` and compare with a Nemo search.

## 14.14 Key terminology

- **exFAT** – a filesystem readable and writable by Windows, macOS and Linux, with no 4 GiB file limit.
- **ext4** – Linux Mint's default filesystem.
- **Hidden file** – a file whose name starts with a full stop.
- **Home folder** – your personal folder, `/home/username`.
- **Mount** – to attach a drive to a folder in the tree so its files can be used.
- **Permissions** – rules controlling read, write and execute access.
- **Root (`/`)** – the top of the Linux folder tree. (Not the same as the root *user*, covered in Chapter 21.)
- **TRIM** – an SSD feature that clears deleted blocks, making recovery unlikely.
