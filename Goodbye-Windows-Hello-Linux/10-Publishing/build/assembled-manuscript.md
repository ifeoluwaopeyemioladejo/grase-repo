<!-- HALF-TITLE PAGE -->

# Goodbye Windows, Hello Linux

\newpage

<!-- TITLE PAGE -->

# Goodbye Windows, Hello Linux

## A Complete Step-by-Step Guide to Leaving Windows Behind, Switching to Linux and Taking Control of Your Computer

**[AUTHOR NAME]**

HTREASURE LTD

\newpage

<!-- COPYRIGHT PAGE -->

**Goodbye Windows, Hello Linux**
*A Complete Step-by-Step Guide to Leaving Windows Behind, Switching to Linux and Taking Control of Your Computer*

First edition, [MONTH YEAR]

Copyright © [YEAR] [AUTHOR NAME / HTREASURE LTD — confirm copyright holder]. All rights reserved.

No part of this publication may be reproduced, stored in a retrieval system or transmitted in any form or by any means, electronic, mechanical, photocopying, recording or otherwise, without the prior written permission of the publisher, except for brief quotations in reviews and for the personal use of the printable checklists as described on the companion website.

Published by HTREASURE LTD
[Registered office address — placeholder]
Registered in England and Wales, company number [placeholder — confirm]
https://htreasure.com

| Edition | ISBN |
|---|---|
| Paperback (black and white) | [ISBN PLACEHOLDER – PB-BW] |
| Paperback (full colour) | [ISBN PLACEHOLDER – PB-COL] |
| Hardcover | [ISBN PLACEHOLDER – HC] |
| EPUB | [ISBN PLACEHOLDER – EPUB] |
| PDF | [ISBN PLACEHOLDER – PDF] |
| Kindle | Assigned ASIN (no ISBN required) |

A catalogue record for this book is available from the British Library. [Confirm after legal deposit.]

**Trademarks.** Microsoft, Windows, BitLocker, Microsoft 365, Office, Word, Excel, PowerPoint, Outlook, OneDrive, Teams, Edge and Surface are trademarks of the Microsoft group of companies. Linux® is the registered trademark of Linus Torvalds in the United States and other countries. Ubuntu is a registered trademark of Canonical Ltd. Linux Mint is a project of the Linux Mint team. Apple, Mac and macOS are trademarks of Apple Inc. Chromebook and ChromeOS are trademarks of Google LLC. All other trademarks are the property of their respective owners. They are used in this book for identification only. This book is independent and is not endorsed by, sponsored by or affiliated with Microsoft, Canonical, the Linux Mint project, the Linux Foundation or any other company or project mentioned.

**Software versions.** Unless stated otherwise, instructions were written for Linux Mint 27 "Adrien" (Cinnamon edition) and for Windows 10 version 22H2 and Windows 11. Facts that change over time were checked on the dates recorded in the publisher's research register; the main checks were made in December 2026. Software, websites and support policies change. Corrections and updates are published at [COMPANION PAGE URL — AD-10].

**Content creation statement.** [AUTHOR DECISION AD-08 — insert an accurate statement describing how this book was produced, including the use of AI tools, in line with the publishing platforms' disclosure policies.]

Printed and bound by [printer — per platform].

\newpage

<!-- DISCLAIMER -->

## Important – Please Read Before You Begin

This book is a technical and educational guide. It explains procedures — including installing operating systems, changing disk partitions, changing firmware settings and modifying boot loaders — that can, if carried out incorrectly or on unsuitable hardware, cause:

- permanent loss of documents, photographs and other data;
- an operating system that no longer starts;
- loss of access to encrypted data, for example if a BitLocker recovery key or a Linux encryption passphrase is lost;
- hardware or driver compatibility problems;
- a computer that cannot start from any drive;
- in certain firmware-modification scenarios, permanent damage to the device.

**Before following any procedure that changes your disks, firmware or boot settings, make a complete backup of your data and check that you can restore it.** Chapter 6 shows you how.

Every computer is different. The instructions in this book have been written with care, and procedures are labelled to show how they have been checked, but the author and publisher cannot guarantee that every procedure will work on every device, or with every future software version. Procedures marked as advanced are optional and are intended for readers who accept the additional risk.

The author and publisher accept no liability for loss of data, damage to equipment, loss of earnings or any other loss arising from the use or misuse of the information in this book, to the extent permitted by law. Nothing in this notice limits any rights you have under consumer protection law.

If you are unsure about any step, stop and ask a qualified computer technician for help. That is not a failure — it is what a professional would do.

Nothing in this book is legal, licensing or financial advice. Check software licence terms, your employer's IT policy and any warranty conditions before you change a computer you do not own outright.

\newpage

<!-- DEDICATION -->

*[DEDICATION — AUTHOR TO SUPPLY (AD-13)]*

\newpage

<!-- CONTENTS, LIST OF FIGURES, LIST OF TABLES — generated at layout stage from the manuscript headings and captions -->

## Contents

*[Generated automatically at layout.]*

## List of Figures

*[Generated automatically at layout from figure captions.]*

## List of Tables

*[Generated automatically at layout from table captions.]*

\newpage

## Preface

On 14 October 2025, Microsoft stopped providing free security updates for Windows 10, an operating system that was still running on a very large number of the world's personal computers. Many of those computers work perfectly well. They start up, they browse the web, they print letters and they hold years of family photographs. But they do not meet the hardware requirements of Windows 11, and their owners were told, in effect, that a working machine had reached the end of its safe life.

Some of those owners bought new computers. Some enrolled in Microsoft's Extended Security Updates programme, which buys time. Some carried on without updates, which is a risk this book will try to talk you out of. And some started to ask a question that used to belong to enthusiasts: *could I use something other than Windows?*

This book answers that question honestly. For many people, the answer is yes — Linux, and Linux Mint in particular, is a mature, free and secure operating system that will run comfortably on hardware Windows 11 has left behind. For some people the answer is "partly", and running Windows and Linux side by side is the right compromise. And for some people the answer is no, because the software they rely on for work, study or play only runs properly on Windows. You will find out which group you are in before you change anything on your computer.

The approach throughout is the one a careful technician takes at the workbench. Understand the options. Check the hardware. Back everything up and prove the backup works. Test before you commit. Make one change at a time, and know how to undo it. If you follow that approach, moving to Linux is far less risky than its reputation suggests.

You do not need to have read the first book in this series, *Don't Throw Away Your Old Laptop*, to use this one. If your computer needs new life in the form of a faster drive or more memory, that book goes into the hardware in detail. This one is about the operating system: leaving Windows safely, settling into Linux confidently, and keeping your computer secure and useful for years to come.

*[AUTHOR NAME]*
*[Place, Month Year]*

\newpage

## How to Use This Book

The book is arranged in six parts that follow the order in which you will actually do things.

| Part | What it covers | Read it if… |
|---|---|---|
| One – Understanding the Move to Linux | Your options after Windows 10, what Linux is, an honest comparison and choosing a distribution | You haven't decided yet |
| Two – Preparing to Leave Windows | Checking your hardware, backing up, downloading safely, creating a USB installer | You've decided to try Linux |
| Three – Installing Linux | Trying Linux without installing, installing it, dual-booting, unusual hardware | Your backup is verified |
| Four – Learning to Live With Linux | The desktop, files, software, everyday applications, games | Linux is installed |
| Five – Becoming a Confident Linux User | The terminal, Windows apps, devices, networks, security, backups, customisation, performance | You want to be self-sufficient |
| Six – Troubleshooting and Moving Forward | Problem-solving, returning to Windows, a 30-day plan, next steps | Whenever you need it |

**If you are in a hurry,** read Chapters 1, 5, 6, 7, 8, 9 and 10, in that order, then the chapters you need.

**Do not skip Chapter 6.** No later chapter assumes you can recover from a mistake without a backup.

### Conventions used in this book

**Bold** text shows something you click, select or press: click **Install Now**; press **Ctrl**+**Alt**+**T**. A sequence of menus is written **Menu ▸ Administration ▸ Timeshift**. The **Super** key is the key with the Windows logo on most keyboards.

`Monospaced text` shows commands, file names and folder paths. Commands you can type appear in their own box:

```bash
sudo apt update
```

Terminal output that is labelled *Example output (yours will differ)* is illustrative. Your computer will show different names, sizes and numbers.

Text marked **[VERIFY]** in pre-publication drafts indicates a detail that is checked again against the final software release before printing.

### The six callout boxes

> **ℹ IMPORTANT** — Information you need in order to succeed.

> **⚙ TECHNICAL NOTE** — Background detail for the curious. You can skip it.

> **⚠ DATA LOSS WARNING** — The next step can erase or overwrite data. Stop and check your backup first.

> **🔒 SECURITY WARNING** — The next step affects the security of your computer or data. Read the trade-off before you continue.

> **✔ BEGINNER TIP** — A shortcut or habit that makes life easier.

> **⛭ ADVANCED PROCEDURE** — Optional. Intended for confident readers who accept the additional risk.

### Companion resources

Printable checklists, a command reference, the 30-day plan and an errata page are available free at **[COMPANION PAGE URL — AD-10]**.

\newpage

## Acknowledgements

*[ACKNOWLEDGEMENTS — AUTHOR TO SUPPLY (AD-13). Consider acknowledging the Linux Mint, Debian, Ubuntu and wider free-software communities, test readers and technical reviewers — by name only with their permission.]*


# Part One – Understanding the Move to Linux {.unnumbered .part}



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


# Chapter 2 – What Exactly Is Linux?

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what the Linux kernel does and how it differs from a complete operating system.
> - Describe the role of the GNU project and the open-source movement.
> - Explain what a distribution and a desktop environment are.
> - Summarise the difference between free, open-source and proprietary software, and between copyleft and permissive licences.
> - Explain how Linux is funded and why you can download it without buying a licence.
> - Correct common myths about Linux.

## 2.1 The short answer

When people say "Linux" they usually mean a complete operating system: the software that starts your computer, manages its hardware and lets you run programs. Windows and macOS are operating systems too.

Strictly speaking, though, Linux is only one part of that system — the **kernel**. Understanding the layers makes everything else in this book easier, so this chapter takes them one at a time.

[DIAGRAM DG-02-01: The Linux software stack as four layers – hardware (bottom), Linux kernel, system tools and libraries (GNU and others), desktop environment, applications (top). Side labels compare each layer with its Windows equivalent: Windows NT kernel, Windows system components, Windows shell/Explorer, Windows programs.]
*Figure 2.1 – The layers that make up a Linux system, with rough Windows equivalents.*

## 2.2 The kernel

The **kernel** is the core of an operating system. It sits between your programs and your hardware. When a program wants to save a file, play a sound or send data over Wi-Fi, it asks the kernel, and the kernel talks to the storage, sound chip or network card.

The kernel also shares out the processor's time and the computer's memory so that many programs can run at once without interfering with one another. It contains most of the **drivers** — small pieces of software that let the system operate particular hardware.

In 1991 Linus Torvalds, then a student in Helsinki, announced a hobby kernel. Today it is developed by thousands of programmers at hundreds of companies, plus independent volunteers, with Torvalds still overseeing which changes are accepted. [VERIFY: scale of kernel contributor base against the latest Linux Foundation kernel development report]

> **⚙ TECHNICAL NOTE** — Because most hardware drivers live inside the Linux kernel, a lot of hardware works the moment Linux starts, with nothing to download. The flip side is that a device whose maker has not supplied a driver, or published enough information for one to be written, may not work at all. Chapter 5 shows you how to check.

## 2.3 GNU and the open-source movement

A kernel on its own cannot do much. You also need tools to copy files, build programs and run commands.

In 1983 Richard Stallman launched the **GNU project** to build a complete operating system made entirely of free software. By the early 1990s GNU had produced most of the pieces — compilers, libraries, a command shell and hundreds of utilities — but its own kernel was unfinished. Linux filled the gap. Combining GNU tools with the Linux kernel produced a working, freely available system. This is why some people insist on the name "GNU/Linux".

Later in the 1990s the term **open source** was adopted by people who wanted to promote the practical advantages of sharing source code to businesses. The **source code** is the human-readable form of a program — the instructions programmers write before they are turned into the files a computer runs. When source code is open, anyone can read it, check it for flaws, fix it and improve it. [VERIFY: GNU launch 1983 and Linux announcement 1991 — standard dates, confirm wording]

## 2.4 Distributions

Nobody installs "the Linux kernel" on its own. You install a **distribution** (often shortened to "distro"): a complete, tested package of the kernel, system tools, a desktop, applications, an installer and an update system, put together by a particular project or company.

Think of the kernel as a car engine: different manufacturers build different cars around similar engines. Distributions are those cars.

Some well-known distributions are:

- **Linux Mint** — aimed at people coming from Windows; the main distribution in this book.
- **Ubuntu** — made by the company Canonical; Mint is built on top of it.
- **Debian** — a long-running community project on which Ubuntu itself is built.
- **Fedora** — a community project sponsored by Red Hat, known for including newer software.

Linux Mint is based on Ubuntu, which is based on Debian, so instructions for one often work on the others. Chapter 4, *Choosing the Right Linux Distribution*, compares the main options.

[DIAGRAM DG-02-02: Family tree – Debian → Ubuntu → Linux Mint, Zorin OS, Lubuntu; Debian → MX Linux, LMDE; Fedora as a separate branch.]
*Figure 2.2 – How some popular distributions are related.*

## 2.5 Desktop environments

On Windows, the look of the screen — Start menu, taskbar, windows, icons — comes with the system and can only be adjusted. On Linux, that visible layer is a separate component called a **desktop environment**.

Different desktop environments suit different people and different hardware:

- **Cinnamon** — Linux Mint's flagship desktop; traditional layout, similar to Windows.
- **MATE** and **Xfce** — lighter desktops that use fewer resources, good for older computers.
- **GNOME** — a modern, minimalist desktop used by Ubuntu and Fedora; works differently from Windows.
- **KDE Plasma** — highly customisable, with a Windows-like layout by default.
- **LXQt** — very light, used by Lubuntu.

The same programs run on all of them. Firefox is Firefox whether your desktop is Cinnamon or Xfce.

[SCREENSHOT SS-02-01: Side-by-side comparison of three desktops on default settings – Linux Mint Cinnamon, Ubuntu GNOME, Linux Mint Xfce. Annotate: (1) menu location on each, (2) taskbar/panel, (3) system tray.]
*Figure 2.3 – Three desktop environments. The programs underneath are the same.*

> **✔ BEGINNER TIP** — If you have used Windows for years, choose Cinnamon to begin with. You can learn other desktops later, but there is no need to learn a new layout and a new system at the same time.

## 2.6 Free software and proprietary software

The word "free" causes confusion because English uses it for two ideas: free of charge, and freedom.

**Free software**, in Stallman's sense, means software that gives you four freedoms: to run it for any purpose, to study and change how it works, to share copies, and to share your changed versions. The famous phrase is "free as in freedom, not free as in beer". Most free software is also free of charge, but it does not have to be.

**Open-source software** is a closely related idea, and in practice nearly all software described one way is also described the other. Free software stresses users' rights; open source stresses practical benefits such as quality and security review.

**Proprietary software** is software whose owner keeps the source code private and controls how you may use it through a licence agreement. Windows, Microsoft Office, Adobe Photoshop and most commercial games are proprietary. Proprietary does not mean bad; it means you do not have the four freedoms.

Linux distributions are mostly free software, but many let you add proprietary components such as NVIDIA graphics drivers, Google Chrome or Steam. Linux Mint offers these through its Driver Manager and Software Manager.

## 2.7 Licences in plain English

Every piece of software comes with a **licence**: the legal terms that say what you may do with it. Free and open-source licences fall into two broad families.

### Copyleft: the GPL

The **GNU General Public License (GPL)** is the best-known free software licence, and the Linux kernel uses version 2 of it. In plain English, the GPL says:

- You may use the software for any purpose, at no cost.
- You may study, change and share it.
- If you distribute the software or a modified version, you must make the source code available under the same GPL terms.

That last condition is called **copyleft**. It ensures improvements stay open. A company can build a product on Linux, but if it ships a modified kernel it must share the changes.

### Permissive licences

**Permissive licences**, such as the MIT, BSD and Apache licences, ask for very little: usually that you keep the copyright notice and accept that there is no warranty. You may include permissively licensed code in a proprietary product without releasing your own source code.

*Table 2.1 – Licence types at a glance*

| Licence family | Examples | Can you use it free of charge? | Must changes be shared if distributed? |
|---|---|---|---|
| Copyleft | GPL, LGPL | Yes | Yes, under the same licence |
| Permissive | MIT, BSD, Apache 2.0 | Yes | No |
| Proprietary | Windows, Office | Only as the licence allows; usually paid | Source not available |

> **ℹ IMPORTANT** — If you are only using Linux at home or at work, you have no licence obligations to worry about. The GPL's conditions apply when you *distribute* software, not when you use it. This is not legal advice; if you plan to sell products that include open-source code, take proper advice.

## 2.8 Who pays for Linux?

If Linux is free, how does anyone pay the developers? The answer is a mixture of sources.

- **Corporate contributors.** Large technology companies employ developers to work on Linux because their own products depend on it; sharing the work is cheaper than each building its own system.
- **Foundations.** Non-profit bodies such as the Linux Foundation fund key developers (including Linus Torvalds) and support infrastructure, paid for largely by member companies.
- **Commercial support.** Companies such as Canonical (Ubuntu) and Red Hat sell support contracts, certification and enterprise services, while the software itself stays freely available.
- **Donations and sponsorship.** Linux Mint is funded by donations from users and by sponsors. There is no paid edition and no advertising in the desktop.
- **Volunteers.** Many people contribute code, translations, documentation and help on forums in their spare time.

> **✔ BEGINNER TIP** — If Linux Mint serves you well, consider a small donation through the official website. It is optional, but it is how the project keeps going.

## 2.9 Why you can download it without paying

When you buy Windows, you are buying a licence that permits you to use Microsoft's proprietary software. Linux distributions are built from free and open-source software whose licences permit anyone to copy and share it. So there is no licence to buy: you download the ISO image (a single file containing the whole installer), write it to a USB drive and install it on as many computers as you like.

That is legal and normal. It is how the software is meant to be used.

> **🔒 SECURITY WARNING** — Free does not mean you should download it from anywhere. Only download Linux from the distribution's official website, and verify the download before use. Chapter 7, *Downloading Linux Safely*, shows you how.

## 2.10 Myths and misconceptions

**"Linux is only for programmers."** Modern distributions such as Linux Mint install with a graphical installer and are used day to day with a mouse. You can use Linux for years without typing a command — though Chapter 21 will show you why the terminal is worth learning.

**"Linux is illegal or pirated."** It is neither. Its licences explicitly allow free copying.

**"Linux can't get viruses."** Linux is less targeted on the desktop and its permission model helps, but it is not immune. Malware, ransomware and supply-chain attacks against Linux exist — in March 2024 a backdoor was discovered in the widely used xz-utils compression tools (CVE-2024-3094) before it reached most stable distributions. Keep your system updated. Chapter 25 covers security.

**"Linux won't run any of my programs."** Many popular programs have Linux versions, much of daily computing now happens in a web browser, and alternatives exist for many others. But some Windows programs genuinely will not run. Chapter 16 is honest about which.

**"There's no support."** There is no single helpline, but there are active forums, official documentation and paid support from vendors and local technicians.

## 2.11 Common mistakes

- **Confusing Linux with a single product.** It is a kernel used by many distributions; instructions for one may need adjusting for another.
- **Thinking you must choose a desktop separately.** Most distributions offer editions with one already chosen.
- **Downloading from unofficial mirrors or "free download" sites.**
- **Assuming "free software" means unsupported or amateur.**

## 2.12 Troubleshooting

This chapter is conceptual. If terms such as "kernel" or "desktop environment" still feel unclear, revisit Figure 2.1 and the Glossary. Practical problems are covered in Chapter 29.

## 2.13 Chapter summary

- The Linux kernel is the core that manages hardware; a full system adds GNU and other tools, a desktop environment and applications.
- A distribution packages all of these together; Linux Mint is based on Ubuntu, which is based on Debian.
- The desktop environment is the visible layer; Cinnamon is closest to Windows.
- Free software gives you freedoms; proprietary software keeps the source private.
- The GPL requires shared changes when software is distributed; permissive licences do not.
- Linux is funded by companies, foundations, commercial support, donations and volunteers.

## 2.14 Practical exercises

1. Draw your own version of Figure 2.1 from memory and label each layer.
2. Visit the official Linux Mint website and find the donations and sponsors page. Note how the project describes its funding.
3. For three programs you use, find out whether each is free software, open source or proprietary.

## 2.15 Key terminology

- **Kernel** — the core of an operating system that manages hardware, memory and processes.
- **Driver** — software that lets the operating system use a particular device.
- **GNU** — a project, begun in 1983, to build a complete free operating system.
- **Open source** — software whose source code is published for anyone to read, change and share.
- **Distribution (distro)** — a complete, ready-to-install Linux operating system.
- **Desktop environment** — the graphical interface: menus, panels, windows and icons.
- **Proprietary software** — software whose source code is private and whose use is restricted by licence.
- **GPL** — the GNU General Public License, a copyleft licence used by the Linux kernel.
- **Copyleft** — a licence condition requiring distributed modifications to stay under the same licence.
- **Permissive licence** — a licence with minimal conditions, allowing use in proprietary products.
- **ISO image** — a single file containing a complete installer.


# Chapter 3 – Windows Versus Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Compare Windows and Linux across 12 practical categories.
> - Identify which differences matter for the way you use your computer.
> - Explain honestly where Linux is stronger and where Windows remains the better choice.
> - Judge whether your software, hardware and accessibility needs can be met on Linux.
> - Decide whether you belong in the "stay on Windows" group.

## 3.1 How to read this chapter

Comparisons between Windows and Linux are often written by enthusiasts for one side. This chapter tries not to be. Each section gives the realistic picture for a typical home or small-office user, then says who the difference matters to.

Throughout, "Linux" means a mainstream desktop distribution such as Linux Mint (the distribution this book uses), and "Windows" means Windows 11 or a Windows 10 computer still receiving Extended Security Updates (ESU). Specialist setups behave differently.

Table 3.1 at the end of Section 3.13 brings everything together.

## 3.2 Performance

On the same hardware, a lightweight Linux desktop usually needs less memory and storage than Windows 11, and runs fewer background tasks. In practice, many people find an older computer feels more responsive after switching. That is the most common reason people try Linux on a machine Windows 11 has rejected.

But performance is not magic. The biggest single improvement to an old computer is usually replacing a mechanical hard drive with a solid-state drive (SSD), whichever system you run. A modern web browser with many tabs open will use a lot of memory on any system. And a computer with 2 GB of RAM will still struggle with heavy websites, even on Linux.

> **[TESTING PLACEHOLDER HT-03-a]** Same-machine comparison: Windows 10 22H2 vs Linux Mint 27 Cinnamon on one older laptop and one desktop — time from power button to usable desktop, idle RAM use after login, and RAM use with the same five browser tabs open. *Author: run test procedure from the Hardware Testing Register, insert measured results only. Do not publish this box.*

**Who it matters to:** owners of older or modest computers.

## 3.3 Security

Both systems can be run securely, and both can be run badly.

Linux has some structural advantages. Ordinary user accounts cannot change system files without entering a password, and most software comes from the distribution's own signed repositories rather than from random websites. Desktop Linux is also a smaller target for criminals, which reduces everyday risk — although that is luck rather than design.

Windows has strengths too. Microsoft Defender is built in and updated constantly, and Windows 11 uses its TPM 2.0 and Secure Boot requirements to support features such as BitLocker encryption and hardware-backed sign-in protection.

Linux is not immune. Malware for Linux exists, and the 2024 xz-utils backdoor (CVE-2024-3094) showed that open-source supply chains can be attacked. The most important security habits — installing updates, using strong passwords, being careful with links and attachments, and keeping backups — matter on both systems. Chapter 25, *Security, Privacy and System Updates*, covers this in depth.

> **🔒 SECURITY WARNING** — An unsupported Windows 10 computer without ESU is the least secure of all the options in this chapter. Comparing Linux with an up-to-date Windows 11 is a fair contest; comparing it with abandoned Windows 10 is not.

**Who it matters to:** everyone, but especially people still running Windows 10 without ESU.

## 3.4 Privacy

Windows collects diagnostic data, and some of it cannot be switched off in the Home edition. It shows suggestions and promotions in the Start menu and elsewhere, and Windows 11 Home requires a Microsoft account to set up. Many of these settings can be reduced, but the defaults favour collection.

Linux Mint collects no usage data by default, needs no online account, and shows no advertising in the desktop. Updates are fetched from the project's servers and mirrors, and that is about it.

Bear in mind that most privacy exposure today happens in your web browser and online accounts, not in the operating system. Switching to Linux will not stop Google, Facebook or your bank seeing what you do on their services.

**Who it matters to:** people uncomfortable with telemetry, mandatory accounts or advertising in their operating system.

## 3.5 Hardware compatibility

Here Windows has a clear advantage. Almost every device sold for PCs comes with a Windows driver, tested by its maker.

On Linux, most common hardware works out of the box because drivers are built into the kernel: keyboards, mice, USB drives, most Wi-Fi and Ethernet adapters, Intel and AMD graphics, webcams and many printers. NVIDIA graphics cards need the proprietary driver, which Mint's Driver Manager installs for you.

The problems appear at the edges:

- Some newer Wi-Fi and Bluetooth chips, and some fingerprint readers, may not work, or may need a newer kernel.
- Specialist scanners, label printers, audio interfaces and laboratory equipment may have Windows drivers only.
- Manufacturer utilities — for example tools that control keyboard lighting, fan curves or battery charge limits on some laptops — are often Windows-only.

> **✔ BEGINNER TIP** — A live session lets you test your exact hardware before installing anything. Chapter 9 gives you a checklist covering Wi-Fi, sound, webcam, touchpad, sleep and external displays.

[SCREENSHOT SS-03-01: Linux Mint Driver Manager offering a recommended proprietary NVIDIA driver. Annotate: (1) device name, (2) recommended driver, (3) Apply Changes button.]
*Figure 3.1 – Driver Manager handles the most common driver that Linux does not include by default.*

**Who it matters to:** anyone with unusual peripherals, very new laptops, or specialist equipment.

## 3.6 Software availability

This is the category most likely to decide your choice.

Windows runs the largest range of desktop software in the world, including nearly every commercial program. Linux runs a large range of free software and a growing number of commercial programs, but not all of them.

**Available on Linux:** Firefox, Google Chrome, Microsoft Edge, Thunderbird, LibreOffice, VLC, GIMP, Krita, Inkscape, Kdenlive, OBS Studio, Audacity, Zoom, Steam and many more.

**Available through a web browser on any system:** Microsoft 365 web apps (Word, Excel, Outlook on the web), Google Docs, Teams in the browser, and most banking, shopping and streaming services.

**Not available for Linux:** Microsoft Office desktop apps, Adobe Creative Cloud (Photoshop, Lightroom, Premiere Pro, InDesign), and many accountancy, CAD and industry-specific packages. Some Windows programs can run through compatibility layers such as Wine (Chapter 22), but results vary from perfect to unusable.

*Example scenario:* a retired teacher uses email, a web browser, Zoom calls with family, a photo collection and the occasional letter. Every one of those tasks is covered on Linux. A self-employed designer who exchanges Adobe InDesign files with clients daily is in a very different position.

Chapter 16, *Replacing Your Favourite Windows Applications*, lists alternatives and their limitations in detail.

**Who it matters to:** everyone — list your programs before you decide.

## 3.7 Gaming

Linux gaming has improved dramatically, mainly because of Valve's Proton, a compatibility layer built into Steam that runs many Windows games on Linux. Community reports at protondb.com show how well individual titles work.

The limits are real, though:

- Some competitive online games use anti-cheat systems that block Linux entirely. If your favourite game is one of them, it will not run, and no setting will change that.
- Games from launchers other than Steam can need extra tools such as Lutris or Heroic, and more fiddling.
- New releases sometimes need a Proton update before they work.

[SCREENSHOT SS-03-02: Steam on Linux Mint, Settings ▸ Compatibility, with "Enable Steam Play for all other titles" ticked. Annotate: (1) Compatibility section, (2) Steam Play checkbox, (3) Proton version selector.]
*Figure 3.2 – Steam Play (Proton) lets many Windows games run on Linux.*

**Who it matters to:** gamers, especially those who play online multiplayer titles. Chapter 20 covers this properly.

## 3.8 Accessibility

This section needs particular honesty.

Linux desktops include accessibility tools. Linux Mint provides the **Orca** screen reader, a screen magnifier (zoom), high-contrast themes, large text, an on-screen keyboard, sticky and slow keys, and visual alerts, through **Menu ▸ Preferences ▸ Accessibility** [VERIFY: Mint 27 stable — menu path and feature list]. For people who need larger text, higher contrast or occasional magnification, these work well.

[SCREENSHOT SS-03-03: Linux Mint Cinnamon Accessibility settings, Visual tab. Annotate: (1) high-contrast option, (2) large text option, (3) zoom/magnifier settings, (4) screen reader toggle.]
*Figure 3.3 – Accessibility settings in Linux Mint Cinnamon.*

However, the Windows accessibility ecosystem is considerably more mature. Windows includes Narrator and Magnifier, and blind and partially sighted users have long relied on third-party screen readers such as NVDA (free) and JAWS (commercial), which have large support communities, training material, and wide compatibility with applications and websites. Orca is capable, but it works better with some applications than others, and help is harder to find.

> **ℹ IMPORTANT** — If you depend on a screen reader or other assistive technology for daily work, do not switch your main computer without a long, careful trial. Test Orca in a live session or virtual machine with the exact programs and websites you use, ideally with support from someone experienced in Linux accessibility.

**Who it matters to:** anyone who uses assistive technology.

## 3.9 Updates

Windows Update installs security and quality updates monthly, plus a larger feature update roughly once a year. Updates can be paused for a while, but not refused indefinitely, and Windows may restart outside your active hours to finish installing.

Linux Mint's **Update Manager** shows you available updates and lets you choose when to install them. Almost all updates install while you keep working, and only kernel updates need a restart — which Mint asks you to do rather than doing it for you. Software you installed through Software Manager is updated in the same place, so one tool keeps most of the system current.

The trade-off is responsibility. On Mint you must actually apply the updates. Mint can be set to install them automatically, and Chapter 25 recommends doing so for most beginners.

[SCREENSHOT SS-03-04: Linux Mint Update Manager listing available updates. Annotate: (1) Install Updates button, (2) update type column, (3) Refresh button.]
*Figure 3.4 – Update Manager shows you every update before it installs.*

Major upgrades also differ. Moving from one Mint release to the next is optional; you can stay on a release until its support ends — for Mint 27, that is 2031.

**Who it matters to:** people annoyed by forced restarts, and people who want to know what is changing.

## 3.10 Customisation

Windows lets you change the wallpaper, colours, taskbar position and a few other things. Deeper changes need registry edits or third-party tools.

Linux lets you change almost everything: panel layout, menu style, themes, icons, window behaviour, keyboard shortcuts, and even the entire desktop environment. Chapter 27 shows you how to make Mint look and behave like Windows if you wish.

The downside is choice overload. Beginners can spend hours tweaking instead of working. Mint's defaults are sensible; start with them.

**Who it matters to:** people who like to make their computer their own.

## 3.11 Technical support

Windows is supported by Microsoft, by the computer's manufacturer, by high-street repair shops and by almost every IT professional. If something goes wrong, help is easy to find, although Microsoft's own direct support for home users is limited.

Linux support is different. There is no single company to call for Linux Mint. Instead you have the official documentation, the Linux Mint forums, community question-and-answer sites, and a growing number of independent technicians who support Linux. Commercial support contracts exist for business distributions such as Ubuntu (through Canonical) and Red Hat Enterprise Linux.

Community help is often excellent, but it relies on you describing the problem clearly. Chapter 29 teaches you how.

**Who it matters to:** people who want someone to phone, and small businesses without in-house IT.

## 3.12 Cost of ownership

Linux itself costs nothing to download, install or upgrade, on any number of computers. It also extends the life of hardware you already own, which is often the biggest saving of all.

Windows 11 is usually included in the price of a new computer, and upgrading a qualifying Windows 10 computer is free. Its costs are indirect: buying new hardware when an old machine does not qualify, and paying for ESU if you need more time.

Linux has costs too. Your time learning is the main one. You may need to replace a peripheral without Linux drivers, or pay for a commercial program such as CrossOver to run a Windows application. A business may need to pay a technician to help with migration.

**Who it matters to:** households, schools, charities and small businesses with several computers.

## 3.13 Business compatibility

For a business, the question is less "which is better?" and more "what do we depend on?".

Linux works well for offices whose work happens in a web browser — cloud accounting, web-based CRM systems, Google Workspace or Microsoft 365 on the web. LibreOffice opens and saves Word and Excel files, although complex formatting, macros and some features do not always survive the round trip.

Windows remains the safer choice where a business depends on:

- desktop Microsoft Office, especially Excel macros and Access databases;
- Windows-only line-of-business software;
- devices managed through Microsoft Intune, Active Directory or Group Policy;
- client or regulatory requirements that specify Windows.

*Example scenario:* a three-person bookkeeping office using a cloud accounting service, webmail and PDF tools could move to Linux with modest effort. An architectural practice whose drawings live in a Windows-only CAD program could not.

*Table 3.1 – Windows and Linux compared*

| Category | Windows 11 | Linux (Mint) | Usually stronger |
|---|---|---|---|
| Performance on older PCs | Demanding; many older PCs not supported | Lighter; runs on many rejected PCs | Linux |
| Security | Strong when updated; large target | Strong when updated; smaller target; not immune | Even, when both updated |
| Privacy | Telemetry and account required by default | No telemetry or account by default | Linux |
| Hardware compatibility | Almost universal driver support | Most common hardware; gaps at the edges | Windows |
| Software availability | Widest range, including commercial | Wide free range; key commercial gaps | Windows |
| Gaming | Everything runs | Many games via Proton; some anti-cheat blocks | Windows |
| Accessibility | Mature ecosystem (Narrator, NVDA, JAWS) | Orca, magnifier, contrast; less mature | Windows |
| Updates | Automatic; forced restarts possible | User-controlled; few restarts | Linux, for control |
| Customisation | Limited | Extensive | Linux |
| Technical support | Widely available | Community and specialist | Windows |
| Cost of ownership | Licence bundled; may need new hardware | Free; extends hardware life; time to learn | Linux, for most |
| Business compatibility | Industry standard | Good for web-based work | Windows |

[DIAGRAM DG-03-01: Visual summary of Table 3.1 as a two-column "balance scale" graphic, with categories placed on the side where each system is usually stronger and "Security" in the centre.]
*Figure 3.5 – Where each system usually has the edge. Your own priorities decide which side matters.*

> **ℹ IMPORTANT — Who should stay on Windows**
> Linux is probably not right for you, at least as your only system, if:
> - your work depends on Microsoft Office desktop features, Adobe Creative Cloud or other Windows-only software with no acceptable alternative;
> - you play online games whose anti-cheat blocks Linux;
> - your computer is owned or managed by an employer, school or organisation;
> - you rely on a screen reader or other assistive technology and have not yet tested Linux thoroughly with it;
> - you use specialist hardware with Windows-only drivers;
> - you need help available from any repair shop and have no one who can support Linux.
>
> If that is you, consider ESU, a Windows 11 computer, or dual-booting (Chapter 11). There is no shame in choosing the tool that fits.

## 3.14 Common mistakes

- **Comparing Linux with unsupported Windows 10** rather than with a fair alternative.
- **Assuming Linux will make a 2 GB computer fast.** It helps, but hardware limits remain.
- **Switching before checking every essential program** and peripheral.
- **Believing Linux needs no security care.**
- **Spending the first week customising** instead of learning the basics.

## 3.15 Troubleshooting

*Table 3.2 – Early comparison problems*

| Problem | What to do |
|---|---|
| Not sure whether a program runs on Linux | Check the maker's website, then Chapter 16 and Chapter 22 |
| Not sure whether a game runs | Search protondb.com and check whether it uses anti-cheat that blocks Linux |
| Not sure whether hardware works | Test in a live session (Chapter 9) |
| Not sure whether accessibility tools meet your needs | Trial Orca in a live session with your usual programs |

## 3.16 Chapter summary

- Linux usually runs lighter on older hardware; an SSD helps either system most.
- Both systems are secure when updated; neither is immune.
- Linux Mint collects no telemetry and needs no account.
- Windows leads on hardware support, commercial software, gaming, accessibility and support availability.
- Linux leads on cost, privacy, update control and customisation.
- Your software, hardware and accessibility needs should decide your choice.

## 3.17 Practical exercises

1. Score each category in Table 3.1 from 1 (unimportant to me) to 3 (essential). Which system wins on your priorities?
2. For each program on your list from Chapter 1, note whether it runs on Linux, runs in a browser, or has no option.
3. List every peripheral you use (printer, scanner, webcam, headset) and search for "*model name* Linux".
4. If you use assistive technology, plan a trial session using Chapter 9.

## 3.18 Key terminology

- **Telemetry** — usage and diagnostic data sent automatically from a computer to a software maker.
- **Repository** — an online collection of software packages provided and signed by a distribution.
- **Proton** — Valve's compatibility layer that lets many Windows games run on Linux through Steam.
- **Anti-cheat** — software that detects cheating in online games; some versions block Linux.
- **Orca** — the main screen reader for Linux desktops.
- **Wine** — a compatibility layer that runs some Windows programs on Linux.
- **Proprietary driver** — a closed-source driver supplied by a hardware maker, such as NVIDIA's.
- **Cost of ownership** — the full cost of a system over its life, including hardware, software, time and support.


# Chapter 4 – Choosing the Right Linux Distribution

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain why this book recommends Linux Mint Cinnamon for most readers.
> - Describe the strengths and weaknesses of nine popular beginner-friendly distributions.
> - Explain the difference between long-term support, fixed and rolling release models.
> - Find out whether your computer has a 64-bit, 32-bit or ARM processor.
> - Use the decision tree to choose a distribution and edition for your hardware and needs.

## 4.1 The recommendation first

There are hundreds of Linux distributions. Comparing them all would fill this book and leave you no closer to a decision. So here is the recommendation up front:

**If your computer has a 64-bit Intel or AMD processor, at least 4 GB of RAM and an SSD, install Linux Mint 27 Cinnamon.** That is what this book teaches, step by step.

Only consider something else if your hardware or your needs give you a clear reason. The rest of this chapter explains those reasons, so that you can be confident in the choice rather than wondering what you are missing.

> **✔ BEGINNER TIP** — Choosing a distribution is not a lifelong commitment. Your files, and most of what you learn, carry across. Start with the recommended option; you can always try another later in a live session.

## 4.2 Release models in plain English

Before comparing distributions, it helps to understand how they deliver updates. A **release model** is a distribution's pattern for publishing new versions.

- **Long-term support (LTS).** A version is released and then supported with security fixes for several years. You get stability and few surprises. Linux Mint, Ubuntu LTS, Zorin OS and Lubuntu work this way. Mint 27 is supported until 2031; Ubuntu 26.04 LTS has five years of standard support; Ubuntu flavours such as Lubuntu receive three years.
- **Fixed release, shorter cycle.** New versions arrive regularly, and each is supported for a shorter time. Fedora releases roughly every six months and supports each version for about 13 months, so you upgrade about once a year.
- **Fixed release, slow and conservative.** Debian releases a new stable version roughly every two years, with about three years of regular support plus around two years of long-term support. MX Linux builds on Debian stable.
- **Rolling release.** Software is updated continuously; there are no version numbers to upgrade between. You always have the newest software, but changes arrive without warning. None of the distributions recommended here is fully rolling, and rolling distributions are not recommended for beginners.
- **Semi-rolling.** A stable base with selected applications kept at their latest versions. Mint and Ubuntu, for example, update Firefox to each new release even though the rest of the system stays fixed.

[DIAGRAM DG-04-02: Three horizontal timelines 2026–2031 – (a) LTS: one release (Mint 27) with a continuous support bar to 2031 and small point-release markers; (b) Fedora: a new release every six months, each bar about 13 months long and overlapping; (c) rolling: one continuous line with frequent small update ticks.]
*Figure 4.1 – How LTS, short-cycle and rolling release models compare over time.*

For a beginner, LTS is the right model: install once, apply updates, and do not worry about upgrades for years.

## 4.3 Linux Mint Cinnamon — the default choice

Linux Mint is designed for people moving from Windows. Mint 27 "Adrien" is based on Ubuntu 26.04 LTS and supported until 2031. At the time of writing (December 2026) it is in beta, with the stable release expected around Christmas 2026; the current stable version is Mint 22.3 "Zena", supported until April 2029.

**Advantages:** a familiar layout (menu bottom left, taskbar, system tray); Mint's own tools, such as Update Manager, Software Manager, Driver Manager and Timeshift, designed with beginners in mind; long support; no telemetry; large community; very well documented.

**Disadvantages:** Cinnamon is heavier than Mint's other desktops on very old hardware. Mint only provides 64-bit Intel/AMD images. The new Mint 27 installer is less proven than the one it replaces.

**Hardware:** Mint 27 officially needs 2 GB RAM, 20 GB disk space and a 1024 × 768 display. For comfortable use, this book recommends at least 4 GB RAM and 50 GB on an SSD — that is our guidance, not an official requirement.

[SCREENSHOT SS-04-01: Linux Mint 27 Cinnamon default desktop with the menu open. Annotate: (1) menu button, (2) taskbar/panel, (3) system tray, (4) Welcome Screen.]
*Figure 4.2 – Linux Mint Cinnamon: the layout will feel familiar to Windows users.* [VERIFY: Mint 27 stable – default wallpaper and panel layout]

## 4.4 Linux Mint MATE and Xfce — for older hardware

Mint has traditionally offered two lighter editions alongside Cinnamon: **MATE** and **Xfce**. They include the same Mint tools and software and differ mainly in the desktop. Mint 22.3 offers all three; check which editions are available for Mint 27 when you download. [VERIFY: Mint 27 stable – MATE and Xfce editions and their release dates]

**Advantages:** lower memory and processor use; familiar Mint tools; same long support.

**Disadvantages:** slightly plainer appearance, fewer visual effects, and some settings in different places from Cinnamon. Screenshots in this book show Cinnamon, so menus will differ in places.

**When to choose:** computers with 2–4 GB of RAM, older dual-core processors, or a mechanical hard drive that cannot be replaced.

> **[TESTING PLACEHOLDER HT-04-a]** Idle memory use after login for Linux Mint 27 Cinnamon, MATE and Xfce editions on the same 4 GB laptop. *Author: measure with System Monitor after a fresh boot, three runs each, and insert the results here. Do not publish this box.*

[SCREENSHOT SS-04-02: Linux Mint Xfce edition default desktop. Annotate: (1) Whisker menu, (2) panel, (3) Mint tools in menu.]
*Figure 4.3 – Linux Mint Xfce: lighter, with the same Mint tools.*

## 4.5 Ubuntu

Ubuntu, made by Canonical, is the most widely known desktop Linux distribution and the base for Linux Mint. Ubuntu 26.04 LTS "Resolute Raccoon" was released in April 2026 with the GNOME 50 desktop and five years of standard support (longer with Ubuntu Pro).

**Advantages:** huge user base, so answers to most questions are easy to find; commercial backing; wide software vendor support; certified on some laptops from major manufacturers.

**Disadvantages:** the GNOME desktop works differently from Windows — a dock and an activities overview rather than a Start menu and taskbar. Ubuntu uses Snap packages heavily, which some users find slower to start. Ubuntu 26.04 no longer offers an Xorg session.

**Hardware:** official requirements for 26.04 to be confirmed. [VERIFY: Ubuntu 26.04 desktop minimum requirements – 24.04 guidance was 2 GHz dual-core, 4 GB RAM, 25 GB storage]

**When to choose:** if your employer, college or a piece of software specifically supports Ubuntu, or you prefer GNOME.

## 4.6 Zorin OS

Zorin OS is built on Ubuntu LTS and aims to make newcomers from Windows and macOS feel at home. Zorin OS 18 was released in October 2025 on an Ubuntu 24.04 base; version 18.1 (April 2026) restored a Lite edition using Xfce. Zorin OS Core is free; Zorin OS Pro is a paid edition with extra layouts and software.

**Advantages:** polished appearance; layout options that mimic Windows; a Lite edition for older hardware.

**Disadvantages:** a smaller community than Mint or Ubuntu; some layouts are only in the paid Pro edition; support end date for version 18 still to be confirmed. [VERIFY: Zorin OS 18 support end date]

**When to choose:** if appearance matters a lot to you and you have tried Mint in a live session and did not like it.

## 4.7 Lubuntu

Lubuntu is an official Ubuntu flavour using the very light LXQt desktop. Lubuntu 26.04 LTS has three years of support.

**Advantages:** light on resources; Ubuntu base, so most Ubuntu instructions apply.

**Disadvantages:** shorter support than Mint; plainer tools; fewer beginner-focused utilities.

**Hardware:** [VERIFY: Lubuntu 26.04 recommended minimum RAM and storage from lubuntu.me]

**When to choose:** very modest 64-bit hardware where even Mint Xfce feels slow.

## 4.8 Debian

Debian is one of the oldest and most respected community distributions, and the foundation on which Ubuntu and Mint are built. Debian 13 "trixie" was released on 9 August 2025.

**Advantages:** stability; independence from any company; long support; runs on many processor types, including ARM.

**Disadvantages:** the installer asks more questions than Mint's; fewer beginner conveniences out of the box; proprietary drivers and firmware may need extra steps. Debian 13 no longer provides 32-bit PC installation media.

**When to choose:** once you are comfortable with Linux, or if you want a community-run system with no company behind it. Not recommended as a first distribution for most readers.

## 4.9 Fedora Workstation

Fedora is a community project sponsored by Red Hat. Fedora 45 was released on 3 November 2026 with the GNOME 51 desktop.

**Advantages:** newer kernels and software, so very recent hardware is often supported sooner; strong security defaults; a clean, unmodified GNOME desktop.

**Disadvantages:** each release is supported for only about 13 months, so you must upgrade roughly once a year; GNOME's layout is unfamiliar to Windows users; some codecs and NVIDIA drivers need extra repositories.

**When to choose:** brand-new laptops where Mint's hardware support lags, or if you want the latest software and are happy to upgrade regularly.

## 4.10 MX Linux

MX Linux is a popular Debian-based distribution. MX Linux 25 (November 2025) is based on Debian 13; the latest point release at the time of writing is MX-25.3. Editions include Xfce (the flagship), KDE Plasma and Fluxbox.

**Advantages:** efficient on older hardware; a strong set of its own configuration tools ("MX Tools"); a dedicated community.

**Disadvantages:** its tools look and behave differently from Mint's, so this book's instructions will not always match; less beginner-oriented documentation in plain English.

**When to choose:** older hardware where you want a Debian base and are comfortable following different instructions.

## 4.11 Comparing the nine

Table 4.1 summarises the nine. You will also hear about many others — on forums, in videos and from enthusiastic friends. Some are excellent, but they fall outside this book for one of three reasons. Some are aimed at experienced users and expect you to assemble the system yourself; rolling distributions such as Arch Linux are in this group. Some are built for a specialist purpose: Kali Linux, for instance, is a toolkit for security professionals and is unsuitable as an everyday desktop. Others are perfectly usable but have smaller communities, so help is harder to find when something goes wrong.

None of that makes them bad. It means that, as a beginner, you gain more from learning one well-supported system thoroughly than from sampling many. Once you are comfortable with Mint, Chapter 32, *What Comes Next?*, suggests ways to explore further.

*Table 4.1 – Nine distributions at a glance*

| Distribution | Desktop | Release model | Best for | Main drawback |
|---|---|---|---|---|
| **Linux Mint Cinnamon** | Cinnamon | LTS (to 2031) | Most Windows switchers | Heavier than other Mint editions |
| Linux Mint MATE | MATE | LTS [VERIFY: Mint 27] | 2–4 GB RAM, older CPUs | Plainer; menus differ from book |
| Linux Mint Xfce | Xfce | LTS [VERIFY: Mint 27] | Older and low-RAM PCs | Plainer; menus differ from book |
| Ubuntu | GNOME | LTS, 5 years | Ubuntu-supported work or study | Unfamiliar layout; Snaps |
| Zorin OS | GNOME / Xfce (Lite) | LTS (Ubuntu base) | Appearance-focused switchers | Smaller community; paid Pro |
| Lubuntu | LXQt | LTS, 3 years | Very modest 64-bit PCs | Shorter support |
| Debian | Choice | Slow fixed release | Experienced users | Less beginner-friendly |
| Fedora Workstation | GNOME | ~6-month release, ~13 months support | Very new hardware | Frequent upgrades |
| MX Linux | Xfce (flagship) | Fixed, Debian stable base | Older hardware, Debian fans | Different tools from book |

## 4.12 Know your processor type

The first question in choosing a distribution is what kind of processor your computer has. There are three broad types:

- **64-bit x86 (also called x86-64, x64 or amd64).** Almost all Intel and AMD PCs made in the last 15 years or so. All nine distributions above support it. [VERIFY: approximate date from which consumer PCs were predominantly 64-bit]
- **32-bit x86 (i386, i686).** Older PCs, and some very cheap netbooks and tablets.
- **ARM.** Raspberry Pi boards, Apple Silicon Macs and a newer generation of Windows laptops using Qualcomm Snapdragon processors.

To check on Windows:

1. Open **Settings ▸ System ▸ About**.
   *The About page opens.*
2. Read the **System type** line under **Device specifications**.

[SCREENSHOT SS-04-03: Windows 10 Settings ▸ System ▸ About page. Annotate: (1) System type line, e.g. "64-bit operating system, x64-based processor", (2) Installed RAM line, (3) Processor line.]
*Figure 4.4 – The System type line tells you the processor architecture.*

> **✔ BEGINNER TIP** — If System type says "32-bit operating system, x64-based processor", your processor is actually 64-bit; only Windows was installed as 32-bit. You can install 64-bit Linux.

### If your PC is genuinely 32-bit

Be prepared for disappointing news. Linux Mint, Ubuntu, Fedora and Debian 13 no longer provide 32-bit installers. A few smaller distributions still do, but options are few, they change often, and modern web browsers are increasingly unavailable for 32-bit systems. [VERIFY: current 32-bit status of MX Linux and antiX before naming either] For most readers, a 32-bit PC is best retired or used offline. Chapter 12, *Installing Linux on Unusual and Older Computers*, discusses what is still possible.

### If your computer uses ARM

Linux Mint does not provide ARM images. Raspberry Pi boards have their own Raspberry Pi OS. Ubuntu and Fedora publish ARM editions, but support for specific Snapdragon laptops and Apple Silicon Macs is limited and changing quickly, and installing on them is outside the scope of this book. [VERIFY: current ARM desktop images for Ubuntu 26.04 and Fedora 45, and status of Snapdragon X laptop support]

## 4.13 The decision tree

Figure 4.5 shows the full decision process as a diagram. Table 4.2 gives the same decisions in text, for readers who find a list easier to follow.

[DIAGRAM DG-04-01: Decision tree. Start → Processor type? 32-bit → "Very few options – see Chapter 12"; ARM → "Outside this book – Raspberry Pi OS / ARM editions"; 64-bit → RAM? Under 2 GB → "Expect limits: Lubuntu or Mint Xfce; consider adding RAM"; 2–4 GB → Storage type? HDD → Mint Xfce or MATE; SSD → Mint Xfce or MATE (Cinnamon possible at 4 GB); 4 GB+ → Graphics/age? Brand-new laptop with unsupported hardware in live test → Fedora Workstation; otherwise → Use and experience? Gaming / general / beginner → Linux Mint Cinnamon; employer requires Ubuntu → Ubuntu; experienced, wants community base → Debian or MX Linux.]
*Figure 4.5 – Choosing a distribution for your computer.*

*Table 4.2 – Decision tree in text form*

| Step | Question | If… | Then… |
|---|---|---|---|
| 1 | What processor type? | 64-bit x86 | Go to step 2 |
| | | 32-bit | Very few options; see Chapter 12 |
| | | ARM | Outside this book's scope |
| 2 | How much RAM? | Less than 2 GB | Below Mint's requirement; try Lubuntu or Mint Xfce in a live session; consider adding RAM |
| | | 2–4 GB | Mint Xfce or MATE; go to step 3 |
| | | 4 GB or more | Go to step 4 |
| 3 | What storage? | Under 20 GB free | Below Mint's requirement; free space or upgrade |
| | | Mechanical hard drive | Prefer Xfce or MATE; an SSD upgrade helps most |
| 4 | Does everything work in a Mint live session? | Yes | Go to step 5 |
| | | No, on a very new laptop | Try a Fedora Workstation live session |
| | | No, on old graphics | Try Mint Xfce or MATE |
| 5 | What will you use it for? | Everyday use, study, gaming | **Linux Mint Cinnamon** |
| | | Employer or course requires Ubuntu | Ubuntu |
| 6 | How experienced are you? | Beginner | **Linux Mint Cinnamon** |
| | | Comfortable with Linux | Debian, MX Linux or Fedora are reasonable choices |

## 4.14 Common mistakes

- **Distribution-hopping.** Trying a new distribution every week means you never learn one properly.
- **Choosing by screenshots alone.** Test in a live session (Chapter 9) instead.
- **Picking the lightest system for a capable computer.** On 8 GB of RAM, Cinnamon is fine.
- **Installing a short-cycle distribution and forgetting to upgrade.** An unsupported Fedora release stops receiving security updates.
- **Assuming a 32-bit Windows means a 32-bit processor.** Check the System type line.

## 4.15 Troubleshooting

*Table 4.3 – Choosing problems*

| Problem | What to do |
|---|---|
| Cannot tell whether the PC is 32-bit or 64-bit | Check System type (Section 4.12); search the processor model online |
| Mint live session is slow | Normal from USB; try Mint Xfce, or judge speed after installing to SSD |
| Wi-Fi or graphics fail in Mint live session on a new laptop | Try a Fedora live session; see Chapter 29 |
| Download page edition names do not match this book | Choose Cinnamon, 64-bit; see Chapter 7 |

## 4.16 Chapter summary

- Linux Mint Cinnamon is the default recommendation for 64-bit PCs with 4 GB+ RAM.
- Mint's MATE and Xfce editions, Lubuntu and MX Linux suit older or lower-memory hardware.
- Ubuntu, Zorin OS, Debian and Fedora each suit particular needs but are not the first choice for most beginners.
- LTS releases give years of support with no forced upgrades; Fedora needs upgrading about once a year.
- 32-bit PCs have very few options; ARM devices are outside this book's scope.

## 4.17 Practical exercises

1. Record your processor type, RAM and storage from **Settings ▸ System ▸ About**.
2. Work through Table 4.2 and write down the distribution and edition it recommends for you.
3. Visit linuxmint.com and find the download page for your recommended edition. Do not download yet; Chapter 7 shows you how to do it safely.
4. Name one reason you might later choose a distribution other than Mint.

## 4.18 Key terminology

- **Release model** — a distribution's pattern for publishing new versions and updates.
- **LTS (long-term support)** — a release supported with security updates for several years.
- **Rolling release** — continuous updates with no separate versions.
- **Point release** — a minor update to a release, such as Mint 22.3.
- **Edition** — a version of a distribution with a particular desktop, such as Mint Xfce.
- **x86-64 / amd64** — the 64-bit processor architecture used by most Intel and AMD PCs.
- **i386 / i686** — the older 32-bit x86 architecture.
- **ARM** — a processor architecture used in phones, Raspberry Pi boards and some laptops.
- **Snap** — Canonical's application package format, used heavily by Ubuntu.


# Part Two – Preparing to Leave Windows {.unnumbered .part}



# Chapter 5 – Is Your Computer Ready for Linux?

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Identify your computer's manufacturer, model, processor, memory and storage type from inside Windows.
> - Find the make of your Wi-Fi, Bluetooth and graphics hardware, and explain why the chipset vendor matters more than the laptop brand.
> - Tell whether your computer uses UEFI firmware or legacy BIOS, whether Secure Boot is on, and whether your disk uses GPT or MBR.
> - Check whether BitLocker or Device Encryption is protecting your Windows drive.
> - Repeat the same checks from a Linux live session using graphical tools and a handful of safe terminal commands.
> - Complete the hardware compatibility checklist (companion resource CR-02) for your own machine.

## 5.1 Why check before you change anything

Most computers built in the last ten years run Linux Mint well. "Most" is not "all", and the exceptions are usually one component rather than the whole machine: a Wi-Fi card that needs an extra driver, a fingerprint reader with no Linux support, or a graphics chip that behaves better with a proprietary driver.

Ten minutes spent writing down what is inside your computer saves hours later: it tells you what to search for if something fails, which settings to leave alone, and whether an encryption key needs rescuing first.

Nothing in this chapter changes your computer. Every tool here only reads information.

> **✔ BEGINNER TIP** — Print the checklist in Section 5.8 (or download companion resource CR-02) before you start, and fill it in as you work through the chapter. You will refer back to it in Chapters 8, 10 and 11.

## 5.2 The make and model

The manufacturer and exact model number are the single most useful facts you can record. Other people have almost certainly installed Linux on the same model, and their notes are searchable.

**In Windows:**

1. Open **Settings ▸ System ▸ About**. *The device specifications show the processor, installed RAM and system type (for example, 64-bit operating system, x64-based processor).*
2. Press **Windows**+**R**, type `msinfo32` and press **Enter**. *The System Information window opens.*
3. With **System Summary** selected, note **System Manufacturer**, **System Model** and **System SKU** if shown.

[SCREENSHOT SS-05-01: Windows 11 System Information (msinfo32), System Summary pane. Annotate: (1) System Manufacturer, (2) System Model, (3) BIOS Mode, (4) Secure Boot State, (5) Installed Physical Memory.]
*Figure 5.1 – System Information gathers most of the facts you need on one screen.*

Leave System Information open; you will return to it for firmware and Secure Boot in Section 5.6.

> **ℹ IMPORTANT** — The model name on the sticker ("Inspiron 15") is often a family, not a model. The exact number ("Inspiron 15 3520") matters, because two laptops in the same family can contain different Wi-Fi cards.

## 5.3 Processor, memory and storage

### Processor

Record the processor name exactly, for example "Intel Core i5-8250U" or "AMD Ryzen 5 3500U". Linux Mint 27 needs a 64-bit processor (R-B04). Almost every Intel and AMD processor sold since the late 2000s is 64-bit; the **System type** line in **Settings ▸ System ▸ About** confirms it.

If the system type says "ARM-based processor", stop here. Linux Mint does not provide an ARM version, so it will not install on Windows-on-ARM laptops. Chapter 4 covers alternatives.

### Memory (RAM)

Mint 27's official minimum is 2 GB of RAM (R-B04). As author guidance rather than an official figure, 4 GB or more gives a comfortable experience with a modern web browser, and 8 GB lets you keep many tabs and applications open.

### Storage type

The type of drive affects how fast Linux will feel far more than the processor does.

1. Press **Ctrl**+**Shift**+**Esc** to open Task Manager.
2. Select the **Performance** tab. *Each disk is listed with its type: SSD or HDD.*
3. Click each disk to see its capacity and model name.

[SCREENSHOT SS-05-02: Task Manager Performance tab on Windows 11 with Disk 0 selected. Annotate: (1) disk type label (SSD/HDD), (2) capacity, (3) Memory entry showing total RAM, (4) Wi-Fi entry with adapter name.]
*Figure 5.2 – Task Manager's Performance tab shows disk type, memory and network adapters.*

*Table 5.1 – Storage types you may find*

| Type | What it is | How it affects Linux |
|---|---|---|
| HDD | Hard disk drive with spinning platters | Works, but start-up and app launches are slow |
| SATA SSD | Solid-state drive on the same connector as an HDD | Large improvement over HDD |
| NVMe SSD | Solid-state drive on a PCIe (M.2) slot | Fastest; fully supported by the Linux kernel |
| eMMC | Soldered flash storage in budget laptops | Works on most models, slower than SSD; often small (32–64 GB) |

Mint 27 needs 20 GB of disk space (R-B04); author guidance is 50 GB or more if you want room for your files and applications.

> **[TESTING PLACEHOLDER HT-05-a]** Boot-time and application-launch comparison, same laptop, HDD versus SATA SSD, Linux Mint 27 Cinnamon. *Author: run the standard boot-timing procedure and insert measured results, or delete this box. Do not publish this box.*

## 5.4 Graphics, Wi-Fi and Bluetooth: why the chipset matters

A laptop brand does not make its own Wi-Fi card. A Lenovo, HP or Dell machine contains a wireless chip made by a component vendor such as Intel, Realtek, MediaTek, Qualcomm (Atheros) or Broadcom. Linux drivers are written for the chip, not for the laptop, so the vendor of each chip is what you need to know.

As a broad rule:

- **Intel** Wi-Fi, Bluetooth and integrated graphics are usually supported out of the box, because Intel contributes its drivers to the Linux kernel.
- **AMD** graphics are well supported by open-source drivers included with Mint.
- **NVIDIA** graphics work with the built-in open-source driver, but most users get better performance from the proprietary driver offered by Mint's Driver Manager (R-B11).
- **Some Broadcom and some Realtek** wireless chips need an extra driver package that is not in the kernel. Mint's Driver Manager can often install it, but you may need a temporary wired connection or a phone tethered by USB to download it.

These are tendencies, not guarantees. A specific model number decides it.

### Finding the chip vendor in Windows

1. Right-click the **Start** button and choose **Device Manager**.
2. Expand **Display adapters**, **Network adapters** and **Bluetooth**. *Each entry shows a product name, such as "Intel(R) Wi-Fi 6 AX201".*
3. For a precise identifier, right-click an adapter, choose **Properties ▸ Details**, and select **Hardware Ids** from the **Property** list.
4. Note the first line, which looks like `PCI\VEN_8086&DEV_A0F0…`. The four characters after `VEN_` identify the vendor; those after `DEV_` identify the chip.

[SCREENSHOT SS-05-03: Device Manager with Network adapters expanded and the Properties ▸ Details tab open showing Hardware Ids. Annotate: (1) Network adapters branch, (2) Property drop-down set to Hardware Ids, (3) VEN_ and DEV_ values.]
*Figure 5.3 – The vendor and device codes identify the exact wireless chip.*

*Table 5.2 – Common PCI vendor codes*

| Code | Vendor | Typical Linux experience |
|---|---|---|
| 8086 | Intel | Usually works without extra steps |
| 1002 | AMD (graphics) | Usually works without extra steps |
| 10DE | NVIDIA | Works; proprietary driver recommended |
| 10EC | Realtek | Varies by chip; some need an extra driver |
| 14E4 | Broadcom | Often needs an extra driver |

USB-connected adapters show `USB\VID_xxxx&PID_xxxx` instead; the same idea applies.

> **✔ BEGINNER TIP** — Search the web for the vendor and device code together with the word "Linux", for example "8086 A0F0 Linux". The results are more reliable than a search for the laptop name.

## 5.5 Other hardware worth noting

Record anything you rely on daily, because these items have the most uneven Linux support:

- **Fingerprint readers** – many work through the `fprintd` service, but plenty of models have no driver.
- **Webcams with Windows Hello face recognition** – the camera usually works as an ordinary webcam; the face-login feature does not.
- **Printers and scanners** – covered in Chapter 23, *Connecting Printers, Scanners and Other Devices*.
- **Touchscreens and pens** – generally work; pressure sensitivity varies.
- **Manufacturer utilities** – battery-charge limits, keyboard backlight controls and fan profiles are often Windows-only software.

Be honest with yourself here. If a device you cannot do without has no Linux support, Windows may remain the better choice for that computer.

## 5.6 Firmware, Secure Boot, partition layout and encryption

These four settings decide how you create your USB drive (Chapter 8) and whether you can safely install alongside Windows (Chapter 11, *Keeping Windows and Linux Together*).

### UEFI firmware or legacy BIOS

*Firmware* is the small program built into the motherboard that starts the computer before any operating system loads. Older computers use **legacy BIOS**; computers from roughly 2012 onwards use **UEFI firmware**, which boots from a small FAT32 partition called the **EFI System Partition (ESP)** (R-F02). Windows 11 requires UEFI.

In System Information, find **BIOS Mode**. It reads **UEFI** or **Legacy**.

### Secure Boot

**Secure Boot** is a UEFI feature that only starts boot software carrying a trusted digital signature. Linux Mint boots with Secure Boot switched on, using a Microsoft-signed component called *shim* (R-F03). You do not need to turn it off.

In System Information, find **Secure Boot State**: **On**, **Off** or **Unsupported**.

> **🔒 SECURITY WARNING** — Do not disable Secure Boot "just in case". It protects against malware that loads before the operating system. Disable it only if a specific, documented problem requires it, record that you did so on your checklist, and re-enable it in the firmware settings once the problem is solved. Chapter 8 explains the rare situations where it matters.

### GPT or MBR partition layout

A *partition table* is the map at the start of a disk that records where each partition begins and ends. **GPT** (GUID Partition Table) goes with UEFI; **MBR** (Master Boot Record) is the older scheme used with legacy BIOS. MBR is limited to 2 TiB and four primary partitions (R-F01).

1. Right-click **Start** and choose **Disk Management**.
2. Right-click the disk label on the left (for example, **Disk 0**) and choose **Properties**.
3. Select the **Volumes** tab and read **Partition style**. *It shows GUID Partition Table (GPT) or Master Boot Record (MBR).*

[SCREENSHOT SS-05-04: Disk Management showing Disk 0 partitions, with Disk Properties ▸ Volumes tab open. Annotate: (1) EFI System Partition, (2) Windows C: partition, (3) Recovery partition, (4) Partition style field.]
*Figure 5.4 – Disk Management shows the partition layout and partition style.*

[DIAGRAM DG-05-01: Typical Windows 11 GPT disk layout – EFI System Partition (100–300 MB, FAT32) → Microsoft Reserved (16 MB) → Windows C: (NTFS, most of disk) → Recovery (500 MB–1 GB). Contrast with a legacy MBR layout: System Reserved → C:.]
*Figure 5.5 – What a typical Windows disk looks like inside, in GPT and MBR form.*

### BitLocker and Device Encryption

Many modern Windows computers encrypt the system drive automatically when you sign in with a Microsoft account (R-A10). Encryption is good for security, but it matters for Linux in two ways: you cannot resize an encrypted Windows partition safely without preparation, and changing firmware settings can trigger a demand for the 48-digit recovery key.

**Graphical check:** open **Settings ▸ Privacy & security ▸ Device encryption** (Windows 11) or **Settings ▸ Update & Security ▸ Device encryption** (Windows 10). If the page is missing, your edition may use full BitLocker instead; search the Start menu for **Manage BitLocker**.

**Terminal check:**

1. Right-click **Start** and choose **Terminal (Admin)** or **Windows PowerShell (Admin)**. Accept the User Account Control prompt.
2. Type the following and press **Enter**:

```powershell
manage-bde -status
```

3. Look at **Conversion Status** and **Protection Status** for volume C:.

*Example output (yours will differ):*

```text
Volume C: [Windows]
    Size:                 475.60 GB
    BitLocker Version:    2.0
    Conversion Status:    Used Space Only Encrypted
    Percentage Encrypted: 100.0%
    Protection Status:    Protection On
```

[SCREENSHOT SS-05-05: Windows 11 Settings ▸ Privacy & security ▸ Device encryption page with the toggle On. Annotate: (1) Device encryption toggle, (2) BitLocker drive encryption link.]
*Figure 5.6 – Device Encryption is BitLocker under a simpler name.*

> **ℹ IMPORTANT** — If encryption is on, do not switch it off now. Chapter 6 shows you how to save the recovery key first, and Chapter 11 explains when, if ever, you need to suspend it.

## 5.7 Running the same checks from a Linux live session

A *live session* is Linux running entirely from the USB drive without touching your disk. You will create the USB drive in Chapter 8 and explore the live session properly in Chapter 9, *Trying Linux Without Installing It*. Come back to this section then; the live session is the real test, because it shows what Linux itself detects.

### Graphical tools

- **System Info** (**Menu ▸ Preferences ▸ System Info**) shows the model, processor, memory and graphics in one window. [VERIFY: Mint 27 stable – menu location]
- **System Reports** (**Menu ▸ Administration ▸ System Reports**) includes a system information page you can copy when asking for help.

[SCREENSHOT SS-05-06: Linux Mint 27 live session, System Info window. Annotate: (1) computer model, (2) processor, (3) memory, (4) graphics card, (5) Copy to clipboard button if present.]
*Figure 5.7 – System Info in the live session. [VERIFY: Mint 27 stable – window layout]*

### Terminal commands

Open a terminal with **Ctrl**+**Alt**+**T**. These commands only read information.

A full summary, with serial numbers and network addresses hidden (`-z`), comes from `inxi`, which Mint normally includes:

```bash
inxi -Fxz
```

List disks and partitions, with transport type (`nvme`, `sata`, `usb`) and whether each disk spins (`ROTA` 1 = HDD, 0 = SSD):

```bash
lsblk -o NAME,SIZE,TYPE,ROTA,TRAN,FSTYPE,PTTYPE,MODEL
```

*Example output (yours will differ):*

```text
NAME        SIZE TYPE ROTA TRAN FSTYPE   PTTYPE MODEL
nvme0n1   476.9G disk    0 nvme          gpt    Example NVMe SSD 512GB
├─nvme0n1p1 260M part    0      vfat     gpt
├─nvme0n1p2  16M part    0               gpt
├─nvme0n1p3 476G part    0      BitLocker gpt
└─nvme0n1p4 650M part    0      ntfs     gpt
```

An `FSTYPE` of `BitLocker` on the Windows partition confirms encryption; `PTTYPE` shows `gpt` or `dos` (MBR).

List internal (PCI) devices with vendor and device codes, plus the driver Linux is using (`-k`):

```bash
lspci -nnk
```

Look for the **Network controller**, **Ethernet controller** and **VGA compatible controller** lines. A line reading `Kernel driver in use:` means Linux has a working driver. Its absence under your Wi-Fi card is the clue that an extra driver is needed.

List USB devices, which include many Bluetooth adapters, webcams and fingerprint readers:

```bash
lsusb
```

Check Secure Boot:

```bash
mokutil --sb-state
```

*Example output (yours will differ):*

```text
SecureBoot enabled
```

Check whether the live session started in UEFI or legacy BIOS mode:

```bash
[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS
```

> **⚙ TECHNICAL NOTE** — The last command tests for a folder that Linux only creates when the firmware started it in UEFI mode. If Windows reports UEFI but the live session reports BIOS, you booted the USB drive in legacy (CSM) mode. Restart and choose the UEFI entry for the USB drive from the boot menu (see Chapter 8), because installing in the wrong mode causes dual-boot problems.

**Check that it worked:** you should now have recorded a value for every row of Table 5.3, from Windows, and later confirmed the key rows from the live session.

> **[TESTING PLACEHOLDER HT-05-b]** Capture verified output of `inxi -Fxz`, `lsblk`, `lspci -nnk`, `mokutil --sb-state` and the UEFI test on a reference laptop running the Mint 27 stable live session. *Author: replace the example outputs above with verified captures and record the test machine. Do not publish this box.*

## 5.8 The hardware compatibility checklist (CR-02)

Fill in this table for each computer you plan to move to Linux. It is also available as printable companion resource **CR-02**.

*Table 5.3 – Hardware compatibility checklist (companion resource CR-02)*

| Item | Where to find it (Windows) | Where to find it (Linux live) | Your value | OK? |
|---|---|---|---|---|
| Manufacturer and exact model | msinfo32 ▸ System Model | System Info / `inxi -Fxz` | | |
| Processor (64-bit, not ARM) | Settings ▸ System ▸ About | `inxi -Fxz` | | |
| RAM (2 GB min; 4 GB+ advised) | Task Manager ▸ Performance | System Info | | |
| Storage type and size | Task Manager ▸ Performance | `lsblk` (ROTA, TRAN) | | |
| Graphics chip and vendor | Device Manager ▸ Display adapters | `lspci -nnk` | | |
| Wi-Fi chip and vendor code | Device Manager ▸ Network adapters | `lspci -nnk` / `lsusb` | | |
| Bluetooth adapter | Device Manager ▸ Bluetooth | `lsusb` | | |
| Firmware: UEFI or legacy BIOS | msinfo32 ▸ BIOS Mode | `/sys/firmware/efi` test | | |
| Secure Boot state | msinfo32 ▸ Secure Boot State | `mokutil --sb-state` | | |
| Partition style: GPT or MBR | Disk Management ▸ Properties | `lsblk` (PTTYPE) | | |
| BitLocker / Device Encryption | `manage-bde -status` | `lsblk` (FSTYPE) | | |
| Recovery key saved? (Chapter 6) | account.microsoft.com | — | | |
| Must-have devices (printer, reader) | Device Manager | Test in live session | | |

## 5.9 Common mistakes

- **Recording the model family instead of the exact model.** Two laptops called "Pavilion 15" can have entirely different internals.
- **Searching for the laptop brand rather than the chip.** Linux support follows the Wi-Fi or graphics vendor, not the badge on the lid.
- **Disabling Secure Boot pre-emptively.** Mint does not need it switched off, and turning it off on an encrypted Windows machine can trigger a BitLocker recovery prompt.
- **Missing that the drive is encrypted.** If you skip the BitLocker check and later change firmware settings, you may be locked out of Windows without the recovery key.

## 5.10 Troubleshooting

*Table 5.4 – Quick fixes for hardware checks*

| Problem | Likely cause | What to do |
|---|---|---|
| msinfo32 shows no Secure Boot State | Legacy BIOS mode, or very old firmware | Record "Unsupported"; legacy installs are covered in Chapter 8 |
| Device encryption page missing | Edition uses BitLocker, or device lacks support | Run `manage-bde -status` as administrator |
| `inxi: command not found` | Tool not included in this live image | Use `lspci -nnk`, `lsblk` and `lsusb` instead |
| No Wi-Fi in live session | Chip needs an extra driver | Note the `lspci -nn` codes; see Chapter 29, *Solving Common Linux Problems* |
| Live session reports BIOS on a UEFI PC | USB booted in legacy (CSM) mode | Choose the UEFI entry in the boot menu |

## 5.11 Chapter summary

- Record the exact manufacturer and model first; it is the key to finding other people's experience with the same hardware.
- Linux Mint 27 needs a 64-bit Intel or AMD processor, 2 GB of RAM and 20 GB of disk space; more RAM and an SSD make the biggest practical difference.
- Wi-Fi, Bluetooth and graphics support depends on the chip vendor. Intel and AMD usually work at once; some Broadcom and Realtek wireless chips need an extra driver.
- Note whether you have UEFI or legacy BIOS, whether Secure Boot is on, and whether the disk is GPT or MBR. You will need these in Chapter 8.
- Check for BitLocker or Device Encryption now, and save the recovery key before going further (Chapter 6).
- Confirm everything from a live session, which shows what Linux itself detects.

## 5.12 Practical exercises

1. Complete every row of Table 5.3 (CR-02) using only the Windows tools in this chapter.
2. Find the `VEN_` and `DEV_` codes for your Wi-Fi adapter and search the web for them together with "Linux". Write one sentence summarising what you find.
3. Run `manage-bde -status` in an administrator terminal and record the Protection Status of drive C:.
4. After completing Chapter 8, boot the live session and repeat the checks with `inxi -Fxz`, `lsblk`, `lspci -nnk`, `mokutil --sb-state` and the UEFI test. Note any differences from your Windows results.

## 5.13 Key terminology

- **Chipset vendor** – the company that makes a component's main chip (for example Intel or Realtek), which determines driver support.
- **UEFI firmware** – modern motherboard start-up software that boots from an EFI System Partition.
- **Legacy BIOS** – older start-up firmware that boots from code at the start of an MBR disk; sometimes offered by UEFI firmware as "CSM" (Compatibility Support Module).
- **EFI System Partition (ESP)** – a small FAT32 partition holding the boot files for each installed operating system.
- **Secure Boot** – a UEFI feature that only starts boot software with a trusted signature.
- **GPT / MBR** – the modern and older partition-table formats.
- **BitLocker / Device Encryption** – Microsoft's full-disk encryption for Windows drives.
- **Live session** – Linux running from a USB drive without installing or changing the internal disk.


# Chapter 6 – Backing Up Everything Before You Begin

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Apply the 3-2-1 backup principle to your own files.
> - Copy your documents, photos, videos and downloads to an external drive, including files OneDrive keeps only online.
> - Export browser bookmarks, passwords and email safely.
> - Record software licences and save your BitLocker recovery key.
> - Create a Windows recovery drive and understand your full disk-image options.
> - Prove that your backup works with a test-restore drill.

## 6.1 Why this chapter comes first

Installing an operating system rewrites part of your disk. Done carefully it is safe, but a single wrong click on the installer's disk screen can erase Windows and everything in it. Drives also fail on their own schedule, and they are under unusual strain during resizing.

A backup turns a disaster into an inconvenience. If you do only one chapter of this book thoroughly, make it this one.

> **⚠ DATA LOSS WARNING** — Do not start Chapter 10 or Chapter 11 until you have completed and **tested** the backup in this chapter. An untested backup is a hope, not a backup.

## 6.2 The 3-2-1 principle

Professionals use a simple rule (R-F07):

- **3** copies of anything important: the original plus two backups.
- **2** different types of storage, for example your internal disk and an external USB drive, or a USB drive and a cloud service.
- **1** copy kept off-site: at a relative's house, at work, or in a cloud service, so that fire, flood or theft cannot take everything at once.

[DIAGRAM DG-06-01: The 3-2-1 backup principle – laptop (copy 1, internal SSD) → external USB drive at home (copy 2, different medium) → cloud storage or drive kept at another address (copy 3, off-site). Label the "3", "2" and "1" clearly.]
*Figure 6.1 – Three copies, two kinds of storage, one away from home.*

For the move to Linux, the minimum practical setup is one external USB drive holding a full copy of your files, plus a second copy of irreplaceable items (photos, financial records) in cloud storage or on a second drive.

> **✔ BEGINNER TIP** — Format the external drive as **exFAT** or leave it as **NTFS**. Linux reads and writes both (R-F04). Avoid FAT32 for backups: it cannot store any single file larger than 4 GiB (R-F05), which rules out many videos.

## 6.3 The OneDrive trap: files that are not really there

Before copying anything, check whether OneDrive is managing your folders. Windows 11, and many Windows 10 setups, offer to "back up" your Desktop, Documents and Pictures to OneDrive. This feature, which Microsoft calls *Known Folder Move*, quietly moves those folders inside `C:\Users\YourName\OneDrive\`.

With *Files On-Demand* switched on, many of those files are only placeholders. They look normal in File Explorer but the content lives in the cloud. Copy them to a USB drive while offline and you may copy nothing useful, or the copy may stall while OneDrive downloads gigabytes.

Look at the **Status** column in File Explorer:

- A **cloud** icon means online-only. The file is not on your computer.
- A **green tick in a white circle** means available locally for now.
- A **solid green circle with a white tick** means always kept on this device.

[SCREENSHOT SS-06-01: File Explorer showing the OneDrive Documents folder with the Status column visible. Annotate: (1) cloud icon (online-only), (2) outline tick (locally available), (3) solid tick (always keep on this device).]
*Figure 6.2 – OneDrive status icons tell you which files are physically on your disk.*

To make everything local before backing up:

1. In File Explorer, right-click the **OneDrive** folder (or an individual folder such as **Documents**).
2. Choose **Always keep on this device**. *Files begin downloading; the icons change to solid green ticks.*
3. Wait until every icon shows a solid tick. For large libraries this can take hours.

**Check that it worked:** right-click the folder, choose **Properties**, and compare **Size** with **Size on disk**. If size on disk is far smaller, files are still online-only.

> **ℹ IMPORTANT** — Make sure your disk has enough free space for the full download first. If it does not, back up OneDrive folder by folder, freeing space after each.

## 6.4 Your personal files

Your personal files normally live under `C:\Users\YourName\` (or inside the OneDrive folder, as above). Copy at least these folders:

- **Desktop**
- **Documents** (including Office documents)
- **Pictures** and **Videos**
- **Music**
- **Downloads** – often full of installers you can delete, but also tickets, statements and forms
- Any folder you created yourself elsewhere on C: or on a second drive

### Copying with File Explorer

1. Connect your external drive. *It appears under **This PC** with a drive letter, for example E:.*
2. Create a folder on it named with today's date, for example `Backup-2026-12-12`.
3. Open `C:\Users\YourName\`, select the folders listed above, and drag them into the new folder while holding **Ctrl** (to copy rather than move).
4. If Windows reports files it cannot copy, write down their names and investigate before you continue.

[SCREENSHOT SS-06-02: File Explorer copy-progress dialog showing user folders being copied to an external drive named "BACKUP (E:)". Annotate: (1) source, (2) destination, (3) items remaining.]
*Figure 6.3 – Copying your user folders to an external drive.*

> **⛭ ADVANCED PROCEDURE** — For large folders, the built-in `robocopy` tool copies more reliably and writes a log. *Prerequisite:* comfort with a command line. *Risk:* low, as long as you do not add the `/MIR` or `/PURGE` options, which delete files at the destination. Open Terminal and run, replacing the paths:

```powershell
robocopy "C:\Users\YourName\Documents" "E:\Backup-2026-12-12\Documents" /E /R:1 /W:1 /LOG:"E:\Backup-2026-12-12\documents-log.txt"
```

Read the summary at the end of the log: the **Failed** column should be zero.

## 6.5 Browser bookmarks and passwords

### Bookmarks

The easiest route is to sign in to the browser's sync service, because Edge, Chrome and Firefox all run on Linux (R-D05). Keep an exported file as well, because sync is not a backup: delete a bookmark and sync deletes it everywhere.

*Table 6.1 – Exporting bookmarks*

| Browser | Route | Result |
|---|---|---|
| Microsoft Edge | **Favourites** (**Ctrl**+**Shift**+**O**) ▸ **More options** (…) ▸ **Export favourites** | HTML file |
| Google Chrome | **Bookmark manager** (**Ctrl**+**Shift**+**O**) ▸ ⋮ ▸ **Export bookmarks** | HTML file |
| Firefox | **Library** (**Ctrl**+**Shift**+**O**) ▸ **Import and Backup** ▸ **Export Bookmarks to HTML** | HTML file |

Save the HTML file into your backup folder. Any browser on Linux can import it. [VERIFY: current menu labels in Edge, Chrome and Firefox at time of print]

### Passwords

If you already use a dedicated password manager (such as Bitwarden, 1Password, KeePassXC or Proton Pass), your passwords travel with you: install its Linux app or browser extension and sign in. Export an encrypted backup from it if it offers one.

If your passwords are saved only in the browser, you have two options. The safer one is to sync them through the browser account. The other is to export them as a CSV file from the browser's password settings and import them elsewhere.

> **🔒 SECURITY WARNING** — A CSV password export is plain text. Anyone who opens the file can read every password in it. Export it only directly to the external drive, never to a shared or cloud folder; import it into the new browser or password manager as soon as possible; then delete the CSV and empty the Recycle Bin. This lowers your protection only for the minutes the file exists. If you must keep it, store it inside an encrypted container or password-manager vault, not as a loose file.

## 6.6 Email

How much work email needs depends on how you receive it.

- **Webmail** (Outlook.com, Gmail, Yahoo, an ISP's webmail): messages are stored on the provider's servers. Nothing to back up for the move; just make sure you know your password and that two-factor authentication works on your phone.
- **Classic Outlook desktop app with a POP account**: messages may exist only on your computer, inside an Outlook data file. Export them.
- **Thunderbird**: back up the whole profile.

### Exporting from classic Outlook

1. In Outlook, choose **File ▸ Open & Export ▸ Import/Export**.
2. Select **Export to a file**, then **Outlook Data File (.pst)**.
3. Select your mailbox at the top, tick **Include subfolders**, and save the `.pst` file to your backup drive.

The newer "new Outlook for Windows" app handles PST files differently. [VERIFY: PST export support in new Outlook for Windows at time of print] On Linux, Thunderbird can import mail from a PST file only with extra tools, which Chapter 17, *Browsing, Email and Online Services*, discusses honestly.

[SCREENSHOT SS-06-03: Classic Outlook Import and Export Wizard with "Outlook Data File (.pst)" selected. Annotate: (1) export type, (2) Next button.]
*Figure 6.4 – Exporting a classic Outlook mailbox to a PST file.*

### Backing up Thunderbird

1. In Thunderbird, open **Help ▸ Troubleshooting Information**.
2. Next to **Profile Folder**, click **Open Folder**. *File Explorer opens inside your profile.*
3. Close Thunderbird.
4. Go up one level and copy the whole profile folder to your backup drive.

Thunderbird also has a built-in export tool. [VERIFY: Thunderbird Tools ▸ Export menu location and size limit]

## 6.7 Application settings and licences

### Settings worth saving

Make notes or screenshots of anything you would hate to set up again: email account server settings, Wi-Fi passwords, printer models, VPN details, and custom templates in Word or Excel. Many applications also have an **Export settings** option; use it where available.

### Software licences

Windows itself is usually activated by a *digital licence* linked to the hardware and your Microsoft account. Check **Settings ▸ System ▸ Activation** and note what it says. Many laptops also hold the Windows product key in the firmware, which you can display in an administrator PowerShell window:

```powershell
(Get-CimInstance -ClassName SoftwareLicensingService).OA3xOriginalProductKey
```

A blank result means no key is stored in the firmware; that is normal for many upgraded or self-built PCs.

Microsoft 365 and recent Office versions are tied to your Microsoft account, not to a key on the computer. Check what you own at **account.microsoft.com/services**.

For other paid software (photo editors, accounting packages, games), find the purchase email or account page and record the licence key and how many activations remain. Deactivate the licence in the program before you remove Windows if the vendor limits installations.

> **✔ BEGINNER TIP** — Put all of this in one document called `Licences-and-accounts` on your backup drive. You will need it if you ever return to Windows (Chapter 30, *Returning to Windows If Linux Is Not Right for You*).

## 6.8 Your BitLocker recovery key

If Chapter 5 showed BitLocker or Device Encryption is on, save the recovery key now. Without it, a firmware change or a boot-order change can leave Windows asking for a 48-digit number you cannot supply, and your data becomes unreadable.

**From your Microsoft account:** sign in at **account.microsoft.com/devices/recoverykey** (R-A10) on any device. Find the entry whose **Key ID** matches your computer and its drive. Write the key down on paper and keep it with your backup drive.

**From the computer itself:** open Terminal (Admin) and run:

```powershell
manage-bde -protectors -get C:
```

Under **Numerical Password**, note the **ID** and the 48-digit **Password**. The ID lets you match the key to the drive if you ever see the recovery screen.

*Example output (yours will differ):*

```text
Volume C: [Windows]
All Key Protectors

    Numerical Password:
      ID: {EXAMPLE0-0000-0000-0000-000000000000}
      Password:
        000000-000000-000000-000000-000000-000000-000000-000000
```

[SCREENSHOT SS-06-04: account.microsoft.com recovery-key page with one device listed (key digits blurred). Annotate: (1) device name, (2) Key ID, (3) Recovery key column.]
*Figure 6.5 – Your BitLocker recovery keys are listed in your Microsoft account.*

> **🔒 SECURITY WARNING** — The recovery key unlocks your whole drive. Keep the paper copy somewhere safe, do not photograph it into a shared album, and do not email it to yourself unencrypted.

## 6.9 Windows recovery media and full disk images

Your file backup protects your data. A recovery drive and a disk image protect **Windows itself**, so you can put the computer back exactly as it was.

### Creating a recovery drive

The Recovery Drive tool lets you reinstall or repair Windows from USB.

> **⚠ DATA LOSS WARNING** — Creating a recovery drive erases everything on the USB drive you choose. Use an empty drive, not your backup drive.

1. Insert a spare USB drive of at least 16 GB. [VERIFY: current Microsoft recommended capacity]
2. Search the Start menu for **Create a recovery drive** and open it. Accept the User Account Control prompt.
3. Leave **Back up system files to the recovery drive** ticked, then click **Next**.
4. Select the USB drive, click **Next**, then **Create**. *This can take an hour or more.*
5. Label the drive "Windows recovery – [computer model]".

[SCREENSHOT SS-06-05: Recovery Drive wizard with "Back up system files to the recovery drive" ticked. Annotate: (1) checkbox, (2) Next button.]
*Figure 6.6 – The Recovery Drive tool.*

### Full disk images

A *disk image* is a complete copy of the whole drive (every partition, Windows, programs and files) that can be restored in one operation.

- **Windows System Image Backup.** Found under **Control Panel ▸ Backup and Restore (Windows 7) ▸ Create a system image**. Microsoft has deprecated it but it remains present in Windows 10 and 11. [VERIFY: still present in current Windows 11 builds] It can be unreliable to restore; treat it as a bonus, not your only copy.
- **Macrium Reflect.** Long popular with technicians, but its free edition has been discontinued. [VERIFY: Macrium Reflect Free end-of-life status and any successor]
- **Clonezilla.** A free, open-source imaging tool that runs from its own bootable USB drive.

> **⛭ ADVANCED PROCEDURE** — Clonezilla uses a text-based menu and asks you to pick source and destination disks by device name (such as `nvme0n1` or `sdb`). *Prerequisite:* you have completed Chapter 8 and can identify your disks confidently with the checklist from Chapter 5. *Risk:* choosing the wrong disk as the destination overwrites it. Follow the official Clonezilla documentation, image to a separate external drive, and never restore unless you intend to replace everything on the target disk.

> **[TESTING PLACEHOLDER HT-06-a]** Create and restore a full disk image of a Windows 11 test laptop with Clonezilla, then with Windows System Image Backup. *Author: record success or failure, time taken and any errors. Do not publish this box.*

## 6.10 Verify your backup: the test-restore drill

A backup you have never restored from is untested. Do this drill now, before you change anything.

1. **Compare counts and sizes.** Right-click your original `Documents` folder ▸ **Properties** and note **Size** and **Contains: x Files, y Folders**. Do the same on the backup copy. They should match closely.
2. **Open random files.** Pick ten files at random from different folders on the backup drive: photos, a spreadsheet, a PDF, a video. Open each one *from the backup drive*.
3. **Restore a folder.** Copy one backed-up folder to a new location, such as `C:\RestoreTest`, and open files from there.
4. **Check the exports.** Open the bookmarks HTML file in a browser; confirm the PST or Thunderbird folder has a sensible size.
5. **Test on another computer if you can.** Plug the backup drive into a different PC to prove it is readable.
6. Delete `C:\RestoreTest` when you are satisfied.

**Check that it worked:** every file opened correctly, counts matched, and you know where each type of data lives on the backup drive.

> **ℹ IMPORTANT** — After the drill, unplug the backup drive and keep it disconnected while you install Linux. A drive that is not plugged in cannot be erased by mistake.

## 6.11 Common mistakes

- **Copying OneDrive placeholders.** The backup looks complete but holds files that exist only in the cloud.
- **Backing up to the USB drive you later use for Linux.** Writing the installer erases it (Chapter 8). Use separate drives.
- **Forgetting the BitLocker recovery key.** It is the most common way people lock themselves out of Windows during a dual-boot install.
- **Leaving a password CSV lying around.** Delete it as soon as the import is complete.
- **Trusting sync as a backup.** Sync copies deletions and mistakes as faithfully as it copies files.
- **Never testing the restore.** Problems are found during the drill or during a crisis; the drill is cheaper.

## 6.12 Troubleshooting

*Table 6.2 – Backup problems*

| Problem | Likely cause | What to do |
|---|---|---|
| "File too large for the destination file system" | Drive formatted FAT32 | Reformat the backup drive as exFAT (erases it) |
| Copy is very slow or stalls | OneDrive downloading on demand, or USB 2 port | Finish "Always keep on this device" first; use a USB 3 port |
| Recovery key not in Microsoft account | Device encrypted under another account, or by an employer | Run `manage-bde -protectors -get C:`; ask your IT department for work devices |
| Recovery Drive tool fails | USB drive too small or faulty | Try a larger, different drive |
| Files will not open from backup | Incomplete or corrupt copy | Recopy the folder and repeat the drill |

## 6.13 Chapter summary

- Follow 3-2-1: three copies, two kinds of storage, one off-site.
- Make OneDrive files local with **Always keep on this device** before you copy them.
- Back up user folders, bookmarks, email, settings and licence details, and handle password exports with care.
- Save your BitLocker recovery key on paper and confirm it in your Microsoft account.
- Create a Windows recovery drive; consider a full disk image, recognising that the free tools have limitations.
- Test the backup by restoring from it, then keep the drive unplugged while you install Linux.

## 6.14 Practical exercises

1. Check the OneDrive status icons in your Documents folder and make all files local.
2. Copy your user folders to an external drive and record the file counts of original and copy.
3. Export your bookmarks from your main browser and open the HTML file to confirm it works.
4. Find your BitLocker recovery key by both methods and confirm the Key IDs match.
5. Carry out the full test-restore drill in Section 6.10.

## 6.15 Key terminology

- **3-2-1 principle** – three copies, on two types of storage, with one off-site.
- **Known Folder Move** – the OneDrive feature that relocates Desktop, Documents and Pictures into OneDrive.
- **Files On-Demand** – OneDrive's placeholder system that keeps file content online until it is opened.
- **PST file** – the Outlook data file that stores mail, contacts and calendar items.
- **Digital licence** – Windows activation linked to hardware and a Microsoft account rather than a typed key.
- **Recovery key** – the 48-digit number that unlocks a BitLocker-encrypted drive.
- **Recovery drive** – a USB drive that can repair or reinstall Windows.
- **Disk image** – a complete copy of a drive that can be restored in one step.


# Chapter 7 – Downloading Linux Safely

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what an ISO image is and why you download one.
> - Choose the correct Linux Mint edition and architecture for your computer.
> - Download Linux Mint from the official website, a mirror or a torrent.
> - Verify the download with a SHA-256 checksum on Windows and on Linux.
> - Optionally verify the checksum file's GPG signature.
> - Recognise fake download sites, misleading advertisements and paid resellers.

## 7.1 What you are downloading

Linux Mint is distributed as an **ISO image**: a single file, usually two to three gigabytes, that contains an exact copy of a complete installation disc. The name comes from the ISO 9660 standard for CD file systems. You do not open an ISO image like a document. In Chapter 8 you will write it to a USB drive, which then starts the computer into Linux.

Because that one file will become the operating system controlling all your data, where it comes from matters a great deal.

## 7.2 Official sources only

Download Linux Mint only from **linuxmint.com**. Other distributions have their own official sites: ubuntu.com, debian.org, fedoraproject.org, zorin.com, mxlinux.org and lubuntu.me. Appendix B lists them all.

From the Linux Mint home page, follow the **Download** link. The download page offers each edition with links to:

- **Torrent** – a peer-to-peer download through a BitTorrent client.
- **Mirrors** – the same file hosted by universities, internet providers and companies around the world. Pick one in or near your country.

[SCREENSHOT SS-07-01: linuxmint.com download page for Linux Mint 27 "Adrien" Cinnamon. Annotate: (1) edition name and version, (2) torrent link, (3) mirror list with a UK mirror, (4) link to SHA-256 sums and GPG signature. VERIFY: Mint 27 stable page layout]
*Figure 7.1 – The official download page lists torrents, mirrors and the files you need to verify the download.*

Mirrors are run by third parties, which is exactly why you verify the file afterwards: the checksum lets you confirm that the mirror's copy is identical to the one the Mint team published.

> **✔ BEGINNER TIP** — Torrents are legal for free software and often the fastest option, but some workplaces and university networks block them. A direct mirror download is simpler for a first attempt.

[DIAGRAM DG-07-01: Trust chain for a safe download – Linux Mint team builds ISO → publishes SHA-256 sums file → signs sums file with GPG key → mirrors and torrent distribute ISO → you download ISO and sums file → compare checksum → (optionally) check signature.]
*Figure 7.2 – How checksums and signatures let you trust a file from a mirror you have never heard of.*

## 7.3 Choosing the right edition and architecture

Linux Mint comes in three desktop editions: Cinnamon, MATE and Xfce. This book uses **Cinnamon**, which Chapter 4 recommends for most computers that meet Mint's requirements. MATE and Xfce are lighter choices for older hardware.

**Architecture** describes the processor family the software is built for. Linux Mint is available only for 64-bit Intel and AMD processors, labelled **64-bit**, **amd64** or **x86-64** (the three names mean the same thing; "amd64" applies to Intel processors too). There is no 32-bit version (R-C07) and no ARM version, so Mint will not install on Windows-on-ARM laptops or Apple-silicon Macs.

> **ℹ IMPORTANT** — At the time of writing (December 2026), Linux Mint 27 "Adrien" is at beta stage, with the stable release expected around Christmas 2026 (R-B03). Do not install a beta on a computer you depend on. If the stable release is not yet available when you read this, use Linux Mint 22.3 "Zena", supported until April 2029 (R-B01), and upgrade later.

## 7.4 Downloading the ISO image and the checksum files

You need three files, all from the official download page:

1. The ISO image, for example `linuxmint-27-cinnamon-64bit.iso`. [VERIFY: exact Mint 27 ISO filename]
2. `sha256sum.txt` – a text file listing the SHA-256 checksum of every ISO image in the release (R-B08).
3. `sha256sum.txt.gpg` – a digital signature for that text file (needed only for Section 7.7).

Save all three into the same folder, such as `Downloads`. If your browser adds `.txt` to the signature file, or renames anything, correct the names before you continue.

## 7.5 Checking the SHA-256 checksum on Windows

A **SHA-256 checksum** is a 64-character fingerprint calculated from every byte of a file. Change a single byte, through corruption or tampering, and the fingerprint changes completely.

1. Open your **Downloads** folder in File Explorer.
2. Right-click an empty area of the folder and choose **Open in Terminal**. *A PowerShell window opens in that folder.*
3. Type the following, replacing the file name with yours, and press **Enter**:

```powershell
Get-FileHash .\linuxmint-27-cinnamon-64bit.iso -Algorithm SHA256
```

*Calculating takes a minute or so.*

*Example output (yours will differ):*

```text
Algorithm       Hash                                                                   Path
---------       ----                                                                   ----
SHA256          0F3A...(64 characters)...9B2C                                          C:\Users\...\linuxmint-27-cinnamon-64bit.iso
```

4. Open `sha256sum.txt` in Notepad and find the line for your ISO image.
5. Compare the two values. Capital and small letters do not matter; every character must otherwise match.

[SCREENSHOT SS-07-02: Windows Terminal showing Get-FileHash output beside Notepad displaying sha256sum.txt. Annotate: (1) hash from Get-FileHash, (2) matching line in sha256sum.txt, (3) ISO filename.]
*Figure 7.3 – Comparing the calculated checksum with the published one.*

Comparing 64 characters by eye is error-prone. Let PowerShell compare them for you by pasting the published value between the quotes:

```powershell
(Get-FileHash .\linuxmint-27-cinnamon-64bit.iso -Algorithm SHA256).Hash -eq "PASTE-THE-PUBLISHED-CHECKSUM-HERE"
```

The answer is **True** for a match or **False** for a mismatch.

**Check that it worked:** you saw **True**, or every character matched.

> **⚠ DATA LOSS WARNING** — If the checksums do not match, do not use the file. Delete it and download it again, ideally from a different mirror. A corrupt ISO image can fail in the middle of installation, after the installer has already changed your disk.

## 7.6 Checking the checksum on Linux

If you already have a Linux computer, open a terminal in the folder holding the three files. To display the checksum of the ISO image:

```bash
sha256sum -b linuxmint-27-cinnamon-64bit.iso
```

Better still, let the computer compare it against the published list. The `--ignore-missing` option skips the other editions listed in the file that you did not download:

```bash
sha256sum --check --ignore-missing sha256sum.txt
```

*Example output (yours will differ):*

```text
linuxmint-27-cinnamon-64bit.iso: OK
```

Anything other than `OK`, such as `FAILED`, means the file is damaged or altered.

Linux Mint also offers a graphical check: right-clicking an ISO image in the file manager can open a verification tool. [VERIFY: Mint 27 stable – ISO verification tool name and right-click menu entry]

## 7.7 Verifying the GPG signature

A checksum proves your ISO image matches `sha256sum.txt`. But if an attacker controlled the website, they could replace both the ISO image and the checksum file. The GPG signature closes that gap: only the holder of the Linux Mint team's private signing key can produce a valid signature for `sha256sum.txt`.

> **⛭ ADVANCED PROCEDURE** — This section uses GnuPG (`gpg`), which is preinstalled on Linux Mint and Ubuntu. On Windows you would need to install Gpg4win. *Prerequisite:* the three files from Section 7.4 in one folder and a terminal open there. *Risk:* none to your computer; a mistake only produces a confusing message. Beginners who confirmed the checksum in Section 7.5 or 7.6 can skip to Section 7.8.

1. Import the Linux Mint signing key, checking the fingerprint against the official Linux Mint Installation Guide before trusting it:

```bash
gpg --keyserver hkp://keys.openpgp.org:80 --recv-key 27DEB15644C6B3CF3BD7D291300F846BA25BAE09
```

[VERIFY: Linux Mint ISO signing key fingerprint and recommended keyserver, against the official installation guide]

2. Verify the signature:

```bash
gpg --verify sha256sum.txt.gpg sha256sum.txt
```

*Example output (yours will differ):*

```text
gpg: Signature made ...
gpg:                using RSA key 27DEB15644C6B3CF3BD7D291300F846BA25BAE09
gpg: Good signature from "Linux Mint ISO Signing Key <root@linuxmint.com>" [unknown]
gpg: WARNING: This key is not certified with a trusted signature!
gpg:          There is no indication that the signature belongs to the owner.
```

The line that matters is **Good signature**, together with a fingerprint that matches the official one. The **WARNING** is normal: it means you have not personally certified the key, not that anything is wrong. **BAD signature** means the checksum file has been altered; do not use the download.

**Check that it worked:** you saw "Good signature" and then confirmed the ISO checksum in Section 7.5 or 7.6.

### Why this matters: the 2016 Linux Mint website compromise

In February 2016, attackers broke into the Linux Mint website and changed a download link so that it pointed to a modified ISO image hosted on a server they controlled. The altered image contained a backdoor. The Mint team detected the change, took the site offline, and warned users to check the checksums of anything downloaded that day. [VERIFY: date (20 February 2016), affected edition (Linux Mint 17.3 Cinnamon) and details against the Linux Mint blog announcement]

People who verified their download against the genuine checksum would have spotted the mismatch. This is not a theoretical risk, and the same lesson applies to every operating system and every download. Linux is not immune to supply-chain attacks (R-F08).

## 7.8 Spotting fraudulent download sites

Fake download sites and misleading adverts are a bigger risk to most beginners than a hacked official site.

- **Check the address bar, not the page.** The domain must be exactly `linuxmint.com` (or `www.linuxmint.com`). Look-alike names with extra words or different endings are not official.
- **Ignore search adverts.** The first results for "download Linux Mint" may be paid adverts. Scroll past anything labelled "Sponsored" or type the address yourself.
- **Beware of fake buttons.** Download pages on unofficial sites often show large green **Download** or **Start Now** buttons that install unrelated software. The official page shows mirror names and file sizes, not flashing buttons.
- **Never run an `.exe` "Linux installer"** from an unofficial site. Linux Mint is distributed as an ISO image, not a Windows program.
- **Do not pay for Linux Mint.** It is free. Listings on online marketplaces selling "Linux Mint USB" or "Linux OS lifetime licence" are charging for something you can download legitimately at no cost, and you cannot know what has been put on the drive. Donations to the Mint project are welcome, but they are made on linuxmint.com and are optional.

[SCREENSHOT SS-07-03: Mock-up (not a real site) of a search results page showing a "Sponsored" result above the genuine linuxmint.com result. Annotate: (1) Sponsored label, (2) genuine domain. Create as a generic illustration; do not show any real third-party site or brand.]
*Figure 7.4 – Sponsored results can appear above the official site. Always check the domain.*

> **🔒 SECURITY WARNING** — If you have already run a program from an unofficial "Linux download" site, scan Windows with Microsoft Defender (**Windows Security ▸ Virus & threat protection ▸ Scan options ▸ Full scan**) and change any passwords you typed on that computer since.

## 7.9 Common mistakes

- **Skipping verification because the download "finished".** A completed download can still be corrupt or altered.
- **Comparing only the first and last few characters.** Use the PowerShell comparison or `sha256sum --check`.
- **Downloading the wrong architecture.** Mint is 64-bit Intel/AMD only.
- **Installing a beta on a main computer.** Use the stable release.
- **Treating the GPG WARNING as failure.** "Good signature" is the result that counts.

## 7.10 Troubleshooting

*Table 7.1 – Download and verification problems*

| Problem | Likely cause | What to do |
|---|---|---|
| Checksum does not match | Corrupt or incomplete download | Delete and download again from another mirror |
| `Get-FileHash` "cannot find path" | Wrong folder or file name | Use **Open in Terminal** in Downloads; type the first letters and press **Tab** |
| `sha256sum: no file was verified` | ISO and `sha256sum.txt` in different folders, or ISO renamed | Put both in one folder; restore the original name |
| `gpg: no public key` | Signing key not imported | Repeat step 1 of Section 7.7 |
| Download very slow | Distant mirror | Choose a nearer mirror or use the torrent |

## 7.11 Chapter summary

- An ISO image is a complete copy of the installation disc in one file.
- Download only from linuxmint.com and its listed mirrors or torrent.
- Choose Cinnamon, 64-bit; Mint has no 32-bit or ARM version.
- Always compare the SHA-256 checksum: `Get-FileHash` on Windows, `sha256sum --check` on Linux.
- A GPG signature check proves the checksum file itself is genuine; the 2016 website compromise shows why this matters.
- Avoid sponsored links, fake buttons, `.exe` "installers" and paid listings.

## 7.12 Practical exercises

1. Visit linuxmint.com by typing the address and identify the current stable release and its support period.
2. Download the Cinnamon ISO image and `sha256sum.txt`, and verify the checksum using the PowerShell `-eq` comparison.
3. (Advanced) On a Linux computer or live session, import the signing key and verify `sha256sum.txt.gpg`.
4. Search the web for "download Linux Mint" and identify which results are sponsored and which point to the official domain.

## 7.13 Key terminology

- **ISO image** – a single file containing an exact copy of an installation disc.
- **Mirror** – a third-party server hosting identical copies of official downloads.
- **Torrent** – a file shared peer-to-peer using the BitTorrent protocol.
- **Architecture** – the processor family software is built for (amd64/x86-64, ARM).
- **SHA-256 checksum** – a 64-character fingerprint used to confirm a file is unchanged.
- **GPG signature** – a cryptographic proof that a file was produced by the holder of a specific private key.
- **Supply-chain attack** – tampering with software before it reaches the user.


# Chapter 8 – Creating a Bootable Linux USB Drive

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Choose a suitable USB drive and understand why writing an ISO image erases it.
> - Explain the difference between UEFI and legacy BIOS booting, and GPT and MBR partition schemes.
> - Create a bootable Linux Mint USB drive with Rufus or balenaEtcher on Windows, or USB Image Writer on Linux.
> - Describe what Ventoy offers and the extra Secure Boot step it needs.
> - Start a computer from the USB drive using the boot menu or Windows Advanced startup.
> - Diagnose the most common reasons a USB drive will not boot.

## 8.1 What a bootable USB drive is

A *bootable USB drive* (or USB installer) is a USB flash drive prepared so that the computer's firmware can start an operating system from it. Writing your verified ISO image from Chapter 7 to the drive is not the same as copying a file onto it: the tool rebuilds the drive's partitions and boot code so the firmware recognises it.

The result lets you run Linux Mint as a live session (Chapter 9, *Trying Linux Without Installing It*) and install it (Chapter 10, *Installing Linux Mint*).

## 8.2 Choosing a USB drive

- **Capacity:** 8 GB or larger. [VERIFY: Mint 27 stable ISO size and minimum recommended USB capacity] Larger drives work; the spare space is not usable for files with most tools.
- **Speed:** USB 3 drives (often with a blue connector, or marked "SS") in a USB 3 port make the live session and installation noticeably quicker than USB 2. USB 2 drives still work, more slowly.
- **Quality:** cheap, unbranded or very old drives are a common cause of failed writes and strange installer errors. Use a reputable brand.

> **[TESTING PLACEHOLDER HT-08-a]** Live-session start-up time and installation time from a USB 2 drive versus a USB 3 drive, same laptop, Mint 27 Cinnamon. *Author: run and record, or delete this box. Do not publish this box.*

> **⚠ DATA LOSS WARNING** — Every method in this chapter **erases the entire USB drive**. All files on it will be lost and cannot be recovered. Copy anything you need off the drive first. Never use your backup drive from Chapter 6. Before writing, unplug every other external drive so you cannot pick the wrong one by mistake.

## 8.3 UEFI or legacy BIOS, GPT or MBR

You recorded your firmware type and partition style on the checklist in Chapter 5. Here is why they matter.

**UEFI firmware** looks for a FAT32 partition containing boot files in a standard location. **Legacy BIOS** reads boot code from the very first sector of the disk, the Master Boot Record (R-F02). Most modern UEFI computers can also imitate a legacy BIOS through a *Compatibility Support Module* (CSM), but many newer machines have removed it.

The **partition scheme** you choose when creating the USB drive should match how your computer will start it:

- **GPT** for computers that boot in UEFI mode (nearly everything that shipped with Windows 10 or 11).
- **MBR** for older computers that boot in legacy BIOS mode.

[DIAGRAM DG-08-01: Side-by-side boot sequences. UEFI: power on → UEFI firmware → reads GPT → finds EFI System Partition (FAT32) → runs boot loader file (shim/GRUB) → Linux. Legacy BIOS: power on → BIOS → reads boot code in MBR (first sector) → boot loader → Linux.]
*Figure 8.1 – How UEFI firmware and legacy BIOS find something to start.*

[DIAGRAM DG-08-02: Partition table comparison. GPT: protective MBR → GPT header → up to 128 partition entries → partitions → backup GPT at end of disk. MBR: single sector with boot code + four primary partition slots, 2 TiB limit.]
*Figure 8.2 – GPT keeps a backup copy of the partition table and supports large disks; MBR is a single sector with four slots (R-F01).*

> **ℹ IMPORTANT** — Install Linux in the same mode Windows uses. If Windows boots in UEFI mode, start the USB drive in UEFI mode too. Mixing modes is the most common cause of dual-boot problems in Chapter 11.

## 8.4 Method 1: Rufus (Windows)

Rufus is a free, open-source Windows tool from **rufus.ie** that offers ISO and DD write modes and a choice of partition scheme (R-D01). It is the most flexible option.

*Prerequisites:* your verified ISO image; the USB drive plugged in; all other external drives unplugged.

1. Download Rufus from **rufus.ie** (the portable version needs no installation) and run it. Accept the User Account Control prompt.
2. Under **Device**, select your USB drive. *Check the name and capacity carefully.*
3. Under **Boot selection**, click **SELECT** and choose your ISO image.
4. Under **Partition scheme**, choose **GPT** for a UEFI computer or **MBR** for a legacy BIOS computer.
5. Leave **Target system** as Rufus sets it: **UEFI (non CSM)** with GPT, or **BIOS (or UEFI-CSM)** with MBR.
6. Leave **Volume label**, **File system** and **Cluster size** at their defaults.

[SCREENSHOT SS-08-01: Rufus main window with a Linux Mint ISO selected. Annotate: (1) Device, (2) Boot selection and SELECT button, (3) Partition scheme set to GPT, (4) Target system, (5) START button.]
*Figure 8.3 – Rufus set up for a UEFI computer.*

7. Click **START**.
8. If Rufus says newer boot files are needed and offers to download them, click **Yes**.
9. When Rufus reports an *ISOHybrid* image, it asks how to write it:
   - **Write in ISO Image mode (Recommended)** – copies the files onto a drive Rufus prepares. Choose this first.
   - **Write in DD Image mode** – makes an exact byte-for-byte copy of the ISO image.

   If the drive later fails to boot, rewrite it in DD mode. [VERIFY: Linux Mint 27 stable – whether the official guide recommends ISO or DD mode in Rufus]

[SCREENSHOT SS-08-02: Rufus "ISOHybrid image detected" dialog. Annotate: (1) ISO Image mode option, (2) DD Image mode option, (3) OK button.]
*Figure 8.4 – Rufus asks how to write a hybrid ISO image.*

> **⚠ DATA LOSS WARNING** — The next confirmation is your last chance. Rufus warns that all data on the selected device will be destroyed. Read the device name in the warning before clicking **OK**.

10. Click **OK** to the warning. *Writing takes a few minutes; the status bar shows **READY** when finished.*
11. Click **CLOSE** and eject the drive safely.

**Check that it worked:** reconnect the drive. File Explorer should show a drive labelled with the Linux Mint name containing folders such as `boot` and `casper`. (A drive written in DD mode may show as unreadable in Windows; that is normal.) Then boot from it as in Section 8.8.

## 8.5 Method 2: balenaEtcher (Windows, macOS, Linux)

balenaEtcher, from **etcher.balena.io**, is simpler than Rufus and checks the drive after writing (R-D02). It always writes an exact image copy, so it has no mode or partition-scheme choices.

1. Install and open balenaEtcher.
2. Click **Flash from file** and choose your ISO image.
3. Click **Select target** and tick your USB drive.

> **⚠ DATA LOSS WARNING** — Etcher erases the selected target. Confirm the drive name and size before the next step.

4. Click **Flash!** and accept the administrator prompt. *Etcher writes, then validates the drive.*
5. Wait for **Flash Completed!**, then close Etcher.

[SCREENSHOT SS-08-03: balenaEtcher three-step window. Annotate: (1) Flash from file, (2) Select target, (3) Flash! button.]
*Figure 8.5 – balenaEtcher's three steps.*

**Check that it worked:** Etcher reports successful validation. Windows may then offer to format the drive because it cannot read it. Click **Cancel**; formatting would erase the installer.

## 8.6 Method 3: Ventoy (multiple ISO images on one drive)

Ventoy, from **ventoy.net**, installs a small boot menu on the USB drive. You then copy ISO images onto it like ordinary files, and choose one at start-up (R-D03). It is popular with technicians who carry several distributions.

> **⛭ ADVANCED PROCEDURE** — Ventoy adds complexity a first-time user does not need. *Prerequisite:* comfortable with Sections 8.3 and 8.8. *Risk:* installing Ventoy erases the drive; with Secure Boot on, the first boot requires you to enrol a key in a blue text-mode screen, and a wrong choice there simply means trying again. Ventoy's development practices have attracted public discussion about binary components in its source repository. [VERIFY: current state of the Ventoy binary-blob discussion] If in doubt, use Rufus or Etcher.

1. Download the Windows package from **ventoy.net**, extract it, and run `Ventoy2Disk.exe`.
2. In **Option**, make sure **Secure Boot Support** is ticked, and set **Partition Style** to **GPT** for UEFI computers.

> **⚠ DATA LOSS WARNING** — The next step erases the USB drive completely. Ventoy shows two confirmation warnings; read the device name in both.

3. Select your USB drive under **Device** and click **Install**.
4. When finished, copy your verified ISO image onto the large Ventoy partition in File Explorer.

**First boot with Secure Boot on:** the firmware shows a *Verification failed* or *Security Violation* message, followed by a blue **MOK management** screen. MOK stands for Machine Owner Key, a list of extra signing keys you allow through Secure Boot (R-F03).

5. Choose **Enroll key from disk**, select the Ventoy partition (**VTOYEFI**), then the file `ENROLL_THIS_KEY_IN_MOKMANAGER.cer`.
6. Choose **Continue**, then **Yes**, then **Reboot**.

[SCREENSHOT SS-08-04: Blue MOK management screen showing "Enroll key from disk". Annotate: (1) Enroll key from disk option, (2) navigation hint (arrow keys and Enter). Capture by photographing the screen.]
*Figure 8.6 – Enrolling Ventoy's key lets it start with Secure Boot left on.*

> **🔒 SECURITY WARNING** — Enrolling a MOK tells your computer to trust anything signed by that key in future, which slightly widens what Secure Boot accepts. Only enrol keys from software you obtained from its official site. To remove the key later, run `sudo mokutil --delete` with the same certificate file from Linux and confirm at the next reboot, or use your firmware's key-management options.

## 8.7 Method 4: USB Image Writer (from an existing Linux machine)

If you already have Linux Mint on another computer, its own **USB Image Writer** works well (R-B09).

1. Open **Menu ▸ Accessories ▸ USB Image Writer**.
2. Next to **Write image**, choose your ISO image.
3. Next to **to**, select your USB drive.

> **⚠ DATA LOSS WARNING** — USB Image Writer erases the selected drive. Check the device name before you click **Write**.

4. Click **Write** and enter your password. *A message confirms when the image has been written.*

[SCREENSHOT SS-08-05: Linux Mint USB Image Writer window. Annotate: (1) image selector, (2) target USB drive, (3) Write button. VERIFY: Mint 27 stable layout]
*Figure 8.7 – Linux Mint's USB Image Writer.*

## 8.8 Starting the computer from the USB drive

Plug the USB drive into the computer you want to test (a USB port directly on the computer, not a hub), then use one of two routes.

### Route A: the one-time boot menu

Switch the computer off. Switch it on and immediately tap the boot menu key repeatedly until a menu of devices appears. Choose the USB drive, picking the entry that begins **UEFI** if there are two.

*Table 8.1 – Common boot menu keys*

| Manufacturer | Usual boot menu key | Firmware setup key |
|---|---|---|
| Dell | F12 | F2 |
| Lenovo | F12 (some models: Novo button) | F1 or F2 |
| HP | F9 (or Esc, then F9) | F10 |
| Acer | F12 (may need enabling in setup) | F2 |
| ASUS | Esc or F8 | F2 or Del |

[VERIFY: boot menu and setup keys for each manufacturer; keys vary between models] Check your computer's manual or the manufacturer's support site for your exact model.

[SCREENSHOT SS-08-06: Example one-time boot menu listing Windows Boot Manager and "UEFI: USB drive" entries. Annotate: (1) Windows Boot Manager, (2) UEFI USB entry to choose, (3) legacy/non-UEFI USB entry to avoid on a UEFI system. Capture by photographing the screen.]
*Figure 8.8 – Choose the UEFI entry for your USB drive.*

> **✔ BEGINNER TIP** — Many Windows 10 and 11 computers start too quickly to catch the key, because of Fast Startup (R-A11). Hold **Shift** while you click **Restart** in Windows, or use Route B.

### Route B: Windows Advanced startup

1. Open **Settings ▸ System ▸ Recovery** (Windows 11) or **Settings ▸ Update & Security ▸ Recovery** (Windows 10).
2. Next to **Advanced startup**, click **Restart now**.
3. On the blue **Choose an option** screen, select **Use a device**.
4. Choose your USB drive. *The computer restarts from it.*

[SCREENSHOT SS-08-07: Windows "Choose an option" recovery screen with "Use a device" highlighted. Annotate: (1) Use a device tile.]
*Figure 8.9 – Advanced startup's "Use a device" option.*

If **Use a device** is missing, your computer either boots in legacy BIOS mode or its firmware does not offer this route; use Route A.

**Check that it worked:** a Linux Mint start menu (the GRUB boot loader) appears with an option to start Linux Mint. Chapter 9 continues from here.

[SCREENSHOT SS-08-08: Linux Mint 27 live USB GRUB menu. Annotate: (1) Start Linux Mint entry, (2) compatibility mode entry if present. VERIFY: Mint 27 stable menu entries]
*Figure 8.10 – The Linux Mint boot menu means the USB drive works.*

## 8.9 Common mistakes

- **Writing to the wrong drive.** Unplug every other external drive first.
- **Letting Windows format the drive.** After an image write, Windows may say the drive needs formatting. Click **Cancel**.
- **Copying the ISO image onto the drive as a file** (except with Ventoy). The firmware cannot boot from it.
- **Choosing the legacy USB entry on a UEFI computer.** Pick the entry beginning **UEFI**.
- **Disabling Secure Boot at the first error.** Most Secure Boot errors come from a bad write or Ventoy's key step, not from Mint.

## 8.10 Troubleshooting

*Table 8.2 – USB boot problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| USB drive not listed in boot menu | Partition scheme does not match firmware mode; CSM disabled; poor port | Rewrite with GPT for UEFI; try another port; check boot settings in firmware setup |
| "Secure Boot violation" | Ventoy key not enrolled; outdated firmware; bad write | Enrol Ventoy's MOK (Section 8.6); rewrite with Rufus or Etcher; update firmware |
| "No bootable device" | Wrong mode or failed write | Rewrite in DD mode; check UEFI vs MBR choice |
| Stuck at GRUB prompt or black screen | Corrupt write, or graphics driver issue | Rewrite and verify; try the compatibility option (Chapter 9) |
| Errors during live session or install | Corrupt ISO image or faulty USB drive | Re-check the SHA-256 checksum (Chapter 7); rewrite with Etcher's validation; use another drive |

> **🔒 SECURITY WARNING** — If you disable Secure Boot to work around a documented problem, write it on your Chapter 5 checklist and switch it back on in the firmware setup screen once Linux is installed. Linux Mint runs with Secure Boot enabled (R-F03). On BitLocker-encrypted computers, changing Secure Boot can trigger the recovery-key prompt, so have the key from Chapter 6 ready first.

Chapter 29, *Solving Common Linux Problems*, covers boot failures in more depth.

## 8.11 Chapter summary

- Use a reputable USB 3 drive of 8 GB or more, and expect every tool to erase it.
- Match the USB partition scheme to the firmware mode: GPT for UEFI, MBR for legacy BIOS.
- Rufus is the most flexible Windows tool; balenaEtcher is the simplest and validates its writes; USB Image Writer is built into Mint.
- Ventoy carries several ISO images but needs a one-off MOK enrolment with Secure Boot.
- Start from the USB drive with the boot menu key or Windows Advanced startup ▸ Use a device, choosing the UEFI entry.
- Most boot failures are fixed by rewriting the drive, choosing the right mode, or using another USB drive or port.

## 8.12 Practical exercises

1. Look up the boot menu key for your exact computer model and record it on your checklist.
2. Create a Linux Mint USB drive with Rufus, using the partition scheme that matches your Chapter 5 results.
3. Boot the drive using Advanced startup ▸ Use a device, and confirm the Linux Mint boot menu appears.
4. (Advanced) Install Ventoy on a spare drive, copy two verified ISO images, and complete the MOK enrolment.

## 8.13 Key terminology

- **Bootable USB drive** – a USB drive prepared so the firmware can start an operating system from it.
- **ISO mode / DD mode** – Rufus's two ways of writing a hybrid ISO image: rebuilt file copy, or exact byte copy.
- **CSM (Compatibility Support Module)** – a UEFI feature that imitates legacy BIOS.
- **Boot menu** – a one-time list of start-up devices shown by the firmware.
- **GRUB** – the boot loader used by Linux Mint.
- **MOK (Machine Owner Key)** – an extra signing key you allow through Secure Boot.
- **Advanced startup** – Windows' recovery menu, which can restart the computer from a chosen device.


# Part Three – Installing Linux {.unnumbered .part}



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


# Chapter 10 – Installing Linux Mint

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Boot a computer from the Linux Mint USB installer with Secure Boot left on.
> - Choose the right option from the Linux Mint boot menu, including compatibility mode.
> - Install Linux Mint 27 across a whole disk, identifying the correct disk with confidence.
> - Decide whether to use full-disk encryption and understand the consequences of losing the passphrase.
> - Create a user account and choose sensible sign-in settings.
> - Complete the essential first-boot tasks: updates, drivers and Timeshift snapshots.

## 10.1 Before you begin

This chapter installs Linux Mint as the **only** operating system on the computer. Windows, and everything on the target disk, will be erased. If you want to keep Windows, stop here and read Chapter 11, *Keeping Windows and Linux Together*, instead.

Linux Mint 27 "Adrien" is the first Mint release to use Mint's own installer, called **live-installer**, in place of the Ubiquity installer used up to Mint 22.3. Linux Mint 27 was released as a beta on 27 November 2026, with the stable release expected around Christmas 2026. Because the installer is new, some screen names and the order of screens may differ from the descriptions below. Where that is possible, the text is marked [VERIFY: Mint 27 stable]. If you are installing Mint 22.3 instead, see the sidebar in Section 10.12.

**You will need:**

- A full backup, tested by restoring at least one file (Chapter 6, *Backing Up Everything Before You Begin*).
- Your Windows product key or licence details noted, in case you ever return (Chapter 30 covers going back).
- The verified Mint USB installer from Chapters 7 and 8.
- A completed live-session checklist from Chapter 9, *Trying Linux Without Installing It*.
- Mains power for a laptop. An installation interrupted by a flat battery can leave the disk unbootable.
- An internet connection (optional but recommended).
- 30–60 minutes.

Mint 27's minimum requirements are 2 GB RAM, 20 GB of disk space and a 1024 × 768 screen, on a 64-bit processor. For a comfortable experience I recommend at least 4 GB RAM and a 50 GB or larger SSD; that is my guidance, not an official figure.

> **⚠ DATA LOSS WARNING** — A whole-disk installation permanently deletes every file, program and partition on the disk you choose, including Windows and any recovery partition supplied by the manufacturer. There is no undo. Do not continue until you have a tested backup stored on a separate device that will be disconnected during installation.

[DIAGRAM DG-10-01: Installation road map – Boot USB → Boot menu → Live desktop → Installer (language, keyboard, codecs, disk, encryption, user, time zone) → Install → Reboot → First-boot tasks.]
*Figure 10.1 – The installation from start to finish.*

## 10.2 Booting from the USB installer

**Disconnect other drives first.** Unplug external hard drives, backup drives, memory cards and any USB stick other than the installer. If your desktop PC has a second internal disk you want to keep, consider disconnecting its data cable. The fewer disks the installer can see, the less chance of erasing the wrong one.

1. Shut the computer down fully (hold **Shift** while clicking **Shut down** in Windows).
2. Insert the Mint USB installer.
3. Switch on and tap the boot menu key. Common keys are **F12** (many Dell, Lenovo and Acer models), **F9** (many HP models) and **Esc** or **F8** (many ASUS models). Chapter 8 lists more; check your manual if none work.
4. Select the USB entry marked **UEFI**.

**Secure Boot can stay on.** Secure Boot is a firmware feature that only allows signed boot software to run, which blocks some types of malware that load before the operating system. Linux Mint boots with Secure Boot on, using a small first-stage loader called **shim** that is signed by Microsoft. There is no need to switch it off for a normal installation.

> **🔒 SECURITY WARNING** — Some online guides tell you to disable Secure Boot before installing Linux. Do not do this unless you hit a specific, documented problem that requires it. If you ever do disable it, note the reason and switch it back on in the firmware settings (usually on a **Security** or **Boot** tab) once the problem is solved.

## 10.3 The live boot menu

The USB drive opens a menu provided by GRUB, the boot loader Linux Mint uses. You have a few seconds before it starts the default entry automatically. Typical options are [VERIFY: Mint 27 stable]:

- **Start Linux Mint** – the normal choice.
- **Start Linux Mint (compatibility mode)** – starts with safer, more basic graphics and hardware settings. Use it if the normal option gives a black screen, a frozen logo or garbled display. This is common on some NVIDIA graphics cards and very new or very old hardware.
- **OEM install (for manufacturers)** – for people preparing computers to sell. Ignore it.
- **Memory test** – may only appear on legacy BIOS systems.

[SCREENSHOT SS-10-01: Linux Mint 27 live USB GRUB menu. Annotate: (1) normal start option, (2) compatibility mode option, (3) countdown timer if shown.]
*Figure 10.2 – The live boot menu. Use the arrow keys to move and* ***Enter*** *to select.*

Choose the normal option. After a short wait, the live desktop appears.

> **✔ BEGINNER TIP** — If you had to use compatibility mode, you can still install from it. After installation, the installed system will try normal graphics again; if that fails, see Chapter 29, *Solving Common Linux Problems*.

## 10.4 Starting the installer

1. Connect to Wi-Fi using the network icon in the panel. With a connection, the installer can set your time zone automatically and you can download updates sooner.
2. Double-click **Install Linux Mint** on the desktop [VERIFY: Mint 27 stable].
   *The installer window opens on its first screen.*

The screens below follow a typical order; the exact sequence in the stable release is [VERIFY: Mint 27 stable]. If yours appear in a different order, answer each one using the guidance here.

## 10.5 Language, keyboard and codecs

### 10.5.1 Language

Select **English (United Kingdom)** or your preferred language and click **Next** [VERIFY: Mint 27 stable]. This sets the language of menus and the formats for dates and currency.

[SCREENSHOT SS-10-02: Live-installer language screen with English (United Kingdom) selected. Annotate: (1) language list, (2) Next button.]
*Figure 10.3 – Choosing the installation language.*

### 10.5.2 Keyboard layout

Select **English (UK)** as the layout unless you use a different keyboard. Click in the test box and type **£**, **@**, **"** and **#**. If they appear where the keys are printed, the layout is right.

[SCREENSHOT SS-10-03: Keyboard layout screen with English (UK) layout and test field showing typed characters. Annotate: (1) layout list, (2) variant list, (3) test field.]
*Figure 10.4 – Test your keyboard layout before moving on.*

### 10.5.3 Multimedia codecs

A **codec** is software that encodes or decodes audio and video formats, such as MP3 or H.264 video. Some popular codecs are not included on the ISO image because of licensing or patent restrictions in some countries.

Ubiquity offered a checkbox to install them during installation. Whether live-installer offers the same option is [VERIFY: Mint 27 stable]. If it does, tick it. If it does not, do not worry: the Welcome screen offers to install codecs after first boot (Section 10.10).

## 10.6 Choosing the disk

This is the screen that matters most. Take your time.

The installer will offer an automatic installation that uses an entire disk, and a manual (custom) option for advanced partitioning. For a whole-disk install, choose the automatic option [VERIFY: Mint 27 stable – exact label for the erase-whole-disk option].

You must then select the disk. Disks are listed by device name and size, and often by model. **Identify your target disk by size and model, not by its position in the list.**

*Table 10.1 – Recognising disk names*

| Name pattern | Type of disk | Example |
|---|---|---|
| `nvme0n1` | NVMe SSD (internal, fast) | 512 GB Samsung SSD |
| `sda`, `sdb` | SATA SSD or hard drive, or a USB drive | 1 TB WD hard drive |
| `mmcblk0` | eMMC storage (cheap laptops) or SD card | 64 GB eMMC |

The installer USB stick will also appear, usually as `sda` or `sdb`, around 8–64 GB. Never select it.

If you are unsure, open a terminal from the live desktop (**Ctrl**+**Alt**+**T**) and run:

```bash
lsblk -o NAME,SIZE,MODEL,TRAN
```

`TRAN` shows the transport: `nvme`, `sata` or `usb`. Your USB installer will show `usb`.

*Example output (yours will differ):*

```text
NAME          SIZE MODEL                  TRAN
sda          28.9G SanDisk Ultra          usb
nvme0n1     476.9G SAMSUNG MZVLB512HBJQ   nvme
├─nvme0n1p1   260M
├─nvme0n1p2    16M
├─nvme0n1p3 475.6G
└─nvme0n1p4     1G
```

[SCREENSHOT SS-10-04: Live-installer disk selection screen with the internal NVMe disk selected. Annotate: (1) automatic/whole-disk option, (2) disk list showing size and model, (3) USB installer entry – do not select, (4) Next button.]
*Figure 10.5 – Selecting the disk. Check the size and model against the* `lsblk` *output.*

> **⚠ DATA LOSS WARNING** — The next confirmation erases the selected disk completely. Check three things before you continue: the size matches your internal disk; the model is not your USB stick or backup drive; and your backup drive is unplugged. If anything is unclear, click **Back** or close the installer. Nothing has been written yet.

## 10.7 Encryption

**Full-disk encryption** scrambles everything on the disk so that it is unreadable without a passphrase. Linux uses a system called **LUKS** (Linux Unified Key Setup). With encryption on, you type the passphrase every time the computer starts, before Linux loads.

**Use encryption if** the computer is a laptop that leaves the house, holds client or business data, or would cause you real harm if stolen. Under UK data protection law, small businesses handling personal data should take the security of portable devices seriously, and encryption is the usual answer.

**Think twice if** you are likely to forget the passphrase, or the computer is a family desktop that never leaves the house.

The installer's encryption option may appear on the disk screen or as a separate step, and may be combined with **LVM** (Logical Volume Manager, a flexible way of dividing a disk) [VERIFY: Mint 27 stable – how live-installer presents encryption and LVM]. Tick the encryption option if you want it, then enter the passphrase twice.

> **🔒 SECURITY WARNING** — If you forget the LUKS passphrase, your data cannot be recovered by you, by Linux Mint or by a repair shop. There is no reset email and no back door. Write the passphrase down and store it somewhere safe and separate from the laptop, such as a password manager on another device or a sealed envelope at home. Choose a passphrase of at least four unrelated words.

[SCREENSHOT SS-10-05: Live-installer encryption option with passphrase fields. Annotate: (1) encryption checkbox, (2) passphrase and confirm fields, (3) LVM option if shown.]
*Figure 10.6 – Turning on full-disk encryption. The passphrase is asked for at every start-up.*

> **⚙ TECHNICAL NOTE** — Encryption has a small processing cost. Modern processors with AES acceleration handle it without noticeable slowdown in everyday use. On very old or low-powered processors the effect may be more noticeable.

## 10.8 User account and time zone

### 10.8.1 Your account

You will be asked for [VERIFY: Mint 27 stable – field labels]:

- **Your name** – your full name, shown on the login screen.
- **Computer name** – how the computer appears on your home network, for example `kitchen-laptop`. Use letters, numbers and hyphens only.
- **Username** – a short lower-case name, for example `sarah`. This becomes the name of your home folder (`/home/sarah`).
- **Password**, entered twice. This is also your **administrator password**: you type it whenever you install software or change system settings.

You may also see a choice between logging in automatically and requiring a password.

- **Automatic login** starts straight to the desktop. Convenient for a desktop PC in a home where everyone shares it.
- **Require my password** is the safer choice for any laptop and for anyone sharing the house with people who should not see their files.

> **🔒 SECURITY WARNING** — Automatic login means anyone who switches on the computer reaches your files, email and saved browser passwords. If you choose it, you can switch to requiring a password later under **Menu ▸ Administration ▸ Login Window** [VERIFY: Mint 27 stable]. Full-disk encryption still protects the data when the computer is switched off.

[SCREENSHOT SS-10-06: Live-installer user account screen filled in with example details. Annotate: (1) name, (2) computer name, (3) username, (4) password fields, (5) login choice.]
*Figure 10.7 – Creating your user account. Write the password down until you know it by heart.*

### 10.8.2 Time zone

Click your location on the map or choose **London** (or your city) from the list. With an internet connection this may be pre-selected. Correct time matters: secure websites and updates can fail if the clock is badly wrong.

## 10.9 Installing

You will see a summary screen listing the disk, encryption choice, language and user. Read it.

> **⚠ DATA LOSS WARNING** — Clicking the final install button begins writing to the disk immediately. From this point, the old contents of the selected disk are gone, even if you cancel.

1. Click the install button [VERIFY: Mint 27 stable].
   *A progress bar appears. Copying usually takes 10–30 minutes depending on the USB stick and disk speed.*
2. Leave the computer alone. Do not close the lid or unplug power.
3. When the installer reports that installation is complete, choose to restart.
4. When prompted, remove the USB drive and press **Enter**. If there is no prompt, remove it as soon as the screen goes black.

[SCREENSHOT SS-10-07: Installation progress screen part-way through. Annotate: (1) progress bar, (2) current task text.]
*Figure 10.8 – Installation in progress. This is a good time to make a cup of tea.*

> **[TESTING PLACEHOLDER HT-10-1]** Whole-disk install of Mint 27 stable on the author's test laptop. Record make/model, CPU, RAM, storage, firmware mode, Secure Boot state, encryption on/off, actual screen order and labels, and elapsed installation time. *Author: update all [VERIFY: Mint 27 stable] tags in this chapter from this run. Do not publish this box.*

## 10.10 First boot

If you chose encryption, a passphrase prompt appears first. Type it and press **Enter**. Then the login screen appears (unless you chose automatic login). Sign in with your password.

**Check that it worked:** the Cinnamon desktop loads from the internal disk with the USB drive removed, and the Welcome screen appears.

### 10.10.1 The Welcome screen

The Welcome screen opens automatically on first login. Its **First Steps** section links to the most important setup tools [VERIFY: Mint 27 stable]. Work through them in this order:

1. **Multimedia codecs** – click to install if you did not do so during installation. You will be asked for your password.
2. **Update Manager** – install the first updates (Section 10.10.2).
3. **Driver Manager** – check for recommended drivers (Section 10.10.3).
4. **System snapshots** – set up Timeshift (Section 10.10.4).

Untick the option to show the Welcome screen at start-up once you have finished; you can reopen it from the menu.

[SCREENSHOT SS-10-08: Linux Mint 27 Welcome screen, First Steps section. Annotate: (1) codecs, (2) Driver Manager, (3) Update Manager, (4) System Snapshots, (5) show-at-startup checkbox.]
*Figure 10.9 – The Welcome screen gathers first-boot tasks in one place.*

### 10.10.2 First updates

1. Open **Menu ▸ Administration ▸ Update Manager**, or click the shield icon in the panel.
2. If asked to choose an update policy or local mirror, accept the defaults or choose a UK mirror when offered.
3. Click **Install Updates** and enter your password.
4. Restart if prompted.

The terminal route does the same job:

```bash
sudo apt update
sudo apt upgrade
```

Chapter 25, *Security, Privacy and System Updates*, explains updates in full.

### 10.10.3 Driver Manager

Open **Menu ▸ Administration ▸ Driver Manager**. If it recommends a driver, such as a proprietary NVIDIA graphics driver or processor microcode, select the recommended option and click **Apply Changes**. Restart afterwards.

If Secure Boot is on and you install a third-party driver such as NVIDIA's, you may be asked to create a one-time password for **MOK** (Machine Owner Key) enrolment. On the next restart a blue MOK Manager screen appears: choose **Enroll MOK**, then enter that password. This allows the driver to load while Secure Boot stays on.

[SCREENSHOT SS-10-09: Driver Manager showing a recommended NVIDIA driver selected. Annotate: (1) recommended driver, (2) Apply Changes button.]
*Figure 10.10 – Driver Manager marks the safest choice as "recommended".*

### 10.10.4 Timeshift

**Timeshift** takes snapshots of the system files so you can roll back if an update or change breaks something. It does not back up your personal files by default, so it is not a replacement for the backups in Chapter 6.

1. Open **Menu ▸ Administration ▸ Timeshift**. Update Manager may also prompt you to set it up.
2. Choose **RSYNC** as the snapshot type.
3. Choose the internal disk as the location.
4. Accept a modest schedule, such as daily snapshots keeping five, and boot snapshots keeping three.
5. Leave home folders excluded.
6. Click **Create** to take a first snapshot now.

**Check that it worked:** the snapshot appears in the Timeshift list with today's date.

Chapter 26, *Backups and Disaster Recovery*, explains the difference between snapshots and backups.

## 10.11 Common mistakes

- **Erasing the backup drive.** Always unplug it before starting.
- **Choosing the disk by its position in the list.** Use size and model.
- **Disabling Secure Boot unnecessarily.** Mint works with it on.
- **Losing the encryption passphrase.** It cannot be recovered.
- **Skipping updates and Driver Manager.** First-boot problems with graphics or Wi-Fi are often solved here.
- **Treating Timeshift as a backup of personal files.** It is not.

## 10.12 Sidebar: Installing Mint 22.3 with Ubiquity

If you are installing Linux Mint 22.3 "Zena" (supported until April 2029) rather than Mint 27, the installer is Ubiquity, and the screens differ:

1. Double-click **Install Linux Mint** on the live desktop.
2. Choose language, then keyboard layout.
3. Tick **Install multimedia codecs**.
4. On the **Installation type** screen, choose **Erase disk and install Linux Mint**. Click **Advanced features** to turn on LVM and encryption.
5. Select the target disk from the drop-down list, checking size and model as in Section 10.6.
6. Click **Install Now** and confirm the partition changes.
7. Choose your time zone, then create your user account.

> **⚠ DATA LOSS WARNING** — In Ubiquity, clicking **Install Now** and then **Continue** on the confirmation dialog erases the disk immediately.

Mint 22.3 can later be upgraded to Mint 27 using the upgrade path provided by the Mint team. First-boot tasks are the same as in Section 10.10.

## 10.13 Troubleshooting

*Table 10.2 – Installation problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| Installer does not list the internal disk | Intel RST/RAID mode set in firmware | See Chapter 29; check storage mode setting (back up first) |
| Black screen after first boot | Graphics driver | Restart, choose recovery or compatibility option; then Driver Manager |
| Computer boots back into the USB | USB left in, boot order | Remove USB; set internal disk first in firmware |
| "Verification failed" or blue MOK screen | Secure Boot key enrolment | Choose **Enroll MOK** and enter the password you set |
| Installation stops with an error | Bad USB write or failing disk | Re-verify ISO, rewrite USB, check disk health |

## 10.14 Chapter summary

- A whole-disk install erases everything on the selected disk; back up, unplug other drives and identify the disk by size and model.
- Secure Boot can stay on: Mint boots through a Microsoft-signed shim.
- Use compatibility mode if the normal boot option gives a black or garbled screen.
- LUKS full-disk encryption protects a stolen laptop, but a forgotten passphrase means permanent data loss.
- After first boot, install codecs and updates, check Driver Manager and set up Timeshift.
- Mint 27's live-installer is new; confirm screen labels against the stable release.

## 10.15 Practical exercises

1. Before installing, run `lsblk -o NAME,SIZE,MODEL,TRAN` in a live session and write down the name, size and model of your internal disk.
2. Write a four-word passphrase on paper and decide where you would store it safely.
3. After installing, open Update Manager and install all available updates.
4. Open Driver Manager and record whether any drivers were recommended.
5. Create a manual Timeshift snapshot and give it the comment "Fresh install".

## 10.16 Key terminology

- **live-installer** – Linux Mint's own installer, used from Mint 27 (and previously in LMDE).
- **Ubiquity** – the installer used by Mint up to 22.3, inherited from Ubuntu.
- **Secure Boot** – a firmware feature that allows only signed boot software to run.
- **shim** – a small, Microsoft-signed boot loader that lets Linux start with Secure Boot on.
- **Compatibility mode** – a boot option using basic graphics and hardware settings.
- **Codec** – software that encodes or decodes audio or video formats.
- **LUKS** – the standard system for full-disk encryption on Linux.
- **LVM** – Logical Volume Manager, a flexible layer for dividing disk space.
- **MOK** – Machine Owner Key, used to approve third-party drivers under Secure Boot.
- **Timeshift** – Mint's tool for system snapshots.


# Chapter 11 – Keeping Windows and Linux Together

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain how a dual-boot computer starts and which parts Windows and Linux share.
> - Prepare Windows safely: backups, BitLocker, Fast Startup and pending updates.
> - Shrink the Windows partition and install Linux Mint into the free space using manual partitioning.
> - Choose which operating system starts by default and fix a clock that is an hour out.
> - Recover a missing Linux boot entry after a Windows update.
> - Remove Linux and return the disk to Windows-only if you change your mind.

## 11.1 What dual booting means

A **dual-boot** computer has two operating systems installed side by side on the same disk. Each time you switch on, you choose which one to start. Only one runs at a time.

Dual booting is a sensible halfway house: Windows stays available for the program with no Linux equivalent while you learn Linux. It is also more complicated than a single-OS install, and Windows updates occasionally interfere with it. If you only need one or two Windows programs, Chapter 22, *Running Windows Applications on Linux*, may be a simpler answer.

### 11.1.1 How the computer decides what to start

Modern computers use **UEFI firmware**, the built-in software that runs before any operating system. UEFI looks for boot programs on a small FAT32 partition called the **EFI System Partition (ESP)**. Windows puts its boot manager there. When you install Linux Mint, it adds its own boot loader, **GRUB**, to the same ESP.

The firmware keeps a list of boot entries in its own memory (called NVRAM) and starts the first one in the list. After a Mint install, GRUB is normally first, and GRUB shows a menu letting you choose Linux Mint or Windows.

[DIAGRAM DG-11-01: Dual-boot architecture – UEFI firmware boot order → EFI System Partition (containing Microsoft folder and Linux folder) → GRUB menu → Linux Mint kernel or Windows Boot Manager → Windows.]
*Figure 11.1 – How a dual-boot computer decides which operating system to start.*

[DIAGRAM DG-11-02: Disk layout before and after – Before: ESP | MSR | Windows C: | Recovery. After: ESP | MSR | Windows C: (smaller) | Linux root "/" (ext4) | Recovery.]
*Figure 11.2 – A typical disk before and after adding Linux Mint. The ESP is shared, not duplicated.*

> **⚠ DATA LOSS WARNING** — The ESP is shared by both operating systems. If you format it during installation, Windows will no longer start. You will be told exactly when to leave it unformatted in Section 11.4.

## 11.2 Preparing Windows

Do every step in this section; most dual-boot disasters come from skipping one.

### 11.2.1 Back up

Make a full, tested backup (Chapter 6, *Backing Up Everything Before You Begin*). Shrinking is normally safe, but a power cut at the wrong moment can destroy data.

### 11.2.2 Finish Windows updates

Open **Settings ▸ Windows Update** and install everything, restarting as often as asked, until it reports you are up to date.

### 11.2.3 BitLocker and Device Encryption

**BitLocker** is Windows' full-disk encryption. A simpler form called **Device Encryption** is switched on automatically on many modern computers signed in with a Microsoft account, often without the owner knowing.

Check whether it is on: open **Settings ▸ Privacy & security ▸ Device encryption**, or **Control Panel ▸ System and Security ▸ BitLocker Drive Encryption** on Windows Pro editions.

If it is on, two things follow.

First, **get your recovery key.** Changing the boot configuration, which a Linux install does, can make Windows ask for the 48-digit BitLocker recovery key at the next start. If you are signed in with a Microsoft account, the key is usually stored at account.microsoft.com/devices/recoverykey. Print it or write it down and keep it away from the computer.

Second, **shrink the partition from Windows, not Linux.** Linux cannot resize a BitLocker-encrypted volume. Windows Disk Management can shrink it while BitLocker stays on.

You may also suspend BitLocker temporarily so that the boot changes do not trigger recovery. In **BitLocker Drive Encryption**, click **Suspend protection**. Suspension normally lasts only until the next restart, and installation involves several. To suspend across several restarts, open **Terminal (Admin)** and run:

```powershell
manage-bde -protectors -disable C: -RebootCount 3
```

> **🔒 SECURITY WARNING** — While BitLocker is suspended, the decryption key is stored unprotected on the disk, so anyone with physical access can read your Windows files. Keep suspension short. When dual boot is working, resume it from **BitLocker Drive Encryption ▸ Resume protection**, or run `manage-bde -protectors -enable C:` in Terminal (Admin). Do not decrypt or switch off BitLocker permanently to make Linux "easier"; it is not necessary.

### 11.2.4 Turn off Fast Startup

**Fast Startup** makes Windows start quicker by partly hibernating instead of shutting down fully. The side effect is that the Windows partition is left in a "half-open" state. Linux will then mount it read-only or refuse to mount it, to avoid corrupting it, and some firmware settings changes may not stick.

To turn it off through the graphical route:

1. Open **Control Panel ▸ Hardware and Sound ▸ Power Options**.
2. Click **Choose what the power buttons do**.
3. Click **Change settings that are currently unavailable**.
4. Untick **Turn on fast startup (recommended)**.
5. Click **Save changes**.

[SCREENSHOT SS-11-01: Windows 11 Power Options "System settings" page with "Turn on fast startup" unticked. Annotate: (1) "Change settings that are currently unavailable" link, (2) Fast Startup checkbox, (3) Save changes.]
*Figure 11.3 – Turning off Fast Startup so Linux can safely read the Windows partition.*

Alternatively, in **Terminal (Admin)**:

```powershell
powercfg /h off
```

This switches off hibernation completely, which also removes Fast Startup and deletes the hibernation file, freeing several gigabytes. The trade-off: you lose the **Hibernate** option in Windows, and Windows takes a few seconds longer to start from cold. For a dual-boot computer that is a price worth paying. You can reverse it with `powercfg /h on`.

## 11.3 Shrinking the Windows partition

**Prerequisites:** backup done; BitLocker recovery key in hand; Fast Startup off; laptop on mains power.

**How much space?** Mint 27 needs a minimum of 20 GB. For real use, I suggest at least 50 GB, and 100 GB or more if you will keep documents and photos on the Linux side. Leave Windows at least 30–40 GB of free space for its own updates.

> **⚠ DATA LOSS WARNING** — You are about to change the partition layout. Shrinking is designed to preserve your files, but only a tested backup protects you if something goes wrong. Do not shrink a partition on a disk that is showing errors.

1. Right-click the **Start** button and choose **Disk Management**.
   *A window shows your disks and partitions.*
2. Right-click the **C:** partition and choose **Shrink Volume**.
   *Windows calculates the available space. This can take a minute.*
3. In **Enter the amount of space to shrink in MB**, type the size you want for Linux. For 100 GB, type `102400`.
4. Click **Shrink**.
   *A black bar labelled* ***Unallocated*** *appears after C:.*
5. Do **not** create a new volume in the unallocated space. Leave it empty for the Linux installer.

[SCREENSHOT SS-11-02: Windows Disk Management "Shrink C:" dialog with 102400 MB entered. Annotate: (1) total size before shrink, (2) maximum available shrink space, (3) amount entered, (4) Shrink button.]
*Figure 11.4 – Shrinking C: in Disk Management. 1 GB is 1,024 MB in this dialog.*

[SCREENSHOT SS-11-03: Disk Management after shrinking, showing EFI System Partition, C:, Unallocated space and Recovery partition. Annotate: (1) ESP, (2) C:, (3) Unallocated space – leave empty, (4) Recovery partition.]
*Figure 11.5 – The unallocated space is where Linux Mint will go.*

**Check that it worked:** Disk Management shows an **Unallocated** area of roughly the size you chose.

> **⚙ TECHNICAL NOTE** — If Windows offers far less space than expected, files that cannot be moved (such as the page file or restore points) are sitting near the end of the partition. Temporarily disabling System Restore and the page file can help, but this is fiddly. Accept a smaller Linux partition, or consider a second disk.

## 11.4 Installing Mint alongside Windows

At the time of writing, the Linux Mint 27 beta's new live-installer reportedly does not offer an automatic "install alongside Windows" option, so you partition manually [VERIFY: Mint 27 stable]. **If the stable release adds an automatic option for installing next to Windows, use it instead of the manual steps below**; it does the same job with less room for error. Mint 22.3 users have this option in Ubiquity: choose **Install Linux Mint alongside Windows Boot Manager**.

**Prerequisites:** a live session from the USB installer (Chapter 9, *Trying Linux Without Installing It*), and familiarity with the installer screens in Chapter 10, *Installing Linux Mint*. Answer the language, keyboard, user and time zone screens as described there.

> **⛭ ADVANCED PROCEDURE** — Manual partitioning is the most technical step in this book so far. Prerequisite: you can identify your disk and partitions by size (Section 10.6). Risk: selecting the wrong partition or formatting the ESP can make Windows unbootable or erase data. Read every step before starting.

Before you start, open a terminal in the live session and note your partitions:

```bash
lsblk -o NAME,SIZE,FSTYPE,LABEL
```

*Example output (yours will differ):*

```text
NAME          SIZE FSTYPE LABEL
nvme0n1     476.9G
├─nvme0n1p1   260M vfat   SYSTEM
├─nvme0n1p2    16M
├─nvme0n1p3 375.6G ntfs   Windows
└─nvme0n1p4     1G ntfs   Recovery
```

The ESP is the small `vfat` partition, usually 100–500 MB. Write down its name (here `nvme0n1p1`). Unallocated space does not appear in `lsblk`.

> **⚠ DATA LOSS WARNING** — In the following steps, touch only the unallocated space and the ESP. Do not delete, resize or format the Windows (`ntfs`) partitions or the recovery partition.

1. In the installer, choose the manual partitioning option rather than the automatic whole-disk option [VERIFY: Mint 27 stable – label].
   *A list of partitions appears, possibly with a button to open a partition editor such as GParted* [VERIFY: Mint 27 stable].
2. Select the **free space** (unallocated) on your internal disk and create a new partition in it:
   - Size: all the free space.
   - File system: **ext4**.
   - Mount point: **/** (a single forward slash, called "root").
3. Select the ESP (the small FAT32 partition you noted).
   - Mount point: **/boot/efi**.
   - Format: **No**. Make sure any "format" option is unticked.
4. Do not create a swap partition. Mint uses a **swap file** (disk space used as overflow when RAM is full) by default [VERIFY: Mint 27 stable – swap file default].
5. If asked where to install the boot loader, choose the disk itself (for example `nvme0n1`), not a partition.
6. Review the summary. It should list one new ext4 partition mounted at `/`, the ESP at `/boot/efi` **not** being formatted, and no changes to the Windows partitions.

[SCREENSHOT SS-11-04: Live-installer manual partitioning screen showing the new ext4 "/" partition and the ESP assigned to /boot/efi. Annotate: (1) new ext4 partition with "/" mount point, (2) ESP with /boot/efi mount point, (3) Format column showing "No" for ESP, (4) Windows NTFS partition untouched.]
*Figure 11.6 – A correct manual layout: new root partition in the free space, existing ESP reused without formatting.*

[SCREENSHOT SS-11-05: Installer summary screen for a dual-boot installation. Annotate: (1) root partition to be formatted, (2) ESP to be used but not formatted, (3) boot loader target disk.]
*Figure 11.7 – Read the summary line by line before you click install.*

> **⚠ DATA LOSS WARNING** — Clicking the final install button writes the new partition table immediately. If the summary mentions formatting any NTFS partition or the ESP, click **Back** and correct it.

7. Click the install button and follow the remaining steps in Section 10.9.

> **⚙ TECHNICAL NOTE** — Full-disk encryption of the Linux partition is possible in a manual dual-boot layout but needs extra steps that depend on how the new installer handles LUKS [VERIFY: Mint 27 stable]. If you need encryption on a shared computer, the simplest safe route is a whole-disk install on its own disk (Chapter 10).

> **[TESTING PLACEHOLDER HT-11-1]** Manual-partition dual boot of Mint 27 stable alongside Windows 11 with Device Encryption on. Record make/model, CPU, RAM, storage, firmware mode, Secure Boot state, BitLocker state, exact installer labels, whether GRUB detected Windows without changes, and whether BitLocker recovery was triggered. *Author: update the [VERIFY] tags in Sections 11.4–11.5 from this run. Do not publish this box.*

**Check that it worked:** after restart, the GRUB menu appears and lists both Linux Mint and **Windows Boot Manager**. Start each one in turn.

## 11.5 The GRUB menu, default OS and timeout

GRUB shows a menu for a few seconds, then starts the default entry, normally Linux Mint.

[SCREENSHOT SS-11-06: GRUB menu on a dual-boot computer listing Linux Mint, Advanced options for Linux Mint, Windows Boot Manager and UEFI Firmware Settings. Annotate: (1) default entry, (2) Windows Boot Manager entry, (3) firmware settings entry.]
*Figure 11.8 – The GRUB menu on a dual-boot computer.*

**If Windows is missing from the menu**, GRUB's helper program `os-prober`, which searches for other operating systems, may be disabled. On recent Ubuntu-based systems it is disabled by default and may need `GRUB_DISABLE_OS_PROBER=false` in the GRUB settings file. Whether Mint 27 enables it by default is [VERIFY: Mint 27 stable]. The procedure below shows how to add that line.

### 11.5.1 Changing the default and timeout

Cinnamon does not include a graphical tool for GRUB settings by default, so this is done by editing a text file.

> **⛭ ADVANCED PROCEDURE** — Prerequisite: you can open a terminal and type commands exactly. Risk: a typing mistake in this file can stop the GRUB menu appearing correctly. Take a Timeshift snapshot first (Section 10.10.4).

1. Open a terminal with **Ctrl**+**Alt**+**T**.
2. Make a safety copy of the file:

```bash
sudo cp /etc/default/grub /etc/default/grub.bak
```

3. Open the file in the `nano` text editor:

```bash
sudo nano /etc/default/grub
```

4. Find and change these lines (add any that are missing):

```text
GRUB_DEFAULT=saved
GRUB_SAVEDEFAULT=true
GRUB_TIMEOUT_STYLE=menu
GRUB_TIMEOUT=10
GRUB_DISABLE_OS_PROBER=false
```

`GRUB_DEFAULT=saved` with `GRUB_SAVEDEFAULT=true` makes GRUB remember whichever system you chose last. To always start Windows instead, set `GRUB_DEFAULT` to the position of the Windows entry, counting from 0 at the top (in Figure 11.8, `GRUB_DEFAULT=2`), and remove the `GRUB_SAVEDEFAULT` line. `GRUB_TIMEOUT` is the number of seconds before the default starts.

5. Save with **Ctrl**+**O**, press **Enter**, then exit with **Ctrl**+**X**.
6. Apply the changes:

```bash
sudo update-grub
```

*Example output (yours will differ):*

```text
Found linux image: /boot/vmlinuz-7.0.0-xx-generic
Found Windows Boot Manager on /dev/nvme0n1p1@/EFI/Microsoft/Boot/bootmgfw.efi
done
```

**Check that it worked:** restart and confirm the menu shows for 10 seconds and the default is the one you chose. If something goes wrong, restore the copy with `sudo cp /etc/default/grub.bak /etc/default/grub` and run `sudo update-grub` again.

### 11.5.2 Using the firmware boot menu instead

You can also bypass GRUB. Press your boot menu key (Section 10.2) at power-on and choose **Windows Boot Manager** or the Linux entry, which may be called **ubuntu** or similar [VERIFY: Mint 27 stable – EFI entry name]. This is useful if GRUB ever breaks.

## 11.6 The clock is an hour out

After switching between systems, you may find Windows' clock is wrong by one or more hours. This happens because Windows stores local time in the computer's hardware clock, while Linux stores **UTC** (Coordinated Universal Time) and adds your time zone. In the UK this is most obvious during British Summer Time.

The simplest fix is to tell Linux to use local time like Windows:

```bash
timedatectl set-local-rtc 1 --adjust-system-clock
```

**Check that it worked:** run `timedatectl` and look for `RTC in local TZ: yes`. Restart into Windows and check its clock.

> **⚙ TECHNICAL NOTE** — `timedatectl` will warn that local-time mode is not fully supported. The risk is small: clock changes for daylight saving may be applied twice if both systems are running around the changeover. Reverse it with `timedatectl set-local-rtc 0 --adjust-system-clock`.

## 11.7 Recovering a missing boot entry

**Example scenario:** after a large Windows feature update, the computer starts straight into Windows with no GRUB menu. Linux is still installed; Windows has simply moved its own boot manager to the top of the firmware's boot order.

**Route 1 – firmware settings (safest).** Enter the firmware settings (often **F2**, **Del** or **F10** at power-on), find the boot order or boot priority list, move the Linux entry above **Windows Boot Manager**, save and exit.

**Route 2 – `efibootmgr` from Linux.** Use the boot menu key to start Linux Mint once, then open a terminal:

```bash
sudo efibootmgr
```

*Example output (yours will differ):*

```text
BootCurrent: 0001
BootOrder: 0000,0001
Boot0000* Windows Boot Manager
Boot0001* ubuntu
```

Put the Linux entry first (using your own numbers):

```bash
sudo efibootmgr -o 0001,0000
```

**Route 3 – Boot-Repair.**

> **⛭ ADVANCED PROCEDURE** — Boot-Repair is a third-party tool distributed through a personal package archive (PPA), not by Linux Mint. Prerequisite: Routes 1 and 2 have failed. Risk: it makes wide-ranging changes to boot settings, and its option to upload a diagnostic report publishes details of your system online. Check that the PPA supports the Ubuntu 26.04 base before using it [VERIFY: Boot-Repair PPA availability for Ubuntu 26.04].

From a live session or the installed system:

```bash
sudo add-apt-repository ppa:yannubuntu/boot-repair
sudo apt update
sudo apt install boot-repair
```

Open **Boot-Repair** from the menu and choose the **Recommended repair**. Read every message before clicking.

## 11.8 Removing a dual-boot installation

If you decide to keep only Windows, the order of steps matters. Remove the Linux boot loader from the boot order **before** deleting the Linux partition, or the computer may stop at a `grub rescue>` prompt.

> **⚠ DATA LOSS WARNING** — Deleting the Linux partitions permanently destroys all files stored in Linux, including your Linux home folder. Copy anything you need to an external drive or to the Windows partition first.

> **⛭ ADVANCED PROCEDURE** — Prerequisite: comfort with Windows Terminal (Admin) and Disk Management. Risk: deleting the wrong partition or EFI entry can leave Windows unbootable. Have Windows recovery media to hand (Chapter 30, *Returning to Windows If Linux Is Not Right for You*).

1. Start Windows. Make **Windows Boot Manager** first in the firmware boot order (Route 1 above).
2. Open **Terminal (Admin)**, type `cmd` and press **Enter** so that the following commands run in Command Prompt rather than PowerShell. List the firmware entries:

```cmd
bcdedit /enum firmware
```

3. Find the entry whose `description` is the Linux one (for example `ubuntu`) and copy its identifier, the code in curly brackets. Then delete it, using your own identifier:

```cmd
bcdedit /delete "{identifier-copied-from-the-list}"
```

4. Optionally remove Linux's files from the ESP. Assign the ESP a temporary drive letter, remove the Linux folder, then remove the letter:

```cmd
mountvol S: /S
rmdir /S S:\EFI\ubuntu
mountvol S: /D
```

The folder name may differ for Mint 27 [VERIFY: Mint 27 stable – ESP folder name]. Never delete `S:\EFI\Microsoft` or `S:\EFI\Boot`.

5. Open **Disk Management**. Identify the Linux partitions by size; they show no drive letter and may be listed as **Primary Partition** with no file system Windows recognises.
6. Right-click each Linux partition and choose **Delete Volume**.
7. Right-click **C:** and choose **Extend Volume** to absorb the unallocated space. This only works if the free space sits directly after C:. If a recovery partition is in the way, leave the space unused or use it for a new data partition.

**Check that it worked:** Windows starts directly, with no GRUB menu, and C: (or a new partition) shows the reclaimed space.

## 11.9 Common mistakes

- **Formatting the ESP during installation.** Windows will no longer boot.
- **Forgetting the BitLocker recovery key.** Get it before you start.
- **Leaving Fast Startup on.** Linux cannot safely write to the Windows partition.
- **Disabling Secure Boot or BitLocker permanently.** Neither is needed for dual boot.
- **Deleting the Linux partition before fixing the boot order.**

## 11.10 Troubleshooting

*Table 11.1 – Dual-boot problems*

| Symptom | Likely cause | What to try |
|---|---|---|
| BitLocker recovery screen | Boot configuration changed | Enter recovery key; resume protection in Windows |
| No Windows in GRUB menu | os-prober disabled | Section 11.5.1 |
| Computer goes straight to Windows | Boot order changed | Section 11.7 |
| Windows partition read-only in Linux | Fast Startup or hibernation | Section 11.2.4; shut Windows down fully |
| `grub rescue>` prompt | Linux partition deleted or moved | Firmware boot menu ▸ Windows Boot Manager; Chapter 29 |

## 11.11 Chapter summary

- Windows and Linux share one EFI System Partition; never format it.
- Before installing: back up, finish updates, secure the BitLocker recovery key, turn off Fast Startup.
- Shrink C: from Windows Disk Management, leaving unallocated space.
- In the Mint 27 beta, dual boot uses manual partitioning: ext4 `/` in the free space, ESP at `/boot/efi` unformatted.
- Edit `/etc/default/grub` and run `sudo update-grub` to change the default and timeout.
- A clock mismatch is a local time versus UTC difference, fixed with `timedatectl`.
- Remove Linux by fixing the boot order first, then deleting partitions.

## 11.12 Practical exercises

1. Check whether Device Encryption or BitLocker is on, and locate your recovery key.
2. Turn off Fast Startup using the Control Panel route.
3. In Disk Management, open **Shrink Volume** on C: and note the maximum shrink offered, then cancel.
4. In a live session, run `lsblk -o NAME,SIZE,FSTYPE,LABEL` and identify your ESP.

## 11.13 Key terminology

- **Dual boot** – two operating systems installed on one computer, chosen at start-up.
- **EFI System Partition (ESP)** – the small FAT32 partition holding boot loaders.
- **GRUB** – Linux Mint's boot loader and boot menu.
- **BitLocker / Device Encryption** – Windows' full-disk encryption.
- **Fast Startup** – Windows' partial-hibernation shutdown mode.
- **Unallocated space** – disk space not belonging to any partition.
- **Mount point** – the folder where a partition appears in Linux, such as `/` or `/boot/efi`.
- **os-prober** – the program GRUB uses to find other operating systems.
- **UTC** – Coordinated Universal Time, the time standard Linux stores in the hardware clock.
- **efibootmgr** – a Linux command for viewing and changing UEFI boot entries.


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


# Part Four – Learning to Live With Linux {.unnumbered .part}



# Chapter 13 – Your First Day With Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Name the main parts of the Cinnamon desktop and say what each one does.
> - Open programs from the Menu and pin favourites to the panel.
> - Use workspaces to organise your windows.
> - Find the Linux Mint equivalent of the Windows tools you use every day.
> - Shut down, restart, log out and lock the computer correctly.
> - Complete four first tasks: connect to Wi-Fi, install updates, check drivers and set up Timeshift.

You have installed Linux Mint and logged in. This chapter is a guided tour. Little of it is difficult, but much of it is *different*. Take it slowly and click around: nothing in this tour can damage your system.

## 13.1 The Welcome Screen

The first window you see is the **Welcome Screen**, with links to first steps, documentation and help. Have a quick look, then close it. You can reopen it later from the Menu by searching for `welcome` [VERIFY: Mint 27 stable – Welcome Screen still present and named].

[SCREENSHOT SS-13-01: The Linux Mint Welcome Screen on first login. Annotate: (1) First Steps section, (2) Documentation/Help links, (3) "Show this dialog at startup" checkbox.]
*Figure 13.1 – The Welcome Screen. Its First Steps section links to several tools covered in this chapter.*

## 13.2 A tour of the Cinnamon desktop

A **desktop environment** is the set of programs that draws your screen: the panel, the menu, the windows and the settings. Linux Mint's flagship desktop is **Cinnamon**, designed to feel familiar to Windows users.

[SCREENSHOT SS-13-02: Full Cinnamon desktop, default wallpaper, no windows open. Annotate: (1) Menu button, (2) pinned launchers, (3) window list, (4) system tray, (5) clock, (6) desktop icons.]
*Figure 13.2 – The Cinnamon desktop: menu bottom left, tray and clock bottom right.*

### The Menu

The **Menu** button sits at the bottom-left corner, where the Windows Start button lives. Click it, or press the **Super** key (the key with the Windows logo). Down the left are favourite programs and the lock, log-out and shutdown buttons; in the middle are categories such as Office, Internet and Administration; on the right are the programs in each category.

The fastest way to use it is to press **Super** and start typing. Type `fire`, and Firefox appears; press **Enter** to open it. This finds settings too: type `display` for display settings.

[SCREENSHOT SS-13-03: Cinnamon Menu with "text" typed in the search box. Annotate: (1) search box, (2) results, (3) favourites column, (4) session buttons.]
*Figure 13.3 – Searching from the Menu is faster than browsing categories.*

> **✔ BEGINNER TIP** — Right-click any program in the Menu for **Add to panel**, **Add to desktop** and **Add to favourites**. This is how you build your own shortcuts.

### The panel and system tray

The strip along the bottom is the **panel**, Cinnamon's taskbar. From left to right: the Menu button; **pinned launchers** that open a program with one click; the **window list**, with a button for each open window; the **system tray**; and the clock, which shows a calendar when clicked. Recent Cinnamon versions combine launchers and window buttons, as Windows 10 and 11 do [VERIFY: Mint 27 stable – default window list applet].

The tray holds **applets** – small programs living in the panel:

- **Network** – choose a Wi-Fi network or check your connection.
- **Sound** – volume, output device (speakers, headphones, HDMI) and media controls.
- **Power** – battery level on laptops.
- **Update Manager** – a shield icon that changes when updates are waiting.
- **Notifications** – recent messages from programs, in case you missed the pop-up.

[SCREENSHOT SS-13-04: System tray close-up with the network applet open, listing nearby Wi-Fi networks. Annotate: (1) network, (2) sound, (3) Update Manager shield, (4) notifications, (5) network list.]
*Figure 13.4 – The system tray. Each icon opens a small menu when clicked.*

Right-click an empty part of the panel and choose **Panel settings** to move it to the top, make it taller, or add applets. Notification behaviour is set in **System Settings ▸ Notifications**.

### Windows and the desktop

Windows behave much as on Windows: minimise, maximise and close buttons at the top right; **Alt**+**Tab** to switch; **Alt**+**F4** to close. Drag a window to the left or right edge to fill half the screen (**tiling**), or to a corner for a quarter.

The desktop shows a few icons such as **Computer** and **Home**. Right-click it to change the background or create a launcher. You can save files here, but keeping them in your Home folders makes backups easier.

> **✔ BEGINNER TIP** — If a window is too tall for a small screen, hold **Alt** and drag anywhere inside it to move it.

## 13.3 Workspaces

A **workspace** is a separate virtual desktop – like having extra monitors without buying any. You might keep email on one workspace and a document on another.

- **Ctrl**+**Alt**+**Right** / **Left** – move to the next or previous workspace.
- **Ctrl**+**Alt**+**Up** – open **Expo**, an overview of all workspaces. Drag windows between them, or click **+** to add one.
- **Ctrl**+**Alt**+**Down** – open **Scale**, showing every window on the current workspace.
- **Shift**+**Ctrl**+**Alt**+**Right** / **Left** – take the current window with you.

[SCREENSHOT SS-13-05: Expo view with two workspaces and the "+" button. Annotate: (1) workspace 1, (2) workspace 2, (3) add-workspace button, (4) window being dragged.]
*Figure 13.5 – Expo shows all your workspaces. Drag a window to move it.*

[DIAGRAM DG-13-01: One physical screen, three virtual desktops labelled "Email & web", "Writing", "Music"; arrows for Ctrl+Alt+Left/Right between them and Ctrl+Alt+Up for the overview.]
*Figure 13.6 – Workspaces are separate desktops sharing one screen.*

You do not have to use workspaces; many people never do. They are simply the tidiest answer to a dozen open windows.

## 13.4 Nemo and System Settings

**Nemo** is the file manager, the equivalent of File Explorer. Open it from the folder icon in the panel. Its sidebar lists your Home folders, USB drives and network locations. Chapter 14 covers it in detail.

[SCREENSHOT SS-13-06: Nemo at the Home folder. Annotate: (1) sidebar, (2) devices section, (3) location bar, (4) file area.]
*Figure 13.7 – Nemo, open at the Home folder.*

**System Settings** combines the Windows Control Panel and Settings app. Search the Menu for `settings`. On day one you may want:

- **Display** – resolution, scaling for high-resolution screens, multiple monitors.
- **Keyboard ▸ Layouts** – check English (UK) is selected; the **£** and **"** keys are a quick test.
- **Power Management** – when the screen dims and the computer sleeps.
- **Themes** and **Backgrounds** – light or dark look, wallpaper (Chapter 27 goes further).

[SCREENSHOT SS-13-07: System Settings main window. Annotate: (1) Appearance, (2) Preferences, (3) Hardware, (4) search box.]
*Figure 13.8 – System Settings replaces the Control Panel and Settings app.*

## 13.5 Shut down, restart, log out and lock

Use the buttons at the bottom of the Menu's favourites column, or press the computer's power button once, which normally shows the shutdown dialog.

- **Lock** – press **Ctrl**+**Alt**+**L**. Recent Cinnamon versions also accept **Super**+**L**, as on Windows [VERIFY: Mint 27 stable – Super+L default].
- **Log out** – closes your programs and returns to the login screen.
- **Suspend** – sleep: low power, quick to resume.
- **Restart** and **Shut down** – as on Windows. Mint has no "fast startup" hybrid shutdown; a shutdown is a full shutdown.

[SCREENSHOT SS-13-08: Session dialog with Suspend, Restart, Cancel and Shut Down buttons. Annotate: each button.]
*Figure 13.9 – The session dialog.*

> **ℹ IMPORTANT** — **Ctrl**+**Alt**+**Delete** does not open Task Manager or a security screen. In Cinnamon it opens the log-out dialog [VERIFY: Mint 27 stable]. To end a frozen program, use **System Monitor** (Section 13.6).

## 13.6 Where has everything gone? Windows to Cinnamon

*Table 13.1 – Windows tools and their Linux Mint equivalents*

| Windows | Linux Mint (Cinnamon) | How to open it |
|---|---|---|
| Start menu | Menu | **Super** key |
| Taskbar | Panel | Bottom of screen |
| File Explorer | Nemo (Files) | Folder icon in panel |
| Control Panel / Settings | System Settings | Menu, search `settings` |
| Task Manager | System Monitor | Menu ▸ Administration |
| Windows Update | Update Manager | Shield icon in tray |
| Microsoft Store | Software Manager | Menu ▸ Administration |
| Device Manager (drivers) | Driver Manager | Menu ▸ Administration |
| System Restore | Timeshift | Menu ▸ Administration |
| Notepad | Text Editor (Xed) | Menu ▸ Accessories |
| Snipping Tool | Screenshot | **Print Screen** key |
| Command Prompt | Terminal | **Ctrl**+**Alt**+**T** |
| Disk Management | Disks | Menu ▸ Accessories |
| Ctrl+Alt+Del screen | Log-out dialog | **Ctrl**+**Alt**+**Delete** |

If a program is not where the table says, press **Super** and type its name [VERIFY: Mint 27 stable – menu locations in Table 13.1].

**System Monitor**'s **Processes** tab works like Task Manager. Right-click a frozen program and choose **End** (asks it to close) or **Kill** (stops it at once, losing unsaved work).

**Print Screen** either saves a picture of the screen to **Pictures** or opens a tool to capture a window or area, depending on version [VERIFY: Mint 27 stable – Print Screen behaviour].

## 13.7 Your first four tasks

### Task 1: Connect to Wi-Fi

1. Click the network icon in the tray. *Nearby networks are listed.*
2. Click your network.
3. Type the password and click **Connect**.

**Check that it worked:** the icon shows signal bars and a web page loads. If no networks appear, see Task 3 and Chapter 29, *Solving Common Linux Problems*.

### Task 2: Run Update Manager

Your installer is weeks or months old, so updates are waiting.

1. Click the shield icon in the tray.
2. If offered a faster local mirror, accept [VERIFY: Mint 27 stable – first-run prompts].
3. Click **Refresh**, then **Install Updates**.
4. Enter your password when asked. *On Linux, your own password is the administrator password.*
5. Restart if told to.

[SCREENSHOT SS-13-09: Update Manager listing updates. Annotate: (1) Refresh, (2) Install Updates, (3) update list.]
*Figure 13.10 – Update Manager listing available updates.*

**Check that it worked:** click **Refresh** again; it should report the system is up to date. Chapter 15 explains updates; Chapter 25 covers update settings.

### Task 3: Check Driver Manager

Most hardware works with drivers built into Linux. NVIDIA graphics and some Wi-Fi adapters work better with an extra driver.

1. Open **Menu ▸ Administration ▸ Driver Manager** and enter your password.
2. If a **recommended** driver is listed, select it and click **Apply Changes**.
3. Restart when prompted.

If it says no extra drivers are needed, everything is already handled.

> **🔒 SECURITY WARNING** — With Secure Boot on, some drivers (notably NVIDIA's) ask you to set a one-time password and confirm it on a blue "MOK management" screen at the next restart. Follow the prompts; do not switch off Secure Boot to avoid this. Chapter 11, *Keeping Windows and Linux Together*, explains MOK enrolment.

[SCREENSHOT SS-13-10: Driver Manager with a recommended NVIDIA driver selected. Annotate: (1) recommended driver, (2) open-source alternative, (3) Apply Changes.]
*Figure 13.11 – Driver Manager offering a recommended graphics driver.*

> **[TESTING PLACEHOLDER HT-13-A]** Driver Manager on Mint 27 with an NVIDIA GPU and Secure Boot enabled: confirm MOK prompt wording and steps. *Author: test on reference hardware. Do not publish this box.*

### Task 4: Set up Timeshift

**Timeshift** takes snapshots of system files so you can roll back a bad update – like System Restore.

1. Open **Menu ▸ Administration ▸ Timeshift**. *A setup wizard starts.*
2. Choose **RSYNC** as the snapshot type.
3. Choose a disk and a schedule (daily, keeping a few, is a sensible start).
4. Leave home folders excluded (the default).
5. Click **Finish**, then **Create** for your first snapshot.

> **⚠ DATA LOSS WARNING** — Timeshift protects the *system*, not your documents and photos. By default it excludes your Home folder. You still need a file backup – see Chapter 26, *Backups and Disaster Recovery*.

## 13.8 Common mistakes

- **Pressing Ctrl+Alt+Delete for a frozen program.** Use System Monitor.
- **Skipping the first updates.** Update before relying on the system.
- **Assuming Timeshift backs up your files.** By default it does not.
- **Switching off Secure Boot to install a driver.** Enrol the key instead.

## 13.9 Troubleshooting

*Table 13.2 – First-day problems*

| Problem | What to do |
|---|---|
| No Wi-Fi networks listed | Check Driver Manager, any Wi-Fi switch or **Fn** key; Chapter 29 |
| Text tiny or huge | **System Settings ▸ Display**, adjust scaling |
| Wrong £, @ or " characters | **Keyboard ▸ Layouts**, add English (UK) |
| Update Manager error | Refresh later; Chapter 29 |
| Black screen after driver install | Chapter 29 |

## 13.10 Chapter summary

- Cinnamon's layout resembles Windows: Menu bottom left, panel along the bottom, tray bottom right.
- Press **Super** and type to find any program or setting.
- Workspaces are extra virtual desktops; **Ctrl**+**Alt**+**Up** shows them.
- Nemo replaces File Explorer; System Settings replaces the Control Panel; System Monitor replaces Task Manager.
- On day one: Wi-Fi, updates, Driver Manager, Timeshift – remembering Timeshift does not protect personal files.

## 13.11 Practical exercises

1. Press **Super**, type `calc`, open Calculator, then add it to the panel.
2. Open Firefox and Text Editor. Move Text Editor to workspace 2, then use **Ctrl**+**Alt**+**Up** to see both.
3. Tile two windows side by side.
4. Find Firefox in System Monitor's Processes tab (do not end it).
5. Lock the screen and log back in.
6. List your five most-used Windows tools and find each one's equivalent in Table 13.1.

## 13.12 Key terminology

- **Applet** – a small program in the panel, such as the network icon.
- **Cinnamon** – Linux Mint's flagship desktop environment.
- **Desktop environment** – the programs providing the menu, panel, windows and settings.
- **Expo** – the overview of all workspaces.
- **Nemo** – Linux Mint's file manager.
- **Panel** – the bar along the screen edge; the taskbar equivalent.
- **Super key** – the key with the Windows logo.
- **Workspace** – a separate virtual desktop.


# Chapter 14 – Understanding Files and Folders

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Find your personal files in your Home folder and explain what each standard folder is for.
> - Describe the Linux folder tree and compare it with the C:\ drive on Windows.
> - Show hidden files and explain what "dot files" are.
> - Read file permissions and make a file executable, both in Nemo and in the terminal.
> - Choose the right filesystem (ext4, NTFS, exFAT or FAT32) for a USB drive.
> - Compress, search for and recover files.

Windows and Linux both store files in folders, but they organise the bigger picture differently. Once you understand the layout, Linux is in some ways simpler: there is one tree, and almost everything you own lives in one place.

## 14.1 Your Home folder

Every user has a **Home folder** at `/home/username` – if your username is `sam`, it is `/home/sam`. It is the equivalent of `C:\Users\Sam` on Windows. Nemo opens here by default and labels it **Home** in the sidebar.

Inside are the familiar folders: **Desktop**, **Documents**, **Downloads**, **Music**, **Pictures**, **Public**, **Templates** and **Videos**.

Two are less familiar:

- **Public** – files you place here can be shared with other users on your network, if you turn on sharing (Chapter 24, *Networking and File Sharing*).
- **Templates** – files here appear under Nemo's right-click **Create New Document** menu. Save a blank letterhead here and you can create a new letter from any folder.

[SCREENSHOT SS-14-01: Nemo showing /home/sam with the standard folders. Annotate: (1) Home in sidebar, (2) Documents, Downloads etc., (3) location bar showing /home/sam, (4) Templates folder.]
*Figure 14.1 – The Home folder. Everything you create normally lives here.*

> **✔ BEGINNER TIP** — The tilde symbol `~` is shorthand for your Home folder. `~/Documents` means `/home/sam/Documents`. You will see it in the terminal and in guides.

As an ordinary user you can create, change and delete anything inside your Home folder. Outside it, most files belong to the system and you need your password to change them. This one rule prevents a great deal of accidental damage.

## 14.2 The Linux folder tree

Windows gives each drive a letter: `C:\` for the system, `D:\` for a second disk, `E:\` for a USB stick. **Linux has no drive letters.** Everything hangs from a single starting point called the **root**, written as a forward slash: `/`. Other disks and USB drives appear as folders somewhere inside that tree. Attaching a disk to a folder like this is called **mounting** it.

[DIAGRAM DG-14-01: Linux filesystem hierarchy as a tree from "/" – branches: /home (→ /home/sam → Documents, Pictures…), /etc, /usr, /var, /tmp, /media (→ /media/sam/USB-STICK), /mnt, /boot, /dev. Side panel: Windows equivalent "C:\ → Users, Windows, Program Files; D:\, E:\".]
*Figure 14.2 – One tree from `/`, compared with Windows drive letters.*

*Table 14.1 – Main Linux folders and rough Windows equivalents*

| Folder | What it holds | Nearest Windows equivalent |
|---|---|---|
| `/` | The root of everything | `C:\` (but for all disks) |
| `/home` | Users' personal folders | `C:\Users` |
| `/etc` | System-wide settings files | Parts of the Registry |
| `/usr` | Installed programs and libraries | `C:\Program Files`, `C:\Windows` |
| `/var` | Changing data: logs, caches | `C:\ProgramData`, log folders |
| `/tmp` | Temporary files, cleared at restart | `%TEMP%` |
| `/media` | USB drives and discs, mounted automatically | Drive letters D:, E: … |
| `/mnt` | Disks mounted manually | No direct equivalent |
| `/boot` | Kernel and boot loader files | Hidden boot files |
| `/dev` | Devices represented as files | Device Manager |

The comparisons are approximate. You do not need to memorise them: day to day, you will rarely leave your Home folder.

> **⚙ TECHNICAL NOTE** — Linux paths use forward slashes (`/home/sam/Documents`), not backslashes. Names are **case-sensitive**: `Report.odt` and `report.odt` are two different files. This catches out Windows users, particularly when typing in the terminal.

## 14.3 Hidden files

A file or folder whose name begins with a full stop – such as `.config` or `.bashrc` – is **hidden**. These "dot files" mostly hold program settings. Your browser profile, for example, lives in a hidden folder in your Home folder.

To show hidden files in Nemo, press **Ctrl**+**H**, or choose **View ▸ Show Hidden Files**. Press **Ctrl**+**H** again to hide them.

[SCREENSHOT SS-14-02: Nemo Home folder with hidden files shown. Annotate: (1) .config folder, (2) .local folder, (3) View menu with Show Hidden Files ticked.]
*Figure 14.3 – Hidden files revealed with **Ctrl**+**H**.*

> **⚠ DATA LOSS WARNING** — Deleting or editing hidden folders such as `.config` or `.local` can erase program settings, saved passwords or email stored locally. Leave them alone unless a guide you trust tells you otherwise – and back them up first.

## 14.4 Permissions: who can do what

Every file and folder on Linux carries **permissions** that say who can read it, change it or run it. This is one reason Linux resists casual damage.

There are three groups of people:

- **Owner** – the user who owns the file (usually whoever created it).
- **Group** – a named set of users that can share access.
- **Others** – everyone else.

And three permissions:

- **Read (r)** – view the contents (for a folder: list what is inside).
- **Write (w)** – change or delete (for a folder: add or remove files).
- **Execute (x)** – run the file as a program (for a folder: open it).

### Viewing permissions in Nemo

1. Right-click a file and choose **Properties**.
2. Click the **Permissions** tab. *You see the owner, group and drop-down lists for each permission.*
3. Look for the checkbox **Allow executing file as program**.

[SCREENSHOT SS-14-03: Nemo Properties ▸ Permissions tab for a downloaded file. Annotate: (1) Owner and access, (2) Group, (3) Others, (4) "Allow executing file as program" checkbox.]
*Figure 14.4 – The Permissions tab in Nemo's Properties window.*

### Viewing permissions in the terminal

Open a terminal (**Ctrl**+**Alt**+**T**) and list a folder in long format:

```bash
ls -l ~/Documents
```

*Example output (yours will differ):*

```text
-rw-r--r-- 1 sam sam  24576 Dec  3 10:15 budget.ods
drwxr-xr-x 2 sam sam   4096 Dec  1 09:02 Letters
```

Read the first column from the left:

- The first character is the type: `-` for a file, `d` for a folder (directory).
- The next nine characters are three sets of `rwx`: owner, group, others. A dash means the permission is missing.

So `budget.ods` is readable and writable by `sam`, and readable only by everyone else. The two `sam` columns show the owner and the group.

[DIAGRAM DG-14-02: Breakdown of "-rw-r--r--" – type character, then owner rw-, group r--, others r--, with labels read/write/execute.]
*Figure 14.5 – Reading a permission string.*

### Why "make executable" exists

On Windows, a file ending `.exe` runs when you double-click it. On Linux, a file runs only if it has the execute permission, whatever its name. Downloaded programs (such as AppImages, Chapter 15) arrive *without* that permission, so a stray download cannot run itself.

To make a file executable, tick **Allow executing file as program** in Nemo, or use `chmod` (change mode):

```bash
chmod +x ~/Downloads/example-program.AppImage
```

`+x` adds execute permission; `-x` removes it.

> **🔒 SECURITY WARNING** — Making a file executable lets it run with your permissions – it could read, change or delete anything in your Home folder. Only do this for files from sources you trust. To undo it, untick the checkbox or run `chmod -x` on the file.

Avoid commands you see online such as `chmod 777`, which gives every user full control. It is almost never the right fix.

## 14.5 USB drives and filesystems

Plug in a USB drive and Mint mounts it automatically under `/media/username/` – for example `/media/sam/BACKUP`. It appears in Nemo's sidebar with an eject button. Always eject before unplugging, so any data still being written is finished.

A **filesystem** is the method a drive uses to organise files. The choice matters when you share a drive between Windows and Linux.

*Table 14.2 – Common filesystems compared*

| Filesystem | Linux | Windows | Largest single file | Best use |
|---|---|---|---|---|
| ext4 | Read/write (default) | Not without extra software | Very large (16 TiB with 4 KiB blocks) [VERIFY: ext4 maximum file size] | Linux system and Linux-only drives |
| NTFS | Read/write | Read/write (native) | Very large | Drives shared with Windows PCs |
| exFAT | Read/write | Read/write | Very large | USB sticks and cards used everywhere, including Macs and cameras |
| FAT32 | Read/write | Read/write | 4 GiB minus 1 byte | Old devices, car stereos, EFI System Partition |

For a USB stick you move between Windows and Linux, exFAT is usually the best choice. Use FAT32 only when a device demands it – its 4 GiB file limit stops large video files. **Menu ▸ Accessories ▸ USB Stick Formatter** and the **Disks** tool can format drives.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the drive. Copy anything you need off it first, and check the drive name twice before clicking **Format**.

> **ℹ IMPORTANT** — If a Windows drive appears read-only or refuses to open, Windows probably left it in a hibernated state through Fast Startup. Turn off Fast Startup in Windows and shut Windows down fully (see Chapter 11, *Keeping Windows and Linux Together*).

## 14.6 Network drives

To open a shared folder on another computer or a NAS (network-attached storage) box:

1. In Nemo, choose **File ▸ Connect to Server**.
2. Enter the address, for example `smb://192.168.1.20/Shared`. **SMB** is the file-sharing system Windows uses.
3. Enter the username and password for the share.

The share appears in the sidebar. Chapter 24 covers network sharing in full.

## 14.7 Compressed files

Mint's **Archive Manager** opens and creates compressed files. Double-click a `.zip`, `.tar.gz` or `.7z` file to browse it, or right-click it and choose **Extract Here**. To create an archive, right-click files and choose **Compress**, then pick a format.

[SCREENSHOT SS-14-04: Nemo right-click menu on a selection of files, showing "Compress…" and the Archive Manager compress dialog with format list. Annotate: (1) Compress, (2) format drop-down, (3) file name.]
*Figure 14.6 – Creating an archive from Nemo.*

- **.zip** – the safest choice for sharing with Windows users.
- **.tar.gz** – common on Linux; a `tar` bundle compressed with gzip.
- **.7z** – good compression; Windows users need 7-Zip or a recent Windows version to open it [VERIFY: Windows 11 native 7z support].

## 14.8 Searching for files

In Nemo, press **Ctrl**+**F** (or click the magnifying glass) and type part of a file name. The search covers the current folder and the folders inside it, so start from Home to search everything you own. You can add filters such as file type or date.

[SCREENSHOT SS-14-05: Nemo search bar in use from Home, with results. Annotate: (1) search box, (2) results with location column, (3) filter options.]
*Figure 14.7 – Searching from the Home folder with **Ctrl**+**F**.*

In the terminal, `find` searches by name:

```bash
find ~ -iname "*invoice*"
```

`~` means start in your Home folder; `-iname` matches the name while ignoring upper and lower case. Some people also install `locate` (provided by the `plocate` package), which searches a pre-built index and is much faster, but it is optional.

## 14.9 Recovering deleted files

Files you delete in Nemo go to the **Trash**, Linux's Recycle Bin. Open **Trash** in Nemo's sidebar, select the file and click **Restore**.

Files deleted with **Shift**+**Delete**, deleted in the terminal with `rm`, or deleted from many USB drives *skip the Trash*. Getting them back is difficult and often impossible.

> **⚠ DATA LOSS WARNING** — If you have deleted something important outside the Trash, **stop using that disk immediately**. Every new file written may overwrite the lost data. Shut down if the lost file was on your main disk.

> **⛭ ADVANCED PROCEDURE** — **TestDisk** (recovers lost partitions) and **PhotoRec** (recovers individual files by scanning raw data) are free tools in the `testdisk` package. Prerequisite: a second drive to save recovered files to – never recover onto the same disk. Risk: misusing TestDisk's partition-writing options can make matters worse. PhotoRec recovers files without their original names, so expect sorting work.

On solid-state drives (SSDs), recovery is unlikely to succeed. SSDs use a feature called **TRIM** to tell the drive which blocks are free, and the drive soon wipes them. The real answer is a backup (Chapter 26, *Backups and Disaster Recovery*).

## 14.10 Common mistakes

- **Looking for a C: drive.** Your files are in `/home/username`.
- **Ignoring case.** `Photos` and `photos` are different folders.
- **Using `chmod 777` to fix an error.** It weakens security and rarely fixes the real problem.
- **Formatting a shared stick as ext4.** Windows cannot read it; use exFAT.
- **Unplugging without ejecting.** You can lose or corrupt files.
- **Counting on undelete.** Back up instead.

## 14.11 Troubleshooting

*Table 14.3 – File and folder problems*

| Problem | What to do |
|---|---|
| Downloaded program will not run | Make it executable (Section 14.4) |
| Windows drive read-only | Disable Windows Fast Startup; shut Windows down fully |
| "Permission denied" outside Home | System file – needs administrator rights; ask whether you really need to change it |
| USB drive not appearing | Try another port; check **Disks**; Chapter 29 |
| Can't find a settings folder | Press **Ctrl**+**H** to show hidden files |

## 14.12 Chapter summary

- Your files live in `/home/username`; `~` is shorthand for it.
- Linux has one folder tree starting at `/`, with no drive letters. Other drives are mounted as folders, USB drives under `/media/username`.
- Names starting with a full stop are hidden; **Ctrl**+**H** shows them.
- Permissions control reading, writing and executing for owner, group and others. Programs need execute permission to run.
- Use exFAT for drives shared with Windows; ext4 for Linux-only drives.
- The Trash is your safety net; outside it, recovery is hard, and on SSDs, unlikely.

## 14.13 Practical exercises

1. **Explore Home.** Open Nemo, type `/` in the location bar (**Ctrl**+**L**), then click back to Home. Note how Home sits inside `/home`.
2. **Hidden files.** Press **Ctrl**+**H** in Home, find `.config`, then hide them again.
3. **Permissions.** Create a practice folder called `Practice` in Home. Create a text file in it. Run `ls -l ~/Practice` and read the permissions.
4. **Make executable.** Tick **Allow executing file as program** on your practice file in Nemo. Run `ls -l ~/Practice` again and spot the `x`. Then untick it.
5. **Archive.** Compress the `Practice` folder as a `.zip`, and extract the zip into your Downloads folder. Then delete the extracted copy and restore it from the Trash.
6. **Search.** Use `find ~ -iname "*practice*"` and compare with a Nemo search.

## 14.14 Key terminology

- **exFAT** – a filesystem readable and writable by Windows, macOS and Linux, with no 4 GiB file limit.
- **ext4** – Linux Mint's default filesystem.
- **Hidden file** – a file whose name starts with a full stop.
- **Home folder** – your personal folder, `/home/username`.
- **Mount** – to attach a drive to a folder in the tree so its files can be used.
- **Permissions** – rules controlling read, write and execute access.
- **Root (`/`)** – the top of the Linux folder tree. (Not the same as the root *user*, covered in Chapter 21.)
- **TRIM** – an SSD feature that clears deleted blocks, making recovery unlikely.


# Chapter 15 – Installing and Removing Software

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what repositories and package managers are, and why Linux uses them.
> - Install and remove programs with Software Manager.
> - Use the basic APT and Flatpak commands in the terminal.
> - Run an AppImage and install a vendor's `.deb` package safely.
> - Judge the risks of third-party repositories, PPAs and install scripts.
> - Choose the right package format for a given program.

On Windows, you usually install software by searching the web, downloading an installer and clicking **Next** several times. Each program then updates itself – or doesn't. Linux works differently, and once the idea clicks, most people find it safer and tidier.

## 15.1 Repositories and package managers

A **package** is a program bundled in a standard format, along with information about what else it needs. A **repository** is an online library of packages, checked and digitally signed by the people who maintain it. A **package manager** is the tool that downloads packages from repositories, installs them and keeps them updated.

[DIAGRAM DG-15-01: Repository model – online repositories (Ubuntu, Linux Mint, Flathub) → signed packages → package manager (APT / Flatpak) on your PC → front ends: Software Manager, Update Manager, terminal. Contrast panel: Windows model with many separate websites and installers, each updating itself.]
*Figure 15.1 – Linux installs software from signed repositories, not scattered websites.*

The advantages:

- **One trusted source.** You are not hunting for the genuine download among look-alike sites.
- **One update tool.** Update Manager updates the system *and* your programs together.
- **Clean removal.** Uninstalling removes the program's files properly.

The limitation: if a program is not in a repository, you have to fetch it some other way – and that is where most problems start.

Linux Mint uses two main package systems:

- **APT** with `.deb` packages, from the Ubuntu and Linux Mint repositories. These are "system packages", shared with the operating system.
- **Flatpak**, with packages mainly from **Flathub**, a large repository of desktop apps that run in a **sandbox** (a fenced-off area with limited access to the rest of the system).

### Dependencies, simply put

Most programs rely on shared building blocks called **libraries** – code for drawing windows, playing sound or reading images. A program's **dependencies** are the libraries it needs. When you install a program with APT, the package manager works out its dependencies and installs those too. When you remove the program, the libraries nothing else needs can be cleared away later (Section 15.4).

Flatpak takes a different approach: apps bring a shared "runtime" of libraries with them. This uses more disk space but makes apps less dependent on your exact Mint version.

## 15.2 Software Manager

**Software Manager** is the easiest way to install programs – the equivalent of the Microsoft Store, without the account.

### Install a program

Prerequisite: an internet connection.

1. Open **Menu ▸ Administration ▸ Software Manager**.
2. Type the program's name, such as `gimp`, in the search box at the top.
3. Click the result you want. *A page opens with a description, screenshots and reviews.*
4. Check which version is offered (see below).
5. Click **Install** and enter your password.

**Check that it worked:** the button changes to **Launch** and **Remove**, and the program appears in the Menu.

[SCREENSHOT SS-15-01: Software Manager home page. Annotate: (1) search box, (2) categories, (3) featured apps.]
*Figure 15.2 – Software Manager's home page.*

[SCREENSHOT SS-15-02: Software Manager app page for GIMP showing the package-source selector with "System Package" and "Flathub" options. Annotate: (1) Install button, (2) source drop-down, (3) version number, (4) size.]
*Figure 15.3 – Choosing between the system package and the Flatpak version of a program.*

### System package or Flatpak?

Many programs are offered in both forms. Software Manager shows which is which and lets you choose [VERIFY: Mint 27 stable – exact labels on the source selector].

- **System package** – from the Mint/Ubuntu repositories. Integrates closely with the system, but may be an older version, as these are frozen for stability.
- **Flatpak (Flathub)** – often newer, sandboxed, and updated by the developer. Takes more disk space the first time.

As a rule of thumb, choose the system package for small utilities and the Flatpak for apps where you want the latest features, such as photo editors or video tools.

> **🔒 SECURITY WARNING** — On Flathub, look for the **verified** badge, which means the app is published by its original developer or an approved representative. Unverified apps are packaged by volunteers; most are fine, but you are trusting the packager as well as the developer. Mint may hide unverified Flatpaks by default [VERIFY: Mint 27 stable – unverified Flatpak setting]; showing them is a deliberate choice you can reverse in Software Manager's preferences.

### Remove a program

1. Search for the program in Software Manager (installed programs show a tick).
2. Click **Remove** and enter your password.

Alternatively, right-click the program in the Menu and choose **Uninstall**.

## 15.3 Update Manager

Update Manager (Chapter 13) updates both the system and APT-installed programs. Recent Mint versions also update Flatpak apps from Update Manager [VERIFY: Mint 27 stable]. One tool, one click – compare with Windows, where every program has its own updater.

[SCREENSHOT SS-15-03: Update Manager listing both system package updates and Flatpak updates. Annotate: (1) package updates, (2) Flatpak updates, (3) Install Updates.]
*Figure 15.4 – Update Manager handles system packages and Flatpaks together.*

Programs installed from AppImages, or from a vendor's `.deb` that did not add a repository, are *not* updated this way. Keep a note of them.

## 15.4 APT in the terminal

APT (Advanced Package Tool) is the command-line package manager underneath Software Manager. You do not need it, but many online guides use it, and it is quick. Open a terminal with **Ctrl**+**Alt**+**T**.

`sudo` runs a command with administrator rights; it asks for your password. Nothing appears as you type the password – that is normal.

*Table 15.1 – Essential APT commands*

| Task | Command | Needs password? |
|---|---|---|
| Refresh the list of available packages | `sudo apt update` | Yes |
| Install all available updates | `sudo apt upgrade` | Yes |
| Search for a package | `apt search keyword` | No |
| Show details of a package | `apt show package` | No |
| Install a package | `sudo apt install package` | Yes |
| Remove a package | `sudo apt remove package` | Yes |
| Remove no-longer-needed dependencies | `sudo apt autoremove` | Yes |

For example, to install the text editor Geany:

```bash
sudo apt update
sudo apt install geany
```

APT lists what it will install and asks `Do you want to continue? [Y/n]`. Press **Y** then **Enter**.

> **⚠ DATA LOSS WARNING** — Read the list APT shows before pressing **Y**, especially for `remove` and `autoremove`. If it proposes removing many packages, or anything with `mint-meta`, `cinnamon` or `desktop` in its name, press **N**. Removing core packages can leave you without a desktop.

`apt update` only refreshes the catalogue; it installs nothing. `apt upgrade` installs the updates. Day to day, Update Manager does both for you.

## 15.5 Flatpak in the terminal

Flatpak apps are identified by a reverse-domain ID, such as `org.gimp.GIMP` or `org.videolan.VLC`. You can find the ID on the app's Flathub page or with `flatpak search`.

```bash
flatpak search vlc
flatpak install flathub org.videolan.VLC
flatpak list
flatpak update
flatpak uninstall org.videolan.VLC
flatpak uninstall --unused
```

In order, these: search Flathub; install VLC from Flathub; list installed Flatpaks; update all Flatpaks; uninstall VLC; and remove runtimes no app uses any more, which can free a lot of space.

### Sandboxing and Flatseal

Flatpak apps run in a sandbox. Each app declares what it needs – your Home folder, the network, the microphone – when it is packaged. Occasionally a sandbox causes a puzzle, for example an app that cannot see files on a second drive.

**Flatseal** (Flathub ID `com.github.tchx84.Flatseal`) is a graphical tool for viewing and changing each app's permissions.

[SCREENSHOT SS-15-04: Flatseal showing permissions for an app, with Filesystem section highlighted. Annotate: (1) app list, (2) filesystem permissions, (3) reset button.]
*Figure 15.5 – Flatseal displays and adjusts each Flatpak app's permissions.*

> **🔒 SECURITY WARNING** — Granting an app access to "All system files" or "All user files" removes much of the sandbox's protection. Give the narrowest access that solves the problem – one folder rather than everything – and use Flatseal's reset button to restore the defaults if you change your mind.

## 15.6 AppImages

An **AppImage** is a whole program in a single file. There is nothing to install: download it, make it executable and run it. Some developers offer only this format.

1. Download the `.AppImage` file from the developer's official website.
2. In Nemo, right-click it, choose **Properties ▸ Permissions** and tick **Allow executing file as program** (see Chapter 14, *Understanding Files and Folders*).
3. Double-click it to run.

Or in the terminal:

```bash
chmod +x ~/Downloads/Example-1.0-x86_64.AppImage
~/Downloads/Example-1.0-x86_64.AppImage
```

Keep AppImages in a folder such as `~/Applications` so you can find them. To remove one, delete the file.

Some older AppImages need the FUSE 2 library, which may not be installed by default [VERIFY: Mint 27 stable – FUSE 2 package name and default].

Limitations to understand:

- **No automatic updates** in most cases. You must check the developer's site yourself.
- **No repository checking.** You are trusting the website you downloaded from.
- **No Menu entry** unless you create one.

## 15.7 Vendor .deb packages

Some companies – Google Chrome, Zoom, Steam, Spotify and others – offer a `.deb` package on their website. To install one:

1. Download the `.deb` from the vendor's official site.
2. Double-click it in Nemo. *Mint's package installer opens and lists the package details* [VERIFY: Mint 27 stable – name of the default .deb installer; GDebi was used in older releases].
3. Click **Install Package** and enter your password.

Or in the terminal (the `./` tells APT this is a local file, and it will fetch any dependencies):

```bash
sudo apt install ./google-chrome-stable_current_amd64.deb
```

[SCREENSHOT SS-15-05: Mint package installer window for a downloaded .deb, showing package name, version and install button. Annotate: (1) package name and publisher, (2) Install button, (3) details/dependencies.]
*Figure 15.6 – Installing a vendor's `.deb` file.*

Some vendor packages, including Chrome, quietly add the vendor's own repository so the program updates through Update Manager. That is convenient, but it means you now trust that vendor to supply updates to your system. You can see and remove such repositories in Software Sources (Section 15.8).

> **🔒 SECURITY WARNING** — A `.deb` package runs installation scripts with full administrator rights. Install only from the vendor's official website, never from a download mirror or file-sharing site.

## 15.8 Official and third-party repositories

Your system trusts a small set of official repositories: Linux Mint's and Ubuntu's. You can add others, such as a vendor's repository or a **PPA** (Personal Package Archive) – a repository hosted on Ubuntu's Launchpad service, often run by a single developer.

Open **Menu ▸ Administration ▸ Software Sources** to see them. The **PPAs** and **Additional repositories** tabs list anything you or a vendor has added.

[SCREENSHOT SS-15-06: Software Sources window with the Additional repositories tab showing a vendor repository. Annotate: (1) Official repositories tab, (2) PPAs tab, (3) Additional repositories tab, (4) remove/disable button.]
*Figure 15.7 – Software Sources lists every repository your system trusts.*

The risks of third-party repositories:

- **Trust.** Packages are not reviewed by Mint or Ubuntu.
- **Breakage.** A PPA can replace core system libraries and cause conflicts, especially at upgrade time.
- **Abandonment.** Many PPAs stop being maintained, then produce errors in Update Manager.

Prefer, in order: the official repositories, Flathub (verified), the vendor's official repository or `.deb`, and only then a PPA – and only one recommended by the project itself. Remove PPAs you no longer need; Software Sources can also tidy up leftover packages from removed PPAs ("foreign packages") [VERIFY: Mint 27 stable – Maintenance tab].

## 15.9 What about Snap?

**Snap** is another sandboxed format, developed by Canonical, the company behind Ubuntu. Linux Mint disables it by default, because the Snap Store is controlled by a single company and Snap installed itself in the background on Ubuntu. Flatpak covers most of the same ground.

> **⛭ ADVANCED PROCEDURE** — If a program you need is available only as a Snap, Mint allows Snap to be enabled by removing a blocking file (`/etc/apt/preferences.d/nosnap.pref`) and installing the `snapd` package. Prerequisite: comfort with the terminal. Risk: you are adding a second sandbox system with its own background service and updates. Check Mint's current documentation first [VERIFY: Mint 27 stable – Snap still disabled and same method].

## 15.10 Untrusted sources and install scripts

Some websites tell you to install software by pasting a command like this:

```text
curl -sSL https://example.com/install.sh | sudo bash
```

This downloads a script and runs it immediately with full administrator rights, without you seeing it. If the website is compromised, or you have copied a command from a lookalike page, it can do anything to your system.

> **🔒 SECURITY WARNING** — Do not paste `curl … | sudo bash` (or `wget … | sudo sh`) commands from forums, videos or random websites. If an official vendor genuinely requires an install script, download it, read it, and run it only if you understand what it does. Linux is not immune to malware (Chapter 25, *Security, Privacy and System Updates*).

## 15.11 Comparing the formats

*Table 15.2 – Software formats on Linux Mint*

| Format | Where from | Updates | Sandbox | Best for |
|---|---|---|---|---|
| System package (APT) | Mint/Ubuntu repositories | Update Manager | No | Most utilities and system tools |
| Flatpak | Flathub (look for verified) | Update Manager / `flatpak update` | Yes | Up-to-date desktop apps |
| AppImage | Developer's website | Usually manual | No | Programs offered only this way |
| Vendor `.deb` | Vendor's website | Only if it adds a repository | No | Chrome, Zoom and similar |
| PPA | Launchpad | Update Manager | No | Last resort, project-recommended only |
| Snap | Snap Store | Automatic | Yes | Disabled in Mint by default |

## 15.12 Common mistakes

- **Downloading from search-engine adverts.** Use Software Manager or the vendor's official site.
- **Pressing Y without reading.** APT tells you what it will remove.
- **Collecting PPAs.** Each one is a risk at upgrade time.
- **Forgetting AppImages need manual updates.**
- **Pasting install scripts from the web.**

## 15.13 Troubleshooting

*Table 15.3 – Software problems*

| Problem | What to do |
|---|---|
| "Unable to locate package" | Run `sudo apt update`; check spelling with `apt search` |
| "Could not get lock" | Another update is running; wait for Update Manager to finish |
| AppImage does nothing when double-clicked | Make it executable; run it from a terminal to see errors |
| Flatpak app can't see a folder | Adjust its filesystem permission in Flatseal |
| Update Manager error about a PPA | Disable or remove the PPA in Software Sources; Chapter 29 |

## 15.14 Chapter summary

- Linux installs software from signed repositories through a package manager.
- Software Manager is the easy route; check whether you are installing a system package or a Flatpak.
- APT and Flatpak commands do the same jobs from the terminal.
- AppImages and vendor `.deb` files are useful but are your responsibility to trust and update.
- Third-party repositories, PPAs and install scripts carry real risk; prefer official sources.

## 15.15 Practical exercises

1. Install **Geany** from Software Manager, launch it, then remove it.
2. Install it again with `sudo apt install geany`, then remove it with `sudo apt remove geany` and run `sudo apt autoremove`, reading the list before confirming.
3. Run `flatpak list` and identify which of your apps are Flatpaks.
4. Install **Flatseal** and look at the permissions of one Flatpak app without changing them.
5. Open Software Sources and write down every repository listed under PPAs and Additional repositories.

## 15.16 Key terminology

- **APT** – the package manager for `.deb` packages on Mint and Ubuntu.
- **AppImage** – a self-contained program in one file.
- **Dependency** – a library or package another program needs.
- **Flatpak** – a sandboxed package format; Flathub is its main repository.
- **Package** – a program bundled for installation by a package manager.
- **PPA** – Personal Package Archive; a third-party repository on Launchpad.
- **Repository** – a signed online library of packages.
- **Sandbox** – a restricted area limiting what an app can access.
- **sudo** – runs a command with administrator rights.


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


# Chapter 17 – Browsing, Email and Online Services

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Install Firefox, Google Chrome or Microsoft Edge on Linux Mint
> - Set up Thunderbird for Gmail, Outlook.com and other email accounts
> - Use Microsoft 365 and Google Workspace in a browser, and know what the free web versions cannot do
> - Connect cloud storage such as Google Drive, Dropbox, OneDrive and Nextcloud
> - Join video calls and manage webcam and microphone permissions
> - Use a password manager and synchronise your browser between computers

Email, banking, shopping, streaming and office documents mostly live on the web, and the web does not care which operating system you run. This is the main reason a move to Linux is easier now than it was ten years ago. A few services still assume Windows or macOS, though, and this chapter shows you where.

## 17.1 Choosing a web browser

Linux Mint comes with **Firefox**, made by the non-profit Mozilla Foundation. It updates through Update Manager like the rest of your system. The other main browsers are available too.

*Table 17.1 – Web browsers on Linux Mint*

| Browser | Where to get it | How it updates |
|---|---|---|
| Firefox | Pre-installed | Update Manager |
| Google Chrome | `.deb` from google.com/chrome | Update Manager (adds Google's repository) |
| Microsoft Edge | `.deb` from microsoft.com/edge | Update Manager (adds Microsoft's repository) |
| Chromium | Software Manager (Flatpak) | Software Manager |

[SCREENSHOT SS-17-01: Linux Mint desktop with Firefox open. Annotate: (1) Firefox icon on the panel, (2) address bar, (3) menu button.]
*Figure 17.1 – Firefox is ready to use as soon as Linux Mint is installed.*

### Installing Google Chrome or Microsoft Edge

Neither is in Software Manager; each vendor supplies a `.deb` package (see Chapter 15, *Installing and Removing Software*).

1. In Firefox, go to `google.com/chrome` (or `microsoft.com/edge`).
2. Download the Linux **.deb** version for Debian/Ubuntu. [VERIFY: download page wording, December 2026]
3. Open **Downloads** and double-click the `.deb` file. *A package installer window opens.*
4. Click **Install Package** and enter your administrator password.
5. Open the browser from **Menu ▸ Internet**.

**Check that it worked:** open **Menu ▸ Administration ▸ Software Sources ▸ Additional repositories**. You should see the vendor's repository, which is how the browser receives updates.

> **🔒 SECURITY WARNING** — Adding a vendor's repository means trusting that vendor to install software with administrator rights. Only download from the vendor's own website. To withdraw that trust, uninstall the browser and remove its entry in **Software Sources ▸ Additional repositories**.

[SCREENSHOT SS-17-02: Package installer window for the google-chrome-stable .deb. Annotate: (1) package name, (2) Install Package button.]
*Figure 17.2 – Installing Chrome from Google's package.*

Edge is a sensible choice if you rely on Microsoft 365 and want your Windows favourites and passwords to follow you.

> **✔ BEGINNER TIP** — Pick one main browser and, at most, one backup for awkward sites. Every extra browser is another program to update and another place storing passwords.

## 17.2 Email with Thunderbird

Linux Mint includes **Thunderbird**, Mozilla's email program. It does the job of the Outlook desktop app: mail, calendar and contacts in one place.

You may see two methods offered:

- **IMAP** keeps mail on the provider's server and synchronises every device.
- **POP** downloads mail to one computer and usually removes it from the server.

Choose IMAP unless you have a specific reason not to. Nothing then lives only on one machine.

[DIAGRAM DG-17-01: IMAP vs POP – left: server with phone, laptop and webmail showing the same folders; right: server sending messages to one laptop, phone inbox empty.]
*Figure 17.3 – IMAP keeps every device in step; POP moves mail to one computer.*

### Adding a Gmail or Outlook.com account

Prerequisites: your email address, password and phone (for two-step verification).

1. Open **Menu ▸ Internet ▸ Thunderbird Mail**. *The account setup screen appears.*
2. Enter your name, email address and password, then click **Continue**.
3. Thunderbird detects the settings. For Gmail and Outlook.com it selects IMAP and **OAuth2** sign-in. [VERIFY: Thunderbird version in Mint 27 and current Outlook.com behaviour]
4. Click **Done**. *A Google or Microsoft sign-in window appears.*
5. Sign in, approve any two-step prompt and allow access.

**Check that it worked:** your folders appear on the left and recent mail loads. Send yourself a test message.

**OAuth2** means you sign in on the provider's own page and Thunderbird receives a limited access token rather than storing your password. Older advice about "app passwords" is often out of date.

[SCREENSHOT SS-17-03: Thunderbird account setup for a Gmail address. Annotate: (1) IMAP selected, (2) OAuth2 authentication, (3) Done button.]
*Figure 17.4 – Thunderbird detects the right settings for large providers.*

For other providers, click **Configure manually** if detection fails and enter the server details from your provider's help pages.

> **ℹ IMPORTANT** — Thunderbird does not read Outlook `.pst` files directly. If old mail exists only in a `.pst` file, connect Outlook on Windows to an IMAP account and let it upload the mail before you switch (see Chapter 6, *Backing Up Everything Before You Begin*).

### Webmail and web apps

Gmail and Outlook on the web work fully in any modern browser. Mint's **Web Apps** tool (**Menu ▸ Internet ▸ Web Apps**) gives a website its own window and menu entry, which suits webmail well.

[SCREENSHOT SS-17-04: Web Apps creating an entry for Outlook on the web. Annotate: (1) name, (2) address, (3) browser choice.]
*Figure 17.5 – A web app gives a website its own menu entry.*

## 17.3 Microsoft 365 and Google Workspace

There is no desktop Microsoft Office for Linux. Besides LibreOffice (Chapter 18, *Office Work, Education and Productivity*), you can use **Microsoft 365 for the web**: Word, Excel, PowerPoint, Outlook and OneDrive in a browser. A free version comes with a Microsoft account, and paid plans include it. Sign in at `microsoft365.com`. [VERIFY: current Microsoft 365 web address]

The web apps are the most faithful way to edit Word and Excel files on Linux, but they are not the desktop programs:

- Excel VBA macros do not run.
- Some advanced features (complex mail merge, some add-ins, detailed layout) are missing or simplified.
- You need an internet connection.
- The free tier has limited OneDrive storage.

**Google Workspace** (Docs, Sheets, Slides, Drive) is web-based, so it works on Linux exactly as on Windows.

> **✔ BEGINNER TIP** — If you have a work Microsoft 365 account, check that your organisation allows browser sign-in from personal devices before you switch.

## 17.4 Cloud storage

Cloud storage is the weakest area for Linux.

*Table 17.2 – Cloud storage on Linux Mint (December 2026)*

| Service | Official Linux app? | Practical option |
|---|---|---|
| Google Drive | No | Browser, or Online Accounts in the file manager [VERIFY: see below] |
| Dropbox | Yes | Dropbox client from dropbox.com |
| OneDrive | No | Browser at onedrive.com |
| Nextcloud | Yes | Nextcloud desktop client (Software Manager or Flatpak) |

Mint's **Online Accounts** tool can connect a Google account so that, where supported, Google Drive appears in the Nemo file manager. [VERIFY: Google Drive support in Online Accounts and Nemo on Mint 27 – upstream support has been in doubt] This is a live connection, not an offline copy: files need internet access and large folders are slow.

[SCREENSHOT SS-17-05: Online Accounts with Google selected, and Nemo showing Google Drive in the side bar. Annotate: (1) Google account, (2) Files option, (3) Drive in Nemo.]
*Figure 17.6 – Connecting Google Drive through Online Accounts.*

Microsoft offers no OneDrive client for Linux. Third-party tools such as `rclone` and the open-source `onedrive` client can synchronise files, but Microsoft does not support them.

> **⚠ DATA LOSS WARNING** — A misconfigured sync tool can delete files both locally and in the cloud. Back up your files first (see Chapter 26, *Backups and Disaster Recovery*) and test on a small, unimportant folder.

## 17.5 Video calls

- **Zoom** has a native Linux app (`.deb` from zoom.us, or Flatpak).
- **Microsoft Teams** has no native Linux app; use Edge or Chrome at `teams.microsoft.com`.
- **Google Meet** runs in any modern browser.

The first time a site wants your camera or microphone, the browser asks. Click **Allow**. If you blocked it by mistake, click the camera or padlock icon in the address bar.

[SCREENSHOT SS-17-06: Browser camera and microphone permission prompt. Annotate: (1) device chosen, (2) Allow button, (3) icon to change it later.]
*Figure 17.7 – The browser asks before a site can use your camera.*

Screen sharing can fail in the optional Wayland session. If it does, log out and choose the standard (X11) session.

> **[TESTING PLACEHOLDER HT-17-1]** Video-call test on Mint 27 Cinnamon (X11 and Wayland): Zoom app, Teams in Edge and Firefox, Meet in Firefox — camera, microphone, screen sharing, background blur. *Author: record results on the reference laptop. Do not publish this box.*

## 17.6 Password managers and browser sync

A **password manager** keeps your passwords in an encrypted vault behind one master password. All of these work on Linux:

- **Bitwarden** – free and paid; desktop app (Flathub) and browser extensions.
- **1Password** – paid; official Linux app and extensions.
- **KeePassXC** – free, open-source, stores the vault as a local file; in Software Manager.

Browser sign-in copies bookmarks, history and saved passwords between computers: a Mozilla account in Firefox, a Google account in Chrome, a Microsoft account in Edge. Sign in on Windows first, let it sync, then sign in on Linux.

> **🔒 SECURITY WARNING** — Browser sync stores your passwords with that company. Turn on two-step verification for the account first, or untick passwords in the sync settings and use a separate password manager.

## 17.7 Streaming

Netflix, Disney+, Prime Video and similar services protect content with **DRM** (Digital Rights Management). Firefox and Chrome include **Widevine**, the DRM component these services use, so they generally play on Linux. In Firefox, make sure **Settings ▸ General ▸ Play DRM-controlled content** is ticked.

Some services limit picture quality in Linux browsers, often to HD rather than Full HD or 4K. [VERIFY: current Netflix and Prime Video resolution limits on Linux]

> **[TESTING PLACEHOLDER HT-17-2]** Streaming test on Mint 27: Netflix, Prime Video, Disney+ and BBC iPlayer in Firefox and Chrome — record playback and maximum resolution shown in each service's statistics overlay. *Author: insert results. Do not publish this box.*

## 17.8 Common mistakes

- Downloading Chrome or Edge from anywhere but the vendor's site.
- Choosing POP for an account you also read on your phone.
- Waiting for an official OneDrive app that does not exist.
- Clicking **Block** on the camera prompt, then assuming the webcam is faulty.
- Syncing passwords without two-step verification.

## 17.9 Troubleshooting

*Table 17.3 – Quick fixes for online services*

| Problem | What to try |
|---|---|
| Thunderbird keeps asking for a password | **Account Settings ▸ Server Settings ▸ Authentication method**: choose **OAuth2** |
| Site says browser unsupported | Try Chrome or Edge |
| Streaming site shows a DRM error | Enable **Play DRM-controlled content** |
| No camera in a call | Allow the camera via the address-bar icon |
| Screen share is black | Use the X11 session |

For webcam and microphone hardware faults, see Chapter 29, *Solving Common Linux Problems*.

## 17.10 Chapter summary

The web is where Linux compatibility is strongest. Firefox is ready from day one; Chrome and Edge install from vendor packages and update automatically. Thunderbird handles Gmail and Outlook.com with OAuth2, and webmail works anywhere. Microsoft 365 and Google Workspace run in the browser, though the free Office web apps lack some desktop features and macros. Cloud storage is weakest: Dropbox and Nextcloud have Linux apps, Google Drive and OneDrive rely on the browser or third-party tools. Zoom is native; Teams and Meet run in a browser. Password managers and browser sync carry your logins across.

## 17.11 Practical exercises

1. **Bookmarks.** Sign in to browser sync on Windows, then on Linux, and confirm three bookmarks appear.
2. **Email.** Add your main account to Thunderbird using IMAP and send yourself a test message.
3. **Web office.** Open a Word file from OneDrive in Word for the web, edit it and download a copy.
4. **Video call.** Join Zoom's test meeting at `zoom.us/test` and check your camera and microphone.
5. **Web app.** Create a Web Apps entry for a site you use daily.

## 17.12 Key terminology

- **DRM** – technology restricting how protected content can be played or copied.
- **IMAP** – email method that keeps messages on the server, synchronised across devices.
- **OAuth2** – sign-in method where the app receives a limited token instead of your password.
- **POP** – older email method that downloads messages to one device.
- **Password manager** – application storing passwords in an encrypted vault.
- **Repository** – online source of software packages your system checks for updates.
- **Web app** – a website given its own window and menu entry.
- **Widevine** – DRM component used by most streaming services in Firefox and Chrome.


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


# Chapter 19 – Photographs, Music and Video

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Install the multimedia codecs Linux Mint needs to play common audio and video formats
> - Import photographs from a camera, Android phone or iPhone, and organise them
> - Choose suitable applications for editing photos, including RAW camera files
> - Play music and video, and use streaming services such as Spotify
> - Record audio, record your screen and test your webcam
> - Understand the realistic options and limits for video editing on Linux

Linux Mint is well equipped for everyday photos, music and video, and several free applications are good enough for professional work. The gaps are in commercial creative software: Adobe Photoshop, Lightroom and Premiere Pro do not run on Linux, and the alternatives work differently.

## 19.1 Multimedia codecs

A **codec** (short for coder-decoder) is the software that turns a compressed file, such as an MP4 video or an MP3 song, into pictures and sound. Some popular formats are covered by **patents**: legal rights that require a licence fee in some countries. Because of this, Linux Mint does not install every codec automatically. It offers them as a one-click option instead.

In plain English: the codecs are free to download, but Mint leaves the decision to you because the legal position varies by country. Home users routinely install them; businesses with legal concerns should take their own advice.

You may already have them. The Mint installer offers a checkbox to install multimedia codecs [VERIFY: Mint 27 live-installer codec option]. If you did not tick it:

1. Open the **Welcome Screen** (**Menu ▸ Administration ▸ Welcome Screen**) and go to **First Steps**, or open **Menu ▸ Sound & Video ▸ Install Multimedia Codecs**. [VERIFY: Mint 27 stable – codec installer location]
2. Click **Install** and enter your administrator password.
3. Wait for the download to finish, then restart any open media players.

The terminal alternative installs the same package:

```bash
sudo apt update
sudo apt install mint-meta-codecs
```

**Check that it worked:** double-click an MP4 video or MP3 file. It should play without a "missing plug-in" message.

[SCREENSHOT SS-19-01: Welcome Screen, First Steps page, with the Multimedia Codecs section and Install button. Annotate: (1) Multimedia Codecs section, (2) Install button.]
*Figure 19.1 – Installing multimedia codecs from the Welcome Screen.*

## 19.2 Importing photos from cameras and phones

### Cameras and memory cards

Most cameras appear as a drive over USB, or insert the memory card into a card reader. Open it in the Nemo file manager and copy the `DCIM` folder to **Pictures**.

### Android phones

Android phones connect using **MTP** (Media Transfer Protocol).

1. Connect the phone with a USB cable that supports data, not only charging.
2. Unlock the phone. In the USB notification, choose **File transfer** (the wording varies by phone maker).
3. The phone appears in Nemo's side bar. Open `Internal storage ▸ DCIM ▸ Camera` and copy the photos.

MTP is slow with thousands of files, so copy in batches.

### iPhones

iPhones are supported through a set of open-source tools called **libimobiledevice**, which Mint includes. Connect the iPhone, unlock it and tap **Trust** when asked. The photos usually appear as a device in Nemo. [VERIFY: iPhone photo access in Mint 27 with current iOS]

Expect some limitations:

- Only the Camera Roll is accessible; you cannot manage music or apps.
- Recent iPhones save photos in **HEIC** format by default. Viewing HEIC files may need an extra package. [VERIFY: HEIC support in Pix on Mint 27] To avoid the issue, set the iPhone to **Settings ▸ Camera ▸ Formats ▸ Most Compatible**, which saves new photos as JPEG.
- Connections can drop on large transfers. iCloud Photos in a browser (`icloud.com`) is an alternative.

> **[TESTING PLACEHOLDER HT-19-1]** Phone import test on Mint 27: one current Android phone (MTP) and one current iPhone (libimobiledevice) — record whether photos appear in Nemo and Pix, and whether HEIC files open. *Author: insert observed results. Do not publish this box.*

[SCREENSHOT SS-19-02: Nemo showing an Android phone in the side bar with the DCIM/Camera folder open. Annotate: (1) phone in side bar, (2) DCIM folder, (3) photos being copied.]
*Figure 19.2 – Copying photos from an Android phone over MTP.*

## 19.3 Organising and viewing photos

Table 19.1 lists the main photo organisers.

*Table 19.1 – Photo viewers and organisers*

| Application | Included in Mint? | Best for |
|---|---|---|
| Pix | Yes | Viewing, simple edits, browsing folders, importing |
| Shotwell | Software Manager | Timeline-based library, tags, simple edits |
| digiKam | Software Manager | Large collections, face tagging, detailed metadata |

**Pix** is Mint's own viewer and organiser. It opens when you double-click a picture, offers rotation, cropping and colour correction, and can import from a camera. [VERIFY: Pix import menu label in Mint 27] For very large collections, **digiKam** is more capable but harder to learn.

[SCREENSHOT SS-19-03: Pix browsing a Pictures folder with thumbnail view and a photo selected. Annotate: (1) folder tree, (2) thumbnails, (3) edit tools button.]
*Figure 19.3 – Browsing photos in Pix.*

> **✔ BEGINNER TIP** — Keep your photos in ordinary folders (for example `Pictures/2026/2026-08-Holiday`). Library programs come and go, but a well-named folder tree can be opened by any application on any operating system.

## 19.4 Editing images

*Table 19.2 – Image editors compared with Windows tools*

| Application | Similar to | Good for | Learning curve |
|---|---|---|---|
| Pinta | Paint.NET | Quick edits, cropping, annotations | Low |
| GIMP | Photoshop (photo editing) | Retouching, layers, masks | High |
| Krita | Painting programs | Digital painting, illustration, drawing tablets | Medium |
| Darktable | Lightroom | RAW processing, library, non-destructive edits | High |
| RawTherapee | Lightroom (processing) | Detailed RAW development | High |

All are free in Software Manager. **RAW** files are unprocessed camera images, such as `.CR3` (Canon) or `.NEF` (Nikon). Very new camera models may need a later version of Darktable or RawTherapee; check each project's supported-camera list.

> **ℹ IMPORTANT** — GIMP is powerful, but it is not Photoshop. Menus and shortcuts differ, some Photoshop plug-ins and `.psd` features are not supported, and CMYK print workflows are limited. If your income depends on Adobe software, keep a Windows or Mac system for that work.

## 19.5 Music and video playback

Mint includes a video player and a music player:

- **Videos** – Mint's default video player is **Celluloid**, a simple front end to the mpv engine. [VERIFY: default video player in Mint 27]
- **VLC** – plays almost any format, including DVDs; install from Software Manager.
- **Rhythmbox** – Mint's music library and player; imports your MP3, FLAC and other files from the **Music** folder, and plays internet radio.

**Spotify** offers a Linux app (Flatpak in Software Manager), though Spotify treats it as less fully supported than its Windows app [VERIFY: Spotify Linux client support status]. Its web player, and those of Apple Music, Amazon Music and Deezer, work in Firefox and Chrome.

[SCREENSHOT SS-19-04: Rhythmbox showing a music library with album list and playback controls. Annotate: (1) library, (2) internet radio, (3) playback controls.]
*Figure 19.4 – Rhythmbox manages your music library.*

> **⚙ TECHNICAL NOTE** — Commercial Blu-ray discs and many DVDs use copy protection. VLC plays most unencrypted DVDs once codecs are installed. This book does not cover bypassing copy protection. Buying a digital copy or using a licensed streaming service is the reliable route.

## 19.6 Recording audio

- **Audacity** records and edits audio: voice-overs, podcasts, digitising cassettes. Install it from Software Manager.
- **Sound Recorder** (GNOME Sound Recorder) is a simpler tool for quick voice notes. Install from Software Manager if it is not present.

First, choose your microphone in **Menu ▸ Preferences ▸ Sound ▸ Input** and check the level meter moves when you speak.

[SCREENSHOT SS-19-05: Sound settings, Input tab, with a USB microphone selected and the level meter showing activity. Annotate: (1) Input tab, (2) device list, (3) level meter.]
*Figure 19.5 – Choosing and testing a microphone.*

## 19.7 Video editing

*Table 19.3 – Video editors on Linux*

| Application | Suits | Notes |
|---|---|---|
| OpenShot | Beginners | Simple timeline, titles, transitions |
| Shotcut | Hobbyists | Wide format support, more control |
| Kdenlive | Enthusiasts | Multi-track editing, effects, proxy clips |
| DaVinci Resolve | Professionals | Free and paid (Studio) versions; see below |

OpenShot, Shotcut and Kdenlive are free in Software Manager; Kdenlive is the most capable.

**DaVinci Resolve** from Blackmagic Design has an official Linux version, but you should know its limits before relying on it:

- It needs a capable graphics card with the right drivers; it may not run on integrated graphics.
- Blackmagic officially supports specific Linux distributions, which do not include Linux Mint. Installing on Mint works for many people but is unofficial. [VERIFY: Resolve supported distributions]
- The free version on Linux does not decode or encode H.264 and H.265 video, the formats most phones and cameras record in. You may need to convert footage first, or buy the Studio version. [VERIFY: Resolve free Linux codec restrictions]

> **[TESTING PLACEHOLDER HT-19-2]** Video editing test: import a 4K phone clip into Kdenlive, Shotcut and OpenShot on the reference hardware; record whether each imports, previews smoothly and exports to MP4. *Author: insert observed results. Do not publish this box.*

## 19.8 Screen recording and webcams

### Screen recording

- **Cinnamon's built-in recorder**: press **Ctrl**+**Shift**+**Alt**+**R** to start recording and again to stop. A red indicator shows while recording, and the video is saved in your **Videos** folder. [VERIFY: Cinnamon 6.8 screen recorder shortcut and behaviour]
- **OBS Studio**: full-featured recording and live streaming, with scenes and multiple sources. Install from Software Manager or Flathub.
- **SimpleScreenRecorder**: a straightforward recorder for the X11 session.

Screen recording tools behave differently in the Wayland session. If a recorder shows a black screen, log out and choose the standard X11 session.

[SCREENSHOT SS-19-06: OBS Studio main window with a Screen Capture source and Start Recording button. Annotate: (1) Sources panel, (2) Start Recording, (3) Settings ▸ Output (recording folder).]
*Figure 19.6 – Recording the screen with OBS Studio.*

### Testing a webcam

Most USB webcams follow a standard called **UVC** and need no extra drivers. To test yours, install **Cheese** or the newer **Camera** (Snapshot) app from Software Manager; you should see a live picture. A video-call site also works (see Chapter 17, *Browsing, Email and Online Services*).

Some laptop webcams, especially on recent models with newer image sensors, have limited or no Linux support. [VERIFY: current status of MIPI/IPU6 laptop cameras on kernel 7.0] Check this in a live session before installing (see Chapter 9, *Trying Linux Without Installing It*).

## 19.9 Common mistakes

- **Skipping the codecs**, then assuming Linux cannot play MP4 files.
- **Using a charge-only USB cable** for a phone and seeing no device.
- **Forgetting to tap Trust** on an iPhone.
- **Expecting GIMP to behave like Photoshop** without allowing learning time.
- **Buying DaVinci Resolve Studio** before checking your graphics card works with the free version.

## 19.10 Troubleshooting

*Table 19.4 – Multimedia problems*

| Problem | Likely cause | What to try |
|---|---|---|
| Video won't play | Codecs missing | Install multimedia codecs (Section 19.1) |
| Phone not shown in Nemo | Not in File transfer mode, or locked | Unlock phone, choose File transfer, reconnect |
| HEIC photos won't open | No HEIC support | Set the iPhone to Most Compatible |
| No sound when recording | Wrong input device | **Sound ▸ Input**, choose the microphone |
| Black screen recording | Wayland session | Use the X11 session |

For sound and webcam hardware faults, see Chapter 29, *Solving Common Linux Problems*.

## 19.11 Chapter summary

Install the multimedia codecs first; most playback problems disappear. Cameras and Android phones import easily; iPhones work with limitations. Pix, Shotwell and digiKam organise photos; GIMP, Krita, Pinta, Darktable and RawTherapee cover editing, though none is a drop-in Adobe replacement. Celluloid, VLC and Rhythmbox handle playback. Audacity, OBS Studio and Kdenlive are capable creative tools. DaVinci Resolve runs on Linux, with hardware and codec restrictions in its free version.

## 19.12 Practical exercises

1. **Codec check.** Confirm codecs are installed by playing an MP4 video and an MP3 file.
2. **Import.** Copy 20 photos from your phone or camera into a dated folder in **Pictures**.
3. **Edit.** Open one photo in Pinta, crop it and save a copy. Open the same photo in GIMP and compare.
4. **Record.** Record a 30-second voice note in Audacity and export it as MP3.
5. **Screen capture.** Record your screen for 10 seconds with **Ctrl**+**Shift**+**Alt**+**R** or OBS Studio and play it back.

## 19.13 Key terminology

- **Codec** – software that compresses and decompresses audio or video.
- **HEIC** – the high-efficiency image format used by recent iPhones.
- **libimobiledevice** – open-source tools that let Linux communicate with iPhones and iPads.
- **MTP (Media Transfer Protocol)** – the method Android phones use to share files over USB.
- **Patent** – a legal right over an invention, which can require licence fees for some media formats.
- **RAW file** – unprocessed image data from a digital camera.
- **UVC** – the standard most USB webcams follow, allowing them to work without special drivers.


# Chapter 20 – Gaming on Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Set realistic expectations about which games run on Linux and which do not
> - Install Steam and enable Steam Play (Proton) to run Windows games
> - Read ProtonDB ratings to judge how well a game is likely to run
> - Use Lutris and Heroic Games Launcher for games from Epic, GOG and other stores
> - Install the right graphics drivers and connect a game controller
> - Recognise anti-cheat and other restrictions that keep some games Windows-only

Gaming used to be the main reason people kept Windows. Valve, the company behind Steam, has since invested heavily in running Windows games on Linux, and its Steam Deck handheld runs **SteamOS**, a Linux distribution. Thousands of Windows games now run on Linux with little effort.

Not all of them, though. Some popular online multiplayer games deliberately refuse to run on Linux, so check your own games before you commit.

## 20.1 Realistic expectations

Games on Linux fall into four groups:

1. **Native Linux games** – built for Linux by the developer. These run directly.
2. **Windows games that run well through Proton** – the largest group for Steam users.
3. **Windows games that run with tweaks** – a launch option, a different Proton version or a community fix.
4. **Games that do not run** – usually because of anti-cheat software, digital rights management or a launcher that blocks Linux.

[DIAGRAM DG-20-01: How a Windows game runs on Linux – game.exe → Proton (Wine + DXVK/VKD3D translation layers) → Vulkan → Mesa or NVIDIA driver → graphics card; native game shown going directly to Vulkan/OpenGL.]
*Figure 20.1 – Proton translates Windows game instructions into ones Linux understands.*

**Wine** is a compatibility layer that translates Windows program instructions into Linux ones without running Windows. **Proton** is Valve's version of Wine, built into Steam, which also translates Microsoft's **DirectX** graphics into **Vulkan**, a graphics system Linux drivers support well.

Performance through Proton varies by game and hardware: sometimes close to Windows, sometimes lower. Test your own games rather than relying on general claims.

> **[TESTING PLACEHOLDER HT-20-1]** Gaming performance comparison: three Steam titles (one native, two Proton) on the same reference PC under Windows 11 and Mint 27 — record average frame rate and any problems, using the same settings. *Author: insert measured results with hardware details. Do not publish this box.*

## 20.2 Installing Steam

1. Open **Software Manager** and search for **Steam**.
2. Select the Steam package from the system repository and click **Install**. [VERIFY: Steam package name and source in Mint 27 Software Manager]
3. Open **Menu ▸ Games ▸ Steam**. *Steam downloads its own updates the first time it runs. This takes a few minutes.*
4. Sign in with your Steam account.

Alternatively, install the `.deb` from `store.steampowered.com/about` (see Chapter 15, *Installing and Removing Software*). Use one method, not both.

> **⚙ TECHNICAL NOTE** — Steam still relies on some 32-bit libraries. The package installs them automatically. If you see an error about missing 32-bit libraries, make sure your graphics drivers are up to date and check Chapter 29, *Solving Common Linux Problems*.

[SCREENSHOT SS-20-01: Software Manager showing the Steam package page with the Install button. Annotate: (1) package source, (2) Install button.]
*Figure 20.2 – Installing Steam from Software Manager.*

### Enabling Steam Play for all titles

Steam enables Proton automatically for games Valve has tested. To try it with every Windows game in your library:

1. In Steam, open **Steam ▸ Settings**.
2. Choose **Compatibility**.
3. Turn on **Enable Steam Play for all other titles**. [VERIFY: current Steam client wording]
4. Leave the Proton version on the recommended default for now.
5. Restart Steam when asked.

[SCREENSHOT SS-20-02: Steam Settings, Compatibility section. Annotate: (1) Enable Steam Play for all other titles, (2) Proton version list.]
*Figure 20.3 – Turning on Steam Play for all Windows games.*

To change the Proton version for one game, right-click it, choose **Properties ▸ Compatibility** and tick **Force the use of a specific Steam Play compatibility tool**. Older games sometimes prefer an older Proton; newer ones often need **Proton Experimental**.

**Check that it worked:** Windows-only games in your library now show an **Install** button instead of being greyed out.

## 20.3 Reading ProtonDB ratings

**ProtonDB** (`protondb.com`) is a community website where players report how well Windows games run through Proton. It is unofficial and reports vary with hardware, but it is the best place to start.

*Table 20.1 – ProtonDB ratings explained*

| Rating | What it means |
|---|---|
| Native | A Linux version exists |
| Platinum | Runs perfectly without changes |
| Gold | Runs perfectly after small tweaks |
| Silver | Runs with minor problems, but playable |
| Bronze | Runs, but with problems that affect play |
| Borked | Does not start or is unplayable |

Read recent individual reports, especially from players with the same graphics card maker, and note any recommended launch options.

Steam store pages also show a **Steam Deck compatibility** label (Verified, Playable, Unsupported) from Valve's own testing. It is a useful guide for desktop Linux, not a guarantee.

[SCREENSHOT SS-20-03: ProtonDB game page showing the overall rating, recent reports and a hardware filter. Annotate: (1) overall tier, (2) Steam Deck status, (3) a user report with launch options.]
*Figure 20.4 – A ProtonDB page. Read recent reports from players with similar hardware.*

## 20.4 Games from other stores

### Heroic Games Launcher

**Heroic** is a free, open-source launcher for the **Epic Games Store**, **GOG** and **Amazon Prime Gaming**. Install it from Software Manager (Flatpak), sign in to your store accounts, and install games much as you would on Windows. Heroic manages Wine or Proton versions for you.

### Lutris

**Lutris** is an all-purpose game manager in Software Manager. Community install scripts set up games from other launchers and older discs, and it runs emulators too. Scripts are written by volunteers and may be out of date.

### Wine on its own

For a game with no launcher, Wine can run it directly; see Chapter 22, *Running Windows Applications on Linux*.

[SCREENSHOT SS-20-04: Heroic Games Launcher library view with Epic and GOG games. Annotate: (1) store filter, (2) game settings (Wine/Proton version), (3) Install button.]
*Figure 20.5 – Heroic brings Epic and GOG libraries to Linux.*

## 20.5 Graphics drivers and hardware

Your graphics driver makes a bigger difference to gaming than almost anything else.

- **AMD and Intel** graphics use the open-source **Mesa** drivers, which are included in Mint and updated through Update Manager. No extra installation is needed.
- **NVIDIA** graphics work best with NVIDIA's proprietary driver. Open **Menu ▸ Administration ▸ Driver Manager**, select the recommended NVIDIA driver, click **Apply Changes** and restart.

[SCREENSHOT SS-20-05: Driver Manager listing NVIDIA driver options with "recommended" marked. Annotate: (1) recommended driver, (2) open-source alternative, (3) Apply Changes button.]
*Figure 20.6 – Installing the NVIDIA driver with Driver Manager.*

> **🔒 SECURITY WARNING** — If Secure Boot is enabled, installing the NVIDIA driver may ask you to set a password and enrol a key (MOK) at the next restart. Follow the blue on-screen prompts. Do not disable Secure Boot to avoid this step; enrolling the key keeps Secure Boot working. If you previously disabled Secure Boot for any reason, you can re-enable it in your UEFI firmware settings once the driver is installed with an enrolled key.

Newer games often need newer drivers, so keep Mint updated. Very new graphics cards may need a later kernel or Mesa than Mint 27 ships by default. [VERIFY: Mesa version in Mint 27 and support for the newest AMD/Intel GPUs]

**Check that it worked:** open **Menu ▸ Administration ▸ System Reports** or **System Info** and confirm the graphics driver in use. [VERIFY: location of graphics driver details in Mint 27]

## 20.6 Controllers

Most popular controllers work on Linux:

- **Xbox controllers** – work over USB; Bluetooth generally works on newer models. Microsoft's own wireless USB adapter needs a third-party driver. [VERIFY: Xbox Wireless Adapter support status]
- **PlayStation DualShock 4 and DualSense** – supported by the Linux kernel over USB and Bluetooth.
- **Steam Controller and Steam Deck** – supported by Steam.
- **Nintendo Switch Pro Controller** – supported by recent kernels and Steam. [VERIFY: Switch Pro Controller support]

To pair a Bluetooth controller, put it in pairing mode and add it in **Menu ▸ Preferences ▸ Bluetooth**.

**Steam Input** (**Steam ▸ Settings ▸ Controller**) translates supported controllers into what each game expects and lets you remap buttons. If a game ignores your controller, toggle Steam Input for that game.

## 20.7 Anti-cheat and games that need Windows

**Anti-cheat software** checks that players are not using cheating tools. Some anti-cheat systems run at a deep level of Windows called the **kernel**, which has no equivalent through Wine or Proton. Others support Linux, but only if the game's developer chooses to switch that support on.

The result is that several of the most popular competitive online games do not run on Linux at the time of writing (December 2026). Examples have included Fortnite, Valorant, Apex Legends and recent Call of Duty titles. [VERIFY: each title's current Linux status on areweanticheatyet.com]

> **ℹ IMPORTANT** — Never try to get around anti-cheat protection. At best the game will not start; at worst your account could be banned. This book does not cover any method of bypassing anti-cheat or DRM.

The website **Are We Anti-Cheat Yet?** (`areweanticheatyet.com`) tracks which multiplayer games work, which are broken and which have been deliberately blocked. Check it before you switch.

Other games may need Windows because of:

- launchers or DRM that refuse to run under Wine;
- virtual reality headsets with limited Linux support;
- racing wheels, flight sticks and other specialist peripherals whose configuration software is Windows-only.

If one or two important games need Windows, you do not have to give up Linux. Dual-booting lets you keep Windows for those games and use Linux for everything else. Chapter 11, *Keeping Windows and Linux Together*, explains how. Remember that a Windows installation used online still needs security updates (see Chapter 1, *Is It Time to Say Goodbye to Windows?*).

> **✔ BEGINNER TIP** — *Example scenario:* a player's single-player library runs well through Proton, but their one competitive online game is blocked. Decide game by game, not on general impressions.

## 20.8 Common mistakes

- **Assuming every game works** because "Steam runs on Linux".
- **Forgetting the NVIDIA driver** and playing on the slower open-source fallback.
- **Installing Steam twice** (repository and `.deb`), causing conflicts.
- **Trusting only the overall ProtonDB rating** without reading recent reports.
- **Deleting Windows** before checking anti-cheat games.

## 20.9 Troubleshooting

*Table 20.2 – Gaming problems*

| Problem | Likely cause | What to try |
|---|---|---|
| Game won't start | Proton version mismatch | Force a different Proton version in Properties |
| Very low frame rate on NVIDIA | Proprietary driver not installed | Install it with Driver Manager |
| Controller ignored | Steam Input setting | Toggle Steam Input for that game |
| Online game refuses to connect | Anti-cheat blocks Linux | Check areweanticheatyet.com; consider dual-boot |
| Stuttering on first play | Shaders being compiled | Let it run; often improves after a few minutes |

For driver and display faults, see Chapter 29.

## 20.10 Chapter summary

Linux gaming has improved greatly, thanks mainly to Valve's Proton and the Linux-based Steam Deck. Steam installs from Software Manager, and Steam Play lets you try your whole Windows library. ProtonDB and Steam Deck labels help predict results. Heroic and Lutris cover Epic, GOG and other sources. Up-to-date drivers matter, especially for NVIDIA, and most controllers work. Games with certain anti-cheat systems are blocked, and some peripherals and VR hardware remain Windows-centred; for those, dual-booting is a sensible compromise.

## 20.11 Practical exercises

1. **Check your library.** Before switching, list your ten most-played games in a table with four columns: game name, store, ProtonDB rating and anti-cheat status (from areweanticheatyet.com). Mark each as "Ready", "Tweaks needed" or "Needs Windows".
2. **Install Steam** and enable Steam Play for all other titles.
3. **Test a game.** Install one Gold or Platinum-rated game and play for 15 minutes.
4. **Controller test.** Connect your controller and confirm it works in Steam's controller settings.
5. **Decide.** Using your library table, decide whether you need a dual-boot setup.

*Table 20.3 – Example library check template (fill in your own games)*

| Game | Store | ProtonDB rating | Anti-cheat status | Verdict |
|---|---|---|---|---|
| (your game) | Steam | | | |
| (your game) | Epic | | | |

## 20.12 Key terminology

- **Anti-cheat** – software that detects cheating in online games; some types block Linux.
- **DirectX** – Microsoft's graphics and gaming technology for Windows.
- **Mesa** – the open-source graphics drivers used for AMD and Intel graphics on Linux.
- **Proton** – Valve's compatibility layer, based on Wine, that runs Windows games in Steam.
- **ProtonDB** – a community website rating how well Windows games run through Proton.
- **SteamOS** – Valve's Linux-based operating system used on the Steam Deck.
- **Vulkan** – a modern, cross-platform graphics system used by Proton and many games.
- **Wine** – a compatibility layer that runs Windows programs on Linux without Windows.


# Part Five – Becoming a Confident Linux User {.unnumbered .part}



# Chapter 21 – Learning the Linux Terminal

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Open the terminal and read the prompt.
> - Use Tab completion, command history, copy and paste, and **Ctrl**+**C** to work faster and more safely.
> - Move around, create, copy, move and delete files and folders inside a safe practice folder.
> - Check disk space, memory, running programs and hardware details from the command line.
> - Install, update and remove software with `apt`, and explain what `sudo` does.
> - Find help with `man` and `--help`, and recognise commands that can destroy data.

## 21.1 Why learn the terminal at all?

You can use Linux Mint every day without opening a terminal. The Software Manager, Update Manager and the settings tools cover almost everything a home user needs. There are still three good reasons to learn it:

- **Help from others.** Forum answers and support articles usually give terminal commands, because a command is the same on every desktop, while menus differ. Understanding what a command does lets you judge whether it is safe before you run it.
- **Diagnosis.** When something goes wrong, commands such as `df -h`, `free -h` and `lsusb` give you facts in seconds that would take several windows to find graphically.
- **Speed.** Some jobs — renaming dozens of files, searching inside documents, checking hardware — are quicker by typing.

The terminal is also where you can do the most damage with the fewest keystrokes. This chapter teaches you to work carefully, inside a practice folder, so that mistakes cost nothing.

> **ℹ IMPORTANT** — The Windows Command Prompt and PowerShell use different commands. `dir`, `copy` and `del` do not exist in Linux Mint's terminal. Do not mix the two.

## 21.2 Opening the terminal and reading the prompt

Press **Ctrl**+**Alt**+**T**. Alternatively, open **Menu** and type `terminal`, or click the terminal icon in the panel.

[SCREENSHOT SS-21-01: Linux Mint terminal window just opened, showing the prompt. Annotate: (1) username, (2) computer name, (3) ~ current folder, (4) $ symbol, (5) blinking cursor.]
*Figure 21.1 – A newly opened terminal waiting for a command.*

The text before the cursor is the **prompt**. It looks something like this:

```text
alex@mint-laptop:~$
```

*Table 21.1 – The parts of the prompt.*

| Part | Meaning |
|---|---|
| `alex` | Your username |
| `mint-laptop` | The computer's name (hostname) |
| `~` | The current folder; `~` is shorthand for your home folder, `/home/alex` |
| `$` | You are an ordinary user. A `#` means you are working as the all-powerful root user |

> **✔ BEGINNER TIP** — The command blocks in this book do **not** include the prompt. Type (or paste) only the command itself, then press **Enter**. Nothing happens until you press **Enter**.

A **command** is a program name, often followed by **options** (also called flags, such as `-l`) and **arguments** (what the command acts on, such as a file name). Linux is case-sensitive: `Documents` and `documents` are different folders.

## 21.3 Four habits that make the terminal friendlier

**Tab completion.** Type the first few letters of a command, file or folder and press **Tab**. The terminal finishes the name for you. If several names match, press **Tab** twice to list them. This saves typing and prevents spelling errors.

**History.** Press the **Up** arrow to bring back previous commands; **Down** moves forward again. Type `history` to see a numbered list.

**Stopping a command.** **Ctrl**+**C** cancels whatever is running and returns you to the prompt. It is your emergency stop.

**Copy and paste.** In the terminal, **Ctrl**+**C** means "stop", not "copy". Use **Ctrl**+**Shift**+**C** to copy selected text and **Ctrl**+**Shift**+**V** to paste. Right-click also offers **Copy** and **Paste**.

[SCREENSHOT SS-21-02: Terminal showing Tab completion listing several matches after pressing Tab twice. Annotate: (1) partially typed name, (2) list of possible matches.]
*Figure 21.2 – Pressing Tab twice lists every name that matches what you have typed.*

> **🔒 SECURITY WARNING** — Never paste a command copied from a website without reading it first. Some web pages hide extra text that only appears when pasted. Paste into a text editor such as Xed first if you are unsure.

## 21.4 Setting up your practice folder

All exercises in this chapter happen inside one folder, `~/terminal-practice`. If anything goes wrong, you can delete that folder and lose nothing of value.

1. Open the terminal.
2. Create the folder and move into it:

```bash
mkdir -p ~/terminal-practice
cd ~/terminal-practice
```

3. Create a few harmless sample files:

```bash
echo "The quick brown fox" > notes.txt
echo "Shopping: milk, bread, Fox's biscuits" > shopping.txt
mkdir -p projects/2026/letters
```

*`echo` prints text; the `>` symbol sends that text into a file, creating or overwriting it.*

**Check that it worked:** your prompt should now end in `~/terminal-practice$`.

## 21.5 Moving around

### pwd — where am I?

**Purpose:** prints the full path of the current folder ("print working directory").
**Syntax:** `pwd`

```bash
pwd
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice
```

**Beginner note:** run `pwd` before any command that deletes or moves files. It is the cheapest safety check there is.

### ls — what is here?

**Purpose:** lists files and folders.
**Syntax:** `ls [options] [folder]`. Useful options: `-l` long listing (permissions, owner, size, date); `-a` include hidden files (names starting with a dot); `-h` human-readable sizes (used with `-l`).

```bash
ls -lah
```

*Example output (yours will differ):*

```text
total 20K
drwxrwxr-x  3 alex alex 4.0K Dec 12 10:02 .
drwxr-x--- 18 alex alex 4.0K Dec 12 10:01 ..
-rw-rw-r--  1 alex alex   20 Dec 12 10:02 notes.txt
drwxrwxr-x  3 alex alex 4.0K Dec 12 10:02 projects
-rw-rw-r--  1 alex alex   38 Dec 12 10:02 shopping.txt
```

**Beginner note:** a `d` at the start of a line means a folder. The `.` entry is the current folder and `..` is the folder above. Permissions are explained in Chapter 14, *Understanding Files and Folders*.

### cd — change folder

**Purpose:** moves you into another folder ("change directory").
**Syntax:** `cd folder`. Shortcuts: `cd ~` (or `cd` alone) goes home; `cd ..` goes up one level; `cd -` returns to the previous folder.

```bash
cd projects/2026
pwd
cd ..
cd -
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice/projects/2026
/home/alex/terminal-practice/projects/2026
```

**Beginner note:** `cd -` prints the folder it returns to. Folder names containing spaces need quotes: `cd "My Documents"`. Tab completion adds the necessary escaping for you.

## 21.6 Creating, copying, moving and deleting

Return to the practice folder first:

```bash
cd ~/terminal-practice
```

### mkdir — make a folder

**Purpose:** creates folders.
**Syntax:** `mkdir [-p] name`. `-p` creates any missing parent folders and does not complain if the folder already exists.

```bash
mkdir -p archive/old
ls
```

*Example output (yours will differ):*

```text
archive  notes.txt  projects  shopping.txt
```

**Beginner note:** silence usually means success in Linux.

### cp — copy

**Purpose:** copies files or folders.
**Syntax:** `cp [options] source destination`. `-r` copies a folder and everything in it; `-i` asks before overwriting an existing file.

```bash
cp -i notes.txt archive/
cp -r projects archive/
ls archive
```

*Example output (yours will differ):*

```text
notes.txt  old  projects
```

**Beginner note:** without `-i`, `cp` silently overwrites a file of the same name at the destination. Get into the habit of adding `-i`.

### mv — move or rename

**Purpose:** moves files or folders, or renames them.
**Syntax:** `mv [-i] source destination`. `-i` asks before overwriting.

```bash
mv -i shopping.txt groceries.txt
ls
```

*Example output (yours will differ):*

```text
archive  groceries.txt  notes.txt  projects
```

**Beginner note:** renaming is just moving a file to a new name in the same folder. Like `cp`, `mv` overwrites without asking unless you use `-i`.

### rm — remove

**Purpose:** deletes files, or folders with `-r`.
**Syntax:** `rm [options] name`. `-i` asks for confirmation for each item; `-r` deletes a folder and everything inside it.

> **⚠ DATA LOSS WARNING** — `rm` does **not** use the Recycle Bin (called the Trash in Mint). Deleted files are gone and normal tools cannot bring them back. Before using `rm`: run `pwd` to confirm where you are, run `ls` to see exactly what will be affected, and use `-i`. Never run `rm -rf` with `sudo`, and never point it at `/` (the whole system) or `~` (your entire home folder). A single stray space — `rm -rf ~ /letters` instead of `rm -rf ~/letters` — can wipe everything you own.

```bash
pwd
rm -i groceries.txt
rm -ri archive/old
```

*Example output (yours will differ):*

```text
/home/alex/terminal-practice
rm: remove regular file 'groceries.txt'? y
rm: remove directory 'archive/old'? y
```

**Beginner note:** answer `y` to confirm or `n` to skip. If you want deleted files to go to the Trash, delete them in the Nemo file manager instead.

## 21.7 Reading and searching

### cat — show a file's contents

**Purpose:** prints the contents of a text file.
**Syntax:** `cat file`

```bash
cat notes.txt
```

*Example output (yours will differ):*

```text
The quick brown fox
```

**Beginner note:** `cat` is for short text files. For long ones, use `less file` (press **q** to quit).

### grep — search inside files

**Purpose:** finds lines containing a word or pattern.
**Syntax:** `grep [options] pattern file`. `-i` ignores upper/lower case; `-r` searches every file in a folder and its subfolders.

```bash
echo "Fox's biscuits" > archive/list.txt
grep -i fox notes.txt
grep -ri fox .
```

*Example output (yours will differ):*

```text
The quick brown fox
./notes.txt:The quick brown fox
./archive/notes.txt:The quick brown fox
./archive/list.txt:Fox's biscuits
```

**Beginner note:** the `.` means "the current folder". `grep` is also useful for filtering another command's output, as you will see in Section 21.9.

### find — find files by name

**Purpose:** searches for files and folders by name (and many other properties).
**Syntax:** `find folder -name pattern`. `-name` is case-sensitive; `-iname` ignores case. Put patterns with wildcards in quotes.

```bash
find . -iname "*.txt"
```

*Example output (yours will differ):*

```text
./notes.txt
./archive/notes.txt
./archive/list.txt
```

**Beginner note:** `*` matches any characters. Searching from `/` scans the whole system and produces many "Permission denied" messages; start from `~` instead.

## 21.8 Checking your system

### df -h — free disk space

**Purpose:** shows used and free space on each mounted filesystem.
**Syntax:** `df -h` (`-h` = human-readable).

```bash
df -h
```

*Example output (yours will differ):*

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2  234G   41G  181G  19% /
/dev/nvme0n1p1  511M  6.1M  505M   2% /boot/efi
tmpfs           3.9G  2.1M  3.9G   1% /tmp
```

**Beginner note:** look at the line mounted on `/`. If `Use%` is above about 90%, see Chapter 28 for ways to free space.

### du -sh — size of a folder

**Purpose:** reports how much space a folder uses.
**Syntax:** `du -sh folder` (`-s` = summary total only; `-h` = human-readable).

```bash
du -sh ~/terminal-practice
```

*Example output (yours will differ):*

```text
36K	/home/alex/terminal-practice
```

**Beginner note:** `du -sh ~/*` shows every folder in your home, which quickly reveals what is filling the disk.

### free -h — memory

**Purpose:** shows RAM and swap use.
**Syntax:** `free -h`

```bash
free -h
```

*Example output (yours will differ):*

```text
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       2.3Gi       3.1Gi       312Mi       2.6Gi       5.3Gi
Swap:          2.0Gi          0B       2.0Gi
```

**Beginner note:** read the **available** column. Linux deliberately uses spare memory as cache, so a low "free" figure is normal.

### top — running programs

**Purpose:** shows a live, updating list of processes and how much processor and memory each uses.
**Syntax:** `top`. Press **q** to quit.

```bash
top
```

**Beginner note:** the busiest programs appear at the top. For a friendlier, colourful version, install `htop` (`sudo apt install htop`; it may already be present). The graphical equivalent is **Menu ▸ Administration ▸ System Monitor** [VERIFY: Mint 27 stable].

[SCREENSHOT SS-21-03: top running in the terminal. Annotate: (1) load and memory summary lines, (2) %CPU column, (3) %MEM column, (4) COMMAND column.]
*Figure 21.3 – `top` shows which programs are using your processor and memory. Press q to leave.*

### uname — kernel information

**Purpose:** shows details of the running Linux kernel.
**Syntax:** `uname -r` (kernel version only) or `uname -a` (everything).

```bash
uname -r
```

*Example output (yours will differ):*

```text
7.0.0-15-generic
```

**Beginner note:** support forums often ask for this. Copy it with **Ctrl**+**Shift**+**C**.

### lsblk — disks and partitions

**Purpose:** lists storage devices and their partitions.
**Syntax:** `lsblk`

```bash
lsblk
```

*Example output (yours will differ):*

```text
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
sda           8:0    1  29.3G  0 disk
└─sda1        8:1    1  29.3G  0 part /media/alex/USB
nvme0n1     259:0    0 238.5G  0 disk
├─nvme0n1p1 259:1    0   512M  0 part /boot/efi
└─nvme0n1p2 259:2    0   238G  0 part /
```

**Beginner note:** `RM 1` means removable. Always identify a USB stick here, by size, before any tool that writes to a disk.

### lspci and lsusb — hardware inside and plugged in

**Purpose:** `lspci` lists internal devices (graphics, Wi-Fi, network chips); `lsusb` lists USB devices.
**Syntax:** `lspci`, `lsusb`. Filter with `grep`, for example:

```bash
lspci | grep -i network
lsusb
```

*Example output (yours will differ):*

```text
02:00.0 Network controller: Intel Corporation Wi-Fi 6 AX201
Bus 001 Device 003: ID 046d:c52b Logitech, Inc. Unifying Receiver
```

**Beginner note:** the `|` (pipe) sends one command's output into another. The device names here are what you search for when a component does not work (see Chapter 29, *Solving Common Linux Problems*).

## 21.9 Installing software with apt — and what sudo means

### sudo — act as administrator

**Purpose:** runs a single command with administrator (root) rights.
**Syntax:** `sudo command`

When you use `sudo`, Mint asks for **your own** password. Traditionally nothing appears on screen as you type — no dots, no stars. Some newer systems show asterisks instead [VERIFY: Mint 27 stable]. Type the password and press **Enter**. Mint remembers it for a few minutes.

> **🔒 SECURITY WARNING** — `sudo` removes the safety barrier that stops ordinary programs changing the system. Follow the principle of **least privilege**: use `sudo` only when a command genuinely needs it (installing software, changing system files), and never run a command with `sudo` unless you understand what it does. "It said permission denied, so I added sudo" is how many systems get broken.

### apt — the package manager

**Purpose:** searches, installs, updates and removes software from Mint's repositories (see Chapter 15, *Installing and Removing Software*).

*Table 21.2 – Everyday apt commands.*

| Command | What it does | Needs sudo? |
|---|---|---|
| `apt search word` | Searches package names and descriptions | No |
| `apt show package` | Shows details of a package | No |
| `sudo apt update` | Refreshes the list of available packages | Yes |
| `sudo apt upgrade` | Installs available updates | Yes |
| `sudo apt install package` | Installs a package | Yes |
| `sudo apt remove package` | Removes a package (keeps its settings) | Yes |

```bash
apt search htop
sudo apt update
sudo apt install htop
```

*Example output (yours will differ):*

```text
Reading package lists... Done
Building dependency tree... Done
The following NEW packages will be installed:
  htop
Do you want to continue? [Y/n]
```

**Beginner note:** read what `apt` proposes before pressing **Y**, especially lists of packages to be **removed**. If a removal list looks large or includes things like `mint-meta-cinnamon` or `cinnamon`, press **n**.

> **⚙ TECHNICAL NOTE** — Ubuntu 26.04 replaced some long-standing core utilities with new Rust-based versions (`rust-coreutils`, `sudo-rs`). Whether Mint 27 keeps them is to be confirmed [VERIFY: Mint 27 stable]. Every command and option used in this chapter is standard and behaves the same either way.

## 21.10 Getting help: man and --help

Every command documents itself.

- `command --help` prints a short summary of options, for example `ls --help`.
- `man command` opens the full manual, for example `man cp`. Use the arrow keys to scroll, type `/word` to search, and press **q** to quit.

[SCREENSHOT SS-21-04: The man page for cp open in the terminal. Annotate: (1) NAME and SYNOPSIS sections, (2) option descriptions, (3) status line showing how to quit.]
*Figure 21.4 – A manual page. Press q to return to the prompt.*

## 21.11 Quick reference

*Table 21.3 – Commands covered in this chapter. A printable version appears in Appendix A.*

| Command | Purpose | Example |
|---|---|---|
| `pwd` | Show current folder | `pwd` |
| `ls -lah` | List all files with details | `ls -lah ~` |
| `cd` | Change folder | `cd ..`, `cd ~`, `cd -` |
| `mkdir -p` | Make folder(s) | `mkdir -p a/b/c` |
| `cp -ri` | Copy safely | `cp -i a.txt b.txt` |
| `mv -i` | Move or rename safely | `mv -i old.txt new.txt` |
| `rm -i` | Delete (no Trash) | `rm -i file.txt` |
| `cat` | Show a text file | `cat notes.txt` |
| `grep -ri` | Search inside files | `grep -ri word .` |
| `find -iname` | Find files by name | `find ~ -iname "*.pdf"` |
| `df -h` | Disk space | `df -h` |
| `du -sh` | Folder size | `du -sh ~/Videos` |
| `free -h` | Memory use | `free -h` |
| `top` | Running processes | `top` (q quits) |
| `uname -r` | Kernel version | `uname -r` |
| `lsblk` | Disks and partitions | `lsblk` |
| `lspci` / `lsusb` | Hardware lists | `lsusb` |
| `apt` | Manage software | `sudo apt update` |
| `sudo` | Run as administrator | `sudo apt upgrade` |
| `man` / `--help` | Documentation | `man ls` |

## 21.12 Dangerous commands to recognise

You do not need to use any of these. You need to **recognise** them, so that you stop and ask before running one that a stranger suggests.

*Table 21.4 – Commands that warrant extreme caution.*

| Pattern | Why it is dangerous |
|---|---|
| `rm -rf` (especially with `sudo`, `/` or `~`) | Deletes everything at the target without asking |
| `dd` | Copies raw data onto a disk; one wrong device name overwrites a whole drive |
| `mkfs` | Formats a partition, erasing its contents |
| `chmod -R 777` | Makes files writable by everyone; a serious security hole, especially on system folders |
| `curl … \| sh` or `wget … \| bash` | Downloads a script and runs it immediately, unseen |
| The "fork bomb" | A cryptic one-line string of colons and brackets that floods the system until it freezes |

> **🔒 SECURITY WARNING** — Legitimate projects sometimes provide `curl … | sh` installers. Prefer the Software Manager, Mint's repositories or Flathub. If you must use such a script, download it, read it, and only then run it.

## 21.13 Common mistakes

- **Pressing Ctrl+C to copy.** It stops the running command. Use **Ctrl**+**Shift**+**C**.
- **Forgetting case-sensitivity.** `cd documents` fails if the folder is `Documents`.
- **Adding `sudo` to fix "Permission denied" without thinking.** Find out why access was refused first.
- **Running `rm` from the wrong folder.** Always `pwd` and `ls` first.
- **Spaces in file names.** Use quotes or Tab completion.

## 21.14 Troubleshooting

*Table 21.5 – Quick fixes. Chapter 29 covers further problems.*

| Symptom | Likely cause and fix |
|---|---|
| `command not found` | Typing error, or the program is not installed. Check spelling; try `apt search`. |
| `No such file or directory` | Wrong folder or name. Run `pwd` and `ls`; use Tab completion. |
| `Permission denied` | You lack rights to that file. Check ownership with `ls -l` (Chapter 14) before considering `sudo`. |
| Terminal appears frozen | A command is still running or waiting for input. Press **Ctrl**+**C**. |
| Password "not typing" | Input is hidden for security. Type it and press **Enter**. |
| `Could not get lock /var/lib/dpkg/lock` | Update Manager or another install is running. Wait for it to finish. |

## 21.15 Chapter summary

The terminal is a precise tool, not a requirement. You learned to read the prompt, use Tab completion, history and the correct copy/paste shortcuts, and to stop a command with **Ctrl**+**C**. You practised the core file commands inside `~/terminal-practice`, checked disk, memory and hardware, and installed software with `apt`. Above all: `rm` has no Trash, `sudo` has no safety net, and you should never run a command you do not understand.

## 21.16 Practical exercises

Do all of these inside `~/terminal-practice`.

1. **Where am I?** Open a terminal, run `cd ~/terminal-practice` then `pwd`. *Expected: a path ending `/terminal-practice`.*
2. **Hidden files.** Run `ls` then `ls -a`. *Expected: the second listing also shows `.` and `..`.*
3. **Build and copy.** Run `mkdir -p test/one` and `cp -i notes.txt test/one/`. Then `ls test/one`. *Expected: `notes.txt`.*
4. **Rename.** Run `mv -i test/one/notes.txt test/one/fox.txt`, then `ls test/one`. *Expected: `fox.txt`.*
5. **Search.** Run `grep -ri quick .`. *Expected: at least two matching lines, including `./notes.txt`.*
6. **Find.** Run `find . -iname "FOX*"`. *Expected: `./test/one/fox.txt`.*
7. **System facts.** Run `df -h`, `free -h` and `uname -r`, and write down your free space on `/`, available memory and kernel version.
8. **Safe deletion.** Run `pwd`, then `rm -ri test`, answering `y` to each prompt. *Expected: `ls` no longer shows `test`.*
9. **Help.** Run `man ls`, search for `human` by typing `/human`, then press **q**.
10. **Tidy up (optional).** When finished with the chapter, delete the whole practice folder from Nemo so it goes to the Trash.

## 21.17 Key terminology

- **Terminal** — a window where you type commands as text.
- **Shell** — the program inside the terminal that interprets commands (Bash in Mint).
- **Prompt** — the text showing the shell is ready, ending in `$`.
- **Command, option, argument** — the program, its modifiers (such as `-l`) and what it acts on.
- **Home folder (`~`)** — your personal folder, `/home/username`.
- **Path** — the location of a file, such as `/home/alex/notes.txt`.
- **Pipe (`|`)** — sends one command's output into another command.
- **Root** — the all-powerful administrator account.
- **sudo** — runs one command with root rights after you enter your password.
- **Package / repository** — a bundle of software / the trusted online collection it comes from.
- **apt** — Mint's command-line package manager.


# Chapter 22 – Running Windows Applications on Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Choose the simplest workable way to keep using a Windows-only program.
> - Explain what Wine is, check an application's compatibility, and run a program with Bottles.
> - Install VirtualBox or virt-manager and create a Windows 11 virtual machine.
> - Describe the licensing rules for running Windows in a virtual machine.
> - Connect to a Windows computer remotely with Remmina.
> - Check that your processor's virtualisation features are enabled.

## 22.1 The decision ladder

Most switchers have one or two Windows programs they cannot easily give up. Try the simplest option first and move down the ladder only when it fails.

[DIAGRAM DG-22-01: Decision ladder, top to bottom, each rung with a short "try this when…" note: (1) Native Linux alternative → (2) Web version → (3) Wine / Bottles → (4) CrossOver → (5) Virtual machine → (6) Dual-boot → (7) Keep a Windows PC. Arrow on the side labelled "more effort, more resources, closer to real Windows".]
*Figure 22.1 – Work down the ladder only as far as you need to.*

*Table 22.1 – The options compared.*

| Option | Cost | Effort | Compatibility | Best for |
|---|---|---|---|---|
| Native alternative | Usually free | Low | N/A – different program | Office, photos, browsing (Chapter 16) |
| Web version | Varies | Low | Good, if offered | Microsoft 365, banking, many business tools |
| Wine / Bottles | Free | Medium | Unpredictable, per program | Older or simpler desktop programs, some games |
| CrossOver | Paid | Low–medium | Similar to Wine, with support | Users who want help when something fails |
| Virtual machine | Windows licence | Medium–high | Very high (not 3D gaming) | Business software, anything that must work |
| Dual-boot / Windows PC | Windows licence | Medium | Complete | Demanding games, specialist hardware |

Native alternatives are listed in Chapter 16, *Replacing Your Favourite Windows Applications*; web services in Chapter 17. For Steam games, use Proton (Chapter 20, *Gaming on Linux*), which is built on Wine.

## 22.2 Wine: running Windows programs without Windows

**Wine** is a **compatibility layer**. It translates the requests a Windows program makes (open a window, read a file, play a sound) into their Linux equivalents. It is **not an emulator**: the program runs directly on your processor, so when it works, it usually runs at normal speed.

Results vary: some programs work perfectly, some with glitches, some not at all. Programs that rely on Windows drivers — anti-cheat, some copy-protection, hardware dongles, VPN clients — generally fail.

### Checking compatibility first

Before you try, look the program up in the **WineHQ Application Database (AppDB)** at appdb.winehq.org, where users rate each program and version:

*Table 22.2 – WineHQ AppDB ratings.*

| Rating | Meaning |
|---|---|
| Platinum | Works without changes |
| Gold | Works with some configuration |
| Silver | Works, with minor problems |
| Bronze | Runs, but with significant problems |
| Garbage | Unusable |

Check each report's **date** and **Wine version**; an old Gold rating means little today.

### Installing Wine

The GUI route: open **Software Manager**, search for `wine`, and install the package from Mint's repositories [VERIFY: Mint 27 stable package name, e.g. `wine-installer`].

The terminal route:

```bash
sudo apt update
sudo apt install wine
```

**Check that it worked:**

```bash
wine --version
```

*Example output (yours will differ):*

```text
wine-10.0
```

Once installed, you can usually right-click a Windows `.exe` installer in Nemo and choose **Open With ▸ Wine Windows Program Loader** [VERIFY: Mint 27 stable].

> **🔒 SECURITY WARNING** — Windows malware can run under Wine and can read and damage the files in your home folder. Only run Windows programs from sources you would trust on Windows itself.

## 22.3 Bottles: Wine made manageable

**Bottles** is a graphical front end for Wine that gives each program its own **bottle** — an isolated Wine environment (also called a **prefix**). If one program breaks its bottle, the others are unaffected.

Install Bottles as a Flatpak from **Software Manager** (search for `Bottles` and pick the Flathub version), or:

```bash
flatpak install flathub com.usebottles.bottles
```

To run a program:

1. Open **Bottles** from the menu.
2. Click **Create New Bottle**, give it a name (for example `Accounts`), and choose an environment: **Application** for software, **Gaming** for games.
   *Bottles downloads the components it needs; this can take several minutes the first time.*
3. Open the bottle and click **Run Executable…**, then select the program's `.exe` installer.
4. Complete the Windows installer as normal.
5. Back in the bottle, the program appears under **Programs**; use the menu beside it to add a desktop entry [VERIFY: current Bottles labels].

[SCREENSHOT SS-22-01: Bottles "Create New Bottle" dialog. Annotate: (1) name field, (2) Application / Gaming / Custom environment choices, (3) Create button.]
*Figure 22.2 – Creating a separate bottle for one program.*

[SCREENSHOT SS-22-02: Inside a bottle, showing Run Executable button and the Programs list with an installed application. Annotate: (1) Run Executable, (2) installed program, (3) program menu.]
*Figure 22.3 – Running an installer inside a bottle.*

**Check that it worked:** the program starts from the bottle's **Programs** list.

> **ℹ IMPORTANT** — As a Flatpak, Bottles sees only some of your folders by default. If a program cannot find a file, grant access with the Flatseal app.

> **[TESTING PLACEHOLDER HT-22-1]** Run three commonly requested Windows programs (author to choose, e.g. a tax or accounting package, a utility and an older game) in Bottles on the reference laptop. *Author: record program, version, Bottles environment, result (works / glitches / fails) and AppDB rating at time of test. Do not publish this box.*

## 22.4 CrossOver: Wine with support

**CrossOver**, from CodeWeavers, is a paid product based on Wine. You pay for a polished installer, tested profiles for popular programs and technical support; it cannot run anything Wine fundamentally cannot. Use the free trial to test your program first [VERIFY: current trial terms and price at codeweavers.com].

## 22.5 Virtual machines: real Windows in a window

A **virtual machine** (VM) is a computer simulated in software. The program that runs it is a **hypervisor**; Linux is the **host** and Windows the **guest**. Because it really is Windows, compatibility is far higher than with Wine. The costs are memory, disk space, a Windows licence and weaker graphics.

[DIAGRAM DG-22-02: Virtual machine architecture – physical hardware (CPU with VT-x/AMD-V, RAM, storage, graphics) at the bottom; Linux Mint host plus hypervisor (KVM/QEMU or VirtualBox) above it; on top, side by side, the Windows 11 guest (virtual CPU, virtual RAM, virtual disk file, virtual TPM) and the user's normal Linux applications. Note: guest and host share the physical RAM.]
*Figure 22.4 – A virtual machine is a complete computer simulated inside your Linux system.*

### Hardware requirements

Your processor must support hardware virtualisation (Intel VT-x or AMD-V), and it must be **enabled in the UEFI firmware**. Check from the terminal:

```bash
lscpu | grep Virtualization
```

*Example output (yours will differ):*

```text
Virtualization:                       VT-x
```

or count the processor flags (this is the modern form of the older `egrep -c '(vmx|svm)' /proc/cpuinfo`):

```bash
grep -Ec '(vmx|svm)' /proc/cpuinfo
```

A result of `0` means virtualisation is unsupported or switched off. In the firmware setup, look for **Intel Virtualization Technology**, **VT-x**, **SVM Mode** or **AMD-V**, usually under **Advanced** or **CPU Configuration**.

For a Windows 11 guest, plan on a host with **at least 8 GB RAM, ideally 16 GB**, four cores and an SSD: the VM alone needs Windows 11's minimum of 4 GB RAM and 64 GB disk.

> **[TESTING PLACEHOLDER HT-22-2]** Windows 11 VM usability on an 8 GB and a 16 GB test machine (VirtualBox and virt-manager). *Author: record host specs, VM allocation, subjective responsiveness, and whether Office and a browser are usable. Do not publish measured figures until verified.*

### Limitations

- **Graphics.** Virtual graphics suit office software, not modern 3D games or GPU-heavy editing and CAD. GPU passthrough with KVM needs a second graphics card and expert knowledge.
- **USB passthrough.** You can hand a USB device (dongle, phone, label printer) to the guest; Linux cannot use it while attached.
- **Battery.** A running VM drains a laptop noticeably faster.

## 22.6 VirtualBox

**VirtualBox** (from Oracle) is the easiest hypervisor for beginners.

1. Open **Software Manager**, search for `VirtualBox`, and install it. Or:

```bash
sudo apt install virtualbox
```

2. To use USB devices in VMs, add yourself to the `vboxusers` group, then log out and back in:

```bash
sudo usermod -aG vboxusers $USER
```

### Secure Boot and module signing

VirtualBox's kernel modules are built on your machine. With Secure Boot on, they must be signed with a key the firmware trusts, so installation may ask you for a one-time password for **Machine Owner Key (MOK)** enrolment [VERIFY: Mint 27 stable prompt].

1. Choose a simple temporary password when prompted and remember it.
2. Restart. A blue **MOK management** screen appears before Linux starts.
3. Select **Enroll MOK**, then **Continue**, then **Yes**.
4. Type the temporary password and choose **Reboot**.

[SCREENSHOT SS-22-03: Photograph of the blue MOK management screen with "Enroll MOK" highlighted. Annotate: (1) Enroll MOK option, (2) keyboard-only navigation hint.]
*Figure 22.5 – Enrolling the signing key. This screen appears only once and times out after a few seconds, so be ready.*

> **🔒 SECURITY WARNING** — Do not disable Secure Boot to make VirtualBox work. Enrolling the key keeps Secure Boot's protection while trusting modules built on your own computer. If you missed the blue screen, re-run the enrolment with `sudo update-secureboot-policy --enroll-key` and restart [VERIFY: Mint 27 stable].

### The Extension Pack

Oracle's optional **Extension Pack** adds features such as remote display and disk encryption [VERIFY: current feature list]. It uses a separate licence, the **PUEL**, free for personal, educational or evaluation use but paid for business use [VERIFY]. Most home users do not need it; businesses should check the licence first.

### Creating a Windows 11 VM

1. Download the Windows 11 ISO image from microsoft.com.
2. In VirtualBox, click **New**, name the VM and select the ISO image.
3. Allocate **4 GB RAM or more** (never more than half your host's RAM) and **2 or more CPUs**.
4. Create a virtual disk of **at least 64 GB**.
5. Before starting, open **Settings ▸ System** and confirm that **Enable EFI**, **Enable Secure Boot** and **TPM 2.0** are selected. VirtualBox 7 provides an emulated TPM 2.0 for Windows 11 [VERIFY: VirtualBox version in Mint 27 repositories].
6. Click **Start** and install Windows normally.
7. After installation, choose **Devices ▸ Insert Guest Additions CD image** and run the installer inside Windows for better graphics, mouse integration and shared folders.

[SCREENSHOT SS-22-04: VirtualBox New Virtual Machine wizard, hardware step. Annotate: (1) base memory slider, (2) processors, (3) Enable EFI tick box.]
*Figure 22.6 – Allocating memory and processors. Stay in the green part of the slider.*

[SCREENSHOT SS-22-05: VirtualBox Settings ▸ System showing TPM version 2.0 and Secure Boot enabled. Annotate: (1) TPM drop-down, (2) Secure Boot tick box.]
*Figure 22.7 – Windows 11 needs TPM 2.0 and Secure Boot in the VM's settings.*

**Check that it worked:** inside Windows, **Settings ▸ System ▸ About** shows Windows 11 and the window resizes smoothly after Guest Additions are installed.

## 22.7 KVM, QEMU and virt-manager

> **⛭ ADVANCED PROCEDURE** — Prerequisite: comfort with the terminal (Chapter 21). Risk: low to your data, but setup has more moving parts than VirtualBox. Beginners can skip this section.

Linux's built-in hypervisor, **KVM**, works with **QEMU** and is managed graphically by **virt-manager**. It generally performs better than VirtualBox, needs no MOK enrolment, and is free for any use.

```bash
sudo apt install virt-manager qemu-system-x86 libvirt-daemon-system ovmf swtpm swtpm-tools
sudo usermod -aG libvirt $USER
```

Log out and back in. Then:

1. Open **Virtual Machine Manager** and click **Create a new virtual machine**.
2. Choose **Local install media**, select the Windows 11 ISO, and allocate memory, CPUs and a 64 GB+ disk.
3. On the final page, tick **Customize configuration before install**.
4. Under **Overview**, set **Firmware** to a UEFI option with Secure Boot (its name includes `secboot`).
5. Click **Add Hardware ▸ TPM**, choose **Emulated**, version **2.0**. The `swtpm` package provides this.
6. Click **Begin Installation**.

[SCREENSHOT SS-22-06: virt-manager Add Hardware dialog with TPM selected, Emulated model, version 2.0. Annotate: (1) TPM in the hardware list, (2) type Emulated, (3) version 2.0.]
*Figure 22.8 – Adding an emulated TPM 2.0 in virt-manager.*

For best disk and network speed, Windows guests also need the separately downloaded **VirtIO drivers**.

> **ℹ IMPORTANT** — Do not run VirtualBox VMs and KVM VMs at the same time. Pick one hypervisor.

## 22.8 Windows licensing in a virtual machine

Running Windows in a VM requires a **valid Windows licence**:

- A **retail** licence can generally be moved to a new device, including a VM, once removed from the old one.
- An **OEM** licence came pre-installed, often with the key in the firmware. It is generally tied to that hardware and not transferable to another computer [VERIFY: Microsoft OEM licence terms]. Check the licence terms before using it in a VM even on the same laptop [VERIFY].
- Businesses should ask their IT provider about volume licensing virtualisation rights.

> **ℹ IMPORTANT** — Do not use activation workarounds or unofficial keys. Pirated "activators" are a common source of malware.

## 22.9 Remote Desktop: using a Windows PC from Linux

If you still have a Windows PC, you can control it from Linux.

**Remmina** [VERIFY: preinstalled in Mint 27 stable] connects using RDP (Remote Desktop Protocol). The Windows PC must run **Pro**, **Enterprise** or **Education** with **Settings ▸ System ▸ Remote Desktop** switched on; Windows Home cannot accept RDP connections.

1. Open **Remmina** from the menu.
2. Choose **RDP** from the drop-down and type the Windows PC's name or IP address (see Chapter 24, *Networking and File Sharing*).
3. Enter your Windows username and password when asked.

[SCREENSHOT SS-22-07: Remmina main window with RDP selected and an address entered. Annotate: (1) protocol drop-down, (2) address field, (3) saved connection list.]
*Figure 22.9 – Connecting to a Windows PC with Remmina.*

> **🔒 SECURITY WARNING** — Never expose Remote Desktop directly to the internet by forwarding port 3389 on your router. Use it on your local network or through a VPN (Chapter 24).

Businesses can also subscribe to cloud-hosted Windows desktops (**Windows 365**, **Azure Virtual Desktop**), reached through Microsoft's **Windows App**. There is no native Linux version, but a browser client exists [VERIFY: current Linux access options].

## 22.10 Common mistakes

- **Trying a VM before checking for a web version or native alternative.**
- **Giving a VM too much RAM**, starving Linux and making both slow.
- **Disabling Secure Boot** instead of enrolling the MOK key.
- **Assuming an OEM Windows key can be reused** in a VM on another computer.

## 22.11 Troubleshooting

*Table 22.3 – Quick fixes. See Chapter 29 for more.*

| Symptom | Likely cause and fix |
|---|---|
| Program installs in Wine but will not start | Check AppDB for required settings; try a fresh bottle in Bottles. |
| VirtualBox: "Kernel driver not installed" | Secure Boot key not enrolled. Repeat MOK enrolment (Section 22.6). |
| "VT-x is not available" / "KVM acceleration not available" | Virtualisation disabled in firmware, or another hypervisor is running. |
| Windows 11 setup says "This PC can't run Windows 11" | TPM 2.0 or Secure Boot not enabled in VM settings. |
| USB device not visible in VirtualBox | Add yourself to `vboxusers` and log out and in. |

## 22.12 Chapter summary

Work down the ladder: native alternative, web version, Wine or Bottles, CrossOver, VM, dual-boot, Windows PC. Wine translates rather than emulates, and results vary. VirtualBox is the easiest route to real Windows; virt-manager performs better but asks more. Windows 11 VMs need emulated TPM 2.0, Secure Boot, 8–16 GB host RAM and a valid licence. Remmina reaches an existing Windows Pro PC.

## 22.13 Practical exercises

1. List every Windows program you still use. For each, write which rung of the ladder you will try first.
2. Look up your most important program on the WineHQ AppDB.
3. Run `lscpu | grep Virtualization`. If nothing appears, find the virtualisation option in your firmware.
4. Install Bottles and run a small, trusted Windows utility in an **Application** bottle.
5. *(Optional, 8 GB+ RAM)* Create a Windows 11 VM in VirtualBox using an official ISO image and your own licence.

## 22.14 Key terminology

- **Compatibility layer** — software that translates one system's requests into another's (Wine).
- **Prefix / bottle** — a self-contained Wine environment.
- **Virtual machine (VM)** — a simulated computer running its own operating system.
- **Hypervisor** — the software that runs VMs (VirtualBox, KVM).
- **VT-x / AMD-V** — processor features that make virtualisation fast.
- **TPM** — Trusted Platform Module, a security chip Windows 11 requires; VMs can emulate one.
- **MOK** — Machine Owner Key, used to trust self-built kernel modules under Secure Boot.
- **RDP** — Remote Desktop Protocol, used to control a Windows PC over the network.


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


# Chapter 24 – Networking and File Sharing

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Connect to wired, wireless, hidden and enterprise (eduroam-style) networks.
> - Explain IP addresses, DHCP and DNS, and check them with four commands.
> - Open Windows and NAS shared folders from Nemo, and share a folder from Mint.
> - Use SSH to work on another computer securely.
> - Set up a VPN and understand the limits of work VPNs on a personal device.
> - Send files between nearby computers and phones with Warpinator.

## 24.1 Connecting to a network

Linux Mint manages connections with **NetworkManager**. Its icon sits at the right of the panel.

- **Ethernet:** plug in the cable. Mint connects automatically.
- **Wi-Fi:** click the network icon, choose your network, and type the password. Tick the option to connect automatically.

[SCREENSHOT SS-24-01: Network applet menu open, listing nearby Wi-Fi networks. Annotate: (1) connected network, (2) signal and padlock icons, (3) Network Settings link, (4) hidden network option.]
*Figure 24.1 – The network menu in the panel.*

### Hidden networks

A hidden network does not broadcast its name. Click the network icon and choose **Connect to Hidden Network…** [VERIFY: Mint 27 stable label], then type the exact network name (SSID), security type and password. Hiding a network is not a security measure; a good WPA2 or WPA3 password is.

### Enterprise Wi-Fi and eduroam

Universities, hospitals and many workplaces use **WPA2-Enterprise** or **WPA3-Enterprise**, where you sign in with your own username and password rather than a shared key. **eduroam**, the academic roaming network, is the best-known example.

You will be asked for:

- **Authentication method** — often **Protected EAP (PEAP)** or **Tunneled TLS**, with **MSCHAPv2** or **PAP** inside.
- **CA certificate** — the certificate that proves you are talking to your institution's genuine server.
- **Domain** — your institution's server name, for example `radius.example.ac.uk`.
- **Username and password** — your institutional login, often in the form `name@institution.ac.uk`.

Your IT department publishes the correct values. Many eduroam institutions offer a configuration tool (geteduroam or the eduroam CAT installer) with a Linux version that sets this up for you [VERIFY: current Linux availability].

> **🔒 SECURITY WARNING** — Do not tick **No CA certificate is required** to make an enterprise network connect. Without the certificate check, a fake access point can capture your password. Ask IT for the certificate instead.

[SCREENSHOT SS-24-02: Wi-Fi security dialog for an enterprise network. Annotate: (1) Security: WPA & WPA2 Enterprise, (2) Authentication: Protected EAP, (3) CA certificate field, (4) Domain field, (5) username/password fields.]
*Figure 24.2 – Enterprise Wi-Fi settings. Your IT department provides the values.*

## 24.2 IP addresses, DHCP and DNS in plain English

Every device on a network has an **IP address**, like a house number. At home these are **private** addresses, usable only inside your network:

*Table 24.1 – Private IPv4 address ranges.*

| Range | Typically seen |
|---|---|
| 192.168.0.0 – 192.168.255.255 | Most home routers |
| 10.0.0.0 – 10.255.255.255 | Some ISPs' routers, businesses |
| 172.16.0.0 – 172.31.255.255 | Businesses |

Your router hands out these addresses automatically using **DHCP** (Dynamic Host Configuration Protocol). The router is also your **gateway** to the internet.

**DNS** (Domain Name System) is the internet's phone book: it turns names such as `linuxmint.com` into IP addresses. If DNS fails, websites will not load even though the connection is up.

Four commands show what is happening:

```bash
ip a
ip route
ping -c 4 linuxmint.com
resolvectl status
```

*Example output from `ip route` (yours will differ):*

```text
default via 192.168.1.1 dev wlp2s0 proto dhcp src 192.168.1.23 metric 600
192.168.1.0/24 dev wlp2s0 proto kernel scope link src 192.168.1.23 metric 600
```

- `ip a` lists network adapters and their addresses. Look for `inet 192.168…` under your Wi-Fi (`wl…`) or Ethernet (`en…`) adapter.
- `ip route` shows the gateway (`default via`).
- `ping -c 4` sends four test messages and reports replies. Replies by name prove both connection and DNS work.
- `resolvectl status` shows which DNS servers are in use.

> **✔ BEGINNER TIP** — If `ping -c 4 1.1.1.1` works but `ping -c 4 linuxmint.com` does not, the connection is fine and DNS is the problem. Chapter 29, *Solving Common Linux Problems*, covers the fix.

## 24.3 Opening Windows and NAS shared folders (SMB)

Windows shares files using **SMB** (Server Message Block), and Linux speaks it through **Samba**.

[DIAGRAM DG-24-01: Home network file sharing – router in centre; Mint laptop, Windows PC (shared folder), NAS (SMB/NFS shares), Android phone (Warpinator) around it; labelled arrows: Mint ↔ Windows "SMB", Mint ↔ NAS "SMB/NFS", Mint ↔ phone "Warpinator", Mint → other Linux "SSH".]
*Figure 24.3 – How devices on a home network share files with Linux Mint.*

To open a share:

1. Open **Nemo** (the file manager).
2. Press **Ctrl**+**L** to show the location bar.
3. Type `smb://server/share` — for example `smb://office-pc/Documents` or `smb://192.168.1.50/Documents` — and press **Enter**.
4. Enter the **username** and **password** of an account on that computer (for a Microsoft-account PC, usually the email address and its password). Leave **Domain** as `WORKGROUP` unless told otherwise.
5. Choose whether to remember the password, then click **Connect**.

[SCREENSHOT SS-24-03: Nemo with smb://office-pc/Documents in the location bar and the credentials dialog. Annotate: (1) location bar, (2) username, (3) domain, (4) password and remember options.]
*Figure 24.4 – Connecting to a Windows shared folder in Nemo.*

**Check that it worked:** the share's files appear and a drive icon appears in Nemo's sidebar. Bookmark it with **Ctrl**+**D**.

Browsing via **Network** in the sidebar may not show Windows PCs, because modern Windows no longer advertises shares the old way. Typing the address always works.

### SMB1 and old NAS boxes

**SMB1**, the original 1980s version, is disabled by default in modern Samba and in Windows because of serious security flaws (it was used by the WannaCry ransomware). Some older NAS boxes and routers with USB ports only support SMB1.

> **🔒 SECURITY WARNING** — Do not re-enable SMB1 on your Linux computer to reach an old device. Update the device's firmware to enable SMB2 or SMB3; if no update exists, the device is past its safe life. Copy your data off it (using a USB connection if necessary) and replace it.

### NAS devices

A **NAS** (Network Attached Storage) from Synology, QNAP or a self-built TrueNAS system usually offers SMB shares, which you open exactly as above. Many also offer **NFS**, the native Unix file-sharing protocol, which can be faster between Linux machines. Install the client with `sudo apt install nfs-common` and connect in Nemo with `nfs://nas/volume1/share` [VERIFY: Nemo NFS support in Mint 27]. If unsure, use SMB.

> **[TESTING PLACEHOLDER HT-24-1]** SMB access from Mint 27 to (a) a Windows 11 shared folder with a Microsoft account and (b) a NAS. *Author: record steps that worked, credential format, and whether Network browsing showed the devices. Do not publish this box.*

## 24.4 Sharing a folder from Linux Mint

1. In Nemo, right-click the folder and choose **Sharing Options** [VERIFY: Mint 27 stable].
2. If prompted, install the sharing service (the `samba` and `nemo-share` packages) and log out and back in.
3. Tick **Share this folder**. Tick **Allow others to create and delete files** only if needed.
4. Set a Samba password for your account (separate from your login password):

```bash
sudo smbpasswd -a $USER
```

5. On the Windows PC, open File Explorer and type `\\mint-laptop\foldername` in the address bar, using your Mint computer's name.

[SCREENSHOT SS-24-04: Nemo Folder Sharing dialog. Annotate: (1) Share this folder, (2) share name, (3) allow others to create and delete files, (4) guest access option.]
*Figure 24.5 – Sharing a folder from Nemo.*

> **🔒 SECURITY WARNING** — Avoid **Guest access** except on a fully trusted home network. If you have enabled Mint's firewall (Chapter 25, *Security, Privacy and System Updates*), allow Samba with `sudo ufw allow samba`, and remove the rule with `sudo ufw delete allow samba` when you stop sharing.

## 24.5 SSH: secure remote access

**SSH** (Secure Shell) gives you an encrypted terminal on another computer. It is how technicians manage Linux servers, Raspberry Pis and NAS boxes.

The SSH **client** is already installed:

```bash
ssh alex@192.168.1.60
```

The first time, you are asked to confirm the other computer's **fingerprint**; type `yes`. Then enter that account's password. Type `exit` to disconnect.

Only install the SSH **server** on a Mint computer if you need to reach *it* from elsewhere:

```bash
sudo apt install openssh-server
```

**Key-based authentication** is safer than passwords. You create a key pair; the public half goes on the remote computer.

```bash
ssh-keygen -t ed25519
ssh-copy-id alex@192.168.1.60
```

Protect the private key with a passphrase when `ssh-keygen` asks.

> **🔒 SECURITY WARNING** — Never forward port 22 on your router to expose SSH to the internet without key-only authentication and updates in place. For remote access from outside, use a VPN instead. Remove the server with `sudo apt remove openssh-server` when you no longer need it.

## 24.6 VPNs

A **VPN** (Virtual Private Network) creates an encrypted tunnel from your computer to another network. Uses include privacy on public Wi-Fi, reaching your home or office network, and commercial privacy services.

**WireGuard and OpenVPN** are supported in NetworkManager. Open **Network Settings**, click **+** beside **VPN**, and choose **Import from file…** to load the `.conf` (WireGuard) or `.ovpn` (OpenVPN) file provided by your VPN service or router [VERIFY: Mint 27 stable labels; OpenVPN plug-in installed by default].

[SCREENSHOT SS-24-05: Network Settings – Add VPN dialog showing OpenVPN, WireGuard and Import from file options. Annotate: (1) Import from file, (2) WireGuard, (3) OpenVPN.]
*Figure 24.6 – Importing a VPN configuration file.*

**Commercial VPN services** such as Proton VPN and Mullvad offer Linux apps or configuration files; check before subscribing.

**Work VPNs:** Cisco Secure Client (formerly AnyConnect), Palo Alto GlobalProtect and FortiClient all have Linux versions [VERIFY: current Linux support]. However, many organisations allow only company-managed devices on their VPN, and may check for specific security software. Ask IT before connecting a personal Linux computer.

> **ℹ IMPORTANT** — Using an open-source client such as OpenConnect to reach a work VPN may be technically possible but against company policy. Get permission first.

## 24.7 Warpinator: quick local file transfer

**Warpinator**, a Linux Mint tool, sends files between computers on the same network without cloud services or USB sticks.

1. Open **Warpinator** on both Linux computers.
2. Each appears in the other's list. Select the recipient, click **Send Files**, and choose the files.
3. The recipient accepts the transfer.

[SCREENSHOT SS-24-06: Warpinator window showing two nearby devices, one selected, with Send Files button. Annotate: (1) device list, (2) Send Files, (3) transfer progress.]
*Figure 24.7 – Sending files to another computer with Warpinator.*

Compatible apps for Android and Windows exist but are made by independent developers, not the Mint project [VERIFY: current Android and Windows clients]. All devices must use the same **group code**, set in Warpinator's preferences. If transfers fail with the firewall enabled, allow Warpinator's ports as shown in its preferences.

> **[TESTING PLACEHOLDER HT-24-2]** Warpinator transfers Mint 27 ↔ Mint 27, Mint ↔ Android, Mint ↔ Windows 11. *Author: record client names and versions, success, and firewall changes needed. Do not publish this box.*

## 24.8 Home and office networks

At home you control the router, so sharing, SSH and Warpinator are all yours to set up. In an office, the network belongs to someone else: shared drives may require a domain username (`OFFICE\alex`), printers may be centrally managed, and personal devices may be confined to a guest network. Linux works on most office networks, but **Active Directory** domain sign-in, Group Policy and device management tools aimed at Windows will not apply. Small businesses should plan this with their IT provider before switching staff machines.

## 24.9 Common mistakes

- **Typing `\\server\share` in Nemo.** Linux uses `smb://server/share`.
- **Disabling the CA certificate check** to make eduroam connect.
- **Enabling SMB1** for an old NAS.
- **Exposing SSH or Remote Desktop** directly to the internet.
- **Connecting a personal device to a work VPN** without permission.

## 24.10 Troubleshooting

*Table 24.2 – Quick fixes. See Chapter 29 for more.*

| Symptom | Likely cause and fix |
|---|---|
| Connected but no websites | DNS problem; test with `ping -c 4 1.1.1.1` and check `resolvectl status`. |
| Windows share "not found" | Use the IP address; check the PC's sharing and network profile is **Private**. |
| Share asks for password repeatedly | Wrong credential format; try the Microsoft account email or `PCNAME\user`. |
| Old NAS refuses connection | SMB1-only device; update firmware or replace. |
| Warpinator cannot see the other device | Different networks, mismatched group code, or firewall. |

## 24.11 Chapter summary

NetworkManager handles wired, wireless, hidden and enterprise networks; keep certificate checks on. IP addresses, DHCP and DNS can be checked with `ip a`, `ip route`, `ping` and `resolvectl status`. Open Windows and NAS shares with `smb://` in Nemo, never re-enable SMB1, and share folders through Nemo's Sharing Options. SSH gives secure remote terminals; VPNs import into NetworkManager, but work VPNs need IT's permission. Warpinator moves files locally.

## 24.12 Practical exercises

1. Run `ip a` and `ip route`, and write down your IP address and gateway.
2. Run `ping -c 4 linuxmint.com`. Did you get four replies?
3. Open a shared folder on another computer or NAS with `smb://` and bookmark it.
4. Share a test folder from Mint and open it from another computer. Then stop sharing it.
5. Send a file to another device with Warpinator.

## 24.13 Key terminology

- **IP address** — a device's number on a network.
- **DHCP** — automatic assignment of IP addresses by the router.
- **DNS** — converts names into IP addresses.
- **Gateway** — the router that connects your network to the internet.
- **SMB / Samba** — the Windows file-sharing protocol / its Linux implementation.
- **NAS / NFS** — network storage device / Unix file-sharing protocol.
- **SSH** — encrypted remote terminal access.
- **VPN** — an encrypted tunnel to another network.
- **WPA2/WPA3-Enterprise** — Wi-Fi security with individual logins and server certificates.


# Chapter 25 – Security, Privacy and System Updates

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain the principle of least privilege and why you use a standard account with `sudo` rather than working as root.
> - Create a standard user account for another member of your household.
> - Recognise when an administrator password prompt is legitimate and when to be suspicious.
> - Keep Linux Mint up to date, including kernel updates, and configure automatic updates.
> - Turn on and check the firewall, and choose sensible disk-encryption options.
> - Judge realistic threats on Linux — phishing, malicious software and risky install sources — and apply a security checklist.

## 25.1 Security fundamentals: what actually protects you

Linux has a good security reputation, and much of it is earned. But most of your protection comes from a few habits and design choices, not from the name of the operating system.

The key design choice is **least privilege**: each program and person gets only the access they need. On Linux Mint, the account you created during installation is an administrator account, but it does not *act* with administrator power until you ask it to.

That request is made through `sudo` ("superuser do"). When a task needs system-wide changes — installing software, editing files outside your home folder — Mint asks for your password. Everything else runs with ordinary permissions, so a malicious document can damage your own files but cannot quietly rewrite the system.

The all-powerful **root** account is locked for direct login by default; leave it that way.

### Open source is not a guarantee

You will often read that open-source software is safe because "anyone can read the code". Anyone *can*; that does not mean anyone *has*. Open source makes auditing possible, not automatic.

The clearest example is the **xz-utils backdoor** (CVE-2024-3094), discovered in March 2024. A contributor spent a long period earning a project's trust, then hid malicious code in a compression library used by many Linux systems. It was caught before reaching most stable distributions, largely because a developer investigated an unexplained slowdown. [VERIFY: confirm that Ubuntu LTS and Linux Mint stable releases were not shipped the affected versions, per Ubuntu security notice.]

The open model let the problem be found and fixed in public within days; it also showed that a patient attacker can get very close. Your defences are updates, trusted sources and scepticism.

[DIAGRAM DG-25-01: Layers of protection – user habits (outer) → browser and software sources → firewall and updates → standard account and sudo → disk encryption (inner, protects data if the device is stolen).]
*Figure 25.1 – Security comes in layers. No single layer stops everything.*

## 25.2 User accounts and permissions

Every person who uses the computer should have their own account, so that files and settings stay separate and one person's mistake cannot damage another's documents.

Mint has two account types:

- **Standard** – can use the computer, install Flatpak apps for themselves where allowed, and change their own settings, but cannot make system-wide changes.
- **Administrator** – belongs to the `sudo` group and can authorise system changes with their own password.

### Adding a standard account for a family member

Prerequisites: you are signed in with an administrator account.

1. Open **Menu ▸ Administration ▸ Users and Groups**. *You are asked for your password.*
2. Click **Add** (the **+** button).
3. Set **Account Type** to **Standard**.
4. Enter the person's full name and a short username (lower case, no spaces).
5. Click **Add**. *The new account appears in the list.*
6. With the account selected, click the **Password** field and set an initial password. Tell the person to change it at first sign-in.

[SCREENSHOT SS-25-01: Users and Groups – Add user dialogue. Annotate: (1) Account Type set to Standard, (2) full name, (3) username, (4) Add button.]
*Figure 25.2 – Creating a standard account. Only give administrator rights to people who maintain the computer.*

**Check that it worked:** sign out, sign in as the new user and try to install updates in **Update Manager** — you should be refused or asked for an administrator's password.

You can see which groups your own account belongs to with:

```bash
groups
```

*Example output (yours will differ):*

```text
alex adm cdrom sudo dip plugdev lpadmin sambashare
```

If `sudo` appears, the account is an administrator. In **Users and Groups**, changing **Account Type** between **Standard** and **Administrator** adds or removes this membership for you.

> **✔ BEGINNER TIP** — On a household computer, one administrator account (yours) and standard accounts for everyone else is the safest arrangement.

## 25.3 The password prompt – when to be suspicious

Mint asks for your password in two ways: a graphical **authentication** dialogue (for example when you open Update Manager or Driver Manager) and the `[sudo] password for…` line in the terminal. Your typed password may show as asterisks or not at all [VERIFY: Mint 27 stable sudo password feedback]; both are normal.

A prompt is legitimate when **you** have just started an action that obviously needs system access. Be suspicious when:

- a prompt appears without you doing anything;
- a web page, email attachment or downloaded script asks you to run a command beginning with `sudo`;
- a "helper" in a forum post or video tells you to paste a long one-line command, especially one containing `curl … | sudo bash`;
- an application that should not need system access (a game, a PDF reader) asks for it.

If in doubt, click **Cancel**.

> **🔒 SECURITY WARNING** — Typing your password into a prompt gives that program full control of the system. Never enter it for a command you do not understand. If you already have, disconnect from the network, change your password (**Menu ▸ Preferences ▸ Account Details**, or `passwd` in the terminal) and seek help before continuing.

## 25.4 Security updates

Updates fix security holes; unpatched software is the commonest way computers on any operating system are compromised.

### Using Update Manager

**Update Manager** (the shield icon in the system tray) checks Mint's and Ubuntu's repositories and changes its icon when updates are available.

1. Click the **Update Manager** icon, or open **Menu ▸ Administration ▸ Update Manager**.
2. Review the list. Security updates are marked; kernel updates are listed separately.
3. Click **Install Updates** and enter your password.
4. If prompted, restart the computer.

[SCREENSHOT SS-25-02: Update Manager main window with several updates listed. Annotate: (1) security update marker, (2) kernel update entry, (3) Install Updates button, (4) tray icon.]
*Figure 25.3 – Update Manager. Install security updates promptly.*

### Automatic updates

Mint can install updates for you. Open **Update Manager ▸ Edit ▸ Preferences** and look on the **Automation** tab for the option to apply updates automatically, and for automatic removal of obsolete kernels. [VERIFY: Mint 27 stable – Preferences tab name and option wording.]

[SCREENSHOT SS-25-03: Update Manager Preferences – Automation tab. Annotate: (1) automatic package updates switch, (2) automatic maintenance / remove obsolete kernels switch.]
*Figure 25.4 – Automatic updates suit computers used by people who will not install updates themselves.*

> **✔ BEGINNER TIP** — Turn on automatic updates on a family member's computer. On your own, installing by hand weekly is equally good — if you actually do it.

### Kernel updates and livepatch

The **kernel** is the core of the operating system. Kernel updates arrive through Update Manager like any other update, but they only take effect after a restart. Mint keeps older kernels installed so that, if a new kernel causes problems, you can choose the previous one from the boot menu (see Chapter 29, *Solving Common Linux Problems*).

Ubuntu's **Livepatch** (part of Ubuntu Pro) applies some kernel fixes without a restart; it is not part of Mint. In practice: restart within a day or two of a kernel update.

## 25.5 The firewall

A **firewall** decides which network connections are allowed in and out. Mint uses **ufw** ("uncomplicated firewall") with a graphical front end called **Firewall Configuration** (`gufw`).

At home, your router already blocks most unsolicited incoming connections. A local firewall adds a second layer that matters most on public Wi-Fi.

The firewall is not switched on automatically in a new Mint installation; the **Welcome Screen** offers it as a first step. [VERIFY: Mint 27 stable – firewall default state and Welcome Screen entry.]

### Turning the firewall on

1. Open **Menu ▸ Preferences ▸ Firewall Configuration** [VERIFY: Mint 27 stable menu location] and enter your password.
2. Leave **Profile** on **Home**.
3. Switch **Status** on. *The shield graphic turns coloured.*
4. Confirm that **Incoming** is **Deny** and **Outgoing** is **Allow**. These are the defaults when ufw is enabled.

[SCREENSHOT SS-25-04: Firewall Configuration window with Status on. Annotate: (1) Status switch, (2) Profile, (3) Incoming Deny, (4) Outgoing Allow, (5) Rules tab.]
*Figure 25.5 – With incoming connections denied, programs on your computer can still reach the internet normally.*

**Check that it worked:** open a terminal and run:

```bash
sudo ufw status verbose
```

*Example output (yours will differ):*

```text
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), disabled (routed)
New profiles: skip
```

If you share files (Chapter 24, *Networking and File Sharing*), add the preconfigured **Samba** rule on the **Rules** tab.

> **🔒 SECURITY WARNING** — If you switch the firewall off to diagnose a network problem, your computer accepts incoming connections from the local network. Switch it back on in **Firewall Configuration** (or `sudo ufw enable`) as soon as the test is finished, and add a specific rule instead of leaving it disabled.

## 25.6 Disk encryption

An account password does not protect files on a drive removed and read elsewhere. **Full-disk encryption** does.

- **LUKS** (Linux Unified Key Setup) is the standard Linux disk-encryption system. You choose it during installation, and you then type a passphrase at every start-up before Mint loads. [VERIFY: Mint 27 stable – encryption option and label in the new live-installer.]
- **Home-folder encryption** (encrypting only `/home`) was offered by older Mint installers. It relied on software that is no longer maintained and is not recommended for new installations. [VERIFY: confirm removal in Mint 27 installer.]

Encryption is strongly worth having on laptops; on a desktop that never leaves the house it is optional.

> **⚠ DATA LOSS WARNING** — If you forget a LUKS passphrase, nobody can recover your data — not Mint, not a repair shop. Write the passphrase down and store it somewhere safe and separate from the computer, and keep backups (Chapter 26, *Backups and Disaster Recovery*).

### Encrypting a USB drive

Use the **Disks** utility for USB sticks that carry personal documents.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the selected drive. Copy any files you need off it first, and check the drive name and size twice before clicking **Format**.

1. Insert the USB drive and open **Menu ▸ Accessories ▸ Disks**.
2. Select the USB drive in the left-hand list. Check its size matches.
3. Select the partition, click the gear icon and choose **Format Partition**.
4. Choose an **Ext4** type with password protection (LUKS). [VERIFY: Mint 27 stable – exact option label in Disks.]
5. Enter a strong passphrase twice and click **Format**.

[SCREENSHOT SS-25-05: Disks – Format Volume dialogue with password-protected (LUKS) option selected. Annotate: (1) selected USB drive, (2) LUKS option, (3) passphrase fields.]
*Figure 25.6 – An encrypted USB drive. Windows cannot open this format without extra software.*

**Check that it worked:** remove and reinsert the drive. Mint should ask for the passphrase before showing its contents.

## 25.7 Passwords, phishing and malware

### Password management

Use a different strong password for each account, stored in a **password manager**. KeePassXC (in Software Manager) keeps an encrypted database on your computer; Bitwarden and similar services offer Linux apps and browser extensions [VERIFY: current Linux client availability]. Turn on two-factor authentication for email and banking.

### Phishing

**Phishing** — fake emails, messages and websites that trick you into handing over passwords or money — works identically on every operating system. Check the address bar, distrust urgency, and contact companies through their known website or phone number.

### Malware on Linux

Linux malware exists: ransomware aimed at Linux servers, cryptocurrency miners on poorly secured machines, malicious packages in programming-language repositories, and malicious browser extensions. Desktop Linux is a smaller target than Windows; that reduces risk, not removes it.

Most home users do not need commercial antivirus on Linux; updates, trusted sources and care protect you. **ClamAV** (with the **ClamTk** graphical front end, in Software Manager) is mainly useful for scanning files you will pass on to Windows users, or checking a suspicious download.

```bash
sudo apt install clamav clamtk
```

[SCREENSHOT SS-25-06: ClamTk main window ready to scan a folder. Annotate: (1) Scan a directory, (2) update signatures status.]
*Figure 25.7 – ClamTk is a simple scanner, most useful for files you will share with Windows users.*

## 25.8 Browser security and safe software installation

- Keep it updated — Firefox in Mint updates through Update Manager.
- Install few extensions, only from the official add-on store; they can read everything you do on web pages.
- A content blocker such as **uBlock Origin** for Firefox reduces exposure to malicious adverts.

For software, follow the rules from Chapter 15, *Installing and Removing Software*:

1. Use **Software Manager** and the Mint/Ubuntu repositories first.
2. For Flatpaks, prefer apps marked as **verified** on Flathub, which means the publisher has confirmed they are the genuine developer.
3. Avoid random PPAs (personal package archives) and "install scripts" from websites. A PPA can replace core system packages; a script run with `sudo` can do anything.
4. Download `.deb` files only from the vendor's official site.

## 25.9 Privacy

Linux Mint does not include advertising or usage telemetry, and it does not require an online account to use the computer. [VERIFY: confirm "no telemetry" against Linux Mint official documentation or blog statement.] Update Manager and Software Manager do contact servers to download package lists and software, as any update system must.

Your privacy depends far more on your browser, email provider and online accounts than on the operating system. Review Firefox's **Settings ▸ Privacy & Security** (try **Strict** tracking protection), and the privacy settings of your Google, Microsoft or Apple accounts — they follow you to Linux.

*Table 25.1 – Security checklist for a Linux Mint home computer*

| Task | How | How often | Done? |
|---|---|---|---|
| Install updates | Update Manager (or enable automation) | Weekly | ☐ |
| Restart after kernel updates | Menu ▸ Quit ▸ Restart | Within 1–2 days | ☐ |
| Firewall on | `sudo ufw status verbose` shows *active* | Check monthly | ☐ |
| Separate standard accounts for others | Users and Groups | Once, then as needed | ☐ |
| Laptop disk encrypted (LUKS) | Chosen at installation | Once | ☐ |
| Password manager and 2FA | KeePassXC or similar | Ongoing | ☐ |
| Browser extensions reviewed | Firefox ▸ Add-ons and themes | Every three months | ☐ |
| Backups tested | Chapter 26 | Monthly | ☐ |

## 25.10 Common mistakes

- **Running everything with `sudo`.** It can leave root-owned files in your home folder.
- **Giving every family member administrator rights.** Use standard accounts.
- **Postponing restarts indefinitely.** Kernel fixes are not active until you restart.
- **Pasting commands you do not understand**, especially anything piping a download into `sudo bash`.
- **Assuming Linux means "no viruses".**
- **Forgetting the encryption passphrase.** There is no recovery.

## 25.11 Troubleshooting

*Table 25.2 – Quick troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Update Manager reports a mirror error | Mirror temporarily unavailable | Edit ▸ Software Sources, choose another mirror (see Chapter 29) |
| File sharing stopped working after enabling the firewall | No rule for Samba | Add the Samba rule in Firewall Configuration |
| Standard user cannot install an app | Expected behaviour | An administrator installs it, or use a per-user Flatpak where allowed |
| Encrypted USB not readable on Windows | LUKS is a Linux format | Use an exFAT drive for sharing, and encrypt sensitive files separately |
| Unexpected password prompt | Unknown program requesting access | Cancel, then investigate before re-trying |

## 25.12 Chapter summary

Mint's security rests on least privilege: you authorise system changes with your password through `sudo`. Give others standard accounts and distrust password prompts you did not cause. Install updates promptly and restart after kernel updates. Turn on the firewall and choose LUKS encryption on laptops. Open source enables auditing but, as xz-utils showed, does not guarantee it. Phishing, malicious extensions and untrusted install sources are the realistic threats.

## 25.13 Practical exercises

1. Run `groups` and note whether your account is in the `sudo` group.
2. Create a standard test account in **Users and Groups**, sign in to it, and confirm it cannot install system updates. Delete the account afterwards.
3. Open **Update Manager ▸ Edit ▸ Preferences** and decide whether automatic updates suit you. Record your decision.
4. Turn on the firewall and confirm the result with `sudo ufw status verbose`.
5. Print Table 25.1 and complete it for your computer.

## 25.14 Key terminology

- **Least privilege** – giving each user and program only the access it needs.
- **sudo** – the command (and permission) that lets an administrator run a task with system-wide rights after entering their password.
- **root** – the all-powerful system account; locked for login in Mint by default.
- **Livepatch** – an Ubuntu Pro service that applies some kernel fixes without a restart; not included in Mint.
- **Firewall / ufw / gufw** – software that filters network connections; ufw is Mint's firewall and gufw (Firewall Configuration) its graphical tool.
- **LUKS** – the standard Linux full-disk encryption system.
- **PPA** – personal package archive; a third-party software repository for Ubuntu-based systems.
- **Supply-chain attack** – compromising software at its source so that it reaches users through normal updates.


# Chapter 26 – Backups and Disaster Recovery

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain the difference between a system snapshot and a personal file backup.
> - Set up Timeshift with a sensible snapshot type, location and schedule.
> - Restore a Timeshift snapshot from the desktop and from a live USB session.
> - Back up personal files with Déjà Dup, a simple copy or `rsync`.
> - Plan off-site and network backups and practise restoring from them.
> - Create and look after recovery media.

## 26.1 Snapshots are not backups

In Chapter 6, *Backing Up Everything Before You Begin*, you protected your Windows files before installing Linux. This chapter sets up the ongoing protection for your new system. It starts with the single most common misunderstanding.

> **ℹ IMPORTANT** — **Timeshift snapshots are NOT backups of your personal files.** By default Timeshift excludes your home folder — your documents, photos, email and browser data. Snapshots are also usually stored on the same disk as the system, so if that disk fails or the laptop is stolen, the snapshots go with it. Timeshift protects the *operating system*. You need a separate backup for your *files*.

Think of it as two jobs:

- **System snapshot** – a copy of the operating system files (programs, settings in `/etc`, the kernel) at a point in time. It lets you undo a bad update or a broken driver. Linux Mint uses **Timeshift**.
- **File backup** – a copy of your personal data on a separate device, ideally including one copy somewhere else entirely. Tools include Déjà Dup, a manual copy, or `rsync`.

[DIAGRAM DG-26-01: Two protection layers – Timeshift snapshot covering system files (/, /etc, /usr) on internal disk vs file backup covering /home copied to external drive and off-site/cloud.]
*Figure 26.1 – Timeshift and file backups protect different things. You need both.*

## 26.2 Setting up Timeshift

Prerequisites: an administrator account; ideally a second internal drive or an external drive formatted with a Linux filesystem (ext4) for snapshots.

### RSYNC or BTRFS?

Timeshift offers two snapshot types:

- **RSYNC** – copies system files and then uses hard links so unchanged files take no extra space. Works on the standard **ext4** filesystem that Mint uses by default.
- **BTRFS** – uses the snapshot feature of the Btrfs filesystem. Very fast, but only works if Mint was installed on Btrfs with the expected subvolume layout.

If you accepted the installer defaults, your system is on ext4 and you should choose **RSYNC**.

### Running the setup wizard

1. Open **Menu ▸ Administration ▸ Timeshift** and enter your password. *The Setup Wizard starts on first run.*
2. **Snapshot Type:** choose **RSYNC**.
3. **Snapshot Location:** select the drive to hold snapshots. Choose a second drive if you have one; the internal disk is acceptable if not, as long as you understand it does not survive disk failure.
4. **Snapshot Levels (schedule):** a sensible starting point is **Daily** keeping 5 and **Weekly** keeping 3, plus **Boot** keeping 3 if you change things often.
5. **User Home Directories:** leave both users set to **Exclude All**. Your files belong in the file backup.
6. Click **Finish**, then **Create** to take the first snapshot now.

[SCREENSHOT SS-26-01: Timeshift Setup Wizard – Snapshot Type page. Annotate: (1) RSYNC selected, (2) BTRFS option, (3) Next button.]
*Figure 26.2 – On a default ext4 installation, choose RSYNC.*

[SCREENSHOT SS-26-02: Timeshift Setup Wizard – Snapshot Location page listing internal and external drives. Annotate: (1) external drive selected, (2) free space column.]
*Figure 26.3 – A separate drive is the better snapshot location.*

[SCREENSHOT SS-26-03: Timeshift Setup Wizard – Schedule page. Annotate: (1) Daily 5, (2) Weekly 3, (3) Boot option.]
*Figure 26.4 – A modest schedule balances protection against disk space.*

> **⚙ TECHNICAL NOTE** — Scheduled snapshots only run if the snapshot drive is connected. If you use an external drive, either leave it attached or take a manual snapshot (**Create**) before installing updates or drivers.

**Check that it worked:** the main Timeshift window lists your snapshot with a date, time and tag (O for on-demand, D for daily, and so on).

[SCREENSHOT SS-26-04: Timeshift main window with several snapshots listed. Annotate: (1) Create, (2) Restore, (3) snapshot tags column, (4) snapshot location and free space in status bar.]
*Figure 26.5 – Timeshift's main window. Take an on-demand snapshot before any risky change.*

## 26.3 Restoring with Timeshift

### From the desktop

If Mint still starts but an update has caused problems:

1. Save your work and close other applications.
2. Open **Timeshift**, select a snapshot from before the problem, and click **Restore**.
3. Leave the target device as your current system disk and accept the default options.
4. Click **Next** through the dry-run summary, then confirm. *The computer restarts when the restore finishes.*

Your personal files in `/home` are not changed, because they were excluded.

### From a live USB when Mint will not start

> **⚠ DATA LOSS WARNING** — In the live session, Timeshift asks which disk to restore *to*. Choosing the wrong target overwrites that disk's system files. Check disk names and sizes carefully (see Section 26.6 on labelling), and if you dual-boot, make sure you are not selecting the Windows partition.

1. Boot from your Mint USB installer and choose to start the live session.
2. Open **Timeshift** from the menu. [VERIFY: Mint 27 stable – confirm Timeshift is included in the live session; if not, install it in the live session with `sudo apt install timeshift`.]
3. When asked, select the drive that holds your snapshots.
4. Select a snapshot and click **Restore**.
5. Set **Target Device** for `/` to your Mint system partition — not the snapshot drive and not Windows.
6. Review the summary, confirm, and restart without the USB drive when finished.

[SCREENSHOT SS-26-05: Timeshift restore in live session – Select Target Device page. Annotate: (1) target device dropdown for /, (2) disk size and label, (3) warning to check carefully.]
*Figure 26.6 – The most important decision when restoring from a live session: the target device.*

**Check that it worked:** Mint starts normally and the problem has gone. Install updates again cautiously, one group at a time.

## 26.4 Personal file backups

### Linux Mint Backup Tool

Mint has included its own **Backup Tool** (`mintbackup`), which saves your home folder to a chosen location and can also save a list of installed software. [VERIFY: Mint 27 stable – confirm Backup Tool is still included and how it is named in the menu.] It suits a one-off copy, such as before reinstalling. It does not schedule backups.

### Déjà Dup (Backups)

**Déjà Dup**, shown as **Backups**, is the better choice for regular, automatic file backups. Install it from **Software Manager** (search for *Déjà Dup*) if it is not already present.

1. Open **Backups** and click **Create My First Backup**.
2. Choose folders to back up (your home folder is the default) and folders to ignore, such as **Downloads** or the **Trash**.
3. Choose a storage location: an external drive, a network folder, or a supported cloud service.
4. Choose **Encrypt backup** and set a password. Store this password in your password manager *and* on paper.
5. Click **Back Up**. *The first backup takes the longest.*
6. In **Preferences**, switch on **Back Up Automatically** and choose how often and how long to keep old backups.

[SCREENSHOT SS-26-06: Déjà Dup Preferences – automatic backup switch, frequency and keep period. Annotate: (1) Back Up Automatically, (2) frequency, (3) keep duration, (4) storage location.]
*Figure 26.7 – Automatic, encrypted backups with Déjà Dup.*

> **⚠ DATA LOSS WARNING** — An encrypted backup is useless if you lose its password. There is no recovery. Record it somewhere you will still have access to if this computer is lost.

**Check that it worked:** open **Backups ▸ Restore**, browse to a file, and restore it to a different folder. Open the restored file.

### A simple copy to an external drive

Dragging your **Documents**, **Pictures** and other folders to an external drive in the **Files** manager is a valid backup, especially for beginners. Its weaknesses: you must remember to do it, and it keeps only one version.

### rsync basics

> **⛭ ADVANCED PROCEDURE** — `rsync` copies only files that have changed, which makes repeated backups fast. Prerequisite: comfort with the terminal (Chapter 21, *Learning the Linux Terminal*). Risk: a mistyped path can copy to the wrong place; adding `--delete` (not shown) removes files from the destination.

Always run with `--dry-run` first. It shows what *would* happen without copying anything:

```bash
rsync -av --dry-run ~/Documents/ /media/$USER/BACKUP/Documents/
```

If the list looks right, run it again without `--dry-run`:

```bash
rsync -av ~/Documents/ /media/$USER/BACKUP/Documents/
```

The trailing `/` on the source means "the contents of this folder". Replace `BACKUP` with your drive's name as shown in **Files**.

## 26.5 Network and off-site backups

An off-site copy protects against fire, flood and theft.

- **NAS (network-attached storage)** – a small file server at home. Connect in **Files** using **Other Locations** and an `smb://` address (see Chapter 24, *Networking and File Sharing*), then point Déjà Dup at it. A NAS in the same house is not off-site.
- **Nextcloud** – a self-hosted or provider-hosted file-sync service with a Linux desktop client. Sync is not the same as backup: a deleted or encrypted file can sync its damage across devices, so check that version history is enabled.
- **Cloud storage via rclone** – `rclone` is a command-line tool that copies files to many cloud services, including Backblaze B2, and can encrypt them before upload. It is powerful but terminal-based.

```bash
sudo apt install rclone
```

> **🔒 SECURITY WARNING** — Encrypt any backup stored off-site or in the cloud, using Déjà Dup's encryption or rclone's encryption feature. Unencrypted cloud copies can be read by anyone who gains access to the account.

This book does not recommend a particular cloud provider. Compare price, location of data (UK/EU data protection may matter to you), and whether the service offers a Linux client or rclone support.

## 26.6 Restore drills and recovery media

A backup you have never restored is a hope, not a plan.

### Drill 1: restoring personal files

Monthly, restore one or two files from each backup to a test folder and open them. Note the date in your backup worksheet.

### Drill 2: restoring the operating system

You have two routes:

1. **Timeshift restore** – fastest when snapshots exist (Section 26.3).
2. **Reinstall and restore home** – when the disk has failed or Timeshift is unavailable: install Mint fresh (Chapter 10, *Installing Linux Mint*), then restore your home folder from Déjà Dup and reinstall your applications.

> **✔ BEGINNER TIP** — Keep a short text file in your backups listing the applications you use and any special settings. It makes route 2 much quicker.

### Creating recovery media

Keep a Mint USB installer permanently. Write it with **Menu ▸ Accessories ▸ USB Image Writer** (or the tools in Chapter 8, *Creating a Bootable Linux USB Drive*).

> **⚠ DATA LOSS WARNING** — Writing an ISO image erases the USB drive completely. Select the correct drive in USB Image Writer.

Label it physically with the Mint version and date, and refresh it when you upgrade to a new Mint release. Label backup drives too ("BACKUP-A", "BACKUP-B") so you never mistake one for the system disk when restoring.

[SCREENSHOT SS-26-07: USB Image Writer with ISO selected and USB drive chosen. Annotate: (1) ISO image, (2) target USB drive, (3) Write button.]
*Figure 26.8 – Keep a labelled Mint USB installer with your backup drives.*

## 26.7 The 3-2-1 rule, retention and a backup worksheet

The **3-2-1 rule**: keep three copies of important data, on two different types of media, with one copy off-site. For a home user this might be the computer itself, an external drive backed up weekly with Déjà Dup, and an encrypted cloud copy via rclone.

**Retention** is how long you keep old versions. Keep enough history to recover from a mistake you notice late — several weeks at least. Ransomware or accidental deletion may go unnoticed for days.

*Table 26.1 – Backup plan worksheet (fill in for your own computer)*

| What | Tool | Where stored | How often | Last tested |
|---|---|---|---|---|
| System (OS) | Timeshift (RSYNC) | | Daily / weekly | |
| Home folder | Déjà Dup (encrypted) | External drive | | |
| Off-site copy | rclone / cloud / NAS elsewhere | | | |
| Recovery USB | USB Image Writer | Drawer with backup drives | On each Mint upgrade | |
| Passwords for backups | Password manager + paper | | — | |

## 26.8 Common mistakes

- **Relying on Timeshift alone.** It does not protect your personal files by default.
- **Keeping snapshots and backups on the same disk as the system.**
- **Never testing a restore.**
- **Forgetting the encryption password** for Déjà Dup or rclone.
- **Choosing the wrong target disk** when restoring from a live session.
- **Treating file sync as backup.** Sync replicates deletions.

## 26.9 Troubleshooting

*Table 26.2 – Backup troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Timeshift says "not enough space" | Too many snapshots or small drive | Reduce snapshot counts or choose a larger drive |
| Scheduled snapshots missing | External drive not connected at scheduled time | Leave drive attached or create snapshots manually |
| Déjà Dup cannot find the backup drive | Drive name changed or not mounted | Open it in Files first, then retry |
| Restored system still broken | Problem predates snapshot, or is in home settings | Try an older snapshot; see Chapter 29 |

## 26.10 Chapter summary

Timeshift snapshots protect the operating system, not your personal files, and usually live on the same disk. Set Timeshift up with RSYNC on ext4, store snapshots on another drive if possible, and know how to restore from the desktop and from a live USB — checking the target disk carefully. Back up personal files separately with Déjà Dup (encrypted and scheduled), a simple copy or `rsync`. Add an encrypted off-site copy to meet the 3-2-1 rule, keep a labelled recovery USB, and practise restores regularly.

## 26.11 Practical exercises

1. Set up Timeshift and create an on-demand snapshot.
2. Install Déjà Dup, run an encrypted backup to an external drive and enable automatic backups.
3. Restore one file from Déjà Dup into a test folder and open it.
4. Run the `rsync --dry-run` example against a practice folder and read the output.
5. Write and label a Mint USB installer.
6. Complete Table 26.1.

## 26.12 Key terminology

- **Snapshot** – a point-in-time copy of system files used to roll back changes.
- **Timeshift** – Mint's system snapshot tool.
- **RSYNC / BTRFS (Timeshift modes)** – snapshot methods for ext4 and Btrfs filesystems respectively.
- **Déjà Dup** – a backup application for personal files with scheduling and encryption.
- **rsync** – a command-line tool that copies only changed files.
- **rclone** – a command-line tool for copying files to cloud storage.
- **NAS** – network-attached storage; a file server on your home network.
- **Retention** – how long old backup versions are kept.
- **3-2-1 rule** – three copies, two media types, one off-site.


# Chapter 27 – Making Linux Look and Feel Like Windows

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Change themes, icons, fonts and wallpaper in Linux Mint Cinnamon.
> - Adjust the panel and menu to suit Windows habits.
> - Recreate familiar Windows keyboard shortcuts.
> - Use accessibility features and display scaling.
> - Recognise risky "look-alike" theme scripts and reset the desktop if you go too far.

## 27.1 Safe, reversible customisation

The Cinnamon desktop in Linux Mint already resembles Windows: a panel at the bottom, a menu at the bottom-left, a system tray at the bottom-right. Most people need only small changes to feel at home.

Everything in this chapter uses **System Settings** (**Menu ▸ Preferences ▸ System Settings**, or the gear icon in the menu). These changes affect only your account and can be undone. Take a Timeshift snapshot beforehand if you like, but it is not essential for these settings (Chapter 26, *Backups and Disaster Recovery*).

[SCREENSHOT SS-27-01: Default Mint 27 Cinnamon desktop – "before" image. Annotate: (1) menu button, (2) panel with grouped window list, (3) system tray, (4) desktop icons.]
*Figure 27.1 – The default Cinnamon desktop, before customisation.*

## 27.2 Themes, icons, fonts and wallpaper

### Themes and dark mode

Open **System Settings ▸ Themes**. Mint provides its own themes — **Mint-Y** and the newer **Mint-L** families — in several colour variants. [VERIFY: Mint 27 stable theme names and variants.]

1. On the **Themes** page, choose a light or dark appearance. Many apps follow the system dark-mode preference. [VERIFY: Mint 27 stable – dark/light preference control.]
2. Click **Applications** to choose the window colour theme, **Desktop** for the panel and menu, and **Icons** for the icon set.

[SCREENSHOT SS-27-02: System Settings ▸ Themes with appearance options and theme selectors. Annotate: (1) light/dark preference, (2) Applications theme, (3) Icons, (4) Desktop theme.]
*Figure 27.2 – Themes are grouped by part of the desktop.*

### Fonts and font scaling

**System Settings ▸ Font Selection** controls the default fonts and a **Text scaling factor**. Raising text scaling to 1.2 or 1.3 makes text easier to read without changing the whole display.

### Wallpaper

Right-click the desktop and choose **Change Desktop Background**, or open **System Settings ▸ Backgrounds**. Add your own pictures with the **+** button.

## 27.3 The panel and menu

### Panel position and size

Right-click an empty part of the panel and choose **Panel settings**. You can change the panel height, and move it with **Move** or by adding panels at other edges. Windows 11 users who prefer centred icons can approximate this with applet arrangement, but Cinnamon does not exactly copy Windows 11's centred taskbar. [VERIFY: Mint 27 stable panel options.]

[SCREENSHOT SS-27-03: Panel settings window. Annotate: (1) panel height, (2) auto-hide option, (3) zone font/icon sizes.]
*Figure 27.3 – Panel settings, opened from the panel's right-click menu.*

### Applets

**Applets** are small tools on the panel. Right-click the panel and choose **Applets**. The default task area is the **Grouped window list**, which behaves like the Windows taskbar: pinned apps and open windows share one icon. Useful extras include a **Workspace switcher** and **Weather** (downloadable from the **Download** tab). Download only what you need; each applet is third-party code.

### Desktop icons

**System Settings ▸ Desktop** controls which icons appear on the desktop — **Computer**, **Home**, **Trash**, mounted drives and network shares. Windows users who expect a Recycle Bin on the desktop can switch on **Trash** here. You can also turn desktop icons off entirely if you prefer a clean screen.

### Mouse and touchpad

Small differences in how the pointer behaves can make Linux feel "wrong" long after the visual changes are done. In **System Settings ▸ Mouse and Touchpad**, check the scrolling direction (Windows uses traditional scrolling; some laptops arrive with *natural* or reverse scrolling switched on), tap-to-click, pointer speed and double-click timing. [VERIFY: Mint 27 stable labels.]

### Menu customisation

Right-click the menu button and choose **Configure** to change its icon, label and layout. To pin favourites, right-click an application in the menu and choose **Add to favourites** or **Add to panel**.

## 27.4 Keyboard shortcuts

Open **System Settings ▸ Keyboard ▸ Shortcuts**. Some Windows-style shortcuts already work in Cinnamon; check before adding duplicates. [VERIFY: Mint 27 stable – confirm default bindings for Super+E and Super+D.]

*Table 27.1 – Recreating common Windows shortcuts*

| Windows shortcut | Action | Cinnamon setting |
|---|---|---|
| **Super**+**E** | Open file manager | **Launchers ▸ Home folder** (often already set) |
| **Super**+**D** | Show desktop | **General ▸ Show desktop** (often already set) |
| **Ctrl**+**Shift**+**Esc** | Task Manager | Custom shortcut running `gnome-system-monitor` |
| **Super**+**L** | Lock screen | **System ▸ Lock screen** |

To add **Ctrl**+**Shift**+**Esc** for System Monitor:

1. On the **Shortcuts** tab, click **Add custom shortcut**.
2. Name: *System Monitor*. Command: `gnome-system-monitor`. Click **Add**.
3. Select the new entry, click the empty binding, and press **Ctrl**+**Shift**+**Esc**.

[SCREENSHOT SS-27-04: Keyboard ▸ Shortcuts – custom shortcut for System Monitor with binding set. Annotate: (1) Add custom shortcut, (2) command field, (3) keyboard binding.]
*Figure 27.4 – A custom shortcut recreates Windows' Task Manager key combination.*

**Check that it worked:** press **Ctrl**+**Shift**+**Esc**. *System Monitor opens.* If Cinnamon warns that the combination is already in use, choose another or reassign the existing one.

### Window snapping

Windows users rely on Snap: dragging a window to a screen edge to fill half the screen. Cinnamon does the same. Drag a window to the left or right edge to tile it to half the screen, to a corner for a quarter, or to the top edge to maximise it. With the keyboard, **Super**+**Left** and **Super**+**Right** tile the active window [VERIFY: Mint 27 stable default tiling keys]. The behaviour can be adjusted in **System Settings ▸ Windows** and **System Settings ▸ Window Tiling**, including whether the edge-tiling preview appears.

Cinnamon does not offer Windows 11's snap-layout pop-up menu on the maximise button. If you used that heavily, the drag-to-edge and keyboard methods are the closest equivalents.

### Hot corners

**System Settings ▸ Hot Corners** lets you trigger an action by moving the pointer into a screen corner — for example, showing all windows or the desktop. Leave them off if you find they trigger by accident.

## 27.5 Accessibility

Open **System Settings ▸ Accessibility**. The main options are:

- **High contrast** and **large text** – stronger colours and bigger type.
- **Screen reader (Orca)** – reads screen content aloud. Orca works well with many GTK applications, Firefox and LibreOffice, but support varies between apps, and experienced Windows screen-reader users should test their key applications in a live session first.
- **Zoom / magnifier** – enlarges part of the screen around the pointer.
- **On-screen keyboard** – type with a mouse or touchscreen.
- **Sticky keys** – press modifier keys (**Ctrl**, **Shift**) one at a time rather than together.

[SCREENSHOT SS-27-05: System Settings ▸ Accessibility – Visual tab. Annotate: (1) high contrast, (2) large text, (3) screen reader, (4) zoom.]
*Figure 27.5 – Accessibility settings in Cinnamon.*

## 27.6 Display scaling

High-resolution screens (HiDPI) can make everything tiny. In **System Settings ▸ Display**, set **User interface scaling** to **Double (Hi-DPI)** for 200% scaling.

Values between 100% and 200% (fractional scaling) are available after enabling the fractional scaling option in the same window. [VERIFY: Mint 27 stable – fractional scaling option label and X11/Wayland behaviour.] Fractional scaling can make some older applications look slightly blurred and may use more graphics power. If text is the only problem, try font text scaling (Section 27.2) instead.

[SCREENSHOT SS-27-06: System Settings ▸ Display with scaling options. Annotate: (1) User interface scaling, (2) fractional scaling option, (3) resolution.]
*Figure 27.6 – Scaling for high-resolution displays.*

## 27.7 Avoid look-alike scripts, and how to reset

You will find videos and websites offering scripts that turn Linux into a near-copy of Windows 11. Avoid them.

> **🔒 SECURITY WARNING** — "Windows look-alike" theme scripts often run with `sudo`, download files from unknown sources, add software repositories and change system packages. This gives an unknown author full control of your computer and can break updates. Use the themes, icons and applets offered in System Settings instead. If you have already run such a script, take note of what it changed and consider restoring a Timeshift snapshot from before it ran.

Copyrighted Windows icons and wallpapers bundled in such packs also raise licensing questions.

### Resetting the panel

If the panel becomes a mess, right-click it and choose **Troubleshoot ▸ Restore all settings to default**. [VERIFY: Mint 27 stable menu label.] *The panel returns to its original layout.*

### Resetting all Cinnamon settings

> **⛭ ADVANCED PROCEDURE** — This resets every Cinnamon desktop setting for your account (themes, panels, applets, shortcuts) to defaults. Prerequisite: comfort with the terminal. Risk: all your customisations are lost; files and applications are not affected. Try the panel reset first.

```bash
dconf reset -f /org/cinnamon/
```

Run it as your normal user, without `sudo`. Then log out and back in.

**Check that it worked:** after logging back in, the desktop looks like Figure 27.1.

[SCREENSHOT SS-27-07: Customised Cinnamon desktop – "after" image with dark theme, larger panel, favourites pinned. Annotate: (1) theme change, (2) pinned apps, (3) panel height.]
*Figure 27.7 – After customisation. Compare with Figure 27.1.*

## 27.8 Common mistakes

- **Running a Windows look-alike script from the internet.**
- **Installing many third-party applets and themes.** Each can break after a Cinnamon update.
- **Using fractional scaling when text scaling would do.**
- **Assigning a shortcut that is already in use**, so one action stops working.
- **Running `dconf reset` with `sudo`.** It must run as your own user.

## 27.9 Troubleshooting

*Table 27.2 – Customisation troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Panel disappeared | Auto-hide or panel removed | Move pointer to screen edge; or reset panel |
| Some apps ignore dark mode | App does not follow system theme | Check app's own settings; accept the limitation |
| Blurry text after scaling | Fractional scaling | Return to 100% or 200% and use text scaling |
| Desktop errors after applet update | Incompatible applet | Remove the applet; restart Cinnamon (see Chapter 29) |

## 27.10 Chapter summary

Cinnamon is already close to Windows in layout. Use System Settings to change themes, icons, fonts and wallpaper; adjust the panel and applets; recreate Windows shortcuts such as **Ctrl**+**Shift**+**Esc**; and set accessibility and scaling options. Avoid look-alike scripts that need `sudo`. If you go too far, reset the panel or, as an advanced step, reset all Cinnamon settings with `dconf`.

## 27.11 Practical exercises

1. Switch to a dark theme, then back again.
2. Raise the text scaling factor to 1.2 and decide if you prefer it.
3. Create the **Ctrl**+**Shift**+**Esc** shortcut for System Monitor.
4. Try the zoom magnifier and on-screen keyboard.
5. Take your own before and after screenshots of your desktop.

## 27.12 Key terminology

- **Theme** – a set of colours and styles for windows, panels and controls.
- **Panel** – Cinnamon's equivalent of the Windows taskbar.
- **Applet** – a small tool placed on the panel.
- **Hot corner** – a screen corner that triggers an action.
- **Orca** – the screen reader used on Linux Mint.
- **HiDPI / fractional scaling** – adjusting the size of everything on high-resolution displays.
- **dconf** – the settings database that stores desktop preferences.


# Chapter 28 – Improving Performance on Older Computers

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Measure your computer's performance before changing anything.
> - Decide whether an SSD or RAM upgrade is worthwhile for your machine.
> - Choose between staying on Cinnamon and moving to a lighter Linux Mint edition.
> - Free disk space safely and control startup applications.
> - Understand swap, zram and power management without applying risky tweaks.
> - Recognise performance "tweaks" that do more harm than good.

## 28.1 Measure first

The most common performance mistake is changing things before knowing what is slow. Start by measuring.

Open **Menu ▸ Administration ▸ System Monitor** [VERIFY: Mint 27 stable menu category]. Three tabs matter:

- **Processes** – which programs are using processor time and memory.
- **Resources** – graphs of CPU, memory and swap, and network use over time.
- **File Systems** – how full each drive is.

[SCREENSHOT SS-28-01: System Monitor – Resources tab during normal use. Annotate: (1) CPU history, (2) memory and swap, (3) network.]
*Figure 28.1 – Watch the Resources tab while you do your usual tasks.*

Record a **baseline**: how long the computer takes to reach a usable desktop, how much memory is used with your normal apps open, and whether swap is being used. Write these down with the hardware details. If you are working through the book's hardware register, record them under the machine's entry so that you can compare after each change.

Useful terminal checks:

```bash
free -h
swapon --show
lsblk -d -o NAME,ROTA,SIZE,MODEL
```

`free -h` shows memory and swap use. `swapon --show` lists swap devices. In the `lsblk` output, `ROTA` of `1` means a rotating hard disk drive (HDD); `0` means a solid-state drive (SSD).

*Example output (yours will differ):*

```text
NAME ROTA   SIZE MODEL
sda     1 465.8G ST500LM012 HN-M500MBB
```

**Interpreting the baseline:** if memory is full and swap is busy, RAM is your bottleneck. If the disk is an HDD and the system pauses whenever you open something, storage is your bottleneck. If the processor sits at 100% for long periods, the CPU or a runaway process is.

## 28.2 The SSD upgrade

For a computer with a hard disk drive, replacing it with an SSD is usually the single biggest improvement you can make.

A hard disk reads data with a moving head over spinning platters. Every time the system needs a file in a different place, the head must physically move. Starting a desktop and applications means reading thousands of small files from different places, which is the worst case for an HDD. An SSD has no moving parts, so random reads are dramatically faster.

> **[TESTING PLACEHOLDER HT-28-1]** Boot time and application launch times, HDD vs SATA SSD, same laptop, Linux Mint 27 Cinnamon, same installation cloned. *Author: run the boot/app-launch procedure for the HT-28-1 machine in the hardware register and insert measured results. Do not publish this box.*

### Compatibility: SATA and NVMe

- **2.5-inch SATA SSDs** fit most laptops and desktops that currently have a 2.5-inch hard disk. This is the safe choice for older machines.
- **M.2 SSDs** come in two kinds: **SATA M.2** and **NVMe M.2**. An M.2 slot may accept one, the other or both. Check the computer's manual or manufacturer's specification before buying. Many older machines have no M.2 slot.

### Cloning or a fresh install?

- **Fresh install** – fit the SSD, install Linux Mint (Chapter 10, *Installing Linux Mint*), and restore your files from backup (Chapter 26, *Backups and Disaster Recovery*). Clean and simple, and a good test of your backups.
- **Cloning** – copy the whole old disk to the new SSD with a cloning tool, keeping everything as it is. Useful for dual-boot systems, but more complex.

> **⚠ DATA LOSS WARNING** — Cloning copies one disk onto another and erases the destination. Selecting the source and destination the wrong way round destroys your data. Back up first, and check disk sizes and models before confirming.

If you are reviving an older machine, *Don't Throw Away Your Old Laptop* covers drive replacement step by step.

## 28.3 RAM upgrades

Linux Mint 27's minimum is 2 GB of RAM; for Cinnamon with a modern web browser, 4 GB or more is a more comfortable figure (author recommendation, not an official requirement). Before buying memory:

- **Check the maximum supported RAM** and module type (for example DDR3L or DDR4 SO-DIMM) in the manufacturer's specifications.
- **Check for soldered RAM.** Many thin laptops have some or all memory soldered to the motherboard and cannot be upgraded.
- **Dual-channel** – two matching modules usually perform better than one larger module, because the memory controller can use both channels at once.

You can see installed memory details with:

```bash
sudo dmidecode --type memory
```

> **[TESTING PLACEHOLDER HT-28-2]** Responsiveness with 4 GB vs 8 GB RAM (and single vs dual-channel), same machine, Linux Mint 27 Cinnamon, standard browser workload. *Author: run the RAM comparison for the HT-28-2 machine in the hardware register and insert measured results. Do not publish this box.*

## 28.4 Lighter desktops

Cinnamon is a full-featured desktop with visual effects. Linux Mint also comes in **Xfce** and **MATE** editions, which look similar but use fewer resources and run better on older graphics hardware. [VERIFY: Mint 27 stable – confirm MATE and Xfce editions released alongside Cinnamon.]

It is possible to install Xfce alongside Cinnamon and choose it at the login screen. I do not recommend this for beginners. Two desktops bring two sets of settings tools, duplicate applications in the menu, and occasional conflicts over themes, power management and notification services. The cleaner route is a fresh installation of the Xfce or MATE edition, restoring your files from backup.

[SCREENSHOT SS-28-02: Linux Mint Xfce edition default desktop. Annotate: (1) Whisker menu, (2) panel, (3) system tray.]
*Figure 28.2 – Linux Mint Xfce: similar layout, lighter on resources.*

Before reinstalling, try the Xfce edition from a live session (Chapter 9, *Trying Linux Without Installing It*) and see whether the difference is noticeable on your machine.

## 28.5 Startup applications and background processes

Open **System Settings ▸ Startup Applications**. It lists programs that start when you log in. Switch off anything you do not need at every login — for example, a chat app or cloud-sync client you only use occasionally. Do not remove entries you do not recognise; switch them off one at a time and note what you changed.

[SCREENSHOT SS-28-03: Startup Applications list with toggles. Annotate: (1) on/off switch, (2) Add button, (3) delay option.]
*Figure 28.3 – Switch off startup items rather than deleting them.*

For other background activity, sort System Monitor's **Processes** tab by **% CPU** or **Memory**. A single program using a lot of resources for a long time is worth investigating; many small processes are normal.

## 28.6 Storage management

A nearly full disk slows updates and can cause Timeshift and applications to fail.

1. Open **Disk Usage Analyzer** (**Menu ▸ Accessories ▸ Disk Usage Analyzer**, package `baobab`) [VERIFY: Mint 27 stable – included by default] and scan your home folder to find large files.
2. Clear the cache of downloaded package files and remove packages no longer needed:

```bash
sudo apt clean
sudo apt autoremove
```

3. Remove unused Flatpak runtimes:

```bash
flatpak uninstall --unused
```

4. Check how much space the system log (journal) uses, and trim it if large:

```bash
journalctl --disk-usage
sudo journalctl --vacuum-time=2weeks
```

The second command deletes log entries older than two weeks. Logs are useful for troubleshooting, so do not trim them to nothing.

5. In **Timeshift**, reduce the number of kept snapshots if they are on the system disk.

[SCREENSHOT SS-28-04: Disk Usage Analyzer ring chart of a home folder. Annotate: (1) largest folders, (2) ring chart, (3) scan button.]
*Figure 28.4 – Disk Usage Analyzer shows where space has gone.*

## 28.7 Swap and zram

**Swap** is disk space used as overflow when RAM is full. Linux Mint uses a **swap file** by default. On an HDD, heavy swapping makes the whole system crawl; on an SSD it is less painful.

**zram** creates a compressed swap area in RAM itself. Compressing memory uses some processor time but is often faster than swapping to a slow disk. Some distributions, such as Fedora, enable it by default; Mint does not [VERIFY: Mint 27 stable].

> **⛭ ADVANCED PROCEDURE** — Enabling zram. Prerequisite: comfort with the terminal and a recent Timeshift snapshot. Risk: low, but on very low-RAM machines it can make behaviour worse; measure before and after. Two packages provide it on Ubuntu-based systems: `zram-tools` and `systemd-zram-generator` [VERIFY: package availability and default configuration on Ubuntu 26.04 / Mint 27]. Install only one.

```bash
sudo apt install zram-tools
```

After a restart, check with `swapon --show`; a `/dev/zram0` entry indicates zram is active. To remove it, run `sudo apt remove zram-tools` and restart.

**Swappiness** is a kernel setting that influences how readily the system moves memory to swap. You will find guides urging you to lower it. The default is a reasonable balance for most systems, and changing it rarely produces a noticeable benefit on a desktop. You can view it with `cat /proc/sys/vm/swappiness`; I suggest you leave it alone unless measurements show a specific problem.

## 28.8 The browser, battery and heat

### The browser is often the bottleneck

On many older computers the operating system is not the problem — the web browser is. Each tab can use hundreds of megabytes. Close tabs you are not using, remove unnecessary extensions, and check the browser's own task manager (in Firefox, **Menu ▸ More tools ▸ Task Manager** [VERIFY: current Firefox menu path]) to find heavy pages.

### Battery management

Mint provides power profiles (such as *balanced* and *power saver*) through the system's power management service. [VERIFY: Mint 27 stable – whether power-profiles-daemon or another service is used, and where profiles appear in the panel.] **TLP** is an alternative tool that applies many laptop power settings automatically.

> **⚙ TECHNICAL NOTE** — TLP and power-profiles-daemon conflict and should not run together; installing TLP from the Ubuntu repositories typically removes power-profiles-daemon. [VERIFY: package conflict behaviour on Ubuntu 26.04.] Try the built-in profiles first.

Old batteries lose capacity. **Menu ▸ Preferences ▸ Power Management** [VERIFY] shows battery information, and `upower -i $(upower -e | grep BAT)` reports the design and current full-charge capacity. A worn battery cannot be fixed by software.

### Thermal issues

An overheating processor slows itself down (**thermal throttling**). Dust-clogged fans and dried-out thermal paste are common causes on older machines — *Don't Throw Away Your Old Laptop* covers cleaning. To read temperatures, install `lm-sensors`:

```bash
sudo apt install lm-sensors
sensors
```

*Example output (yours will differ):*

```text
coretemp-isa-0000
Package id 0:  +52.0°C  (high = +100.0°C, crit = +100.0°C)
Core 0:        +50.0°C  (high = +100.0°C, crit = +100.0°C)
```

Temperatures close to the `high` value during light use suggest cleaning is needed.

## 28.9 Tweaks to avoid

Some advice circulating online does more harm than good:

- **"preload"** and similar file-preloading daemons – developed for an earlier era of hardware; little evidence of benefit on modern systems and unmaintained.
- **Random lists of `sysctl` settings** – copied kernel parameters, often without explanation, that can cause instability or hide real problems.
- **"RAM cleaners"** – Linux uses spare memory as disk cache deliberately. "Freeing" it makes the system slower.
- **Disabling security updates or services** to save resources.

> **🔒 SECURITY WARNING** — Never disable updates, the firewall or AppArmor to improve performance. The gain is negligible and the risk is real. If you have done so, re-enable updates in Update Manager and the firewall with `sudo ufw enable`.

If a tweak has no clear explanation and no measured result, do not apply it.

## 28.10 Common mistakes

- **Changing settings before measuring.**
- **Buying the wrong SSD type** (NVMe for a SATA-only slot).
- **Buying RAM for a laptop with soldered memory.**
- **Installing several desktops on one system.**
- **Trimming logs or deleting files you do not understand.**
- **Applying "speed-up" scripts from the internet.**

## 28.11 Troubleshooting

*Table 28.1 – Performance troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Long pauses opening apps | HDD bottleneck | Plan an SSD upgrade |
| Slow after many tabs open | Memory full, heavy swapping | Fewer tabs; consider RAM or zram |
| Fan loud, system slows under load | Overheating | Check `sensors`; clean fans |
| Updates fail for lack of space | Disk full | Section 28.6 |
| Slow after installing a tweak | Tweak harmful | Undo it or restore a Timeshift snapshot |

## 28.12 Chapter summary

Measure before you change anything, and record a baseline. On HDD machines, an SSD is usually the biggest upgrade; check SATA versus NVMe compatibility. Add RAM only after checking maximum supported memory and soldered modules. Prefer a fresh install of Mint Xfce or MATE over mixing desktops. Control startup applications, free disk space with the tools in this chapter, and treat zram and swappiness as advanced, measured changes. Often the browser is the real bottleneck. Ignore unverified tweaks.

## 28.13 Practical exercises

1. Record a baseline using System Monitor and the commands in Section 28.1.
2. Use `lsblk -d -o NAME,ROTA,SIZE,MODEL` to find out whether you have an HDD or SSD.
3. Review Startup Applications and switch off one item you do not need.
4. Run `journalctl --disk-usage` and Disk Usage Analyzer and note your largest space users.
5. Install `lm-sensors` and note your idle temperatures.

## 28.14 Key terminology

- **Baseline** – measurements taken before changes, for comparison.
- **HDD / SSD** – hard disk drive (spinning platters) / solid-state drive (no moving parts).
- **SATA / NVMe** – interfaces for connecting storage; NVMe is faster but needs a compatible slot.
- **Dual-channel** – using two memory modules together for higher bandwidth.
- **Swap / zram** – disk-based / compressed in-memory overflow for RAM.
- **Swappiness** – kernel setting influencing use of swap.
- **Thermal throttling** – automatic slowing of a hot processor.
- **TLP** – a laptop power-management tool.


# Part Six – Troubleshooting and Moving Forward {.unnumbered .part}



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


# Chapter 30 – Returning to Windows If Linux Is Not Right for You

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Back up your Linux files to a drive that Windows can read.
> - Obtain official Windows installation media and create a bootable USB drive from Linux.
> - Choose between restoring a disk image and a clean installation.
> - Activate Windows and reinstall its drivers.
> - Remove Linux from a dual-boot computer and repair the Windows bootloader.

## 30.1 A reasonable decision

Going back to Windows is not failure. You may rely on software that has no Linux version, a game with anti-cheat that blocks Linux, a work system that demands Windows, or you may prefer it. Throughout this book the aim has been an informed choice, and you are now better informed than most.

Before you start, consider the middle ground. Dual-booting (see Chapter 11, *Keeping Windows and Linux Together*) lets you keep both. Running Windows in a virtual machine (see Chapter 22, *Running Windows Applications on Linux*) may cover one stubborn program. If you have decided on Windows only, this chapter takes you there safely.

> **ℹ IMPORTANT** — Check which Windows your computer can run. Windows 11 needs a supported 64-bit processor, 4 GB RAM, 64 GB storage, UEFI with Secure Boot capability and TPM 2.0; Microsoft's PC Health Check app reports eligibility (see Chapter 5, *Is Your Computer Ready for Linux?*). Windows 10 support ended on 14 October 2025. Microsoft has extended consumer Extended Security Updates to 12 October 2027 [VERIFY: Microsoft primary source], after which an unsupported Windows 10 machine receives no security fixes.

## 30.2 Backing up your Linux files

Windows cannot read ext4, the filesystem Mint uses, so copy your files to a drive formatted as exFAT (best for large files) or NTFS. Both are read and written by Linux and Windows. FAT32 also works but cannot hold files over 4 GiB.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the drive. Check the drive name and size twice before you click **Format**.

1. Connect an external drive and open **Menu ▸ Accessories ▸ Disks**.
2. Select the external drive in the left-hand list. *Check its size matches the drive you expect.*
3. Click the gear icon under the volume, choose **Format Partition**, select exFAT (it may be listed under **Other**), name the drive and confirm.
4. Copy your home folders (Documents, Pictures, Music, Videos, Desktop, Downloads) to it in the file manager.

[SCREENSHOT SS-30-01: Disks app, Format Partition dialog with exFAT selected. Annotate: (1) drive selected in left list, (2) filesystem type, (3) volume name.]
*Figure 30.1 – Formatting a backup drive as exFAT so Windows can read it.*

Also remember the data that hides in applications:

- **Browsers.** Turn on Firefox or Chrome sync, or export bookmarks and passwords from the browser's settings. Sync is the least error-prone route.
- **Email.** If you use Thunderbird with IMAP, your mail lives on the server and reappears when you add the account. For POP accounts or local folders, copy the hidden profile folder `~/.thunderbird` (press **Ctrl**+**H** in the file manager to show hidden files). If you installed Thunderbird as a Flatpak, the profile is under `~/.var/app/org.mozilla.Thunderbird/`.
- **Other data.** Export calendars, contacts and password-manager vaults; note any licence keys.

**Check that it worked:** open three or four files directly from the backup drive, ideally on a Windows PC.

## 30.3 Getting official Windows installation media

Download Windows only from microsoft.com/software-download. The Media Creation Tool offered there runs only on Windows. From Linux, download the ISO image directly: the same page offers a Windows 11 disk image (ISO) download. [VERIFY: current page layout and Windows 10 ISO availability]

Writing a Windows ISO image is different from writing a Linux one. Its main install file is usually larger than 4 GiB, and tools that copy Linux images byte-for-byte, such as Mint's USB Image Writer or balenaEtcher, may not produce a bootable Windows drive. [VERIFY: test both tools with current Windows 11 ISO]

Two tools that handle Windows ISO images from Linux:

- **Ventoy** (ventoy.net, covered in Chapter 8, *Creating a Bootable Linux USB Drive*). Install Ventoy to the drive, then copy the ISO onto it. With Secure Boot on, you enrol Ventoy's key on first boot.
- **WoeUSB** (the maintained fork is WoeUSB-ng), an open-source tool for writing Windows installers. [VERIFY: WoeUSB-ng maintenance status and Ubuntu 26.04 compatibility]

> **⚠ DATA LOSS WARNING** — Installing Ventoy or running WoeUSB erases the whole USB drive. Use a drive of at least 8 GB with nothing on it you need.

[SCREENSHOT SS-30-02: Ventoy2Disk window on Linux Mint with a USB drive selected. Annotate: (1) device selector, (2) Secure Boot support option, (3) Install button.]
*Figure 30.2 – Preparing a Ventoy drive for the Windows ISO image.*

> **[TESTING PLACEHOLDER HT-30-a]** Create a Windows 11 USB installer from Mint 27 with Ventoy and with WoeUSB-ng; boot each on a UEFI machine with Secure Boot on. Also try USB Image Writer and balenaEtcher. *Author: record which methods boot and update the [VERIFY] tags in Section 30.3. Do not publish this box.*

## 30.4 Restoring an image or installing fresh

If you followed Chapter 6, *Backing Up Everything Before You Begin*, and made a full disk image of Windows before installing Linux, restoring it brings back Windows exactly as it was, with your programs and settings. Use the same imaging tool's recovery media to restore. Be aware that the image will be missing every security update released since you made it, so run Windows Update straight away.

A clean installation gives a fresh Windows with no leftovers but means reinstalling every program.

[DIAGRAM DG-30-01: Decision flow – "Do you have a disk image of Windows from before Linux?" Yes → "Is it recent and does it restore?" → restore image, then Windows Update. No → "Is the computer Windows 11-capable?" Yes → clean install Windows 11. No → consider staying on Linux, dual-boot, or replacing hardware (Chapter 1).]
*Figure 30.3 – Choosing how to return to Windows.*

> **⚠ DATA LOSS WARNING** — A clean installation that removes Linux erases everything on the Linux partitions. Confirm your backup from Section 30.2 opens on another computer first.

For a clean installation on a Linux-only machine, boot the USB drive, follow Windows Setup, and on the screen asking where to install, delete the existing partitions on the target disk so Windows can create its own. Delete partitions only on the disk you mean to use; if more than one disk is listed, unplug any you are not installing to.

[SCREENSHOT SS-30-03: Windows Setup disk selection screen listing Linux partitions on Disk 0. Annotate: (1) Disk 0 partitions, (2) Delete option, (3) unallocated space.]
*Figure 30.4 – Deleting the Linux partitions during Windows Setup.*

## 30.5 Activation and drivers

Most Windows 10 and 11 PCs hold a **digital licence**, a record on Microsoft's servers tied to the computer's hardware. Reinstall the same edition (Home or Pro) on the same hardware and Windows activates automatically once online. If the licence is linked to your Microsoft account, the Activation troubleshooter in **Settings ▸ System ▸ Activation** can help after hardware changes. Most PCs sold with Windows since around 2012 also have a product key embedded in the firmware, which Setup detects automatically. [VERIFY: OEM firmware key detection]

> **ℹ IMPORTANT** — Never use key generators or "activators" from unofficial sites. They breach Microsoft's licence terms and frequently carry malware.

For drivers, run **Settings ▸ Windows Update**, including **Advanced options ▸ Optional updates**. For anything still missing (check Device Manager for yellow warning icons), download drivers from your computer manufacturer's support site using the model or serial number.

## 30.6 Restoring your personal files

Connect your exFAT or NTFS backup drive and copy the folders back to Documents, Pictures and so on. Sign in to your browser to restore synced data. For Thunderbird on Windows, add IMAP accounts again, or replace the new profile's contents with your copied profile while Thunderbird is closed. **Check that it worked:** open files from each folder and confirm mail and bookmarks are present.

## 30.7 Removing Linux from a dual-boot computer

Removing Linux in the right order avoids a computer that will not start.

> **⚠ DATA LOSS WARNING** — Deleting partitions destroys their contents permanently. Back up your Linux files first (Section 30.2), and never delete the EFI System Partition, the Windows (C:) partition or the Recovery partition.

1. **Make Windows start first.** In the firmware settings, move **Windows Boot Manager** to the top of the boot order. Restart and confirm Windows starts without the GRUB menu.
2. In Windows, press **Super**+**X** and choose **Disk Management**.
3. Identify the Linux partitions: they have no drive letter and Windows cannot show their filesystem. Match their sizes to what you created in Chapter 11.
4. Right-click each Linux partition and choose **Delete Volume**. *The space becomes unallocated.*
5. Right-click C: and choose **Extend Volume** to add the space. This only works when the unallocated space sits directly to the right of C:. If a Recovery partition is in the way, create a new volume in the space instead.

[SCREENSHOT SS-30-04: Disk Management showing C:, two Linux partitions without letters, EFI and Recovery partitions. Annotate: (1) EFI System Partition – do not delete, (2) Linux partitions, (3) Recovery partition – do not delete.]
*Figure 30.5 – Identify the Linux partitions carefully before deleting anything.*

**Check that it worked:** File Explorer shows C: with the extra space, and Windows restarts normally.

> **⛭ ADVANCED PROCEDURE** — *Remove the leftover Linux boot entry.* Prerequisite: Windows starts normally. Risk: deleting the wrong entry or folder can stop Windows booting. Open **Command Prompt** as administrator (not PowerShell, which handles the braces differently).

List firmware boot entries and note the identifier of the "ubuntu" or Linux Mint entry:

```cmd
bcdedit /enum firmware
```

Delete only that entry, replacing the identifier with yours:

```cmd
bcdedit /delete {identifier-of-the-ubuntu-entry}
```

Then remove Linux's folder from the ESP. Mint normally uses `EFI\ubuntu` [VERIFY: Mint 27 stable – ESP folder name]:

```cmd
mountvol S: /S
rmdir /s S:\EFI\ubuntu
mountvol S: /D
```

Do not touch `S:\EFI\Microsoft` or `S:\EFI\Boot`.

> **[TESTING PLACEHOLDER HT-30-b]** Full Linux removal from a Mint 27 / Windows 11 dual-boot test machine using Section 30.7, including the boot-entry removal. *Author: capture SS-30-04 and confirm each command's output. Do not publish this box.*

## 30.8 Recovering the Windows bootloader

If Windows will not start after removing Linux, or you see a `grub rescue>` prompt, repair the Windows bootloader from the Windows USB drive.

1. Boot the Windows USB drive and choose **Repair your computer ▸ Troubleshoot**.
2. Try **Startup Repair** first.
3. If that fails, open **Command Prompt**. Drive letters can differ here, so find the Windows volume:

```cmd
diskpart
list vol
exit
```

4. Rebuild the boot files, replacing `C:` with the letter of the volume containing Windows:

```cmd
bcdboot C:\Windows
```

5. Remove the USB drive and restart.

> **⛭ ADVANCED PROCEDURE** — If `bcdboot` cannot find the ESP, a technician-level repair is needed. If BitLocker is on, have your recovery key ready (account.microsoft.com/devices/recoverykey) before using recovery tools.

**Check that it worked:** Windows starts directly, with no GRUB menu.

## 30.9 Common mistakes

- Backing up to an ext4 drive that Windows cannot read.
- Deleting Linux partitions before setting Windows Boot Manager first.
- Deleting the EFI System Partition or Recovery partition by mistake.
- Assuming a byte-for-byte USB writer will make a working Windows installer.
- Forgetting browser passwords and local email folders.

## 30.10 Troubleshooting

*Table 30.1 – Returning to Windows: quick fixes*

| Problem | Likely cause | What to do |
|---|---|---|
| Windows USB does not boot | Written with wrong tool; Secure Boot | Use Ventoy or WoeUSB (Section 30.3) |
| Setup asks for a product key | Normal on some machines | Choose "I don't have a product key"; activation follows online |
| `grub rescue>` after removing Linux | Boot order still points to GRUB | Section 30.8 |
| Extend Volume greyed out | Space not adjacent to C: | Create a new volume instead |

## 30.11 Chapter summary

- Returning to Windows is a legitimate choice; dual-boot and virtual machines are middle grounds.
- Back up to exFAT or NTFS, and do not forget browser and email data.
- Download Windows only from Microsoft, and write it with a tool that handles Windows ISO images.
- Digital licences normally reactivate automatically on the same hardware.
- When removing Linux, set Windows Boot Manager first, then delete partitions, then tidy the ESP.

## 30.12 Practical exercises

1. Format a spare USB drive as exFAT and copy a test folder to it. Open it on a Windows PC.
2. Run PC Health Check on Windows, or note your processor model and check it against Microsoft's list.
3. In Disks, identify which partitions on your computer belong to Linux and which to Windows. Change nothing.

## 30.13 Key terminology

- **exFAT** – A filesystem read and written by both Windows and Linux, suitable for large files.
- **Digital licence** – Windows activation tied to your hardware and recorded by Microsoft.
- **Windows Boot Manager** – The Windows bootloader stored on the ESP.
- **bcdboot** – A Windows command that rebuilds Windows boot files.
- **Windows Recovery Environment (WinRE)** – The repair tools reached from the Windows installer or recovery partition.


# Chapter 31 – Your First 30 Days With Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Follow a structured 30-day programme to build everyday confidence with Linux Mint.
> - Practise each core skill in short, 15–30 minute sessions.
> - Check your own progress with a clear "done when" test for each day.
> - Make an informed decision on day 30: stay with Linux, dual-boot or return to Windows.

## 31.1 How the programme works

Habits change through small, regular practice. This programme gives you one short task a day, in four weeks:

- **Week 1** – the desktop and settings.
- **Week 2** – software, files and office work.
- **Week 3** – the internet, terminal basics and security.
- **Week 4** – backups, troubleshooting, customising and review.

Each day has a **goal**, an **exercise** of 15–30 minutes, and a **done when** check. If the check is not met, repeat the day tomorrow.

> **✔ BEGINNER TIP** — Keep a notebook or a text file called `linux-diary.txt` in your Documents folder. Write one line a day: what you did, what surprised you, and anything that annoyed you. On day 30 that diary is the evidence for your decision.

Use Linux for real work where you can, but keep Windows available (dual-boot, another computer or a backup image) so no deadline depends on yesterday's lesson.

[DIAGRAM DG-31-01: Four-week roadmap shown as a horizontal timeline – Week 1 Desktop & settings → Week 2 Software, files & office → Week 3 Internet, terminal & security → Week 4 Backups, troubleshooting & review → Day 30 decision (stay / dual-boot / return).]
*Figure 31.1 – The 30-day programme at a glance.*

## 31.2 Week 1 – The desktop and settings

By day 7, opening programs, managing windows and changing settings should feel ordinary.

*Table 31.1 – Week 1 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 1 | Find your way round | Open the Menu, launch five applications from it, and pin three to the panel | You can start your three most-used apps from the panel | Ch 13 |
| 2 | Manage windows | Practise snapping windows to the edges, using workspaces and **Alt**+**Tab** | You can place two windows side by side without the mouse menu | Ch 13 |
| 3 | Install updates | Open Update Manager, read the update list and apply updates | Update Manager shows your system is up to date | Ch 25 |
| 4 | Adjust the display and sound | Set resolution, scaling, night light and the default sound output | Text is comfortable to read and sound plays from the right device | Ch 13 |
| 5 | Set up your hardware | Connect your printer, a USB drive and any Bluetooth devices | You have printed a test page and safely ejected the USB drive | Ch 23 |
| 6 | Learn the keyboard shortcuts | Use **Super** for the Menu, **Ctrl**+**Alt**+**T** for a terminal, **Ctrl**+**Alt**+**L** to lock | You can lock and unlock the screen and open a terminal from the keyboard | Ch 13 |
| 7 | Week 1 review | Re-do any day whose check you missed; write three things you like and three you do not | Your diary has a week 1 summary | – |

[SCREENSHOT SS-31-01: Cinnamon desktop with three applications pinned to the panel and two windows snapped side by side. Annotate: (1) pinned launchers, (2) snapped windows, (3) workspace switcher.]
*Figure 31.2 – By the end of week 1 your desktop should be arranged the way you work.*

## 31.3 Week 2 – Software, files and office work

This week replaces your everyday Windows programs and makes your files feel at home.

*Table 31.2 – Week 2 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 8 | Install software safely | Install one program from Software Manager and remove another you do not need | You can explain the difference between a system package and a Flatpak | Ch 15 |
| 9 | Organise your files | In the file manager, create folders, bookmark two locations and show hidden files | You can find any document within 30 seconds | Ch 14 |
| 10 | Understand where things live | Explore `/home`, `/etc` and `/media` without changing anything | You can say where your files, settings and USB drives appear | Ch 14 |
| 11 | Work with documents | Open a Word file and a spreadsheet in LibreOffice and save copies in both Microsoft and open formats | A colleague or a Windows PC opens your saved file correctly | Ch 18 |
| 12 | Check your replacements | List the Windows programs you used last month and find a Linux equivalent or workaround for each | Every program on your list has a replacement, a web version, or a "not solved" note | Ch 16, 22 |
| 13 | Photos, music and video | Import photos, play a music file and a video | Your media plays and your photos are organised | Ch 19 |
| 14 | Week 2 review | List anything still missing and how much it matters to you | Your diary lists any unsolved software needs, ranked | – |

> **ℹ IMPORTANT** — Day 12 matters most. Record honestly any essential program with no workable replacement; one is reason enough to consider dual-boot on day 30.

## 31.4 Week 3 – The internet, terminal basics and security

This week covers staying safe and using the terminal for small jobs.

*Table 31.3 – Week 3 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 15 | Set up browsing and email | Sign in to your browser's sync, set up your email account and check your calendar | Bookmarks, passwords and mail are available in Linux | Ch 17 |
| 16 | Share files on your network | Connect to a shared folder or send a file to a phone with Warpinator | A file has moved between two devices | Ch 24 |
| 17 | First terminal session | Open a terminal and use `pwd`, `ls`, `cd` and `mkdir` in a practice folder | You can create and move into a folder by typing | Ch 21 |
| 18 | Terminal: files and help | Copy, move and rename practice files; read a manual page with `man ls` | You can explain what `cp`, `mv` and `man` do | Ch 21 |
| 19 | Updates from the terminal | Run `sudo apt update` and `apt list --upgradable` and compare with Update Manager | You understand what `sudo` does and when it asks for your password | Ch 21, 25 |
| 20 | Security check | Turn on the firewall, review automatic updates and check your screen-lock settings | The firewall is on and the screen locks when you are away | Ch 25 |
| 21 | Week 3 review | Repeat any terminal exercise that felt shaky | You can do days 17–19 without the book | – |

> **⚠ DATA LOSS WARNING** — Do your terminal practice only in a practice folder, as Chapter 21 shows. Never use `rm -r` outside it during these exercises.

[SCREENSHOT SS-31-02: Terminal window in a practice folder after running mkdir, cd and ls. Annotate: (1) prompt showing current folder, (2) listing of practice files.]
*Figure 31.3 – A safe practice folder for week 3's terminal exercises.*

## 31.5 Week 4 – Backups, troubleshooting, customising and review

The final week prepares you for problems and makes the system yours.

*Table 31.4 – Week 4 plan*

| Day | Goal | Exercise (15–30 min) | Done when | See |
|---|---|---|---|---|
| 22 | Protect the system | Configure Timeshift and take a manual snapshot | A snapshot is listed in Timeshift with today's date | Ch 26 |
| 23 | Protect your files | Set up a file backup of your home folder to an external drive | Your files are copied to the external drive | Ch 26 |
| 24 | Test a restore | Restore one file from your backup to a different folder | The restored file opens correctly | Ch 26 |
| 25 | Read the logs | Run `journalctl -b -p err` and `inxi -Fxz`; save the output in your diary | You could post a well-formed help request | Ch 29 |
| 26 | Practise troubleshooting | Pick one problem from Chapter 29 and walk through its diagnostic steps (change nothing) | You can find the right section of Chapter 29 for a symptom | Ch 29 |
| 27 | Customise the look | Change the theme, wallpaper and panel layout | The desktop looks the way you want | Ch 27 |
| 28 | Tune performance | Review start-up applications and check memory use in System Monitor | You know which programs use the most memory | Ch 28 |
| 29 | Tidy up | Remove unused software, empty the Trash, check free disk space | Free space is healthy and no unused software remains | Ch 15, 29 |
| 30 | Decision review | Work through Section 31.6 | You have written down your decision and the reason | Ch 30 |

[SCREENSHOT SS-31-03: Timeshift main window with one manual snapshot listed. Annotate: (1) snapshot date and type, (2) Create button.]
*Figure 31.4 – Day 22: your first Timeshift snapshot.*

## 31.6 Day 30 – Your decision

Read your diary from start to finish, then answer these questions honestly:

1. Did every essential task on your day 12 list work on Linux?
2. Did anything stop you working, and was it solved?
3. Are you more or less comfortable now than on day 7?
4. Does your hardware work fully: Wi-Fi, sound, sleep, printer and display?
5. Do you trust your backup and know how to restore it?

Then choose one of three outcomes.

*Table 31.5 – Day 30 decision guide*

| Outcome | Choose it if… | Next step |
|---|---|---|
| Stay with Linux | All five answers are positive, or the gaps are minor | Remove Windows only after a final backup (Chapter 30, Section 30.7 explains the order) |
| Dual-boot | One essential program or game still needs Windows | Keep both systems (Chapter 11, *Keeping Windows and Linux Together*) |
| Return to Windows | Several essentials fail or Linux is costing you time | Follow Chapter 30, *Returning to Windows If Linux Is Not Right for You* |

None of these is a wrong answer. Thirty days of honest notes are worth more than any review or forum opinion, including this book's.

> **[TESTING PLACEHOLDER HT-31-a]** Programme timing check. *Author: work through each day's exercise on Mint 27 stable, confirm it fits 15–30 minutes and that every menu path referenced in the cross-referenced chapters exists. Adjust any day that runs long. Do not publish this box.*

## 31.7 Printable 30-day checklist

The tick-sheet below is also provided as companion resource **CR-09** for printing. Tick each day when its "done when" check is met.

*Table 31.6 – 30-day checklist (companion resource CR-09)*

| Day | Focus (tick when done) | Day | Focus (tick when done) |
|---|---|---|---|
| 1 | ☐ Menu and panel | 16 | ☐ Network sharing |
| 2 | ☐ Windows and workspaces | 17 | ☐ First terminal session |
| 3 | ☐ Updates | 18 | ☐ Terminal files and help |
| 4 | ☐ Display and sound | 19 | ☐ Terminal updates and sudo |
| 5 | ☐ Printer, USB, Bluetooth | 20 | ☐ Security check |
| 6 | ☐ Keyboard shortcuts | 21 | ☐ Week 3 review |
| 7 | ☐ Week 1 review | 22 | ☐ Timeshift snapshot |
| 8 | ☐ Installing software | 23 | ☐ File backup |
| 9 | ☐ Organising files | 24 | ☐ Test a restore |
| 10 | ☐ Filesystem tour | 25 | ☐ Reading logs |
| 11 | ☐ Office documents | 26 | ☐ Troubleshooting practice |
| 12 | ☐ Software replacements | 27 | ☐ Customising |
| 13 | ☐ Photos, music, video | 28 | ☐ Performance |
| 14 | ☐ Week 2 review | 29 | ☐ Tidy up |
| 15 | ☐ Browser and email | 30 | ☐ Decision review |

## 31.8 Common mistakes

- Cramming the month into a weekend.
- Skipping day 12 and discovering a missing essential program in the middle of a deadline.
- Removing Windows before the 30 days are over.
- Never testing a backup restore (day 24).
- Treating every annoyance as a reason to leave; note it and judge on day 30.

## 31.9 Troubleshooting

If an exercise fails, check the cross-referenced chapter, then Chapter 29, *Solving Common Linux Problems*. Tackle week 1 hardware problems early; they shape your decision.

## 31.10 Chapter summary

- Each week builds on the last: desktop, software and files, internet and terminal, then backups and review.
- The "done when" checks tell you honestly whether a skill is learned.
- Day 12's software audit and day 24's restore test are the two most important days.
- Day 30 is a decision based on evidence: stay, dual-boot or return.

## 31.11 Practical exercises

1. Print the CR-09 checklist and fill in your start date.
2. Create `linux-diary.txt` in Documents and write your first entry.
3. Before day 1, write down the five tasks you most need your computer for. Revisit the list on day 30.

## 31.12 Key terminology

- **Done when check** – A test that shows a day's skill has been learned.
- **Software audit** – A list of the programs you rely on, matched to Linux replacements.
- **Restore test** – Recovering a file from a backup to prove the backup works.


# Chapter 32 – What Comes Next?

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Identify learning paths that build on the skills in this book.
> - Describe what home servers, network storage, virtualisation and containers are used for.
> - Take a first step in programming with the Python already installed on Linux Mint.
> - Explain why cybersecurity practice must stay ethical and legal.
> - Choose one realistic next project.

## 32.1 Where you are now

If you have worked through this book, you have installed an operating system, managed partitions, used the terminal, fixed problems and made a reasoned decision about your computer. Many people who use computers every day have never done any of that.

You do not need to go further. A Linux Mint desktop that does your email, documents and photographs is a complete success. But if you have enjoyed the learning, the paths below lead on naturally. Pick one; trying them all at once is a recipe for finishing none.

[DIAGRAM DG-32-01: Learning-path map. Centre: "Confident Linux desktop user (this book)". Branches: System administration → certifications; Home server → network storage → self-hosted apps; Virtualisation → Proxmox VE → containers (Docker); Programming (Python); Cybersecurity fundamentals (ethical lab practice). Each branch labelled with a suggested first project.]
*Figure 32.1 – Where you can go from here.*

## 32.2 Linux system administration

System administrators keep servers and networks running. Most of the world's web servers run Linux, so the skills from Chapter 21, *Learning the Linux Terminal*, are directly useful at work.

Vendor-neutral certifications give structure to self-study and can help a CV. Two widely recognised starting points are the Linux Professional Institute's **Linux Essentials** and CompTIA's **Linux+**. [VERIFY: current certification names, exam codes and prices] Neither is required to learn, and a home lab you can talk about in an interview is often worth as much as a certificate. Compare the current syllabuses before paying for any exam or course.

## 32.3 Home servers and network storage

A *server* is a computer that provides a service to others on a network: files, media, backups. An old laptop with Linux makes a good first server; it is quiet, uses little power and has a built-in battery that rides out short power cuts. *Don't Throw Away Your Old Laptop* covers preparing older hardware for this kind of second life.

For shared storage, two projects are popular:

- **OpenMediaVault** – a Debian-based network-attached storage (NAS) system, managed through a web page, that runs on modest hardware.
- **TrueNAS** – a more demanding NAS system built around the ZFS filesystem, best with plenty of RAM and several disks. [VERIFY: current TrueNAS edition names]

> **⚠ DATA LOSS WARNING** — Installing a NAS system usually erases the disks it uses. A NAS is also not a backup on its own: keep a second copy elsewhere, following the 3-2-1 rule in Chapter 26, *Backups and Disaster Recovery*.

## 32.4 Virtualisation and containers

*Virtualisation* runs complete operating systems inside a virtual machine, as you may have done with VirtualBox in Chapter 22, *Running Windows Applications on Linux*. It is the safest way to experiment: you can try other distributions or break a test system without risk to your own.

**Proxmox VE** is a free, Debian-based platform that turns a spare computer into a dedicated virtualisation host, managed from a web browser. It is a common next step for home-lab builders.

*Containers* are lighter. Instead of a whole operating system, a container packages one application with what it needs, sharing the host's kernel. **Docker** is the best-known container tool, and most self-hosted applications offer an official container image. Learn containers on a test machine or virtual machine first; a misconfigured container can expose services to your network.

[SCREENSHOT SS-32-01: VirtualBox Manager on Mint showing two test virtual machines. Annotate: (1) VM list, (2) snapshot button, (3) Start button.]
*Figure 32.2 – Virtual machines are a safe place to experiment.*

## 32.5 Programming

Python is preinstalled on Linux Mint, because parts of the system are written in it. Check the version:

```bash
python3 --version
```

*Example output (yours will differ):*

```text
Python 3.13.5
```

[VERIFY: Python version in Mint 27 stable]

Write programs in a text editor such as Xed or an editor from Software Manager, and run them with `python3 myscript.py`. A good first project is something you would use: renaming a folder of photos, or totalling a spreadsheet exported as CSV.

> **🔒 SECURITY WARNING** — Install extra Python libraries inside a *virtual environment* (`python3 -m venv`) rather than system-wide with `sudo pip`. Ubuntu-based systems block system-wide pip installs because they can break tools Mint depends on.

## 32.6 Cybersecurity fundamentals

Linux is the standard platform for security learning. Start with defence: understand firewalls, updates, passwords and backups (Chapter 25, *Security, Privacy and System Updates*), then how networks work.

> **ℹ IMPORTANT** — Only test systems you own or have written permission to test. In the UK, unauthorised access to computers is a criminal offence under the Computer Misuse Act 1990, even out of curiosity. Practise in your own virtual machines or on legal training platforms designed for the purpose.

## 32.7 Self-hosted applications

*Self-hosting* means running services yourself instead of renting them from a large provider. Three well-established examples:

- **Nextcloud** – file sync, calendars and contacts, an alternative to cloud storage services.
- **Jellyfin** – a media server that streams your own films and music to TVs and phones.
- **Home Assistant** – home automation that keeps smart devices under local control.

The honest trade-off: you gain privacy and control, but you become the support desk. You must update, back up and secure these services yourself. Keep them on your home network at first; exposing them to the internet safely is a more advanced skill.

## 32.8 Other books from HTREASURE LTD

If you are reviving older hardware, Book 1 in this series, *Don't Throw Away Your Old Laptop*, covers upgrades, repairs and second uses for older computers.

[AUTHOR: list other HTREASURE titles here]

## 32.9 A final word

Linux is not perfect. Some hardware is awkward, some programs are missing, and you will meet problems that need a forum post and some patience. Windows has its own frustrations, and it remains the better choice for some people and some jobs.

What has changed is you. You now understand how your computer starts, where your files live, how to protect them and how to fix things when they go wrong. You are no longer dependent on one company's schedule to decide when your computer is finished. Whichever system you use next, that knowledge stays with you.

Keep your backups current, keep learning a little at a time, and when you are ready, help the next person who is where you were at the start of this book.

## 32.10 Common mistakes

- Starting several projects at once and finishing none.
- Exposing a home server to the internet before learning to secure it.
- Treating a NAS or Timeshift as a complete backup.
- Practising security techniques on systems you do not own.

## 32.11 Troubleshooting

For problems with your Mint desktop, use Chapter 29, *Solving Common Linux Problems*. Each project in this chapter has its own official documentation and community forum; use those, and include system details as Section 29.3 describes.

## 32.12 Chapter summary

- A working Linux desktop is a complete outcome; further learning is optional.
- System administration, home servers, virtualisation, programming and security are natural next steps.
- Start in a virtual machine or on a spare computer, never on the machine holding your only data.
- Self-hosting gives control but makes you responsible for updates, security and backups.

## 32.13 Practical exercises

1. Run `python3 --version`, then write a one-line program that prints your name.
2. Create a virtual machine and install a different distribution from Chapter 4 in it.
3. Choose one path from Figure 32.1 and write down a first project and a target date.

## 32.14 Key terminology

- **Server** – A computer that provides services to other devices on a network.
- **NAS (network-attached storage)** – A device or system that shares disks over a network.
- **Virtualisation** – Running complete operating systems inside virtual machines.
- **Container** – A packaged application that shares the host's kernel.
- **Self-hosting** – Running online services on hardware you control.


# Appendix A – Quick Command Reference

This appendix repeats the command summary from Chapter 21, *Learning the Linux Terminal*, for quick reference. Commands are explained fully, with safe practice exercises, in that chapter.

*Table A.1 – Commands covered in Chapter 21.*

| Command | Purpose | Example |
|---|---|---|
| `pwd` | Show current folder | `pwd` |
| `ls -lah` | List all files with details | `ls -lah ~` |
| `cd` | Change folder | `cd ..`, `cd ~`, `cd -` |
| `mkdir -p` | Make folder(s) | `mkdir -p a/b/c` |
| `cp -ri` | Copy safely | `cp -i a.txt b.txt` |
| `mv -i` | Move or rename safely | `mv -i old.txt new.txt` |
| `rm -i` | Delete (no Trash) | `rm -i file.txt` |
| `cat` | Show a text file | `cat notes.txt` |
| `grep -ri` | Search inside files | `grep -ri word .` |
| `find -iname` | Find files by name | `find ~ -iname "*.pdf"` |
| `df -h` | Disk space | `df -h` |
| `du -sh` | Folder size | `du -sh ~/Videos` |
| `free -h` | Memory use | `free -h` |
| `top` | Running processes | `top` (q quits) |
| `uname -r` | Kernel version | `uname -r` |
| `lsblk` | Disks and partitions | `lsblk` |
| `lspci` / `lsusb` | Hardware lists | `lsusb` |
| `apt` | Manage software | `sudo apt update` |
| `sudo` | Run as administrator | `sudo apt upgrade` |
| `man` / `--help` | Documentation | `man ls` |

## Commands that need extreme caution

You do not need to use any of these. You need to **recognise** them, so that you stop and ask before running one that a stranger suggests.

*Table A.2 – Commands that warrant extreme caution.*

| Pattern | Why it is dangerous |
|---|---|
| `rm -rf` (especially with `sudo`, `/` or `~`) | Deletes everything at the target without asking |
| `dd` | Copies raw data onto a disk; one wrong device name overwrites a whole drive |
| `mkfs` | Formats a partition, erasing its contents |
| `chmod -R 777` | Makes files writable by everyone; a serious security hole, especially on system folders |
| `curl … \| sh` or `wget … \| bash` | Downloads a script and runs it immediately, unseen |
| The "fork bomb" | A cryptic one-line string of colons and brackets that floods the system until it freezes |

> **🔒 SECURITY WARNING** — Legitimate projects sometimes provide `curl … | sh` installers. Prefer the Software Manager, Mint's repositories or Flathub. If you must use such a script, download it, read it, and only then run it.


# Appendix B – Official Download Links

Type these addresses yourself or use a bookmark. Do not trust search adverts that look like download buttons (Chapter 7, *Downloading Linux Safely*). Addresses were checked in December 2026; any changes are listed on the companion page.

| Software | Official site | Notes |
|---|---|---|
| Linux Mint | https://linuxmint.com | Download page lists mirrors and `sha256sum.txt` / `.gpg` |
| Linux Mint Installation Guide | https://linuxmint-installation-guide.readthedocs.io | Official verification steps |
| Ubuntu / Lubuntu | https://ubuntu.com · https://lubuntu.me | |
| Zorin OS | https://zorin.com/os | Core (free) and Pro (paid) |
| Debian | https://www.debian.org | |
| Fedora Workstation | https://fedoraproject.org/workstation | |
| MX Linux | https://mxlinux.org | |
| Rufus (Windows) | https://rufus.ie | |
| balenaEtcher | https://etcher.balena.io | |
| Ventoy | https://www.ventoy.net | |
| Windows installation media | https://www.microsoft.com/software-download | |
| PC Health Check | https://aka.ms/GetPCHealthCheckApp [VERIFY] | |
| BitLocker recovery keys | https://account.microsoft.com/devices/recoverykey | |
| LibreOffice | https://www.libreoffice.org | |
| Firefox / Thunderbird | https://www.mozilla.org · https://www.thunderbird.net | |
| Flathub | https://flathub.org | Check "verified" publisher badge |
| ProtonDB | https://www.protondb.com | Game compatibility reports (community) |
| WineHQ AppDB | https://appdb.winehq.org | |
| Linux Mint Forums | https://forums.linuxmint.com | |


# Glossary

*Definitions collected from the Key terminology sections of each chapter. The chapter numbers show where each term is explained. Where a term is defined in more than one chapter, the first definition is used — editor to harmonise during copy-edit.*


## 0–9

**3-2-1 principle** — Three copies, on two types of storage, with one off-site. *(Ch 6)*  
**3-2-1 rule** — Three copies, two media types, one off-site. *(Ch 26)*  
**32-bit / 64-bit** — Processor types; Mint requires 64-bit. *(Ch 12)*  

## A

**A2DP / HFP** — Bluetooth profiles for high-quality audio / calls with a microphone. *(Ch 23)*  
**Advanced startup** — Windows' recovery menu, which can restart the computer from a chosen device. *(Ch 8)*  
**AHCI / RAID / Intel RST / VMD** — Storage controller modes; Linux installers work most reliably with AHCI. *(Ch 12)*  
**Anti-cheat** — Software that detects cheating in online games; some versions block Linux. *(Ch 3, 20)*  
**AppImage** — A self-contained program in one file. *(Ch 15)*  
**Applet** — A small program in the panel, such as the network icon. *(Ch 13, 27)*  
**APT** — The package manager for `.deb` packages on Mint and Ubuntu. *(Ch 15, 21)*  
**Architecture** — The processor family software is built for (amd64/x86-64, ARM). *(Ch 7)*  
**ARM** — A processor architecture used in phones, Raspberry Pi boards and some laptops. *(Ch 4)*  

## B

**Baseline** — Measurements taken before changes, for comparison. *(Ch 28)*  
**bcdboot** — A Windows command that rebuilds Windows boot files. *(Ch 30)*  
**BitLocker / Device Encryption** — Microsoft's full-disk encryption for Windows drives. *(Ch 5, 11)*  
**Bootable USB drive** — A USB drive prepared so the firmware can start an operating system from it. *(Ch 8)*  
**Boot menu** — A one-time list of start-up devices shown by the firmware. *(Ch 8)*  

## C

**Calc / Impress / Writer / Draw** — LibreOffice's spreadsheet, presentation, word-processing and drawing programs. *(Ch 18)*  
**Chipset** — The specific chip inside a device (for example the Wi-Fi card) that determines which driver it needs. *(Ch 9)*  
**Chipset vendor** — The company that makes a component's main chip (for example Intel or Realtek), which determines driver support. *(Ch 5)*  
**Cinnamon** — Linux Mint's flagship desktop environment. *(Ch 13)*  
**CMYK** — The colour model used in commercial printing. *(Ch 16)*  
**Codec** — Software that encodes or decodes audio or video formats. *(Ch 10, 19)*  
**Command, option, argument** — The program, its modifiers (such as `-l`) and what it acts on. *(Ch 21)*  
**Compatibility layer** — Software that translates one system's requests into another's (Wine). *(Ch 22)*  
**Compatibility mode** — A boot option using basic graphics and hardware settings. *(Ch 10)*  
**Container** — A packaged application that shares the host's kernel. *(Ch 32)*  
**Copyleft** — A licence condition requiring distributed modifications to stay under the same licence. *(Ch 2)*  
**Cost of ownership** — The full cost of a system over its life, including hardware, software, time and support. *(Ch 3)*  
**Crostini** — The Linux development environment built into ChromeOS. *(Ch 12)*  
**CSM (Compatibility Support Module)** — A UEFI feature that imitates legacy BIOS. *(Ch 8)*  
**CUPS** — The printing system used by Linux and macOS. *(Ch 23)*  

## D

**dconf** — The settings database that stores desktop preferences. *(Ch 27)*  
**Dependency** — A library or package another program needs. *(Ch 15)*  
**Desktop environment** — The graphical interface: menus, panels, windows and icons. *(Ch 2, 13)*  
**DHCP** — Automatic assignment of IP addresses by the router. *(Ch 24)*  
**Digital licence** — Windows activation linked to hardware and a Microsoft account rather than a typed key. *(Ch 6, 30)*  
**DirectX** — Microsoft's graphics and gaming technology for Windows. *(Ch 20)*  
**Disk image** — A complete copy of a drive that can be restored in one step. *(Ch 6)*  
**DisplayLink** — A USB video technology that needs a proprietary driver. *(Ch 23)*  
**Distribution (distro)** — A complete, ready-to-install Linux operating system. *(Ch 2)*  
**Déjà Dup** — A backup application for personal files with scheduling and encryption. *(Ch 26)*  
**DNS** — Converts names into IP addresses. *(Ch 24)*  
**Done when check** — A test that shows a day's skill has been learned. *(Ch 31)*  
**Driver** — Software that lets the operating system use a particular device. *(Ch 2, 9)*  
**Driverless printing** — Printing via standard protocols (IPP Everywhere, AirPrint) without a model-specific driver. *(Ch 23)*  
**DRM** — Technology restricting how protected content can be played or copied. *(Ch 17)*  
**Dual-boot** — Having two operating systems installed and choosing one at start-up. *(Ch 1)*  
**Dual boot** — Two operating systems installed on one computer, chosen at start-up. *(Ch 11)*  
**Dual-channel** — Using two memory modules together for higher bandwidth. *(Ch 28)*  

## E

**Edition** — A version of a distribution with a particular desktop, such as Mint Xfce. *(Ch 4)*  
**efibootmgr** — A Linux command for viewing and changing UEFI boot entries. *(Ch 11)*  
**EFI System Partition (ESP)** — A small FAT32 partition holding the boot files for each installed operating system. *(Ch 5, 11)*  
**eMMC** — Soldered, low-cost flash storage common in budget laptops and Chromebooks. *(Ch 12)*  
**End of support** — The date after which Microsoft stops releasing fixes for a product. *(Ch 1)*  
**EWS** — Exchange Web Services, a way for programs to talk to Microsoft Exchange. *(Ch 16)*  
**exFAT** — A filesystem readable and writable by Windows, macOS and Linux, with no 4 GiB file limit. *(Ch 14, 30)*  
**Expo** — The overview of all workspaces. *(Ch 13)*  
**ext4** — Linux Mint's default filesystem. *(Ch 14)*  
**Extended Security Updates (ESU)** — A time-limited programme supplying security fixes to Windows 10 after end of support. *(Ch 1)*  

## F

**Fast Startup** — Windows' partial-hibernation shutdown mode. *(Ch 11)*  
**Files On-Demand** — OneDrive's placeholder system that keeps file content online until it is opened. *(Ch 6)*  
**Firewall / ufw / gufw** — Software that filters network connections; ufw is Mint's firewall and gufw (Firewall Configuration) its graphical tool. *(Ch 25)*  
**Firmware** — The low-level software that starts a computer before the operating system. *(Ch 12)*  
**Flatpak** — A sandboxed package format; Flathub is its main repository. *(Ch 15)*  
**Fractional scaling** — Enlarging the display by non-whole amounts such as 125%. *(Ch 23)*  
**fwupd** — The service that installs firmware updates on Linux. *(Ch 29)*  

## G

**Gateway** — The router that connects your network to the internet. *(Ch 24)*  
**GNU** — A project, begun in 1983, to build a complete free operating system. *(Ch 2)*  
**GPG signature** — A cryptographic proof that a file was produced by the holder of a specific private key. *(Ch 7)*  
**GPL** — The GNU General Public License, a copyleft licence used by the Linux kernel. *(Ch 2)*  
**GPT / MBR** — The modern and older partition-table formats. *(Ch 5)*  
**GRUB** — The boot loader used by Linux Mint. *(Ch 8, 9, 11)*  

## H

**HDD / SSD** — Hard disk drive (spinning platters) / solid-state drive (no moving parts). *(Ch 28)*  
**HEIC** — The high-efficiency image format used by recent iPhones. *(Ch 19)*  
**Hidden file** — A file whose name starts with a full stop. *(Ch 14)*  
**HiDPI / fractional scaling** — Adjusting the size of everything on high-resolution displays. *(Ch 27)*  
**Home folder** — Your personal folder, `/home/username`. *(Ch 14)*  
**Home folder (~)** — Your personal folder, `/home/username`. *(Ch 21)*  
**Hot corner** — A screen corner that triggers an action. *(Ch 27)*  
**Hypervisor** — The software that runs VMs (VirtualBox, KVM). *(Ch 22)*  

## I

**i386 / i686** — The older 32-bit x86 architecture. *(Ch 4)*  
**IMAP** — Email method that keeps messages on the server, synchronised across devices. *(Ch 17)*  
**inxi** — A tool that summarises your system for support requests. *(Ch 29)*  
**IP address** — A device's number on a network. *(Ch 24)*  
**ISO image** — A single file containing a complete installer. *(Ch 2, 7)*  
**ISO mode / DD mode** — Rufus's two ways of writing a hybrid ISO image: rebuilt file copy, or exact byte copy. *(Ch 8)*  

## J

**Journal** — The main system log, read with `journalctl`. *(Ch 29)*  

## K

**Kernel** — The core of an operating system that manages hardware, memory and processes. *(Ch 2)*  
**Known Folder Move** — The OneDrive feature that relocates Desktop, Documents and Pictures into OneDrive. *(Ch 6)*  

## L

**Least privilege** — Giving each user and program only the access it needs. *(Ch 25)*  
**Legacy BIOS** — Older start-up firmware that boots from code at the start of an MBR disk; sometimes offered by UEFI firmware as "CSM" (Compatibility Support Module). *(Ch 5)*  
**libimobiledevice** — Open-source tools that let Linux communicate with iPhones and iPads. *(Ch 19)*  
**LibreOffice** — A free office suite: Writer (documents), Calc (spreadsheets), Impress (presentations). *(Ch 16)*  
**linux-surface** — A community project providing a patched kernel for Surface devices. *(Ch 12)*  
**live-installer** — Linux Mint's own installer, used from Mint 27 (and previously in LMDE). *(Ch 10)*  
**Livepatch** — An Ubuntu Pro service that applies some kernel fixes without a restart; not included in Mint. *(Ch 25)*  
**Live session** — Running Linux from a USB drive without installing it. *(Ch 1, 5, 9)*  
**LTS (long-term support)** — A release supported with security updates for several years. *(Ch 4)*  
**LUKS** — The standard system for full-disk encryption on Linux. *(Ch 10, 25)*  
**LVM** — Logical Volume Manager, a flexible layer for dividing disk space. *(Ch 10)*  

## M

**Mesa** — The open-source graphics drivers used for AMD and Intel graphics on Linux. *(Ch 20)*  
**Metric-compatible font** — A font with the same character widths as another, so layout is preserved. *(Ch 16)*  
**Mirror** — A third-party server hosting identical copies of official downloads. *(Ch 7)*  
**MOK** — Machine Owner Key, used to approve third-party drivers under Secure Boot. *(Ch 10, 22)*  
**MOK (Machine Owner Key)** — An extra signing key you allow through Secure Boot. *(Ch 8, 29)*  
**Mount** — To attach a drive to a folder in the tree so its files can be used. *(Ch 14)*  
**Mount point** — The folder where a partition appears in Linux, such as `/` or `/boot/efi`. *(Ch 11)*  
**MTP (Media Transfer Protocol)** — The method Android phones use to share files over USB. *(Ch 19)*  

## N

**NAS** — Network-attached storage; a file server on your home network. *(Ch 26)*  
**NAS (network-attached storage)** — A device or system that shares disks over a network. *(Ch 32)*  
**NAS / NFS** — Network storage device / Unix file-sharing protocol. *(Ch 24)*  
**Nemo** — Linux Mint's file manager. *(Ch 13)*  
**nomodeset** — A temporary boot option that disables kernel graphics mode-setting. *(Ch 29)*  

## O

**OAuth2** — Sign-in method where the app receives a limited token instead of your password. *(Ch 17)*  
**ODF (OpenDocument Format)** — The international standard file format used by LibreOffice (`.odt`, `.ods`, `.odp`). *(Ch 18)*  
**Open source** — Software whose source code is published for anyone to read, change and share. *(Ch 2)*  
**Orca** — The main screen reader for Linux desktops. *(Ch 3, 27)*  
**os-prober** — The program GRUB uses to find other operating systems. *(Ch 11, 29)*  

## P

**Package** — A program bundled for installation by a package manager. *(Ch 15)*  
**Package / repository** — A bundle of software / the trusted online collection it comes from. *(Ch 21)*  
**Panel** — The bar along the screen edge; the taskbar equivalent. *(Ch 13, 27)*  
**Password manager** — Application storing passwords in an encrypted vault. *(Ch 17)*  
**Patent** — A legal right over an invention, which can require licence fees for some media formats. *(Ch 19)*  
**Path** — The location of a file, such as `/home/alex/notes.txt`. *(Ch 21)*  
**PDF/A** — A version of PDF designed for long-term archiving. *(Ch 18)*  
**Permissions** — Rules controlling read, write and execute access. *(Ch 14)*  
**Permissive licence** — A licence with minimal conditions, allowing use in proprietary products. *(Ch 2)*  
**Pipe (|)** — Sends one command's output into another command. *(Ch 21)*  
**PipeWire** — Mint's sound and video system. *(Ch 23, 29)*  
**Point release** — A minor update to a release, such as Mint 22.3. *(Ch 4)*  
**POP** — Older email method that downloads messages to one device. *(Ch 17)*  
**PPA** — Personal Package Archive; a third-party repository on Launchpad. *(Ch 15, 25)*  
**Prefix / bottle** — A self-contained Wine environment. *(Ch 22)*  
**Proctoring software** — Programs that monitor or lock down a computer during an online exam. *(Ch 18)*  
**Prompt** — The text showing the shell is ready, ending in `$`. *(Ch 21)*  
**Proprietary driver** — A closed-source driver supplied by a hardware maker, such as NVIDIA's. *(Ch 3, 9)*  
**Proprietary software** — Software whose source code is private and whose use is restricted by licence. *(Ch 2)*  
**Proton** — Valve's compatibility layer that lets many Windows games run on Linux through Steam. *(Ch 3, 20)*  
**ProtonDB** — A community website rating how well Windows games run through Proton. *(Ch 20)*  
**PST file** — The Outlook data file that stores mail, contacts and calendar items. *(Ch 6)*  

## R

**RAW file** — Unprocessed image data from a digital camera. *(Ch 19)*  
**rclone** — A command-line tool for copying files to cloud storage. *(Ch 26)*  
**RDP** — Remote Desktop Protocol, used to control a Windows PC over the network. *(Ch 22)*  
**Recovery drive** — A USB drive that can repair or reinstall Windows. *(Ch 6)*  
**Recovery key** — The 48-digit number that unlocks a BitLocker-encrypted drive. *(Ch 6)*  
**Release model** — A distribution's pattern for publishing new versions and updates. *(Ch 4)*  
**Repository** — An online collection of software packages provided and signed by a distribution. *(Ch 3, 15, 17)*  
**Restore test** — Recovering a file from a backup to prove the backup works. *(Ch 31)*  
**Retention** — How long old backup versions are kept. *(Ch 26)*  
**rfkill** — Shows and changes whether wireless radios are blocked. *(Ch 29)*  
**Rolling release** — Continuous updates with no separate versions. *(Ch 4)*  
**Root (/)** — The top of the Linux folder tree. (Not the same as the root *user*, covered in Chapter 21.). *(Ch 14)*  
**Root** — The all-powerful administrator account. *(Ch 21, 25)*  
**rsync** — A command-line tool that copies only changed files. *(Ch 26)*  
**RSYNC / BTRFS (Timeshift modes)** — Snapshot methods for ext4 and Btrfs filesystems respectively. *(Ch 26)*  

## S

**Sandbox** — A restricted area limiting what an app can access. *(Ch 15)*  
**SANE / eSCL** — Linux's scanning framework / a driverless network scanning protocol. *(Ch 23)*  
**SATA / NVMe** — Interfaces for connecting storage; NVMe is faster but needs a compatible slot. *(Ch 28)*  
**Secure Boot** — A UEFI feature that starts only digitally signed boot software. *(Ch 1, 5, 10)*  
**Self-hosting** — Running online services on hardware you control. *(Ch 32)*  
**Server** — A computer that provides services to other devices on a network. *(Ch 32)*  
**SHA-256 checksum** — A 64-character fingerprint used to confirm a file is unchanged. *(Ch 7)*  
**Shell** — The program inside the terminal that interprets commands (Bash in Mint). *(Ch 21)*  
**shim** — A small, Microsoft-signed boot loader that lets Linux start with Secure Boot on. *(Ch 10)*  
**SMB / Samba** — The Windows file-sharing protocol / its Linux implementation. *(Ch 24)*  
**Snap** — Canonical's application package format, used heavily by Ubuntu. *(Ch 4)*  
**Snapshot** — A point-in-time copy of system files used to roll back changes. *(Ch 26)*  
**Software audit** — A list of the programs you rely on, matched to Linux replacements. *(Ch 31)*  
**SSH** — Encrypted remote terminal access. *(Ch 24)*  
**SteamOS** — Valve's Linux-based operating system used on the Steam Deck. *(Ch 20)*  
**Style** — A named set of formatting applied to text. *(Ch 18)*  
**sudo** — Runs a command with administrator rights. *(Ch 15, 21, 25)*  
**Super key** — The key with the Windows logo. *(Ch 13)*  
**Supply-chain attack** — Tampering with software before it reaches the user. *(Ch 7, 25)*  
**Suspend (sleep)** — A low-power state in which the computer's memory is kept powered so work resumes quickly. *(Ch 9)*  
**Swappiness** — Kernel setting influencing use of swap. *(Ch 28)*  
**Swap / zram** — Disk-based / compressed in-memory overflow for RAM. *(Ch 28)*  

## T

**T2 chip** — Apple's security chip in many 2018–2020 Intel Macs. *(Ch 12)*  
**Telemetry** — Usage and diagnostic data sent automatically from a computer to a software maker. *(Ch 3)*  
**Terminal** — A window where you type commands as text. *(Ch 21)*  
**Theme** — A set of colours and styles for windows, panels and controls. *(Ch 27)*  
**Thermal throttling** — Automatic slowing of a hot processor. *(Ch 28)*  
**Timeshift** — Mint's tool for system snapshots. *(Ch 10, 26)*  
**TLP** — A laptop power-management tool. *(Ch 28)*  
**Torrent** — A file shared peer-to-peer using the BitTorrent protocol. *(Ch 7)*  
**TPM** — Trusted Platform Module, a security chip Windows 11 requires; VMs can emulate one. *(Ch 22)*  
**TPM (Trusted Platform Module)** — A security chip or processor feature that stores encryption keys. *(Ch 1)*  
**Tracked changes** — A record of edits that others can accept or reject. *(Ch 18)*  
**TRIM** — An SSD feature that clears deleted blocks, making recovery unlikely. *(Ch 14)*  

## U

**Ubiquity** — The installer used by Mint up to 22.3, inherited from Ubuntu. *(Ch 10)*  
**UEFI firmware** — The modern software that starts a computer before the operating system; replaces legacy BIOS. *(Ch 1, 5)*  
**UEFI Full ROM** — Community replacement firmware that lets some Chromebooks boot ordinary Linux. *(Ch 12)*  
**Unallocated space** — Disk space not belonging to any partition. *(Ch 11)*  
**UTC** — Coordinated Universal Time, the time standard Linux stores in the hardware clock. *(Ch 11)*  
**UVC** — The standard most USB webcams follow, allowing them to work without special drivers. *(Ch 19)*  

## V

**VBA** — Visual Basic for Applications, Microsoft Office's macro language. *(Ch 16)*  
**Virtualisation** — Running complete operating systems inside virtual machines. *(Ch 32)*  
**Virtual machine** — A simulated computer running inside your real one. *(Ch 1)*  
**Virtual machine (VM)** — A simulated computer running inside your real one. *(Ch 16, 22)*  
**VPN** — An encrypted tunnel to another network. *(Ch 24)*  
**VT-x / AMD-V** — Processor features that make virtualisation fast. *(Ch 22)*  
**Vulkan** — A modern, cross-platform graphics system used by Proton and many games. *(Ch 20)*  

## W

**Web app** — A website given its own window and menu entry. *(Ch 17)*  
**Widevine** — DRM component used by most streaming services in Firefox and Chrome. *(Ch 17)*  
**Windows Boot Manager** — The Windows bootloader stored on the ESP. *(Ch 30)*  
**Windows Recovery Environment (WinRE)** — The repair tools reached from the Windows installer or recovery partition. *(Ch 30)*  
**Wine** — A compatibility layer that runs some Windows programs on Linux. *(Ch 3, 16, 20)*  
**Workspace** — A separate virtual desktop. *(Ch 13)*  
**WPA2/WPA3-Enterprise** — Wi-Fi security with individual logins and server certificates. *(Ch 24)*  
**Write-protection** — A hardware lock preventing firmware from being changed. *(Ch 12)*  

## X

**x86-64 / amd64** — The 64-bit processor architecture used by most Intel and AMD PCs. *(Ch 4)*  
**XFA form** — A type of PDF form that only Adobe software displays fully. *(Ch 18)*  


# Bibliography and Further Reading

*Official documentation consulted in preparing this book. Addresses and access dates are recorded in the publisher's research register (`02-Research/Research-Register.md`); the dates below are those of the most recent check. Entries marked † are still to be checked against the primary source before publication.*

## Operating system documentation
- Linux Mint. *Linux Mint 27 "Adrien" BETA release announcement*. Linux Mint Blog, 27 November 2026. https://blog.linuxmint.com/?p=5120 (accessed 12 December 2026).
- Linux Mint. *All versions* (supported releases and end-of-life dates). https://www.linuxmint.com/download_all.php (accessed 12 December 2026).
- Linux Mint. *Linux Mint 22.3 "Zena" Cinnamon release notes*. https://linuxmint.com/rel_zena_cinnamon.php (accessed 12 December 2026).
- Linux Mint. *Linux Mint Installation Guide*. https://linuxmint-installation-guide.readthedocs.io †
- Linux Mint. *Linux Mint 27 release notes and user guide* (to be added at stable release) †
- Canonical. *Ubuntu 26.04 LTS release notes*. https://documentation.ubuntu.com/release-notes/26.04/ †
- Canonical. *Ubuntu release cycle*. https://ubuntu.com/about/release-cycle †
- Debian Project. *Debian 13 "trixie" release notes*. https://www.debian.org/releases/trixie/ †
- Fedora Project. *Fedora Linux 45 release notes*. https://docs.fedoraproject.org †
- Zorin Group. *Zorin OS documentation*. https://help.zorin.com †
- MX Linux. *MX Linux manual and release notes*. https://mxlinux.org †
- The Linux Kernel Organization. *The Linux kernel documentation*. https://docs.kernel.org †
- Free Software Foundation. *GNU General Public License version 2 and 3*; *What is free software?* https://www.gnu.org †

## Microsoft documentation
- Microsoft. *Windows 10 support has ended* (lifecycle FAQ). https://support.microsoft.com †
- Microsoft. *Extended Security Updates (ESU) program for Windows 10*. https://learn.microsoft.com/windows/whats-new/extended-security-updates †
- Microsoft. *Windows 11 specifications and system requirements*. https://www.microsoft.com/windows/windows-11-specifications †
- Microsoft. *Finding your BitLocker recovery key in Windows*. https://support.microsoft.com †
- Microsoft. *Download Windows installation media*. https://www.microsoft.com/software-download †

## Tools and applications
- Rufus. https://rufus.ie † · balenaEtcher. https://etcher.balena.io † · Ventoy. https://www.ventoy.net †
- Timeshift (Linux Mint). https://github.com/linuxmint/timeshift †
- LibreOffice Help. https://help.libreoffice.org †
- Mozilla Support (Firefox, Thunderbird). https://support.mozilla.org †
- Flathub documentation. https://docs.flathub.org †
- Valve. *Steam Play / Proton*. https://github.com/ValveSoftware/Proton † · ProtonDB. https://www.protondb.com †
- WineHQ. https://www.winehq.org † · CrossOver (CodeWeavers). https://www.codeweavers.com †
- Oracle VirtualBox manual. https://www.virtualbox.org/manual/ † · virt-manager. https://virt-manager.org †
- OpenPrinting (CUPS, driverless printing). https://openprinting.github.io †
- Samba documentation. https://www.samba.org †
- linux-surface project. https://github.com/linux-surface/linux-surface †
- MrChromebox firmware documentation. https://docs.mrchromebox.tech †
- LVFS / fwupd. https://fwupd.org †

## Security references
- NIST National Vulnerability Database. *CVE-2024-3094 (xz-utils backdoor)*. https://nvd.nist.gov/vuln/detail/CVE-2024-3094 †
- Linux Mint Blog. *Beware of hacked ISOs if you downloaded Linux Mint on February 20th!* (February 2016) †

## News coverage used for time-sensitive facts (secondary sources)
- The Register. "Linux Mint team officially releases 22.3", 16 January 2026.
- The Register. "Fancy a taste of Mint 27? It's just gone into testing…", 1 December 2026.
- How-To Geek. "Linux Mint 27 beta is here, but there's a catch for dual-boot users", 27 November 2026.
- BleepingComputer. "Microsoft quietly extends free Windows 10 ESU support to October 2027", 2026.
- Phoronix. "Fedora Linux 45 shipping next week on 3 November", 2026.


# About the Author

*[AUTHOR BIOGRAPHY — AUTHOR TO SUPPLY (AD-03). 80–150 words. Describe only genuine experience and qualifications actually held. Do not include claims that cannot be verified. Optional photograph credit and website.]*

# Also in the HTREASURE Practical Computing Series

## Don't Throw Away Your Old Laptop
*Book 1*

A practical guide to reviving, upgrading and repurposing older computers: diagnosing problems, fitting a solid-state drive and more memory, cleaning and cooling, and giving a machine a second life — saving money and keeping working hardware out of landfill.

*[AUTHOR: confirm description, formats and ISBNs. List further HTREASURE titles here only once confirmed (AD-12).]*

Available from htreasure.com and major retailers.

# Updates and Corrections

Software and support policies change. Corrections, update notices and the free printable resources for this book are published at **[COMPANION PAGE URL — AD-10]**. If you find an error, please report it through the companion page so it can be corrected for every reader.

# Index

*[Subject index to be generated at layout stage from the final paginated text. Index terms seeded from the Glossary and chapter headings; target 600–900 entries.]*
