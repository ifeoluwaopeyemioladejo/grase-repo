# Research and Fact Register

Every time-sensitive claim in the manuscript must trace to a row here. Re-verify all rows marked **Re-check before print** in the final QA pass (Phase 6).

**Status key**
- **Verified (web, date)** — confirmed against the named source on that date.
- **Verified (secondary, date)** — confirmed only from reputable press coverage; primary source still to be checked.
- **Baseline** — long-standing fact from official documentation, recorded from established knowledge; confirm against the primary source before print.
- **To verify** — not yet confirmed; must not be stated as fact in the manuscript without a `[VERIFY]` tag.

Last full review: **12 December 2026**.

---

## A. Microsoft Windows lifecycle and requirements

| ID | Claim | Source | Status | Notes |
|---|---|---|---|---|
| R-A01 | Standard support for Windows 10 (Home, Pro, Enterprise, Education, 22H2) ended on **14 October 2025**. After that date, unenrolled devices receive no security updates, feature updates or technical assistance. | Microsoft Lifecycle / support.microsoft.com "Windows 10 support has ended" | Baseline | Core premise of the book. |
| R-A02 | Microsoft offered a one-year consumer Extended Security Updates (ESU) programme for Windows 10 22H2, originally ending **13 October 2026**. Enrolment options at launch: sync settings with Windows Backup (free), redeem 1,000 Microsoft Rewards points, or a one-off payment (US$30 or local equivalent). In the European Economic Area enrolment was offered without the backup/Rewards condition (Microsoft account still required). | Microsoft consumer ESU page; Microsoft blog June 2025 | Baseline | Re-check before print. |
| R-A03 | Consumer ESU coverage has been **extended to 12 October 2027**; enrolled devices roll over automatically. | BleepingComputer; technology.org (14 Oct 2026); windowsforum | Verified (secondary, 12 Dec 2026) | **Primary source (Microsoft) still to be checked.** Write as "Microsoft has extended… [VERIFY]". |
| R-A04 | Consumer ESU is for personal devices; not available to devices joined to Active Directory or Microsoft Entra, or managed by MDM. Commercial ESU is sold per device for up to three years, ending **10 October 2028**. | Microsoft Learn "Extended Security Updates" | Verified (secondary, 12 Dec 2026) | Commercial pricing doubles each year (Baseline: US$61 year 1) — re-check. |
| R-A05 | ESU delivers security updates only — no new features, no general technical support. | Microsoft Learn | Baseline | |
| R-A06 | Windows 11 minimum requirements: 1 GHz or faster 64-bit processor with 2+ cores on Microsoft's supported-CPU list (SoC acceptable); 4 GB RAM; 64 GB storage; UEFI firmware, Secure Boot capable; TPM version 2.0; DirectX 12-compatible graphics with WDDM 2.0 driver; display > 9 in diagonal, 720p, 8 bits per colour channel; Windows 11 Home requires internet connection and Microsoft account for setup. | microsoft.com Windows 11 specifications | Baseline | Re-check before print; supported-CPU list roughly Intel 8th gen / AMD Zen+ (Ryzen 2000) and later, with exceptions. |
| R-A07 | Microsoft's PC Health Check app reports Windows 11 eligibility. | Microsoft | Baseline | |
| R-A08 | Windows 10 version 22H2 is the final version of Windows 10. | Microsoft | Baseline | |
| R-A09 | Microsoft 365 apps support on Windows 10 continues for security updates until 10 October 2028 (Microsoft announcement, 2025). | Microsoft Tech Community | To verify | Only mention with [VERIFY]. |
| R-A10 | BitLocker / Device Encryption is enabled automatically on many modern Windows 11 (and some Windows 10) devices signed in with a Microsoft account; recovery key stored at account.microsoft.com/devices/recoverykey. | Microsoft support | Baseline | Critical for dual-boot chapter. |
| R-A11 | Windows "Fast Startup" (hybrid shutdown) leaves NTFS volumes in a hibernated state, which Linux mounts read-only or refuses to mount. | Microsoft docs; ntfs-3g / ntfs3 behaviour | Baseline | |

## B. Linux Mint

| ID | Claim | Source | Status | Notes |
|---|---|---|---|---|
| R-B01 | Current stable Linux Mint (as of 12 Dec 2026): **22.3 "Zena"**, released January 2026, Cinnamon/MATE/Xfce, based on Ubuntu 24.04 ("Noble"), supported until **April 2029**. 22.2 and 22.3 ship HWE kernel 6.14. | linuxmint.com/download_all.php; rel_zena_cinnamon.php; The Register 16 Jan 2026 | Verified (web, 12 Dec 2026) | |
| R-B02 | Linux Mint 21.x (Ubuntu 22.04 base) supported until **April 2027**. | linuxmint.com/download_all.php | Verified (web, 12 Dec 2026) | Relevant for readers on older Mint. |
| R-B03 | **Linux Mint 27 "Adrien"** BETA released **27 November 2026**; LTS release supported until **2031**; stable release expected around Christmas 2026. Upgrade path from 22.3 and from the beta will be provided. Mint 23–26 version numbers are skipped. | blog.linuxmint.com/?p=5120; The Register 1 Dec 2026 | Verified (web, 12 Dec 2026) | Final release date: **re-check**. |
| R-B04 | Mint 27 system requirements: **2 GB RAM, 20 GB disk space, 1024 × 768 resolution** (lower resolutions: hold **Alt** to drag windows). 64-bit only. | blog.linuxmint.com/?p=5120 | Verified (web, 12 Dec 2026) | Recommended (author guidance): 4 GB+ RAM and 50 GB+ SSD for a comfortable experience — label as recommendation, not official. |
| R-B05 | Mint 27 is based on Ubuntu 26.04 LTS, ships Cinnamon 6.8 and Linux kernel 7.0; Wayland session no longer experimental but X11 remains default; hibernation returns. | How-To Geek 27 Nov 2026; Linuxiac; OMG! Ubuntu | Verified (secondary, 12 Dec 2026) | Confirm in official release notes at stable release. |
| R-B06 | Mint 27 replaces the Ubiquity installer with Mint's own **live-installer** (previously used by LMDE). The beta reportedly lacks an automatic "install alongside Windows" option; dual-boot needs manual partitioning. | blog.linuxmint.com/?p=5120 ("Moving to live-installer"); How-To Geek | Verified (secondary, 12 Dec 2026) | **High impact on Chapters 10 and 11.** Re-check against stable ISO. |
| R-B07 | LMDE 7 "Gigi" (Linux Mint Debian Edition, Cinnamon) is based on Debian 13 "trixie". | linuxmint.com/download_all.php | Verified (web, 12 Dec 2026) | |
| R-B08 | Mint publishes SHA-256 sums (`sha256sum.txt`) and a GPG-signed file (`sha256sum.txt.gpg`) for each release; official verification guide in Linux Mint Installation Guide. | linuxmint-installation-guide.readthedocs.io | Baseline | Commands to be re-run against the stable ISO. |
| R-B09 | Linux Mint tools named in the book: Update Manager, Software Manager, Driver Manager, Timeshift, Warpinator, USB Image Writer (mintstick), USB Stick Formatter, Welcome Screen, System Reports, Nemo file manager, Xed text editor, Pix, Hypnotix, Sticky Notes, Web Apps. | Mint release notes | Baseline | New Mint 27 "homegrown apps" — record names after stable release. |
| R-B10 | Mint ships Timeshift for system snapshots; Timeshift excludes home directories by default. | Timeshift docs / Mint | Baseline | |
| R-B11 | Mint's Driver Manager offers proprietary NVIDIA drivers and microcode. | Mint | Baseline | |
| R-B12 | Linux Mint does not include Snap by default (Snap Store disabled; can be enabled). Flatpak (Flathub) integrated into Software Manager. | Mint blog | Baseline | Re-check for Mint 27. |

## C. Other distributions

| ID | Claim | Source | Status | Notes |
|---|---|---|---|---|
| R-C01 | **Ubuntu 26.04 LTS "Resolute Raccoon"** released April 2026; GNOME 50; Linux 7.0; Xorg session dropped from Ubuntu Desktop; standard support 5 years (to 2031), longer with Ubuntu Pro. | discourse.ubuntu.com; documentation.ubuntu.com release notes; The Register 24 Apr 2026 | Verified (web/secondary, 12 Dec 2026) | Ubuntu desktop minimum requirements for 26.04: **To verify** (24.04 guidance was 2 GHz dual-core, 4 GB RAM, 25 GB). |
| R-C02 | Ubuntu flavours (including **Lubuntu**, LXQt desktop) LTS releases receive 3 years of support. Lubuntu 26.04 LTS. | ubuntu.com/about/release-cycle; lubuntu.me | Baseline | Re-check. |
| R-C03 | **Debian 13 "trixie"** released 9 August 2025; point release 13.7 by Sept 2026. Debian provides ~3 years regular support plus ~2 years LTS. Debian 13 no longer provides i386 installation media. | debian.org; MX-25.3 notes | Baseline / Verified (secondary) | |
| R-C04 | **Fedora Linux 45** released **3 November 2026** (GNOME 51). Fedora releases roughly every six months; each supported ~13 months. | Phoronix; webpronews | Verified (secondary, 12 Dec 2026) | Kernel version: To verify. |
| R-C05 | **Zorin OS 18** (Oct 2025) based on Ubuntu 24.04; **18.1** (April 2026) restored the Lite edition (Xfce). Zorin OS Core is free; Pro is paid. Next series (19) reportedly GNOME-only. | The Register 21 Apr 2026 | Verified (secondary, 12 Dec 2026) | Support end date: To verify (expected 2029). |
| R-C06 | **MX Linux 25** released 9 November 2025, based on Debian 13; latest point release **MX-25.3** (20 Sept 2026). Editions: Xfce (flagship), KDE Plasma, Fluxbox. | Wikipedia MX Linux; mxlinux.org | Verified (secondary, 12 Dec 2026) | Init system options: To verify. 32-bit availability: To verify. |
| R-C07 | 32-bit (i386/i686) PCs: Linux Mint, Ubuntu, Fedora and Debian 13 no longer ship 32-bit installer images. | Distribution release notes | Baseline | Confirm MX/antiX status before naming an alternative. |

## D. Tools and applications

| ID | Claim | Source | Status | Notes |
|---|---|---|---|---|
| R-D01 | Rufus (rufus.ie) is a free, open-source Windows USB-writing tool; offers ISO and DD image modes and GPT/MBR partition-scheme selection. | rufus.ie | Baseline | Record current version when screenshots captured. |
| R-D02 | balenaEtcher (etcher.balena.io) writes images on Windows, macOS and Linux, and validates the write. | etcher.balena.io | Baseline | |
| R-D03 | Ventoy (ventoy.net) lets multiple ISO files be copied to one USB drive; installing Ventoy erases the drive. Secure Boot requires enrolling Ventoy's key (MOK) on first boot. | ventoy.net | Baseline | Note supply-chain discussion (2024) about binary blobs in the repo — mention neutrally, To verify current state. |
| R-D04 | LibreOffice: current major series 26.x (year-based versioning from 2024: 24.2, 24.8, 25.2, 25.8, 26.2, 26.8). | libreoffice.org | To verify | Name "LibreOffice" without version where possible. |
| R-D05 | Microsoft Edge, Google Chrome, Firefox, Thunderbird, VLC, GIMP, Krita, Inkscape, Kdenlive, OBS Studio, Audacity, Shotwell, Steam, Lutris, Heroic, Bottles, VirtualBox, Geany, Kate are available for Linux. | Vendors' sites / Flathub | Baseline | Re-check each in Mint 27 Software Manager. |
| R-D06 | Microsoft has no official OneDrive desktop client for Linux. Third-party options include rclone and the open-source "onedrive" client (abraunegg). | Microsoft; GitHub | Baseline | Present third-party clients with caution. |
| R-D07 | Microsoft Teams: no native Linux client since the classic client retired (2022); use Teams in a browser (or PWA). Zoom offers a Linux client. | Microsoft; zoom.us | Baseline | |
| R-D08 | Steam Play / Proton runs many Windows games on Linux; compatibility reports at protondb.com. Some anti-cheat systems (e.g. those used by certain competitive titles) block Linux. | Valve; ProtonDB; areweanticheatyet.com | Baseline | Name specific games only with [VERIFY]. |
| R-D09 | CrossOver (CodeWeavers) is a paid commercial product based on Wine. | codeweavers.com | Baseline | |
| R-D10 | Running Windows in a VM requires a valid Windows licence; Microsoft licensing terms apply. | Microsoft licensing | Baseline | |

## E. Publishing platforms

| ID | Claim | Source | Status | Notes |
|---|---|---|---|---|
| R-E01 | Amazon KDP supports 7 × 10 in trim for paperback (B&W and colour) and hardcover. | kdp.amazon.com help | To verify | Required before cover template is generated. |
| R-E02 | KDP requires authors to disclose AI-generated content (text, images or translations) when publishing; AI-assisted content (author-edited, refined) does not require disclosure. | KDP Content Guidelines | Baseline | Re-check exact current wording — **author decision AD-08**. |
| R-E03 | KDP provides free ISBNs for paperback/hardcover but they list KDP as imprint; publishers using their own imprint (HTREASURE LTD) supply their own ISBNs (UK: Nielsen ISBN Agency). Kindle eBooks use ASIN, no ISBN required. | KDP; Nielsen | Baseline | Separate ISBNs per format (paperback B&W, paperback colour, hardcover, EPUB). |
| R-E04 | IngramSpark requires print-ready PDF (PDF/X-1a or PDF/X-4) and cover template generated from its cover generator for final page count. | ingramspark.com | Baseline | Re-check. |
| R-E05 | UK legal deposit: one copy to the British Library within one month of publication; other legal deposit libraries may request copies. | British Library | Baseline | |

## F. Technical facts (stable)

| ID | Claim | Status |
|---|---|---|
| R-F01 | GPT supports disks larger than 2 TiB and up to 128 partitions by default (Windows); MBR is limited to 2 TiB addressing and four primary partitions. | Baseline |
| R-F02 | UEFI firmware boots from an EFI System Partition (FAT32); legacy BIOS boots from the MBR boot code. Windows 11 requires UEFI. | Baseline |
| R-F03 | Linux Mint/Ubuntu support Secure Boot via a Microsoft-signed shim; third-party kernel modules (e.g. NVIDIA, VirtualBox) may require MOK enrolment. | Baseline |
| R-F04 | ext4 is the default Linux Mint filesystem. Linux reads/writes NTFS (kernel ntfs3 driver and ntfs-3g), FAT32 and exFAT. Windows cannot read ext4 natively. | Baseline |
| R-F05 | FAT32 maximum file size is 4 GiB minus 1 byte. | Baseline |
| R-F06 | zram is enabled by default in some distributions (Fedora); Mint uses a swap file by default. | Baseline — re-check for Mint 27 |
| R-F07 | 3-2-1 backup rule: three copies, two different media, one off-site. | Baseline |
| R-F08 | Linux is not immune to malware; ransomware and supply-chain attacks targeting Linux exist (e.g. xz-utils backdoor, CVE-2024-3094, March 2024). | Baseline |

---

## Change log for this register
| Date | Change |
|---|---|
| 12 Dec 2026 | Register created; Mint, Windows ESU, Ubuntu, Fedora, Zorin, MX facts verified by web search and fetch of linuxmint.com pages. |
