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
