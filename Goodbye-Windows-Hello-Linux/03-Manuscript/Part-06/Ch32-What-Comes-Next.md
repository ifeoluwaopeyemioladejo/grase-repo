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
