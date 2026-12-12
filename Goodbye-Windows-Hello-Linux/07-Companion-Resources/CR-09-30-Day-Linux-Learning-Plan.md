# CR-09 Printable 30-Day Linux Learning Plan (Chapter 31)
*Goodbye Windows, Hello Linux — companion resource. © HTREASURE LTD. Free to print for personal use. Generated from the manuscript; see the book for full explanations.*

## 31.2 Week 1 – The desktop and settings

By day 7, opening programs, managing windows and changing settings should feel ordinary.

*Table 31.1 – Week 1 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 1 | Find your way round | Open the Menu, launch five applications from it, and pin three to the panel | You can start your three most-used apps from the panel | Ch 13 |
| 2 | Manage windows | Practise snapping windows to the edges, using workspaces and **Alt**+**Tab** | You can place two windows side by side without the mouse menu | Ch 13 |
| 3 | Install updates | Open Update Manager, read the update list and apply updates | Update Manager shows your system is up to date | Ch 25 |
| 4 | Adjust the display and sound | Set resolution, scaling, night light and the default sound output | Text is comfortable to read and sound plays from the right device | Ch 13 |
| 5 | Set up your hardware | Connect your printer, a USB drive and any Bluetooth devices | You have printed a test page and safely ejected the USB drive | Ch 23 |
| 6 | Learn the keyboard shortcuts | Use **Super** for the Menu, **Ctrl**+**Alt**+**T** for a terminal, **Ctrl**+**Alt**+**L** to lock | You can lock and unlock the screen and open a terminal from the keyboard | Ch 13 |
| 7 | Week 1 review | Re-do any day whose check you missed; write three things you like and three you do not | Your diary has a week 1 summary | – |


## 31.3 Week 2 – Software, files and office work

This week replaces your everyday Windows programs and makes your files feel at home.

*Table 31.2 – Week 2 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 8 | Install software safely | Install one program from Software Manager and remove another you do not need | You can explain the difference between a system package and a Flatpak | Ch 15 |
| 9 | Organise your files | In the file manager, create folders, bookmark two locations and show hidden files | You can find any document within 30 seconds | Ch 14 |
| 10 | Understand where things live | Explore `/home`, `/etc` and `/media` without changing anything | You can say where your files, settings and USB drives appear | Ch 14 |
| 11 | Work with documents | Open a Word file and a spreadsheet in LibreOffice and save copies in both Microsoft and open formats | A colleague or a Windows PC opens your saved file correctly | Ch 18 |
| 12 | Check your replacements | List the Windows programs you used last month and find a Linux equivalent or workaround for each | Every program on your list has a replacement, a web version, or a "not solved" note | Ch 16, 22 |
| 13 | Photos, music and video | Import photos, play a music file and a video | Your media plays and your photos are organised | Ch 19 |
| 14 | Week 2 review | List anything still missing and how much it matters to you | Your diary lists any unsolved software needs, ranked | – |

> **ℹ IMPORTANT** — Day 12 matters most. Record honestly any essential program with no workable replacement; one is reason enough to consider dual-boot on day 30.

## 31.4 Week 3 – The internet, terminal basics and security

This week covers staying safe and using the terminal for small jobs.

*Table 31.3 – Week 3 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 15 | Set up browsing and email | Sign in to your browser's sync, set up your email account and check your calendar | Bookmarks, passwords and mail are available in Linux | Ch 17 |
| 16 | Share files on your network | Connect to a shared folder or send a file to a phone with Warpinator | A file has moved between two devices | Ch 24 |
| 17 | First terminal session | Open a terminal and use `pwd`, `ls`, `cd` and `mkdir` in a practice folder | You can create and move into a folder by typing | Ch 21 |
| 18 | Terminal: files and help | Copy, move and rename practice files; read a manual page with `man ls` | You can explain what `cp`, `mv` and `man` do | Ch 21 |
| 19 | Updates from the terminal | Run `sudo apt update` and `apt list --upgradable` and compare with Update Manager | You understand what `sudo` does and when it asks for your password | Ch 21, 25 |
| 20 | Security check | Turn on the firewall, review automatic updates and check your screen-lock settings | The firewall is on and the screen locks when you are away | Ch 25 |
| 21 | Week 3 review | Repeat any terminal exercise that felt shaky | You can do days 17–19 without the book | – |

> **⚠ DATA LOSS WARNING** — Do your terminal practice only in a practice folder, as Chapter 21 shows. Never use `rm -r` outside it during these exercises.


## 31.5 Week 4 – Backups, troubleshooting, customising and review

The final week prepares you for problems and makes the system yours.

*Table 31.4 – Week 4 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 22 | Protect the system | Configure Timeshift and take a manual snapshot | A snapshot is listed in Timeshift with today's date | Ch 26 |
| 23 | Protect your files | Set up a file backup of your home folder to an external drive | Your files are copied to the external drive | Ch 26 |
| 24 | Test a restore | Restore one file from your backup to a different folder | The restored file opens correctly | Ch 26 |
| 25 | Read the logs | Run `journalctl -b -p err` and `inxi -Fxz`; save the output in your diary | You could post a well-formed help request | Ch 29 |
| 26 | Practise troubleshooting | Pick one problem from Chapter 29 and walk through its diagnostic steps (change nothing) | You can find the right section of Chapter 29 for a symptom | Ch 29 |
| 27 | Customise the look | Change the theme, wallpaper and panel layout | The desktop looks the way you want | Ch 27 |
| 28 | Tune performance | Review start-up applications and check memory use in System Monitor | You know which programs use the most memory | Ch 28 |
| 29 | Tidy up | Remove unused software, empty the Trash, check free disk space | Free space is healthy and no unused software remains | Ch 15, 29 |
| 30 | Decision review | Work through Section 31.6 | You have written down your decision and the reason | Ch 30 |


## 31.6 Day 30 – Your decision

Read your diary from start to finish, then answer these questions honestly:

1. Did every essential task on your day 12 list work on Linux?
2. Did anything stop you working, and was it solved?
3. Are you more or less comfortable now than on day 7?
4. Does your hardware work fully: Wi-Fi, sound, sleep, printer and display?
5. Do you trust your backup and know how to restore it?

Then choose one of three outcomes.

*Table 31.5 – Day 30 decision guide*

| Outcome | Choose it if… | Next step |
|---|---|---|
| Stay with Linux | All five answers are positive, or the gaps are minor | Remove Windows only after a final backup (Chapter 30, Section 30.7 explains the order) |
| Dual-boot | One essential program or game still needs Windows | Keep both systems (Chapter 11, *Keeping Windows and Linux Together*) |
| Return to Windows | Several essentials fail or Linux is costing you time | Follow Chapter 30, *Returning to Windows If Linux Is Not Right for You* |

None of these is a wrong answer. Thirty days of honest notes are worth more than any review or forum opinion, including this book's.

> **[TESTING PLACEHOLDER HT-31-a]** Programme timing check. *Author: work through each day's exercise on Mint 27 stable, confirm it fits 15–30 minutes and that every menu path referenced in the cross-referenced chapters exists. Adjust any day that runs long. Do not publish this box.*

## 31.7 Printable 30-day checklist

The tick-sheet below is also provided as companion resource **CR-09** for printing. Tick each day when its "done when" check is met.

*Table 31.6 – 30-day checklist (companion resource CR-09)*

| Day | Focus (tick when done) | Day | Focus (tick when done) |
|---|---|---|---|
| 1 | ☐ Menu and panel | 16 | ☐ Network sharing |
| 2 | ☐ Windows and workspaces | 17 | ☐ First terminal session |
| 3 | ☐ Updates | 18 | ☐ Terminal files and help |
| 4 | ☐ Display and sound | 19 | ☐ Terminal updates and sudo |
| 5 | ☐ Printer, USB, Bluetooth | 20 | ☐ Security check |
| 6 | ☐ Keyboard shortcuts | 21 | ☐ Week 3 review |
| 7 | ☐ Week 1 review | 22 | ☐ Timeshift snapshot |
| 8 | ☐ Installing software | 23 | ☐ File backup |
| 9 | ☐ Organising files | 24 | ☐ Test a restore |
| 10 | ☐ Filesystem tour | 25 | ☐ Reading logs |
| 11 | ☐ Office documents | 26 | ☐ Troubleshooting practice |
| 12 | ☐ Software replacements | 27 | ☐ Customising |
| 13 | ☐ Photos, music, video | 28 | ☐ Performance |
| 14 | ☐ Week 2 review | 29 | ☐ Tidy up |
| 15 | ☐ Browser and email | 30 | ☐ Decision review |
