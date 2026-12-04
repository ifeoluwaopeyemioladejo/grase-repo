# Part Four — Virtual Machines and Containers {#part4}

You now have a working Proxmox VE host, pve01, with storage ready: `local` for ISO images and templates, `local-lvm` for guest disks, the ZFS mirror `tank` exposed as `tank-zfs`, and network storage on nas01. Until now the server has been an empty building with the lights on. In Part Four you move in the tenants.

Proxmox VE gives you two kinds of guest, and this part teaches both properly.

**Virtual machines (VMs)** are complete emulated computers. Each runs its own kernel, so a VM can run Debian, Windows, a BSD firewall or almost any other x86-64 operating system. You will build:

- **vm-debian01** (ID 100, 192.168.10.100) — your first Linux VM, created tab by tab through the Create VM wizard and then reproduced from the command line (Chapter 13).
- **vm-win11** (ID 101, 192.168.10.101) — a Windows 11 Pro VM with UEFI firmware, a virtual Trusted Platform Module and VirtIO drivers (Chapter 14).
- **tpl-debian13** (ID 9000) — a cloud-init template from which new Debian servers can be cloned in seconds (Chapter 15).

**Linux containers (LXC)** share the host's kernel and are far lighter than VMs. They suit Linux services such as file sharing, databases and VPN gateways. You will build:

- **ct-debian01** (ID 200, 192.168.10.200) — your first unprivileged container (Chapter 17).
- **ct-files01** (ID 201, 192.168.10.201) — a container with its share directory mounted from the ZFS pool, ready to become the HT Lab Samba file server in Chapter 24 (Chapter 18).

Along the way you will learn the day-to-day management skills that every Proxmox administrator uses: starting and stopping guests safely, cloning, templates, snapshots, resizing disks, moving storage, start order, notes and tags. You will also meet the two ideas that cause beginners the most confusion — the difference between a snapshot and a backup, and the user-ID mapping that makes unprivileged containers safe but makes their file permissions surprising.

| Chapter | What you build in HT Lab |
|---|---|
| 13 Creating Your First Virtual Machine | vm-debian01 (100) |
| 14 Creating a Windows Virtual Machine | vm-win11 (101) |
| 15 Managing Virtual Machines | tpl-debian13 (9000), snapshots, clones |
| 16 Introduction to LXC Containers | Concepts and decisions only |
| 17 Creating and Managing LXC Containers | ct-debian01 (200) |
| 18 LXC Storage and Mount Points | ct-files01 (201) with `/srv/samba/shared` |

Table P4.1 — Part Four chapters and HT Lab outcomes

By the end of Part Four, pve01 hosts real Linux and Windows guests on the flat 192.168.10.0/24 network behind `vmbr0`. Part Five then takes that network apart and rebuilds it with VLANs, firewalls and secure remote access.
