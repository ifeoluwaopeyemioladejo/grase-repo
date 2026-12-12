# Chapter 23 – Connecting Printers, Scanners and Other Devices

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain how Linux Mint prints, and add USB and network printers.
> - Install manufacturer drivers when driverless printing is not enough.
> - Scan documents with the Document Scanner app.
> - Pair Bluetooth devices and choose the right headset profile.
> - Set up external monitors, USB storage and docking stations.
> - Choose a graphics driver in Driver Manager.

## 23.1 How printing works on Linux

Linux Mint prints through **CUPS** (Common UNIX Printing System), the same printing system used by macOS. CUPS accepts print jobs from applications, converts them into a form the printer understands, and queues them. You rarely deal with CUPS directly; the **Printers** tool is a friendly front end.

The biggest change in recent years is **driverless printing**. Most network printers sold since roughly 2015 support **IPP Everywhere** or Apple's **AirPrint** [VERIFY: date range]. These standards let the computer ask the printer what it can do (paper sizes, colour, duplex) and send jobs in a standard format, with no model-specific driver. Many USB printers support the same standard over USB (IPP-over-USB).

> **✔ BEGINNER TIP** — Before buying a printer for Linux, check that it lists **AirPrint** or **IPP Everywhere** support. That is the best predictor of trouble-free printing on any operating system.

[DIAGRAM DG-23-01: Print path – application → CUPS queue → (driverless IPP) → network printer; and application → CUPS → manufacturer driver → USB printer.]
*Figure 23.1 – Driverless printing removes the model-specific driver from the chain.*

## 23.2 Adding a printer

### USB printers

1. Switch the printer on and connect the USB cable.
2. Wait about 30 seconds. Mint usually detects the printer and shows a notification that it is ready.
3. Open **Menu ▸ Administration ▸ Printers** [VERIFY: Mint 27 stable] and confirm the printer is listed.

### Network and wireless printers

The printer must first be on the same network as your computer, using its own control panel or the manufacturer's setup method (often WPS or a temporary Wi-Fi connection).

1. Open **Printers** and click **Add**.
   *The New Printer window opens and searches the network.*
2. Expand **Network Printer**. Your printer should appear, often listed twice: once as **IPP** or **driverless** and once by protocol name.
3. Select the **driverless/IPP Everywhere** entry where offered, and click **Forward**.
4. Accept or edit the printer's name and click **Apply**.
5. When asked, click **Print Test Page**.

[SCREENSHOT SS-23-01: Printers tool – New Printer window with a detected network printer, driverless entry highlighted. Annotate: (1) Network Printer list, (2) driverless/IPP entry, (3) Forward button.]
*Figure 23.2 – Choosing the driverless connection for a network printer.*

[SCREENSHOT SS-23-02: Printers window showing the new printer with its Properties dialog and the Print Test Page button. Annotate: (1) printer icon, (2) default printer tick, (3) Print Test Page.]
*Figure 23.3 – Printing a test page confirms the whole chain works.*

**Check that it worked:** the test page prints, and the printer appears in the **Print** dialog of LibreOffice or Firefox.

If the printer is not found automatically, choose **Find Network Printer** and type its IP address, shown on its control panel or network configuration page.

## 23.3 Manufacturer drivers

Driverless printing covers basic printing well. You may need a manufacturer driver for older printers, for advanced features (stapling, special trays, ink levels) or for multifunction devices.

- **HP:** HP maintains **HPLIP**, available from Mint's repositories. Install it and run the setup tool:

```bash
sudo apt install hplip hplip-gui
hp-setup
```

  Some HP models also need a proprietary plug-in, which `hp-setup` offers to download.
- **Brother, Canon and Epson:** each provides Linux drivers on its support website, usually as `.deb` packages for Ubuntu-based systems. Download only from the manufacturer's own site, choosing the 64-bit `.deb` version. Some Epson inkjet drivers are already in Mint's repositories [VERIFY: package names for Ubuntu 26.04].

> **ℹ IMPORTANT** — Some cheap printers, particularly older "host-based" or GDI models, have no Linux support at all. If neither driverless printing nor a manufacturer driver works, the printer may simply be unsuitable.

> **[TESTING PLACEHOLDER HT-23-1]** Printer and scanner compatibility on Mint 27: one HP, one Brother, one Canon and one Epson device (USB and network where possible). *Author: record model, connection, driverless result, vendor-driver result, and scanning result. Do not publish this box.*

### The CUPS web interface

> **⛭ ADVANCED PROCEDURE** — Prerequisite: none. Risk: low, but changing settings can stop printing. Beginners can skip this.

CUPS has its own web interface. Open a browser and go to `http://localhost:631`. It shows every printer and queue, lets you cancel stuck jobs, and offers settings not available in the Printers tool. Administrative tasks ask for your username and password.

## 23.4 Scanners

Linux scans through **SANE** (Scanner Access Now Easy). Modern network multifunction printers usually support **eSCL** (the scanning partner of AirPrint) or WSD, which the `sane-airscan` package handles without model-specific drivers [VERIFY: installed by default in Mint 27].

1. Open **Document Scanner** from the menu.
2. Wait for your scanner to appear in the drop-down list.
3. Choose **Single Page**, **All Pages From Feeder** or similar, then click **Scan**.
4. Click **Save** and choose PDF for documents or JPEG/PNG for photographs.

[SCREENSHOT SS-23-03: Document Scanner with a scanned page preview. Annotate: (1) scanner selection, (2) Scan button and mode, (3) Save button.]
*Figure 23.4 – Scanning a document. Save as PDF for multi-page documents.*

To check whether Linux can see the scanner at all:

```bash
scanimage -L
```

*Example output (yours will differ):*

```text
device `airscan:e0:Brother MFC-L2750DW' is a eSCL Brother MFC-L2750DW ip=192.168.1.40
```

HP scanners are supported through HPLIP. Brother and Epson publish separate scanner drivers alongside their printer drivers.

## 23.5 Bluetooth devices

Mint manages Bluetooth with **Blueman** (**Bluetooth Manager**), reached from the panel's Bluetooth icon [VERIFY: Mint 27 stable].

1. Put the device in pairing mode (see its instructions; usually a long button press).
2. Click the Bluetooth icon in the panel and choose **Devices** or **Search**.
3. Select the device and click **Pair**. Confirm any code shown on both devices.
4. Click **Connect** (or mark the device as **Trusted** to reconnect automatically).

[SCREENSHOT SS-23-04: Blueman Bluetooth Devices window with a discovered headset. Annotate: (1) Search button, (2) device entry, (3) right-click menu with Pair/Connect/Trust.]
*Figure 23.5 – Pairing a Bluetooth device in Bluetooth Manager.*

### Headsets: the two profiles

Bluetooth headphones work in two modes, and confusion between them is the most common Bluetooth complaint:

*Table 23.1 – Bluetooth audio profiles.*

| Profile | Sound quality | Microphone | Use for |
|---|---|---|---|
| A2DP | High | No | Music, video |
| HFP (Hands-Free) | Lower, "phone call" quality | Yes | Video calls |

Mint uses **PipeWire** as its sound system, which switches to HFP when an application opens the microphone and can use improved call codecs where the headset supports them. If music suddenly sounds muffled, the headset is probably stuck in HFP. Right-click the device in Bluetooth Manager and choose the high-fidelity (A2DP) profile, or select it in **Sound** settings [VERIFY: Mint 27 stable labels].

> **🔒 SECURITY WARNING** — Pair only devices you own, in private. Turn Bluetooth off when you do not need it to reduce exposure to attacks on the wireless stack.

## 23.6 External monitors

Plug in the monitor, then open **Menu ▸ Preferences ▸ Display**.

1. Drag the monitor rectangles to match their physical arrangement.
2. Select the **primary** display (where the panel appears).
3. Set **resolution** and **refresh rate** for each screen; the highest resolution is normally correct.
4. Set **scaling** if text is too small on a high-resolution screen.
5. Click **Apply**, then **Keep this configuration** within the countdown.

[SCREENSHOT SS-23-05: Display settings with two monitors arranged side by side. Annotate: (1) monitor rectangles, (2) primary display setting, (3) resolution and refresh rate, (4) scaling options, (5) Apply.]
*Figure 23.6 – Arranging two displays. Drag the rectangles to match your desk.*

> **⚙ TECHNICAL NOTE** — Whole-number scaling (100%, 200%) is reliable. **Fractional scaling** (125%, 150%) is offered but, in the default X11 session, can make some applications blurry and uses more graphics power. The Wayland session in Mint 27 may handle it better [VERIFY: Cinnamon 6.8 fractional scaling behaviour]. Mixing different scales across monitors is where problems are most likely.

## 23.7 USB storage

USB sticks and external drives appear on the desktop and in Nemo's sidebar when plugged in. Linux reads and writes FAT32, exFAT and NTFS, so drives formatted on Windows work normally.

> **⚠ DATA LOSS WARNING** — Always click the eject symbol beside the drive in Nemo and wait for the message that it is safe to remove. Unplugging during a write can corrupt files, because Linux may still be copying data in the background after the progress bar finishes.

To reformat a stick, use **USB Stick Formatter** — after copying off anything you want to keep.

## 23.8 Docking stations

USB-C and Thunderbolt docks that use **DisplayPort Alternate Mode** or Thunderbolt generally work without drivers: the dock's monitors, Ethernet and USB ports appear as normal hardware. Thunderbolt devices may need authorising the first time [VERIFY: Mint 27 stable prompt].

**DisplayLink** docks are different. They compress video over USB and need a proprietary driver from Synaptics. Linux drivers exist for Ubuntu-based systems, but:

- The driver must be installed separately and may need reinstalling after kernel updates.
- With Secure Boot on, its kernel module needs MOK enrolment (see Chapter 22, *Running Windows Applications on Linux*).
- Performance is lower than a direct connection; it is unsuitable for gaming or smooth video.

If you are buying a dock, avoid DisplayLink models unless you have no alternative.

> **[TESTING PLACEHOLDER HT-23-2]** Test one USB-C (Alt Mode) dock and one DisplayLink dock with a Mint 27 laptop. *Author: record monitors, Ethernet, USB, charging, and behaviour after a kernel update. Do not publish this box.*

## 23.9 Graphics drivers

**Intel** and **AMD** graphics drivers are built into the Linux kernel and the Mesa graphics library. They need no installation and update with the system.

**NVIDIA** cards work out of the box with the open-source **nouveau** driver (and, on newer cards, the **NVK** Vulkan driver), which is fine for the desktop but slower for games and 3D. For full performance, open **Menu ▸ Administration ▸ Driver Manager**, select the **recommended** NVIDIA driver, click **Apply Changes**, and restart.

[SCREENSHOT SS-23-06: Driver Manager listing NVIDIA driver options with the recommended entry selected. Annotate: (1) recommended driver, (2) open-source option, (3) Apply Changes.]
*Figure 23.7 – Driver Manager offers tested NVIDIA drivers.*

Driver Manager may also prompt for MOK enrolment on Secure Boot systems; follow the same steps as in Section 22.6. If the screen is black after a driver change, see Chapter 29, *Solving Common Linux Problems*. Gaming-specific advice is in Chapter 20.

## 23.10 Common mistakes

- **Installing a vendor driver before trying driverless printing.**
- **Choosing the wrong entry** when a network printer appears twice.
- **Downloading drivers from unofficial sites.**
- **Blaming the headset** when it is simply in HFP mode.
- **Unplugging USB drives without ejecting.**
- **Buying a DisplayLink dock** without checking.

## 23.11 Troubleshooting

*Table 23.2 – Quick fixes. See Chapter 29 for more.*

| Symptom | Likely cause and fix |
|---|---|
| Printer not found on network | Different network or guest Wi-Fi; add by IP address. |
| Jobs stuck in queue | Cancel them in Printers or at `localhost:631`; restart the printer. |
| Scanner not listed | Run `scanimage -L`; install the vendor's scanner driver. |
| Headset sounds muffled | Switch to the A2DP profile. |
| Second monitor black | Check cable and input; try another port; check Display settings. |
| Black screen after NVIDIA install | Boot to recovery mode (Chapter 29). |

## 23.12 Chapter summary

CUPS handles printing, and most modern printers work driverless through IPP Everywhere or AirPrint. Use manufacturer drivers (such as HPLIP) only when needed. Document Scanner and SANE cover scanning. Bluetooth headsets switch between A2DP and HFP; know which you need. Display settings handle multiple monitors, though fractional scaling has caveats. Avoid DisplayLink docks where possible, and let Driver Manager handle NVIDIA drivers.

## 23.13 Practical exercises

1. Find out whether your printer supports AirPrint or IPP Everywhere, then add it and print a test page.
2. Scan a page with Document Scanner and save it as a PDF.
3. Pair a Bluetooth device. If it is a headset, compare A2DP and HFP sound quality.
4. Open Driver Manager and note which drivers it recommends for your computer.

## 23.14 Key terminology

- **CUPS** — the printing system used by Linux and macOS.
- **Driverless printing** — printing via standard protocols (IPP Everywhere, AirPrint) without a model-specific driver.
- **SANE / eSCL** — Linux's scanning framework / a driverless network scanning protocol.
- **A2DP / HFP** — Bluetooth profiles for high-quality audio / calls with a microphone.
- **PipeWire** — Mint's sound and video system.
- **DisplayLink** — a USB video technology that needs a proprietary driver.
- **Fractional scaling** — enlarging the display by non-whole amounts such as 125%.
