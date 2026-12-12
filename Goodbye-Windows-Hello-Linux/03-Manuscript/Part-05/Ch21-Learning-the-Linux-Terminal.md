# Chapter 21 – Learning the Linux Terminal

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Open the terminal and read the prompt.
> - Use Tab completion, command history, copy and paste, and **Ctrl**+**C** to work faster and more safely.
> - Move around, create, copy, move and delete files and folders inside a safe practice folder.
> - Check disk space, memory, running programs and hardware details from the command line.
> - Install, update and remove software with `apt`, and explain what `sudo` does.
> - Find help with `man` and `--help`, and recognise commands that can destroy data.

## 21.1 Why learn the terminal at all?

You can use Linux Mint every day without opening a terminal. The Software Manager, Update Manager and the settings tools cover almost everything a home user needs. There are still three good reasons to learn it:

- **Help from others.** Forum answers and support articles usually give terminal commands, because a command is the same on every desktop, while menus differ. Understanding what a command does lets you judge whether it is safe before you run it.
- **Diagnosis.** When something goes wrong, commands such as `df -h`, `free -h` and `lsusb` give you facts in seconds that would take several windows to find graphically.
- **Speed.** Some jobs — renaming dozens of files, searching inside documents, checking hardware — are quicker by typing.

The terminal is also where you can do the most damage with the fewest keystrokes. This chapter teaches you to work carefully, inside a practice folder, so that mistakes cost nothing.

> **ℹ IMPORTANT** — The Windows Command Prompt and PowerShell use different commands. `dir`, `copy` and `del` do not exist in Linux Mint's terminal. Do not mix the two.

## 21.2 Opening the terminal and reading the prompt

Press **Ctrl**+**Alt**+**T**. Alternatively, open **Menu** and type `terminal`, or click the terminal icon in the panel.

[SCREENSHOT SS-21-01: Linux Mint terminal window just opened, showing the prompt. Annotate: (1) username, (2) computer name, (3) ~ current folder, (4) $ symbol, (5) blinking cursor.]
*Figure 21.1 – A newly opened terminal waiting for a command.*

The text before the cursor is the **prompt**. It looks something like this:

```text
alex@mint-laptop:~$
```

*Table 21.1 – The parts of the prompt.*

| Part | Meaning |
|---|---|
| `alex` | Your username |
| `mint-laptop` | The computer's name (hostname) |
| `~` | The current folder; `~` is shorthand for your home folder, `/home/alex` |
| `$` | You are an ordinary user. A `#` means you are working as the all-powerful root user |

> **✔ BEGINNER TIP** — The command blocks in this book do **not** include the prompt. Type (or paste) only the command itself, then press **Enter**. Nothing happens until you press **Enter**.

A **command** is a program name, often followed by **options** (also called flags, such as `-l`) and **arguments** (what the command acts on, such as a file name). Linux is case-sensitive: `Documents` and `documents` are different folders.

## 21.3 Four habits that make the terminal friendlier

**Tab completion.** Type the first few letters of a command, file or folder and press **Tab**. The terminal finishes the name for you. If several names match, press **Tab** twice to list them. This saves typing and prevents spelling errors.

**History.** Press the **Up** arrow to bring back previous commands; **Down** moves forward again. Type `history` to see a numbered list.

**Stopping a command.** **Ctrl**+**C** cancels whatever is running and returns you to the prompt. It is your emergency stop.

**Copy and paste.** In the terminal, **Ctrl**+**C** means "stop", not "copy". Use **Ctrl**+**Shift**+**C** to copy selected text and **Ctrl**+**Shift**+**V** to paste. Right-click also offers **Copy** and **Paste**.

[SCREENSHOT SS-21-02: Terminal showing Tab completion listing several matches after pressing Tab twice. Annotate: (1) partially typed name, (2) list of possible matches.]
*Figure 21.2 – Pressing Tab twice lists every name that matches what you have typed.*

> **🔒 SECURITY WARNING** — Never paste a command copied from a website without reading it first. Some web pages hide extra text that only appears when pasted. Paste into a text editor such as Xed first if you are unsure.

## 21.4 Setting up your practice folder

All exercises in this chapter happen inside one folder, `~/terminal-practice`. If anything goes wrong, you can delete that folder and lose nothing of value.

1. Open the terminal.
2. Create the folder and move into it:

```bash
mkdir -p ~/terminal-practice
cd ~/terminal-practice
```

3. Create a few harmless sample files:

```bash
echo "The quick brown fox" > notes.txt
echo "Shopping: milk, bread, Fox's biscuits" > shopping.txt
mkdir -p projects/2026/letters
```

*`echo` prints text; the `>` symbol sends that text into a file, creating or overwriting it.*

**Check that it worked:** your prompt should now end in `~/terminal-practice$`.

## 21.5 Moving around

### pwd — where am I?

**Purpose:** prints the full path of the current folder ("print working directory").
**Syntax:** `pwd`

```bash
pwd
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice
```

**Beginner note:** run `pwd` before any command that deletes or moves files. It is the cheapest safety check there is.

### ls — what is here?

**Purpose:** lists files and folders.
**Syntax:** `ls [options] [folder]`. Useful options: `-l` long listing (permissions, owner, size, date); `-a` include hidden files (names starting with a dot); `-h` human-readable sizes (used with `-l`).

```bash
ls -lah
```

*Example output (yours will differ):*

```text
total 20K
drwxrwxr-x  3 alex alex 4.0K Dec 12 10:02 .
drwxr-x--- 18 alex alex 4.0K Dec 12 10:01 ..
-rw-rw-r--  1 alex alex   20 Dec 12 10:02 notes.txt
drwxrwxr-x  3 alex alex 4.0K Dec 12 10:02 projects
-rw-rw-r--  1 alex alex   38 Dec 12 10:02 shopping.txt
```

**Beginner note:** a `d` at the start of a line means a folder. The `.` entry is the current folder and `..` is the folder above. Permissions are explained in Chapter 14, *Understanding Files and Folders*.

### cd — change folder

**Purpose:** moves you into another folder ("change directory").
**Syntax:** `cd folder`. Shortcuts: `cd ~` (or `cd` alone) goes home; `cd ..` goes up one level; `cd -` returns to the previous folder.

```bash
cd projects/2026
pwd
cd ..
cd -
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice/projects/2026
/home/alex/terminal-practice/projects/2026
```

**Beginner note:** `cd -` prints the folder it returns to. Folder names containing spaces need quotes: `cd "My Documents"`. Tab completion adds the necessary escaping for you.

## 21.6 Creating, copying, moving and deleting

Return to the practice folder first:

```bash
cd ~/terminal-practice
```

### mkdir — make a folder

**Purpose:** creates folders.
**Syntax:** `mkdir [-p] name`. `-p` creates any missing parent folders and does not complain if the folder already exists.

```bash
mkdir -p archive/old
ls
```

*Example output (yours will differ):*

```text
archive  notes.txt  projects  shopping.txt
```

**Beginner note:** silence usually means success in Linux.

### cp — copy

**Purpose:** copies files or folders.
**Syntax:** `cp [options] source destination`. `-r` copies a folder and everything in it; `-i` asks before overwriting an existing file.

```bash
cp -i notes.txt archive/
cp -r projects archive/
ls archive
```

*Example output (yours will differ):*

```text
notes.txt  old  projects
```

**Beginner note:** without `-i`, `cp` silently overwrites a file of the same name at the destination. Get into the habit of adding `-i`.

### mv — move or rename

**Purpose:** moves files or folders, or renames them.
**Syntax:** `mv [-i] source destination`. `-i` asks before overwriting.

```bash
mv -i shopping.txt groceries.txt
ls
```

*Example output (yours will differ):*

```text
archive  groceries.txt  notes.txt  projects
```

**Beginner note:** renaming is just moving a file to a new name in the same folder. Like `cp`, `mv` overwrites without asking unless you use `-i`.

### rm — remove

**Purpose:** deletes files, or folders with `-r`.
**Syntax:** `rm [options] name`. `-i` asks for confirmation for each item; `-r` deletes a folder and everything inside it.

> **⚠ DATA LOSS WARNING** — `rm` does **not** use the Recycle Bin (called the Trash in Mint). Deleted files are gone and normal tools cannot bring them back. Before using `rm`: run `pwd` to confirm where you are, run `ls` to see exactly what will be affected, and use `-i`. Never run `rm -rf` with `sudo`, and never point it at `/` (the whole system) or `~` (your entire home folder). A single stray space — `rm -rf ~ /letters` instead of `rm -rf ~/letters` — can wipe everything you own.

```bash
pwd
rm -i groceries.txt
rm -ri archive/old
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice
rm: remove regular file 'groceries.txt'? y
rm: remove directory 'archive/old'? y
```

**Beginner note:** answer `y` to confirm or `n` to skip. If you want deleted files to go to the Trash, delete them in the Nemo file manager instead.

## 21.7 Reading and searching

### cat — show a file's contents

**Purpose:** prints the contents of a text file.
**Syntax:** `cat file`

```bash
cat notes.txt
```

*Example output (yours will differ):*

```text
The quick brown fox
```

**Beginner note:** `cat` is for short text files. For long ones, use `less file` (press **q** to quit).

### grep — search inside files

**Purpose:** finds lines containing a word or pattern.
**Syntax:** `grep [options] pattern file`. `-i` ignores upper/lower case; `-r` searches every file in a folder and its subfolders.

```bash
echo "Fox's biscuits" > archive/list.txt
grep -i fox notes.txt
grep -ri fox .
```

*Example output (yours will differ):*

```text
The quick brown fox
./notes.txt:The quick brown fox
./archive/notes.txt:The quick brown fox
./archive/list.txt:Fox's biscuits
```

**Beginner note:** the `.` means "the current folder". `grep` is also useful for filtering another command's output, as you will see in Section 21.9.

### find — find files by name

**Purpose:** searches for files and folders by name (and many other properties).
**Syntax:** `find folder -name pattern`. `-name` is case-sensitive; `-iname` ignores case. Put patterns with wildcards in quotes.

```bash
find . -iname "*.txt"
```

*Example output (yours will differ):*

```text
./notes.txt
./archive/notes.txt
./archive/list.txt
```

**Beginner note:** `*` matches any characters. Searching from `/` scans the whole system and produces many "Permission denied" messages; start from `~` instead.

## 21.8 Checking your system

### df -h — free disk space

**Purpose:** shows used and free space on each mounted filesystem.
**Syntax:** `df -h` (`-h` = human-readable).

```bash
df -h
```

*Example output (yours will differ):*

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2  234G   41G  181G  19% /
/dev/nvme0n1p1  511M  6.1M  505M   2% /boot/efi
tmpfs           3.9G  2.1M  3.9G   1% /tmp
```

**Beginner note:** look at the line mounted on `/`. If `Use%` is above about 90%, see Chapter 28 for ways to free space.

### du -sh — size of a folder

**Purpose:** reports how much space a folder uses.
**Syntax:** `du -sh folder` (`-s` = summary total only; `-h` = human-readable).

```bash
du -sh ~/terminal-practice
```

*Example output (yours will differ):*

```text
36K	/home/alex/terminal-practice
```

**Beginner note:** `du -sh ~/*` shows every folder in your home, which quickly reveals what is filling the disk.

### free -h — memory

**Purpose:** shows RAM and swap use.
**Syntax:** `free -h`

```bash
free -h
```

*Example output (yours will differ):*

```text
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.3Gi       3.1Gi       312Mi       2.6Gi       5.3Gi
Swap:          2.0Gi          0B       2.0Gi
```

**Beginner note:** read the **available** column. Linux deliberately uses spare memory as cache, so a low "free" figure is normal.

### top — running programs

**Purpose:** shows a live, updating list of processes and how much processor and memory each uses.
**Syntax:** `top`. Press **q** to quit.

```bash
top
```

**Beginner note:** the busiest programs appear at the top. For a friendlier, colourful version, install `htop` (`sudo apt install htop`; it may already be present). The graphical equivalent is **Menu ▸ Administration ▸ System Monitor** [VERIFY: Mint 27 stable].

[SCREENSHOT SS-21-03: top running in the terminal. Annotate: (1) load and memory summary lines, (2) %CPU column, (3) %MEM column, (4) COMMAND column.]
*Figure 21.3 – `top` shows which programs are using your processor and memory. Press q to leave.*

### uname — kernel information

**Purpose:** shows details of the running Linux kernel.
**Syntax:** `uname -r` (kernel version only) or `uname -a` (everything).

```bash
uname -r
```

*Example output (yours will differ):*

```text
7.0.0-15-generic
```

**Beginner note:** support forums often ask for this. Copy it with **Ctrl**+**Shift**+**C**.

### lsblk — disks and partitions

**Purpose:** lists storage devices and their partitions.
**Syntax:** `lsblk`

```bash
lsblk
```

*Example output (yours will differ):*

```text
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
sda           8:0    1  29.3G  0 disk
└─sda1        8:1    1  29.3G  0 part /media/alex/USB
nvme0n1     259:0    0 238.5G  0 disk
├─nvme0n1p1 259:1    0   512M  0 part /boot/efi
└─nvme0n1p2 259:2    0   238G  0 part /
```

**Beginner note:** `RM 1` means removable. Always identify a USB stick here, by size, before any tool that writes to a disk.

### lspci and lsusb — hardware inside and plugged in

**Purpose:** `lspci` lists internal devices (graphics, Wi-Fi, network chips); `lsusb` lists USB devices.
**Syntax:** `lspci`, `lsusb`. Filter with `grep`, for example:

```bash
lspci | grep -i network
lsusb
```

*Example output (yours will differ):*

```text
02:00.0 Network controller: Intel Corporation Wi-Fi 6 AX201
Bus 001 Device 003: ID 046d:c52b Logitech, Inc. Unifying Receiver
```

**Beginner note:** the `|` (pipe) sends one command's output into another. The device names here are what you search for when a component does not work (see Chapter 29, *Solving Common Linux Problems*).

## 21.9 Installing software with apt — and what sudo means

### sudo — act as administrator

**Purpose:** runs a single command with administrator (root) rights.
**Syntax:** `sudo command`

When you use `sudo`, Mint asks for **your own** password. Traditionally nothing appears on screen as you type — no dots, no stars. Some newer systems show asterisks instead [VERIFY: Mint 27 stable]. Type the password and press **Enter**. Mint remembers it for a few minutes.

> **🔒 SECURITY WARNING** — `sudo` removes the safety barrier that stops ordinary programs changing the system. Follow the principle of **least privilege**: use `sudo` only when a command genuinely needs it (installing software, changing system files), and never run a command with `sudo` unless you understand what it does. "It said permission denied, so I added sudo" is how many systems get broken.

### apt — the package manager

**Purpose:** searches, installs, updates and removes software from Mint's repositories (see Chapter 15, *Installing and Removing Software*).

*Table 21.2 – Everyday apt commands.*

| Command | What it does | Needs sudo? |
|---|---|---|
| `apt search word` | Searches package names and descriptions | No |
| `apt show package` | Shows details of a package | No |
| `sudo apt update` | Refreshes the list of available packages | Yes |
| `sudo apt upgrade` | Installs available updates | Yes |
| `sudo apt install package` | Installs a package | Yes |
| `sudo apt remove package` | Removes a package (keeps its settings) | Yes |

```bash
apt search htop
sudo apt update
sudo apt install htop
```

*Example output (yours will differ):*

```text
Reading package lists... Done
Building dependency tree... Done
The following NEW packages will be installed:
  htop
Do you want to continue? [Y/n]
```

**Beginner note:** read what `apt` proposes before pressing **Y**, especially lists of packages to be **removed**. If a removal list looks large or includes things like `mint-meta-cinnamon` or `cinnamon`, press **n**.

> **⚙ TECHNICAL NOTE** — Ubuntu 26.04 replaced some long-standing core utilities with new Rust-based versions (`rust-coreutils`, `sudo-rs`). Whether Mint 27 keeps them is to be confirmed [VERIFY: Mint 27 stable]. Every command and option used in this chapter is standard and behaves the same either way.

## 21.10 Getting help: man and --help

Every command documents itself.

- `command --help` prints a short summary of options, for example `ls --help`.
- `man command` opens the full manual, for example `man cp`. Use the arrow keys to scroll, type `/word` to search, and press **q** to quit.

[SCREENSHOT SS-21-04: The man page for cp open in the terminal. Annotate: (1) NAME and SYNOPSIS sections, (2) option descriptions, (3) status line showing how to quit.]
*Figure 21.4 – A manual page. Press q to return to the prompt.*

## 21.11 Quick reference

*Table 21.3 – Commands covered in this chapter. A printable version appears in Appendix A.*

| Command | Purpose | Example |
|---|---|---|
| `pwd` | Show current folder | `pwd` |
| `ls -lah` | List all files with details | `ls -lah ~` |
| `cd` | Change folder | `cd ..`, `cd ~`, `cd -` |
| `mkdir -p` | Make folder(s) | `mkdir -p a/b/c` |
| `cp -ri` | Copy safely | `cp -i a.txt b.txt` |
| `mv -i` | Move or rename safely | `mv -i old.txt new.txt` |
| `rm -i` | Delete (no Trash) | `rm -i file.txt` |
| `cat` | Show a text file | `cat notes.txt` |
| `grep -ri` | Search inside files | `grep -ri word .` |
| `find -iname` | Find files by name | `find ~ -iname "*.pdf"` |
| `df -h` | Disk space | `df -h` |
| `du -sh` | Folder size | `du -sh ~/Videos` |
| `free -h` | Memory use | `free -h` |
| `top` | Running processes | `top` (q quits) |
| `uname -r` | Kernel version | `uname -r` |
| `lsblk` | Disks and partitions | `lsblk` |
| `lspci` / `lsusb` | Hardware lists | `lsusb` |
| `apt` | Manage software | `sudo apt update` |
| `sudo` | Run as administrator | `sudo apt upgrade` |
| `man` / `--help` | Documentation | `man ls` |

## 21.12 Dangerous commands to recognise

You do not need to use any of these. You need to **recognise** them, so that you stop and ask before running one that a stranger suggests.

*Table 21.4 – Commands that warrant extreme caution.*

| Pattern | Why it is dangerous |
|---|---|
| `rm -rf` (especially with `sudo`, `/` or `~`) | Deletes everything at the target without asking |
| `dd` | Copies raw data onto a disk; one wrong device name overwrites a whole drive |
| `mkfs` | Formats a partition, erasing its contents |
| `chmod -R 777` | Makes files writable by everyone; a serious security hole, especially on system folders |
| `curl … \| sh` or `wget … \| bash` | Downloads a script and runs it immediately, unseen |
| The "fork bomb" | A cryptic one-line string of colons and brackets that floods the system until it freezes |

> **🔒 SECURITY WARNING** — Legitimate projects sometimes provide `curl … | sh` installers. Prefer the Software Manager, Mint's repositories or Flathub. If you must use such a script, download it, read it, and only then run it.

## 21.13 Common mistakes

- **Pressing Ctrl+C to copy.** It stops the running command. Use **Ctrl**+**Shift**+**C**.
- **Forgetting case-sensitivity.** `cd documents` fails if the folder is `Documents`.
- **Adding `sudo` to fix "Permission denied" without thinking.** Find out why access was refused first.
- **Running `rm` from the wrong folder.** Always `pwd` and `ls` first.
- **Spaces in file names.** Use quotes or Tab completion.

## 21.14 Troubleshooting

*Table 21.5 – Quick fixes. Chapter 29 covers further problems.*

| Symptom | Likely cause and fix |
|---|---|
| `command not found` | Typing error, or the program is not installed. Check spelling; try `apt search`. |
| `No such file or directory` | Wrong folder or name. Run `pwd` and `ls`; use Tab completion. |
| `Permission denied` | You lack rights to that file. Check ownership with `ls -l` (Chapter 14) before considering `sudo`. |
| Terminal appears frozen | A command is still running or waiting for input. Press **Ctrl**+**C**. |
| Password "not typing" | Input is hidden for security. Type it and press **Enter**. |
| `Could not get lock /var/lib/dpkg/lock` | Update Manager or another install is running. Wait for it to finish. |

## 21.15 Chapter summary

The terminal is a precise tool, not a requirement. You learned to read the prompt, use Tab completion, history and the correct copy/paste shortcuts, and to stop a command with **Ctrl**+**C**. You practised the core file commands inside `~/terminal-practice`, checked disk, memory and hardware, and installed software with `apt`. Above all: `rm` has no Trash, `sudo` has no safety net, and you should never run a command you do not understand.

## 21.16 Practical exercises

Do all of these inside `~/terminal-practice`.

1. **Where am I?** Open a terminal, run `cd ~/terminal-practice` then `pwd`. *Expected: a path ending `/terminal-practice`.*
2. **Hidden files.** Run `ls` then `ls -a`. *Expected: the second listing also shows `.` and `..`.*
3. **Build and copy.** Run `mkdir -p test/one` and `cp -i notes.txt test/one/`. Then `ls test/one`. *Expected: `notes.txt`.*
4. **Rename.** Run `mv -i test/one/notes.txt test/one/fox.txt`, then `ls test/one`. *Expected: `fox.txt`.*
5. **Search.** Run `grep -ri quick .`. *Expected: at least two matching lines, including `./notes.txt`.*
6. **Find.** Run `find . -iname "FOX*"`. *Expected: `./test/one/fox.txt`.*
7. **System facts.** Run `df -h`, `free -h` and `uname -r`, and write down your free space on `/`, available memory and kernel version.
8. **Safe deletion.** Run `pwd`, then `rm -ri test`, answering `y` to each prompt. *Expected: `ls` no longer shows `test`.*
9. **Help.** Run `man ls`, search for `human` by typing `/human`, then press **q**.
10. **Tidy up (optional).** When finished with the chapter, delete the whole practice folder from Nemo so it goes to the Trash.

## 21.17 Key terminology

- **Terminal** — a window where you type commands as text.
- **Shell** — the program inside the terminal that interprets commands (Bash in Mint).
- **Prompt** — the text showing the shell is ready, ending in `$`.
- **Command, option, argument** — the program, its modifiers (such as `-l`) and what it acts on.
- **Home folder (`~`)** — your personal folder, `/home/username`.
- **Path** — the location of a file, such as `/home/alex/notes.txt`.
- **Pipe (`|`)** — sends one command's output into another command.
- **Root** — the all-powerful administrator account.
- **sudo** — runs one command with root rights after you enter your password.
- **Package / repository** — a bundle of software / the trusted online collection it comes from.
- **apt** — Mint's command-line package manager.
