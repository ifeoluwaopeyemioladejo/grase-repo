# Chapter 1 — Introduction to Virtualisation {#ch1}

Somewhere near you there is probably a computer that spends most of its life doing very little. It might be an old desktop under a desk, a laptop with a cracked screen, or a small office server that runs one application and idles at a few per cent of its capacity. Virtualisation is the technology that lets one physical computer do the work of many, safely and in a controlled way.

This book is built around a single practical project called **HT Lab**. Over the coming chapters you will turn an unused computer into a documented, secured and backed-up virtualisation server running real services: a file server, a website, a reverse proxy, a database, a VPN and monitoring. Before you can design that server sensibly you need a clear picture of the ideas underneath it. This chapter provides that picture. There are no commands to type yet; instead, you will finish the chapter by auditing the computers you already own and deciding which of them could be consolidated onto HT Lab.

## 1.1 Learning objectives

By the end of this chapter you will be able to:

- Explain the difference between a physical server and a virtual server.
- Describe what a hypervisor does and distinguish Type 1 from Type 2 hypervisors.
- Explain what a virtual machine (VM) is and what a container is.
- Describe the roles of KVM, QEMU and LXC in a Proxmox VE server.
- Compare virtual machines, LXC containers and Docker containers, and choose between them for a given workload.
- List the main benefits and limitations of virtualisation.
- Explain server consolidation and identify realistic business uses of virtualisation.

**Prerequisites**

- None. This chapter assumes no previous knowledge of servers or virtualisation.
- Basic familiarity with using a computer (installing software, knowing what an operating system is) is helpful.

## 1.2 Physical servers and virtual servers

A **server** is simply a computer whose job is to provide a service to other computers: storing files, serving web pages, answering database queries, handing out network addresses and so on. Any computer can be a server; the word describes the role, not the box.

### 1.2.1 The traditional model: one service, one machine

For many years the normal way to run services was to buy a separate physical machine for each one. A small business might have one server for files, one for email and one for an accounting database. Each machine had its own operating system (OS), its own disks, its own power supply and its own place in the rack or cupboard.

This approach was simple to understand, but it had real costs:

- **Low utilisation.** Most single-purpose servers are idle most of the time. A file server might be busy for a few minutes each morning and almost silent overnight.
- **Hardware sprawl.** Every new service meant buying, powering, cooling and eventually replacing another machine.
- **Slow provisioning.** Adding a new service meant ordering hardware and waiting for delivery.
- **Tight coupling to hardware.** If the motherboard failed, the service failed with it, and moving the service to different hardware often meant reinstalling from scratch.

### 1.2.2 The virtual model: many servers on one machine

A **virtual server** behaves like a complete computer from the point of view of the software inside it, but it does not own any physical hardware. Instead, a layer of software shares one physical computer's processor, memory, storage and network between several virtual servers. Each one has its own operating system, its own configuration and its own users, and each believes it has a machine to itself.

Figure 1.1 shows the idea: three lightly used physical servers are replaced by one virtualisation host running three virtual machines.

![Figure 1.1 — Three underused physical servers consolidated onto one virtualisation host](../../05_Diagrams/svg/d02-physical-vs-virtual.svg){#fig-01-01}

The physical computer that runs the virtualisation software is called the **host**. The virtual servers running on it are called **guests**. In HT Lab, the host is called `pve01`, and its guests have names such as `vm-debian01` and `ct-files01`.

## 1.3 Hypervisors

The software layer that creates and runs virtual machines is called a **hypervisor** (sometimes a *virtual machine monitor*). A hypervisor has three core jobs:

1. **Divide** the physical resources (processor time, memory, disk space, network bandwidth) between guests.
2. **Isolate** guests from each other, so that a crash or compromise in one does not directly affect the others.
3. **Present virtual hardware** to each guest: a virtual processor, virtual disks, virtual network cards and so on.

Hypervisors are traditionally grouped into two types, shown side by side in Figure 1.2.

![Figure 1.2 — Type 1 versus Type 2 hypervisors](../../05_Diagrams/svg/d01-hypervisor-types.svg){#fig-01-02}

### 1.3.1 Type 1 (bare-metal) hypervisors

A **Type 1** hypervisor runs directly on the hardware. There is no general-purpose desktop operating system underneath it; the hypervisor *is* the operating system of the host, or is built into it. Because there are fewer layers between the guests and the hardware, Type 1 hypervisors are designed for continuous server use, efficiency and remote management.

Examples include VMware ESXi, Microsoft Hyper-V (when installed as a Windows Server role) and the Kernel-based Virtual Machine (KVM) built into Linux. Proxmox VE uses KVM, so it belongs in this group.

### 1.3.2 Type 2 (hosted) hypervisors

A **Type 2** hypervisor is an application that runs on top of an ordinary desktop operating system such as Windows, macOS or a desktop Linux distribution. You install it like any other program, and its virtual machines run in windows on your desktop.

Examples include Oracle VirtualBox, VMware Workstation and VMware Fusion. Type 2 hypervisors are excellent for trying out an operating system on your laptop, but they depend on the host desktop OS: if Windows restarts for updates, every virtual machine stops with it.

::: note
**The line is blurrier than it looks.** KVM is a module inside the Linux kernel, so a Linux system running KVM is both a full operating system and a hypervisor. Hyper-V similarly sits underneath Windows once the role is enabled. Do not worry about the exact boundaries; the useful distinction is between hypervisors designed to run servers continuously (Type 1) and those designed to run alongside your everyday desktop (Type 2).
:::

Table 1.1 summarises the practical differences.

| Aspect | Type 1 (bare-metal) | Type 2 (hosted) |
|---|---|---|
| Runs on | Directly on hardware | On a desktop OS |
| Typical use | Servers, labs, data centres | Desktop testing, training |
| Management | Usually remote (web UI, API) | Local application window |
| Availability | Designed to run 24/7 | Stops when the desktop stops |
| Examples | Proxmox VE (KVM), ESXi, Hyper-V | VirtualBox, VMware Workstation |

Table 1.1 — Type 1 and Type 2 hypervisors compared

### 1.3.3 Hardware-assisted virtualisation

Modern processors include special instructions that make virtualisation fast and secure. Intel calls its version **Intel Virtualization Technology (VT-x)** and AMD calls its version **AMD Virtualization (AMD-V)**. With these features, the processor itself helps keep guests separated and runs most guest instructions directly, at close to native speed.

Most current desktop and server processors include these features, but they are often switched off in the firmware settings by default. You will learn how to check for them and switch them on in Chapter 3 and Chapter 5.

## 1.4 Virtual machines

A **virtual machine (VM)** is a complete emulated computer. It has:

- One or more **virtual CPUs (vCPUs)**, which are time slices of the host's real processor cores.
- An amount of **virtual memory (RAM)** reserved from the host.
- One or more **virtual disks**, which are files or block devices on the host's storage.
- One or more **virtual network interface cards (NICs)**, connected to virtual switches on the host.
- Virtual firmware (a traditional BIOS or the modern Unified Extensible Firmware Interface, UEFI).

Because a VM emulates a whole computer, you can install almost any operating system in it: Linux, Windows, FreeBSD and others. Each VM runs **its own kernel** (the core of the operating system), which gives strong isolation. A Windows VM and a Linux VM can sit side by side on the same host without knowing anything about each other.

The cost of this independence is overhead. Every VM needs memory for its own kernel and operating system, and it needs to boot like a real computer. A minimal Linux VM is comfortable in 1–2 gigabytes (GB) of RAM; a Windows 11 VM needs considerably more.

In HT Lab you will create VMs for workloads that need a full, independent operating system: `vm-debian01` (your first Debian 13 VM, Chapter 13), `vm-win11` (Windows 11, Chapter 14) and `vm-docker01` (the Docker host, Chapter 25).

## 1.5 KVM and QEMU: how Proxmox VE runs virtual machines

Two pieces of open-source software work together to run VMs on Proxmox VE.

**KVM (Kernel-based Virtual Machine)** is part of the Linux kernel. It turns Linux into a hypervisor by using the processor's VT-x or AMD-V features to run guest code safely and quickly. KVM handles the parts that need direct hardware support: CPU and memory virtualisation.

**QEMU (Quick Emulator)** is a user-space program that provides everything else a VM needs: virtual disks, network cards, USB controllers, display adapters, firmware and so on. Each running VM on a Proxmox VE host is, underneath, a QEMU process that uses KVM for acceleration.

You will rarely interact with QEMU or KVM directly. Proxmox VE configures them for you through its web interface and its `qm` command-line tool. It is still useful to know the names, because you will see them in log messages, process lists and documentation. For example, a VM's configuration options are often described in terms of QEMU devices such as *VirtIO* disks and network cards, which are paravirtualised devices designed to be fast inside a VM.

## 1.6 Containers

A **container** takes a different approach. Instead of emulating an entire computer, a container shares the host's kernel and isolates only the user-space part: the files, processes, users and network configuration. The Linux kernel provides the building blocks for this isolation (*namespaces*, which give each container its own view of processes, network and file systems, and *control groups* or *cgroups*, which limit how much CPU and memory each container may use).

Because there is no second kernel and no boot of emulated hardware, containers:

- Start in seconds.
- Use far less memory than an equivalent VM.
- Can be packed more densely onto a host.

The trade-offs are just as important:

- A container can run **only Linux**, because it shares the Linux host's kernel. You cannot run Windows in a Linux container.
- Isolation is weaker than a VM's, because all containers share one kernel. A serious kernel vulnerability could, in principle, affect every container on the host.
- Some workloads that need kernel modules or low-level hardware access are awkward or impossible inside a container.

Figure 1.3 compares the two stacks.

![Figure 1.3 — Virtual machine stack versus LXC container stack](../../05_Diagrams/svg/d03-vm-vs-lxc.svg){#fig-01-03}

### 1.6.1 LXC: system containers

**LXC (Linux Containers)** is the container technology built into Proxmox VE. An LXC container is a **system container**: it looks and behaves like a lightweight Linux server. It has an init system, a package manager, users, cron jobs and multiple services, just as a VM would. You can log in to it, run `apt update`, install Samba and treat it as a small server.

Proxmox VE manages LXC containers alongside VMs, with the same web interface, the same backup system and the same storage. It calls them simply *containers* or *CTs*, and manages them from the command line with the `pct` tool.

HT Lab uses LXC containers for lightweight Linux services: `ct-debian01` (Chapter 17), the Samba file server `ct-files01` (Chapter 24), the PostgreSQL database `ct-db01` (Chapter 28) and the WireGuard VPN gateway `ct-wg01` (Chapter 23). All of them are *unprivileged* containers, a safer mode you will meet in Chapter 16.

### 1.6.2 Docker: application containers

**Docker** also uses Linux namespaces and cgroups, but with a different philosophy. A Docker container is an **application container**: it is designed to run one application (often a single process) built from a layered, read-only **image**. You do not log in to a Docker container and install packages; instead you build or download a new image and replace the container.

Docker's strengths are its huge library of ready-made images, its repeatable `docker-compose.yml` files and its convenience for deploying web applications. Its model is very different from LXC's "small server" approach. Figure 1.4 shows the contrast.

![Figure 1.4 — LXC system container versus Docker application container](../../05_Diagrams/svg/d04-lxc-vs-docker.svg){#fig-01-04}

Proxmox VE does not manage Docker containers itself. The usual and recommended pattern is to run Docker **inside a VM**, which keeps Docker's networking and storage changes away from the Proxmox VE host. Running Docker inside an LXC container is possible but brings extra complications; Chapter 25 explains why HT Lab uses a dedicated VM, `vm-docker01`, instead.

::: tip
**Do not install Docker directly on the Proxmox VE host.** The host should stay a clean hypervisor. Installing extra software on it complicates upgrades, can interfere with its networking and firewall, and makes recovery harder. Put Docker in a VM.
:::

## 1.7 Choosing between a VM, an LXC container and Docker

Each technology fits different jobs. Table 1.2 sets out the main differences.

| Question | Virtual machine | LXC container | Docker container |
|---|---|---|---|
| Own kernel? | Yes | No (shares host) | No (shares its host) |
| Guest OS | Any (Linux, Windows, BSD) | Linux only | Linux app images |
| Start time | Tens of seconds | Seconds | Seconds |
| Memory overhead | Highest | Low | Lowest |
| Isolation | Strongest | Good | Good, depends on host |

Table 1.2 — Virtual machines, LXC containers and Docker containers compared

Some practical examples make the choice clearer:

- **You need Windows 11 to run an accounting package.** Use a **VM**. Containers cannot run Windows. (HT Lab: `vm-win11`.)
- **You want a Samba file share for the household or office.** An **LXC container** is ideal: Samba is a traditional Linux service, it needs little memory, and you can manage it like a small server. (HT Lab: `ct-files01`.)
- **You want to run a website, a reverse proxy and a status page from published images.** Use **Docker**, running inside a **VM**. The images exist already, and Docker Compose lets you describe the whole stack in one file. (HT Lab: `vm-docker01`.)
- **You want to test a new Linux kernel or a different operating system.** Use a **VM**, because a container always uses the host's kernel.
- **You want a small, always-on database server.** Either a VM or an LXC container works; HT Lab uses an LXC container (`ct-db01`) to save memory.
- **You need to run software from an untrusted source.** Prefer a **VM**, on an isolated network, because a VM's separate kernel provides a stronger boundary.

A useful rule of thumb for beginners: **start with an LXC container for simple Linux services, use a VM for anything else, and run Docker inside a VM.**

## 1.8 Benefits of virtualisation

Virtualisation is popular because it solves real problems.

- **Better use of hardware.** One reasonably powerful host can replace several idle machines.
- **Lower running costs.** Fewer machines mean less electricity, less heat and less noise. You will calculate electricity costs for your own hardware in Chapter 3.
- **Fast provisioning.** A new VM or container can be created in minutes, especially from a template (Chapter 15).
- **Snapshots.** You can capture the state of a guest before a risky change and roll back if it goes wrong (Chapter 15).
- **Simpler backups and restores.** Whole guests can be backed up as single units and restored onto the same or different hardware (Chapters 30–32).
- **Hardware independence.** Because guests see standard virtual hardware, they can move between hosts with different physical components (Chapter 33).
- **Isolation.** Each service lives in its own guest, so a problem in one does not usually spread to the others.
- **Safe experimentation.** You can build test networks, break things and start again without touching production systems.

## 1.9 Limitations of virtualisation

Virtualisation is not magic, and an honest plan accounts for its limits.

- **A single point of failure.** If you consolidate five services onto one host and that host fails, all five services stop. Backups (Part Seven) and, for larger deployments, clustering (Part Nine) address this, but they add cost and complexity.
- **Shared resources.** Guests compete for the same CPU, memory, disk and network. One busy guest can slow the others if the host is under-sized. Chapter 36 covers resource planning in depth.
- **Overhead.** VMs consume some memory and CPU for their own operating systems. The overhead is small with modern hardware, but not zero.
- **Hardware passthrough is complicated.** Giving a guest direct access to a graphics card, USB device or disk controller is possible but requires compatible hardware and careful configuration.
- **Licensing.** Some commercial software is licensed per physical core or per host. Virtualising it does not remove those licence obligations; check the vendor's terms.
- **Skills.** A virtualisation host adds a layer you must understand, patch and secure. This book exists to give you those skills.

::: production
**Lab versus production.** In a home lab, an outage on `pve01` is an inconvenience. In a business, it may stop people working. The same technology serves both, but production deployments need tested backups, monitoring, documented recovery procedures and often redundant hardware. Chapters 44 and 45 discuss the extra steps.
:::

## 1.10 Server consolidation

**Consolidation** means moving several workloads from separate physical machines onto fewer, shared hosts. It is the most common reason organisations adopt virtualisation, and it is also the reason many home-lab builders start: they want one quiet, efficient machine instead of three noisy ones.

Good consolidation candidates share some characteristics:

- **Low average utilisation.** The service is idle most of the time.
- **Modest resource needs.** It fits comfortably within a few cores and a few gigabytes of RAM.
- **No special hardware.** It does not depend on a particular expansion card, dongle or attached device (or, if it does, the device can be passed through).
- **Tolerates short planned downtime.** You can take it offline briefly to migrate it.

Poor candidates include workloads that already saturate a machine (heavy video rendering, large databases under constant load), workloads that need specialised hardware you cannot pass through, and systems whose licence forbids virtualisation.

When you consolidate, the host must be sized for the **sum of the guests' requirements**, plus headroom for the host itself and for growth. A frequent beginner mistake is to add up average usage and forget peaks. If three guests each occasionally need four cores at the same moment, a four-core host will feel slow when they coincide. Chapter 3 walks through sizing in detail.

## 1.11 Business uses of virtualisation

Virtualisation is used in organisations of every size. Typical small and medium business uses include:

- **File and print services** for an office, running in a lightweight Linux container.
- **Line-of-business applications** such as accounting or stock control that need a Windows VM.
- **Development and testing environments** that can be created, cloned and discarded on demand.
- **Websites and internal web applications**, often deployed with Docker behind a reverse proxy.
- **Remote access gateways**, such as a WireGuard VPN that lets staff reach internal systems securely.
- **Training labs** in schools and colleges, where students each get an isolated VM that can be reset after the lesson (Chapter 44).
- **Legacy systems** that run on an old operating system and can be preserved in a VM long after the original hardware has failed.
- **Disaster recovery**, where backups of whole guests can be restored onto replacement hardware.

HT Lab includes small-scale versions of most of these: a file server, a Windows desktop VM, a Docker web stack, a database, a VPN and a backup server. The skills transfer directly to business environments.

## 1.12 Safety and security considerations

Even at this early, conceptual stage, keep the following principles in mind; later chapters turn each into concrete steps.

- **Consolidation concentrates risk.** Protect the host accordingly: strong passwords, limited network exposure, regular updates (Chapters 8, 38 and 39).
- **Isolation is strong but not absolute.** Keep the host and its guests patched. Use VMs rather than containers for untrusted workloads.
- **The management interface is sensitive.** Whoever controls the Proxmox VE web interface controls every guest. It must never be exposed directly to the internet; HT Lab reaches it remotely only through the WireGuard VPN (Chapter 23).
- **Snapshots are not backups.** A snapshot lives on the same storage as the guest. If the disk fails, the snapshot goes with it. Chapter 30 explains the difference.

## 1.13 Common mistakes and misconceptions

- **"Containers are just small VMs."** They are not. Containers share the host kernel, cannot run Windows and offer a different isolation model.
- **"Virtualisation makes my hardware faster."** It makes better use of hardware; it does not add capacity. Overloading a host slows every guest.
- **"I'll install Docker on the Proxmox host to save memory."** This complicates the host and is discouraged. Use a VM for Docker.
- **"One host means I don't need backups any more."** The opposite is true: one host means one point of failure.
- **"Type 2 hypervisors are fine for a home server."** They are fine for experiments, but a desktop OS restarting for updates will stop your services. A server role suits a Type 1 hypervisor.
- **"My processor is too old to virtualise."** Most 64-bit processors from the last decade or more support VT-x or AMD-V, though it may be disabled in firmware. Check before you buy anything new.

## 1.14 Try it: audit your own computers for consolidation

This chapter is conceptual, so instead of a command-line walkthrough you will complete a thought exercise. It produces information you will use in Chapters 3 and 4.

**Step 1 — List every computer that provides a service.** Walk around your home or office. Include anything that is left on to do a job: an old PC sharing files, a Raspberry Pi running a home automation tool, a laptop that hosts a game server, a small office server, a network-attached storage (NAS) box. Write each down.

**Step 2 — For each machine, record what it does and how hard it works.** Use a simple table like Table 1.3. On Windows, Task Manager's *Performance* tab shows CPU and memory use; on Linux, the `top` or `htop` programs do the same; on macOS, use Activity Monitor. Observe each machine at a busy time and a quiet time. Estimates are fine.

| Machine | Service(s) | Typical CPU use | RAM used | Always on? |
|---|---|---|---|---|
| Old desktop | Shared family photos | Under 5% | 3 GB | Yes |
| Laptop | Minecraft server at weekends | 30% when used | 4 GB | No |
| Office PC | Accounting software (Windows) | 10% | 6 GB | Office hours |

Table 1.3 — Example consolidation audit (illustrative values)

Figure 1.5 shows where to find the figures on a Windows machine.

::: {.screenshot id="fig-01-05"}
**Figure 1.5 —** Windows Task Manager, Performance tab, showing CPU utilisation, memory in use and the virtualisation status of the processor.
*Capture:* Windows 11 Task Manager > Performance > CPU selected, lower panel visible including the "Virtualization" line. Crop out the machine name and any user names.
:::

**Step 3 — Classify each service.** For each row, decide whether it would best become a VM, an LXC container or a Docker container, using Section 1.7. For example, the photo share could become an LXC container running Samba, the accounting software a Windows VM, and the game server a Docker container inside a VM.

**Step 4 — Spot the poor candidates.** Mark any service that needs special hardware, runs at high load all the time, or has licence restrictions. These may need to stay on their own hardware.

**Step 5 — Add up the requirements.** Total the RAM of the services you plan to consolidate, then add room for the Proxmox VE host itself and for growth. Keep this number; you will compare it with the hardware configurations in Chapter 3.

**Step 6 — Count the machines you could switch off.** Note them. In Chapter 3 you will estimate how much electricity they use today.

::: note
**Privacy.** Your audit may include device names and the services your household or business runs. Keep it with your other lab documentation, not in a public place.
:::

## 1.15 Verification checklist

- [ ] I can explain the difference between a physical and a virtual server.
- [ ] I can describe what a hypervisor does and give an example of each type.
- [ ] I know which parts KVM, QEMU and LXC play in Proxmox VE.
- [ ] I can explain why containers cannot run Windows.
- [ ] I can choose between a VM, an LXC container and Docker for a given service.
- [ ] I understand why Docker belongs in a VM rather than on the Proxmox VE host.
- [ ] I have completed my consolidation audit table and totalled the RAM required.

## 1.16 Chapter summary

Virtualisation lets one physical computer run many independent virtual servers. A hypervisor divides the hardware, isolates guests and presents virtual devices to them. Type 1 hypervisors such as Proxmox VE run directly on the hardware and suit always-on servers; Type 2 hypervisors run as desktop applications and suit experiments.

Proxmox VE runs virtual machines using KVM (in the Linux kernel) and QEMU (which supplies virtual hardware), and runs system containers using LXC. Virtual machines provide the strongest isolation and can run any operating system; LXC containers are lightweight Linux servers sharing the host kernel; Docker containers package single applications and, in HT Lab, run inside a dedicated VM.

Virtualisation brings better hardware use, lower running costs, snapshots, easier backups and flexibility, but it concentrates risk on one host and requires proper sizing, security and backups. Your consolidation audit gives you the starting point for the hardware planning in Chapter 3.

## 1.17 Review questions

1. What is the difference between a host and a guest?
2. Name the three core jobs of a hypervisor.
3. Explain the difference between a Type 1 and a Type 2 hypervisor, and give one example of each.
4. What do VT-x and AMD-V provide, and why do they matter for virtualisation?
5. Describe the separate roles of KVM and QEMU in running a virtual machine on Proxmox VE.
6. Why can an LXC container not run Windows?
7. How does an LXC system container differ from a Docker application container?
8. Why does HT Lab run Docker inside a VM rather than on the Proxmox VE host?
9. Give two characteristics of a good consolidation candidate and one characteristic of a poor one.
10. Explain why consolidating several services onto one host increases the importance of backups.
