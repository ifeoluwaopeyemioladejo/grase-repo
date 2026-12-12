# Chapter 31 – Your First 30 Days With Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Follow a structured 30-day programme to build everyday confidence with Linux Mint.
> - Practise each core skill in short, 15–30 minute sessions.
> - Check your own progress with a clear "done when" test for each day.
> - Make an informed decision on day 30: stay with Linux, dual-boot or return to Windows.

## 31.1 How the programme works

Habits change through small, regular practice. This programme gives you one short task a day, in four weeks:

- **Week 1** – the desktop and settings.
- **Week 2** – software, files and office work.
- **Week 3** – the internet, terminal basics and security.
- **Week 4** – backups, troubleshooting, customising and review.

Each day has a **goal**, an **exercise** of 15–30 minutes, and a **done when** check. If the check is not met, repeat the day tomorrow.

> **✔ BEGINNER TIP** — Keep a notebook or a text file called `linux-diary.txt` in your Documents folder. Write one line a day: what you did, what surprised you, and anything that annoyed you. On day 30 that diary is the evidence for your decision.

Use Linux for real work where you can, but keep Windows available (dual-boot, another computer or a backup image) so no deadline depends on yesterday's lesson.

[DIAGRAM DG-31-01: Four-week roadmap shown as a horizontal timeline – Week 1 Desktop & settings → Week 2 Software, files & office → Week 3 Internet, terminal & security → Week 4 Backups, troubleshooting & review → Day 30 decision (stay / dual-boot / return).]
*Figure 31.1 – The 30-day programme at a glance.*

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

[SCREENSHOT SS-31-01: Cinnamon desktop with three applications pinned to the panel and two windows snapped side by side. Annotate: (1) pinned launchers, (2) snapped windows, (3) workspace switcher.]
*Figure 31.2 – By the end of week 1 your desktop should be arranged the way you work.*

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

[SCREENSHOT SS-31-02: Terminal window in a practice folder after running mkdir, cd and ls. Annotate: (1) prompt showing current folder, (2) listing of practice files.]
*Figure 31.3 – A safe practice folder for week 3's terminal exercises.*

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

[SCREENSHOT SS-31-03: Timeshift main window with one manual snapshot listed. Annotate: (1) snapshot date and type, (2) Create button.]
*Figure 31.4 – Day 22: your first Timeshift snapshot.*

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

## 31.8 Common mistakes

- Cramming the month into a weekend.
- Skipping day 12 and discovering a missing essential program in the middle of a deadline.
- Removing Windows before the 30 days are over.
- Never testing a backup restore (day 24).
- Treating every annoyance as a reason to leave; note it and judge on day 30.

## 31.9 Troubleshooting

If an exercise fails, check the cross-referenced chapter, then Chapter 29, *Solving Common Linux Problems*. Tackle week 1 hardware problems early; they shape your decision.

## 31.10 Chapter summary

- Each week builds on the last: desktop, software and files, internet and terminal, then backups and review.
- The "done when" checks tell you honestly whether a skill is learned.
- Day 12's software audit and day 24's restore test are the two most important days.
- Day 30 is a decision based on evidence: stay, dual-boot or return.

## 31.11 Practical exercises

1. Print the CR-09 checklist and fill in your start date.
2. Create `linux-diary.txt` in Documents and write your first entry.
3. Before day 1, write down the five tasks you most need your computer for. Revisit the list on day 30.

## 31.12 Key terminology

- **Done when check** – A test that shows a day's skill has been learned.
- **Software audit** – A list of the programs you rely on, matched to Linux replacements.
- **Restore test** – Recovering a file from a backup to prove the backup works.
