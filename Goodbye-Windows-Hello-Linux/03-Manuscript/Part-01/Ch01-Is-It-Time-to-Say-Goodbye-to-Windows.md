# Chapter 1 – Is It Time to Say Goodbye to Windows?

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain why Windows 10 no longer receives standard security updates and what that means for you.
> - Check whether your computer meets the Windows 11 hardware requirements, including TPM 2.0 and Secure Boot.
> - Describe what Extended Security Updates (ESU) provide and what they do not.
> - Compare six realistic options for a Windows 10 computer and choose the one that suits you.
> - Recognise the situations in which switching to Linux is not advisable.

## 1.1 How we got here

Personal computers became everyday tools in the early 1980s. IBM launched its Personal Computer in 1981, running Microsoft's MS-DOS, a text-based system where you typed commands to do anything. Microsoft added a graphical layer with Windows, and by the mid-1990s Windows 95 had made the Start button, the taskbar and the mouse familiar to millions.

Every version of Windows has followed the same pattern: years of security fixes, then an end date. Windows XP, Windows 7 and Windows 8.1 owners all faced the question many people face today.

Windows 10 was released in 2015 and was offered as a free upgrade to many Windows 7 and 8.1 users. It became the most widely used desktop operating system in the world. Windows 11 followed in 2021, with stricter hardware requirements than any previous version. [VERIFY: release years of IBM PC (1981), Windows 95 (1995), Windows 10 (July 2015), Windows 11 (October 2021)]

While Windows was growing, another system was being built in the open. In 1991 a Finnish student, Linus Torvalds, released the first version of the Linux kernel, and volunteers around the world began improving it. Chapter 2, *What Exactly Is Linux?*, tells that story properly. For now, the point is that Linux has had over three decades to mature, and it is no longer a hobbyist's experiment.

[DIAGRAM DG-01-01: Timeline 1981–2027 – IBM PC and MS-DOS (1981), Windows 95, Linux kernel (1991), Windows XP, Windows 7, Windows 10 (2015), Windows 11 (2021), Windows 10 end of support (14 October 2025), consumer ESU end (12 October 2027), commercial ESU end (10 October 2028).]
*Figure 1.1 – Key moments in desktop computing, and the Windows 10 deadlines that matter to you.*

## 1.2 Why Windows 10 support ended

Microsoft ended standard support for Windows 10 on **14 October 2025**. Version 22H2 was the final version. After that date, a Windows 10 computer that is not enrolled in Extended Security Updates receives no security updates, no feature updates and no technical assistance from Microsoft.

Your computer did not stop working on that date. It still starts, your files are still there and your programs still run. What changed is that newly discovered security flaws in Windows 10 are no longer fixed for unenrolled machines.

That matters because criminals study every security update Microsoft releases for Windows 11. Many flaws affect both versions. Once a fix is published for Windows 11, the flaw becomes better known, and an unpatched Windows 10 machine becomes an easier target. The risk grows with every month that passes.

Why end support at all? Maintaining an operating system costs money, and Microsoft wants its customers on Windows 11, which was designed around newer security hardware. You do not have to agree with that decision, but you do have to plan around it.

> **ℹ IMPORTANT** — An unsupported operating system is not instantly dangerous, but it becomes steadily less safe. If you use your computer for online banking, shopping, email or work, running unsupported Windows 10 without ESU is not a sensible long-term plan.

## 1.3 What Windows 11 needs

Windows 11 has firm minimum requirements. At the time of writing (December 2026), Microsoft lists the following:

*Table 1.1 – Windows 11 minimum hardware requirements (summary)*

| Component | Minimum requirement |
|---|---|
| Processor | 1 GHz or faster, 64-bit, two or more cores, on Microsoft's supported-processor list |
| Memory (RAM) | 4 GB |
| Storage | 64 GB |
| Firmware | UEFI, Secure Boot capable |
| Security chip | TPM version 2.0 |
| Graphics | DirectX 12 compatible, WDDM 2.0 driver |
| Display | Larger than 9 inches diagonally, 720p, 8 bits per colour channel |
| Setup (Home edition) | Internet connection and Microsoft account |

The requirement that excludes most computers is the processor list. Broadly, it covers Intel 8th-generation Core processors and AMD Ryzen 2000-series processors and later, with some exceptions. A perfectly healthy computer bought in 2017 or earlier will usually fail this check, even if it has plenty of memory and a fast solid-state drive.

To check your own computer, Microsoft provides the free **PC Health Check** app. Open it and select **Check now**.

[SCREENSHOT SS-01-01: PC Health Check on Windows 10 showing a "This PC doesn't currently meet Windows 11 system requirements" result. Annotate: (1) Check now button, (2) failed requirement line, (3) "See all results" link.]
*Figure 1.2 – PC Health Check tells you which requirement your computer fails.*

> **🔒 SECURITY WARNING** — You will find guides online that bypass the Windows 11 hardware checks. This book does not cover them. Microsoft states that unsupported installations may not receive updates, and you could end up on an operating system with no guaranteed security fixes — the very problem you are trying to solve.

## 1.4 TPM 2.0 and Secure Boot in plain English

Two of the Windows 11 requirements confuse almost everyone, so let us take them one at a time.

### What is a TPM?

A **Trusted Platform Module (TPM)** is a small security chip, or a feature built into the processor, that stores secret keys safely. Think of it as a tiny safe inside your computer. Windows uses it to protect your sign-in details and the keys for BitLocker, Microsoft's disk encryption. Because the keys never leave the chip, they are much harder to steal.

Version 2.0 is the current standard. Many computers from around 2016 onwards have TPM 2.0, but it is sometimes switched off in the firmware settings. To check:

1. Press **Windows**+**R**, type `tpm.msc` and press **Enter**.
   *The TPM Management window opens.*
2. Look at **Specification Version** under **TPM Manufacturer Information**.

[SCREENSHOT SS-01-02: TPM Management on Local Computer window. Annotate: (1) Status "The TPM is ready for use", (2) Specification Version 2.0.]
*Figure 1.3 – Checking whether a TPM is present and which version it is.*

If the window says no compatible TPM can be found, the chip may be missing or disabled. Chapter 5, *Is Your Computer Ready for Linux?*, shows you how to look at your firmware settings safely.

### What is Secure Boot?

**Secure Boot** is a feature of **UEFI firmware** — the modern replacement for the old BIOS, the software that runs before any operating system starts. With Secure Boot switched on, the firmware only starts boot software that carries a trusted digital signature. This stops certain kinds of malware from loading before Windows does.

To check its state, press **Windows**+**R**, type `msinfo32` and press **Enter**. In **System Summary**, look for **Secure Boot State** and **BIOS Mode**.

[SCREENSHOT SS-01-03: System Information window (msinfo32), System Summary. Annotate: (1) BIOS Mode "UEFI", (2) Secure Boot State "On".]
*Figure 1.4 – System Information shows whether your computer uses UEFI and whether Secure Boot is on.*

> **✔ BEGINNER TIP** — Good news for later: Linux Mint and Ubuntu work with Secure Boot switched on. You do not need to turn it off to install Linux on most computers. We return to this in Chapter 10.

## 1.5 Extended Security Updates

**Extended Security Updates (ESU)** are a paid or conditional extension that keeps security fixes flowing to Windows 10 22H2 for a limited time. They deliver security updates only — no new features and no general technical support.

### Consumer ESU

Microsoft offered home users a one-year ESU programme, originally ending on 13 October 2026. At launch you could enrol in one of three ways: by syncing your settings with Windows Backup (free), by redeeming 1,000 Microsoft Rewards points, or by paying a one-off fee (US$30 or local equivalent). In the European Economic Area, enrolment was offered without the backup or Rewards condition, although a Microsoft account was still required.

Microsoft has since extended consumer ESU coverage to **12 October 2027**, and enrolled devices roll over automatically. [VERIFY: consumer ESU extension to 12 October 2027 — confirmed only by secondary sources; check Microsoft's consumer ESU page]

[SCREENSHOT SS-01-04: Windows 10 Settings ▸ Update & Security ▸ Windows Update, showing the Extended Security Updates enrolment prompt. Annotate: (1) Enrol now link, (2) ESU status text.]
*Figure 1.5 – Enrolling in consumer ESU from Windows Update.*

Consumer ESU is for personal devices. It is not available for computers joined to Active Directory or Microsoft Entra, or managed through mobile device management (MDM) — in other words, most work-issued laptops.

### Commercial ESU

Businesses and organisations can buy ESU per device for up to three years, ending on **10 October 2028**. The price rises each year; at launch it was US$61 per device for year one, doubling each year after. [VERIFY: commercial ESU pricing and doubling schedule]

> **ℹ IMPORTANT** — ESU buys time. It does not solve the underlying problem. When ESU ends, you will face exactly the same decision you face now, on an older computer.

## 1.6 The cost of replacing a working computer

For many people, the obvious answer is to buy a new Windows 11 computer. Sometimes that is the right answer. But it is worth pausing to count the cost.

**The financial cost.** A new laptop or desktop is a significant expense for a household, a pensioner on a fixed income, a student or a small business with several machines. On top of the purchase price come the hours spent moving files, reinstalling programs and setting everything up again.

**The environmental cost.** Most of a computer's environmental footprint is created when it is manufactured — mining, refining, assembly and shipping — rather than while you use it. Replacing a working machine early throws that investment away. Electronic waste is difficult to recycle fully and contains materials that are hazardous if handled badly. Studies by bodies such as the UN's Global E-waste Monitor track the scale of the problem; check their latest figures if you want numbers. [VERIFY: Global E-waste Monitor latest edition and headline figures before quoting any statistic]

**The practical cost.** A computer that is five or six years old is often perfectly adequate for email, browsing, documents, video calls and photographs. Retiring it because of a processor list, rather than because it is slow or broken, is a decision many people find hard to justify.

None of this means you should never buy a new computer — only that the decision should be made with the alternatives in view.

## 1.7 Your six options

Every Windows 10 owner has the same six choices. None is right for everyone.

[DIAGRAM DG-01-02: Six options radiating from a central "Windows 10 PC" box – buy a Windows 11 PC; enrol in ESU; upgrade compatible hardware to Windows 11; move to Linux; dual-boot Windows and Linux; run one system in a virtual machine.]
*Figure 1.6 – The six realistic options for a Windows 10 computer.*

*Table 1.2 – The six options compared*

| Option | Pros | Cons | Who it suits |
|---|---|---|---|
| **1. Buy a Windows 11 PC** | Fully supported; familiar; all Windows software and games work | Expensive; old machine may become waste; time to set up | People who depend on Windows-only software or managed work devices |
| **2. Enrol in ESU** | Cheap or free for home users; nothing changes | Temporary (ends 12 October 2027 for consumers [VERIFY]); security fixes only | Anyone who needs time to plan, save or test alternatives |
| **3. Upgrade to Windows 11 on compatible hardware** | Free if your PC qualifies; keeps your programs | Only works if the processor is supported; may need TPM or Secure Boot enabling | Owners of computers that pass PC Health Check, or fail only on a setting |
| **4. Move to Linux** | Free; supported for years; runs well on older hardware; keeps a working PC in use | Learning curve; some Windows software and games will not run | Home users, students, retirees and many small offices whose work is mostly web, email and documents |
| **5. Dual-boot** | Keep Windows for the few tasks that need it while learning Linux | More complex setup; Windows 10 side still unsupported after ESU; needs disk space | Cautious switchers who need occasional Windows access |
| **6. Virtual machine** | Run one system inside the other with no repartitioning | Needs more RAM and a capable processor; slower; Windows still needs a valid licence | People with powerful hardware who need one or two Windows programs occasionally |

Options can be combined. A sensible path for many readers is option 2 to buy time, then option 4 or 5 once they have tested Linux in a live session (Chapter 9). Dual-booting is covered in Chapter 11, *Keeping Windows and Linux Together*, and virtual machines in Chapter 22.

> **🔒 SECURITY WARNING** — If you dual-boot, the Windows 10 side becomes unsupported when ESU ends. Avoid using it for web browsing, email or banking after that date; keep it for the specific offline program that needs it.

If you choose option 4 or 5, the rest of this book follows the same safe route, shown in Figure 1.7.

[DIAGRAM DG-01-03: The safe route from Windows to Linux – eight steps in two rows: Decide (Ch 1–4) → Check hardware (Ch 5) → Back up & verify (Ch 6, highlighted) → Download & verify ISO (Ch 7) → Make USB installer (Ch 8) → Test in live session (Ch 9) → Install or dual-boot (Ch 10–11) → Settle in (Ch 13–31); gate box: "Backup not verified? Stop here."]
*Figure 1.7 – The safe route from Windows to Linux that this book follows.*

## 1.8 Why Linux is a viable choice

Linux runs most of the world's web servers, much of cloud computing and, through Android, millions of phones. On the desktop it is a smaller player, but several things make it a realistic alternative for beginners:

- **It is free to download and use.** There is no licence fee and no subscription. Chapter 2 explains why.
- **It is supported for years.** Linux Mint 27 "Adrien", the version this book uses, is a long-term support release supported until 2031.
- **It is modest in its needs.** Mint 27 asks for 2 GB of RAM, 20 GB of disk space and a 1024 × 768 screen. Many computers rejected by Windows 11 run it comfortably.
- **It feels familiar.** Mint's Cinnamon desktop has a menu at the bottom left, a taskbar and a system tray, arranged much like Windows.
- **The everyday software is there.** Firefox, Chrome, Thunderbird, LibreOffice, VLC, GIMP, Zoom and Steam all run on Linux.
- **Updates are under your control.** Mint does not restart your computer without asking.

> **[TESTING PLACEHOLDER HT-01-a]** Photograph or list three computers the author has tested that fail PC Health Check but run Linux Mint 27 Cinnamon acceptably (model, CPU, RAM, storage type). *Author: draw from Hardware Testing Register entries with status Verified only. Do not publish this box.*

## 1.9 When switching is not advisable

Linux is the wrong choice for some people. Think twice — or choose another option from Table 1.2 — if any of these apply to you:

- **You rely on specialist Windows-only software** with no Linux version and no web version — for example some accountancy, payroll, CAD, medical, engineering or industry-specific packages. Some run under Wine (Chapter 22), many do not, and you should not bet your livelihood on it.
- **You play competitive online games with kernel-level anti-cheat.** Steam's Proton runs many Windows games well, but some anti-cheat systems block Linux entirely (Chapter 20).
- **Your computer is managed by an employer or school.** Devices joined to a company domain or managed by IT must stay as the organisation set them up. Do not install anything without permission.
- **Your profession depends on Adobe Creative Cloud or full Microsoft Office.** Photoshop, Premiere Pro, InDesign and the desktop Office apps have no Linux versions. Alternatives exist, but files and workflows do not always transfer cleanly.
- **You depend on particular hardware** — some specialist scanners, label printers, music interfaces, lab instruments or older printers — whose maker provides Windows drivers only.
- **You rely on Windows-specific assistive technology**, such as a particular screen reader configuration. Chapter 3 discusses accessibility honestly.
- **You have no time to learn right now.** Switching takes some effort in the first few weeks. If you are under pressure, ESU may be the better short-term choice.

> **✔ BEGINNER TIP** — You do not have to decide today. Chapter 9 shows you how to try Linux from a USB drive without changing anything on your computer. Test first, decide afterwards.

## 1.10 Common mistakes

- **Assuming the computer stopped working on 14 October 2025.** It did not; it stopped receiving fixes.
- **Buying a new PC in a panic** before checking whether the current one qualifies for Windows 11 or would run Linux well.
- **Treating ESU as a permanent fix.** It has a fixed end date.
- **Using hardware-check bypass guides** and ending up on an unsupported Windows 11 installation.
- **Switching a work-managed laptop** without permission from the IT department.
- **Not checking essential software first.** List every program you use before choosing any option.

## 1.11 Troubleshooting

*Table 1.3 – Quick fixes for this chapter*

| Problem | Likely cause | What to do |
|---|---|---|
| PC Health Check will not install | Older Windows 10 build | Run Windows Update first, then retry |
| `tpm.msc` says no TPM found | TPM disabled in firmware, or absent | See Chapter 5 before changing firmware settings |
| ESU enrolment option missing | Device managed by work/school, or updates pending | Install all pending updates; check Microsoft's ESU page |
| Secure Boot State shows "Unsupported" | Legacy BIOS mode | Windows 11 is not possible without changes; Linux works in legacy mode |

For detailed problem-solving, see Chapter 29.

## 1.12 Chapter summary

- Windows 10 standard support ended on 14 October 2025; unenrolled machines receive no security fixes.
- Windows 11 requires a supported 64-bit processor, 4 GB RAM, 64 GB storage, UEFI with Secure Boot capability and TPM 2.0.
- ESU provides security updates only: to 12 October 2027 for consumers [VERIFY] and 10 October 2028 for businesses.
- Replacing working computers has real financial and environmental costs.
- You have six options; Linux is a strong one for many people but not for everyone.

## 1.13 Practical exercises

1. Run PC Health Check and write down the result and any failed requirement.
2. Use `tpm.msc` and `msinfo32` to record your TPM version, BIOS Mode and Secure Boot State.
3. List every program you use in a typical month. Mark each one: *web-based*, *has a Linux version*, or *Windows only / not sure*.
4. Using Table 1.2, choose your first and second preferred options and write one sentence explaining why.

## 1.14 Key terminology

- **End of support** — the date after which Microsoft stops releasing fixes for a product.
- **Extended Security Updates (ESU)** — a time-limited programme supplying security fixes to Windows 10 after end of support.
- **TPM (Trusted Platform Module)** — a security chip or processor feature that stores encryption keys.
- **UEFI firmware** — the modern software that starts a computer before the operating system; replaces legacy BIOS.
- **Secure Boot** — a UEFI feature that starts only digitally signed boot software.
- **Dual-boot** — having two operating systems installed and choosing one at start-up.
- **Virtual machine** — a simulated computer running inside your real one.
- **Live session** — running Linux from a USB drive without installing it.
