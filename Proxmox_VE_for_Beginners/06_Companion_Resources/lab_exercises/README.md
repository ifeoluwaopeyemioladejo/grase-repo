# HT Lab Guided Projects — Index

Companion to **Chapter 46, Guided Practical Projects** in *Proxmox VE for Beginners* (First Edition, Proxmox VE 9.3).

All values are fictional HT Lab values (management network 192.168.10.0/24, host `pve01` = 192.168.10.10). Replace every `<PLACEHOLDER>` (for example `<VERSION>`, `<TIMESTAMP>`, `<STRONG-PASSWORD>`) with your own value. The procedures are not lab-tested. Check against the chapter and the official documentation as you go.

## How to use this index

1. Work in order the first time. The **Needs** column lists the projects that must be finished first.
2. Times are first-attempt estimates, excluding downloads.
3. Tick **Done** and note the date in your lab notebook. Repeat Projects 18 and 20 regularly (HT Lab repeats the restore test monthly).
4. Projects 19 and 20 need a second host (`pve02`). Projects 17 and 20 work best with Proxmox Backup Server (`pbs01`), and each has a NAS fallback.

| No. | Project | Book section | Needs | Main chapters | Time | Guests / storage touched | Done |
|---|---|---|---|---|---|---|---|
| 1 | Install Proxmox VE | 46.2 | — | 5, 6 | 60 min | pve01 | [ ] |
| 2 | Configure the management network | 46.3 | 1 | 19, 20 | 45 min | vmbr0, vmbr1 | [ ] |
| 3 | Upload an ISO image | 46.4 | 1 | 7, 9 | 15 min | local | [ ] |
| 4 | Create a Debian VM | 46.5 | 1–3 | 13 | 45 min | VM 100 | [ ] |
| 5 | Create a Windows VM | 46.6 | 1–3 | 14 | 75 min | VM 101 | [ ] |
| 6 | Create an unprivileged LXC | 46.7 | 1–2 | 16, 17 | 30 min | CT 200 | [ ] |
| 7 | Clone a VM | 46.8 | 2, 4 | 15 | 30 min | VM 190 (temporary) | [ ] |
| 8 | Create a reusable template | 46.9 | 1–4 | 15 | 45 min | VM 9000, VM 191 (temporary) | [ ] |
| 9 | Add local storage | 46.10 | 1 | 10, 11 | 45 min | data-hdd, tank-zfs | [ ] |
| 10 | Configure network storage | 46.11 | 1–2 | 12 | 40 min | nas-nfs, nas-smb | [ ] |
| 11 | Build a Samba file server | 46.12 | 6, 9 | 18, 24 | 60 min | CT 201, tank/shared | [ ] |
| 12 | Deploy Docker | 46.13 | 8 | 25 | 45 min | VM 110 | [ ] |
| 13 | Host a website | 46.14 | 12 | 26 | 30 min | VM 110 | [ ] |
| 14 | Configure a reverse proxy | 46.15 | 13 | 27 | 60 min | VM 110, router 80/443 | [ ] |
| 15 | Configure WireGuard | 46.16 | 6 | 22, 23 | 60 min | CT 203, router UDP 51820 | [ ] |
| 16 | Deploy a database server | 46.17 | 6 (12) | 28 | 45 min | CT 202 | [ ] |
| 17 | Create a scheduled backup | 46.18 | 10, 11, 16 | 31, 32 | 40 min | pbs01-store1, nas-nfs | [ ] |
| 18 | Restore a deleted laboratory container | 46.19 | 6, 17 | 31 | 30 min | CT 200, CT 9200 (temporary) | [ ] |
| 19 | Migrate a guest between hosts | 46.20 | 4, 6 + pve02 | 33, 41 | 45 min | VM 100, CT 200 | [ ] |
| 20 | Recover from a simulated server failure | 46.21 | 17–19 | 30–32 | 120 min | 110, 201, 202, 203 on pve02 | [ ] |

**Total estimated time:** about 16 hours (965 minutes) for a first pass through all twenty projects.

## Suggested study plans

- **Weekend sprint (single host):** Projects 1–4, 6, 9, 10, 17, 18.
- **Services track:** Projects 11–16 after the foundation projects.
- **Resilience track (needs pve02 and pbs01):** Projects 17–20.

## Temporary IDs and addresses used in the projects

| Item | Value | Removed in |
|---|---|---|
| Practice clone | VM 190 `vm-clone-test`, 10.99.0.190 on vmbr1 | Project 7 clean-up |
| Template test clone | VM 191 `vm-tpl-test`, 192.168.10.131 | Project 8 clean-up |
| Restore test copy | CT 9200 `ct-restore-test`, 10.99.0.200 on vmbr1 | Project 18 clean-up |
