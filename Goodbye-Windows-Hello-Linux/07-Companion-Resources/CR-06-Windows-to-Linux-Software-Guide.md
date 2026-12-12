# CR-06 Windows-to-Linux Software Comparison Guide (Chapter 16)
*Goodbye Windows, Hello Linux — companion resource. © HTREASURE LTD. Free to print for personal use. Generated from the manuscript; see the book for full explanations.*

*Table 16.1 – Office and communication*

| Windows program | Linux alternative | How to get it | Verdict |
|---|---|---|---|
| Microsoft Word | LibreOffice Writer | Pre-installed | Good (see 16.3) |
| Microsoft Excel | LibreOffice Calc | Pre-installed | Partial for advanced use (16.3) |
| Microsoft PowerPoint | LibreOffice Impress | Pre-installed | Good for simple decks |
| Microsoft Outlook | Thunderbird | Pre-installed | Good; Exchange caveats (16.4) |
| Microsoft 365 (any app) | Microsoft 365 on the web | Browser | Good; web apps have fewer features |
| Microsoft Teams | Teams in a browser | Browser | Good; no native client |
| Zoom | Zoom | Vendor `.deb` or Flathub | Same |
| Skype | Retired by Microsoft in May 2025 [VERIFY: Skype retirement date, 5 May 2025] | – | Use Teams (browser) or another service |
| WhatsApp Desktop | WhatsApp Web | Browser | Good |
| Adobe Acrobat Reader | Document Viewer (Xreader), Okular | Pre-installed / Software Manager | Good for reading; limited form and signing features |

*Table 16.2 – Graphics, audio and video*

| Windows program | Linux alternative | How to get it | Verdict |
|---|---|---|---|
| Adobe Photoshop | GIMP, Krita | Software Manager | Partial (16.5) |
| Adobe Illustrator | Inkscape | Software Manager | Good for most vector work |
| Adobe Premiere / basic editors | Kdenlive, Shotcut | Software Manager | Good for home and semi-pro use |
| Paint | Drawing, Pinta | Software Manager | Good |
| Photos | Pix, Shotwell | Pre-installed / Software Manager | Good |
| Windows Media Player | VLC, Celluloid | Software Manager / pre-installed | Good |
| iTunes | Rhythmbox | Pre-installed | Good for music; no iPhone syncing |
| Spotify | Spotify | Flathub or vendor repository | Same |
| Audacity | Audacity | Software Manager | Same |

*Table 16.3 – Utilities*

| Windows program | Linux alternative | How to get it | Verdict |
|---|---|---|---|
| File Explorer | Nemo | Pre-installed | Good |
| Notepad | Text Editor (Xed) | Pre-installed | Good |
| Notepad++ | Geany, Kate | Software Manager | Good |
| 7-Zip | Archive Manager; `7z` command | Pre-installed; `7zip` package [VERIFY: package name on Ubuntu 26.04] | Good |
| OneDrive | OneDrive web; rclone; third-party client | Browser / Software Manager | Partial – no Microsoft client |
| Google Chrome / Edge | Chrome, Edge, Firefox | Vendor `.deb` / pre-installed | Same |

*Table 16.4 – Specialist and business software*

| Windows program | Linux alternative | How to get it | Verdict |
|---|---|---|---|
| AutoCAD | FreeCAD, LibreCAD | Software Manager | Partial – different tools, imperfect DWG support |
| Sage / QuickBooks desktop | Cloud versions in a browser | Browser | None natively |
| Desktop tax software | Online filing services | Browser | None natively; check your provider |
| Industry-specific apps (dental, legal, EPOS, CAD-CAM) | Usually none | – | None; ask the vendor |

Microsoft has no official OneDrive client for Linux. Third-party tools such as rclone and the open-source `onedrive` client work, but they are not supported by Microsoft; test them on non-critical files first. Teams has had no native Linux client since the classic client was retired; the browser version works well in Edge, Chrome or Firefox.

A few other everyday gaps are worth knowing about:

- **PDF forms and signatures.** Document Viewer and Okular fill in most simple PDF forms. Adobe-specific features – certified digital signatures, some dynamic forms, advanced editing – may not work. LibreOffice Draw can make small edits to a PDF's text, but layout often suffers.
- **Phones.** There is no iTunes for syncing iPhones, and no Microsoft Phone Link. Android phones appear as a drive over USB once you allow file transfer on the phone; for iPhones, cloud photo services in a browser are the practical route. Warpinator, Mint's file-sharing tool, can swap files with Android phones over Wi-Fi using a compatible app (Chapter 24).
- **Hardware utilities.** Software for printers, mice with programmable buttons, RGB lighting and firmware updates is usually Windows-only. The device often still works on Linux; the extra features may not (Chapter 23, *Connecting Printers, Scanners and Other Devices*).

## Application audit worksheet

Before switching, list every program you use. Do it over a normal week, not from memory – the program you use once a month for tax returns or a label printer is the one that catches you out.

*Table 16.6 – Application audit worksheet (copy or print)*

| Program and what I use it for | How often | Linux option (from 16.2) | Verdict | Tested with my files? |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

How to complete it:

1. On Windows, open **Settings ▸ Apps ▸ Installed apps** and note the programs you actually use. Add web services you rely on.
2. For each one, find the Linux option in Section 16.2 or search Software Manager and Flathub.
3. Give each a verdict: Same, Good, Partial or None.
4. Test every Partial and None item in a live session (Chapter 9, *Trying Linux Without Installing It*) using copies of your real files.
5. Count the None items. If any of them is essential, decide now: web version, VM, dual-boot or stay on Windows.


A companion printable version of this worksheet is listed in the book's resources [VERIFY: companion resource ID].
