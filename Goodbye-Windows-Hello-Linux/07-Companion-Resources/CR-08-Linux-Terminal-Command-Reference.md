# CR-08 Linux Terminal Command Reference (Chapter 21)
*Goodbye Windows, Hello Linux — companion resource. © HTREASURE LTD. Free to print for personal use. Generated from the manuscript; see the book for full explanations.*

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

## Dangerous commands to recognise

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
