# Glossary {#glossary}

**3-2-1 rule** — Keep at least three copies of data, on two different types of media or device, with one copy off-site. See Chapter 30.

**ACL (access control list)** — An extended set of file permissions that grants rights to specific users or groups beyond the basic owner/group/other model.

**ACME (Automatic Certificate Management Environment)** — The protocol used by Let's Encrypt and other certificate authorities to issue and renew TLS certificates automatically.

**AllowedIPs** — A WireGuard peer setting that lists which destination addresses are routed through the tunnel and which source addresses are accepted from that peer.

**AMD-V / AMD-Vi** — AMD's hardware virtualisation extensions for the processor (AMD-V) and for device input/output memory management (AMD-Vi, an IOMMU).

**API (application programming interface)** — A defined way for programs to talk to each other. Every action in the Proxmox web interface is an API call.

**API token** — A credential that lets a script or service use the Proxmox API without a password, optionally with fewer privileges than its owning user.

**ARC (Adaptive Replacement Cache)** — ZFS's in-memory read cache. It uses free RAM to speed up reads and can be capped.

**ashift** — The ZFS setting that defines the sector size the pool writes in; `ashift=12` means 4 KiB sectors, suitable for most modern disks.

**Backup** — An independent copy of data stored separately from the original, from which the data can be restored.

**Ballooning** — A technique that lets the host reclaim unused memory from a running VM through a driver inside the guest.

**Bind mount** — Making an existing host directory appear inside a container at a chosen path. Bind-mounted data is not included in Proxmox container backups.

**BIOS (Basic Input/Output System)** — Legacy firmware that starts a computer. In VMs it is provided by SeaBIOS.

**Bridge (Linux bridge)** — A software network switch inside the Linux kernel. Proxmox connects guests to the network through bridges such as `vmbr0`.

**Ceph** — Distributed, replicated storage software that pools disks across several servers. Advanced, optional topic (Chapter 43).

**cgroups (control groups)** — A Linux kernel feature that limits and accounts for CPU, memory and I/O used by groups of processes, including containers.

**CIDR (Classless Inter-Domain Routing) notation** — Writing an address with its prefix length, such as `192.168.10.0/24`.

**Cloud-init** — A tool that configures a new VM on first boot (hostname, users, SSH keys, network) from data supplied by Proxmox.

**Cluster** — Several Proxmox VE nodes managed together with shared configuration.

**Container template** — A compressed root filesystem used to create LXC containers, downloaded with `pveam` or the GUI.

**Corosync** — The cluster communication engine that Proxmox uses for membership and quorum.

**CT** — Short for container in Proxmox terminology.

**Datastore** — A storage location on Proxmox Backup Server that holds deduplicated backup chunks.

**deb822** — The structured format of APT repository files (`*.sources`) used by Debian 13 and Proxmox VE 9.

**Deduplication** — Storing identical data only once. Proxmox Backup Server deduplicates backup chunks across all backups in a datastore.

**DHCP (Dynamic Host Configuration Protocol)** — A service that hands out IP addresses and network settings automatically.

**DNS (Domain Name System)** — The system that translates names such as `pve01.htlab.internal` into IP addresses.

**Docker** — A platform for running application containers built from images.

**Docker Compose** — A tool for defining and running multi-container Docker applications from a YAML file (`compose.yaml`).

**ECC (error-correcting code) memory** — RAM that detects and corrects single-bit errors; preferred for servers.

**EFI disk** — A small virtual disk that stores a UEFI VM's firmware variables, such as boot entries and Secure Boot keys.

**Fencing** — Forcibly isolating a failed cluster node so it cannot run guests that have been restarted elsewhere. Proxmox uses a watchdog.

**Firewall** — Software or hardware that permits or blocks network traffic according to rules.

**Gateway (default gateway)** — The router a device sends traffic to when the destination is outside its own subnet.

**Guest** — A virtual machine or container running on a host.

**Guest agent (QEMU guest agent)** — A small service inside a VM that lets Proxmox query its IP address, shut it down cleanly and freeze filesystems for consistent backups.

**HA (high availability)** — Automatic restart of guests on another cluster node when their node fails.

**HBA (host bus adapter)** — A disk controller that presents disks directly to the operating system, preferred for ZFS over hardware RAID.

**Host** — The physical computer running Proxmox VE. Also called a node.

**HTTP-01 / DNS-01 challenge** — Two ways of proving control of a domain to an ACME certificate authority: by serving a file over HTTP, or by publishing a DNS TXT record.

**Hypervisor** — Software that creates and runs virtual machines.

**IOMMU (input/output memory management unit)** — Hardware that isolates device memory access; required for PCI passthrough (Intel VT-d, AMD-Vi).

**IOPS (input/output operations per second)** — A measure of how many read/write operations a storage device can perform.

**IP set** — A named list of addresses or networks used in Proxmox firewall rules.

**iSCSI (Internet Small Computer Systems Interface)** — A protocol that presents remote block storage over a network.

**ISO image** — A file containing an installation disc, used to install an operating system in a VM.

**KSM (kernel same-page merging)** — A Linux feature that merges identical memory pages from different VMs to save RAM.

**KVM (Kernel-based Virtual Machine)** — The Linux kernel module that turns Linux into a Type 1 hypervisor using hardware virtualisation.

**Let's Encrypt** — A free, automated certificate authority.

**Linked clone** — A VM copy that shares unchanged data with its template; quick to create but dependent on the template.

**Live migration** — Moving a running VM between cluster nodes with minimal interruption.

**LVM (Logical Volume Manager)** — A Linux layer that groups disks into volume groups and divides them into logical volumes.

**LVM-thin** — LVM thin provisioning: volumes consume space only as data is written, and support snapshots.

**LXC (Linux Containers)** — Operating-system-level virtualisation: isolated Linux systems sharing the host kernel.

**MAC (media access control) address** — The hardware address of a network interface.

**Mount point (LXC)** — An additional volume attached to a container (`mp0`, `mp1`, …). Storage-backed mount points can be included in backups.

**NAS (network-attached storage)** — A file server providing storage over the network, here `nas01`.

**NAT (network address translation)** — Rewriting addresses as traffic passes a router; lets many private devices share one public address.

**Nesting** — Running containers or hypervisors inside a container or VM. For LXC, a feature flag needed by some workloads such as Docker.

**NFS (Network File System)** — A file-sharing protocol common on Linux and Unix.

**Node** — A single Proxmox VE server, especially as part of a cluster.

**NUMA (non-uniform memory access)** — A design in multi-socket systems where each CPU has faster access to its own local memory.

**NVMe (Non-Volatile Memory Express)** — A fast interface for solid-state storage connected over PCI Express.

**OCI (Open Container Initiative)** — Standards for container image formats used by Docker and other tools.

**OVF / OVA (Open Virtualisation Format / Archive)** — A standard package for exporting VMs, commonly from VMware.

**OVMF (Open Virtual Machine Firmware)** — UEFI firmware for VMs.

**PBS (Proxmox Backup Server)** — Proxmox's dedicated backup server with deduplication, verification and encryption.

**pmxcfs (Proxmox Cluster File System)** — The database-backed file system mounted at `/etc/pve` that holds Proxmox configuration and replicates it across a cluster.

**Port forwarding** — A router rule that sends incoming traffic on a public port to a device on the private network.

**Privileged container** — A container whose root user is the host's root user. Less secure than unprivileged containers.

**Prune** — Removing old backups according to a retention policy.

**QCOW2 (QEMU Copy-On-Write version 2)** — A disk image format supporting snapshots and thin allocation.

**QDevice** — An external vote provider that helps small clusters, especially two-node clusters, keep quorum.

**QEMU** — The emulator that provides virtual hardware for KVM virtual machines.

**Quorum** — The majority of cluster votes required for the cluster to make changes safely.

**RAID (redundant array of independent disks)** — Combining disks for redundancy and/or performance. Not a backup.

**RAIDZ** — ZFS parity redundancy (RAIDZ1, RAIDZ2, RAIDZ3 tolerate one, two or three disk failures per vdev).

**RBAC (role-based access control)** — Granting permissions through roles assigned to users or groups on specific paths.

**Replication (storage replication)** — Periodically copying ZFS guest disks to another node, used with HA where shared storage is absent.

**Retention** — Rules defining how many backups to keep, for example seven daily and four weekly.

**Reverse proxy** — A server that receives client requests and forwards them to internal services, often terminating TLS.

**RPO (Recovery Point Objective)** — The maximum acceptable amount of data loss, measured in time.

**RTO (Recovery Time Objective)** — The maximum acceptable time to restore a service.

**rsync** — A tool that copies and synchronises files efficiently, transferring only differences.

**Samba** — Software that provides Windows-compatible SMB file sharing on Linux.

**Scrub** — A ZFS operation that reads all data and verifies checksums, repairing errors from redundant copies.

**Secure Boot** — A UEFI feature that only allows signed boot software to run.

**Security group** — A named, reusable set of Proxmox firewall rules.

**SMART (Self-Monitoring, Analysis and Reporting Technology)** — Disk self-diagnostics, read with `smartctl`.

**SMB/CIFS (Server Message Block / Common Internet File System)** — The Windows file-sharing protocol.

**Snapshot** — A point-in-time state of a disk or guest stored on the same storage. Useful for quick rollback; not a backup.

**SSH (Secure Shell)** — An encrypted protocol for remote command-line access.

**Subnet** — A range of IP addresses that can communicate directly without a router.

**Subscription (Proxmox)** — A paid support agreement that provides access to the enterprise repository and technical support.

**Swap** — Disk space used as overflow memory.

**Template (VM template)** — A read-only VM used as a master copy for cloning.

**Thin provisioning** — Allocating storage on demand rather than in advance; allows overcommitment, which must be monitored.

**TLS (Transport Layer Security)** — Encryption for network connections, as in HTTPS.

**TOTP (time-based one-time password)** — Six-digit codes generated by an authenticator app, used for two-factor authentication.

**TPM (Trusted Platform Module)** — A security chip; Proxmox provides a virtual TPM (vTPM) for Windows 11.

**Type 1 / Type 2 hypervisor** — A Type 1 hypervisor runs directly on hardware; a Type 2 hypervisor runs as an application on a host operating system.

**UEFI (Unified Extensible Firmware Interface)** — Modern firmware replacing BIOS.

**UID/GID (user/group identifier)** — Numeric identities used by Linux for file ownership.

**Unprivileged container** — A container whose users are mapped to unprivileged host IDs (for example, container root becomes host UID 100000).

**UPS (uninterruptible power supply)** — A battery unit that keeps equipment running through short power cuts.

**vCPU (virtual CPU)** — A virtual processor presented to a guest; scheduled onto physical CPU threads, not reserved.

**vdev (virtual device)** — A ZFS building block made of one or more disks (single, mirror or RAIDZ); a pool stripes data across vdevs.

**VirtIO** — Paravirtualised device drivers for disks, network and memory that give VMs near-native performance.

**VLAN (virtual LAN)** — A logical network separated from others on the same physical switch using IEEE 802.1Q tags.

**VM (virtual machine)** — A complete emulated computer with its own kernel running on a hypervisor.

**VMID** — The numeric identifier of a Proxmox guest (for example 100 or 201).

**vmbr0** — The default Linux bridge created by the Proxmox installer.

**VPN (virtual private network)** — An encrypted tunnel connecting remote devices to a private network.

**VT-x / VT-d** — Intel's hardware virtualisation extensions for the processor (VT-x) and for directed I/O (VT-d, an IOMMU).

**vzdump** — Proxmox's backup tool for VMs and containers.

**Watchdog** — A timer that resets a node if it stops responding, used for HA fencing.

**WireGuard** — A modern, lightweight VPN protocol using public-key cryptography.

**ZFS** — A combined file system and volume manager with checksums, snapshots, compression and software RAID.

**zvol** — A ZFS volume: a block device carved from a pool, used for VM disks.
