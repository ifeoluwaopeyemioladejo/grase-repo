# Chapter 49 — Final Assessment {#ch49}

You have built HT Lab from an unused computer into a documented, secured, backed-up virtualisation server that hosts real services. This chapter gives you a structured way to prove it, to yourself, to a tutor or to an employer. It contains three sections that test different kinds of competence: multiple-choice questions check that you remember and understand the key facts, short-answer questions check that you can explain concepts and decisions in your own words, and practical tasks check that you can actually carry out the work on HT Lab and show evidence that it succeeded.

The assessment spans the whole book, from the basic ideas of Part 1 to the clustering and production topics of Part 9. A marking guide, grade bands and a final competency checklist follow the questions. The complete answer key is in Section 49.7, clearly separated from the questions so that you can attempt everything first. Copies of the key, a blank answer sheet and the marking guide are also provided in the book's companion assessment files (`07_Assessments/`).

## 49.1 About this assessment

### 49.1.1 Learning outcomes assessed

By completing this assessment you demonstrate that you can:

- explain virtualisation concepts, the architecture of Proxmox VE and the trade-offs between virtual machines (VMs) and Linux Containers (LXC);
- install, configure and update a Proxmox VE 9.x host safely;
- design and manage local, ZFS and network storage;
- create, configure, clone and maintain VMs and containers;
- design bridged and segmented networks, apply firewall rules and provide secure remote access with a virtual private network (VPN);
- host and secure real services: file sharing, Docker, a website behind a reverse proxy, a database and monitoring;
- design, run and test a backup and recovery strategy, and migrate workloads;
- monitor, troubleshoot, harden and maintain the platform;
- explain clustering, quorum, high availability (HA) and Ceph, and judge when a design is ready for production.

### 49.1.2 Prerequisites and preparation

- You have completed, or at least read, Chapters 1–45 and worked through the HT Lab exercises.
- For Section C you need access to HT Lab as built in this book: `pve01` (192.168.10.10) with its storages and guests. Tasks that need extra hardware (`pve02`, `pbs01`, a second disk pair or a managed switch) are marked and have alternatives.
- Before starting Section C, take a fresh backup of every guest and record the current state in your lab log (Chapter 4 and Chapter 45).

### 49.1.3 How to take the assessment

| Section | Content | Marks | Suggested time |
|---|---|---|---|
| A | 75 multiple-choice questions | 75 (1 each) | 90 minutes |
| B | 25 short-answer questions | 100 (4 each) | 2 hours |
| C | 20 practical tasks | 200 (10 each) | 10–15 hours over several sessions |
| | **Total** | **375** | |

Table 49.1 — Assessment structure

Attempt Sections A and B "closed book" if you want an honest measure of what you remember: no notes, no web search. Section C is "open book": you may use this book, the official Proxmox documentation and `man` pages, exactly as you would at work, but not copy someone else's completed lab. Write your answers on the blank answer sheet (`07_Assessments/answer_sheet.md`) or a copy of it.

::: warning
**Section C changes a real system.** Several tasks create storage, change firewall rules, restore guests or stop services. Before each task, read the warning boxes in the chapter it references, take a backup or snapshot of anything you will change, and keep physical console access available in case a network or firewall change locks you out. If a task needs hardware you do not have, use the alternative given or mark the task "not attempted" rather than improvising on disks that hold data.
:::

::: note
No live Proxmox lab was used to produce this assessment. The tasks and success criteria were written against the procedures in this book and the official documentation for Proxmox VE 9.x. If a GUI label in your version differs slightly from the wording here, follow the intent of the task.
:::

## 49.2 Section A — Multiple-choice questions

Choose the single best answer for each question. Each correct answer earns one mark; there is no penalty for a wrong answer. The questions are grouped by the Part of the book they come from; the chapter for each is given in the answer key.

### 49.2.1 Part 1 — Understanding Virtualisation

**1.** Which type of hypervisor runs directly on the physical hardware without a general-purpose host operating system underneath it?

- **A.** Type 2 (hosted)
- **B.** Type 1 (bare-metal)
- **C.** An emulator such as a games console emulator
- **D.** A container runtime

**2.** Which two virtualisation technologies does Proxmox VE use to run guests?

- **A.** Hyper-V and Docker
- **B.** VirtualBox and Podman
- **C.** KVM/QEMU for virtual machines and LXC for containers
- **D.** Xen and OpenVZ

**3.** What is the main architectural difference between a virtual machine and an LXC container?

- **A.** A container shares the host's kernel, whereas a VM runs its own guest kernel
- **B.** A container includes its own kernel, whereas a VM shares the host kernel
- **C.** A VM cannot run Linux
- **D.** There is no difference other than the name

**4.** Proxmox VE 9.x is based on which Debian release?

- **A.** Debian 12 "Bookworm"
- **B.** Debian 11 "Bullseye"
- **C.** Debian 13 "Trixie"
- **D.** Debian 14 "Forky"

**5.** Which processor feature must be enabled in the firmware for KVM virtual machines to run with hardware acceleration?

- **A.** AVX-512 instructions
- **B.** Error-correcting code (ECC) memory
- **C.** Intel VT-x or AMD-V
- **D.** Hyper-Threading

**6.** In HT Lab, what is the management IP address of the main Proxmox VE host pve01?

- **A.** 192.168.10.100
- **B.** 192.168.10.10
- **C.** 192.168.10.12
- **D.** 192.168.10.1

**7.** Why does HT Lab use the internal DNS domain htlab.internal?

- **A.** The .internal top-level domain is reserved for private use and will not clash with public DNS
- **B.** It makes DNS lookups faster
- **C.** Proxmox VE requires domains ending in .internal
- **D.** It is the only domain Let's Encrypt accepts

**8.** What is the main benefit of HT Lab's ID convention (VMs 100–199, containers 200–299, templates 9000+)?

- **A.** Proxmox VE refuses any other numbering
- **B.** The guest type is obvious from its ID, making inventory and documentation predictable
- **C.** Backups only work for IDs in those ranges
- **D.** It improves guest performance


### 49.2.2 Part 2 — Installing and Configuring

**9.** On which TCP port does the Proxmox VE web interface listen by default?

- **A.** 8006
- **B.** 8080
- **C.** 8007
- **D.** 443

**10.** After downloading the Proxmox VE ISO, what should you verify before writing it to a USB stick?

- **A.** The file's modification date
- **B.** Its SHA-256 checksum against the value published by Proxmox
- **C.** That the file is larger than 1 GB
- **D.** Only the file name

**11.** On Proxmox VE 9, in what format are the APT package repositories configured by default?

- **A.** deb822-style .sources files in /etc/apt/sources.list.d/
- **B.** A single one-line /etc/apt/sources.list file only
- **C.** YAML files inside /etc/pve
- **D.** JSON files under /var/lib/vz

**12.** Which repository component provides Proxmox VE updates free of charge without a subscription key?

- **A.** pve-stable-free
- **B.** pve-community
- **C.** pve-enterprise
- **D.** pve-no-subscription

**13.** Which command should you use to apply package updates on a Proxmox VE host?

- **A.** dpkg --configure -a
- **B.** apt upgrade
- **C.** apt full-upgrade
- **D.** apt autoclean

**14.** The HT Lab administrator account htadmin@pve belongs to which authentication realm?

- **A.** The Proxmox VE authentication server realm (pve)
- **B.** Microsoft Active Directory
- **C.** OpenID Connect
- **D.** Linux PAM (pam)

**15.** During installation you enter the hostname pve01.htlab.internal. What becomes the node name shown in the web interface?

- **A.** pve01
- **B.** The IP address 192.168.10.10
- **C.** htlab.internal
- **D.** pve01.htlab.internal including the domain

**16.** Where is the Proxmox cluster file system (pmxcfs), which stores guest and storage configuration, mounted?

- **A.** /var/lib/vz
- **B.** /etc/proxmox
- **C.** /srv/pve
- **D.** /etc/pve


### 49.2.3 Part 3 — Storage Management

**17.** After a default ext4 installation, which storage holds VM disks and container volumes?

- **A.** data-hdd
- **B.** local
- **C.** local-lvm
- **D.** local-zfs

**18.** Which content type can NOT be stored on an LVM-thin storage such as local-lvm?

- **A.** VM disk images
- **B.** Container root volumes
- **C.** ISO images
- **D.** Thin-provisioned VM disks

**19.** Approximately how much usable capacity does a ZFS mirror of two 2 TB disks provide?

- **A.** 2 TB
- **B.** 4 TB
- **C.** 3 TB
- **D.** 1 TB

**20.** On new Proxmox VE installations (since 8.1), what is the default limit placed on the ZFS ARC?

- **A.** 50% of physical RAM with no cap
- **B.** A fixed 4 GiB
- **C.** 10% of physical RAM, capped at 16 GiB
- **D.** The ARC is disabled by default

**21.** Why should ZFS not be placed on top of a hardware RAID volume?

- **A.** ZFS needs direct access to each disk to detect and repair errors itself
- **B.** ZFS is licensed only for single disks
- **C.** Hardware RAID controllers cannot run on Linux
- **D.** ZFS refuses to install on SSDs

**22.** Which of these is a file-level network storage type suitable for holding ISO images and backups, as nas-nfs does in HT Lab?

- **A.** iSCSI
- **B.** LVM-thin
- **C.** Ceph RBD
- **D.** NFS

**23.** Which command shows the health, layout and any errors of the ZFS pool tank?

- **A.** zfs list tank
- **B.** lsblk -f
- **C.** pvesm scan zfs
- **D.** zpool status tank

**24.** How many disk failures can a single RAID-Z2 vdev tolerate without data loss?

- **A.** 3
- **B.** 2
- **C.** 0
- **D.** 1

**25.** What does the is_mountpoint option on a directory storage do?

- **A.** Formats the disk automatically at boot
- **B.** Shares the directory over SMB
- **C.** Stops Proxmox VE writing to the empty mount directory when the external disk is not mounted
- **D.** Enables compression on the storage


### 49.2.4 Part 4 — Virtual Machines and Containers

**26.** Which disk controller is recommended for a new Debian 13 VM?

- **A.** SATA AHCI
- **B.** IDE
- **C.** LSI 53C895A
- **D.** VirtIO SCSI single

**27.** Windows Setup cannot see the VM's VirtIO disk. What do you need?

- **A.** Memory ballooning enabled
- **B.** A linked clone of the VM
- **C.** The VirtIO driver ISO (virtio-win) attached so you can load the storage driver
- **D.** A second virtual network card

**28.** Which virtual hardware does a Windows 11 VM require on Proxmox VE?

- **A.** SeaBIOS with an IDE disk
- **B.** OVMF (UEFI) firmware with an EFI disk and a virtual TPM 2.0
- **C.** PCI passthrough of a graphics card
- **D.** A privileged container

**29.** Which is a function of the QEMU guest agent?

- **A.** Allowing clean shutdowns, reporting guest IP addresses and freezing file systems for consistent backups
- **B.** Encrypting the guest's disks
- **C.** Providing a graphical desktop inside the guest
- **D.** Replacing all VirtIO drivers

**30.** What is a linked clone?

- **A.** A backup stored on another node
- **B.** A VM that shares the template's base disk and stores only its own changes
- **C.** A snapshot replicated to a NAS
- **D.** A fully independent copy of every disk block

**31.** Which command-line tool manages QEMU/KVM virtual machines?

- **A.** pvesm
- **B.** pveam
- **C.** pct
- **D.** qm

**32.** Which command-line tool lists and downloads container templates such as debian-13-standard?

- **A.** pvecm
- **B.** pct template
- **C.** qm template
- **D.** pveam

**33.** In an unprivileged container with the default mapping, root (UID 0) inside the container corresponds to which UID on the host?

- **A.** 65534
- **B.** 1000
- **C.** 0
- **D.** 100000

**34.** What is the mechanism called that makes a host directory such as /tank/shared appear inside a container?

- **A.** PCI passthrough
- **B.** A linked clone
- **C.** A bind mount point
- **D.** An overlay snapshot

**35.** Why is a snapshot not a substitute for a backup?

- **A.** Snapshots cannot be rolled back
- **B.** It lives on the same storage as the guest and depends on the original disk
- **C.** Snapshots only work for containers
- **D.** Snapshots are always larger than backups


### 49.2.5 Part 5 — Networking

**36.** What is the default Linux bridge created by the Proxmox VE installer called?

- **A.** bond0
- **B.** vmbr0
- **C.** eth0
- **D.** br-lan

**37.** Which file stores the host's network configuration on Proxmox VE?

- **A.** /etc/sysconfig/network-scripts/ifcfg-eth0
- **B.** /etc/netplan/01-netcfg.yaml
- **C.** /etc/pve/network.cfg
- **D.** /etc/network/interfaces

**38.** How many usable host addresses does a /24 IPv4 subnet such as 192.168.10.0/24 provide?

- **A.** 128
- **B.** 255
- **C.** 254
- **D.** 256

**39.** What does enabling "VLAN aware" on vmbr0 allow?

- **A.** The bridge replaces the router for inter-VLAN routing
- **B.** Each guest network card can be given a VLAN tag so traffic is kept on separate VLANs
- **C.** The bridge runs at double speed
- **D.** Traffic on the bridge is encrypted

**40.** Why can guests usually not be bridged onto a Wi-Fi interface?

- **A.** Wi-Fi is always too slow for VMs
- **B.** Wireless access points typically drop frames from MAC addresses that did not authenticate with them
- **C.** WPA3 encryption is incompatible with KVM
- **D.** Proxmox VE contains no Wi-Fi drivers

**41.** Which port and protocol does HT Lab forward to ct-wg01 for WireGuard?

- **A.** TCP 8006
- **B.** UDP 51820
- **C.** UDP 500
- **D.** TCP 1194

**42.** At which levels can rules be configured in the Proxmox VE firewall?

- **A.** Datacentre, node and guest (VM/container)
- **B.** Router, switch and host
- **C.** Input and output chains only, with no levels
- **D.** Node only

**43.** What should you do before enabling the firewall at datacentre level?

- **A.** Create rules allowing port 8006 and SSH from your management networks and keep console access available
- **B.** Disable vmbr0
- **C.** Reboot the host
- **D.** Delete all existing guest rules

**44.** What is the recommended way to administer HT Lab's Proxmox VE host from outside the building?

- **A.** Use Telnet to the host
- **B.** Forward port 8006 on the router
- **C.** Publish the web interface through Traefik
- **D.** Connect through the WireGuard VPN and then open the web interface on its LAN address

**45.** What characterises the bridge vmbr1 in HT Lab?

- **A.** It connects directly to the internet router
- **B.** It is a bond of eno1 and eno2
- **C.** It is the bridge carrying the management IP 192.168.10.10
- **D.** It has no physical port, forming an isolated network for testing and restore checks


### 49.2.6 Part 6 — Hosting Real Services

**46.** Which protocol does Samba implement for sharing files with Windows clients?

- **A.** iSCSI
- **B.** NFS
- **C.** SMB (Server Message Block)
- **D.** FTP

**47.** Where does this book (and the Proxmox documentation) recommend running Docker?

- **A.** On the Proxmox Backup Server
- **B.** Directly on the Proxmox VE host
- **C.** In a privileged container on the host
- **D.** Inside a virtual machine, such as vm-docker01

**48.** What is the purpose of a Docker Compose file (compose.yaml)?

- **A.** To configure Proxmox VE backups
- **B.** To define Proxmox firewall rules
- **C.** To compile the Linux kernel
- **D.** To declare an application's services, networks and volumes so they can be started together

**49.** What does Traefik do in HT Lab?

- **A.** Stores the PostgreSQL database
- **B.** Replaces the Proxmox VE hypervisor
- **C.** Acts as a reverse proxy, routing requests by host name to backends and obtaining TLS certificates
- **D.** Provides the WireGuard VPN

**50.** For Let's Encrypt's HTTP-01 challenge to succeed, what must be true?

- **A.** Port 8006 must be open to the internet
- **B.** PostgreSQL port 5432 must be forwarded
- **C.** The domain must resolve to your public IP and port 80 must reach the reverse proxy
- **D.** SSH must be reachable on port 22

**51.** What is PostgreSQL's default TCP port?

- **A.** 5432
- **B.** 3306
- **C.** 27017
- **D.** 1433

**52.** Which tool does HT Lab use nightly to make logical backups of the htapp database?

- **A.** pg_dump
- **B.** tar
- **C.** vzdump
- **D.** rsync

**53.** What role does Uptime Kuma play in HT Lab?

- **A.** It monitors service availability and sends alerts when checks fail
- **B.** It provides DNS for htlab.internal
- **C.** It backs up containers
- **D.** It is the reverse proxy


### 49.2.7 Part 7 — Backup, Recovery and Migration

**54.** What does the 3-2-1 backup rule recommend?

- **A.** Three backups per day, two per week, one per month
- **B.** Backing up three guests at a time
- **C.** Three disks, two servers, one cloud account
- **D.** Three copies of data, on two different media, with one copy off-site

**55.** Which vzdump backup mode normally causes the least guest downtime?

- **A.** Snapshot
- **B.** Shutdown
- **C.** Suspend
- **D.** Stop

**56.** On which TCP port does the Proxmox Backup Server web interface listen by default?

- **A.** 9000
- **B.** 8006
- **C.** 8007
- **D.** 8443

**57.** Which Proxmox Backup Server feature stores repeated data chunks only once?

- **A.** RAID-Z
- **B.** TRIM/discard
- **C.** Deduplication
- **D.** Thin provisioning

**58.** What does recovery point objective (RPO) describe?

- **A.** The maximum acceptable amount of data loss, measured as time since the last good copy
- **B.** The number of backups retained
- **C.** The order in which guests start
- **D.** The time taken to restore service

**59.** How does HT Lab perform its monthly restore test safely?

- **A.** Restore to a 9xxx ID (e.g. 9201) attached to the isolated bridge vmbr1
- **B.** Restore only on the production network
- **C.** Restore over the live guest with the same ID
- **D.** It skips restore tests if backups report OK

**60.** Which rsync option deletes files on the destination that no longer exist on the source, and therefore needs a warning box?

- **A.** --progress
- **B.** --delete
- **C.** -z
- **D.** -a

**61.** How does Proxmox VE migrate an LXC container between cluster nodes?

- **A.** Only if Ceph is installed
- **B.** In restart mode: the container is stopped, moved and started on the target
- **C.** Live, with no interruption, like a VM
- **D.** It cannot migrate containers at all

**62.** Which built-in Proxmox VE feature imports virtual machines directly from a VMware ESXi host?

- **A.** The pveam tool
- **B.** The import wizard using an ESXi-type storage
- **C.** Ceph RBD mirroring
- **D.** Corosync QDevice


### 49.2.8 Part 8 — Performance, Security and Maintenance

**63.** A host graph shows high "IO delay". What does this indicate?

- **A.** Packets are being lost on the network
- **B.** A memory leak in a guest
- **C.** The firewall is dropping traffic
- **D.** CPUs are spending time waiting for storage input/output to complete

**64.** Which VM CPU type exposes all the host processor's features but can prevent live migration to nodes with different CPUs?

- **A.** host
- **B.** x86-64-v2-AES
- **C.** kvm64
- **D.** qemu64

**65.** What is memory ballooning?

- **A.** Pinning vCPUs to specific cores
- **B.** Compressing VM disks to save space
- **C.** Combining two network ports
- **D.** A mechanism that lets the host reclaim or return memory to a VM dynamically through a guest driver

**66.** Which second factors can Proxmox VE users register?

- **A.** Email links only
- **B.** SMS codes only
- **C.** TOTP authenticator apps, WebAuthn security keys and recovery keys
- **D.** No second factors are supported

**67.** Which script should you run on each Proxmox VE 8 node before upgrading to version 9?

- **A.** apt check-major
- **B.** pvecm upgrade
- **C.** pveupgrade-check
- **D.** pve8to9

**68.** What does the principle of least privilege mean when assigning Proxmox VE permissions?

- **A.** Make every user an Administrator for simplicity
- **B.** Share the root password with trusted staff
- **C.** Disable the task log to protect privacy
- **D.** Give each user or token only the permissions needed for its task, on the narrowest path

**69.** In which format is a Proxmox VE API token identifier written?

- **A.** token:user@realm
- **B.** user#token@realm
- **C.** user@realm!tokenid
- **D.** realm/user/token

**70.** A VM is left "locked" after an interrupted backup and no task is still running. Which command removes the stale lock?

- **A.** qm reset <vmid>
- **B.** qm unlock <vmid>
- **C.** pct destroy <vmid>
- **D.** rm -rf /etc/pve/qemu-server


### 49.2.9 Part 9 — Clustering and Business Deployment

**71.** In a three-node cluster where each node has one vote, how many votes are needed for quorum?

- **A.** 3
- **B.** 2
- **C.** 4
- **D.** 1

**72.** What is the purpose of a Corosync QDevice in a two-node cluster?

- **A.** To store shared VM disks
- **B.** To provide an external tie-breaking vote so one node can keep quorum if the other fails
- **C.** To provide VPN access between nodes
- **D.** To back up the cluster

**73.** How does Proxmox VE high availability ensure a failed node is not still running a guest before restarting it elsewhere?

- **A.** It uses no fencing at all
- **B.** Watchdog-based self-fencing: a node that loses quorum is reset by its watchdog
- **C.** It requires manual approval from an administrator
- **D.** It deletes the guest from the failed node's disks

**74.** What is the recommended minimum number of nodes for a Ceph cluster in Proxmox VE?

- **A.** 1
- **B.** 5
- **C.** 3
- **D.** 2

**75.** What does ZFS storage replication between nodes provide?

- **A.** Scheduled copies of guest disks to other nodes, allowing fast migration and HA with possible loss of changes since the last run
- **B.** Deduplication of guest disks
- **C.** Real-time synchronous mirroring with guaranteed zero data loss
- **D.** Off-site backups to a cloud provider


## 49.3 Section B — Short-answer questions

Answer each question in roughly 50–120 words. Each question is worth four marks. Marks are awarded for the key points listed in the answer key (Section 49.7.2); clear, accurate explanations in your own words score better than memorised phrases. Where a question asks you to apply ideas to HT Lab, use the HT Lab names and addresses.

**B1.** Explain the difference between a Type 1 and a Type 2 hypervisor and state which type Proxmox VE is. Give one reason why this matters for a server. *(Chapter 1)*

**B2.** HT Lab runs Samba, PostgreSQL and WireGuard in containers, but Docker and Windows in virtual machines. Justify this split with at least two reasons. *(Chapters 16, 25)*

**B3.** Describe the steps you would take immediately after installing Proxmox VE on `pve01`, in a sensible order, before creating any guests. *(Chapter 8)*

**B4.** Explain what the "No valid subscription" message means, what it does and does not affect, and the difference between the `pve-enterprise` and `pve-no-subscription` repositories. *(Chapters 2, 8)*

**B5.** Compare LVM-thin and ZFS as storage for VM disks, giving two advantages of each. *(Chapters 9, 11)*

**B6.** What is thin provisioning, what risk does it introduce, and how do you reduce that risk? *(Chapters 9, 10)*

**B7.** Explain why an unprivileged container might receive "Permission denied" when writing to a bind-mounted host directory, and describe one correct fix. *(Chapter 18)*

**B8.** What is cloud-init and how does HT Lab's template `tpl-debian13` (ID 9000) use it to speed up deployment? *(Chapter 15)*

**B9.** Describe what the QEMU guest agent does and the two places where it must be enabled. *(Chapter 13)*

**B10.** Explain the role of a Linux bridge such as `vmbr0` and how a guest's traffic reaches the physical network. *(Chapter 20)*

**B11.** HT Lab's optional segmentation design uses VLANs 10, 20, 30 and 60. Explain what a VLAN is and why placing the internet-facing reverse proxy in a DMZ VLAN improves security. *(Chapter 21)*

**B12.** You are about to enable the Proxmox VE firewall at datacentre level. Describe the risk and the precautions you take. *(Chapter 22)*

**B13.** Explain why HT Lab never forwards port 8006 and describe how an administrator reaches the web interface from outside. *(Chapters 23, 38)*

**B14.** Describe how Traefik obtains a certificate for `www.example.com` and how HT Lab prevents `status.example.com` from being reached by the public. *(Chapter 27)*

**B15.** Why does HT Lab take nightly `pg_dump` backups of the `htapp` database in addition to backing up the whole `ct-db01` container? *(Chapters 28, 30)*

**B16.** State the 3-2-1 backup rule and show how HT Lab's backup schedule satisfies each part. *(Chapters 30–32)*

**B17.** Define recovery point objective (RPO) and recovery time objective (RTO), and give one HT Lab design decision that affects each. *(Chapter 30)*

**B18.** List four advantages of Proxmox Backup Server over writing vzdump archives to a NAS share. *(Chapter 32)*

**B19.** Outline the method HT Lab uses to migrate a 1.2 TB file share from `pve-old` to `pve01` with minimal downtime. *(Chapter 34)*

**B20.** A VM feels slow. Describe how you would identify whether CPU, memory, disk or network is the bottleneck, naming at least one indicator for each. *(Chapters 36, 37)*

**B21.** List four measures from Chapter 38 that harden HT Lab's Proxmox VE host and explain briefly why each helps. *(Chapter 38)*

**B22.** Explain why `apt full-upgrade` is used rather than `apt upgrade` on Proxmox VE, and describe a safe routine for applying updates. *(Chapter 39)*

**B23.** Explain quorum in a Proxmox VE cluster, why a two-node cluster is fragile, and how a QDevice helps. *(Chapter 41)*

**B24.** Describe what happens, step by step, when a node running HA-managed guests suddenly loses power. *(Chapter 42)*

**B25.** A small business asks whether HT Lab's design is ready for production. Give five things you would check or add before agreeing. *(Chapters 44, 45)*

## 49.4 Section C — Practical assessment tasks

Each practical task is based on HT Lab and is worth ten marks. For each task, record your evidence in your lab log: commands used, screenshots of key screens, configuration excerpts (with secrets removed) and the result of each success check. The marks for each task are split as follows: **4 marks** for completing the configuration correctly, **4 marks** for meeting every success criterion with evidence, and **2 marks** for safe practice and documentation (backup or snapshot taken first, warnings respected, change recorded). Section 49.7.3 gives assessor notes for each task.

::: tip
Work through the tasks in order; later tasks rely on earlier ones, just as the book's chapters do. If you have already built a component during the book, you may demonstrate the existing configuration rather than rebuilding it, provided you can explain every setting.
:::

### 49.4.1 Task C1 — Host baseline and repositories (Chapters 6–8)

Document the baseline of `pve01` and make sure it is correctly updated.

- Record the output of `pveversion` and the running kernel (`uname -r`).
- Show that exactly one appropriate Proxmox VE repository is enabled for your subscription status and that no enterprise repository returns errors.
- Apply all pending updates using the correct method and reboot if a new kernel was installed.

**Success criteria:** `apt update` completes with no errors; `pveversion` shows a 9.x version; the Repositories panel shows no warnings about missing or unsupported repositories; the lab log records the date, versions and whether a reboot occurred.

### 49.4.2 Task C2 — Administrative accounts and least privilege (Chapters 8, 38)

- Confirm `htadmin@pve` exists with the Administrator role on `/` and at least one second factor (TOTP) plus recovery keys.
- Create a new group `vm100-users` (do not reuse Chapter 38's `operators` group, which already has wider permissions) and a user `operator1@pve` in it. Grant the group the `PVEVMUser` role on `/vms/100` only.
- Log in as `operator1@pve` and confirm the user can open the console of VM 100 but cannot see or change any other guest or the host settings.

**Success criteria:** login as `htadmin@pve` prompts for a second factor; `operator1@pve` sees only VM 100; an attempt to change VM 100's hardware is refused; the permissions are listed in Datacenter → Permissions with the correct path.

### 49.4.3 Task C3 — Directory storage on a second disk (Chapter 10)

Create or demonstrate the `data-hdd` Directory storage mounted at `/mnt/data-hdd` with content types "VZDump backup file" and "ISO image".

::: warning
**Destructive operation.** Initialising and formatting a disk erases everything on it. Check the disk's model and serial number under the node's Disks view and with `lsblk -o NAME,SIZE,MODEL,SERIAL` before wiping. If you already created `data-hdd` in Chapter 10, demonstrate it instead of recreating it. Recovery from a wrong wipe is only possible from backups.
:::

**Success criteria:** `pvesm status` shows `data-hdd` as active; the mount is defined by UUID or by a systemd mount unit created by Proxmox VE; `is_mountpoint` is set, so that unmounting the disk causes the storage to show as unavailable rather than writing to the root file system; an ISO image is visible on the storage.

### 49.4.4 Task C4 — ZFS mirror and dataset (Chapter 11) *(requires two spare disks)*

Create or demonstrate the mirrored pool `tank`, the storage `tank-zfs`, and a dataset `tank/shared` for file data.

::: warning
**Destructive operation.** Creating a pool erases both disks. Verify each disk by serial number first. If you lack spare disks, complete this task inside a nested Proxmox VE VM with two small virtual disks (Chapter 41 explains nested labs) and state this in your evidence.
:::

**Success criteria:** `zpool status tank` shows a `mirror-0` vdev with two ONLINE disks and no errors; `zfs list` shows `tank/shared`; `tank-zfs` appears in Datacenter → Storage with content "Disk image, Container"; you can state the ARC limit in effect (from `/etc/modprobe.d/zfs.conf` or `arc_summary`); a manual scrub completes with zero errors.

### 49.4.5 Task C5 — Network storage (Chapter 12) *(requires nas01 or another NFS server)*

Add `nas-nfs` (export `nas01:/srv/nfs/proxmox`) with content types for backups and ISO images.

**Success criteria:** `pvesm status` shows `nas-nfs` active; a test file written by a backup or ISO upload appears on the NAS; you can explain what happens to scheduled backups if the NAS is offline; the NAS export is restricted to the management subnet rather than open to all hosts.

### 49.4.6 Task C6 — Build a Linux VM to specification (Chapter 13)

Build, or demonstrate, `vm-debian01` (ID 100): 2 vCPUs, 2 GB RAM, 32 GB disk on `local-lvm` using VirtIO SCSI single with Discard enabled, VirtIO network on `vmbr0`, static IP 192.168.10.100/24, gateway 192.168.10.1, QEMU guest agent enabled and running.

**Success criteria:** `qm config 100` shows the required settings; the Summary panel displays the guest's IP address (proving the agent works); from `admin-pc`, `ssh htadmin@192.168.10.100` succeeds; a clean shutdown from the GUI completes within one minute.

### 49.4.7 Task C7 — Template and cloud-init clone (Chapter 15)

Using `tpl-debian13` (ID 9000), create a full clone with ID 199 and name `vm-clonetest`, set its cloud-init user to `htadmin`, add your SSH public key and assign IP 192.168.10.199/24 (outside the DHCP pool), then boot it.

**Success criteria:** the clone boots and is reachable by SSH key only at 192.168.10.199; its hostname is `vm-clonetest`; you can explain the difference between this full clone and a linked clone; after verification you delete VM 199 and record the deletion (the warning in Chapter 15 about `qm destroy` applies: double-check the ID before confirming).

### 49.4.8 Task C8 — Unprivileged container (Chapter 17)

Create, or demonstrate, `ct-debian01` (ID 200): unprivileged, `debian-13-standard` template, 1 core, 512 MB RAM, 8 GB root disk, static IP 192.168.10.200/24, start at boot enabled.

**Success criteria:** `pct config 200` shows `unprivileged: 1` and the stated resources; the container is reachable on the network; inside the container, `ps -o user,pid,cmd -p 1` shows root, while on the host the same process appears as UID 100000 (use `ps -o uid,pid,cmd` and identify it); you can explain why that difference improves security.

### 49.4.9 Task C9 — Bind mount and ID mapping (Chapter 18)

Ensure `ct-files01` (ID 201) has `mp0` bind-mounting the host directory (for example `/tank/shared`) at `/srv/samba/shared`, with ownership set so that the container's Samba user can write.

**Success criteria:** `pct config 201` shows the `mp0` line; inside the container, the Samba user can create and delete a test file in `/srv/samba/shared`; on the host, the same file shows the shifted owner (for example 101000); no directory has mode 777.

### 49.4.10 Task C10 — Snapshot, change and rollback (Chapter 15)

On `vm-debian01`, take a snapshot named `pre-change` including RAM state if possible, make a deliberate change inside the guest (for example install a package and create a marker file), then roll back.

**Success criteria:** the snapshot appears in the Snapshots panel; after rollback, the marker file and package are absent; you delete the snapshot afterwards; your log explains why the snapshot was not kept long-term.

### 49.4.11 Task C11 — Isolated bridge and optional VLAN (Chapters 20, 21)

Demonstrate `vmbr1` with no physical port. Attach a temporary second network card of `vm-debian01` to `vmbr1` with address 10.99.0.100/24 and show that it cannot reach 192.168.10.0/24 through that interface. *Optional (managed switch required):* demonstrate a guest on VLAN 30 that can reach the internet but not 192.168.10.10.

**Success criteria:** `/etc/network/interfaces` shows `vmbr1` with `bridge-ports none`; a ping from 10.99.0.100 to another host on `vmbr1` succeeds while traffic to the management network does not traverse `vmbr1`; the temporary NIC is removed afterwards. For the VLAN option, the guest's NIC shows `tag=30` and access tests behave as designed.

### 49.4.12 Task C12 — Proxmox VE firewall (Chapter 22)

Enable the firewall at datacentre level with rules that allow TCP 8006 and TCP 22 to `pve01` from 192.168.10.0/24 and 10.10.10.0/24 only. Enable the guest firewall on `ct-db01` so that only `vm-docker01` (192.168.10.110) and the management subnet may reach TCP 5432.

::: warning
**Lock-out risk.** Create and double-check the allow rules before enabling the datacentre firewall, keep a console session open, and know how to disable the firewall from the console (`pve-firewall stop`, then correct the rules in `/etc/pve/firewall/cluster.fw`). Recovery steps are in Chapter 22.
:::

**Success criteria:** the web interface and SSH remain reachable from `admin-pc`; `pve-firewall status` reports the firewall enabled and running; a connection to port 5432 on 192.168.10.202 from a host that is not allowed (for example `vm-debian01`) times out, while `vm-docker01` connects successfully.

### 49.4.13 Task C13 — WireGuard remote administration (Chapter 23)

From the admin laptop configured as peer 10.10.10.2, connect to `ct-wg01` from an external network (for example a mobile hotspot) and open `https://192.168.10.10:8006`.

**Success criteria:** `wg show` on `ct-wg01` shows a recent handshake from the laptop's peer; the laptop reaches 192.168.10.10:8006 and 192.168.10.201 over the tunnel; general internet traffic does not use the tunnel (split tunnel, `AllowedIPs = 10.10.10.0/24, 192.168.10.0/24`); port 8006 is confirmed closed on the public address 203.0.113.10 (or your real public address) from outside.

### 49.4.14 Task C14 — Samba file service (Chapter 24)

From `admin-pc`, connect to the `shared` share on `ct-files01` (`\\192.168.10.201\shared` on Windows, `smb://192.168.10.201/shared` on macOS or Linux) as an authorised Samba user.

**Success criteria:** the authorised user can read and write; an anonymous or unauthorised user is refused; the Samba configuration shows a restricted `valid users` (or equivalent group) line; SMB1 is not enabled.

### 49.4.15 Task C15 — Docker and Compose (Chapter 25)

On `vm-docker01` (ID 110), show Docker Engine and the Compose plugin installed from Docker's official repository, and a Compose project running the static website container.

**Success criteria:** `docker version` and `docker compose version` return client and server details; `docker compose ps` in the project directory shows the services as running; the Compose file stores no secrets in plain text (secrets use an `.env` file excluded from shared copies or Docker secrets); the containers restart automatically after a VM reboot.

### 49.4.16 Task C16 — Reverse proxy, TLS and access restriction (Chapters 26, 27)

Demonstrate Traefik v3 routing `www.example.com` to the website and `status.example.com` to Uptime Kuma with valid certificates. If you do not own a public domain, use your own domain in place of `example.com`, or use Traefik's default self-signed certificate with local name resolution on `admin-pc`, and state which you used.

**Success criteria:** `https://www.example.com` (or your substitute) loads with HTTPS; HTTP redirects to HTTPS; `status.example.com` is reachable from the LAN or VPN but refused (HTTP 403) from an address outside the allow list; Traefik's dashboard is not publicly exposed; the router forwards only ports 80 and 443 to 192.168.10.110.

### 49.4.17 Task C17 — Database service and logical backup (Chapter 28)

On `ct-db01` (ID 202), show the `htapp` database owned by `htapp_user`, the nightly `pg_dump` job (00:30) writing to `/var/backups/postgresql`, and a test restore of the latest dump into a temporary database `htapp_restoretest`.

**Success criteria:** `psql -l` lists `htapp`; the scheduled job is visible (cron entry or systemd timer) and its latest dump file is less than 24 hours old; the restore into `htapp_restoretest` completes and a row count of a sample table matches the live database; the temporary database is dropped afterwards; PostgreSQL listens only on the addresses required.

### 49.4.18 Task C18 — Scheduled backups to Proxmox Backup Server (Chapters 31, 32) *(requires pbs01)*

Show the daily 01:00 backup job of all guests to `pbs01-store1` in snapshot mode with retention keep-daily 7, keep-weekly 4, keep-monthly 6, and a verification job on the PBS datastore. Run the job once manually.

**Success criteria:** the job completes with status OK for every guest; the PBS datastore shows the new snapshots; Proxmox VE authenticates to PBS with a dedicated user or API token rather than `root@pam`; the notification for the job reaches `alerts@example.com` (or your test mailbox). *Alternative without pbs01:* configure the same schedule and retention to `nas-nfs` or `data-hdd` and explain what PBS would add.

### 49.4.19 Task C19 — Restore test and file-level restore (Chapters 31, 32)

Restore the latest backup of `ct-files01` as ID 9201, change its network to `vmbr1` before starting it, and verify the data. Then restore one individual file from the same backup using file restore (PBS) or by extracting it from the archive.

::: warning
**Avoid overwriting the live guest.** Restore to a new ID (9201), never to 201, and attach the restored copy to `vmbr1` before its first start so that it cannot take over 192.168.10.201. Destroy 9201 only after double-checking the ID.
:::

**Success criteria:** 9201 starts on `vmbr1` without IP conflict; a sample of files matches the live share (for example by comparing checksums of three files); the single-file restore produces the expected file; the test, its date and result are recorded; 9201 is removed afterwards.

### 49.4.20 Task C20 — Health check, maintenance and recovery runbook (Chapters 37, 39, 45)

Produce a one-page monthly health report for HT Lab and a recovery runbook for the loss of `pve01`.

- Health report: storage usage for every storage (`pvesm status`), `zpool status`, SMART health and wear of every disk, last successful backup per guest, pending updates, certificate expiry dates, and any warnings in `journalctl -p warning` since the last report.
- Send a test notification to `alerts@example.com` from Datacenter → Notifications.
- Runbook: the ordered steps to rebuild `pve01` on new hardware and restore all services, with the information needed at each step (IP addresses, storage IDs, backup locations, credentials vault location).

**Success criteria:** every item in the health report is filled with real values from your lab and dated; the test notification is received; the runbook is specific enough that another administrator could follow it, references HT Lab names and IDs, and identifies the order in which services are restored (for example, `ct-wg01` and `ct-db01` before applications). *Optional extension (requires pve02 and pve03):* demonstrate a three-node cluster with `pvecm status` showing quorum and migrate `vm-debian01` between nodes.

## 49.5 Marking guide

### 49.5.1 Points and weighting

| Section | Marks available | Weight in final score | How marked |
|---|---|---|---|
| A — Multiple choice | 75 | 20% | 1 mark per correct answer |
| B — Short answer | 100 | 30% | 4 marks per question, one per key point (Section 49.7.2) |
| C — Practical | 200 | 50% | 10 marks per task: 4 configuration, 4 success evidence, 2 safety and documentation |

Table 49.2 — Marks and weighting

Calculate your weighted score as follows:

```text
Final % = (A / 75 × 20) + (B / 100 × 30) + (C / 200 × 50)
```

The practical section carries half the weight because the book's purpose is to make you capable of building and running a real server. A reader who can recite facts but cannot restore a backup has not yet met that purpose.

### 49.5.2 Grade bands

| Grade | Final weighted score | Additional conditions |
|---|---|---|
| Distinction | 85% and above | At least 70% in each section; Tasks C12, C18 (or its alternative) and C19 fully met |
| Merit | 70–84% | At least 60% in each section; Task C19 fully met |
| Pass | 55–69% | At least 50% in each section; at least 14 practical tasks attempted with evidence |
| Not yet competent | Below 55%, or any section below 50% | Review the chapters indicated by your weakest answers and retake |

Table 49.3 — Grade bands

::: note
The restore test (Task C19) is a condition for Merit and Distinction because a backup strategy that has never been tested cannot be trusted. Chapter 30 explains why.
:::

### 49.5.3 Marking short answers

Each short-answer question lists four key points in the answer key. Award one mark for each point that is present and correct, even if expressed differently. Do not award marks for points that are stated but contradicted elsewhere in the answer, and do not give extra marks for length. Where an answer contains a dangerous recommendation (for example forwarding port 8006 to the internet, or using `chmod 777` to fix permissions), deduct one mark, to a minimum of zero for that question.

### 49.5.4 Marking practical tasks

| Component | 0 marks | Partial | Full |
|---|---|---|---|
| Configuration (4) | Not attempted or wrong | Mostly correct, one or two settings differ from specification (2) | All settings as specified (4) |
| Success evidence (4) | No evidence | Some criteria evidenced (1–3) | Every criterion evidenced with commands, output or screenshots (4) |
| Safety and documentation (2) | No backup/snapshot, no log entry | Either precaution or documentation present (1) | Precaution taken and change logged with date and result (2) |

Table 49.4 — Practical task rubric

If you are assessing yourself, be strict: if you cannot show evidence, award the mark as not achieved. If a tutor is assessing you, they may ask you to demonstrate any task live or to explain any setting.

### 49.5.5 Retakes and self-study

If you do not reach the grade you want, list every question and task where you lost marks, map each to its chapter, and revisit those chapters' exercises and verification checklists. Retake Section A and B after at least a week, without looking at your previous answers. For Section C, re-demonstrate only the tasks that were not fully met.

## 49.6 Final competency checklist

Use this checklist as a summary of your capability after completing the book. Tick an item only when you can do it without step-by-step instructions, or explain it clearly to someone else.

**Foundations and installation**

- [ ] I can explain Type 1 and Type 2 hypervisors, VMs versus containers, and the Proxmox VE architecture.
- [ ] I can plan hardware, addresses and names for a new virtualisation host.
- [ ] I can install Proxmox VE 9.x, choose a suitable boot file system and verify the ISO checksum.
- [ ] I can configure repositories correctly and apply updates safely with `apt full-upgrade`.

**Storage**

- [ ] I can explain the storages `local`, `local-lvm`, Directory, ZFS, NFS, SMB and PBS and their content types.
- [ ] I can create a ZFS mirror, check its health, scrub it and replace a failed disk.
- [ ] I can monitor disk space, thin-pool usage and SSD wear.

**Guests**

- [ ] I can create Linux and Windows VMs with appropriate VirtIO settings and the guest agent.
- [ ] I can create templates, use cloud-init and choose between full and linked clones.
- [ ] I can create unprivileged containers and configure bind mounts with correct ID mapping.
- [ ] I can use snapshots safely and explain why they are not backups.

**Networking and security**

- [ ] I can configure bridges, an isolated bridge and VLAN-aware networking.
- [ ] I can configure the Proxmox VE firewall without locking myself out.
- [ ] I can provide remote access through WireGuard and never expose port 8006.
- [ ] I can create users, groups, roles, API tokens and two-factor authentication following least privilege.

**Services**

- [ ] I can run Samba, Docker with Compose, a website behind Traefik with TLS, and PostgreSQL in appropriate guests.
- [ ] I can restrict services to the networks that need them and monitor their availability.

**Backup, recovery and migration**

- [ ] I can design a 3-2-1 backup strategy with defined RPO and RTO.
- [ ] I can configure scheduled backups to Proxmox Backup Server and a second location with retention.
- [ ] I can perform and document a restore test, including file-level restore.
- [ ] I can migrate guests between hosts and import VMs from another hypervisor.

**Operations and scale**

- [ ] I can troubleshoot using task logs, the journal and resource graphs, and recover from common failures.
- [ ] I can maintain the host on a schedule and perform a major-version upgrade using the official checklist.
- [ ] I can explain clustering, quorum, QDevices, HA fencing, storage replication and Ceph requirements.
- [ ] I can review a design for production readiness and document it so others can operate it.

When you can tick every item, you are ready for the next steps described in Chapter 50.

## 49.7 Answer Key

::: note
**Stop here if you have not yet attempted Sections A–C.** The answer key follows. It is also provided separately as `07_Assessments/final_assessment_answer_key.md` so that a tutor can keep it apart from the questions.
:::

### 49.7.1 Section A — Multiple-choice answers

Table 49.6 gives the quick-reference grid; the tables after it give a one-line rationale and the chapter to revisit for each question.

| Q | Ans | Q | Ans | Q | Ans | Q | Ans | Q | Ans |
|---|---|---|---|---|---|---|---|---|---|
| 1 | B | 16 | D | 31 | D | 46 | C | 61 | B |
| 2 | C | 17 | C | 32 | D | 47 | D | 62 | B |
| 3 | A | 18 | C | 33 | D | 48 | D | 63 | D |
| 4 | C | 19 | A | 34 | C | 49 | C | 64 | A |
| 5 | C | 20 | C | 35 | B | 50 | C | 65 | D |
| 6 | B | 21 | A | 36 | B | 51 | A | 66 | C |
| 7 | A | 22 | D | 37 | D | 52 | A | 67 | D |
| 8 | B | 23 | D | 38 | C | 53 | A | 68 | D |
| 9 | A | 24 | B | 39 | B | 54 | D | 69 | C |
| 10 | B | 25 | C | 40 | B | 55 | A | 70 | B |
| 11 | A | 26 | D | 41 | B | 56 | C | 71 | B |
| 12 | D | 27 | C | 42 | A | 57 | C | 72 | B |
| 13 | C | 28 | B | 43 | A | 58 | A | 73 | B |
| 14 | A | 29 | A | 44 | D | 59 | A | 74 | C |
| 15 | A | 30 | B | 45 | D | 60 | B | 75 | A |

Table 49.6 — Section A answer grid

**Part 1 — Understanding Virtualisation**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 1 | B | Type 1 hypervisors such as KVM in Proxmox VE run on the hardware; Type 2 run as applications on a host OS. | 1 |
| 2 | C | Proxmox VE runs VMs with KVM/QEMU and system containers with LXC. | 2 |
| 3 | A | LXC containers use the host kernel with namespaces/cgroups; VMs boot their own kernel on virtual hardware. | 1, 16 |
| 4 | C | Proxmox VE 9 is built on Debian 13 Trixie (PVE 8 used Bookworm). | 2 |
| 5 | C | KVM requires hardware virtualisation extensions (VT-x/AMD-V). | 3 |
| 6 | B | The lab specification assigns pve01 192.168.10.10; .1 is the router, .12 is pbs01, .100 is vm-debian01. | 4 |
| 7 | A | .internal is reserved for private networks; .local is used by multicast DNS. | 4 |
| 8 | B | The ranges are an organisational convention, not a technical requirement. | 4 |

**Part 2 — Installing and Configuring**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 9 | A | pveproxy serves the GUI/API on HTTPS port 8006; 8007 is Proxmox Backup Server. | 7 |
| 10 | B | Checksums detect corrupted or tampered downloads. | 5 |
| 11 | A | PVE 9 / Debian 13 use deb822 .sources files, e.g. proxmox.sources. | 8 |
| 12 | D | pve-no-subscription is free; pve-enterprise requires a valid subscription. | 8 |
| 13 | C | Proxmox requires full-upgrade (dist-upgrade) so new dependencies are installed; plain upgrade can hold them back. | 8, 39 |
| 14 | A | The suffix @pve denotes the built-in Proxmox VE realm; root@pam uses Linux PAM. | 8 |
| 15 | A | The first label of the FQDN is the node name; the rest is the DNS domain. | 6 |
| 16 | D | pmxcfs is mounted at /etc/pve and replicated across cluster nodes. | 2, 41 |

**Part 3 — Storage Management**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 17 | C | local-lvm is the LVM-thin pool for block content; local is a directory for files such as ISOs. | 9 |
| 18 | C | LVM-thin holds block volumes only; ISO images need file-based (directory/NFS/SMB) storage. | 9 |
| 19 | A | A two-way mirror stores a full copy on each disk, so usable space equals one disk. | 11 |
| 20 | C | The installer writes a 10%/16 GiB limit to /etc/modprobe.d/zfs.conf (official ZFS on Linux docs). | 11 |
| 21 | A | ZFS's checksums and self-healing require it to manage redundancy; use HBA/IT mode instead. | 9, 11 |
| 22 | D | NFS shares files; iSCSI and RBD present block devices; LVM-thin is local block storage. | 12 |
| 23 | D | zpool status reports vdev state, errors and resilver/scrub progress. | 11 |
| 24 | B | RAID-Z1/Z2/Z3 tolerate 1/2/3 failed disks per vdev respectively. | 11 |
| 25 | C | With is_mountpoint set, the storage is marked offline if nothing is mounted, protecting the root file system. | 10, 31 |

**Part 4 — Virtual Machines and Containers**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 26 | D | VirtIO SCSI single (with IO thread) gives paravirtualised performance and supports discard. | 13 |
| 27 | C | Windows lacks VirtIO storage drivers; load them from the virtio-win ISO during setup. | 14 |
| 28 | B | Windows 11 requires UEFI and TPM 2.0, both provided virtually by Proxmox VE. | 14 |
| 29 | A | The agent communicates over a virtio-serial channel for shutdown, IP info and fs-freeze/thaw. | 13 |
| 30 | B | Linked clones depend on the template's base image; full clones copy everything. | 15 |
| 31 | D | qm manages VMs; pct containers; pvesm storage; pveam appliance templates. | 15 |
| 32 | D | pveam (Proxmox VE Appliance Manager) handles template lists and downloads. | 17 |
| 33 | D | Default unprivileged mapping shifts container IDs 0–65535 to host 100000–165535. | 16, 18 |
| 34 | C | Bind mount points (mpX with a host path) expose host directories to a container. | 18 |
| 35 | B | If the underlying storage fails, its snapshots are lost too; backups are independent copies. | 15, 30 |

**Part 5 — Networking**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 36 | B | The installer creates vmbr0 attached to the chosen physical NIC. | 20 |
| 37 | D | Proxmox VE uses ifupdown2 with /etc/network/interfaces. | 20 |
| 38 | C | 256 addresses minus the network and broadcast addresses gives 254. | 19 |
| 39 | B | A VLAN-aware bridge handles 802.1Q tags per guest NIC; routing still happens elsewhere. | 21 |
| 40 | B | 802.11 client mode generally allows only the authenticated station's MAC, so bridged guest frames are dropped. | 20 |
| 41 | B | WireGuard uses UDP; 51820 is the conventional port used in HT Lab. | 23 |
| 42 | A | The Proxmox VE firewall is hierarchical: cluster/datacentre, host and guest. | 22 |
| 43 | A | Enabling with a DROP input policy can lock you out unless access rules exist first. | 22 |
| 44 | D | The management plane is never exposed; administrators authenticate to the VPN first. | 23, 38 |
| 45 | D | vmbr1 has no bridge-ports and uses 10.99.0.0/24 for isolated lab use. | 20 |

**Part 6 — Hosting Real Services**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 46 | C | Samba is an open-source SMB/CIFS implementation. | 24 |
| 47 | D | A VM isolates Docker from the host and avoids nested-container breakage. | 25 |
| 48 | D | Compose describes multi-container applications declaratively. | 25 |
| 49 | C | Traefik terminates HTTPS, uses ACME for certificates and routes www/app/status. | 27 |
| 50 | C | HTTP-01 validates by fetching a token over port 80; DNS-01 is the alternative. | 27 |
| 51 | A | 5432 is PostgreSQL; 3306 MySQL/MariaDB; 1433 SQL Server; 27017 MongoDB. | 28 |
| 52 | A | pg_dump creates a consistent logical dump; vzdump backs up whole guests. | 28 |
| 53 | A | Uptime Kuma runs on vm-docker01 as the service-level monitor. | 29 |

**Part 7 — Backup, Recovery and Migration**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 54 | D | 3-2-1 provides redundancy across media and location. | 30 |
| 55 | A | Snapshot mode backs up a running guest via a live snapshot; stop mode shuts the guest down. | 31 |
| 56 | C | PBS uses 8007; PVE uses 8006. | 32 |
| 57 | C | PBS splits backups into chunks and deduplicates them across snapshots and guests. | 32 |
| 58 | A | RPO is about data loss; RTO is about time to recover. | 30 |
| 59 | A | Using a new ID and an isolated bridge avoids IP and data clashes with the live guest. | 31, 32 |
| 60 | B | --delete removes destination files; a wrong path can wipe data. | 34 |
| 61 | B | Containers do not support live migration; restart mode causes brief downtime. | 33 |
| 62 | B | Since PVE 8.2 an ESXi storage plugin and import wizard are included. | 35 |

**Part 8 — Performance, Security and Maintenance**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 63 | D | IO delay (iowait) is time the CPU sits idle waiting on disk I/O. | 36, 37 |
| 64 | A | CPU type host passes through the exact CPU model; generic models keep migration compatible. | 36 |
| 65 | D | The balloon driver inflates/deflates inside the guest to adjust its usable RAM. | 36 |
| 66 | C | PVE supports TOTP, WebAuthn, recovery keys (and Yubico OTP). | 38 |
| 67 | D | pve8to9 is the official upgrade checklist tool. | 39 |
| 68 | D | Least privilege limits damage from mistakes or compromised credentials. | 38 |
| 69 | C | Tokens are named USER@REALM!TOKENID. | 38 |
| 70 | B | qm unlock clears the lock flag; never delete /etc/pve contents. | 40 |

**Part 9 — Clustering and Business Deployment**

| Q | Answer | Rationale | Chapter |
|---|---|---|---|
| 71 | B | Quorum is a majority: floor(3/2)+1 = 2. | 41 |
| 72 | B | The QDevice adds a vote from a third, lightweight machine. | 41 |
| 73 | B | PVE HA uses watchdog fencing (softdog by default) before recovery. | 42 |
| 74 | C | Three nodes allow three monitors and the default replica size of 3. | 43 |
| 75 | A | Replication is asynchronous and interval-based, so some data loss since the last sync is possible. | 42 |

### 49.7.2 Section B — Model answers and key points

Each model answer is followed by its four mark-bearing key points. Equivalent wording earns the mark.

**B1.** A Type 1 (bare-metal) hypervisor runs directly on the hardware and is itself the operating system layer that schedules guests; a Type 2 (hosted) hypervisor runs as an application on top of a general-purpose operating system such as Windows or macOS. Proxmox VE is a Type 1 hypervisor: the Linux kernel with KVM runs on the hardware and QEMU provides the virtual machines. For a server this matters because there is less overhead and fewer layers to fail or patch, and guests get near-native performance.
*Key points:* (1) Type 1 on hardware; (2) Type 2 on a host OS as an application; (3) Proxmox VE is Type 1 (KVM in the Linux kernel); (4) a valid reason: lower overhead/performance, reliability, fewer layers, designed for continuous operation.

**B2.** Containers share the host kernel, so they are light, start quickly and suit Linux system services such as Samba, PostgreSQL and WireGuard; unprivileged containers add reasonable isolation. Windows needs its own kernel, so it can only run in a VM. Docker is recommended inside a VM because nested containers inside LXC rely on host kernel features and can break on updates, and a VM gives Docker its own kernel, stronger isolation and live migration.
*Key points:* (1) containers share the host kernel / low overhead; (2) suitable for Linux services; (3) Windows needs its own kernel, so VM; (4) Docker in a VM for isolation/supportability/stability, as recommended in the Proxmox documentation.

**B3.** Configure the correct repositories (disable enterprise if there is no subscription, enable `pve-no-subscription`), then run `apt update` and `apt full-upgrade` and reboot for a new kernel. Check time zone and time synchronisation, the network configuration and `/etc/hosts`. Create a named administrator (`htadmin@pve`) with two-factor authentication and keep `root@pam` for emergencies. Configure notifications to `alerts@example.com`. Document everything in the lab log before creating storage and guests.
*Key points:* (1) repositories configured correctly; (2) full update and reboot if needed; (3) named admin account with 2FA; (4) any one of: time/NTP check, network/hosts check, notifications, documentation.

**B4.** The message appears at login when the host has no active subscription key. It does not disable or limit any feature; Proxmox VE is fully functional under the AGPLv3. It only reminds you that no subscription is registered. The enterprise repository holds more extensively tested packages and requires a valid key, otherwise `apt update` returns 401 errors. The no-subscription repository is free, receives updates earlier, and is recommended by Proxmox for testing and non-production use.
*Key points:* (1) informational, appears without a subscription key; (2) no features are restricted; (3) enterprise repository requires subscription, more tested; (4) no-subscription is free, earlier updates, intended for non-production/test use.

**B5.** LVM-thin advantages: simple, fast, low RAM use, supports thin provisioning and snapshots. ZFS advantages: end-to-end checksums with self-healing on redundant layouts, built-in mirroring/RAID-Z, compression, efficient snapshots, and storage replication between nodes. ZFS costs more RAM and write activity.
*Key points:* any two correct LVM-thin advantages (2 marks); any two correct ZFS advantages (2 marks).

**B6.** Thin provisioning allocates storage only when a guest actually writes data, so you can create virtual disks whose combined size exceeds the physical capacity. The risk is overcommitment: if guests write more than the pool can hold, the pool fills and guests can stop or suffer corruption. Reduce the risk by monitoring usage and alerts, enabling discard/TRIM so deleted space is returned, removing old snapshots and keeping overcommitment modest.
*Key points:* (1) definition: allocation on write; (2) allows overcommitment; (3) risk of full pool and guest failure/corruption; (4) at least one mitigation (monitoring, discard/fstrim, snapshot cleanup, limits).

**B7.** In an unprivileged container, user and group IDs are shifted: container UID 0 is host UID 100000 and container UID 1000 is host 101000. A host directory owned by, for example, root or UID 1000 on the host therefore appears to the container as owned by "nobody", and the container's users cannot write to it. Correct fixes are to change ownership on the host to the shifted ID (for example `chown -R 101000:101000 /tank/shared`) or to configure a custom ID mapping for specific IDs. Using `chmod 777` is not a correct fix.
*Key points:* (1) ID mapping in unprivileged containers; (2) example offset 100000; (3) host ownership does not match mapped IDs; (4) a correct fix (shifted chown or custom idmap), without 777.

**B8.** Cloud-init is a standard first-boot configuration tool built into cloud images. In Proxmox VE a template VM gets a cloud-init drive; per-clone settings such as user, SSH key, IP address, gateway and DNS are set in the Cloud-Init tab and injected on first boot. HT Lab converts a Debian 13 cloud image VM into template 9000; cloning it and setting cloud-init values produces a ready, uniquely configured server in minutes without running the installer.
*Key points:* (1) first-boot configuration tool; (2) cloud-init drive in Proxmox VE; (3) settings such as user/SSH key/IP set per clone; (4) clone from 9000 avoids repeating installation/faster consistent deployment.

**B9.** The QEMU guest agent is a service inside the guest that communicates with the host over a virtio-serial channel. It allows clean shutdowns and reboots, reports IP addresses and other information to the Summary panel, and freezes/thaws file systems during snapshot-mode backups for consistency. It must be installed and running inside the guest (`qemu-guest-agent` package, or VirtIO guest tools on Windows) and enabled in the VM's Options in Proxmox VE.
*Key points:* (1) clean shutdown; (2) IP/information reporting; (3) file system freeze for consistent backups/snapshots; (4) both places: guest package and VM option.

**B10.** A Linux bridge acts as a virtual switch inside the host. `vmbr0` has the physical NIC (`eno1`) as its port and carries the host's management address 192.168.10.10. Each guest's virtual NIC (a tap device for VMs, veth for containers) is attached to the bridge. Frames from the guest pass through the bridge and out of the physical NIC to the switch and router, so guests appear as independent devices with their own MAC and IP addresses on 192.168.10.0/24.
*Key points:* (1) bridge = virtual switch; (2) physical NIC as bridge port; (3) guest virtual NICs attach to bridge; (4) guests appear on the LAN with own MAC/IP.

**B11.** A VLAN divides one physical network into isolated logical networks by tagging frames with an ID; devices on different VLANs cannot communicate unless a router or firewall permits it. Placing the internet-facing reverse proxy in the DMZ VLAN 60 means that if it is compromised, the attacker lands in a network segment that firewall rules prevent from reaching management (VLAN 10) and internal servers except on explicitly allowed ports.
*Key points:* (1) VLAN definition with tagging; (2) isolation between VLANs; (3) routing/firewall controls inter-VLAN traffic; (4) DMZ limits the blast radius of a compromised internet-facing service.

**B12.** When the datacentre firewall is enabled, the default input policy drops traffic not allowed by a rule, so an incomplete rule set can block the web interface and SSH and lock you out. Precautions: create allow rules for TCP 8006 and 22 from the management subnet (and VPN subnet) first, review them, keep an open console or physical access, enable the firewall at a quiet time, test from a second session, and know how to stop it (`pve-firewall stop`) and edit `/etc/pve/firewall/cluster.fw`.
*Key points:* (1) risk of lock-out due to default drop; (2) allow rules for 8006/22 from management/VPN created first; (3) console access kept; (4) tested recovery path/test from second session.

**B13.** The web interface gives complete control of the host and all guests; exposing it would allow anyone on the internet to attempt logins and exploit any future vulnerability. HT Lab instead forwards only UDP 51820 to the WireGuard gateway `ct-wg01`. An administrator connects to the VPN, which authenticates with cryptographic keys, receives an address such as 10.10.10.2 and then reaches `https://192.168.10.10:8006` as on the LAN, still protected by user login and two-factor authentication.
*Key points:* (1) management plane is high-value/attack surface; (2) not forwarded or proxied; (3) WireGuard VPN with UDP 51820 to ct-wg01; (4) after VPN connection, access 192.168.10.10:8006 with login + 2FA.

**B14.** Traefik uses the ACME protocol with Let's Encrypt. For the HTTP-01 challenge, Let's Encrypt fetches a token from `http://www.example.com/.well-known/acme-challenge/...`; the DNS record points to the public IP 203.0.113.10 and the router forwards port 80 to Traefik on 192.168.10.110, which answers and receives the certificate, storing it and renewing it automatically. For `status.example.com`, the router attaches an IP allow-list middleware permitting only 192.168.10.0/24 and 10.10.10.0/24, so other clients receive a 403 Forbidden response.
*Key points:* (1) ACME/Let's Encrypt; (2) challenge requires DNS to public IP and port 80 forwarded to Traefik; (3) automatic renewal/storage; (4) IP allow-list middleware restricting status to LAN/VPN.

**B15.** A container backup captures the database files while PostgreSQL is running; although snapshot backups with the guest agent are usually consistent at file system level, a logical dump from `pg_dump` is guaranteed transactionally consistent by PostgreSQL itself. Dumps are small, portable across PostgreSQL versions, allow restoring one database or table without restoring the whole container, and can be kept with different retention. Together they give two independent recovery paths.
*Key points:* (1) application/transaction-consistent; (2) granular restore of one database/table; (3) portable across versions/hosts; (4) independent second recovery path.

**B16.** The rule is: keep at least three copies of your data, on two different types of media or devices, with one copy off-site. HT Lab: copy one is the live data on `pve01`; copy two is the daily 01:00 backup to `pbs01-store1` (a separate machine); copy three is the weekly backup of critical guests to `nas-nfs` on `nas01` (another device); the off-site requirement is met by a PBS sync job to a remote PBS or an encrypted off-site copy.
*Key points:* (1) correct statement of the rule; (2) separate device: PBS; (3) second media/device: NAS; (4) off-site copy via PBS sync/remote.

**B17.** RPO is the maximum acceptable data loss, expressed as the time between the last recoverable copy and a failure. RTO is the maximum acceptable time to restore service after a failure. In HT Lab, daily 01:00 backups set an RPO of up to 24 hours for most guests (nightly `pg_dump` at 00:30 for the database); keeping PBS on the local network for fast restores, documented runbooks and tested restores reduce RTO.
*Key points:* (1) RPO definition; (2) RTO definition; (3) HT Lab example affecting RPO (backup frequency); (4) HT Lab example affecting RTO (PBS local restore, runbook, restore tests, HA).

**B18.** Any four of: incremental backups that transfer only changed data; deduplication across backups and guests, saving space; fast single-file restore from VM and container backups; client-side encryption; verification jobs that detect corrupted chunks; built-in pruning and garbage collection; sync jobs to a remote PBS for off-site copies; granular permissions so the PVE host cannot delete backups; removable datastores; integrated notifications.
*Key points:* one mark for each correct advantage, up to four.

**B19.** First prepare the new container on `pve01` (restored from backup or built fresh) and the ZFS dataset `/tank/shared`. Run an initial `rsync -aHAX` over SSH from `pve-old:/mnt/data/shared` to `pve01:/tank/shared` while users keep working; this transfers most of the 1.2 TB. Shortly before cutover, run further incremental rsync passes. In the maintenance window, stop the old service, run a final rsync (with `--delete` only after checking paths), fix ownership for the unprivileged ID offset 100000, attach the data with a bind mount, start the new service, verify and update DNS/IP.
*Key points:* (1) initial bulk rsync over SSH while live; (2) incremental passes then final sync in a short window; (3) ownership/UID mapping handled; (4) bind mount, cutover, verification and rollback plan.

**B20.** CPU: guest or host CPU near 100% for long periods, high load average, CPU steal in the guest. Memory: guest swapping, low free memory on the host, ballooning reclaiming memory, out-of-memory kills. Disk: high IO delay on the host, high latency/`iostat` await, a nearly full or slow disk. Network: interface errors or drops, saturation of the link, wrong speed/duplex. Compare host graphs with in-guest tools such as `top`, `free` and `iostat` and change one thing at a time.
*Key points:* one valid indicator for each of CPU, memory, disk and network (four marks).

**B21.** Any four, each with a reason: named accounts with least-privilege roles (accountability, limited damage); two-factor authentication (stolen password insufficient); management interface only via LAN/VPN (removes internet attack surface); Proxmox VE firewall rules (limit who can reach services); regular updates (patch vulnerabilities); SSH keys and disabled password login (resist brute force); unprivileged containers (limit escape impact); API tokens with privilege separation (no passwords in scripts); valid certificates; log monitoring and notifications.
*Key points:* one mark per measure correctly justified, up to four.

**B22.** Proxmox VE updates may introduce new dependency packages or replace packages; `apt upgrade` holds back such changes and can leave the system inconsistent, whereas `apt full-upgrade` installs and removes packages as needed. Safe routine: read the release notes or announcements, ensure backups are current, run `apt update`, review the list of changes and stop if core packages would be removed, run `apt full-upgrade`, reboot during a maintenance window if a new kernel was installed, then check guests and logs and record the update.
*Key points:* (1) full-upgrade handles new/removed dependencies; (2) upgrade can hold back and leave partial updates; (3) backups/review before updating; (4) reboot for kernel, verify afterwards and document.

**B23.** Quorum means a majority of cluster votes must be present before the cluster allows changes; it prevents split brain where isolated parts act independently on the same guests. With two nodes, each having one vote, quorum requires both, so if either fails the survivor loses quorum, `/etc/pve` becomes read-only and HA cannot recover guests. A QDevice is a lightweight external vote provider (for example on `pve03` or a small Debian machine) that gives the cluster a third vote, so one node plus the QDevice still has quorum.
*Key points:* (1) majority of votes; (2) prevents split brain; (3) two-node cluster loses quorum on one failure, config read-only; (4) QDevice supplies third tie-breaking vote.

**B24.** The surviving nodes stop receiving Corosync messages from the failed node, which is no longer part of the quorate partition. The HA manager marks the node as failed and waits until it can be sure the node is fenced; a node that loses quorum is reset by its watchdog, and a powered-off node is certainly not running guests. After the fencing delay, the HA manager recovers the HA-managed guests onto surviving nodes according to their HA rules, starting them from shared or replicated storage. The guests boot as after a power cut, so there is downtime of a few minutes, and with replication any changes since the last replication are lost.
*Key points:* (1) failure detected via Corosync/quorum; (2) fencing via watchdog before recovery; (3) guests restarted on surviving nodes from shared/replicated storage; (4) downtime and possible data loss acknowledged (not zero downtime).

**B25.** Any five, for example: hardware suitable for production (ECC, enterprise SSDs with power-loss protection, redundant power, UPS); a subscription and support arrangement; tested 3-2-1 backups with off-site copy and documented restore tests; monitoring and alerting with someone responsible for responding; security hardening (2FA, least privilege, firewall, VPN-only management, update policy); documentation and runbooks; capacity headroom; redundancy if required (cluster/HA, QDevice); change management and maintenance windows; licensing compliance for guest operating systems; data protection obligations.
*Key points:* one mark for each valid, distinct item explained, up to a maximum of four marks (the question asks for five so that one weaker item does not cost a mark); deduct for unsafe suggestions.

### 49.7.3 Section C — Assessor notes for practical tasks

| Task | What to look for | Common reasons to withhold marks |
|---|---|---|
| C1 | One correct repository per product enabled; `apt update` clean; full-upgrade used | Enterprise repo left enabled without a key; `apt upgrade` used; no record of versions |
| C2 | 2FA prompt for htadmin; operator limited to `/vms/100` | Role granted on `/`; shared accounts; no recovery keys |
| C3 | `data-hdd` active; mounted by UUID/systemd unit; `is_mountpoint` set | Wrong disk wiped; `/dev/sdX` in fstab; no mount protection |
| C4 | Mirror with two ONLINE disks; dataset present; scrub clean; ARC limit known | Disks added as stripe instead of mirror; no serial check |
| C5 | NFS active; export restricted | Export open to `*`; no understanding of offline behaviour |
| C6 | Settings match specification; agent reports IP | Agent enabled in GUI but not installed in guest |
| C7 | Clone reachable by key at .199; deleted afterwards | Linked clone used without explanation; IP inside DHCP pool |
| C8 | `unprivileged: 1`; UID 100000 identified on host | Privileged container; cannot explain mapping |
| C9 | `mp0` correct; shifted ownership | `chmod 777`; privileged container used as a shortcut |
| C10 | Rollback removes marker; snapshot deleted after | Snapshot kept indefinitely; no explanation |
| C11 | `bridge-ports none`; isolation shown; temporary NIC removed | Restored or test VM left connected to vmbr0 |
| C12 | Access maintained; 5432 restricted to 110 and management | Lock-out without recovery; rule allows any source |
| C13 | Handshake visible; split tunnel; 8006 closed externally | Full tunnel without reason; 8006 forwarded |
| C14 | Authorised access only; SMB1 off | Guest access enabled; world-writable share |
| C15 | Official Docker repo; compose services running; restart policy | Docker on host; secrets in compose file |
| C16 | HTTPS with redirect; status returns 403 outside allow list | Dashboard exposed; 8006 routed |
| C17 | Dump fresh; restore test matches; temp DB dropped | No restore test; database listening on all addresses without firewall |
| C18 | Job OK; retention correct; dedicated PBS credential; notification received | `root@pam` used for PBS; no verification job |
| C19 | 9201 on vmbr1; checksums match; single-file restore; 9201 removed | Restored over 201; started on vmbr0 causing IP conflict |
| C20 | Real dated values; notification received; usable runbook | Generic report copied from book; runbook missing order or credential location |

Table 49.5 — Assessor notes for Section C

## 49.8 Chapter summary

This final assessment drew together the whole book. Section A tested recall and understanding across all nine teaching Parts with 75 multiple-choice questions; Section B asked you to explain and justify decisions in 25 short answers; and Section C asked you to prove, with evidence from HT Lab, that you can build, secure, operate and recover a real Proxmox VE environment. The marking guide weights practical competence most heavily and makes a successful restore test a condition for the higher grades, reflecting the book's central message that an untested backup is not a backup.

Whatever your grade, use the results diagnostically: every lost mark points to a chapter worth revisiting. When you can tick every item in the final competency checklist, you have the foundation for the more advanced paths described in Chapter 50.
