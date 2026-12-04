# Chapter 48 — Frequently Asked Questions {#ch48}

Every Proxmox VE community, from the official forum to the homelab corners of Reddit, sees the same questions arrive week after week. Someone has just installed Proxmox VE on a spare computer, a banner has appeared that they did not expect, a container refuses to mount a network share, or they are wondering whether their consumer solid-state drive will survive ZFS. None of these are silly questions. They are the natural result of learning a platform that combines a hypervisor, a storage stack, a network stack and a backup system in one product.

This chapter collects more than a hundred of those recurring questions and answers them in plain language, always pointing you back to the chapter of this book where the topic is covered in depth and where HT Lab puts it into practice. The questions were chosen by reviewing the themes that recur on the official Proxmox Support Forum (forum.proxmox.com) and in the r/Proxmox and r/homelab communities during 2025 and 2026. The answers are original and are written for Proxmox VE 9.3 on Debian 13 "Trixie". Where a fact is version-sensitive, the answer says so and tells you where to check the current documentation.

## 48.1 How to use this chapter

You can read this chapter from start to finish as a revision exercise, but most readers will dip into it when a specific question arises. The questions are grouped into twelve themes:

| Section | Theme | Main chapters |
|---|---|---|
| 48.2 | Installation | 5, 6, 7, 8 |
| 48.3 | Hardware | 3, 5, 36 |
| 48.4 | Networking | 19–23 |
| 48.5 | Storage and ZFS | 9–12 |
| 48.6 | Virtual machines | 13–15, 35 |
| 48.7 | Containers | 16–18 |
| 48.8 | Docker and services | 24–29 |
| 48.9 | Backups and recovery | 30–34 |
| 48.10 | Security | 22, 23, 38 |
| 48.11 | Clustering | 41–45 |
| 48.12 | Licensing and subscriptions | 2, 8, 39 |
| 48.13 | Troubleshooting | 37, 39, 40 |

Table 48.1 — FAQ themes and where each is covered in the book

A few conventions apply throughout. HT Lab values come from the lab specification used across the book: the main host is `pve01` at 192.168.10.10, the management network is 192.168.10.0/24, and guests use the IDs listed in Chapter 4. Commands are shown for the Proxmox VE host shell (as `root`, or via `sudo` where noted) unless the answer says otherwise. When an answer involves something destructive, it tells you to read the warning boxes in the referenced chapter before acting; this chapter is a signpost, not a substitute for those procedures.

::: tip
If your question is not here, try the search box of the official documentation at pve.proxmox.com/pve-docs and the Proxmox Support Forum first. When you post, include the output of `pveversion -v`, what you expected, what happened and the exact error text. Section 48.14 explains how to ask a question that gets a useful answer.
:::

## 48.2 Installation

### 48.2.1 Can I install Proxmox VE on top of an existing Debian system instead of using the ISO?

Yes. Proxmox publishes an official procedure for installing Proxmox VE on top of a minimal Debian 13 "Trixie" installation. It involves setting a static IP address, making the hostname resolve to that address in `/etc/hosts`, adding the Proxmox repository, installing the Proxmox kernel and then the `proxmox-ve` package. It is useful when the ISO installer does not support your disk layout, for example custom partitioning or full-disk encryption. For a beginner, however, the ISO installer (Chapter 6) is the recommended route because it configures storage, networking and the boot loader consistently. HT Lab uses the ISO for exactly that reason. If you do try the Debian route, follow the official wiki page "Install Proxmox VE on Debian 13 Trixie" step by step.

### 48.2.2 Should I choose ext4, XFS, ZFS or Btrfs for the boot disk?

For a single boot disk, ext4 is the simplest choice: the installer creates the `local` directory storage and the `local-lvm` thin pool, it uses little memory and it is easy to recover. That is what HT Lab does on its 500 GB NVMe drive (Chapter 6). ZFS becomes attractive when you have two disks for the operating system, because a ZFS mirror protects you from a single disk failure and gives you checksums and snapshots, at the cost of more RAM and more write activity. XFS behaves much like ext4 for this purpose. Btrfs is offered by the installer but is still a technology preview, so avoid it on anything you depend on. Chapter 9 compares the storage types and Chapter 11 introduces ZFS properly.

### 48.2.3 Why does the installer insist on a fully qualified domain name (FQDN)?

Proxmox VE uses the hostname in several places: certificate generation, cluster communication, and the mapping between node name and IP address in `/etc/hosts`. The installer therefore asks for a name such as `pve01.htlab.internal` rather than just `pve01`. The first part becomes the node name you see in the web interface, and the rest is the DNS domain. You do not need a public domain; HT Lab uses `htlab.internal`, because the `.internal` top-level domain is reserved for private networks. Avoid `.local`, which is used by multicast DNS and can confuse name resolution. Choose the name carefully, because renaming a node later is awkward (see Question 48.2.8). Chapter 5 helps you plan names and addresses before you boot the installer.

### 48.2.4 The installer cannot find my disk or my network card. What now?

First check the firmware settings. Many machines ship with storage in "RAID" or "Intel RST" mode; switching the controller to AHCI usually makes the disks visible. Disable "fake RAID" if you plan to use ZFS. For network cards, very new chipsets sometimes need a newer kernel than the one on the ISO; downloading the latest 9.x ISO usually fixes this, because Proxmox regularly refreshes the installer. If the installer has a graphical problem, try the terminal user interface (TUI) installer option in the boot menu. Write down any error message and check the Proxmox Support Forum for the exact chipset. Chapter 5 covers firmware preparation and Chapter 40 lists further installation problems and fixes.

### 48.2.5 Do I need a monitor and keyboard attached after installation?

Only during installation and for emergencies. Once Proxmox VE is installed, you manage it from a browser on another computer at `https://192.168.10.10:8006` in HT Lab, or over Secure Shell (SSH). Many people run their host "headless" in a cupboard. It is still wise to know how you would reach the console if networking breaks: keep a spare monitor and keyboard to hand, or use the machine's out-of-band management (such as Intel AMT, iDRAC or iLO on business hardware) if it has it. Some consumer boards refuse to boot without a display attached; a cheap HDMI dummy plug solves that. Chapter 7 tours the web interface and Chapter 37 discusses console access for troubleshooting.

### 48.2.6 I see a security warning in my browser when I open the web interface. Is something wrong?

No. Proxmox VE generates a self-signed certificate during installation, so your browser cannot verify it against a public certificate authority and warns you. The connection is still encrypted. Check that the address is exactly your host's address and port 8006, then accept the warning for your lab. Later you can replace the certificate: Proxmox VE has a built-in ACME client that can obtain a certificate from Let's Encrypt (the DNS challenge suits a lab, because the HTTP challenge needs port 80 on the node reachable from the internet), or you can upload a certificate from an internal certificate authority. Never expose the host to the internet merely to make an HTTP challenge work. Chapter 7 explains the first login and Chapter 38 covers certificates.

### 48.2.7 What should I do first after installation?

Work through a short, deliberate list rather than installing extra tools straight away. In HT Lab (Chapter 8) the order is: configure the correct package repositories for your subscription status, run a full update with `apt update` and `apt full-upgrade`, reboot if a new kernel arrived, check the time zone and time synchronisation, confirm the network settings and `/etc/hosts`, create a named administrator account (`htadmin@pve`) with two-factor authentication, and set up notifications so that warnings reach `alerts@example.com`. Only then move on to storage (Part 3). Resist running random "post-install" scripts from the internet until you understand exactly what each line changes.

### 48.2.8 How do I change the hostname or IP address of a node after installation?

On a standalone node it is manageable but must be done carefully. To change the IP address, edit the bridge configuration (in the GUI under the node's System → Network, or in `/etc/network/interfaces`) and update the matching line in `/etc/hosts`, then apply the change and reconnect to the new address. Changing the hostname is more involved, because node-specific configuration lives under `/etc/pve/nodes/<name>`; do it only with no guests running, after a backup, following the official documentation. On a cluster member, both changes also affect Corosync, so the safest route is often to migrate guests away, remove the node, reinstall and rejoin. Chapter 20 covers network files and Chapter 41 covers clusters.

### 48.2.9 Can I install Proxmox VE on a USB stick or SD card?

It is technically possible but not recommended. Proxmox VE writes logs, graphs (via the round-robin database) and cluster configuration to the boot disk continually, which wears out USB sticks and SD cards quickly and can leave you with a host that will not boot. A small, inexpensive SATA or NVMe solid-state drive (SSD) is a far better boot device, even a modest 128–256 GB one. If your machine has no spare internal connector, a quality USB-to-SATA enclosure with an SSD is a compromise some homelab users accept, but treat it as fragile. Chapter 3 discusses disk planning and Chapter 5 recommends a dedicated boot device for HT Lab.

### 48.2.10 Should I install the latest 9.x ISO or an older one and upgrade?

Install the latest ISO for the major version you want. Each point release (9.1, 9.2, 9.3 and so on) refreshes the installer with a newer kernel and better hardware support. You will still need to apply updates immediately after installation, because packages move on between ISO builds. There is no benefit in installing an older 9.x ISO and upgrading, and you should not install Proxmox VE 8.x for a new server in late 2026, because version 8 reached end of life in August 2026 and no longer receives security updates. Always download from the official site and verify the published SHA-256 checksum before writing the image, as shown in Chapter 5.

### 48.2.11 Can I dual-boot Proxmox VE with Windows?

You can, but it defeats the purpose of a virtualisation host. Proxmox VE is designed to run continuously so that its guests are always available; rebooting into Windows stops every virtual machine and container. The installer also expects to take over whole disks and will erase the target disk. If you need Windows, run it as a virtual machine on Proxmox VE instead (Chapter 14 builds `vm-win11`). If you need Windows on the bare metal for gaming or specialist hardware, a separate computer is a cleaner solution, or you can explore graphics passthrough to a Windows VM once you are comfortable (see Question 48.6.7).

## 48.3 Hardware

### 48.3.1 What is the minimum hardware for a useful Proxmox VE lab?

You need a 64-bit x86 processor with hardware virtualisation (Intel VT-x or AMD-V) enabled in the firmware, at least 8 GB of RAM, one SSD for the operating system and a wired network connection. That is enough for a few small Linux containers. A comfortable beginner lab, like the HT Lab reference machine in Chapter 3, has a 6–8 core processor, 32 GB of RAM, an NVMe SSD for the system and guest disks, and two larger hard disks for bulk storage. Memory is usually the first limit you hit, because every running virtual machine reserves RAM. A used business desktop or mini PC is a popular and economical starting point.

### 48.3.2 Can I run Proxmox VE on a laptop?

Yes, and many people learn on an old laptop. It has advantages: low power use, a built-in screen and keyboard for emergencies, and a battery that acts like a tiny uninterruptible power supply. The limitations are memory (often capped at 16 or 32 GB), a single internal disk, thermal throttling under sustained load and, above all, networking: many laptops only have Wi-Fi, which cannot be bridged to guests in the normal way (see Question 48.4.3). Use a wired Ethernet port or a supported USB-to-Ethernet adapter. Configure the lid-close behaviour so the laptop does not suspend when you close it. Chapter 3 discusses laptops among other hardware choices.

### 48.3.3 Do I need server-grade hardware or ECC memory?

Not for learning. Proxmox VE runs perfectly well on desktop and mini-PC hardware, and HT Lab is built around a used business workstation. Error-correcting code (ECC) memory detects and corrects single-bit memory errors, which matters more as data becomes valuable and uptime expectations rise. ZFS works without ECC; the old claim that ZFS without ECC is dangerous is overstated, because any file system is exposed to bad RAM. For a production server holding business data, ECC memory, redundant power supplies, enterprise SSDs and out-of-band management are worth paying for. Chapter 3 explains these trade-offs and Chapter 45 lists production hardware expectations.

### 48.3.4 Will my consumer SSD wear out quickly?

It depends on the drive and the workload. Proxmox VE itself writes steadily (logs, graphs, cluster database), and ZFS adds some extra writes because of copy-on-write and its intent log for synchronous writes. Cheap QLC drives and drives without power-loss protection (PLP) suffer most under many small synchronous writes, which is why forum threads about "Proxmox destroying my NVMe" appear regularly. For a lab, a decent TLC consumer SSD is usually fine. Monitor the wear indicator under the node's Disks view or with `smartctl -a`, and compare the written total with the drive's rated endurance. For production, buy enterprise SSDs with PLP. Chapter 10 shows SMART monitoring and Chapter 36 discusses storage performance.

### 48.3.5 Can I use a hardware RAID controller?

You can with ext4, XFS or LVM, where the RAID controller presents one logical disk and handles redundancy. You should not put ZFS on top of hardware RAID: ZFS needs direct access to each disk so that it can detect and repair errors. If you want ZFS, set the controller to "HBA" or "IT" mode or use the motherboard's SATA ports. Hardware RAID also hides SMART data from the operating system in many cases, so make sure you can monitor disks through the controller's own tools. HT Lab uses plain SATA ports and lets ZFS manage the mirror (Chapter 11). Chapter 9 compares hardware RAID, software RAID and ZFS.

### 48.3.6 How many virtual CPUs can I give my guests?

Virtual CPUs (vCPUs) are shared slices of the physical processor's threads, so the total assigned across all guests can exceed the physical count; this is called overcommitment. What you must not do is give a single guest more vCPUs than the host has threads. A modest overcommit ratio works well for lightly loaded guests, because most of them are idle most of the time. Giving a guest too many vCPUs can actually make it slower, as the scheduler must find free threads for all of them. Start small (HT Lab gives most Linux guests 1–2 vCPUs) and increase only when monitoring shows sustained CPU pressure. Chapter 36 explains CPU planning with diagram d08.

### 48.3.7 How much RAM does the host itself need?

Proxmox VE itself is light: allow roughly 1–2 GB for the operating system and its services. On top of that, reserve memory for storage: if you use ZFS, the Adaptive Replacement Cache (ARC) uses RAM for caching, and on a host with Ceph each storage daemon needs several gigabytes. Then add the memory you assign to guests, remembering that VMs normally hold on to what they have been given. A good habit is to keep 10–20% of RAM unallocated as headroom so that the host never has to swap or invoke the out-of-memory killer. Chapter 36 shows how HT Lab's 32 GB is budgeted, and Question 48.5.2 covers ZFS memory in detail.

### 48.3.8 Do I need a 10 Gigabit network?

Not to start. A single 1 Gigabit Ethernet (GbE) port is enough for a home or small-office lab; HT Lab's reference host has one onboard `eno1` port. Faster networking becomes valuable when you move large amounts of data between machines: network storage for VM disks, live migration between nodes, Proxmox Backup Server traffic, and above all Ceph, where 10 GbE or faster is effectively a requirement. A second port is more useful than a faster one at first, because it lets you separate cluster traffic (Corosync) from everything else. Chapter 19 covers network basics and Chapter 43 explains Ceph's network needs.

### 48.3.9 Does Proxmox VE run on ARM computers such as the Raspberry Pi?

Not on a Raspberry Pi. Since Proxmox VE 9.2 there is native 64-bit ARM (arm64) support, but it is fully supported only on specific server platforms (NVIDIA Grace Hopper and Vera), best-effort on other UEFI/ACPI-based ARMv9-A hardware, and device-tree-only single-board computers such as the Raspberry Pi are not supported. A Raspberry Pi is, however, a reasonable choice for a supporting role, such as a Corosync QDevice that provides a tie-breaking vote for a two-node cluster (Chapter 41), because the QDevice software is a normal Debian package rather than Proxmox VE itself. For the main HT Lab host, use x86 hardware.

### 48.3.10 What uninterruptible power supply (UPS) should I use and how do I make the host shut down cleanly?

Any UPS that can report its status over USB or the network will do for a lab, sized to run the host and network equipment for at least ten minutes. The value lies in graceful shutdown: a sudden power loss can corrupt guest file systems and leave ZFS pools needing checks. On Debian-based Proxmox VE, Network UPS Tools (NUT) is the usual software; it monitors the UPS and triggers a clean shutdown of the host, which in turn shuts down guests according to their start/shutdown order. Test the shutdown sequence deliberately on a quiet evening, not during a real power cut. Chapter 45 includes power protection in the production checklist.

## 48.4 Networking

### 48.4.1 What is `vmbr0` and why do my guests use it?

`vmbr0` is a Linux bridge, which behaves like a virtual network switch inside the host. The installer creates it, attaches your physical network card (for example `eno1`) to it and gives the bridge the host's management IP address, 192.168.10.10 in HT Lab. Each guest's virtual network card is plugged into the bridge, so guests appear on your physical network as if they were separate computers with their own addresses. You can create further bridges, such as HT Lab's `vmbr1`, which has no physical port and therefore forms an isolated private network for test and restore work. Chapter 20 explains bridges with diagram d10.

### 48.4.2 I changed a network setting and lost access to the web interface. How do I recover?

Go to the physical console (or out-of-band management) and log in as `root`. Inspect `/etc/network/interfaces` and compare it with the backup you made before the change (Chapter 20 shows how to take one). Typical mistakes are moving the IP address off the bridge, removing the physical port from `bridge-ports`, or a typing error in the gateway. Correct the file, run `ifreload -a`, and test with `ip -br addr` and `ping 192.168.10.1`. Proxmox VE stages GUI network changes in `/etc/network/interfaces.new` until you click Apply, which gives you one chance to review them. Chapter 40 lists more recovery steps for network lock-outs.

### 48.4.3 Why can't my guests use the Wi-Fi connection?

Most Wi-Fi access points only accept frames from the one MAC address that authenticated with them, and most wireless chipsets cannot act as a port in a Linux bridge. A bridge on Wi-Fi therefore passes the host's traffic but drops the guests'. Proxmox staff recommend against Wi-Fi for Proxmox VE hosts. If you have no choice, you can create a bridge with no physical port, give guests addresses on a private subnet and have the host route or apply network address translation (NAT) between that bridge and the Wi-Fi interface. This is an advanced, unsupported configuration. A USB Ethernet adapter or a powerline adapter is usually a better answer. Chapter 20 explains bridges and routed set-ups.

### 48.4.4 My second network card has a different name from the book. Is that a problem?

No. Linux names interfaces according to where the hardware sits (for example `enp1s0`, `eno1` or `enp0s31f6`), so names differ between machines. This book uses `eno1` and `eno2` as examples; substitute your own names, which you can list with `ip -br link`. Names can occasionally change after firmware updates, a kernel upgrade or adding a new card, which breaks a configuration that refers to the old name. Proxmox VE 9 provides the `pve-network-interface-pinning` tool to pin interface names so that they stay stable; read the network documentation before using it. Chapter 19 and Chapter 20 explain interface naming.

### 48.4.5 Should my guests use DHCP or static addresses?

Servers should have predictable addresses. You can achieve that either by configuring a static address inside the guest or by creating a DHCP reservation on your router, which hands the same address to the same MAC address every time. HT Lab uses static addresses outside the router's DHCP pool (192.168.10.150–199): `vm-debian01` is 192.168.10.100, `ct-files01` is .201 and so on. For containers, you set the address in the container's network settings and Proxmox VE writes it into the container. For cloud-init templates, you set it in the Cloud-Init tab. Whatever you choose, record every address in your lab documentation (Chapter 4).

### 48.4.6 What does "VLAN aware" mean on a bridge?

A virtual local area network (VLAN) splits one physical network into several isolated logical networks by tagging Ethernet frames with a number. When you tick "VLAN aware" on `vmbr0`, the bridge understands those tags: you can give each guest's network card a VLAN tag, such as 20 for servers or 30 for untrusted guests, and the bridge will keep their traffic separate. The physical switch port must be configured as a trunk carrying those VLANs, and something (usually your router or firewall) must route between them. HT Lab introduces this optional design in Chapter 21 with diagram d11. Without a managed switch, VLAN tags have nowhere useful to go.

### 48.4.7 How do I give a guest internet access without exposing it to my LAN?

You have several options, from simple to advanced. The simplest is a VLAN for untrusted guests (VLAN 30 "GUEST" in HT Lab) on which your router allows internet access but blocks traffic to the management network. Without VLAN-capable equipment, you can create an isolated bridge such as `vmbr1` and run a small firewall VM (for example OPNsense or pfSense) with one leg on `vmbr0` and one on `vmbr1`. The Proxmox VE firewall can also restrict what a guest may reach (Chapter 22). Proxmox VE's software-defined networking (SDN) feature offers "Simple" zones with source NAT for this purpose as well. Chapter 21 compares these approaches.

### 48.4.8 Should I forward port 8006 on my router so I can manage Proxmox VE remotely?

No. The management interface is a powerful target: anyone who reaches it can try passwords, and any future vulnerability would be exposed to the whole internet. HT Lab never forwards port 8006 and never routes it through Traefik. For remote administration, connect to your network through a virtual private network (VPN) first. Chapter 23 builds a WireGuard VPN in `ct-wg01`, with UDP port 51820 forwarded to 192.168.10.203; once connected, you open `https://192.168.10.10:8006` exactly as you would at home. Commercial overlay networks and zero-trust access services are alternatives, but the principle is the same: authenticate before reaching the management plane.

### 48.4.9 My guests get IP addresses but cannot reach the internet. What should I check?

Work outward from the guest. Inside the guest, check the address, netmask and default gateway (`ip addr`, `ip route`) and DNS servers (`/etc/resolv.conf`). Can it ping the gateway, 192.168.10.1? Can it ping an IP address on the internet but not a name? Then DNS is the problem. If it cannot reach the gateway, check that its network card is on the right bridge with the right VLAN tag (or none), and that the Proxmox VE firewall is not blocking it. Duplicate IP addresses produce intermittent failures; check that no other device uses the same address. Chapter 19 teaches this layered approach and Chapter 40 has more examples.

### 48.4.10 What is software-defined networking (SDN) in Proxmox VE, and do I need it?

SDN lets you define virtual networks centrally for the whole datacentre (or cluster) rather than editing bridges on each node. You create zones (types include Simple, VLAN, QinQ, VXLAN and EVPN), virtual networks called VNets inside them and, optionally, subnets with gateway, SNAT and DHCP settings. Proxmox VE 9 added "fabrics" for building routed underlay networks. For a single-node beginner lab, ordinary bridges are easier to understand, which is why HT Lab uses them. SDN becomes valuable when you run a cluster and want the same networks on every node, or need overlay networks that span sites. Chapter 50 suggests SDN as a next learning step.

### 48.4.11 Can I use bonding to combine two network ports?

Yes. Proxmox VE supports Linux bonds, which combine physical ports for redundancy or extra aggregate bandwidth. "active-backup" mode needs no switch configuration and simply fails over if a cable or port dies. "802.3ad" (LACP) mode needs a managed switch configured to match and spreads different connections across the links. A single connection still uses one link at a time, so a bond of two 1 GbE ports does not make one file copy go at 2 Gbit/s. You then attach the bond, rather than the physical port, to `vmbr0`. Do not bond the links used by Corosync; give Corosync separate redundant links instead (Chapter 41). Chapter 20 covers bonds.

## 48.5 Storage and ZFS

### 48.5.1 What is the difference between `local` and `local-lvm`?

After an ext4 or XFS installation you see two storages. `local` is a directory storage at `/var/lib/vz` that holds files: ISO images, container templates and, in early chapters, backups. `local-lvm` is a Logical Volume Manager (LVM) thin pool that holds block devices: virtual machine disks and container volumes. Thin provisioning means a 32 GB virtual disk only consumes the space actually written. You cannot store an ISO on `local-lvm`, and you would not normally store VM disks on `local`. After a ZFS installation, you instead see `local` and `local-zfs`. Chapter 9 explains storage types and content types with diagram d09, and Chapter 10 adds HT Lab's `data-hdd` directory storage.

### 48.5.2 How much RAM does ZFS need?

Less than the internet often claims. ZFS uses spare RAM as a read cache called the Adaptive Replacement Cache (ARC), and it gives memory back under pressure, though not always quickly. The Proxmox documentation's rule of thumb is about 2 GB as a base plus roughly 1 GB per terabyte of storage. On new installations since Proxmox VE 8.1, the installer limits the ARC to 10% of physical RAM, capped at 16 GB, by writing a value to `/etc/modprobe.d/zfs.conf`; older or upgraded installations may use the upstream ZFS default, which is much larger. HT Lab's 4 TB mirror on a 32 GB host fits comfortably. Chapter 11 shows how to check and adjust the ARC limit.

### 48.5.3 Should I use ZFS or LVM-thin for VM disks?

Both work well. LVM-thin is simple, fast, light on RAM and supports snapshots and thin provisioning, but it offers no checksums or built-in redundancy across disks. ZFS adds end-to-end checksums, self-healing on mirrors and RAID-Z, compression, efficient snapshots and storage replication between nodes (Chapter 42), at the cost of more RAM and more write activity. HT Lab uses both: `local-lvm` on the single NVMe for fast guest disks, and `tank-zfs` on the two-disk mirror for data that benefits from redundancy and integrity checking. If you plan to try replication or want to protect against silent corruption, choose ZFS. Chapter 9 summarises the trade-offs.

### 48.5.4 Is RAID-Z better than a mirror?

They make different trade-offs. A mirror stores a full copy on each disk: two 2 TB disks give 2 TB usable, survive one disk failure, rebuild quickly and offer good random read performance, which suits VM workloads. RAID-Z1 stripes data with single parity across three or more disks, giving more usable space but slower random input/output and longer rebuilds; RAID-Z2 and RAID-Z3 survive two or three failures. For VM storage, many administrators prefer mirrors (or striped mirrors, like RAID 10). For bulk backups and media, RAID-Z2 is popular. HT Lab's `tank` is a mirror (Chapter 11, diagram d12). Whatever layout you choose, redundancy is not a backup.

### 48.5.5 Can I add a disk to an existing ZFS pool later?

Yes, but understand what kind of addition you are making. You can attach a disk to an existing single disk or mirror to create (or widen) a mirror, and you can add a new vdev, such as a second mirror pair, to stripe across both. Recent OpenZFS versions also support RAID-Z expansion, which adds one disk at a time to an existing RAID-Z vdev, but existing data keeps its old parity ratio until rewritten. A frequent and serious mistake is accidentally adding a single disk as a new top-level vdev instead of attaching it to a mirror, which leaves the pool with an unprotected stripe. Always run commands with `-n` (dry run) first where available and read Chapter 11's warnings.

### 48.5.6 Why does my thin pool or ZFS pool say it is nearly full when my guests show free space?

Guests do not tell the host when they delete files unless discard (also called TRIM) is enabled. A thin-provisioned disk grows as the guest writes and stays large after the guest deletes data. Enable the "Discard" option on the VM's disk, use the VirtIO SCSI controller, and make sure the guest runs `fstrim` periodically (most modern Linux distributions do so through a systemd timer). Containers on thin storage can be trimmed from the host with `pct fstrim <id>`. Snapshots also hold on to old blocks, so delete snapshots you no longer need. Never let a thin pool fill completely: guests can suffer data corruption. Chapter 10 shows how to monitor usage.

### 48.5.7 How do I add a second disk for storage?

In the GUI, select the node, open Disks, check that the disk is the one you expect (model, serial number, size) and, if it has old partitions, wipe it. Then create the storage you want: a Directory (formatted with ext4 or XFS), an LVM or LVM-thin volume group, or a ZFS pool. Tick "Add Storage" so it appears as a Proxmox storage with suitable content types. HT Lab does exactly this in Chapter 10 to create `data-hdd`, and in Chapter 11 to create the mirrored pool `tank` and the storage `tank-zfs`. Wiping a disk destroys everything on it; Chapter 10's warning box explains how to check the disk identity first.

### 48.5.8 Can I use a USB hard disk for backups?

Yes, with care. Format it, mount it with a stable reference (by UUID rather than `/dev/sdX`, which can change), and add it as Directory storage with the "Backup" content type. Then set the storage's `is_mountpoint` option (from the shell, `pvesm set <storage-id> --is_mountpoint yes`) so that Proxmox VE refuses to write backups into the empty mount directory on the system disk when the USB disk is absent; otherwise you can fill your root file system. Proxmox Backup Server also supports removable datastores on USB disks, which is a neat way to rotate an off-site copy. USB disks are slower and less reliable than internal ones, so verify backups regularly. Chapter 31 and Chapter 32 cover both approaches.

### 48.5.9 Why should I not store VM disks on an SMB/CIFS share?

You can, but it is rarely a good idea. SMB was designed for file sharing, not for the many small, latency-sensitive block writes a running virtual machine generates; performance is usually poor and a network interruption can corrupt a running guest's disk. NFS performs better for VM disks but still depends entirely on the network and the NAS. In HT Lab, `nas-nfs` and `nas-smb` store ISOs and backups, which suits them perfectly, while VM disks live on local SSD or ZFS. Shared storage for VM disks becomes necessary for live migration without copying disks and for high availability; Chapter 12 explains the options and Chapter 43 introduces Ceph as a distributed alternative.

### 48.5.10 What happens if a disk in my ZFS mirror fails?

The pool keeps working in a "DEGRADED" state using the surviving disk, and Proxmox VE's ZFS Event Daemon (ZED) sends a notification if notifications are configured. Check the pool with `zpool status tank`, identify the failed disk by its serial number, physically replace it and use `zpool replace` to resilver onto the new disk. If the pool is your boot pool, you must also copy the partition layout and make the new disk bootable with `proxmox-boot-tool`; the official documentation describes this procedure. Until the resilver finishes, you have no redundancy, so make sure your backups are current. Chapter 11 walks through a disk replacement in HT Lab and Chapter 40 covers failures.

### 48.5.11 Do I need a separate SSD for the ZFS SLOG or L2ARC?

Almost certainly not, at least not for a beginner lab. A separate intent log device (SLOG) only helps synchronous writes, such as those from databases or NFS clients forcing sync; it must be a fast drive with power-loss protection to be useful and safe. A level-2 ARC device (L2ARC) extends the read cache onto an SSD but also consumes RAM for its index, so it only helps when your working set exceeds RAM and is read repeatedly. Adding more RAM usually helps more. A "special" vdev for metadata is another advanced option, but losing it loses the pool, so it must itself be mirrored. Chapter 11 explains these terms; Chapter 36 discusses when they matter.

## 48.6 Virtual machines

### 48.6.1 What settings should I use for a new Linux VM?

For a modern Linux guest such as Debian 13, sensible starting choices are: machine type q35, the default SeaBIOS or OVMF (UEFI) firmware, the VirtIO SCSI single controller with an "IO thread" enabled, disks on fast storage with Discard on, the default CPU type (or `host` if you will never migrate between different processors), a VirtIO network card on `vmbr0`, and the QEMU guest agent option enabled. HT Lab's `vm-debian01` uses 2 vCPUs, 2 GB RAM and a 32 GB disk (Chapter 13). These defaults deliver near-native performance because the guest uses paravirtualised VirtIO drivers built into the Linux kernel.

### 48.6.2 Why does Windows not see my disk during installation?

Windows does not include drivers for the VirtIO disk controllers that give the best performance. During Windows Setup, attach a second CD drive containing the VirtIO driver ISO (`virtio-win`, published by the Fedora project), choose "Load driver" and browse to the storage driver folder for your Windows version. After installation, run the VirtIO guest tools installer from the same ISO to install the network, balloon and other drivers plus the QEMU guest agent. Windows 11 also requires UEFI firmware (OVMF) with an EFI disk and a virtual Trusted Platform Module (TPM) 2.0, all of which Proxmox VE provides. Chapter 14 builds `vm-win11` step by step.

### 48.6.3 What is the QEMU guest agent and do I need it?

The QEMU guest agent is a small service inside the guest that talks to Proxmox VE through a virtual serial channel. With it, the host can shut the guest down cleanly, read its IP addresses for display in the Summary panel, and freeze and thaw the guest's file systems during snapshot-mode backups so that the backup is consistent. You enable it in two places: install the package inside the guest (`qemu-guest-agent` on Debian; part of the VirtIO tools on Windows) and tick the "QEMU Guest Agent" option in the VM's Options. Both halves are needed. All HT Lab VMs use it (Chapters 13 and 14).

### 48.6.4 What is the difference between a snapshot and a backup?

A snapshot records the state of a guest's disks (and optionally memory) at a point in time, on the same storage as the guest. It is perfect for a quick undo before an upgrade, but it depends on the original disk: if the storage fails, the snapshot is lost with it. A backup is an independent copy written to different storage, ideally on a different device and location. Keeping snapshots for weeks also costs space and can slow some storage types. HT Lab uses snapshots before risky changes (Chapter 15) and scheduled backups to Proxmox Backup Server and the NAS (Part 7). Diagram d23 illustrates the difference.

### 48.6.5 What is the difference between a full clone and a linked clone?

Both create a new VM from a template. A full clone copies every block of the template's disks, so the new VM is completely independent and can live on any storage. A linked clone shares the template's disks and stores only the differences, so it is created almost instantly and uses little space, but it depends on the template: you cannot delete the template while linked clones exist, and the clone must be on the same storage. For a lab where you quickly spin up and discard test machines, linked clones are handy. For long-lived servers, full clones are safer. HT Lab creates `tpl-debian13` (ID 9000) in Chapter 15.

### 48.6.6 What is cloud-init and why use it?

Cloud-init is a standard tool used by cloud images to configure themselves on first boot. In Proxmox VE you attach a cloud-init drive to a template VM and set the user, SSH public key, IP address, gateway and DNS in the VM's Cloud-Init tab. When you clone the template, each new VM picks up its own settings automatically, so you avoid repeating the same installer steps. Most distributions publish cloud images designed for this, including Debian's "genericcloud" images. HT Lab's `tpl-debian13` template uses cloud-init (Chapter 15), and Chapter 50 shows how automation tools such as Terraform and Ansible build on it.

### 48.6.7 How does GPU or PCI passthrough work, and is it suitable for beginners?

PCI passthrough gives a virtual machine direct, exclusive control of a physical device such as a graphics card, a network card or a storage controller. It needs an input-output memory management unit (IOMMU): Intel VT-d or AMD-Vi enabled in the firmware. On recent Proxmox kernels (6.8 and newer) the IOMMU is enabled by default on both Intel and AMD, so you mainly check `dmesg` for it and inspect IOMMU groups. The device is then bound to the `vfio-pci` driver and added to the VM. Success depends heavily on the motherboard and device. Treat it as an intermediate project after you finish this book; the official "PCI(e) Passthrough" wiki page is the reference.

### 48.6.8 Can I resize a VM disk?

You can grow a disk but not safely shrink it. In the GUI, select the disk under Hardware and choose "Disk Action → Resize", or use `qm disk resize 100 scsi0 +16G`. Proxmox VE enlarges the virtual disk, but the guest's partition and file system remain the same size until you extend them inside the guest (for example with `growpart` and `resize2fs` on Debian, or Disk Management on Windows). Cloud images often do this automatically on boot. Shrinking requires shrinking the file system first and is risky; it is usually better to create a new, smaller disk and copy data across. Chapter 15 demonstrates a resize on `vm-debian01`.

### 48.6.9 My VM is stuck and will not shut down. What should I do?

First try a clean shutdown from the GUI; it uses the guest agent if available, or ACPI power-button events otherwise. Give it time. If the guest has no agent and ignores ACPI, it may never respond. Next, try `qm shutdown 100 --timeout 120`. If that fails, "Stop" (or `qm stop 100`) is the equivalent of pulling the power cord: the guest loses unsaved data but the host is unaffected. If even that fails because a lock remains from an interrupted task, check the task log; as a last resort `qm unlock 100` removes a stale lock, but only once you are sure no task is still running. Chapter 15 and Chapter 40 cover these situations.

### 48.6.10 Can I run Proxmox VE, or another hypervisor, inside a VM?

Yes; this is called nested virtualisation. It is useful for practising clustering when you only have one physical machine: you can create three small Proxmox VE VMs on `pve01` and form a test cluster. Set the VM's CPU type to `host` and make sure nested virtualisation is enabled for the KVM module on the physical host (it is on by default for many recent processors; check `/sys/module/kvm_intel/parameters/nested` or the AMD equivalent). Performance of the inner guests is lower, so use it for learning only. Chapter 41 suggests this approach for readers without three machines.

## 48.7 Containers

### 48.7.1 Should I use a container or a virtual machine?

Use a Linux Container (LXC) when the workload is a Linux service that does not need its own kernel, such as a file server, DNS server, database or VPN gateway: containers start in seconds, use little memory and are easy to back up. Use a virtual machine when you need a different operating system (Windows, BSD), a custom kernel or kernel modules, strong isolation for untrusted workloads, live migration, or software that does not cooperate with containers, such as Docker (see Question 48.8.1). HT Lab follows exactly this split: Samba, PostgreSQL and WireGuard run in containers, while Windows and the Docker host run in VMs. Chapter 16 explains the differences with diagram d03.

### 48.7.2 What is the difference between privileged and unprivileged containers?

In an unprivileged container, user IDs inside the container are mapped to a high, unused range on the host: root (UID 0) inside becomes UID 100000 on the host. If an attacker escapes the container, they are an unimportant user on the host. In a privileged container, root inside is root on the host, which is far riskier. Proxmox VE creates unprivileged containers by default, and every HT Lab container is unprivileged. The trade-off is that some operations, such as mounting network file systems or certain device access, are restricted. Chapter 16 explains the security model and Chapter 18 illustrates the ID mapping with diagram d24.

### 48.7.3 Why can't my LXC container mount an NFS or SMB share?

Mounting a file system is a privileged kernel operation, and the NFS and CIFS clients are not designed to be mounted from within a user namespace, so an unprivileged container cannot mount them by default. The recommended solution is to mount the share on the host (as Proxmox storage or in `/etc/fstab`) and pass the directory into the container with a bind mount point such as `mp0: /mnt/share,mp=/srv/share`. Alternatively, a privileged container with the matching "NFS" or "SMB/CIFS" feature enabled can mount directly, at a security cost. Chapter 18 demonstrates the bind-mount approach and Chapter 12 covers mounting network storage on the host.

### 48.7.4 I bind-mounted a host folder but the container gets "Permission denied". Why?

Because of the ID mapping in unprivileged containers. A file owned by UID 1000 on the host appears to the container as owned by "nobody", because host UID 1000 has no mapping inside. Inside the container, the container's UID 1000 is really UID 101000 on the host. The fix is either to set ownership on the host to the shifted ID (for example `chown -R 101000:101000 /tank/shared`), or to configure a custom ID map so specific IDs pass through unchanged. Avoid the temptation of `chmod 777`, which gives everyone full access. Chapter 18 walks through both methods for `ct-files01`, and Chapter 34 applies them during the file-server migration.

### 48.7.5 Where do I get container templates?

Proxmox VE downloads ready-made templates from its appliance repository. In the GUI, select a storage that allows "Container template" content (such as `local`), click "Templates" and choose, for example, `debian-13-standard`. From the shell, `pveam update` refreshes the list and `pveam available --section system` shows system templates, which you download with `pveam download local <template-name>`. The list includes Debian, Ubuntu, Alpine, Rocky Linux, Fedora and others, plus TurnKey Linux appliances. You can also upload your own template archive. Chapter 17 creates `ct-debian01` from the Debian 13 template. Proxmox VE 9.1 also introduced OCI image support for application containers as a technology preview; check its current status before relying on it.

### 48.7.6 How do I give a container more disk space or memory?

Both can be changed in the container's Resources panel. Memory and swap changes take effect immediately on a running container. To grow the root disk, select it and choose "Volume Action → Resize", or use `pct resize 201 rootfs +4G`; unlike a VM, the container's file system is enlarged automatically because the host manages it. Shrinking a container disk is not supported through the GUI; the safe route is a backup and restore with a smaller size, or creating a new container and copying data. Remember to check the storage has room first. Chapter 17 shows resource changes and Chapter 18 explains mount points such as `ct-files01`'s `mp0`.

### 48.7.7 Can I convert a container into a virtual machine, or the reverse?

Not directly. Containers and virtual machines use fundamentally different formats: a container is a file system tree that shares the host kernel, while a VM has whole disks with partitions, a boot loader and its own kernel. To "convert", you build a new guest of the other type and migrate the application and its data, which is good practice anyway because it gives you a clean, documented build. For example, if you started Docker in a container and want to move it into a VM, install Docker in a new VM and copy the Compose files and volumes across. Chapter 33 covers migrating services and Chapter 29 reviews the whole environment.

### 48.7.8 Can I live-migrate a container to another node?

No, not in the way you can live-migrate a VM. Proxmox VE migrates containers using "restart mode": the container is shut down, its volumes are transferred (unless on shared storage) and it starts on the target node. Downtime is usually short, especially with shared or replicated storage, but it is not zero. If a service must keep running without interruption during maintenance, run it in a VM on shared storage, or design the application itself to be redundant. Chapter 33 demonstrates migrating containers between `pve01` and `pve02`, and Chapter 42 explains how high availability restarts containers after a failure.

### 48.7.9 My container will not start after an update. How do I diagnose it?

Start it in the foreground with debug logging so that you can see the error: `pct start 201 --debug` shows detailed output in recent versions, and the older but still useful method is `lxc-start -n 201 -F -l DEBUG -o /tmp/lxc-201.log`. Common causes are a missing mount point source on the host (for example a USB disk not mounted), storage that is offline, AppArmor denials after enabling unusual features, an incompatible distribution version for the host's LXC version, or a full disk. Also check `journalctl -b` on the host. Chapter 40 contains a dedicated container troubleshooting table.

## 48.8 Docker and services

### 48.8.1 Should I run Docker in an LXC container or a VM?

The Proxmox documentation recommends running application containers such as Docker inside a QEMU virtual machine. A VM gives Docker its own kernel, full isolation from the host and the ability to live-migrate, and Proxmox VE updates cannot break it. Docker inside an LXC container works for many homelab users and uses less RAM, but it requires the "nesting" feature (and sometimes "keyctl"), relies on the host kernel's interaction between two container systems, and has broken after updates in the past (check the release notes' known issues before upgrading). HT Lab runs Docker in `vm-docker01` (Chapter 25) for exactly these reasons.

### 48.8.2 Can I install Docker directly on the Proxmox VE host?

Please do not. Docker modifies firewall rules (iptables or nftables), creates its own bridges and changes kernel settings, which can conflict with Proxmox VE's own networking and firewall and makes host upgrades riskier. It also means a compromised application container is one step from your hypervisor. Keep the host as a clean, minimal hypervisor and run Docker in a VM. The small overhead of one VM is well worth the separation. HT Lab's `vm-docker01` hosts all Docker workloads: the website, Traefik and Uptime Kuma (Chapters 25–29).

### 48.8.3 Should I use the community "helper scripts" to install services?

Community script collections can create containers and install applications with a single command, and they are popular for good reason. They are also third-party code that you run as root on your hypervisor, often downloaded straight from the internet. They may change your repositories, apply tweaks you do not understand, or become unmaintained. If you choose to use them, read each script before running it, pin a specific version, take a backup first and understand that Proxmox support cannot help with the result. This book teaches you to build services by hand so that you understand and can document every component; once you do, you can judge any script on its merits.

### 48.8.4 How do I make my website reachable from the internet with HTTPS?

You need a public IP address (or a tunnelling service), DNS records pointing your domain to it, port forwarding of TCP 80 and 443 on your router to the reverse proxy, and a reverse proxy that obtains certificates. HT Lab uses Traefik v3 on `vm-docker01` (192.168.10.110): it receives requests for `www.example.com` and `app.example.com`, obtains Let's Encrypt certificates automatically through the ACME protocol and routes each name to the right container. Status pages are restricted to the LAN and VPN by an IP allow list. Chapter 26 hosts the site and Chapter 27 adds Traefik with diagram d14. Never forward the Proxmox port 8006.

### 48.8.5 My Let's Encrypt certificate will not issue. What is wrong?

The commonest causes are DNS and ports. For the HTTP-01 challenge, Let's Encrypt must reach your reverse proxy on port 80 using the exact name in the certificate, so check that the DNS record points to your public IP, that port 80 is forwarded to the proxy and that your internet provider does not block inbound port 80. Behind carrier-grade NAT (CGNAT) you cannot receive inbound connections at all; use the DNS-01 challenge instead. Also check Traefik's logs (`docker compose logs traefik`) for the ACME error text, and use the staging server while testing to avoid rate limits. Chapter 27 includes a troubleshooting table for this.

### 48.8.6 Should my database run in a container, a VM or a Docker container?

All three work. HT Lab puts PostgreSQL in its own unprivileged LXC container, `ct-db01` (Chapter 28), because a database is a long-lived system service that benefits from its own address, backups and resource limits, and a container keeps overhead low. Running a database inside Docker is fine for an application that ships with its own private database, especially for development. The important points are the same everywhere: put data on reliable storage, take application-consistent dumps (HT Lab runs `pg_dump` nightly at 00:30) in addition to guest backups, restrict network access to the clients that need it, and test restores.

### 48.8.7 How should I share files with Windows and Mac computers?

Samba, the open-source implementation of the Server Message Block (SMB) protocol, lets Linux serve shares that Windows, macOS and Linux clients can all use. HT Lab runs Samba in `ct-files01` (192.168.10.201), sharing `/srv/samba/shared` from a mount point on the ZFS pool (Chapter 24). Alternatives include a dedicated NAS operating system in a VM, such as TrueNAS, which then needs its own disks passed through; this is more complex and duplicates work Proxmox VE already does. For a beginner, a small Samba container with snapshots and backups is easy to understand and recover.

### 48.8.8 Can I use Proxmox VE as a NAS?

Partly. The host can manage ZFS pools and you can export NFS from it, but Proxmox VE deliberately does not include a file-sharing interface; it is a hypervisor, not a NAS appliance. The cleaner approach is to let the host manage the pool and run file-sharing services in a guest, as HT Lab does with Samba in `ct-files01`. Some users pass a whole disk controller to a TrueNAS VM and let it manage the disks, which works well but needs careful planning, because the host can no longer see those disks. Chapter 24 explains the HT Lab design and Chapter 12 discusses separate NAS hardware such as `nas01`.

### 48.8.9 How do I monitor my services and get alerts?

Combine host-level and service-level monitoring. Proxmox VE graphs CPU, memory, disk and network for every node and guest, and its notification system can email you about backup results, failing disks and updates. For services, HT Lab runs Uptime Kuma in Docker on `vm-docker01`, which checks websites, ports and database availability and alerts you when something stops responding (Chapter 29). Chapter 37 adds log review and an optional Prometheus node exporter. When you outgrow these tools, Proxmox VE can send metrics to an external InfluxDB or Graphite server, and Chapter 50 introduces Prometheus with Grafana, Zabbix and Checkmk.

## 48.9 Backups and recovery

### 48.9.1 What should I back up, and how often?

Back up every guest you would be upset to lose, at an interval that matches how much work you can afford to redo; that interval is your recovery point objective (RPO). HT Lab backs up all guests daily at 01:00 to Proxmox Backup Server (PBS), backs up the critical file and database containers weekly to the NAS as a second copy, and sends a third copy off-site, following the 3-2-1 rule: three copies, on two different media, one off-site (Chapter 30, diagram d16). Also back up the host's own configuration, such as `/etc/pve`, `/etc/network/interfaces` and any custom files, and keep your lab documentation with the backups.

### 48.9.2 Do I need Proxmox Backup Server, or is the built-in backup enough?

The built-in backup tool, `vzdump`, writes a complete compressed archive of a guest to any storage with the "Backup" content type, such as a NAS share. It is simple and perfectly valid for a small lab. Proxmox Backup Server adds incremental backups with deduplication (only changed chunks are sent and stored once), fast restores of individual files, client-side encryption, verification jobs, pruning and garbage collection, and synchronisation to another PBS for off-site copies. For more than a handful of guests or any business use, PBS is strongly recommended. HT Lab uses both: vzdump to `nas-nfs` and PBS on `pbs01` (Chapters 31 and 32).

### 48.9.3 Can I run Proxmox Backup Server as a VM on the same host it backs up?

You can, and many homelab users do so to learn, but understand the weakness: if `pve01` fails, its backup server fails with it, and restoring PBS itself becomes your first problem. If you must, store the datastore on separate physical disks (or a NAS) and sync it to a second PBS elsewhere. The recommended design, which HT Lab follows, is a separate machine, `pbs01` at 192.168.10.12, even if it is a modest used PC with large disks. PBS can also be installed alongside Proxmox VE on the same physical machine as a package, but the same "single point of failure" caveat applies. Chapter 32 discusses these choices.

### 48.9.4 What is the difference between the snapshot, suspend and stop backup modes?

All three produce a backup; they differ in how the guest is treated. Snapshot mode backs up while the guest keeps running, using a live snapshot; with the QEMU guest agent the guest's file systems are briefly frozen so the backup is consistent. It gives the least downtime and is HT Lab's default. Suspend mode pauses the guest briefly; it is mainly kept for compatibility. Stop mode shuts the guest down cleanly, backs it up and starts it again, giving the highest consistency at the cost of downtime. For containers on storage without snapshot support, snapshot mode may fall back to suspend. Chapter 31 compares these modes.

### 48.9.5 How do I know my backups actually work?

By restoring them. A backup job that reports "OK" proves that a file was written, not that you can recover from it. HT Lab schedules a monthly restore test: restore a backup to a new ID in the 9100 range (for example, `ct-files01` as 9201), attach it to the isolated bridge `vmbr1` so it cannot clash with the live guest, start it and check that the data and services are intact. PBS verification jobs also re-read stored chunks to detect corruption. Record each test in your lab log. Chapter 31 and Chapter 32 give the procedure, and Chapter 30 explains why untested backups are a hope rather than a plan.

### 48.9.6 How do I restore a single file instead of a whole VM?

With Proxmox Backup Server, select the backup in the PBS storage view on Proxmox VE and use "File Restore" to browse inside it and download individual files or folders, without restoring the whole guest. This works for both containers and VMs (for VMs, PBS starts a small helper environment to read the disk). With vzdump archives, you can extract container backups (they are tar archives) or restore a VM to a temporary ID, retrieve the file and delete the temporary VM. For databases, restore from the `pg_dump` file instead of the whole container. Chapter 32 demonstrates file-level restore for `ct-files01`.

### 48.9.7 My host's boot disk died. How do I get everything back?

Install Proxmox VE on a new disk with the same hostname and IP address (Chapter 6), apply your post-install configuration from your documentation (Chapter 8), re-create the storage definitions, add your PBS or NAS backup storage, and restore each guest from its latest backup. If your guest disks were on a separate ZFS pool that survived, you can import it with `zpool import` and re-attach the existing disks instead of restoring them, provided you also saved the guest configuration files from `/etc/pve/qemu-server` and `/etc/pve/lxc`. This is why backing up host configuration matters. Chapter 30's disaster recovery scenarios (diagram d20) and Chapter 45 cover this.

### 48.9.8 Are backups protected against ransomware?

Only if you design them to be. Ransomware that gains control of a host or an administrator's credentials can delete backups it can reach. Defences include: a separate backup server with its own credentials, Proxmox VE connecting to PBS with an API token that has backup permissions but cannot prune or delete; pruning performed on the PBS side; an off-site sync that the primary environment cannot alter; offline or removable media rotated regularly; and two-factor authentication on every management interface. PBS also supports client-side encryption so that a stolen off-site copy is unreadable. Chapter 32 configures restricted permissions and Chapter 38 discusses ransomware resilience.

### 48.9.9 How do I move my guests to a new server?

There are three common methods. If both servers are in the same cluster, use migration (Chapter 33). If they are separate, back up each guest to shared storage such as PBS or a NAS and restore it on the new host; this is the simplest and safest method for beginners. For very large data, such as the 1.2 TB file share in HT Lab's migration scenario, copy the data separately with `rsync` over SSH, then restore only the small container and attach the data (Chapter 34). Proxmox VE also supports remote migration between separate clusters from the command line, which is more advanced. Plan a cutover window and verify everything afterwards.

### 48.9.10 Can I import my VMware virtual machines?

Yes. Proxmox VE includes an import wizard that connects to a VMware ESXi host (added as an "ESXi" storage) and imports VMs, converting their disks and mapping most settings. You can also import exported OVF/OVA files or individual VMDK disks with `qm disk import`. After importing, adjust the guest: Windows needs VirtIO drivers (or temporarily SATA disks until the drivers are installed), Linux may need its network configuration updated for the new interface name, and you should remove VMware Tools. Hyper-V disks (VHDX) can be converted with `qemu-img`. Chapter 35 walks through these migrations.

## 48.10 Security

### 48.10.1 Should I log in as `root` every day?

No. `root@pam` has unlimited power over the host, so it should be reserved for emergencies and tasks that genuinely require it. In Chapter 8 HT Lab creates `htadmin@pve`, a named administrator in the Proxmox VE authentication realm, with a strong password and two-factor authentication. Day-to-day work happens with that account, and each additional person gets their own account with only the permissions they need. Named accounts also make the task log meaningful: you can see who did what. Keep the root password long and stored safely in a password manager, and protect it with two-factor authentication as well. Chapter 38 expands on user and role design.

### 48.10.2 How do I enable two-factor authentication?

In the web interface, open Datacenter → Permissions → Two Factor (or your user menu at the top right) and add a factor. Proxmox VE supports time-based one-time passwords (TOTP) from authenticator apps, WebAuthn security keys and passkeys, and one-time recovery keys. Register at least two factors, for example an authenticator app plus recovery keys printed and stored safely, so that losing your phone does not lock you out. WebAuthn requires the web interface to be accessed using a consistent host name with a valid configuration, so read the documentation before relying on it. Chapter 38 walks through TOTP for `htadmin@pve` and `root@pam`.

### 48.10.3 Should I enable the Proxmox VE firewall?

Yes, once you understand it. The firewall has three levels: datacentre, node and guest. Enabling it at the datacentre level activates the rules everywhere, and the default inbound policy then drops traffic that no rule allows, so create rules that allow web interface and SSH access from your management network (and VPN subnet) before switching it on. Proxmox VE includes default rules that keep the management interface reachable from the local cluster network, but do not rely on assumptions; keep console access available while testing. Guest-level firewalls are enabled per network card. Chapter 22 configures HT Lab's firewall step by step, with warnings about lock-outs.

### 48.10.4 How should I keep Proxmox VE secure over time?

Most security comes from routine, not from clever tricks. Apply updates regularly with `apt update` and `apt full-upgrade`, and reboot when a new kernel is installed. Keep the management interface off the internet and reach it through a VPN. Use named accounts with least-privilege roles and two-factor authentication. Use unprivileged containers, keep guests updated too, and remove services you do not need. Monitor logs and notifications, keep tested backups and document every change. Proxmox publishes security advisories on its forum and mailing lists; subscribe to them. Chapter 38 provides a hardening checklist and Chapter 39 a maintenance calendar for HT Lab.

### 48.10.5 Is it safe to use `apt upgrade` on Proxmox VE?

Use `apt full-upgrade` (or its older name `apt dist-upgrade`) instead. Proxmox VE updates sometimes add new dependency packages or replace packages, and plain `apt upgrade` holds those back, which can leave the system in a partially updated, inconsistent state. The GUI's Updates panel uses the correct method for you. Always read the list of packages to be removed before confirming; if `proxmox-ve` or other core packages appear in the removal list, stop and investigate, because it usually means a repository is misconfigured. Chapter 39 explains updates, and Chapter 8 sets up the repositories correctly.

### 48.10.6 Should I change the SSH port or disable password login?

Changing the SSH port reduces noise from automated scans but adds no real security. More effective steps are: never expose SSH to the internet, use SSH keys rather than passwords, and consider disabling password authentication once key login works. Be careful on a cluster: Proxmox VE nodes use SSH between themselves for some operations, so do not break root key-based access between nodes, and test from a second session before closing the first. Fail2ban can block repeated failed logins to SSH and the web interface if you must expose them on a network you do not trust. Chapter 38 covers SSH hardening with safe steps.

### 48.10.7 What are API tokens and when should I use them?

API tokens let scripts and tools authenticate to the Proxmox VE application programming interface (API) without using your password or second factor. A token belongs to a user, has the form `user@realm!tokenname`, and can be "privilege separated", meaning it has only the permissions you explicitly grant it rather than all of its owner's. Use tokens for monitoring systems, Terraform, Ansible and backup clients. Create one token per tool, grant the minimum role on the minimum path, record its purpose and revoke it when it is no longer needed. The secret is shown only once. Chapter 38 introduces tokens and Chapter 50 uses them with automation tools.

### 48.10.8 How can my family or colleagues use a VM without seeing everything else?

Create a user for them, put them in a group, and grant that group a limited role (such as `PVEVMUser`, which allows console access and power control) on just the guests they need. You can also organise guests into resource pools and grant permissions on a pool. They then log in to the web interface and see only those guests. For desktops, a remote desktop protocol inside the guest (RDP for Windows) is often more pleasant than the browser console. Never share the `root` password. Chapter 38 explains roles, paths and pools, and Chapter 44 applies them to schools and small businesses.

### 48.10.9 Is the Proxmox VE console secure if I use it over the internet?

The console is part of the web interface, so it is as exposed as port 8006 is. If you follow HT Lab's design, you only use it over the LAN or through the WireGuard VPN, where it is encrypted and protected by your login and two-factor authentication. The noVNC and SPICE consoles give full keyboard control of a guest, including at its login prompt, so treat console access as administrative access and grant the `VM.Console` privilege only to people who need it. For routine access to services, use the service's own secure protocol (SSH, RDP over VPN, HTTPS through Traefik) rather than the hypervisor console. Chapter 23 builds the VPN path (diagram d15).

## 48.11 Clustering

### 48.11.1 Do I need a cluster?

Not to learn or to run a single-host lab. A cluster joins several Proxmox VE nodes so you can manage them from one interface, migrate guests between them and use high availability. It also adds complexity: nodes depend on each other's network and a quorum of votes. Many people run two or three standalone hosts and manage them separately, or use Proxmox Datacenter Manager to view several independent hosts and clusters from one place. Build a cluster when you need live migration with minimal effort or high availability. Chapter 41 explains clustering and HT Lab's optional `pve02` and `pve03`.

### 48.11.2 Why should a cluster have an odd number of nodes?

Clusters use quorum: more than half of the votes must be present for the cluster to make changes, which prevents a "split brain" in which two halves act independently. With three nodes (one vote each), quorum is two, so the cluster survives the loss of any one node. With two nodes, quorum is two, so losing either node stops changes on the survivor. Four nodes tolerate only one failure, like three. Two-node clusters can add a Corosync QDevice, a lightweight external tie-breaker such as a small Debian machine or a Raspberry Pi, to reach three votes. Chapter 41 explains this with diagram d18.

### 48.11.3 My two-node cluster stopped working when one node was off. Why can't I start guests?

Because the surviving node has only one of two votes and has therefore lost quorum. Without quorum, `/etc/pve` becomes read-only to prevent conflicting changes, so you cannot start guests or edit configuration. In an emergency, `pvecm expected 1` temporarily tells the survivor to accept one vote, but use it only when you are certain the other node is really down, otherwise you risk split brain. The lasting fix is a QDevice or a third node. Chapter 41 sets up a QDevice on `pve03`, and Chapter 40 lists quorum problems and their safe resolutions.

### 48.11.4 Can I create a cluster with nodes in different locations?

Corosync, the cluster communication service, needs low and stable latency, comparable to a local area network; the documentation states that it needs latencies below a few milliseconds. Stretching a cluster over an internet link usually causes nodes to drop out and rejoin, and in high-availability set-ups, unexpected reboots due to fencing. For separate sites, run separate clusters (or standalone nodes) and connect them with Proxmox Backup Server sync jobs, storage replication tools or remote migration. Proxmox Datacenter Manager can then provide a single view of multiple sites. Chapter 41 explains Corosync requirements and Chapter 45 discusses multi-site design.

### 48.11.5 What happens when high availability (HA) detects a failed node?

The HA manager notices that the node has stopped communicating. Before restarting its guests elsewhere, it must be certain the failed node is not still running them, so the failed node fences itself: its watchdog reboots it once it loses quorum and can no longer renew its lease. After a safety delay, the surviving nodes start the HA-managed guests using their disks on shared or replicated storage. The whole process takes a few minutes, so HA reduces downtime rather than eliminating it. Guests on local, unreplicated storage cannot be recovered this way. Chapter 42 explains HA with diagram d19.

### 48.11.6 Do I need Ceph to use high availability?

No. HA needs the guests' disks to be reachable from the surviving nodes. That can be shared storage such as NFS or iSCSI from a reliable storage system, Ceph, or ZFS storage replication, which copies disks to other nodes on a schedule (with possible loss of changes since the last replication). Ceph is attractive because it is built into Proxmox VE and removes the single storage box as a point of failure, but it needs at least three nodes, fast networking (10 GbE or faster) and several disks per node to perform well. Chapter 42 uses ZFS replication for HT Lab and Chapter 43 introduces Ceph.

### 48.11.7 How do I remove a node from a cluster?

Migrate or back up and remove all guests from the node, and remove it from any HA groups or replication jobs. Power it off permanently, then run `pvecm delnode <nodename>` from a remaining node. Never power the removed node back on connected to the cluster network with its old configuration; reinstall it if you want to reuse it. Clean up its leftover directory under `/etc/pve/nodes/` once you are sure. Removing a node is a cluster change that can affect quorum, so check `pvecm status` before and after. Chapter 41 includes the full procedure with warning boxes.

### 48.11.8 Can I mix Proxmox VE versions in a cluster?

Only temporarily, during an upgrade. The supported approach is to upgrade nodes one at a time within a short maintenance period, migrating guests away from each node before upgrading it. Mixing major versions (for example 8.4 and 9.x) is supported only for the duration of the upgrade and only in the direction described by the official upgrade guide; migration from newer to older nodes may fail. Run the `pve8to9` checklist script on every node before upgrading from Proxmox VE 8. Never add a new node running a different major version to a cluster. Chapter 39 explains upgrades and Chapter 41 explains cluster maintenance.

## 48.12 Licensing and subscriptions

### 48.12.1 Is Proxmox VE really free?

Yes. Proxmox VE is free and open-source software, licensed under the GNU Affero General Public License version 3 (AGPLv3). You can download, install and use every feature without paying, on as many machines as you like, including in commercial settings. Proxmox Server Solutions GmbH, the company that develops it, funds development by selling optional subscriptions, which provide access to the enterprise package repository and, at higher levels, technical support. Training courses are also sold. Chapter 2 explains the licensing model and Chapter 44 discusses when a subscription makes sense for a business or school.

### 48.12.2 How do I remove the "No valid subscription" message?

The message appears at login on hosts without an active subscription key. It is informational and does not limit any feature. The supported way to remove it is to buy a subscription and enter the key under the node's Subscription panel. Community scripts and patches that hide it exist, but they modify files owned by Proxmox packages, are overwritten by updates, can break the web interface and are not supported; this book does not cover them. Changing to the no-subscription repository does not remove the message, because that controls where updates come from, not your subscription status. For a lab, clicking "OK" is a small price for free software. Chapter 8 explains repositories.

### 48.12.3 What is the difference between the enterprise and no-subscription repositories?

The enterprise repository (`pve-enterprise`) contains packages that have gone through additional testing and is available only to hosts with a valid subscription. The no-subscription repository (`pve-no-subscription`) is free and receives updates earlier; Proxmox describes it as suitable for testing and non-production use, though many homelabs and small organisations run it successfully. There is also a test repository for early packages, which you should not use on systems you depend on. On Proxmox VE 9 the repositories are defined in deb822 `.sources` files under `/etc/apt/sources.list.d/`, with the suite `trixie`. The GUI's Repositories panel lets you enable the right one. Chapter 8 configures HT Lab's repositories.

### 48.12.4 How are subscriptions priced?

Subscriptions are priced per physical CPU socket per year, not per core or per VM, and every node in a cluster should have the same level. The levels, from cheapest to most comprehensive, are Community, Basic, Standard and Premium. Community provides enterprise repository access and community-level help; the others add support tickets with defined response times. Prices change periodically, so check the official pricing page at proxmox.com rather than relying on any figure printed in a book. For a business running important workloads, a Basic or Standard subscription is often cheaper than one day of downtime. Chapter 44 discusses budgeting.

### 48.12.5 Do I need Windows licences for Windows VMs?

Yes. Proxmox VE's free licence covers only Proxmox VE itself. Every Windows guest needs an appropriate Windows licence, and Windows Server licensing has its own rules, which can depend on the number of physical cores in the host. Microsoft's licensing terms, not Proxmox's, apply. Do not use tools that bypass Windows activation or hardware requirements; Proxmox VE provides the virtual TPM 2.0 and UEFI Secure Boot that Windows 11 needs, so there is no reason to. Chapter 14 builds `vm-win11` with a legitimate licence placeholder, and Chapter 44 discusses licensing for schools and small businesses.

### 48.12.6 What other Proxmox products are there?

The family currently includes Proxmox VE (virtualisation), Proxmox Backup Server (backups, used in Chapter 32), Proxmox Mail Gateway (an email security gateway) and Proxmox Datacenter Manager, which reached version 1.0 in December 2025 and gives a central view and management of multiple independent Proxmox VE nodes and clusters and Proxmox Backup Servers. All are open source under the AGPLv3 and have optional subscriptions. Proxmox also offers an offline mirror tool for environments without internet access. Each product has its own documentation and forum section. Chapter 2 introduces the product family and Chapter 50 suggests which to explore next.

## 48.13 Troubleshooting

### 48.13.1 Where do I start when something goes wrong?

Start with the task log at the bottom of the web interface: double-click the failed task to read the full output, which usually names the problem. Next check the host's system journal with `journalctl -b -p warning` or follow it live with `journalctl -f` while reproducing the problem. Check storage space (`df -h`, `pvesm status`, `zpool list`), memory pressure (`free -h`) and the status of key services (`systemctl status pveproxy pvedaemon pve-cluster`). Change one thing at a time and write down what you did. Chapter 37 teaches this method and Chapter 40 collects symptom-cause-fix tables for the most common problems.

### 48.13.2 The web interface will not load, but the host is running. What now?

Log in at the console or over SSH. Check that the network is up (`ip -br addr`) and that the service is listening: `systemctl status pveproxy` and `ss -tlnp | grep 8006`. Restart it with `systemctl restart pveproxy`. If the cluster file system service `pve-cluster` has failed, `/etc/pve` will be empty and the interface cannot start; check `journalctl -u pve-cluster`. A full root file system is a frequent cause, so check `df -h /`. Browser-side problems, such as an old cached page after an upgrade, are fixed by a hard refresh. Chapter 40 has a dedicated section on web interface failures.

### 48.13.3 My root file system is full. How do I free space safely?

First find what is using it: `du -xh / --max-depth=2 | sort -h | tail` shows the largest directories on the root file system only. Common culprits are backups written to `local` when a backup disk was not mounted, old ISO images, an oversized system journal (trim it with `journalctl --vacuum-size=500M`), and cached packages (`apt clean`). Old kernels can be removed with `apt autoremove` after you confirm the running kernel. Do not delete files under `/etc/pve` or `/var/lib/pve-cluster`. Once space is free, find the cause so it does not recur, for example by setting `is_mountpoint` on removable backup storage. Chapter 40 covers this in detail.

### 48.13.4 A task says "VM is locked". How do I fix it?

Proxmox VE locks a guest during operations such as backups, snapshots, migrations and clones, so that two conflicting tasks cannot run at once. If a task was interrupted, for example by a reboot during a backup, the lock can remain. First check the task list and `ps` to make sure the operation is not genuinely still running; a backup may simply be slow. If it is not, remove the stale lock with `qm unlock <vmid>` for VMs or `pct unlock <ctid>` for containers. If a backup left a leftover snapshot named `vzdump`, remove it as well. Chapter 40 explains locks and their safe removal.

### 48.13.5 My guest is very slow. How do I find the bottleneck?

Look at the four main resources in order. CPU: is the guest or host consistently near 100%, or is the host's "IO delay" high? Memory: is the guest swapping, or is the host short of free memory and ballooning taking RAM back? Disk: high IO delay or long latency points to slow or overloaded storage, often hard disks or a nearly full SSD. Network: check link speeds and errors. Inside the guest, `top`, `free` and `iostat` (from the `sysstat` package) confirm what the host graphs suggest. Also check that VirtIO drivers and the correct disk controller are in use. Chapter 36 and Chapter 37 explain each metric.

### 48.13.6 After a kernel update my host will not boot. What can I do?

Proxmox VE keeps several kernels installed. At the boot menu, choose the advanced options and select the previous kernel. Once booted, investigate the problem (for example a driver for new hardware, or a ZFS module issue) and check the forum for reports about that kernel version. You can pin a known-good kernel so that it boots by default using `proxmox-boot-tool kernel pin <version>`, and remove the pin once a fixed kernel is available. If the system cannot boot at all, the installer ISO includes a rescue boot option. Chapter 39 explains kernel management and Chapter 40 lists boot failures.

### 48.13.7 Why does my host show high memory usage even when guests are idle?

Several things legitimately use memory. The ZFS ARC caches data in RAM and appears as used memory, although it can be reclaimed. Linux also uses free RAM for its page cache. Virtual machines that have used memory once often keep it allocated unless ballooning reclaims it. Kernel Samepage Merging (KSM) may share identical pages between similar VMs, which reduces usage. Look at what each guest is assigned versus actually using, check the ARC size with `arc_summary` or `arcstat`, and keep headroom. High usage is only a problem if the host starts swapping heavily or the out-of-memory killer stops guests. Chapter 36 explains memory accounting.

### 48.13.8 Updates fail with a "401 Unauthorized" error. Why?

That error comes from the enterprise repository, which requires a valid subscription key. Without a subscription, `apt update` cannot authenticate and reports the 401 error. Disable the enterprise repositories (for Proxmox VE and, if present, Ceph) and enable the no-subscription repository instead, using the node's Updates → Repositories panel. On Proxmox VE 9 these entries live in deb822 `.sources` files, and a source can be disabled with an `Enabled: no` line rather than deleting the file. Then run `apt update` again. Chapter 8 walks through the repository configuration for HT Lab, including the Ceph repository entry.

### 48.13.9 I accidentally deleted a VM. Can I get it back?

Only from a backup or replica. When you delete a guest, Proxmox VE removes its configuration and, if you confirm, its disks; there is no recycle bin. Restore the most recent backup from PBS or your backup storage to the same ID. If you only removed the configuration and the disks remain on storage (they show as unused volumes), you can recreate a VM with the same ID and re-attach them, or use `qm rescan` to pick up orphaned disks. This is precisely why HT Lab enables "Protection" on important guests, which blocks deletion until it is removed, and keeps tested backups (Chapters 15 and 31).

### 48.13.10 How do I get help from the community efficiently?

Search first: the documentation, the forum and your exact error message often lead to an answer in minutes. If you post, give your Proxmox VE version (`pveversion -v`), hardware details, what you were trying to do, the exact error text and relevant configuration files (`qm config <vmid>`, `pct config <ctid>`, `/etc/network/interfaces`), with secrets removed. Describe what you have already tried. Be patient and polite; most helpers are volunteers. Report back with the solution when you find it, so the next person benefits. Section 48.14 expands on this, and Chapter 50 lists the official community channels.

## 48.14 Asking good questions

The best answers go to the best questions. Before you post on the Proxmox Support Forum, Reddit or any other community, prepare a short "support pack":

1. **Summary in one sentence.** For example: "Unprivileged container 201 cannot write to bind-mounted folder from ZFS dataset."
2. **Environment.** Output of `pveversion -v` (at least the first lines), hardware model, storage type and whether the host is clustered.
3. **What you expected and what happened.** Include the exact error text, copied rather than paraphrased.
4. **Relevant configuration.** Use `qm config`, `pct config`, `cat /etc/pve/storage.cfg` or `cat /etc/network/interfaces` as appropriate. Remove passwords, public IP addresses and API secrets.
5. **What you tried.** List the steps and their results.
6. **Logs.** A few relevant lines from the task log or `journalctl`, in a code block.

::: note
Keep your answers for future you. When you solve a problem, write the symptom, cause and fix into your HT Lab documentation. Chapter 45 shows how an operations log turns one-off fixes into repeatable procedures.
:::

## 48.15 Chapter summary

This chapter answered over a hundred of the questions that newcomers to Proxmox VE ask most often, grouped by theme and linked to the chapters where each topic is explained in depth. Several messages recur throughout: keep the hypervisor simple and run services in guests; use unprivileged containers for Linux services and virtual machines for Docker, Windows and anything that needs strong isolation; choose storage according to the trade-offs between simplicity, integrity and memory; never expose the management interface to the internet; and treat backups as untested until you have restored them. When a new question arises, use the method from Section 48.14 to research and ask it well, and record the answer in your lab documentation.

Chapter 49 now gives you the chance to test your knowledge across the whole book with a final assessment.
