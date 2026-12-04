# Preface {.unnumbered #preface}

Most people meet virtualisation the same way: a spare computer, a vague plan to "set up a server", and an evening lost to forum threads that each solve half a problem. You install Proxmox VE, click around, create a virtual machine — and then realise that nobody told you how storage should be laid out, why your container cannot write to a shared folder, how to reach the server safely from outside the building, or whether your backups would actually restore.

This book is written to close that gap. Instead of touring features one at a time, it builds **one real system** from start to finish. You begin with an unused computer. By the final chapter it has become a documented, secured and backed-up virtualisation server — the **HT Lab** — running a Linux virtual machine, a Windows virtual machine, Linux containers, a Samba file server, a Docker host serving websites behind a Traefik reverse proxy with HTTPS certificates, a PostgreSQL database, WireGuard remote access, monitoring, and Proxmox Backup Server. Along the way you will migrate guests and a large file server between hosts, recover from simulated failures and, if you have the hardware, build a small cluster.

Each new component appears only when you have learned what you need to understand it. Storage comes before virtual machines; networking and firewalls come before anything is exposed to the internet; backups are tested by restoring, not assumed.

## Who this book is for {.unnumbered}

- **Beginners** who are comfortable using a computer but have never run a hypervisor.
- **Students and career changers** building practical system-administration skills.
- **IT professionals and administrators** moving from VMware ESXi, Hyper-V or VirtualBox.
- **Home-lab and self-hosting enthusiasts** who want to do things properly.
- **Small businesses, schools and managed service providers** evaluating Proxmox VE for real workloads.

You do not need prior Linux experience, although you will learn a good deal of it. Every acronym is explained the first time it appears in each chapter, and the graphical interface is shown before the equivalent command line.

## How this book is organised {.unnumbered}

The book has ten parts. **Part One** explains virtualisation and helps you plan hardware and the HT Lab design. **Part Two** installs and configures Proxmox VE. **Part Three** covers storage, including ZFS and network storage. **Part Four** creates virtual machines and LXC containers. **Part Five** covers networking, VLANs, firewalls and WireGuard. **Part Six** hosts real services. **Part Seven** deals with backup, recovery and migration. **Part Eight** covers performance, monitoring, security, maintenance and troubleshooting. **Part Nine** introduces clustering, high availability, Ceph and business deployment. **Part Ten** provides twenty guided projects, a command reference, more than one hundred FAQs and a final assessment.

## Conventions {.unnumbered}

Commands you type are shown in monospaced blocks. Unless stated otherwise, host commands are run as `root` in the Proxmox shell, and guest commands as the administrative user `htadmin` with `sudo`. Output marked *illustrative* shows the shape of what you should see; your values will differ.

::: warning
**Warning boxes** mark operations that can destroy data or lock you out. Read them before you type.
:::

::: note
**Note boxes** add useful background.
:::

::: tip
**Tip boxes** offer shortcuts and good habits.
:::

::: version
**Version boxes** highlight differences between Proxmox VE 8.x and 9.x.
:::

::: production
**Lab versus production boxes** explain where a home-lab shortcut would be unacceptable in a business.
:::

## Lab versus production {.unnumbered}

HT Lab is a learning environment. It is designed to teach production habits — planning, documentation, least privilege, tested backups — on affordable hardware. It is not, by itself, a professionally supported production platform. Chapter 45 explains the difference and what you would add for a business that depends on its servers.

## Companion resources {.unnumbered}

Checklists, planning spreadsheets, example configuration files (Samba, Docker Compose, Traefik, WireGuard, PostgreSQL), safe scripts, lab exercises and assessment answer sheets accompany this book. [COMPANION DOWNLOAD URL — TO BE CONFIRMED BY HTREASURE LTD.] All examples use fictional values and placeholders for secrets.
