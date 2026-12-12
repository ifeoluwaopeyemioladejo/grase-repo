# Chapter 12 – Installing Linux on Unusual and Older Computers

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Use a four-step framework to assess any computer before installing Linux.
> - Recognise the issues commonly reported on Dell, HP, Lenovo, Acer and ASUS computers, without assuming every model behaves the same.
> - Judge whether an Intel-based Apple Mac or Microsoft Surface is a sensible Linux candidate, and what the risks are.
> - Explain the options for running Linux on a Chromebook, and why replacing its firmware is a high-risk step.
> - Choose a suitable desktop and distribution for a low-powered computer, and recognise a 32-bit-only machine that cannot run Linux Mint.

## 12.1 Why this chapter is different

Chapters 9 to 11 assumed an ordinary Windows laptop or desktop. Many readers will be working on something less ordinary: a ten-year-old office desktop, a MacBook that no longer receives macOS updates, a Surface tablet or a Chromebook that has reached the end of its update life.

This chapter does not promise that any brand "works with Linux". It cannot. Within one manufacturer, a single product line can contain models with different Wi-Fi cards, graphics chips and firmware, and even two laptops sold under the same name may differ inside. What the chapter offers is a method, plus the issues most often reported for each type of machine, so you know where to look.

> **ℹ IMPORTANT** — Nothing in this chapter is a guarantee about your specific model. Your own live-session test (Chapter 9, *Trying Linux Without Installing It*) is the only evidence that counts. The testing boxes in this chapter will hold the author's results from real devices; until then, no per-model findings are given.

If you are reviving an older machine, *Don't Throw Away Your Old Laptop* covers hardware upgrades such as SSDs and memory in depth.

## 12.2 The four-step assessment framework

Use these four steps for every computer in this chapter.

**Step 1 – Identify exactly what you have.** Record the full model number (from the label underneath or the battery compartment), processor, RAM, storage type and size, and Wi-Fi card. In Windows, **Settings ▸ System ▸ About** and **Device Manager** give most of this. In a live session, use:

```bash
inxi -Fxz
```

`inxi` prints a hardware summary; `-F` means full, `-x` adds extra detail and `-z` hides private details such as serial numbers and network addresses, so the output is safe to post on a forum. If `inxi` is not present, `lspci -nn` and `lsusb` (Section 9.6) give the essentials.

[SCREENSHOT SS-12-01: Terminal in a Mint live session showing `inxi -Fxz` output. Annotate: (1) Machine/model line, (2) CPU line, (3) Network section with Wi-Fi chipset, (4) Drives section.]
*Figure 12.1 – A hardware summary from* `inxi -Fxz`*, safe to share because private details are filtered.*

**Step 2 – Check the firmware.** Note whether the computer uses UEFI or legacy BIOS, whether Secure Boot is on, and the storage mode (AHCI, RAID or Intel RST/VMD). Update the firmware from the manufacturer's website while Windows is still installed, because most firmware updaters run only in Windows.

**Step 3 – Search before you commit.** Search for your exact model number plus "Linux Mint" or "Ubuntu 26.04". Prefer recent reports. Ubuntu's certified hardware lists on ubuntu.com are a useful starting point for business models; certification for Ubuntu is a good sign for Mint, which shares its base, but not a promise.

**Step 4 – Live-test, then choose the safest route.** Run the Chapter 9 checklist. Where a case study below offers several routes, start with the one that changes least.

[DIAGRAM DG-12-01: Four-step assessment framework – Identify → Check firmware → Search → Live-test → decision (install / dual-boot / lighter distro / do not proceed).]
*Figure 12.2 – The same four steps apply to every computer, whatever the badge on the lid.*

[SCREENSHOT SS-12-02: Typical UEFI firmware settings screen showing the storage/SATA operation option and Secure Boot status. Annotate: (1) storage mode setting (AHCI/RAID), (2) Secure Boot state, (3) firmware version.]
*Figure 12.3 – Record the storage mode, Secure Boot state and firmware version before you start. Layouts differ by manufacturer.*

*Table 12.1 – Common firmware keys (vary by model; check your manual)*

| Manufacturer | Boot menu | Firmware settings | Notes |
|---|---|---|---|
| Dell | **F12** | **F2** | |
| HP | **F9** (or **Esc** then **F9**) | **F10** | **Esc** shows a startup menu |
| Lenovo | **F12** (or **Fn**+**F12**) | **F1** or **F2** | Some models have a pinhole Novo button |
| Acer | **F12** | **F2** | F12 menu may need enabling in firmware |
| ASUS | **Esc** or **F8** | **F2** or **Del** | |
| Apple Intel Mac | Hold **Option** (**Alt**) | – | Shows Startup Manager |

## 12.3 Case study template

Each case study follows the same pattern: **typical issues**, **what to check first**, **the safe route**, and a testing box for the author's own device. The testing boxes use these fields:

> **[TESTING PLACEHOLDER HT-12-x template]** Make/model · CPU · RAM · Storage · Firmware mode (UEFI/legacy) · Secure Boot (on/off/not available) · Distribution and version · Results (each Chapter 9 checklist item: Pass/Fail/Notes) · Fixes applied. *Author: complete for a real device. Do not publish this box.*

## 12.4 Older Dell laptops and desktops

**Typical issues.** Many Dell business desktops and laptops (OptiPlex, Latitude, Precision lines) are popular second-hand Linux machines, and Dell has sold some models with Ubuntu pre-installed. Problems that do occur often involve the storage controller being set to **RAID On** (Intel RST) rather than AHCI, which can hide the internal disk from the installer, and some consumer models with Wi-Fi cards that need extra drivers.

**What to check first.** In firmware settings (**F2**), look at the storage or SATA operation setting. Check whether the model appears on Ubuntu's certified hardware list.

**Safe route.** If the installer cannot see the disk and you are doing a whole-disk install, change the storage mode to AHCI.

> **⚠ DATA LOSS WARNING** — Changing from RAID/RST to AHCI on a computer that still runs Windows can stop Windows starting. If you plan to keep Windows, research the Windows-side preparation for your model first, or do not change the setting. Back up before touching it.

> **[TESTING PLACEHOLDER HT-12-1]** Dell device. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.5 HP laptops and desktops

**Typical issues.** HP's business ranges (EliteBook, ProBook, EliteDesk, ProDesk) are common in refurbished stock and often install without fuss. Reported issues include some Realtek Wi-Fi cards in consumer models, function keys needing a firmware setting to change, and firmware security features such as HP Sure Start that are unfamiliar to beginners. Do not turn those off without a clear reason.

**What to check first.** Update the firmware (HP calls it BIOS even on UEFI machines) from HP's support site while Windows is installed. Note the Wi-Fi chipset from `lspci -nn`.

**Safe route.** Leave Secure Boot on. If the Wi-Fi card is not detected, connect by Ethernet or phone USB tethering and check Driver Manager after installation.

> **[TESTING PLACEHOLDER HT-12-2]** HP device. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.6 Lenovo ThinkPads

**Typical issues.** ThinkPads have a long-standing reputation among Linux users, and many are sold refurbished with good keyboards and replaceable parts. That reputation is not a promise for every model. Fingerprint readers, some recent webcams and some sleep states vary from model to model, and newer models may need a recent kernel.

**What to check first.** In firmware settings, check the sleep state option if your model offers one (sometimes listed as "Windows" versus "Linux" sleep) [VERIFY: model-specific]. Update the firmware first; on some recent models Lenovo also publishes firmware updates through the Linux Vendor Firmware Service, which Mint can install through the **Firmware** tool or `fwupdmgr` [VERIFY: Mint 27 stable – firmware updater app].

**Safe route.** Install normally with Secure Boot on. Test sleep and resume carefully during the live session.

> **[TESTING PLACEHOLDER HT-12-3]** Lenovo ThinkPad. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.7 Acer and ASUS laptops

**Typical issues.** Both brands cover everything from cheap student laptops to gaming machines, so experiences vary widely. Reported issues include the **F12** boot menu being switched off by default on some Acer models, laptops using Intel VMD/RST storage mode, and gaming models with hybrid NVIDIA graphics that need the proprietary driver from Driver Manager for good performance and battery behaviour. Some cheaper models use eMMC storage (Section 12.11).

**What to check first.** On Acer, if **F12** does nothing, enable the boot menu in firmware settings (**F2**). On some Acer models, firmware settings are locked until you set a supervisor password; if you set one, record it carefully, because a forgotten firmware password can need a repair service to clear. On gaming laptops, note whether there are two graphics chips (`lspci -nn` lists both).

[SCREENSHOT SS-12-03: Acer firmware settings, Main tab, with "F12 Boot Menu" set to Enabled. Annotate: (1) F12 Boot Menu option, (2) save-and-exit key hint.]
*Figure 12.4 – Enabling the boot menu on an Acer laptop. The option name may differ on your model.*

**Safe route.** Install with Secure Boot on. After first boot, run Driver Manager (Section 10.10.3) before judging graphics or battery life.

> **[TESTING PLACEHOLDER HT-12-4]** Acer device. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

> **[TESTING PLACEHOLDER HT-12-5]** ASUS device. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.8 Intel-based Apple Macs

Only Intel-based Macs are covered here. Macs with Apple's own M-series processors use a different architecture and cannot run Linux Mint [VERIFY: current status].

**Typical issues.** Macs fall into two groups.

- **Pre-T2 Macs** (most Intel models before 2018) are generally workable. The most common problem is Broadcom Wi-Fi, which usually needs a proprietary driver installed after setup. Keyboard backlight, function keys and some webcams may need extra configuration.
- **T2 Macs** (most Intel models from 2018 to 2020) contain Apple's T2 security chip, which controls the internal keyboard, trackpad, audio and storage in ways the standard kernel does not fully support. They need a specially patched kernel from a community project, and the details vary by model.

The earliest Intel Macs, with 32-bit processors or 32-bit firmware, cannot run current Mint [VERIFY: model years].

**What to check first.** Find your model identifier in **Apple menu ▸ About This Mac ▸ System Report** (for example `MacBookPro14,1`). Check whether it has a T2 chip in the same report, under **Controller** or **iBridge** [VERIFY: System Report section name].

**Safe route (pre-T2).**

1. Shut down and insert the Mint USB installer.
2. Switch on while holding **Option** (**Alt**) until the Startup Manager appears.
3. Choose the USB entry, usually labelled **EFI Boot**.

[SCREENSHOT SS-12-04: Intel Mac Startup Manager showing Macintosh HD and EFI Boot icons. Annotate: (1) EFI Boot entry for the Mint USB, (2) macOS disk.]
*Figure 12.5 – The Mac Startup Manager, reached by holding* ***Option*** *at power-on.*

4. Test in the live session. For Wi-Fi, connect by Ethernet adapter or phone USB tethering, then use Driver Manager after installation to add the Broadcom driver.

> **⛭ ADVANCED PROCEDURE** — T2 Macs. Prerequisite: comfort following community documentation for your exact model identifier. Risk: the patched kernel is third-party and model-specific; updates can break hardware support; the internal keyboard and trackpad may not work in the standard live session. Beginners should treat a T2 Mac as unsuitable for this book's main route.

> **🔒 SECURITY WARNING** — On T2 Macs, booting Linux requires lowering settings in macOS Recovery's **Startup Security Utility**, such as allowing booting from external media and reducing secure boot level. This weakens protection against tampering. If you abandon the attempt, restore **Full Security** in the same utility.

> **[TESTING PLACEHOLDER HT-12-6]** Intel Mac (state pre-T2 or T2 and model identifier). Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.9 Microsoft Surface devices

**Typical issues.** Surface tablets and laptops boot Linux, but the standard kernel does not fully support several Surface-specific components. Touchscreen and pen input, cameras, and some battery and sleep features are the usual problem areas; on many models the cameras do not work at all. ARM-based Surface models are not suitable for Mint.

A community project called **linux-surface** provides a patched kernel and supporting tools that improve hardware support on many models. It is not produced by Microsoft or the Linux Mint team.

**What to check first.** Identify the exact model (for example Surface Pro 7 or Surface Laptop 3) in Windows **Settings ▸ System ▸ About**. Check the linux-surface project's feature matrix for that model. Have a USB-C hub with a keyboard and mouse ready, since the type cover may not work in the live session.

**Safe route.** Live-test with the standard Mint USB. If touch and pen matter to you and do not work, consider keeping Windows on a Surface: it is designed around them.

> **⛭ ADVANCED PROCEDURE** — Installing the linux-surface kernel. Prerequisite: an installed Mint system and willingness to follow the project's own instructions. Risk: third-party kernel from an external repository; model-specific results; Secure Boot requires enrolling the project's signing key; kernel updates come from that project rather than Mint.

> **[TESTING PLACEHOLDER HT-12-7]** Microsoft Surface device. Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.10 Chromebooks

**Typical issues.** A Chromebook is not a Windows PC with a different logo. Its firmware is built to start ChromeOS only, and many Chromebooks use ARM processors that cannot run Linux Mint at all. Storage is often small eMMC.

There are two very different routes.

**Route 1 – Linux development environment (safe).** Many ChromeOS devices can run a Debian-based Linux container alongside ChromeOS, often called **Crostini**. Turn it on in **Settings ▸ About ChromeOS ▸ Developers ▸ Linux development environment** [VERIFY: current ChromeOS menu path]. This gives you a terminal and lets you install many Linux applications. It does not replace ChromeOS, needs no firmware changes, and keeps ChromeOS security updates. Check your device's automatic update expiry date in ChromeOS settings; after it, ChromeOS stops receiving updates.

[SCREENSHOT SS-12-05: ChromeOS Settings, Developers section, with the Linux development environment "Turn on" button. Annotate: (1) Developers section, (2) Turn on button.]
*Figure 12.6 – Turning on the Linux development environment in ChromeOS. No firmware changes are needed.*

**Route 2 – Replace the firmware (high risk).** Some Intel- and AMD-based Chromebooks can have their firmware replaced with a community-maintained UEFI firmware, known as MrChromebox's **UEFI Full ROM**, which lets them boot ordinary Linux distributions.

> **⛭ ADVANCED PROCEDURE** — Replacing Chromebook firmware. Prerequisite: an x86 Chromebook listed as supported for your exact model, Developer Mode, and the ability to remove firmware write-protection (by a screw, disconnecting the battery or a special cable, depending on model). Risk: a failed flash can leave the Chromebook unable to start ("bricked"), recovery may need specialist hardware, it will almost certainly void any warranty, and ChromeOS is erased.

> **⚠ DATA LOSS WARNING** — Enabling Developer Mode wipes all local data on the Chromebook. Flashing UEFI Full ROM and installing Linux erases ChromeOS entirely. Back up your files to an external drive or cloud storage first.

> **🔒 SECURITY WARNING** — Removing write-protection and replacing the firmware removes ChromeOS's verified boot protection. If you return to ChromeOS, follow the project's instructions to restore the stock firmware and re-enable write-protection.

> **[TESTING PLACEHOLDER HT-12-8]** Chromebook (state route used). Fields as in Section 12.3. *Author: complete for a real device. Do not publish this box.*

## 12.11 Low-powered computers

**Typical issues.** Netbooks, cheap laptops and mini-PCs with 2–4 GB RAM, Intel Atom or Celeron processors and 32–64 GB eMMC storage are where expectations matter most. Mint 27's official minimum is 2 GB RAM and 20 GB of disk, but a modern web browser alone can use much of 2 GB. Cinnamon will run, but lighter desktops feel more responsive.

**What to check first.**

- **Is the processor 64-bit?** Linux Mint is 64-bit only and no longer offers 32-bit images; neither do Ubuntu, Fedora or Debian 13. Many early Atom processors and pre-2006 laptops are 32-bit only. Check in a live session of any 64-bit distribution, or in Windows under **Settings ▸ System ▸ About ▸ System type**. "x64-based processor" confirms 64-bit support, even if Windows itself is 32-bit; "x86-based processor" indicates a 32-bit-only processor.
- **How much storage is free?** eMMC is soldered to the board and cannot be upgraded. A 32 GB eMMC is tight once updates and snapshots build up.
- **Can RAM be added?** Many low-cost laptops have soldered memory.

[SCREENSHOT SS-12-06: Windows Settings ▸ System ▸ About, Device specifications section. Annotate: (1) Installed RAM, (2) System type line showing "x64-based processor".]
*Figure 12.7 – "x64-based processor" means the processor can run 64-bit Linux Mint.*

Run this in a live session to check the processor:

```bash
lscpu | grep -i "op-mode"
```

*Example output (yours will differ):*

```text
CPU op-mode(s):                       32-bit, 64-bit
```

If `64-bit` appears, the processor can run Mint.

**Safe route.** In order of preference:

1. **Linux Mint Xfce** or **Linux Mint MATE** editions [VERIFY: Mint 27 editions], which are lighter than Cinnamon and share all the tools in this book.
2. **Lubuntu** (LXQt desktop), a lighter official Ubuntu flavour, supported for three years per LTS release.
3. If the processor is 32-bit only, Linux Mint is not an option. Chapter 4, *Choosing the Right Linux Distribution*, discusses alternatives; confirm the current 32-bit status of any distribution before downloading.

Also consider the honest alternative: a machine with 2 GB of soldered RAM and 32 GB eMMC may be better suited to light, specific tasks than daily web browsing, whichever operating system it runs. Chapter 28, *Improving Performance on Older Computers*, covers tuning.

> **✔ BEGINNER TIP** — On small eMMC drives, set Timeshift to keep only two or three snapshots, and remove old kernels occasionally through Update Manager.

> **[TESTING PLACEHOLDER HT-12-9]** Low-powered computer (2–4 GB RAM). Fields as in Section 12.3, plus desktop edition used. *Author: complete for a real device. Do not publish this box.*

## 12.12 Common mistakes

- **Believing "brand X works with Linux".** Check your exact model.
- **Skipping firmware updates.** Do them while Windows is still installed.
- **Changing the storage mode without understanding the Windows consequences.**
- **Treating community kernels and firmware as official.** linux-surface, T2 kernels and MrChromebox firmware are third-party.
- **Lowering security settings and forgetting to restore them.**
- **Downloading Mint for a 32-bit-only processor.** It will not start.

## 12.13 Troubleshooting

*Table 12.2 – Problems on unusual hardware*

| Symptom | Likely cause | What to try |
|---|---|---|
| Installer cannot see internal disk | RAID/RST/VMD storage mode | Section 12.4; Chapter 29 |
| No Wi-Fi on a Mac | Broadcom driver not installed | Ethernet or tethering, then Driver Manager |
| Mac keyboard dead in live session | T2 chip | Use USB keyboard; see Section 12.8 |
| Surface touch or camera not working | Kernel lacks Surface support | linux-surface (advanced) or keep Windows |
| USB will not boot at all | 32-bit CPU or 32-bit firmware | Check with `lscpu`; consider other options |

## 12.14 Chapter summary

- Use the same four steps for every computer: identify, check firmware, search, live-test.
- No manufacturer's whole range "works with Linux"; individual models differ.
- Business ranges from Dell, HP and Lenovo are common second-hand Linux machines, but still need testing.
- Pre-T2 Intel Macs are generally workable; T2 Macs need community kernels and are advanced.
- Surface devices need the third-party linux-surface kernel for full hardware support, and some features may never work.
- Chromebooks can run Linux safely inside ChromeOS; replacing the firmware is high-risk.
- Low-powered machines suit lighter desktops; 32-bit-only processors cannot run Mint.

## 12.15 Practical exercises

1. Run `inxi -Fxz` in a live session and save the output to a text file on a USB stick.
2. Find your computer's exact model number and search for recent Linux Mint reports.
3. Find your boot menu and firmware settings keys and record them.
4. Run `lscpu | grep -i "op-mode"` to confirm the processor is 64-bit.
5. Complete the case-study template in Section 12.3 for your own computer.

## 12.16 Key terminology

- **Firmware** – the low-level software that starts a computer before the operating system.
- **AHCI / RAID / Intel RST / VMD** – storage controller modes; Linux installers work most reliably with AHCI.
- **T2 chip** – Apple's security chip in many 2018–2020 Intel Macs.
- **linux-surface** – a community project providing a patched kernel for Surface devices.
- **Crostini** – the Linux development environment built into ChromeOS.
- **UEFI Full ROM** – community replacement firmware that lets some Chromebooks boot ordinary Linux.
- **Write-protection** – a hardware lock preventing firmware from being changed.
- **eMMC** – soldered, low-cost flash storage common in budget laptops and Chromebooks.
- **32-bit / 64-bit** – processor types; Mint requires 64-bit.
