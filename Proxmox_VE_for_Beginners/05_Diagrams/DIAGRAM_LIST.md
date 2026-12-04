# Diagram Register (original diagrams; editable sources in `src/`, outputs in `svg/` and `png/`)

Writers reference diagrams by file name: `../../05_Diagrams/svg/<id>.svg`. All diagrams must be legible in greyscale (pattern/labels, not colour alone).

| ID / file | Chapter | Description |
|---|---|---|
| d01-hypervisor-types | 1 | Type 1 (bare-metal: hardware → hypervisor → VMs) vs Type 2 (hardware → host OS → hypervisor app → VMs) side by side |
| d02-physical-vs-virtual | 1 | Three underused physical servers consolidated onto one virtualisation host running three VMs |
| d03-vm-vs-lxc | 1, 16 | VM stack (hardware, Proxmox kernel/KVM, QEMU, guest kernel, apps) vs LXC (hardware, shared host kernel, container userspace, apps) |
| d04-lxc-vs-docker | 1, 16 | LXC system container (full OS userspace, init, many services) vs Docker application container (single process, image layers, runs inside VM) |
| d05-proxmox-architecture | 2 | Proxmox VE node: Debian base, Linux kernel + KVM, QEMU, LXC, storage plugins, pve-cluster/pmxcfs, pveproxy (8006), API, web UI/CLI clients |
| d06-ht-lab-physical | 4 | Physical: internet → router 192.168.10.1 → switch → pve01 .10, pve02 .11, pbs01 .12, nas01 .20, admin-pc |
| d07-ht-lab-logical | 4, 29, 45 | Logical: vmbr0 with guests 100,101,110,200–203; services and IPs per HT_LAB_SPEC |
| d08-cpu-memory-allocation | 3, 36 | Physical cores/threads pool → scheduler → vCPUs of several guests; RAM: host reserve, guest allocations, ZFS ARC, ballooning |
| d09-storage-architecture | 9 | Proxmox storage layer: local (dir), local-lvm (LVM-thin), ZFS pool, NFS, SMB, PBS; content types per storage |
| d10-linux-bridge | 20 | Physical NIC eno1 → vmbr0 (192.168.10.10) → tap/veth interfaces of VMs and CTs; vmbr1 isolated |
| d11-vlan-segmentation | 21 | VLAN-aware vmbr0 trunk to managed switch; VLANs 10/20/30/40/50/60 to router/firewall |
| d12-zfs-architecture | 11 | Pool `tank` → vdev mirror (sda,sdb) → datasets/zvols → Proxmox storage `tank-zfs`; checksums, snapshots |
| d13-network-storage | 12 | pve01 mounting nas01 NFS export and SMB share for backups/ISOs over LAN |
| d14-reverse-proxy | 27 | Internet → router 80/443 → Traefik on vm-docker01 → www/app/status backends; Let's Encrypt ACME; 8006 not exposed |
| d15-wireguard | 23 | Remote laptop 10.10.10.2 → internet → router UDP 51820 → ct-wg01 wg0 10.10.10.1 → LAN 192.168.10.0/24 → pve01:8006 |
| d16-backup-architecture | 30, 31, 32 | pve01 guests → vzdump → PBS pbs01 (dedup datastore) → sync to off-site PBS; secondary copy to nas01; 3-2-1 annotation |
| d17-migration | 33, 34 | pve-old → pve02/pve01: backup-restore path, rsync data path, cutover steps |
| d18-cluster-quorum | 41 | 3 nodes with corosync links, votes 1+1+1, quorum 2; two-node + QDevice variant |
| d19-high-availability | 42 | HA manager, node failure, fencing via watchdog, guest restarted on surviving node, shared/replicated storage |
| d20-disaster-recovery | 30, 45 | Scenarios (disk failure, deletion, ransomware, host loss) mapped to recovery method and RPO/RTO |
| d21-ht-lab-complete | 29, 45 | Complete final HT Lab architecture: public path, VPN admin path, services, database, storage, backups, monitoring |
| d22-ceph-overview | 43 | Ceph cluster: MON, MGR, OSDs on three nodes, pools, replication size 3, public/cluster networks |
| d23-snapshot-vs-backup | 15, 30 | Snapshot (same storage, point-in-time, dependent) vs backup (separate storage, independent copy) |
| d24-lxc-uid-mapping | 18, 34 | Unprivileged container UID 0–65535 mapped to host 100000–165535; bind mount ownership |
