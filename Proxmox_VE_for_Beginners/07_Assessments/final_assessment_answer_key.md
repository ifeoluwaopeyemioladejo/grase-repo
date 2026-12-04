# Final Assessment — Answer Key

*Proxmox VE for Beginners* (First Edition, Proxmox VE 9.3) — Chapter 49, Section 49.7.

This file duplicates Section 49.7 of the manuscript so that tutors can keep the key separate from the questions. If the two ever differ, the manuscript chapter is authoritative; report the difference to the editor.

## 49.7.1 Section A — Multiple-choice answers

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

## 49.7.2 Section B — Model answers and key points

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

## 49.7.3 Section C — Assessor notes for practical tasks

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
