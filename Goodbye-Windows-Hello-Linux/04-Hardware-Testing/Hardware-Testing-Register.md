# Shared Hardware Testing Register (Book 1 and Book 2)

**Purpose:** Single source of truth for every physical or virtual test whose results may appear in *Don't Throw Away Your Old Laptop* (Book 1) or *Goodbye Windows, Hello Linux* (Book 2).

**Rule:** No measurement, compatibility finding or device specification may appear in either manuscript unless its row here has status **Verified** and a completed worksheet (`Hardware-Test-Worksheet.md`) with raw data is filed in `04-Hardware-Testing/results/`.

**Current state (12 December 2026): no physical tests have been carried out for Book 2.** Book 1's tests could not be located in this repository; if they exist, import them here (status `Imported – Book 1`) after checking that the Linux versions still match.

## Status key
`Planned` · `Device sourced` · `In progress` · `Verified – physical` · `Verified – virtual` · `Imported – Book 1` · `Superseded` · `Failed / not supported` (a valid, publishable result)

## 1. Test devices

Fill in exact details from the device itself (label, firmware screen, `sudo dmidecode -t system`, `inxi -Fxz`). Never estimate.

| Device ID | Category / objective | Manufacturer & model | CPU | RAM | Storage | Firmware (UEFI/BIOS, version) | Secure Boot | TPM | Win 11 eligible? | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| DEV-01 | Older laptop, 2 GB RAM — lightweight suitability | *[author]* | | 2 GB | | | | | | Planned |
| DEV-02 | Laptop, 4 GB RAM — basic everyday computing | *[author]* | | 4 GB | | | | | | Planned |
| DEV-03 | Laptop, 8 GB RAM — general desktop | *[author]* | | 8 GB | | | | | | Planned |
| DEV-04 | Laptop, 16 GB RAM — productivity & virtualisation | *[author]* | | 16 GB | | | | | | Planned |
| DEV-05 | HDD-based computer — storage performance (pair with DEV-06: same machine after SSD swap, if possible) | *[author]* | | | HDD | | | | | Planned |
| DEV-06 | SSD-based computer — performance improvement | *[author]* | | | SSD | | | | | Planned |
| DEV-07 | Windows 11-ineligible computer — migration suitability | *[author]* | | | | | | | No | Planned |
| DEV-08 | Chromebook — model-specific compatibility | *[author]* | | | | | | | n/a | Planned |
| DEV-09 | Microsoft Surface Pro — touchscreen & drivers | *[author]* | | | | | | | | Planned |
| DEV-10 | Intel-based Apple Mac — installation & hardware | *[author]* (note T2 / non-T2) | | | | | | | n/a | Planned |
| DEV-11 | Modern desktop computer — general performance | *[author]* | | | | | | | Yes | Planned |
| VM-01 | Virtual machine (KVM/QEMU or VirtualBox), UEFI + Secure Boot, 4 GB RAM, 40 GB disk | Host: *[author]* | | 4 GB | virtual | OVMF | on | vTPM | | Planned — used to verify installer screens and capture installer screenshots |
| VM-02 | Virtual machine, legacy BIOS, 2 GB RAM | Host: *[author]* | | 2 GB | virtual | SeaBIOS | n/a | none | | Planned |

## 2. Test procedures (methodology in `Testing-Methodology.md`)

| Proc. | What it measures | Devices | Used in chapters |
|---|---|---|---|
| TP-01 | Live-session hardware compatibility checklist (Wi-Fi, Ethernet, BT, sound, mic, webcam, touchpad, touchscreen, keyboard/Fn keys, graphics, external monitor, USB, sleep/resume) | All DEV | 9, 12, 29 |
| TP-02 | Full installation (erase disk) — record every screen, duration, issues | VM-01, DEV-03, DEV-07 | 10 |
| TP-03 | Dual-boot installation with Windows 10/11, BitLocker on, Secure Boot on | DEV-03 or DEV-11, VM-01 | 11, 30 |
| TP-04 | Cold boot time (power button → usable desktop), 5 runs, median | DEV-01–07, 11 | 3, 28 |
| TP-05 | Shutdown time, 5 runs, median | as TP-04 | 28 |
| TP-06 | Idle RAM and CPU after 5 minutes settled (`free -m`, `top -bn1`), 3 runs | as TP-04 | 3, 4, 28 |
| TP-07 | Storage consumed after install + updates (`df -h /`) | as TP-04 | 4, 10 |
| TP-08 | Application launch times (Firefox, LibreOffice Writer, Nemo) cold and warm, 5 runs | as TP-04 | 28 |
| TP-09 | Browser performance — standard public benchmark (e.g. Speedometer 3, record version) in Firefox | as TP-04 | 3, 28 |
| TP-10 | Battery runtime — fixed brightness (e.g. 50%), Wi-Fi on, looping local video or scripted web browsing, from 100% to 10% | Laptops | 28 |
| TP-11 | Update performance — time and data for first full update after install | as TP-04 | 10, 25 |
| TP-12 | Windows vs Linux comparison on the same device (TP-04, 06, 07, 09) | DEV-03, DEV-07 | 3 |
| TP-13 | Model-specific procedures (Chromebook firmware/Crostini, Surface kernel, Mac T2/non-T2) — document only, no destructive firmware work unless approved (AD-11) | DEV-08–10 | 12 |
| TP-14 | Printer/scanner/Bluetooth/dock compatibility with author's own peripherals | Any | 23 |
| TP-15 | Lightweight editions comparison (Mint Cinnamon vs Xfce vs MATE vs Lubuntu) on DEV-01/02 | DEV-01, 02 | 4, 28 |

## 3. Testing placeholders in the manuscript

Every `[TESTING PLACEHOLDER HT-NN-x]` in the manuscript is listed in `HT-Placeholder-Index.md` (generated from the manuscript) with its chapter, the procedure that satisfies it and its status.

## 4. Results log

| Result ID | Device | Procedure | Linux version / kernel | Date | Tester | Worksheet file | Status |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | *No results recorded yet* |
