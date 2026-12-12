# Chapter 29 – Solving Common Linux Problems

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Apply a five-step troubleshooting method to any fault.
> - Read the logs that matter, using System Reports, `journalctl` and `dmesg`.
> - Ask for help on a forum without revealing personal information.
> - Diagnose and fix the 15 most common problems new Linux Mint users meet.
> - Recognise risky fixes, and problems that need a technician.

## 29.1 A method before the fixes

Most problems are solved by method, not by knowing the answer in advance. Technicians follow roughly the same five steps.

1. **Ask what changed.** An update, a new kernel, a driver, a cable, a knock? Faults almost always follow a change.
2. **Reproduce it.** A fault you can trigger on purpose is a fault you can test fixes against.
3. **Gather evidence.** Read the full error message and check the logs (Section 29.2). Copy messages exactly.
4. **Change one thing at a time.** Try one fix and test. If it did not help, undo it before trying the next.
5. **Verify and record.** Confirm the fault has gone after a restart, and note what fixed it.

> **✔ BEGINNER TIP** — Before any repair that touches drivers, updates or boot settings, take a Timeshift snapshot (see Chapter 26, *Backups and Disaster Recovery*). If the fix makes things worse, you can roll back in minutes.

[DIAGRAM DG-29-01: Top-level troubleshooting decision tree. Start: "Does the computer reach the Mint desktop?" No → "Do you see the GRUB menu or manufacturer logo?" → 29.4 USB not booting, 29.5 black screen, 29.14 GRUB errors. Yes → "Hardware problem (Wi-Fi, sound, Bluetooth, touchpad, touchscreen, sleep, monitor)?" → 29.6–29.10, 29.17, 29.18. "Software or updates?" → 29.11 graphics drivers, 29.12 failed updates, 29.13 broken packages, 29.15 disk space, 29.16 slow performance. Every leaf ends: "Fixed? → record it. Not fixed? → ask for help (29.3)".]
*Figure 29.1 – Start here: find the section that matches your symptom.*

Each problem in Sections 29.4 to 29.18 follows the same six numbered parts. Diagnostic steps run from safest to riskiest.

## 29.2 Gathering evidence: logs and reports

Linux records what it is doing in logs. You are looking for errors that appear at the time of the fault.

**System Reports.** Open **Menu ▸ Administration ▸ System Reports** for crash reports and a copyable hardware summary. [VERIFY: Mint 27 stable – System Reports location and tabs]

[SCREENSHOT SS-29-01: System Reports window showing the System information tab. Annotate: (1) crash reports list, (2) System information tab, (3) Copy button.]
*Figure 29.2 – System Reports gathers crash reports and hardware details.*

**The journal.** The *journal* is the main system log. This shows errors (`-p err`) from the current boot (`-b`):

```bash
journalctl -b -p err
```

Press **Q** to quit. For the previous boot, after a crash, use `journalctl -b -1 -p err`.

**Kernel messages.** The kernel is the core of the system that talks to hardware. Ubuntu-based systems restrict its messages to administrators, so use `sudo`:

```bash
sudo dmesg | tail -n 40
```

The pipe (`|`) passes the output to `tail`, which shows the last 40 lines. Trigger the fault, then run it again.

> **⚙ TECHNICAL NOTE** — Many "error" lines are harmless. Focus on messages that name your faulty device or coincide with the fault.

**Searching safely.** Search for the exact error in quotation marks plus "Linux Mint" or "Ubuntu 26.04". Prefer recent answers from the Linux Mint forums, Ask Ubuntu and the Arch Wiki. Never run a command you do not understand, especially anything involving `rm`, `dd`, `curl … | sudo bash` or edits in `/etc`.

## 29.3 Asking for help well

The Linux Mint forums (forums.linuxmint.com) welcome beginners, but volunteers can only work with what you tell them. Include:

- What you did, what you expected, and what happened.
- What changed just before the fault, and what you have already tried.
- Exact error messages, copied as text.
- Your system details from `inxi`, a system-information tool included with Mint:

```bash
inxi -Fxz
```

`-F` gives a full report, `-x` adds detail and `-z` filters out serial numbers, IP addresses and similar data.

> **🔒 SECURITY WARNING** — Read the output before posting. Remove anything `-z` missed, such as your name in a hostname or Wi-Fi network names. Never post passwords, recovery keys or licence keys.

Use the forum's code tags, and mark the thread solved.

## 29.4 USB drive not booting

**1. Symptoms.** The computer ignores the USB installer, reports "no bootable device", or returns to the boot menu.

**2. Possible causes.** Wrong boot key; a badly written drive or damaged ISO image; Secure Boot rejecting a tool such as Ventoy; a faulty port or drive.

**3. Diagnostic steps.** Use the one-time boot menu key (often **F12**, **F11**, **F9** or **Esc**). If the drive is listed twice, choose the "UEFI" entry. Try a port directly on the computer. Recheck the SHA-256 checksum (see Chapter 7, *Downloading Linux Safely*).

**4. Recommended solutions.** Rewrite the drive with another tool, or use another drive (see Chapter 8, *Creating a Bootable Linux USB Drive*). With Ventoy and Secure Boot, enrol its key when prompted. Turn off Windows Fast Startup and use **Restart** rather than **Shut down** before pressing the boot key.

**5. How to verify.** The Mint boot menu appears and the live session reaches the desktop.

**6. When professional assistance is required.** If no USB device boots from any port, or the firmware is locked by a password you do not know (common on business machines), ask the owner or a technician.

## 29.5 Black screen at boot or after login

**1. Symptoms.** The screen stays black or freezes on the logo after GRUB, or goes black after you log in.

**2. Possible causes.** Usually a graphics driver mismatch, typically NVIDIA; sometimes output going to the wrong display.

**3. Diagnostic steps.** Wait two minutes. Press **Ctrl**+**Alt**+**F2**: if a text login appears, the system is running and the fault is graphical (return with **Ctrl**+**Alt**+**F7** or **F1**). Disconnect external monitors and restart.

**4. Recommended solutions.** Boot once with basic graphics, then install a proper driver:

1. Restart and hold **Shift** (legacy BIOS) or tap **Esc** (UEFI) to show the GRUB menu.
2. Highlight Linux Mint and press **E**.
3. On the line beginning `linux`, replace `quiet splash` with `nomodeset`.
4. Press **Ctrl**+**X** or **F10**. *The desktop appears, possibly at low resolution.*
5. Open **Menu ▸ Administration ▸ Driver Manager**, install the recommended driver and restart.

From the live USB, choose the **compatibility mode** boot entry instead. [VERIFY: Mint 27 stable – live boot menu entry name]

> **ℹ IMPORTANT** — The GRUB edit lasts one boot only. Do not make `nomodeset` permanent: on many machines it breaks acceleration, sleep and brightness control.

**5. How to verify.** A normal restart reaches the desktop at full resolution.

**6. When professional assistance is required.** If no text login ever appears, or the firmware screens themselves show lines or corrupted colours, suspect the screen, cable or graphics chip.

## 29.6 Missing Wi-Fi

**1. Symptoms.** No networks listed, or "No Wi-Fi adapter found".

**2. Possible causes.** A hardware switch, key or aeroplane mode; a chip needing a proprietary driver (often Broadcom); a chip newer than the kernel.

**3. Diagnostic steps.** Check the Wi-Fi key (often **Fn** plus an antenna symbol) and aeroplane mode. Then check for blocks:

```bash
rfkill list
```

"Soft blocked: yes" means software has disabled the radio; "Hard blocked: yes" means a switch or firmware setting. Identify the chip and its driver:

```bash
lspci -nnk | grep -A3 -i net
```

*Example output (yours will differ):*

```text
02:00.0 Network controller [0280]: Broadcom Inc. and subsidiaries BCM4360 802.11ac Wireless Network Adapter [14e4:43a0]
	Subsystem: Apple Inc. Device [106b:0117]
	Kernel modules: bcma, wl
```

No "Kernel driver in use" line means no driver has loaded. For USB adapters, use `lsusb`.

**4. Recommended solutions.** Clear a soft block with `sudo rfkill unblock wifi`; clear a hard block with the switch or firmware setting. Install a missing driver from Driver Manager; for many Broadcom chips it offers `bcmwl-kernel-source`. To get online first, use a network cable or connect an Android phone by USB and turn on **USB tethering**; Mint treats it as a wired connection.

[SCREENSHOT SS-29-02: Driver Manager offering a Broadcom wireless driver and an NVIDIA driver. Annotate: (1) recommended driver, (2) Apply Changes button.]
*Figure 29.3 – Driver Manager lists proprietary drivers for your hardware.*

**5. How to verify.** Networks appear and web pages load after a restart.

**6. When professional assistance is required.** If neither `lspci` nor `lsusb` shows a wireless device, the card may be faulty or disconnected. A technician can reseat it; a supported USB adapter is a cheap alternative.

## 29.7 Missing sound

**1. Symptoms.** No sound, sound from the wrong device, or a crossed-out volume icon.

**2. Possible causes.** The wrong output selected (common with HDMI monitors and headsets); muting; the PipeWire sound server stuck; unsupported audio hardware on some very new laptops.

**3. Diagnostic steps.** Open **Menu ▸ Preferences ▸ Sound ▸ Output** and check the selected device; use the test button. [VERIFY: Mint 27 stable – Sound settings layout] Check the application's own volume. Try headphones to separate speaker faults from software faults.

**4. Recommended solutions.** Select the correct device; for a TV or monitor, choose the HDMI or DisplayPort output. Restart the sound services (no `sudo` needed):

```bash
systemctl --user restart pipewire pipewire-pulse wireplumber
```

For finer control, install PulseAudio Volume Control, which works with PipeWire, and pick a suitable profile (such as "Digital Stereo (HDMI)") on its **Configuration** tab:

```bash
sudo apt install pavucontrol
```

[SCREENSHOT SS-29-03: Sound settings, Output tab, with HDMI and laptop speaker devices listed. Annotate: (1) device list, (2) test button, (3) output volume.]
*Figure 29.4 – Choosing the correct output device fixes most "no sound" problems.*

**5. How to verify.** Sound plays from the chosen device after a restart.

**6. When professional assistance is required.** If sound fails in Windows and the live session too, suspect speakers, the jack or the audio chip. Check the forums for your exact model before paying for repairs.

## 29.8 Bluetooth problems

**1. Symptoms.** Bluetooth will not turn on, devices are not found, or they drop out.

**2. Possible causes.** An rfkill block; the Bluetooth service stopped; a device paired with Windows on the same machine; missing firmware.

**3. Diagnostic steps.** Run `rfkill list`. Check the service with `systemctl status bluetooth` ("active (running)" is healthy; **Q** exits). Look for firmware errors with `sudo dmesg | grep -i bluetooth`.

**4. Recommended solutions.** Run `sudo rfkill unblock bluetooth` and `sudo systemctl restart bluetooth`. Remove the device in Bluetooth settings and pair again. On dual-boot machines, devices may need re-pairing after using Windows; that is a known limitation. For headphones, choose the higher-quality audio profile in Sound settings.

**5. How to verify.** The device reconnects automatically after a restart.

**6. When professional assistance is required.** If no adapter appears at all, the internal card may have failed; a USB Bluetooth adapter is cheaper than repair.

## 29.9 Touchpad not working

**1. Symptoms.** The pointer does not move, or tapping and scrolling fail.

**2. Possible causes.** Disabled by a function key or in settings; an I2C-HID touchpad (one connected over the internal I2C bus) not detected; a firmware setting.

**3. Diagnostic steps.** Press the touchpad toggle key (often **Fn** plus a touchpad symbol). Check **Menu ▸ Preferences ▸ Mouse and Touchpad** [VERIFY: Mint 27 stable]. With a USB mouse attached, run `xinput list` (X11 session) and look for "Touchpad". Check `sudo dmesg | grep -i -e i2c -e touchpad`.

**4. Recommended solutions.** Enable the touchpad and set tap-to-click. Install updates; newer kernels add support. Some firmware setups offer a touchpad mode (such as "Basic" or "Advanced"); note the original, then try the other.

**5. How to verify.** Pointer, tapping and two-finger scrolling work after a restart.

**6. When professional assistance is required.** If it fails in Windows too, the touchpad or its cable may be faulty.

## 29.10 Touchscreen not working

**1. Symptoms.** Touch does nothing, or lands in the wrong place when a second monitor is connected.

**2. Possible causes.** An unsupported controller; touch mapped to the wrong screen; missing firmware.

**3. Diagnostic steps.** Look for a touchscreen entry in `xinput list` (often named after the maker, such as ELAN or Wacom). Disconnect external monitors and test again.

**4. Recommended solutions.** Install all updates, including firmware (Section 29.17). For mis-mapped touch, try the Wayland session [VERIFY: Mint 27 stable – Wayland session availability at login]. Be realistic: Cinnamon is designed for keyboard and mouse, and touch gestures are limited compared with Windows 11.

**5. How to verify.** Taps register under your finger across the whole screen.

**6. When professional assistance is required.** If touch fails in Windows too, the digitiser is probably damaged.

## 29.11 Graphics driver problems

**1. Symptoms.** Black screen or low resolution after an update; slow games; Driver Manager shows a driver installed but not in use.

**2. Possible causes.** An NVIDIA driver that did not rebuild for a new kernel; Secure Boot blocking an unenrolled driver; a driver unsuited to an older card.

**3. Diagnostic steps.** Check Secure Boot with `mokutil --sb-state`. For NVIDIA, run `nvidia-smi`; an error means the driver has not loaded.

**4. Recommended solutions.**
- **Enrol the key.** With Secure Boot on, Driver Manager asks you to set a one-time password. At the next restart a blue **MOK management** screen appears: choose **Enroll MOK**, **Continue**, confirm and enter the password. If you miss it, reinstall the driver. Enrolment is better than disabling Secure Boot. [VERIFY: Mint 27 stable – Driver Manager MOK prompt]
- **Revert the driver.** Choose the previous version or open-source driver in Driver Manager and restart.
- **Boot an older kernel.** In the GRUB menu (Section 29.5), choose **Advanced options for Linux Mint** and an older kernel. If that works, wait for a fixed update or remove the faulty kernel in **Update Manager ▸ View ▸ Linux Kernels**.

[SCREENSHOT SS-29-04: GRUB "Advanced options for Linux Mint" submenu listing two kernels and recovery entries. Annotate: (1) older kernel, (2) recovery mode.]
*Figure 29.5 – Booting the previous kernel gets round a failed driver update.*

> **[TESTING PLACEHOLDER HT-29-a]** NVIDIA proprietary driver installation with Secure Boot enabled on Mint 27 stable, including the MOK enrolment screens. *Author: capture SS-29-02 and SS-29-04, confirm prompt wording, and record the test machine in the Hardware Testing Register. Do not publish this box.*

**5. How to verify.** `nvidia-smi` lists your card, or `inxi -G` shows the expected driver.

**6. When professional assistance is required.** If crashes or display corruption occur with every driver and in Windows, the graphics hardware may be failing.

## 29.12 Failed updates

**1. Symptoms.** Update Manager shows an error or "Could not get lock".

**2. Possible causes.** No connection; a slow mirror (a server copying Mint's software); another update already running; an expired or missing key for a third-party repository.

**3. Diagnostic steps.** Confirm a web page loads, then run:

```bash
sudo apt update
```

"Could not get lock /var/lib/dpkg/lock-frontend" means another package tool is running. "EXPKEYSIG" or "NO_PUBKEY" means a key problem, and names the repository.

**4. Recommended solutions.** For lock errors, close Software Manager and wait 10–15 minutes; automatic updates may be running. A restart is the safe way to clear a stuck lock. For mirror errors, choose a faster mirror in **Menu ▸ Administration ▸ Software Sources**. For key errors, follow the third-party publisher's current instructions, or remove that repository. Software Sources also offers maintenance tools. [VERIFY: Mint 27 stable – Software Sources maintenance options]

> **⚠ DATA LOSS WARNING** — Do not delete lock files in `/var/lib/dpkg/` or `/var/lib/apt/`, as some websites suggest. Removing a lock while an update runs can corrupt the package database.

[SCREENSHOT SS-29-05: Software Sources with mirror selection. Annotate: (1) main mirror, (2) base mirror, (3) speed column.]
*Figure 29.6 – Switching to a faster mirror fixes many update errors.*

**5. How to verify.** `sudo apt update` ends with no lines beginning "E:" or "W:".

**6. When professional assistance is required.** Rarely. On a workplace network, a firewall or proxy may block updates; ask the network administrator.

## 29.13 Broken packages

**1. Symptoms.** "Unmet dependencies" or "broken packages"; software will not install or remove.

**2. Possible causes.** An update interrupted by a power cut; a downloaded `.deb` file conflicting with Mint's packages.

**3. Diagnostic steps.** Run `sudo apt update` and note the package named in the error.

**4. Recommended solutions.** Run these in order, letting each finish:

```bash
sudo dpkg --configure -a
sudo apt --fix-broken install
sudo apt update
sudo apt upgrade
```

The first completes half-finished installations; the second resolves dependencies. Read what `apt` proposes before typing **Y**. If it plans to remove many packages, especially `cinnamon` or `mint-meta-…`, answer **N** and ask for help.

**5. How to verify.** `sudo apt --fix-broken install` reports nothing to install or remove.

**6. When professional assistance is required.** If the desktop no longer starts, restore a Timeshift snapshot (Chapter 26) or ask on the forums before trying anything drastic.

## 29.14 GRUB errors

**1. Symptoms.** A `grub rescue>` prompt; Windows missing from the boot menu; the computer starting Windows directly after a Windows update.

**2. Possible causes.** A Windows or firmware update changing the boot order; a partition moved or deleted; os-prober (which finds other operating systems) not running; damaged GRUB files.

**3. Diagnostic steps.** Open the one-time boot menu. If "ubuntu" or "Linux Mint" is listed and starts Mint, GRUB is intact and only the boot order changed.

**4. Recommended solutions.** Move the Mint or "ubuntu" entry above **Windows Boot Manager** in the firmware settings. If Windows is missing from GRUB, run `sudo update-grub` and look for "Found Windows Boot Manager".

> **⛭ ADVANCED PROCEDURE** — *Enable os-prober.* Prerequisite: comfortable editing a system file; risk: a typing error can stop GRUB updating. Run `sudo xed /etc/default/grub`, add the line `GRUB_DISABLE_OS_PROBER=false`, save, then run `sudo update-grub`. [VERIFY: Mint 27 stable – whether os-prober runs by default]

For a `grub rescue>` prompt, boot the USB installer and use Boot-Repair, a third-party tool distributed through a PPA (personal package archive), not by Mint.

> **⛭ ADVANCED PROCEDURE** — *Boot-Repair.* Prerequisite: internet in the live session and a current backup. Risk: low with **Recommended repair**; its advanced options can overwrite boot settings. [VERIFY: Boot-Repair PPA availability for Ubuntu 26.04]

```bash
sudo add-apt-repository ppa:yannubuntu/boot-repair
sudo apt update
sudo apt install boot-repair
boot-repair
```

Click **Recommended repair**. It provides a report link you can share on the forums.

> **⛭ ADVANCED PROCEDURE** — *Reinstall GRUB manually (UEFI).* Use only if Boot-Repair fails. Prerequisite: identify the Mint root partition and the ESP with `lsblk -f`. Risk: a wrong partition can leave the system unbootable.

> **⚠ DATA LOSS WARNING** — Nothing here formats a disk, but wrong device names can overwrite boot entries. Replace the example names (`/dev/nvme0n1p2` = Mint root, `/dev/nvme0n1p1` = ESP) with yours.

```bash
sudo mount /dev/nvme0n1p2 /mnt
sudo mount /dev/nvme0n1p1 /mnt/boot/efi
for d in dev proc sys run; do sudo mount --rbind /$d /mnt/$d; done
sudo chroot /mnt
grub-install --target=x86_64-efi --efi-directory=/boot/efi
update-grub
exit
```

`chroot` makes the terminal act as if the installed system were running. [VERIFY: test on Mint 27 stable with Secure Boot enabled]

**5. How to verify.** GRUB lists Linux Mint and Windows Boot Manager, and both start.

**6. When professional assistance is required.** If Boot-Repair cannot find Linux, or Disks reports disk errors, stop: the disk may be failing and further repairs could lose data.

## 29.15 Insufficient disk space

**1. Symptoms.** Low disk space warnings; failed updates; files that will not save.

**2. Possible causes.** Timeshift snapshots on the system disk; cached packages; a large journal; unused Flatpak runtimes; a full Trash; large downloads.

**3. Diagnostic steps.** Run `df -h /`. Open **Menu ▸ Accessories ▸ Disk Usage Analyzer** and scan your home folder and `/`.

[SCREENSHOT SS-29-06: Disk Usage Analyzer ring chart of the home folder. Annotate: (1) largest folders, (2) Videos segment.]
*Figure 29.7 – Disk Usage Analyzer shows where your space has gone.*

**4. Recommended solutions.** Empty the Trash. In Timeshift, delete older snapshots, keeping a recent one, or move snapshots to another drive. Then:

```bash
sudo apt clean
sudo apt autoremove
sudo journalctl --vacuum-size=200M
flatpak uninstall --unused
```

These clear cached packages, remove unneeded dependencies, shrink the journal to 200 MB and remove unused Flatpak runtimes. Move large personal files to an external drive.

[SCREENSHOT SS-29-07: Timeshift with several snapshots listed. Annotate: (1) snapshot dates, (2) Delete button.]
*Figure 29.8 – Old Timeshift snapshots often fill the system disk.*

**5. How to verify.** `df -h /` shows at least 10–15% free.

**6. When professional assistance is required.** If the disk is too small, a technician can fit a larger SSD. *Don't Throw Away Your Old Laptop* covers storage upgrades in depth.

## 29.16 Slow performance

**1. Symptoms.** Slow start-up, lagging windows, constant disk activity.

**2. Possible causes.** Too little RAM; a hard disk rather than an SSD; heavy browser tabs; background updates; overheating.

**3. Diagnostic steps.** Sort processes by CPU and memory in **Menu ▸ Administration ▸ System Monitor**. Check free space (Section 29.15).

**4. Recommended solutions.** See Chapter 28, *Improving Performance on Older Computers*, for lighter desktops, start-up applications, swap and upgrades.

**5. How to verify.** Time the same task before and after each change.

**6. When professional assistance is required.** If the fan runs constantly or the machine shuts down when hot, it may need cleaning or new thermal paste.

## 29.17 Sleep and resume problems

**1. Symptoms.** The laptop will not wake, wakes to a black screen, or drains its battery while asleep.

**2. Possible causes.** Firmware bugs; the sleep mode in use; graphics drivers.

**3. Diagnostic steps.** Check the sleep modes:

```bash
cat /sys/power/mem_sleep
```

*Example output (yours will differ):*

```text
[s2idle] deep
```

The bracketed mode is active. `s2idle` is a light, software-managed sleep used by many modern laptops; `deep` is traditional suspend-to-RAM, absent on some newer machines. After a failed resume, check `journalctl -b -1 -p err`.

**4. Recommended solutions.** Install firmware updates with the **Firmware** application [VERIFY: Mint 27 stable – Firmware app name and inclusion], which uses `fwupd` and the Linux Vendor Firmware Service, or in the terminal:

```bash
fwupdmgr refresh
fwupdmgr get-updates
fwupdmgr update
```

Not every manufacturer publishes firmware this way; some updates need Windows. If problems began with an NVIDIA driver, try another version (Section 29.11). As a workaround, set the lid action to shut down in **Menu ▸ Preferences ▸ Power Management**.

> **⛭ ADVANCED PROCEDURE** — If `deep` is listed but `s2idle` misbehaves, test `deep` for one session with `echo deep | sudo tee /sys/power/mem_sleep`, then suspend. Risk: some machines will not wake and need a forced power-off, so save your work first.

**5. How to verify.** Suspend and resume five times, on battery and mains.

**6. When professional assistance is required.** If the battery drains fast even when switched off, it may be failing.

## 29.18 External monitor issues

**1. Symptoms.** A second screen is not detected, has the wrong resolution, or a dock's displays stay blank.

**2. Possible causes.** Faulty cables or adapters; the wrong monitor input; NVIDIA hybrid laptops with ports wired to the NVIDIA chip; docks using DisplayLink, which needs a separate driver.

**3. Diagnostic steps.** Try another cable and port and check the monitor's input. Open **Menu ▸ Preferences ▸ Display**. In the X11 session, `xrandr` lists detected outputs.

[SCREENSHOT SS-29-08: Display settings with laptop panel and external monitor side by side. Annotate: (1) monitor tiles, (2) resolution and refresh rate, (3) primary display option.]
*Figure 29.9 – Arrange displays and set the resolution in Display settings.*

**4. Recommended solutions.** Set resolution and refresh rate, and drag the tiles to match your desk. On NVIDIA hybrid laptops, install the proprietary driver. For DisplayLink docks, install the manufacturer's Ubuntu driver, accepting that it may break after kernel updates [VERIFY: DisplayLink Ubuntu 26.04 support].

**5. How to verify.** The layout survives a restart and replugging.

**6. When professional assistance is required.** If the port fails with every cable and system, it may be damaged.

> **ℹ IMPORTANT — When to seek a technician**
> Stop and get professional help if:
> - The computer smells of burning, clicks or grinds, or the battery is swollen.
> - The Disks app's SMART data reports the disk failing, or files are disappearing.
> - The fault occurs in Windows, the live session and Linux alike: that points to hardware.
> - The firmware is locked, or the device belongs to an employer or school.
> - You have important data and no backup. Let a technician copy it before any boot or partition repair.

## 29.19 Common mistakes

- Trying several fixes at once, so you cannot tell what worked.
- Pasting commands from old posts written for other distributions.
- Deleting lock files or forcing a shutdown during updates.
- Making `nomodeset` permanent instead of installing the right driver.
- Disabling Secure Boot when MOK enrolment would work.
- Posting `inxi` output without checking it for personal information.

## 29.20 Troubleshooting

If your problem is not listed, follow Sections 29.1 to 29.3.

> **[TESTING PLACEHOLDER HT-29-b]** Command verification for Chapter 29 on Mint 27 stable. *Author: run every command on a test installation, clear the [VERIFY] menu paths, and replace example output with captured output or keep the "yours will differ" label. Do not publish this box.*

## 29.21 Chapter summary

- Ask what changed, reproduce, gather evidence, change one thing at a time, verify.
- System Reports, `journalctl -b -p err` and `sudo dmesg` provide evidence; `inxi -Fxz` gives helpers your details.
- Most Linux hardware problems are driver problems; Driver Manager and updates fix the majority.
- Take a Timeshift snapshot before risky fixes, and treat ADVANCED procedures with care.
- A fault that appears in every operating system is usually hardware.

## 29.22 Practical exercises

1. Run `journalctl -b -p err` and `sudo dmesg | tail -n 40`. Search for the meaning of two messages.
2. Run `inxi -Fxz` and highlight anything you would remove before posting.
3. Open the GRUB menu at start-up and find **Advanced options**. Change nothing; press **Esc**.
4. Use Disk Usage Analyzer to find your three largest folders.

## 29.23 Key terminology

- **Journal** – The main system log, read with `journalctl`.
- **inxi** – A tool that summarises your system for support requests.
- **rfkill** – Shows and changes whether wireless radios are blocked.
- **PipeWire** – Mint's sound server; WirePlumber manages its connections.
- **nomodeset** – A temporary boot option that disables kernel graphics mode-setting.
- **MOK (Machine Owner Key)** – A key you enrol so Secure Boot accepts locally signed drivers.
- **os-prober** – The tool GRUB uses to detect other operating systems.
- **fwupd** – The service that installs firmware updates on Linux.
