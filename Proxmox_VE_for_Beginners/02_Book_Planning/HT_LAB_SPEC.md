# HT Lab — Canonical Laboratory Specification

**Every chapter, example, configuration file, diagram and assessment MUST use these values.**
All addresses, names and domains are fictional or reserved for documentation. Never substitute real HTREASURE LTD values.

## 1. Software baseline (teaching environment)

| Component | Version used in book | Notes |
|---|---|---|
| Proxmox VE | **9.3** (released 25 November 2026) | Based on Debian 13 "Trixie". Book is written for 9.x; 8.x differences called out in boxes. Proxmox VE 8 reached end of life in August 2026. |
| Debian (host base) | 13 "Trixie" | |
| Guest Linux | Debian 13 (VM and LXC template `debian-13-standard`) | Ubuntu 24.04 LTS mentioned as alternative |
| Guest Windows | Windows 11 Pro (VM) | Windows Server 2025 as alternative |
| Proxmox Backup Server | 4.x (Debian 13 based) | Verify exact minor version before print |
| Docker | Docker Engine + Compose plugin from Docker's official apt repository | |
| Reverse proxy | Traefik v3 | Nginx Proxy Manager as alternative |
| VPN | WireGuard (kernel module, `wireguard-tools`) | |
| Database | PostgreSQL (Debian 13 package version) | MariaDB alternative |
| Monitoring | Uptime Kuma (Docker) + Proxmox built-in graphs; optional Prometheus node exporter | |

Version-specific facts MUST be checked against official docs (pve.proxmox.com/wiki, pve.proxmox.com/pve-docs) and recorded in `10_Quality_Assurance/VERIFICATION_REGISTER.md`.

## 2. Organisation and naming

- Fictional organisation: **HT Lab**.
- Internal DNS domain: **`htlab.internal`** (the `.internal` TLD is reserved for private use).
- Public domain used in web/reverse-proxy chapters: **`example.com`** (RFC 2606 reserved) — `www.example.com`, `app.example.com`, `status.example.com`.
- Public IP of the lab router: **`203.0.113.10`** (TEST-NET-3, documentation only).
- Time zone: **Europe/London**. Keyboard: United Kingdom. Country: United Kingdom.
- Admin Proxmox user (created Ch 8): **`htadmin@pve`** (Proxmox VE realm) — `root@pam` kept for emergencies.
- Admin Linux user inside guests: **`htadmin`**.
- Passwords in examples: always `<STRONG-PASSWORD>` style placeholders, never real-looking secrets.
- Example email for notifications: `alerts@example.com`.

## 3. Physical hosts and devices

| Hostname | FQDN | IP | Role |
|---|---|---|---|
| router | router.htlab.internal | 192.168.10.1 | Home/office router, gateway, DHCP (DHCP pool 192.168.10.150–192.168.10.199; static addresses only in .2–.149 and .200–.254) |
| switch01 | — | 192.168.10.2 | Managed switch (introduced Ch 21) |
| **pve01** | pve01.htlab.internal | **192.168.10.10** | Main Proxmox VE host |
| pve02 | pve02.htlab.internal | 192.168.10.11 | Optional second host (migration/cluster, Parts 7 & 9) |
| pbs01 | pbs01.htlab.internal | 192.168.10.12 | Proxmox Backup Server (separate machine where practical) |
| pve03 | pve03.htlab.internal | 192.168.10.13 | Optional third node / QDevice host (Ch 41–43) |
| nas01 | nas01.htlab.internal | 192.168.10.20 | NAS / Linux file server providing NFS + SMB storage (Ch 12) |
| admin-pc | — | DHCP | Administrator workstation (Windows/macOS/Linux) |

Management network: **192.168.10.0/24**, gateway 192.168.10.1, DNS 192.168.10.1 (upstream 1.1.1.1 / 9.9.9.9 as examples).

Reference hardware for pve01 (example only): used business workstation, 6–8 core CPU with VT-x/AMD-V, 32 GB RAM, 500 GB NVMe (OS + local-lvm), 2 × 2 TB SATA HDD (later ZFS mirror `tank`), 1 × 1 TB spare SATA disk (directory storage `data-hdd`, Ch 10), 1 GbE onboard NIC (`eno1`), optional second NIC.

> NIC naming: the book uses **`eno1`** for the first physical interface and **`eno2`** for the second in examples, and explains that names differ per machine (`enp1s0`, `eno1`, `enp0s31f6`, …). Readers must substitute their own. Proxmox VE 9 offers interface-name pinning (e.g. to `nic0`); mention it only after verifying the current tooling in official docs.

## 4. Proxmox storage IDs

| Storage ID | Type | Backing | Content |
|---|---|---|---|
| `local` | Directory | /var/lib/vz | ISO images, container templates, backups (early chapters only) |
| `local-lvm` | LVM-thin | pve/data | VM disks, CT volumes |
| `data-hdd` | Directory | /mnt/data-hdd via CLI, or /mnt/pve/data-hdd when created in the GUI (ext4 on the spare 1 TB disk, Ch 10) | backups, ISOs |
| `tank-zfs` | ZFS pool | pool `tank` (mirror of 2 HDDs, Ch 11) | VM disks, CT volumes |
| `nas-nfs` | NFS | nas01:/srv/nfs/proxmox | backups, ISOs |
| `nas-smb` | SMB/CIFS | //nas01/proxmox | backups, ISOs |
| `pbs01-store1` | Proxmox Backup Server | pbs01, datastore `store1` | backups |

## 5. Guest inventory (flat network on vmbr0 in Parts 4–6)

| ID | Name | Type | IP | vCPU/RAM/Disk | Purpose | Introduced |
|---|---|---|---|---|---|---|
| 100 | vm-debian01 | VM | 192.168.10.100 | 2 / 2 GB / 32 GB | First Debian 13 VM | Ch 13 |
| 101 | vm-win11 | VM | 192.168.10.101 | 4 / 8 GB / 80 GB | Windows 11 VM | Ch 14 |
| 110 | vm-docker01 | VM | 192.168.10.110 | 4 / 6 GB / 64 GB | Docker host: website, Traefik, Uptime Kuma | Ch 25–27, 29 |
| 200 | ct-debian01 | LXC (unprivileged) | 192.168.10.200 | 1 / 512 MB / 8 GB | First container | Ch 17 |
| 201 | ct-files01 | LXC (unprivileged) | 192.168.10.201 | 2 / 1 GB / 8 GB + mp0 | Samba file server, share `/srv/samba/shared` | Ch 18, 24 |
| 202 | ct-db01 | LXC (unprivileged) | 192.168.10.202 | 2 / 2 GB / 16 GB | PostgreSQL database `htapp`, user `htapp_user` | Ch 28 |
| 203 | ct-wg01 | LXC (unprivileged) | 192.168.10.203 | 1 / 512 MB / 4 GB | WireGuard VPN gateway | Ch 23 |
| 9000 | tpl-debian13 | VM template | — | 2 / 2 GB / 32 GB | Reusable Debian template (cloud-init) | Ch 15 |

(VMs 100–199, containers 200–299, templates 9000+. Restore-test copies use IDs 9100+, e.g. restore of 201 as 9201.)

WireGuard: interface `wg0` on ct-wg01, VPN subnet **10.10.10.0/24**, server 10.10.10.1, admin laptop peer 10.10.10.2, phone 10.10.10.3, UDP **51820** forwarded from router 203.0.113.10:51820 → 192.168.10.203:51820. Split tunnel AllowedIPs = `10.10.10.0/24, 192.168.10.0/24`.

Reverse proxy: Traefik on vm-docker01 listens 80/443; router forwards 80/443 → 192.168.10.110. Routes `www.example.com` → static site (nginx container), `app.example.com` → sample app, `status.example.com` → Uptime Kuma (restricted to VPN/LAN via IP allow list middleware). **Proxmox web UI (8006) is never routed through Traefik or forwarded.**

## 6. Network segmentation design (Ch 21 onward — optional advanced path)

| VLAN | Name | Subnet | Gateway | Use |
|---|---|---|---|---|
| 10 | MGMT | 192.168.10.0/24 | 192.168.10.1 | Proxmox hosts, PBS, switch, admin |
| 20 | SERVERS | 192.168.20.0/24 | 192.168.20.1 | Production application guests |
| 30 | GUEST | 192.168.30.0/24 | 192.168.30.1 | Untrusted / test VMs |
| 40 | STORAGE | 192.168.40.0/24 | none | NFS/iSCSI storage traffic |
| 50 | BACKUP | 192.168.50.0/24 | none | PBS replication / backup traffic |
| 60 | DMZ | 192.168.60.0/24 | 192.168.60.1 | Internet-facing reverse proxy |

Bridges: `vmbr0` (VLAN-aware, on eno1, management IP 192.168.10.10/24), `vmbr1` (isolated private bridge, no physical port, lab-only network 10.99.0.0/24). Cluster/corosync network example: 10.0.0.0/24 on a second NIC (`eno2`) – pve01 10.0.0.10, pve02 10.0.0.11, pve03 10.0.0.13.

## 7. Backup schedule (Ch 30–32)

- Daily 01:00 — all guests → `pbs01-store1` (snapshot mode), retention keep-daily 7, keep-weekly 4, keep-monthly 6.
- Weekly Sunday 03:00 — critical guests (201, 202) → `nas-nfs` vzdump (zstd), keep-last 4 (second copy, different device).
- Off-site — PBS sync job / remote PBS or encrypted copy (third copy). Database dumps nightly 00:30 via `pg_dump` in ct-db01 to `/var/backups/postgresql`.
- Restore test: monthly, restore to ID 9xxx on isolated bridge `vmbr1`.

## 8. Migration scenario (Ch 33–34)

Old host **pve-old** (192.168.10.9, Proxmox VE 8.4) → new host **pve01**. Migrate ct-files01 (201) and its 1.2 TB bind-mounted data at `/mnt/data/shared` on the old host to `/tank/shared` on pve01 using rsync over SSH. Unprivileged container ID mapping offset 100000.

## 9. Additional names introduced in later chapters (optional exercises)

- Nested cluster lab (Ch 41–42): VMs 141 `pve01-nested`, 142 `pve02-nested`, 143 `pve03-nested` on `vmbr1`, addresses 10.99.0.10/.11/.13.
- Example clone/test VMs: 120 `vm-test120`, 121 (temporary, deleted after the exercise).
- RBAC example (Ch 38/44): resource pool `pool-dev`, user `devtest@pve`.
- Ceph example networks (Ch 43): public 10.1.0.0/24, cluster 10.2.0.0/24 (dedicated links; not part of the basic lab).
- Temporary LVM-thin practice storage `thin-test` (Ch 10, removed afterwards).
- Share permissions (Ch 18, 24, 34): group **`htshare`**, GID 10000 inside ct-files01 (= host GID 110000); `/tank/shared` owned on the host by 100000:110000, mode 2770 (setgid).
- Guest start-up order (Ch 15): order 1 → 203, 202; order 2 → 100, 200, 201; order 3 → 110, 101.
- Temporary/practice IDs: 120–121 test VMs (192.168.10.120–.121), 190–191 project VMs (192.168.10.130–.131), 210 and 250 practice containers (192.168.10.210, .250), 9200 restore-test copies. All deleted after their exercises.
- Because ct-files01's share is a **bind mount**, vzdump does not back it up: `tank/shared` is protected separately (ZFS snapshots + file-level backup to PBS with proxmox-backup-client, Ch 31–32).
- PBS user `pbs-backup@pbs` (token `pve01`); SMB storage user `pvebackup`; cluster name `htlab`.
- Part 7 additions: imported test VM 120 `vm-imported01` (Ch 35, reuses test ID 120 after Ch 15's test VM is deleted); off-site PBS `pbs-offsite` (user `sync-reader@pbs`, datastore `offsite1`); ESXi import storage `esxi-old`; nightly file-level backup of `/tank/shared` to PBS at 02:30 (backup-id `pve01-shared`).
- Storyline: in Ch 33 the pilot CT 201 on pve01 is backed up (protected) and removed so the migrated CT 201 from pve-old can keep its ID.
