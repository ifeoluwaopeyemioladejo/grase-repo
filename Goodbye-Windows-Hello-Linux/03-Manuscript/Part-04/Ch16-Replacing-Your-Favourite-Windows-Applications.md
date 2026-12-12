# Chapter 16 – Replacing Your Favourite Windows Applications

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Find a Linux alternative, where one exists, for the Windows programs you use.
> - Judge how close each alternative comes, and where it falls short.
> - Understand the specific limits of LibreOffice with complex Microsoft Office files.
> - Plan for programs with no Linux equivalent: web versions, virtual machines or staying on Windows.
> - Complete an audit of your own applications before you commit to switching.

This is the chapter that decides whether Linux will work for you. Hardware rarely stops a move to Linux any more; software often does. The honest answer for most home users is that nearly everything has a good replacement. For some business and specialist users, one or two programs have no replacement at all – and that may be reason enough to keep Windows.

## 16.1 How to read this chapter

Each table below lists a Windows program, the Linux alternative, how to get it, and a verdict:

- **Same** – the identical program exists for Linux.
- **Good** – a different program that does the same job well for most people.
- **Partial** – covers common tasks, but expect gaps or file-format compromises.
- **None** – no native equivalent; use the web, a virtual machine or Windows.

Install sources refer to Chapter 15, *Installing and Removing Software*. "Pre-installed" means it comes with Linux Mint Cinnamon [VERIFY: Mint 27 stable – default application set].

[DIAGRAM DG-16-01: Decision flow for any Windows program – "Is there a Linux version?" → Yes: install it. No → "Is there a good alternative?" → Yes: try it with your real files. No → "Is there a web version?" → Yes: use the browser. No → "Does it run in Wine?" (Ch22) → No → "Virtual machine" (Ch22) or "Keep Windows / dual-boot" (Ch11).]
*Figure 16.1 – Working out what to do with each Windows program.*

## 16.2 The comparison tables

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

## 16.3 LibreOffice and Microsoft Office: the honest picture

LibreOffice opens and saves Word, Excel and PowerPoint files. For letters, reports, household budgets and school work, it does the job well. Problems appear with complex documents and advanced spreadsheet features.

[SCREENSHOT SS-16-01: LibreOffice Writer with a .docx document open, showing Save As dialog with "Word 2007–365 (.docx)" selected and the "Keep current format" prompt. Annotate: (1) file type list, (2) Keep format button.]
*Figure 16.2 – LibreOffice can save in Microsoft formats; it asks you to confirm.*

### Formatting fidelity

Simple `.docx` files usually look the same. Documents with complex layouts – text boxes, columns, SmartArt, elaborate tables, numbered headings, content controls – can shift slightly or noticeably. A document that bounces between Word and LibreOffice users many times tends to drift.

**Tracked changes and comments** work in both directions for ordinary editing. Complex reviews with many authors, moved text and formatting changes are where differences show.

> **[TESTING PLACEHOLDER HT-16-A]** Office round-trip fidelity: open a set of real-world .docx, .xlsx and .pptx test files (complex layout, tracked changes, pivot table, macros) in LibreOffice on Mint 27, save, reopen in Microsoft 365, and record differences. *Author: run with current LibreOffice and insert findings. Do not publish this box.*

### Fonts

Many Office documents use Microsoft fonts such as Calibri, Cambria, Arial and Times New Roman. If a font is missing, LibreOffice substitutes another, which can change line breaks and page counts.

- **Carlito** and **Caladea** are free fonts designed with the same character widths ("metric-compatible") as Calibri and Cambria, so layout is preserved. **Liberation** fonts do the same for Arial, Times New Roman and Courier New. These are typically installed by default [VERIFY: Mint 27 stable – Carlito/Caladea included].
- The older **Microsoft core fonts** (Arial, Times New Roman, Verdana and others – not Calibri) can be installed with the `ttf-mscorefonts-installer` package, which downloads them from Microsoft and asks you to accept a licence.

```bash
sudo apt install ttf-mscorefonts-installer
```

### Spreadsheets

*Table 16.5 – Excel features and LibreOffice Calc*

| Excel feature | In LibreOffice Calc | Notes |
|---|---|---|
| Everyday formulas, charts, filters | Yes | Works well |
| Pivot tables | Yes (called pivot tables) | Basic ones transfer; complex layouts and slicers may not |
| VBA macros | Limited | Calc uses LibreOffice Basic; many VBA macros fail or need rewriting |
| Power Query / Power Pivot | No | No equivalent; data models are lost |
| Dynamic arrays and newer functions (XLOOKUP, FILTER, UNIQUE, LET) | Many supported in recent versions [VERIFY: LibreOffice version adding these functions] | Check your specific functions |

If your work depends on VBA, Power Query or shared workbooks with colleagues who use Excel, treat LibreOffice as unsuitable for that work. Use Excel for the web (if your workbook works there – it has its own limits), a Windows virtual machine (Chapter 22, *Running Windows Applications on Linux*), or keep Windows for it.

### Saving in Microsoft formats by default

LibreOffice saves in its own OpenDocument formats (`.odt`, `.ods`, `.odp`) unless told otherwise, and asks you to confirm each time you save a Microsoft-format file. If you mostly exchange files with Office users, set Microsoft formats as the default:

1. In any LibreOffice program, open **Tools ▸ Options ▸ Load/Save ▸ General**.
2. Under **Default File Format and ODF Settings**, choose each document type in turn and set **Always save as** to the Word, Excel or PowerPoint format.
3. Click **OK**.

**Check that it worked:** create a new document and choose **File ▸ Save**; the file type should already show the Microsoft format.

[SCREENSHOT SS-16-02: LibreOffice Tools ▸ Options ▸ Load/Save ▸ General with "Always save as" set to Word 2007–365. Annotate: (1) document type drop-down, (2) Always save as drop-down, (3) OK button.]
*Figure 16.3 – Setting Microsoft formats as LibreOffice's default.*

### Microsoft 365 on the web

Microsoft 365's web apps run in any modern browser on Linux and give the best format fidelity, because they are Microsoft's own. They are not identical to the desktop apps: some advanced features, add-ins and macro support are missing or limited, and you need an internet connection and a Microsoft account. For many home users they are a sensible fallback for the occasional awkward document.

> **✔ BEGINNER TIP** — When sharing a document that must look exactly right, send a PDF. LibreOffice exports PDFs with **File ▸ Export as PDF**.

## 16.4 Email and calendars: Outlook versus Thunderbird

**Thunderbird** handles email from Gmail, Outlook.com, iCloud and almost any provider using standard IMAP and SMTP. It includes a calendar and address book.

Microsoft Exchange and Microsoft 365 business accounts are harder. Exchange uses its own protocols for calendars, shared mailboxes and meeting rooms. Recent Thunderbird versions have added built-in Exchange support using Exchange Web Services (EWS) for email, with calendar and contacts support following [VERIFY: Thunderbird native EWS support – version and scope]. Paid third-party add-ons have also filled this gap for years.

For a business on Microsoft 365, the most reliable option is often Outlook on the web in your browser, which gives full calendar, shared-mailbox and Teams integration. Chapter 17, *Browsing, Email and Online Services*, covers setup.

[SCREENSHOT SS-16-03: Thunderbird account setup dialog with an email address entered and detected settings shown. Annotate: (1) email field, (2) detected protocol, (3) Done button.]
*Figure 16.4 – Thunderbird detects settings for most email providers automatically.*

## 16.5 Adobe and creative software

Adobe does not make Creative Cloud for Linux. The alternatives are capable but different, and professionals should be cautious.

- **GIMP** opens Photoshop `.psd` files, but only partly: layers usually survive; adjustment layers, smart objects and some effects do not. GIMP 3 brought non-destructive filters and better colour management, but it does not offer full CMYK editing for print work [VERIFY: GIMP 3.x CMYK status].
- **Krita** is excellent for digital painting and illustration, and also reads PSD files partly. It does support CMYK colour spaces.
- **Inkscape** opens many Illustrator `.ai` files (saved with PDF compatibility) and edits SVG natively. Complex files may import imperfectly.
- **Kdenlive** and **Shotcut** handle home and many semi-professional video projects. They do not open Premiere project files.

[SCREENSHOT SS-16-04: GIMP with a layered .psd file open, Layers panel visible. Annotate: (1) Layers panel, (2) a layer that imported correctly, (3) file title showing .psd.]
*Figure 16.5 – GIMP opening a Photoshop file. Simple layers transfer; advanced features may not.*

If you exchange working files with clients who use Adobe products, or you print commercially in CMYK, plan to keep Adobe on Windows or macOS for that work.

## 16.6 When there is no Linux equivalent

Some software simply does not exist for Linux: accounting packages like desktop Sage and QuickBooks, most tax and payroll programs, industry-specific systems, and some hardware utilities. Your options, in order of convenience:

1. **Use the web version.** Microsoft 365, many accounting packages and most tax services run in a browser.
2. **Try Wine.** Wine lets some Windows programs run on Linux. Results vary from perfect to unusable (Chapter 22).
3. **Run Windows in a virtual machine (VM)** – a whole Windows computer inside a window. You need a valid Windows licence and a reasonably powerful PC (Chapter 22).
4. **Dual-boot** Linux and Windows (Chapter 11, *Keeping Windows and Linux Together*).
5. **Stay on Windows**, at least for that computer or that task.

> **ℹ IMPORTANT** — For a business, the cost of a program not working – missed payroll, a corrupted accounts file, a client who cannot open your documents – outweighs any saving. Test critical software thoroughly before committing, and keep the Windows option open until you have.

*Example scenario:* A small accountancy office runs desktop accounts software and Excel workbooks with VBA macros. Its staff use Microsoft 365 email. For this office, Linux Mint is a good fit for the reception PC (browser, email via Outlook on the web, LibreOffice for letters) but not for the accounts workstations, which stay on Windows.

## 16.7 Exercise: audit your applications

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

[SCREENSHOT SS-16-05: Windows 11 Settings ▸ Apps ▸ Installed apps list. Annotate: (1) list of apps, (2) sort/filter options.]
*Figure 16.6 – Start your audit from the Installed apps list on Windows.*

A companion printable version of this worksheet is listed in the book's resources [VERIFY: companion resource ID].

## 16.8 Common mistakes

- **Testing with blank files.** Test LibreOffice with your real, most complex documents.
- **Forgetting the rarely used program.** Tax software, printer utilities, the club's membership database.
- **Assuming macros will work.** Most VBA macros will not run unchanged.
- **Ignoring fonts.** Install metric-compatible fonts before judging layout.
- **Removing Windows before the audit is complete.**

## 16.9 Troubleshooting

*Table 16.7 – Application problems*

| Problem | What to do |
|---|---|
| Word document layout shifted | Check fonts (16.3); send PDFs for final copies |
| Excel macro does nothing | VBA not supported; use Excel on the web, a VM or Windows |
| Can't connect Thunderbird to work email | Use Outlook on the web; check Exchange support (16.4) |
| Program not in Software Manager | Check vendor's site and Flathub; Chapter 15 |
| Windows-only program needed | Chapter 22 (Wine, VMs) |

## 16.10 Chapter summary

- Most everyday Windows programs have a good Linux alternative or a Linux version.
- LibreOffice handles everyday documents well but struggles with complex layouts, VBA macros, Power Query and Power Pivot.
- Metric-compatible fonts (Carlito, Caladea, Liberation) preserve document layout.
- Exchange calendars and Adobe workflows are the most common sticking points for business and creative users.
- Specialist business software usually has no Linux version; use the web, a VM, dual-boot or stay on Windows.
- Audit your applications, with your real files, before you remove Windows.

## 16.11 Practical exercises

1. Complete the application audit worksheet (Table 16.6) for one week of normal use.
2. In a live session, open your three most complex Word or Excel files in LibreOffice and note every difference.
3. Check which fonts your key documents use (**Format ▸ Character** in Writer shows the font of selected text) and whether a metric-compatible replacement is installed.
4. Sign in to your email in Thunderbird or in a browser and confirm your calendar appears.
5. For any program rated None, write down your plan: web, Wine, VM, dual-boot or Windows.

## 16.12 Key terminology

- **LibreOffice** – a free office suite: Writer (documents), Calc (spreadsheets), Impress (presentations).
- **Metric-compatible font** – a font with the same character widths as another, so layout is preserved.
- **VBA** – Visual Basic for Applications, Microsoft Office's macro language.
- **EWS** – Exchange Web Services, a way for programs to talk to Microsoft Exchange.
- **CMYK** – the colour model used in commercial printing.
- **Virtual machine (VM)** – a simulated computer running inside your real one.
- **Wine** – software that lets some Windows programs run on Linux.
