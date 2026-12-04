# Diagram usage (generated 2026-12-04)

| Diagram | Ch | Figure | Caption |
|---|---|---|---|
| d02-physical-vs-virtual | 1 | 1.1 | Three underused physical servers consolidated onto one virtualisation host |
| d01-hypervisor-types | 1 | 1.2 | Type 1 versus Type 2 hypervisors |
| d03-vm-vs-lxc | 1 | 1.3 | Virtual machine stack versus LXC container stack |
| d04-lxc-vs-docker | 1 | 1.4 | LXC system container versus Docker application container |
| d05-proxmox-architecture | 2 | 2.2 | Architecture of a Proxmox VE node |
| d08-cpu-memory-allocation | 3 | 3.1 | How physical cores and threads, and host memory, are shared between guests |
| d06-ht-lab-physical | 4 | 4.1 | HT Lab physical design |
| d07-ht-lab-logical | 4 | 4.2 | HT Lab logical design |
| d06-ht-lab-physical | 5 | 5.1 | HT Lab physical layout: pve01 at 192.168.10.10 behind router 192.168.10.1 |
| d05-proxmox-architecture | 7 | 7.1 | Proxmox VE node architecture: pveproxy on port 8006 serves the web UI and API |
| d09-storage-architecture | 9 | 9.1 | The Proxmox VE storage layer on pve01: local storages, ZFS, network storages and PBS, with the content each one holds |
| d23-snapshot-vs-backup | 9 | 9.2 | Snapshot versus backup: a snapshot depends on the original storage; a backup is an independent copy elsewhere |
| d12-zfs-architecture | 11 | 11.1 | ZFS architecture in HT Lab: pool `tank`, one mirror vdev of two disks, datasets and zvols, and the Proxmox storage `tank-zfs` |
| d23-snapshot-vs-backup | 11 | 11.5 | Snapshot versus backup: a snapshot lives on the same pool and is lost with it |
| d13-network-storage | 12 | 12.1 | pve01 mounting nas01's NFS export and SMB share over the HT Lab LAN for ISO images and backups |
| d03-vm-vs-lxc | 13 | 13.1 | VM stack: hardware, Proxmox kernel with KVM, QEMU, guest kernel and applications, compared with a container |
| d23-snapshot-vs-backup | 15 | 15.4 | Snapshot (same storage, point-in-time, dependent on the original) versus backup (separate storage, independent copy) |
| d03-vm-vs-lxc | 16 | 16.1 | VM stack (hardware, Proxmox kernel/KVM, QEMU, guest kernel, apps) versus LXC (hardware, shared host kernel, container userspace, apps) |
| d04-lxc-vs-docker | 16 | 16.2 | LXC system container (full OS userspace, init, many services) versus Docker application container (single process, image layers, running inside a VM) |
| d24-lxc-uid-mapping | 18 | 18.2 | Unprivileged container UIDs 0–65535 mapped to host UIDs 100000–165535, and how a bind-mounted directory's ownership appears on each side |
| d06-ht-lab-physical | 19 | 19.1 | HT Lab physical network: router, switch, hosts and admin PC |
| d10-linux-bridge | 20 | 20.1 | Linux bridges in HT Lab: eno1 uplink to vmbr0, guest tap/veth interfaces, isolated vmbr1 |
| d11-vlan-segmentation | 21 | 21.1 | HT Lab VLAN segmentation: VLAN-aware vmbr0 trunked to switch01 and the router/firewall |
| d24-lxc-uid-mapping | 24 | 24.4 | Unprivileged container UID/GID mapping and bind-mount ownership |
| d04-lxc-vs-docker | 25 | 25.1 | LXC system containers compared with Docker application containers |
| d14-reverse-proxy | 27 | 27.1 | HT Lab reverse-proxy architecture with Traefik on vm-docker01 |
| d23-snapshot-vs-backup | 30 | 30.1 | Snapshot (same storage, dependent) versus backup (separate storage, independent copy) |
| d16-backup-architecture | 30 | 30.2 | HT Lab backup architecture: pve01 to pbs01, second copy on nas01, off-site sync |
| d20-disaster-recovery | 30 | 30.3 | Disaster scenarios mapped to recovery method, RPO and RTO |
| d16-backup-architecture | 32 | 32.1 | HT Lab backup architecture with pbs01, nas01 and an off-site PBS |
| d17-migration | 33 | 33.1 | HT Lab migration paths: backup-restore, rsync data path and cutover |
| d08-cpu-memory-allocation | 36 | 36.1 | How pve01's physical CPU and memory are shared between guests |
| d18-cluster-quorum | 41 | 41.1 | Three-node cluster with corosync links, votes and quorum, plus a two-node + QDevice variant |
| d19-high-availability | 42 | 42.1 | HA manager, node failure, watchdog fencing and recovery on a surviving node with replicated storage |
| d22-ceph-overview | 43 | 43.1 | Ceph cluster: MON, MGR and OSDs on three nodes, pools with replication size 3, public and cluster networks |
| d21-ht-lab-complete | 45 | 45.1 | Complete HT Lab architecture: public path, VPN admin path, services, database, storage, backups and monitoring |
| d07-ht-lab-logical | 45 | 45.2 | HT Lab logical view: vmbr0 with guests 100, 101, 110 and 200–203 |
| d20-disaster-recovery | 45 | 45.3 | Disaster recovery scenarios mapped to recovery method, RPO and RTO |
| d21-ht-lab-complete | 46 | 46.1 | The complete HT Lab architecture that the twenty projects build and exercise |
| d24-lxc-uid-mapping | 46 | 46.14 | How container UIDs map to host UIDs for the bind-mounted share |
| d14-reverse-proxy | 46 | 46.18 | Request flow from the internet through Traefik to the HT Lab services |
| d15-wireguard | 46 | 46.20 | WireGuard remote-access path into HT Lab |
| d16-backup-architecture | 46 | 46.23 | HT Lab backup architecture: daily PBS backups, weekly NAS copy and off-site sync |
| d17-migration | 46 | 46.27 | Migration paths between HT Lab hosts |
| d20-disaster-recovery | 46 | 46.29 | Disaster scenarios mapped to recovery methods |
