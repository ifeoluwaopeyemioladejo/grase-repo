# Chapter 27 – Making Linux Look and Feel Like Windows

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Change themes, icons, fonts and wallpaper in Linux Mint Cinnamon.
> - Adjust the panel and menu to suit Windows habits.
> - Recreate familiar Windows keyboard shortcuts.
> - Use accessibility features and display scaling.
> - Recognise risky "look-alike" theme scripts and reset the desktop if you go too far.

## 27.1 Safe, reversible customisation

The Cinnamon desktop in Linux Mint already resembles Windows: a panel at the bottom, a menu at the bottom-left, a system tray at the bottom-right. Most people need only small changes to feel at home.

Everything in this chapter uses **System Settings** (**Menu ▸ Preferences ▸ System Settings**, or the gear icon in the menu). These changes affect only your account and can be undone. Take a Timeshift snapshot beforehand if you like, but it is not essential for these settings (Chapter 26, *Backups and Disaster Recovery*).

[SCREENSHOT SS-27-01: Default Mint 27 Cinnamon desktop – "before" image. Annotate: (1) menu button, (2) panel with grouped window list, (3) system tray, (4) desktop icons.]
*Figure 27.1 – The default Cinnamon desktop, before customisation.*

## 27.2 Themes, icons, fonts and wallpaper

### Themes and dark mode

Open **System Settings ▸ Themes**. Mint provides its own themes — **Mint-Y** and the newer **Mint-L** families — in several colour variants. [VERIFY: Mint 27 stable theme names and variants.]

1. On the **Themes** page, choose a light or dark appearance. Many apps follow the system dark-mode preference. [VERIFY: Mint 27 stable – dark/light preference control.]
2. Click **Applications** to choose the window colour theme, **Desktop** for the panel and menu, and **Icons** for the icon set.

[SCREENSHOT SS-27-02: System Settings ▸ Themes with appearance options and theme selectors. Annotate: (1) light/dark preference, (2) Applications theme, (3) Icons, (4) Desktop theme.]
*Figure 27.2 – Themes are grouped by part of the desktop.*

### Fonts and font scaling

**System Settings ▸ Font Selection** controls the default fonts and a **Text scaling factor**. Raising text scaling to 1.2 or 1.3 makes text easier to read without changing the whole display.

### Wallpaper

Right-click the desktop and choose **Change Desktop Background**, or open **System Settings ▸ Backgrounds**. Add your own pictures with the **+** button.

## 27.3 The panel and menu

### Panel position and size

Right-click an empty part of the panel and choose **Panel settings**. You can change the panel height, and move it with **Move** or by adding panels at other edges. Windows 11 users who prefer centred icons can approximate this with applet arrangement, but Cinnamon does not exactly copy Windows 11's centred taskbar. [VERIFY: Mint 27 stable panel options.]

[SCREENSHOT SS-27-03: Panel settings window. Annotate: (1) panel height, (2) auto-hide option, (3) zone font/icon sizes.]
*Figure 27.3 – Panel settings, opened from the panel's right-click menu.*

### Applets

**Applets** are small tools on the panel. Right-click the panel and choose **Applets**. The default task area is the **Grouped window list**, which behaves like the Windows taskbar: pinned apps and open windows share one icon. Useful extras include a **Workspace switcher** and **Weather** (downloadable from the **Download** tab). Download only what you need; each applet is third-party code.

### Desktop icons

**System Settings ▸ Desktop** controls which icons appear on the desktop — **Computer**, **Home**, **Trash**, mounted drives and network shares. Windows users who expect a Recycle Bin on the desktop can switch on **Trash** here. You can also turn desktop icons off entirely if you prefer a clean screen.

### Mouse and touchpad

Small differences in how the pointer behaves can make Linux feel "wrong" long after the visual changes are done. In **System Settings ▸ Mouse and Touchpad**, check the scrolling direction (Windows uses traditional scrolling; some laptops arrive with *natural* or reverse scrolling switched on), tap-to-click, pointer speed and double-click timing. [VERIFY: Mint 27 stable labels.]

### Menu customisation

Right-click the menu button and choose **Configure** to change its icon, label and layout. To pin favourites, right-click an application in the menu and choose **Add to favourites** or **Add to panel**.

## 27.4 Keyboard shortcuts

Open **System Settings ▸ Keyboard ▸ Shortcuts**. Some Windows-style shortcuts already work in Cinnamon; check before adding duplicates. [VERIFY: Mint 27 stable – confirm default bindings for Super+E and Super+D.]

*Table 27.1 – Recreating common Windows shortcuts*

| Windows shortcut | Action | Cinnamon setting |
|---|---|---|
| **Super**+**E** | Open file manager | **Launchers ▸ Home folder** (often already set) |
| **Super**+**D** | Show desktop | **General ▸ Show desktop** (often already set) |
| **Ctrl**+**Shift**+**Esc** | Task Manager | Custom shortcut running `gnome-system-monitor` |
| **Super**+**L** | Lock screen | **System ▸ Lock screen** |

To add **Ctrl**+**Shift**+**Esc** for System Monitor:

1. On the **Shortcuts** tab, click **Add custom shortcut**.
2. Name: *System Monitor*. Command: `gnome-system-monitor`. Click **Add**.
3. Select the new entry, click the empty binding, and press **Ctrl**+**Shift**+**Esc**.

[SCREENSHOT SS-27-04: Keyboard ▸ Shortcuts – custom shortcut for System Monitor with binding set. Annotate: (1) Add custom shortcut, (2) command field, (3) keyboard binding.]
*Figure 27.4 – A custom shortcut recreates Windows' Task Manager key combination.*

**Check that it worked:** press **Ctrl**+**Shift**+**Esc**. *System Monitor opens.* If Cinnamon warns that the combination is already in use, choose another or reassign the existing one.

### Window snapping

Windows users rely on Snap: dragging a window to a screen edge to fill half the screen. Cinnamon does the same. Drag a window to the left or right edge to tile it to half the screen, to a corner for a quarter, or to the top edge to maximise it. With the keyboard, **Super**+**Left** and **Super**+**Right** tile the active window [VERIFY: Mint 27 stable default tiling keys]. The behaviour can be adjusted in **System Settings ▸ Windows** and **System Settings ▸ Window Tiling**, including whether the edge-tiling preview appears.

Cinnamon does not offer Windows 11's snap-layout pop-up menu on the maximise button. If you used that heavily, the drag-to-edge and keyboard methods are the closest equivalents.

### Hot corners

**System Settings ▸ Hot Corners** lets you trigger an action by moving the pointer into a screen corner — for example, showing all windows or the desktop. Leave them off if you find they trigger by accident.

## 27.5 Accessibility

Open **System Settings ▸ Accessibility**. The main options are:

- **High contrast** and **large text** – stronger colours and bigger type.
- **Screen reader (Orca)** – reads screen content aloud. Orca works well with many GTK applications, Firefox and LibreOffice, but support varies between apps, and experienced Windows screen-reader users should test their key applications in a live session first.
- **Zoom / magnifier** – enlarges part of the screen around the pointer.
- **On-screen keyboard** – type with a mouse or touchscreen.
- **Sticky keys** – press modifier keys (**Ctrl**, **Shift**) one at a time rather than together.

[SCREENSHOT SS-27-05: System Settings ▸ Accessibility – Visual tab. Annotate: (1) high contrast, (2) large text, (3) screen reader, (4) zoom.]
*Figure 27.5 – Accessibility settings in Cinnamon.*

## 27.6 Display scaling

High-resolution screens (HiDPI) can make everything tiny. In **System Settings ▸ Display**, set **User interface scaling** to **Double (Hi-DPI)** for 200% scaling.

Values between 100% and 200% (fractional scaling) are available after enabling the fractional scaling option in the same window. [VERIFY: Mint 27 stable – fractional scaling option label and X11/Wayland behaviour.] Fractional scaling can make some older applications look slightly blurred and may use more graphics power. If text is the only problem, try font text scaling (Section 27.2) instead.

[SCREENSHOT SS-27-06: System Settings ▸ Display with scaling options. Annotate: (1) User interface scaling, (2) fractional scaling option, (3) resolution.]
*Figure 27.6 – Scaling for high-resolution displays.*

## 27.7 Avoid look-alike scripts, and how to reset

You will find videos and websites offering scripts that turn Linux into a near-copy of Windows 11. Avoid them.

> **🔒 SECURITY WARNING** — "Windows look-alike" theme scripts often run with `sudo`, download files from unknown sources, add software repositories and change system packages. This gives an unknown author full control of your computer and can break updates. Use the themes, icons and applets offered in System Settings instead. If you have already run such a script, take note of what it changed and consider restoring a Timeshift snapshot from before it ran.

Copyrighted Windows icons and wallpapers bundled in such packs also raise licensing questions.

### Resetting the panel

If the panel becomes a mess, right-click it and choose **Troubleshoot ▸ Restore all settings to default**. [VERIFY: Mint 27 stable menu label.] *The panel returns to its original layout.*

### Resetting all Cinnamon settings

> **⛭ ADVANCED PROCEDURE** — This resets every Cinnamon desktop setting for your account (themes, panels, applets, shortcuts) to defaults. Prerequisite: comfort with the terminal. Risk: all your customisations are lost; files and applications are not affected. Try the panel reset first.

```bash
dconf reset -f /org/cinnamon/
```

Run it as your normal user, without `sudo`. Then log out and back in.

**Check that it worked:** after logging back in, the desktop looks like Figure 27.1.

[SCREENSHOT SS-27-07: Customised Cinnamon desktop – "after" image with dark theme, larger panel, favourites pinned. Annotate: (1) theme change, (2) pinned apps, (3) panel height.]
*Figure 27.7 – After customisation. Compare with Figure 27.1.*

## 27.8 Common mistakes

- **Running a Windows look-alike script from the internet.**
- **Installing many third-party applets and themes.** Each can break after a Cinnamon update.
- **Using fractional scaling when text scaling would do.**
- **Assigning a shortcut that is already in use**, so one action stops working.
- **Running `dconf reset` with `sudo`.** It must run as your own user.

## 27.9 Troubleshooting

*Table 27.2 – Customisation troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Panel disappeared | Auto-hide or panel removed | Move pointer to screen edge; or reset panel |
| Some apps ignore dark mode | App does not follow system theme | Check app's own settings; accept the limitation |
| Blurry text after scaling | Fractional scaling | Return to 100% or 200% and use text scaling |
| Desktop errors after applet update | Incompatible applet | Remove the applet; restart Cinnamon (see Chapter 29) |

## 27.10 Chapter summary

Cinnamon is already close to Windows in layout. Use System Settings to change themes, icons, fonts and wallpaper; adjust the panel and applets; recreate Windows shortcuts such as **Ctrl**+**Shift**+**Esc**; and set accessibility and scaling options. Avoid look-alike scripts that need `sudo`. If you go too far, reset the panel or, as an advanced step, reset all Cinnamon settings with `dconf`.

## 27.11 Practical exercises

1. Switch to a dark theme, then back again.
2. Raise the text scaling factor to 1.2 and decide if you prefer it.
3. Create the **Ctrl**+**Shift**+**Esc** shortcut for System Monitor.
4. Try the zoom magnifier and on-screen keyboard.
5. Take your own before and after screenshots of your desktop.

## 27.12 Key terminology

- **Theme** – a set of colours and styles for windows, panels and controls.
- **Panel** – Cinnamon's equivalent of the Windows taskbar.
- **Applet** – a small tool placed on the panel.
- **Hot corner** – a screen corner that triggers an action.
- **Orca** – the screen reader used on Linux Mint.
- **HiDPI / fractional scaling** – adjusting the size of everything on high-resolution displays.
- **dconf** – the settings database that stores desktop preferences.
