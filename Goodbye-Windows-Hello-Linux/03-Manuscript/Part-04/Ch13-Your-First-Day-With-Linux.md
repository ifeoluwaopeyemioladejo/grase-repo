# Chapter 13 – Your First Day With Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Name the main parts of the Cinnamon desktop and say what each one does.
> - Open programs from the Menu and pin favourites to the panel.
> - Use workspaces to organise your windows.
> - Find the Linux Mint equivalent of the Windows tools you use every day.
> - Shut down, restart, log out and lock the computer correctly.
> - Complete four first tasks: connect to Wi-Fi, install updates, check drivers and set up Timeshift.

You have installed Linux Mint and logged in. This chapter is a guided tour. Little of it is difficult, but much of it is *different*. Take it slowly and click around: nothing in this tour can damage your system.

## 13.1 The Welcome Screen

The first window you see is the **Welcome Screen**, with links to first steps, documentation and help. Have a quick look, then close it. You can reopen it later from the Menu by searching for `welcome` [VERIFY: Mint 27 stable – Welcome Screen still present and named].

[SCREENSHOT SS-13-01: The Linux Mint Welcome Screen on first login. Annotate: (1) First Steps section, (2) Documentation/Help links, (3) "Show this dialog at startup" checkbox.]
*Figure 13.1 – The Welcome Screen. Its First Steps section links to several tools covered in this chapter.*

## 13.2 A tour of the Cinnamon desktop

A **desktop environment** is the set of programs that draws your screen: the panel, the menu, the windows and the settings. Linux Mint's flagship desktop is **Cinnamon**, designed to feel familiar to Windows users.

[SCREENSHOT SS-13-02: Full Cinnamon desktop, default wallpaper, no windows open. Annotate: (1) Menu button, (2) pinned launchers, (3) window list, (4) system tray, (5) clock, (6) desktop icons.]
*Figure 13.2 – The Cinnamon desktop: menu bottom left, tray and clock bottom right.*

### The Menu

The **Menu** button sits at the bottom-left corner, where the Windows Start button lives. Click it, or press the **Super** key (the key with the Windows logo). Down the left are favourite programs and the lock, log-out and shutdown buttons; in the middle are categories such as Office, Internet and Administration; on the right are the programs in each category.

The fastest way to use it is to press **Super** and start typing. Type `fire`, and Firefox appears; press **Enter** to open it. This finds settings too: type `display` for display settings.

[SCREENSHOT SS-13-03: Cinnamon Menu with "text" typed in the search box. Annotate: (1) search box, (2) results, (3) favourites column, (4) session buttons.]
*Figure 13.3 – Searching from the Menu is faster than browsing categories.*

> **✔ BEGINNER TIP** — Right-click any program in the Menu for **Add to panel**, **Add to desktop** and **Add to favourites**. This is how you build your own shortcuts.

### The panel and system tray

The strip along the bottom is the **panel**, Cinnamon's taskbar. From left to right: the Menu button; **pinned launchers** that open a program with one click; the **window list**, with a button for each open window; the **system tray**; and the clock, which shows a calendar when clicked. Recent Cinnamon versions combine launchers and window buttons, as Windows 10 and 11 do [VERIFY: Mint 27 stable – default window list applet].

The tray holds **applets** – small programs living in the panel:

- **Network** – choose a Wi-Fi network or check your connection.
- **Sound** – volume, output device (speakers, headphones, HDMI) and media controls.
- **Power** – battery level on laptops.
- **Update Manager** – a shield icon that changes when updates are waiting.
- **Notifications** – recent messages from programs, in case you missed the pop-up.

[SCREENSHOT SS-13-04: System tray close-up with the network applet open, listing nearby Wi-Fi networks. Annotate: (1) network, (2) sound, (3) Update Manager shield, (4) notifications, (5) network list.]
*Figure 13.4 – The system tray. Each icon opens a small menu when clicked.*

Right-click an empty part of the panel and choose **Panel settings** to move it to the top, make it taller, or add applets. Notification behaviour is set in **System Settings ▸ Notifications**.

### Windows and the desktop

Windows behave much as on Windows: minimise, maximise and close buttons at the top right; **Alt**+**Tab** to switch; **Alt**+**F4** to close. Drag a window to the left or right edge to fill half the screen (**tiling**), or to a corner for a quarter.

The desktop shows a few icons such as **Computer** and **Home**. Right-click it to change the background or create a launcher. You can save files here, but keeping them in your Home folders makes backups easier.

> **✔ BEGINNER TIP** — If a window is too tall for a small screen, hold **Alt** and drag anywhere inside it to move it.

## 13.3 Workspaces

A **workspace** is a separate virtual desktop – like having extra monitors without buying any. You might keep email on one workspace and a document on another.

- **Ctrl**+**Alt**+**Right** / **Left** – move to the next or previous workspace.
- **Ctrl**+**Alt**+**Up** – open **Expo**, an overview of all workspaces. Drag windows between them, or click **+** to add one.
- **Ctrl**+**Alt**+**Down** – open **Scale**, showing every window on the current workspace.
- **Shift**+**Ctrl**+**Alt**+**Right** / **Left** – take the current window with you.

[SCREENSHOT SS-13-05: Expo view with two workspaces and the "+" button. Annotate: (1) workspace 1, (2) workspace 2, (3) add-workspace button, (4) window being dragged.]
*Figure 13.5 – Expo shows all your workspaces. Drag a window to move it.*

[DIAGRAM DG-13-01: One physical screen, three virtual desktops labelled "Email & web", "Writing", "Music"; arrows for Ctrl+Alt+Left/Right between them and Ctrl+Alt+Up for the overview.]
*Figure 13.6 – Workspaces are separate desktops sharing one screen.*

You do not have to use workspaces; many people never do. They are simply the tidiest answer to a dozen open windows.

## 13.4 Nemo and System Settings

**Nemo** is the file manager, the equivalent of File Explorer. Open it from the folder icon in the panel. Its sidebar lists your Home folders, USB drives and network locations. Chapter 14 covers it in detail.

[SCREENSHOT SS-13-06: Nemo at the Home folder. Annotate: (1) sidebar, (2) devices section, (3) location bar, (4) file area.]
*Figure 13.7 – Nemo, open at the Home folder.*

**System Settings** combines the Windows Control Panel and Settings app. Search the Menu for `settings`. On day one you may want:

- **Display** – resolution, scaling for high-resolution screens, multiple monitors.
- **Keyboard ▸ Layouts** – check English (UK) is selected; the **£** and **"** keys are a quick test.
- **Power Management** – when the screen dims and the computer sleeps.
- **Themes** and **Backgrounds** – light or dark look, wallpaper (Chapter 27 goes further).

[SCREENSHOT SS-13-07: System Settings main window. Annotate: (1) Appearance, (2) Preferences, (3) Hardware, (4) search box.]
*Figure 13.8 – System Settings replaces the Control Panel and Settings app.*

## 13.5 Shut down, restart, log out and lock

Use the buttons at the bottom of the Menu's favourites column, or press the computer's power button once, which normally shows the shutdown dialog.

- **Lock** – press **Ctrl**+**Alt**+**L**. Recent Cinnamon versions also accept **Super**+**L**, as on Windows [VERIFY: Mint 27 stable – Super+L default].
- **Log out** – closes your programs and returns to the login screen.
- **Suspend** – sleep: low power, quick to resume.
- **Restart** and **Shut down** – as on Windows. Mint has no "fast startup" hybrid shutdown; a shutdown is a full shutdown.

[SCREENSHOT SS-13-08: Session dialog with Suspend, Restart, Cancel and Shut Down buttons. Annotate: each button.]
*Figure 13.9 – The session dialog.*

> **ℹ IMPORTANT** — **Ctrl**+**Alt**+**Delete** does not open Task Manager or a security screen. In Cinnamon it opens the log-out dialog [VERIFY: Mint 27 stable]. To end a frozen program, use **System Monitor** (Section 13.6).

## 13.6 Where has everything gone? Windows to Cinnamon

*Table 13.1 – Windows tools and their Linux Mint equivalents*

| Windows | Linux Mint (Cinnamon) | How to open it |
|---|---|---|
| Start menu | Menu | **Super** key |
| Taskbar | Panel | Bottom of screen |
| File Explorer | Nemo (Files) | Folder icon in panel |
| Control Panel / Settings | System Settings | Menu, search `settings` |
| Task Manager | System Monitor | Menu ▸ Administration |
| Windows Update | Update Manager | Shield icon in tray |
| Microsoft Store | Software Manager | Menu ▸ Administration |
| Device Manager (drivers) | Driver Manager | Menu ▸ Administration |
| System Restore | Timeshift | Menu ▸ Administration |
| Notepad | Text Editor (Xed) | Menu ▸ Accessories |
| Snipping Tool | Screenshot | **Print Screen** key |
| Command Prompt | Terminal | **Ctrl**+**Alt**+**T** |
| Disk Management | Disks | Menu ▸ Accessories |
| Ctrl+Alt+Del screen | Log-out dialog | **Ctrl**+**Alt**+**Delete** |

If a program is not where the table says, press **Super** and type its name [VERIFY: Mint 27 stable – menu locations in Table 13.1].

**System Monitor**'s **Processes** tab works like Task Manager. Right-click a frozen program and choose **End** (asks it to close) or **Kill** (stops it at once, losing unsaved work).

**Print Screen** either saves a picture of the screen to **Pictures** or opens a tool to capture a window or area, depending on version [VERIFY: Mint 27 stable – Print Screen behaviour].

## 13.7 Your first four tasks

### Task 1: Connect to Wi-Fi

1. Click the network icon in the tray. *Nearby networks are listed.*
2. Click your network.
3. Type the password and click **Connect**.

**Check that it worked:** the icon shows signal bars and a web page loads. If no networks appear, see Task 3 and Chapter 29, *Solving Common Linux Problems*.

### Task 2: Run Update Manager

Your installer is weeks or months old, so updates are waiting.

1. Click the shield icon in the tray.
2. If offered a faster local mirror, accept [VERIFY: Mint 27 stable – first-run prompts].
3. Click **Refresh**, then **Install Updates**.
4. Enter your password when asked. *On Linux, your own password is the administrator password.*
5. Restart if told to.

[SCREENSHOT SS-13-09: Update Manager listing updates. Annotate: (1) Refresh, (2) Install Updates, (3) update list.]
*Figure 13.10 – Update Manager listing available updates.*

**Check that it worked:** click **Refresh** again; it should report the system is up to date. Chapter 15 explains updates; Chapter 25 covers update settings.

### Task 3: Check Driver Manager

Most hardware works with drivers built into Linux. NVIDIA graphics and some Wi-Fi adapters work better with an extra driver.

1. Open **Menu ▸ Administration ▸ Driver Manager** and enter your password.
2. If a **recommended** driver is listed, select it and click **Apply Changes**.
3. Restart when prompted.

If it says no extra drivers are needed, everything is already handled.

> **🔒 SECURITY WARNING** — With Secure Boot on, some drivers (notably NVIDIA's) ask you to set a one-time password and confirm it on a blue "MOK management" screen at the next restart. Follow the prompts; do not switch off Secure Boot to avoid this. Chapter 11, *Keeping Windows and Linux Together*, explains MOK enrolment.

[SCREENSHOT SS-13-10: Driver Manager with a recommended NVIDIA driver selected. Annotate: (1) recommended driver, (2) open-source alternative, (3) Apply Changes.]
*Figure 13.11 – Driver Manager offering a recommended graphics driver.*

> **[TESTING PLACEHOLDER HT-13-A]** Driver Manager on Mint 27 with an NVIDIA GPU and Secure Boot enabled: confirm MOK prompt wording and steps. *Author: test on reference hardware. Do not publish this box.*

### Task 4: Set up Timeshift

**Timeshift** takes snapshots of system files so you can roll back a bad update – like System Restore.

1. Open **Menu ▸ Administration ▸ Timeshift**. *A setup wizard starts.*
2. Choose **RSYNC** as the snapshot type.
3. Choose a disk and a schedule (daily, keeping a few, is a sensible start).
4. Leave home folders excluded (the default).
5. Click **Finish**, then **Create** for your first snapshot.

> **⚠ DATA LOSS WARNING** — Timeshift protects the *system*, not your documents and photos. By default it excludes your Home folder. You still need a file backup – see Chapter 26, *Backups and Disaster Recovery*.

## 13.8 Common mistakes

- **Pressing Ctrl+Alt+Delete for a frozen program.** Use System Monitor.
- **Skipping the first updates.** Update before relying on the system.
- **Assuming Timeshift backs up your files.** By default it does not.
- **Switching off Secure Boot to install a driver.** Enrol the key instead.

## 13.9 Troubleshooting

*Table 13.2 – First-day problems*

| Problem | What to do |
|---|---|
| No Wi-Fi networks listed | Check Driver Manager, any Wi-Fi switch or **Fn** key; Chapter 29 |
| Text tiny or huge | **System Settings ▸ Display**, adjust scaling |
| Wrong £, @ or " characters | **Keyboard ▸ Layouts**, add English (UK) |
| Update Manager error | Refresh later; Chapter 29 |
| Black screen after driver install | Chapter 29 |

## 13.10 Chapter summary

- Cinnamon's layout resembles Windows: Menu bottom left, panel along the bottom, tray bottom right.
- Press **Super** and type to find any program or setting.
- Workspaces are extra virtual desktops; **Ctrl**+**Alt**+**Up** shows them.
- Nemo replaces File Explorer; System Settings replaces the Control Panel; System Monitor replaces Task Manager.
- On day one: Wi-Fi, updates, Driver Manager, Timeshift – remembering Timeshift does not protect personal files.

## 13.11 Practical exercises

1. Press **Super**, type `calc`, open Calculator, then add it to the panel.
2. Open Firefox and Text Editor. Move Text Editor to workspace 2, then use **Ctrl**+**Alt**+**Up** to see both.
3. Tile two windows side by side.
4. Find Firefox in System Monitor's Processes tab (do not end it).
5. Lock the screen and log back in.
6. List your five most-used Windows tools and find each one's equivalent in Table 13.1.

## 13.12 Key terminology

- **Applet** – a small program in the panel, such as the network icon.
- **Cinnamon** – Linux Mint's flagship desktop environment.
- **Desktop environment** – the programs providing the menu, panel, windows and settings.
- **Expo** – the overview of all workspaces.
- **Nemo** – Linux Mint's file manager.
- **Panel** – the bar along the screen edge; the taskbar equivalent.
- **Super key** – the key with the Windows logo.
- **Workspace** – a separate virtual desktop.
