# Chapter 9 – Trying Linux Without Installing It

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what a live session is and what it can and cannot tell you about your computer.
> - Start Linux Mint from your USB installer without changing anything on your internal disk.
> - Test networking, sound, video, input devices, displays and USB ports in a structured order.
> - Record the results in a pre-installation compatibility checklist.
> - Decide, on the evidence, whether to install, dual-boot or stop.

## 9.1 What a live session is

In Chapter 8, *Creating a Bootable Linux USB Drive*, you wrote the Linux Mint ISO image to a USB stick. That stick does two jobs. It contains the installer, and it contains a complete, working copy of Linux Mint that runs directly from the USB drive and your computer's memory (RAM).

Running Mint this way is called a **live session**. Nothing is written to your internal disk unless you deliberately start the installer or open a disk tool and change something. When you shut down, the computer goes back to Windows exactly as it was.

Think of it as a test drive: you learn a lot, but not what ownership feels like after a year.

[DIAGRAM DG-09-01: Live session versus installed system – USB drive and RAM on the left (live session, temporary), internal disk on the right (installed system, permanent); arrow showing that the internal disk is untouched during a live session.]
*Figure 9.1 – In a live session, Linux runs from the USB drive and memory. Your internal disk is left alone.*

## 9.2 The limits of a live session

A live session is the best free hardware test available, but it has three limits.

**It is slower.** USB sticks, especially older USB 2.0 ones, are much slower than an internal SSD. Programs open slowly and the desktop may pause. Do not judge Linux performance from a live session.

**Changes are not saved.** Anything you install, any Wi-Fi password you type and any file you save to the desktop disappears when you shut down. That is the point: the live session is disposable.

**Some drivers are not yet installed.** A driver is the small piece of software that lets the operating system talk to a piece of hardware. Linux Mint includes thousands of drivers, but a few, such as proprietary NVIDIA graphics drivers and some Broadcom Wi-Fi drivers, are added after installation through Driver Manager (see Chapter 10, *Installing Linux Mint*). So treat live-session results as a **lower bound**: if something works now, it should work after installation; if it does not work now, it may still be fixable.

> **ℹ IMPORTANT** — A failed test in a live session is not automatically a deal-breaker. Write down exactly what failed. Section 9.6 explains which failures are usually fixable and which usually are not.

## 9.3 Starting the live session

**Prerequisites:** the Mint USB installer from Chapter 8; your computer's boot menu key (Chapter 8 lists the common ones); the computer plugged into mains power.

1. Shut the computer down completely. (On Windows, hold **Shift** while clicking **Shut down** to force a full shutdown rather than Fast Startup.)
2. Insert the USB installer.
3. Switch on and immediately tap the boot menu key repeatedly.
4. Choose the USB drive from the list. On UEFI computers it may appear twice; pick the entry that starts with **UEFI**.
   *The Linux Mint boot menu (GRUB) appears.*
5. Choose the first option, which starts Linux Mint normally [VERIFY: Mint 27 stable]. If the screen stays black or garbled, restart and choose the compatibility option instead (Section 10.3 explains it).
6. Wait. On a slow USB stick this can take a couple of minutes.
   *The Cinnamon desktop appears, with an* ***Install Linux Mint*** *icon on the desktop* [VERIFY: Mint 27 stable].

[SCREENSHOT SS-09-01: Linux Mint 27 live session desktop immediately after boot. Annotate: (1) Install Linux Mint icon – do not double-click yet, (2) network icon in the panel, (3) sound icon, (4) Menu button.]
*Figure 9.2 – The live session desktop. Leave the install icon alone for now.*

> **✔ BEGINNER TIP** — You can leave Secure Boot switched on. Linux Mint supports it. If the computer refuses to boot the stick, see the troubleshooting table in Section 9.9 before changing any firmware settings.

**Check that it worked:** open **Menu ▸ Administration ▸ System Reports** or **Menu ▸ Administration ▸ System Info** [VERIFY: Mint 27 stable] and confirm that your processor and memory are listed correctly.

## 9.4 A structured test routine

Test in the order below. Networking comes first because several later tests (and Driver Manager) need an internet connection. Tick each item in Table 9.1 as you go.

### 9.4.1 Wi-Fi and Ethernet

1. Click the network icon in the bottom-right of the panel.
2. Choose your Wi-Fi network and enter the password.
   *The icon changes to show signal bars.*
3. Open Firefox and load two or three websites.
4. If you have an Ethernet cable, plug it in and repeat.

If no Wi-Fi networks appear at all, note the Wi-Fi chipset (see Section 9.6). This is the most common live-session problem, and often fixable.

### 9.4.2 Bluetooth

1. Click the Bluetooth icon in the panel, or open **Menu ▸ Preferences ▸ Bluetooth** [VERIFY: Mint 27 stable].
2. Put a Bluetooth mouse, headphones or speaker into pairing mode and pair it.
3. Use it for a minute.

### 9.4.3 Sound and microphone

1. Click the sound icon and set the volume to about half.
2. Play a YouTube video in Firefox. Check the built-in speakers and the headphone socket.
3. Open **Menu ▸ Preferences ▸ Sound**, go to the **Input** tab and speak. *The input level bar should move.*
4. If you use HDMI or DisplayPort audio, select that output in the **Output** tab and test it.

[SCREENSHOT SS-09-02: Sound settings, Input tab, with the input level meter responding to speech. Annotate: (1) Input tab, (2) device selector, (3) level meter.]
*Figure 9.3 – Testing the microphone. The bar moves when the microphone hears you.*

### 9.4.4 Webcam

Open a browser-based camera test, or a video-call site you already use, and allow camera access. Alternatively install a webcam viewer from the Software Manager; it will vanish at shutdown, which is fine. Check that the image appears and the privacy light comes on.

### 9.4.5 Touchpad, touchscreen and keyboard

- **Touchpad:** move the pointer, tap to click, two-finger scroll. Settings are under **Menu ▸ Preferences ▸ Mouse and Touchpad**.
- **Touchscreen:** tap icons, drag a window, and try a scroll in Firefox. Pinch-to-zoom support varies.
- **Keyboard:** open the Text Editor and type every key, including **£**, **@**, **"** and **#**. If symbols are in the wrong place, the layout is wrong, not broken: add your layout under **Menu ▸ Preferences ▸ Keyboard ▸ Layouts**.
- **Function keys:** try volume, brightness, mute, keyboard backlight and aeroplane mode. Some laptops need **Fn** held down; others reverse this in the firmware settings.

[SCREENSHOT SS-09-03: Keyboard settings, Layouts tab, with English (UK) added. Annotate: (1) Layouts tab, (2) "+" button to add a layout, (3) selected UK layout.]
*Figure 9.4 – Fixing a wrong keyboard layout takes seconds and is not a hardware fault.*

### 9.4.6 Graphics and external monitors

1. Open **Menu ▸ Preferences ▸ Display**. Check that the resolution matches your screen's native resolution.
2. Drag a window around quickly and play a full-screen video. Note any tearing or stuttering, remembering that proprietary graphics drivers are not yet installed.
3. Connect an external monitor or projector by HDMI, DisplayPort or USB-C. Check that it is detected and that you can choose mirrored or extended mode.

### 9.4.7 USB devices

Plug in a USB memory stick, an external hard drive, a phone (in file-transfer mode) and a printer if you have one. Check each USB port, including USB-C. The file manager (Nemo) should show storage devices automatically.

> **⚠ DATA LOSS WARNING** — When an external drive opens in the live session, only look at files. Do not format, repartition or "fix" any drive from the live session unless you have a backup and a clear reason. The Disks tool can erase a drive in two clicks.

### 9.4.8 Sleep and resume

1. Close the laptop lid, or choose **Menu ▸ Quit ▸ Suspend** [VERIFY: Mint 27 stable].
2. Wait 30 seconds, then open the lid or press the power button.
3. Check that the screen, Wi-Fi, sound and touchpad all return.

Sleep problems are worth recording carefully. They are among the harder issues to fix on some laptops.

## 9.5 The pre-installation compatibility checklist

Use Table 9.1 as you test. A printable version is provided as a downloadable companion resource [VERIFY: companion resource ID].

*Table 9.1 – Pre-installation compatibility checklist*

| Item | What to test | Pass | Fail | Notes |
|---|---|---|---|---|
| Wi-Fi | Connect, browse three sites | ☐ | ☐ | |
| Ethernet | Plug in cable, browse | ☐ | ☐ | |
| Bluetooth | Pair and use a device | ☐ | ☐ | |
| Speakers / headphones | Play a video; test socket | ☐ | ☐ | |
| HDMI / DisplayPort audio | Select output, play sound | ☐ | ☐ | |
| Microphone | Input level moves | ☐ | ☐ | |
| Webcam | Image appears | ☐ | ☐ | |
| Touchpad | Move, tap, two-finger scroll | ☐ | ☐ | |
| Touchscreen | Tap, drag, scroll | ☐ | ☐ | |
| Keyboard layout | £ @ " # in correct places | ☐ | ☐ | |
| Function keys | Volume, brightness, mute, Wi-Fi | ☐ | ☐ | |
| Graphics | Native resolution, smooth video | ☐ | ☐ | |
| External monitor | Detected; mirror and extend | ☐ | ☐ | |
| USB ports (each) | Stick, drive, phone | ☐ | ☐ | |
| Printer | Detected (full setup in Ch. 23) | ☐ | ☐ | |
| Sleep and resume | Everything returns after resume | ☐ | ☐ | |
| Battery indicator | Shows charge, changes on unplug | ☐ | ☐ | |

> **[TESTING PLACEHOLDER HT-09-1]** Completed checklist from the author's primary test laptop in a Mint 27 live session. Record make/model, CPU, RAM, storage, firmware mode, Secure Boot state, Mint version and USB stick type, then each Pass/Fail with notes. *Author: run the test routine in Section 9.4 and insert results as a worked example. Do not publish this box.*

## 9.6 Reading your results

Not all failures are equal. Use this rough guide.

**Usually fixable after installation:** Wi-Fi missing on some Broadcom or very new chipsets; poor graphics performance on NVIDIA cards; wrong keyboard layout; function keys that need **Fn** swapped in the firmware settings.

**Sometimes fixable, needs research:** fingerprint readers; some webcams on very new laptops; touchscreen gestures; sleep problems; specialist audio hardware.

**Often not fixable, or not worth the effort:** hardware that only has Windows drivers and no Linux support from the manufacturer; some security cameras built into tablets; very new hardware released after the kernel in the ISO.

To research a failure, find the exact chipset name. Open a terminal with **Ctrl**+**Alt**+**T** and run:

```bash
lspci -nn
lsusb
```

`lspci` lists internal devices such as the Wi-Fi card and graphics chip; `lsusb` lists USB devices, including many built-in webcams. Search the web for the chipset name plus "Linux Mint" or "Ubuntu 26.04".

*Example output (yours will differ):*

```text
02:00.0 Network controller [0280]: Intel Corporation Wi-Fi 6 AX201 [8086:a0f0]
```

[SCREENSHOT SS-09-04: Terminal showing `lspci -nn` output with the network controller line highlighted. Annotate: (1) device description, (2) vendor:device ID in square brackets.]
*Figure 9.5 – The vendor and device ID in square brackets are the most useful thing to search for.*

## 9.7 Making the decision

After testing, you will be in one of three positions:

- **Everything important works.** Go on to Chapter 10 (whole-disk install) or Chapter 11, *Keeping Windows and Linux Together* (dual boot).
- **Something important fails but looks fixable.** Consider dual-booting first, so Windows is available while you work on it.
- **Something essential fails and cannot be fixed.** Linux may not suit this computer. That is a legitimate result; Chapter 1 sets out the alternatives.

## 9.8 Common mistakes

- **Judging speed from the live session.** It runs from USB and will be slower than an installed system.
- **Assuming a wrong keyboard layout is a fault.** It is a setting.
- **Testing only Wi-Fi and the browser.** Sleep, external monitors and the microphone are the items people most often discover too late.
- **Disabling Secure Boot at the first hurdle.** Mint supports Secure Boot; look for the real cause first.

## 9.9 Troubleshooting

*Table 9.2 – Live session problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| Computer boots straight into Windows | USB not selected, or Fast Startup | Full shutdown (**Shift**+**Shut down**); use boot menu key |
| USB not listed in boot menu | Badly written stick, or USB port issue | Rewrite stick (Ch. 8); try another port |
| Black or garbled screen after GRUB | Graphics driver issue | Choose compatibility mode (Section 10.3) |
| "Security violation" message | Secure Boot rejected the image | Re-download and verify the ISO (Ch. 7); check firmware is up to date |
| No Wi-Fi networks listed | Driver not included | Use Ethernet; note chipset; check after install |

Chapter 29, *Solving Common Linux Problems*, covers these in more depth.

## 9.10 Chapter summary

- A live session runs Linux Mint from the USB drive and RAM without changing your internal disk.
- It is slower than an installed system, forgets everything at shutdown and lacks some drivers, so results are a lower bound.
- Test networking first, then Bluetooth, sound, microphone, webcam, input devices, graphics, monitors, USB and sleep.
- Record results in the compatibility checklist and research failures using the chipset name from `lspci -nn` or `lsusb`.
- A failed test is a reason to investigate, not necessarily to give up, and "Linux does not suit this computer" is a valid conclusion.

## 9.11 Practical exercises

1. Start a live session and complete every row of Table 9.1.
2. Find the exact model of your Wi-Fi card using `lspci -nn` and write it in the Notes column.
3. Add a second keyboard layout, switch between them from the panel, then remove it.
4. Suspend and resume the computer three times. Note anything that does not come back.
5. Using your results, write one sentence stating whether you will install, dual-boot or stop, and why.

## 9.12 Key terminology

- **Live session** – Linux running from a USB drive and RAM without being installed.
- **Driver** – software that lets the operating system control a piece of hardware.
- **Proprietary driver** – a driver whose source code is not public, such as NVIDIA's graphics driver.
- **Chipset** – the specific chip inside a device (for example the Wi-Fi card) that determines which driver it needs.
- **GRUB** – the boot menu program used by Linux Mint.
- **Suspend (sleep)** – a low-power state in which the computer's memory is kept powered so work resumes quickly.
