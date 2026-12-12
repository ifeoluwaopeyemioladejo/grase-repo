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
