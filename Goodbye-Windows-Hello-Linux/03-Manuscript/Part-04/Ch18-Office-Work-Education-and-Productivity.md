# Chapter 18 – Office Work, Education and Productivity

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Create a styled letter in LibreOffice Writer with page numbers and a table of contents
> - Choose whether LibreOffice saves in Microsoft Office format or its own format by default
> - Build a simple budget spreadsheet in LibreOffice Calc with totals and a chart
> - Export any document to PDF, including the archival PDF/A format
> - Fill in PDF forms, scan paper documents and join online classes from Linux
> - Organise personal and small-business files so they are easy to find and back up

Chapter 16, *Replacing Your Favourite Windows Applications*, introduced LibreOffice. This chapter is hands-on: real tasks, step by step, with honest notes on Microsoft Office compatibility.

LibreOffice is pre-installed in Linux Mint. It includes **Writer** (word processing, like Word), **Calc** (spreadsheets, like Excel), **Impress** (presentations, like PowerPoint) and **Draw** (diagrams and simple PDF editing). Menu labels in this chapter refer to the version shipped with Mint 27. [VERIFY: LibreOffice version and menu labels in Mint 27 stable]

## 18.1 Writing a letter in Writer with styles

**Styles** are named sets of formatting, such as "Heading 1" or "Body Text". Apply a style instead of formatting each heading by hand; change the style once and every heading updates. Word uses the same idea, and styles survive the trip between Writer and Word far better than manual formatting.

Prerequisite: none. Open **Menu ▸ Office ▸ LibreOffice Writer**.

1. Press **F11** to open the **Styles** deck in the side bar. *A list of paragraph styles appears.*
2. Type a title, such as "Annual Report to Members". With the cursor in that line, double-click **Title** in the Styles deck.
3. Press **Enter** and type a heading, such as "Introduction". Double-click **Heading 1**.
4. Press **Enter** and type a paragraph of text. Writer switches to **Body Text** automatically.
5. Add two or three more headings using **Heading 1** and, for sub-points, **Heading 2**.

[SCREENSHOT SS-18-01: LibreOffice Writer with the Styles deck open and a document using Title, Heading 1 and Body Text. Annotate: (1) Styles deck (F11), (2) Heading 1 selected, (3) Paragraph Style box on the toolbar.]
*Figure 18.1 – Applying styles in Writer. The current style also shows in the box on the left of the toolbar.*

### Adding page numbers

1. Choose **Insert ▸ Header and Footer ▸ Footer ▸ Default Page Style**. *A footer area appears at the bottom of the page.*
2. Click in the footer, then choose **Insert ▸ Field ▸ Page Number**.
3. Use the alignment buttons on the toolbar to centre the number.

Recent versions also offer **Insert ▸ Page Number**, which opens a dialog where you choose the position directly. [VERIFY: Insert ▸ Page Number dialog present in Mint 27's LibreOffice]

### Adding a table of contents

1. Click at the point where the contents list should go, usually after the title.
2. Choose **Insert ▸ Table of Contents and Index ▸ Table of Contents, Index or Bibliography**.
3. Leave the default settings and click **OK**. *A contents list built from your headings appears.*
4. If you later add headings, right-click the table and choose **Update Index**.

**Check that it worked:** every Heading 1 and Heading 2 appears in the table with the correct page number.

[SCREENSHOT SS-18-02: Table of Contents dialog in Writer, and the resulting contents list in the document. Annotate: (1) Type tab, (2) Evaluate up to level setting, (3) OK button.]
*Figure 18.2 – A table of contents builds itself from your heading styles.*

## 18.2 Saving as .docx or .odt

LibreOffice's own format is **ODF** (OpenDocument Format): `.odt` for text, `.ods` for spreadsheets and `.odp` for presentations. ODF is an international standard and keeps every LibreOffice feature intact. Microsoft's formats are `.docx`, `.xlsx` and `.pptx`.

If you mostly share files with Microsoft Office users, save as `.docx` and `.xlsx`. If files stay with you, `.odt` keeps every LibreOffice feature. When you save in a Microsoft format, LibreOffice asks whether to keep it; choose **Use Word 2007-365!** to continue. [VERIFY: exact button wording in "Keep current format" dialog]

### Changing the default format

1. Choose **Tools ▸ Options**.
2. Open **Load/Save ▸ General**.
3. Under **Default File Format and ODF Settings**, choose **Text document** in the **Document type** list.
4. In **Always save as**, choose **Word 2007-365**.
5. Repeat for **Spreadsheet** (Excel 2007-365) and **Presentation** (PowerPoint 2007-365) if you wish.
6. Click **OK**.

[SCREENSHOT SS-18-03: Tools ▸ Options ▸ Load/Save ▸ General. Annotate: (1) Document type list, (2) Always save as list showing Word 2007-365, (3) "Warn when not saving in ODF or default format" checkbox.]
*Figure 18.3 – Setting Microsoft formats as the default.*

**Check that it worked:** create a new document and choose **File ▸ Save**. The file type should already show Word 2007-365.

> **ℹ IMPORTANT** — Compatibility is good for ordinary letters, reports and spreadsheets, but not perfect. Complex layouts, unusual fonts, Word fields, SmartArt and Excel macros can shift or fail. For a document that must look exactly right for someone using Word, export a PDF alongside it (Section 18.5).

Fonts cause many layout differences. Windows documents often use Calibri or Cambria, which Mint does not include; LibreOffice substitutes size-compatible fonts (Carlito and Caladea) so line breaks stay close to the original. [VERIFY: Carlito and Caladea installed by default in Mint 27]

## 18.3 A budget in Calc

This worked example builds a simple monthly household or small-business budget.

1. Open **Menu ▸ Office ▸ LibreOffice Calc**.
2. In cell **A1** type `Item`; in **B1** type `Amount (£)`.
3. In cells **A2** to **A6** type five expenses (Rent, Energy, Food, Transport, Phone), and their amounts in **B2** to **B6**.
4. In **A7** type `Total`.
5. Click **B7** and type `=SUM(B2:B6)`, then press **Enter**. *The total appears.*
6. Select **B2:B7**, right-click, choose **Format Cells**, and pick **Currency** with the £ symbol.
7. Select **A1:B1** and click **Bold** on the toolbar.

[SCREENSHOT SS-18-04: Calc budget with SUM formula visible in the formula bar. Annotate: (1) cell B7, (2) formula =SUM(B2:B6) in the formula bar, (3) currency formatting.]
*Figure 18.4 – A simple budget with a SUM formula.*

### Adding a chart

1. Select **A1:B6** (not the total row).
2. Choose **Insert ▸ Chart**. *The Chart Wizard opens.*
3. Choose **Pie** or **Column**, then click **Finish**.
4. Click outside the chart to leave editing mode.

[SCREENSHOT SS-18-05: Calc Chart Wizard with Pie selected, and the finished chart beside the data. Annotate: (1) chart type list, (2) Finish button.]
*Figure 18.5 – Creating a chart from the budget data.*

To share the budget with an Excel user, choose **File ▸ Save As**, set the file type to **Excel 2007-365 (.xlsx)**, and click **Save**.

**Check that it worked:** close the file, reopen the `.xlsx` copy and confirm the total and chart are still there.

Most Excel functions have the same names in Calc. If a shared spreadsheet shows `#NAME?` errors, it probably uses a newer Excel function that LibreOffice lacks.

## 18.4 Presentations in Impress

Impress works much like PowerPoint.

1. Open **Menu ▸ Office ▸ LibreOffice Impress**. *A template chooser may appear; pick one or close it.*
2. Click the title placeholder and type your title.
3. Choose **Slide ▸ New Slide** to add slides.
4. Use the **Layouts** panel in the side bar to switch between title-and-content, two-column and blank layouts.
5. Press **F5** to start the slideshow; press **Esc** to stop.

Save as `.pptx` if a PowerPoint user will present it. Complex animations may look different, so rehearse on the presenting computer.

[SCREENSHOT SS-18-06: Impress with a three-slide presentation, slide pane on the left and Layouts panel on the right. Annotate: (1) slide pane, (2) Layouts panel, (3) Start from First Slide button.]
*Figure 18.6 – Building a presentation in Impress.*

## 18.5 Exporting to PDF

**PDF** (Portable Document Format) looks the same on every computer, which suits CVs, invoices and anything that must not be edited.

1. In any LibreOffice program, choose **File ▸ Export as PDF**.
2. On the **General** tab, leave the defaults for ordinary use.
3. For long-term archiving (council records, legal or business files), tick **Archive (PDF/A, ISO 19005)**. PDF/A embeds fonts and avoids features that may not display in future.
4. Click **Export**, choose a name and folder, and click **Save**.

The toolbar's **Export Directly as PDF** button skips the options and uses the defaults.

[SCREENSHOT SS-18-07: PDF Options dialog, General tab. Annotate: (1) Archive (PDF/A) checkbox, (2) image quality setting, (3) Export button.]
*Figure 18.7 – PDF export options, including PDF/A.*

**Check that it worked:** double-click the PDF in your file manager. It opens in Xreader, Mint's document viewer.

## 18.6 Printing, scanning and forms

Printing from LibreOffice uses **File ▸ Print**, as on Windows. Setting up printers is covered in Chapter 23, *Connecting Printers, Scanners and Other Devices*.

To scan a paper document, open **Document Scanner** (**Menu ▸ Graphics ▸ Document Scanner**) [VERIFY: Document Scanner included and menu location in Mint 27]. Choose **Text** or **Photo**, click **Scan**, then **Save** as PDF. Scanner compatibility varies; Chapter 23 explains how to check yours.

### Filling in PDF forms

Many official forms are fillable PDFs. Open the PDF in **Xreader** and click into the highlighted fields to type. Save with **File ▸ Save a Copy** so you keep the blank original. **Okular**, available in Software Manager, also fills forms and adds annotations.

Some forms use **XFA**, a format only Adobe Acrobat Reader displays properly, and Adobe offers no current Reader for Linux. If a form asks for Adobe Reader, try Firefox's built-in PDF viewer or ask the organisation for an alternative.

[SCREENSHOT SS-18-08: Xreader displaying a fillable PDF form with a field being typed into. Annotate: (1) highlighted form field, (2) File menu ▸ Save a Copy.]
*Figure 18.8 – Filling in a PDF form in Xreader.*

### Editing a PDF

LibreOffice **Draw** can open a PDF and change its text, but only use it for small corrections: each line becomes a separate text box and fonts and spacing often shift. Keep the original and export a new PDF.

## 18.7 Online classes and collaboration

Education platforms are almost all web-based, which suits Linux:

- **Google Classroom** and **Moodle** work in Firefox or Chrome.
- **Microsoft Teams** for schools and universities works in Edge or Chrome (see Chapter 17, *Browsing, Email and Online Services*).
- **Zoom** has a native Linux app.

> **ℹ IMPORTANT** — Some online exam and **proctoring** software (programs that lock down or monitor your computer during a test) only runs on Windows or macOS, and sometimes ChromeOS or iPad. If you are a student, ask your school, college or university **before** switching which exam software they use and whether it supports Linux. If it does not, keep access to a Windows or Mac computer, or dual-boot (see Chapter 11, *Keeping Windows and Linux Together*).

### Working on shared documents

For real-time collaboration, work where your colleagues are: Microsoft 365 for the web or Google Docs, both fully browser-based.

When files travel by email, **tracked changes** (**Edit ▸ Track Changes ▸ Record Changes** in Writer) and comments exchange with Word in `.docx` files and generally work well; check complex documents carefully. Agree one format with colleagues, as mixed `.odt` and `.docx` copies cause confusion.

> **[TESTING PLACEHOLDER HT-18-1]** Round-trip test: create a five-page report with styles, a table of contents, a table, an image, comments and tracked changes in Writer; save as .docx; open and edit in Word for the web; reopen in Writer. *Author: record what changed. Do not publish this box.*

## 18.8 Organising personal and small-business files

Good organisation matters more than the operating system. A simple structure in **Documents** suits most homes and small offices:

```text
Documents/
├── Admin/       (bills, insurance, tax)
├── Business/
│   ├── Clients/
│   ├── Invoices/2026/
│   └── Quotes/
├── Education/
└── Personal/
```

Start file names with the date in year-month-day order so they sort correctly, for example `2026-12-01-Invoice-0042-Smith.pdf`. Avoid slashes and colons.

[DIAGRAM DG-18-01: Recommended folder tree for home and small business, with example file names in date-first format.]
*Figure 18.9 – A simple, consistent folder structure.*

Organised folders are also easier to back up. Chapter 26, *Backups and Disaster Recovery*, shows you how to protect them.

> **⚙ TECHNICAL NOTE** — Linux file names are case-sensitive: `Invoice.pdf` and `invoice.pdf` are two different files. Windows treats them as the same. Pick one style and stick to it, especially if you share folders with Windows computers.

## 18.9 Common mistakes

- **Formatting headings by hand** instead of using styles, which breaks tables of contents and Word compatibility.
- **Sending `.odt` files to Word users** without asking. Use `.docx` or PDF.
- **Assuming macros will work.** Excel VBA macros may need rewriting.
- **Editing a PDF in Draw and overwriting the original.**
- **Switching mid-course** without checking exam software.

## 18.10 Troubleshooting

*Table 18.1 – Office and productivity problems*

| Problem | Likely cause | What to try |
|---|---|---|
| Word document layout shifts | Missing fonts | Install the font, or ask for a PDF |
| `#NAME?` in a spreadsheet | Function not supported in Calc | Check LibreOffice Help for an equivalent |
| PDF form shows "please use Adobe Reader" | XFA form | Try Firefox's PDF viewer; ask for an alternative |
| Table of contents out of date | Not refreshed | Right-click ▸ **Update Index** |
| Scanner not found | Driver missing | See Chapter 23 |

## 18.11 Chapter summary

LibreOffice handles everyday letters, spreadsheets and presentations well and reads and writes Microsoft formats. Styles give consistent formatting, automatic tables of contents and better Word compatibility. Set Microsoft formats as default in **Tools ▸ Options ▸ Load/Save ▸ General** if you wish. PDF and PDF/A export are built in; Xreader fills most PDF forms; Draw makes small PDF corrections. Online classes and shared documents mostly run in the browser. The limits are complex layouts, macros, XFA forms and exam software that requires Windows or macOS.

## 18.12 Practical exercises

1. **Styled letter.** Write a one-page letter with a Title, two Heading 1 sections, page numbers and a table of contents. Save it as both `.odt` and `.docx`.
2. **Default format.** Decide whether you want `.docx` or `.odt` as your default and set it in Load/Save options.
3. **Budget.** Build the budget in Section 18.3, add a chart and save it as `.xlsx`.
4. **PDF/A.** Export your letter as a PDF/A file and open it in Xreader.
5. **Folder tidy-up.** Create the folder structure in Section 18.8 and rename five existing files using the date-first pattern.

## 18.13 Key terminology

- **Calc / Impress / Writer / Draw** – LibreOffice's spreadsheet, presentation, word-processing and drawing programs.
- **ODF (OpenDocument Format)** – the international standard file format used by LibreOffice (`.odt`, `.ods`, `.odp`).
- **PDF/A** – a version of PDF designed for long-term archiving.
- **Proctoring software** – programs that monitor or lock down a computer during an online exam.
- **Style** – a named set of formatting applied to text.
- **Tracked changes** – a record of edits that others can accept or reject.
- **XFA form** – a type of PDF form that only Adobe software displays fully.
