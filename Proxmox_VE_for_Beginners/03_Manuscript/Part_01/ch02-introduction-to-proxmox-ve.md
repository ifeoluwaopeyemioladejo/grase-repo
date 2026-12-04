# Chapter 2 — Introduction to Proxmox VE {#ch2}

In Chapter 1 you learned what virtualisation is and how virtual machines and containers differ. This chapter introduces the platform you will use for the rest of the book: **Proxmox Virtual Environment (Proxmox VE)**. You will see what it is made of, how it is licensed, how its software repositories and subscriptions work, how it relates to its sister products, and how it compares with the alternatives you may already have heard of.

By the end of the chapter you will have decided which Proxmox VE repository HT Lab will use, and you will understand why. That decision is put into practice when you configure `pve01` in Chapter 8.

## 2.1 Learning objectives

By the end of this chapter you will be able to:

- Describe what Proxmox VE is and who develops it.
- Identify the main components of a Proxmox VE node and explain what each does.
- Explain the GNU Affero General Public License version 3 (AGPLv3) in plain terms and what it means for you.
- Describe the subscription levels and what a subscription does and does not provide.
- Distinguish the enterprise, no-subscription and test package repositories.
- Explain the roles of Proxmox Backup Server and Proxmox Datacenter Manager.
- Compare Proxmox VE fairly with VMware ESXi, Microsoft Hyper-V and Oracle VirtualBox.
- Summarise the main differences between Proxmox VE 8 and Proxmox VE 9.

**Prerequisites**

- Chapter 1 (hypervisors, KVM, QEMU, LXC).

## 2.2 What is Proxmox VE?

Proxmox VE is an open-source server virtualisation platform developed by **Proxmox Server Solutions GmbH**, a company based in Vienna, Austria. It was first released in 2008 and has been developed continuously since. This book is written for **Proxmox VE 9.3**, released on 25 November 2026.

Proxmox VE combines several technologies into one integrated product:

- **KVM and QEMU** for full virtual machines (Chapter 1).
- **LXC** for lightweight Linux system containers.
- **A choice of storage technologies**, including the Logical Volume Manager (LVM), the ZFS file system, network file systems and the Ceph distributed storage system.
- **Software-defined networking** built on Linux bridges, virtual LANs (VLANs) and optional advanced features.
- **A built-in firewall**, backup tool, high-availability manager and clustering.
- **A web-based management interface** and a full REST application programming interface (API).

Proxmox VE is installed directly on a physical machine from its own installer image. Underneath, it is a **Debian GNU/Linux** system with a customised Linux kernel and the Proxmox management packages added. Proxmox VE 9 is based on Debian 13, code-named "Trixie". Because it is Debian underneath, standard Debian tools such as `apt`, `systemctl` and `journalctl` work on a Proxmox VE host, and much of what you learn transfers to other Linux systems.

Once installed, you manage the host from a web browser on another computer. There is no graphical desktop on the server itself, which is normal for a Type 1 hypervisor. Figure 2.1 shows the web interface you will explore in Chapter 7.

::: {.screenshot id="fig-02-01"}
**Figure 2.1 —** The Proxmox VE 9.3 web interface showing the Datacenter view with node `pve01` selected in the resource tree.
*Capture:* Fresh pve01 after Chapter 8 configuration, logged in as htadmin@pve, Datacenter > pve01 > Summary. Browser address bar shows https://192.168.10.10:8006. No guests yet, or only HT Lab guests.
:::

## 2.3 Proxmox VE architecture

Figure 2.2 shows the main building blocks of a single Proxmox VE node (a *node* is one physical host).

![Figure 2.2 — Architecture of a Proxmox VE node](../../05_Diagrams/svg/d05-proxmox-architecture.svg){#fig-02-02}

Working from the bottom of the diagram upwards:

**Debian base system.** The operating system foundation: package management, system services, networking scripts and security updates from the Debian project.

**Linux kernel with KVM.** Proxmox ships its own kernel build, based on an upstream Linux kernel with additional patches and with ZFS support included. KVM is part of this kernel.

**QEMU.** Each running VM is a QEMU process. Proxmox VE configures QEMU through its `qm` command and the web interface.

**LXC.** Containers are run by LXC and managed through the `pct` command and the web interface.

**Storage plugins.** Proxmox VE has a storage layer that presents many different technologies (local directories, LVM-thin, ZFS, NFS, SMB/CIFS, iSCSI, Ceph, Proxmox Backup Server and more) in a consistent way. Each storage is defined once, given an identifier such as `local-lvm` or `tank-zfs`, and told what kind of content it may hold. Part Three covers storage in detail.

**pve-cluster and pmxcfs.** Proxmox VE keeps its configuration in a small database-backed file system called the **Proxmox Cluster File System (pmxcfs)**, mounted at `/etc/pve`. Even on a single node it holds guest configurations, storage definitions, users and permissions. In a cluster, pmxcfs replicates this configuration to every node using the Corosync cluster engine (Chapter 41).

**Management daemons.** Several background services do the work:

- `pveproxy` serves the web interface and API over HTTPS on **TCP port 8006**.
- `pvedaemon` carries out privileged actions requested through the API.
- `pvestatd` collects status and performance data for the graphs.
- `pve-firewall` (or the newer nftables-based firewall service, depending on configuration) applies firewall rules.
- `pve-ha-lrm` and `pve-ha-crm` coordinate high availability (Chapter 42).

**API and clients.** Everything in Proxmox VE goes through its REST API. The web interface is an API client; so are the command-line tools such as `pvesh`, and so are third-party automation tools. This design means anything you can click in the interface can also be scripted.

::: note
**Port 8006 is for trusted networks only.** The management interface gives full control of every guest. In HT Lab it is reachable on the local network at `https://192.168.10.10:8006` and, remotely, only through the WireGuard VPN (Chapter 23). It is never forwarded through the router or published via the reverse proxy.
:::

## 2.4 Licensing: what AGPLv3 means for you

Proxmox VE is free software released under the **GNU Affero General Public License, version 3 (AGPLv3)**. In plain terms:

- You may **download, install and use** Proxmox VE without paying, for any purpose, including commercial use.
- You may **read and modify** the source code.
- If you **distribute** a modified version, or let others interact with a modified version **over a network**, you must make your modified source code available to them under the same licence.

For almost every reader of this book, only the first point matters: you can install Proxmox VE on as many machines as you like at no licence cost, and all features are available without a subscription. There is no "free edition" with features removed.

::: note
**This is not legal advice.** If your organisation plans to modify and redistribute Proxmox software, or to offer it as a hosted service, read the licence text and seek qualified advice.
:::

## 2.5 Subscriptions

If the software is free, how does Proxmox Server Solutions fund development? Through **subscriptions**. A subscription is an annual agreement, priced **per physical CPU socket** in each host, that provides:

- Access to the **enterprise repository**, which receives updates only after additional testing (Section 2.6).
- For the higher levels, **technical support** from Proxmox staff through a ticket system.
- A way to support the project financially.

At the time of writing, Proxmox offers four subscription levels for Proxmox VE: **Community**, **Basic**, **Standard** and **Premium**. All levels include enterprise repository access. Community provides repository access without ticket support and is aimed at home labs, training and non-critical use; Basic, Standard and Premium add an increasing number of support tickets and shorter target response times, with the higher levels adding remote assistance. In a cluster, every node must have the same subscription level.

Prices and support terms change from time to time, and they differ by currency and reseller. This book therefore does not quote prices. Check the current details on the Proxmox website before you buy.

::: tip
**Do you need a subscription for HT Lab?** No. Everything in this book works on the free no-subscription repository. If you later run Proxmox VE for a business, a subscription provides the more conservatively tested repository and access to vendor support, which many organisations require. Chapter 44 revisits this decision.
:::

When no subscription key is installed, the web interface displays a notice at login saying that you do not have a valid subscription. This is expected and harmless. This book does not show you how to suppress it: doing so involves editing files that are replaced by updates, and it removes a reminder that is useful to many administrators.

::: {.screenshot id="fig-02-03"}
**Figure 2.3 —** The node's Subscription panel showing no subscription key installed.
*Capture:* Datacenter > pve01 > Subscription on a fresh install. Status shows no active subscription. Do not show any real subscription key.
:::

## 2.6 Package repositories

Proxmox VE receives its software updates through **APT repositories**, the same mechanism Debian uses. Proxmox publishes several repositories for Proxmox VE, each carrying the same software at different stages of testing.

| Repository | Component name | Who it is for | Subscription |
|---|---|---|---|
| Enterprise | `pve-enterprise` | Production systems | Required |
| No-subscription | `pve-no-subscription` | Labs, testing, home use | Not required |
| Test | `pve-test` | Developers, early testers | Not required |

Table 2.1 — Proxmox VE package repositories

**Enterprise repository.** Packages arrive here after they have been through the no-subscription repository and further testing. It is the default after installation, but it requires a valid subscription key; without one, `apt` reports authentication errors when it tries to refresh this repository.

**No-subscription repository.** Freely available. Packages are well tested but arrive here first, so they have had less time in real-world use. Proxmox describes it as suitable for testing and non-production use. Very many home labs and small deployments use it successfully.

**Test repository.** Contains the newest packages, before they are released more widely. Use it only on test machines, and only if you want to help find bugs.

There are separate, equivalent repositories for the Ceph packages (for example, enterprise, no-subscription and test variants of the Ceph repository) that matter only if you use Ceph (Chapter 43).

### 2.6.1 The deb822 repository format

Proxmox VE 9, following Debian 13, uses the **deb822** format for repository definitions: structured files ending in `.sources` in `/etc/apt/sources.list.d/`, rather than the single-line entries in `.list` files used by older releases. For example, a definition of the no-subscription repository looks like this:

```ini
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: trixie
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
```

Each field is labelled: the package type, the server address, the Debian release (*suite*), the repository component and the key used to verify package signatures. You do not need to type this now. In Chapter 8 you will configure the repositories for `pve01` using the web interface (the node's **Repositories** panel under **Updates**), which writes these files for you, and you will see the command-line equivalent.

::: {.screenshot id="fig-02-04"}
**Figure 2.4 —** The node's Repositories panel listing the configured APT repositories and their status.
*Capture:* Datacenter > pve01 > Updates > Repositories on a fresh install, before Chapter 8 changes, showing the enterprise repositories and the warning about missing subscription. Capture again after Chapter 8 if needed.
:::

::: version
**Proxmox VE 8.x difference.** Proxmox VE 8 is based on Debian 12 "Bookworm" and conventionally uses one-line `.list` files, for example `/etc/apt/sources.list.d/pve-enterprise.list`, with the suite `bookworm`. Never mix `bookworm` and `trixie` entries on one host.
:::

**HT Lab decision:** `pve01` will use the **no-subscription** repository for Proxmox VE, with the enterprise repository disabled. This is recorded in the HT Lab design in Chapter 4 and implemented in Chapter 8.

## 2.7 The wider Proxmox family

Proxmox VE is one of several related products. Two matter for this book.

### 2.7.1 Proxmox Backup Server

**Proxmox Backup Server (PBS)** is a separate, dedicated backup product, also open source under the AGPLv3 and also based on Debian. While Proxmox VE can write backups to ordinary storage on its own (using its `vzdump` tool), PBS adds features that make backups far more efficient and robust:

- **Incremental backups** that send only changed data after the first full backup.
- **Deduplication**, which stores identical chunks of data only once, even across many guests.
- **Client-side encryption**, so backups can be stored somewhere you do not fully trust.
- **Verification jobs** that check stored backups are still readable.
- **Synchronisation** of backups to a second PBS for off-site copies.

PBS 4.x is the current major series, based on Debian 13. Ideally PBS runs on separate hardware from the Proxmox VE host it protects, so that losing the host does not also lose the backups. In HT Lab, PBS runs on `pbs01` (192.168.10.12) and provides the storage `pbs01-store1`. You will build it in Chapter 32.

### 2.7.2 Proxmox Datacenter Manager

**Proxmox Datacenter Manager (PDM)** provides a single management view across multiple, independent Proxmox VE nodes and clusters, and Proxmox Backup Server instances. It is aimed at organisations that run several separate environments and want central monitoring, update overviews and cross-cluster operations such as migrating a guest between clusters.

PDM reached its first stable release, version 1.0, in December 2025. It is also licensed under the AGPLv3 and based on Debian 13. A single-host lab such as HT Lab does not need it, but it is worth knowing it exists if your environment grows. Check the Proxmox website for the current version and supported Proxmox VE releases before deploying it.

## 2.8 Proxmox VE compared with other hypervisors

No single hypervisor is right for everyone. Table 2.2 compares Proxmox VE with three products beginners often consider. The comparison reflects the situation at the time of writing; licensing terms in particular change frequently.

| Aspect | Proxmox VE | VMware ESXi | Microsoft Hyper-V | Oracle VirtualBox |
|---|---|---|---|---|
| Type | Type 1 (KVM) | Type 1 | Type 1 | Type 2 |
| Licence | Open source (AGPLv3) | Proprietary | Proprietary | Base open source (GPLv3); extension pack separate |
| Cost to use | Free; optional subscription | Paid subscriptions; limited free edition | Included with Windows Server / Pro editions | Free for base package |
| Containers | LXC built in | Not in standalone ESXi | Windows containers | None |
| Clustering and HA | Built in, no extra cost | Requires vCenter (paid) | Windows Server Failover Clustering | No |

Table 2.2 — Proxmox VE compared with other common hypervisors (at time of writing)

A few notes to make the comparison fair:

- **VMware ESXi and vSphere** are mature, widely used in large organisations and well supported by commercial backup and monitoring tools. After the acquisition of VMware by Broadcom, the free ESXi edition was withdrawn in 2024 and an entry-level free edition was later made available again from version 8.0 Update 3e, without vendor support. Its availability and terms may change; check Broadcom's current position. Many organisations have reviewed their VMware licensing since the acquisition, which is one reason interest in Proxmox VE has grown. Chapter 35 covers migrating from VMware.
- **Microsoft Hyper-V** is a strong choice in Windows-centred organisations, especially those already licensed for Windows Server and using Microsoft management tools. The Hyper-V role is also available on Windows 11 Pro and Enterprise for desktop use. Microsoft no longer releases a new free standalone Hyper-V Server.
- **Oracle VirtualBox** is a desktop application and an excellent way to try operating systems on a laptop, including trying out Proxmox VE itself in a nested VM. It is not designed to be an always-on server platform. Note that the separately downloaded Extension Pack has its own licence terms, which can affect commercial use.
- **Proxmox VE** stands out for having VMs, containers, clustering, high availability, software-defined storage, a firewall and backups in one free, open-source package, with a web interface and API. Its trade-offs are a smaller commercial ecosystem than VMware's, support hours aligned to European business time for most subscription levels, and a need for some Linux knowledge when things go wrong. This book aims to give you that knowledge.

## 2.9 Who uses Proxmox VE?

### 2.9.1 Home-lab use cases

- Running household services such as a file server, media server, home automation and ad-blocking DNS on one quiet machine.
- Learning Linux, Windows Server, networking and security in safe, disposable VMs.
- Studying for IT certifications with a realistic practice environment.
- Hosting personal websites and projects, safely published through a reverse proxy.
- Keeping a long-term archive of family files with proper backups.

### 2.9.2 Business and education use cases

- Consolidating ageing office servers onto one or two modern hosts.
- Running Windows line-of-business applications alongside Linux services.
- Providing test and development environments for software teams.
- Building teaching labs in schools, colleges and universities, where each student gets an isolated VM.
- Running small clusters with high availability for services that must stay up.
- Replacing a proprietary hypervisor to reduce licensing costs.

Chapter 44 looks at small-business and school deployments in more depth.

## 2.10 Proxmox VE 8 and Proxmox VE 9

You will find many guides online written for Proxmox VE 8 or earlier. Most of the concepts remain the same, but some details differ. Table 2.3 summarises the differences that matter most to beginners.

| Area | Proxmox VE 8.x | Proxmox VE 9.x |
|---|---|---|
| Debian base | 12 "Bookworm" | 13 "Trixie" |
| Default kernel | 6.x series (6.8 for most of the 8.x life) | 6.14 at 9.0; newer series in later 9.x releases |
| APT repository files | One-line `.list` files | deb822 `.sources` files |
| Support status | End of life August 2026 | Current |

Table 2.3 — Key differences between Proxmox VE 8 and 9

Beyond these headline changes, the 9.x series brought newer versions of QEMU, LXC, ZFS and Ceph, along with new features such as improved software-defined networking options, high-availability affinity rules and a tool for pinning network interface names so that they do not change unexpectedly after hardware or kernel changes. You will meet the relevant features in later chapters, each marked with a `version` box where behaviour differs from 8.x.

::: warning
**Proxmox VE 8 is out of support.** Proxmox VE 8 reached end of life in August 2026, following the end of regular security support for its Debian 12 base. A host still running 8.x no longer receives security updates through the Proxmox repositories. If you have an existing 8.x host, plan an upgrade to 9.x. **Check first:** run the `pve8to9` checklist tool and read the official "Upgrade from 8 to 9" guide; make sure you have tested backups of every guest. **Recovery:** if an upgrade fails, the most reliable fallback is a fresh 9.x installation followed by restoring guests from backup. Chapter 39 covers upgrades, and Chapter 33 covers moving guests from an old host such as `pve-old`.
:::

::: version
**Kernel versions change within a major release.** Proxmox regularly moves the default kernel to a newer series during a major release and offers newer "opt-in" kernels for testing. Always check the release notes of your exact version rather than relying on the kernel number printed in a book or blog.
:::

## 2.11 Safety and security considerations

- **Use only official sources.** Download the installer image from the Proxmox website and verify its checksum (Chapter 5). Use only Proxmox and Debian repositories on the host.
- **Do not mix releases.** Repositories for different Debian releases (for example `bookworm` and `trixie`) must never be enabled together.
- **Keep the host lean.** Install services in guests, not on the host.
- **Protect port 8006.** Keep the management interface on a trusted network and reach it remotely only through a VPN.
- **Stay in support.** Run a supported major release and apply updates regularly (Chapter 39).

## 2.12 Common mistakes

- **Assuming the free version is limited.** It is not; subscriptions add a repository and support, not features.
- **Leaving the enterprise repository enabled without a subscription.** `apt update` then reports errors, and updates appear to fail. Chapter 8 shows how to switch repositories correctly.
- **Following an old Proxmox VE 7 or 8 guide on a 9.x host** and adding `.list` files with the wrong suite name.
- **Running PBS on the same disk as the guests it protects** and treating that as a complete backup strategy.
- **Hiding the subscription notice by editing system files**, which breaks with updates and is not recommended.

## 2.13 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `apt update` shows 401 Unauthorized for enterprise.proxmox.com | Enterprise repository enabled without a subscription | Disable it and enable no-subscription (Chapter 8) |
| Online guide's file paths do not exist | Guide written for an older release | Check the guide's version; use 9.x documentation |
| Web interface unreachable from another PC | Wrong address or port, or HTTP instead of HTTPS | Use `https://<host-IP>:8006` (Chapter 7) |

Table 2.4 — Early troubleshooting

## 2.14 Try it: make the HT Lab platform decisions

There is nothing to install yet, but you can make and record three decisions that shape the rest of the book. Write them in your lab notebook or in the companion planning spreadsheet `server_planning.xlsx` (see Chapter 4).

1. **Platform version.** Record "Proxmox VE 9.3 (Debian 13 Trixie)". If you are reusing an existing host on 8.x, note that it must be upgraded or replaced.
2. **Repository.** Decide between no-subscription and enterprise. For HT Lab, record "pve-no-subscription; enterprise disabled; no Ceph repository needed yet".
3. **Backup product.** Record whether you will run Proxmox Backup Server on separate hardware (`pbs01`), as a temporary VM, or postpone it. HT Lab plans a separate machine where practical; Chapter 32 discusses alternatives.

Then visit the Proxmox website and note the current Proxmox VE and PBS versions and the current subscription levels, with today's date. Comparing these with what this book says is a good habit: software moves faster than print.

## 2.15 Verification checklist

- [ ] I can name the main components of a Proxmox VE node and the role of port 8006.
- [ ] I can explain what AGPLv3 allows me to do.
- [ ] I know what a subscription provides and that it does not unlock extra features.
- [ ] I can describe the enterprise, no-subscription and test repositories.
- [ ] I can recognise a deb822 `.sources` file.
- [ ] I know the roles of Proxmox Backup Server and Proxmox Datacenter Manager.
- [ ] I have recorded HT Lab's platform, repository and backup decisions.

## 2.16 Chapter summary

Proxmox VE is an open-source, Debian-based Type 1 virtualisation platform that combines KVM/QEMU virtual machines and LXC containers with storage, networking, firewalling, backups, clustering and high availability, all managed through a web interface and REST API on port 8006. Its configuration lives in the pmxcfs file system at `/etc/pve`.

The software is licensed under the AGPLv3 and is free to use with all features. Optional per-socket subscriptions provide access to the enterprise repository and, at higher levels, technical support. Without a subscription, the no-subscription repository provides updates, and that is what HT Lab uses. Proxmox VE 9 uses Debian 13 and deb822 repository files; Proxmox VE 8 reached end of life in August 2026.

Proxmox Backup Server adds efficient, deduplicated and verifiable backups, and Proxmox Datacenter Manager adds a central view of multiple environments. Compared with ESXi, Hyper-V and VirtualBox, Proxmox VE offers a broad, free feature set in exchange for a smaller commercial ecosystem and the need for some Linux skills.

## 2.17 Review questions

1. Which Linux distribution is Proxmox VE 9 based on, and what is its code name?
2. What is pmxcfs, and where is it mounted?
3. On which TCP port does the Proxmox VE web interface listen, and why should it not be exposed to the internet?
4. Does using Proxmox VE without a subscription remove any features? Explain.
5. Name the three Proxmox VE package repositories and state who each is intended for.
6. What does `apt update` report if the enterprise repository is enabled without a subscription?
7. What is the deb822 format, and how does it differ from the format used by Proxmox VE 8?
8. List three features that Proxmox Backup Server adds compared with basic `vzdump` backups to a directory.
9. Give one strength and one limitation of Proxmox VE compared with VMware ESXi.
10. When did Proxmox VE 8 reach end of life, and what should the owner of an 8.x host do?
