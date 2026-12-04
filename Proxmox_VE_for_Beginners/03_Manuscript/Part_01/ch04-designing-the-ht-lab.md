# Chapter 4 — Designing the HT Lab {#ch4}

You now understand virtualisation, you know what Proxmox VE offers, and you have chosen suitable hardware. Before you install anything, this chapter turns those ideas into a written design for **HT Lab**, the virtualisation environment you will build, expand and protect throughout the rest of the book.

A design does not need to be long or formal. For HT Lab it is a handful of diagrams and tables: what is plugged into what, which addresses each device and guest uses, where data is stored, how it is backed up and how the host's resources are shared. Every later chapter refers back to these decisions. By the end of this chapter you will have your own completed copy, in the companion planning spreadsheets, ready for installation in Part Two.

## 4.1 Learning objectives

By the end of this chapter you will be able to:

- Explain why planning a virtualisation environment before installing it saves time and prevents mistakes.
- Read and draw a physical and a logical network diagram for a small lab.
- Create an IP address allocation plan that avoids conflicts with your router's DHCP pool.
- Build a VM and container inventory with consistent IDs, names and addresses.
- Plan storage allocation across several Proxmox VE storage types.
- Outline a backup strategy that follows the 3-2-1 principle.
- Complete a resource allocation worksheet for CPU, memory and disk.
- Adapt the HT Lab design to your own hardware and network.

**Prerequisites**

- Chapter 1 (consolidation audit).
- Chapter 2 (platform and repository decisions).
- Chapter 3 (hardware choice for `pve01`).
- The companion spreadsheets in `06_Companion_Resources/planning/`: `server_planning.xlsx`, `vm_inventory.xlsx`, `ip_allocation.xlsx` and `storage_planning.xlsx`. Each contains the HT Lab example rows and blank rows for your own values.

## 4.2 Why planning matters

It is tempting to install Proxmox VE and start creating guests straight away. Many people do, and many later find themselves with problems that are tedious to unpick:

- **Address conflicts.** A guest is given a static address that the router's DHCP server later hands to a phone, and both devices lose connectivity intermittently.
- **Inconsistent names and IDs.** Guest 105 is a database, guest 106 is a test VM nobody remembers creating, and guest 107 has the same name as a container. Backups and firewall rules become confusing.
- **Storage in the wrong place.** Guest disks end up on the slow disk and backups on the same disk as the guests they protect.
- **Overcommitted memory.** Guests are added until the host starts swapping, and every service slows down.
- **No backup plan** until the day one is needed.

A written plan prevents most of these issues. It also becomes your **documentation**: when something goes wrong months later, or when someone else needs to understand the system, the design tells them what *should* be true. In business, this documentation is often a requirement for audit, insurance or handover.

::: tip
**Keep the design alive.** A plan that is never updated quickly becomes wrong. Whenever you add a guest, change an address or add a disk, update the spreadsheets the same day. Add a short dated entry to a change log describing what you changed and why.
:::

## 4.3 Design principles for HT Lab

HT Lab follows a few simple principles, which you can reuse for any small environment:

1. **One source of truth.** All names, addresses and IDs come from one specification (summarised in this chapter). Nothing is invented on the fly.
2. **Predictable numbering.** Guest IDs and IP addresses follow patterns that let you guess one from the other.
3. **Separate the host from its services.** The Proxmox VE host runs only Proxmox VE; every service runs in a guest.
4. **Separate data from systems.** Guest operating systems live on fast storage; bulk data lives on a separate, redundant pool.
5. **Backups live elsewhere.** Backups are stored on a different machine from the guests, with a second copy on another device and a third off site.
6. **Management is private.** The Proxmox VE web interface is reachable only from the local network and through the VPN.
7. **Grow in phases.** HT Lab starts with a single host and adds storage, services, backups and optional extra nodes as the book progresses.

## 4.4 The physical design

Figure 4.1 shows the physical layout of HT Lab: the devices and how they are cabled.

![Figure 4.1 — HT Lab physical design](../../05_Diagrams/svg/d06-ht-lab-physical.svg){#fig-04-01}

The internet connection enters through the **router**, which also acts as the gateway, DNS forwarder and DHCP server for the management network. A **switch** connects the Proxmox VE hosts, the backup server, the NAS and the administrator's workstation. Table 4.1 lists each physical device.

| Hostname | IP address | Role | Introduced |
|---|---|---|---|
| router | 192.168.10.1 | Gateway, DNS forwarder, DHCP server | Ch 5 |
| switch01 | 192.168.10.2 | Managed switch (unmanaged is fine until Ch 21) | Ch 21 |
| pve01 | 192.168.10.10 | Main Proxmox VE host | Ch 6 |
| pve02 | 192.168.10.11 | Optional second host (migration, cluster) | Parts 7 and 9 |
| pbs01 | 192.168.10.12 | Proxmox Backup Server | Ch 32 |
| pve03 | 192.168.10.13 | Optional third node / QDevice host | Ch 41–43 |
| nas01 | 192.168.10.20 | NAS providing NFS and SMB storage | Ch 12 |
| admin-pc | DHCP | Administrator workstation | Ch 5 |

Table 4.1 — HT Lab physical devices

**You do not need all of this hardware on day one.** The minimum to start is the router you already have, a switch (or a spare port on the router) and `pve01`. The backup server, NAS and extra nodes are added in later parts, and the book explains alternatives where you lack a device: for example, running the NAS role as a small Linux machine or postponing clustering.

**pve01 reference hardware.** Following Chapter 3, the example `pve01` is a used business workstation with a 6–8 core CPU supporting VT-x or AMD-V, 32 GB of RAM, one 500 GB NVMe drive for Proxmox VE and `local-lvm`, two 2 TB SATA hard disks (CMR) that later become the ZFS mirror `tank`, a spare 1 TB SATA disk for `data-hdd`, and an onboard 1GbE NIC named `eno1` in this book, with an optional second NIC `eno2`.

## 4.5 The logical design

Where the physical design shows boxes and cables, the logical design shows how traffic flows between guests and services. Figure 4.2 shows HT Lab's logical layout in Parts Four to Six, when all guests share one flat network.

![Figure 4.2 — HT Lab logical design](../../05_Diagrams/svg/d07-ht-lab-logical.svg){#fig-04-02}

Key points in the logical design:

- **vmbr0** is the main Linux bridge on `pve01`. It is attached to the physical NIC `eno1` and carries the host's management address `192.168.10.10/24`. All guests connect to it in Parts Four to Six, so they appear on the same network as every other device. From Chapter 21 onwards, `vmbr0` becomes VLAN-aware for the optional segmented design.
- **vmbr1** is an isolated bridge with no physical port, using the private network `10.99.0.0/24`. It is used for experiments and for restore tests that must not touch the real network.
- **Internal DNS domain.** Devices and guests use names under `htlab.internal`, for example `pve01.htlab.internal`. The `.internal` top-level domain is reserved for private use.
- **Public services.** The router forwards TCP ports 80 and 443 from its public address `203.0.113.10` to the Traefik reverse proxy on `vm-docker01` (192.168.10.110), which publishes `www.example.com`, `app.example.com` and `status.example.com` (the last restricted to LAN and VPN clients).
- **Remote administration.** The router forwards UDP port 51820 to the WireGuard gateway `ct-wg01` (192.168.10.203). Remote administrators connect to the VPN subnet `10.10.10.0/24` and reach the Proxmox VE web interface from there.
- **Port 8006 is never forwarded** and never routed through Traefik.

::: note
**About the example addresses.** `203.0.113.10` belongs to a block reserved for documentation, and `example.com` is a reserved domain. They will not work on the real internet; substitute your own public address and domain when you reach Part Six.
:::

## 4.6 IP address allocation plan

An IP address plan divides your network into ranges with clear purposes, so that static addresses never collide with addresses handed out automatically. Table 4.2 shows the plan for the HT Lab management network, `192.168.10.0/24`, with gateway and DNS server `192.168.10.1`.

| Range | Purpose | Assigned by | Examples |
|---|---|---|---|
| .1–.9 | Network infrastructure | Static | router .1, switch01 .2, pve-old .9 (temporary, Ch 33) |
| .10–.19 | Proxmox VE and backup hosts | Static | pve01 .10, pve02 .11, pbs01 .12, pve03 .13 |
| .20–.49 | Storage and other infrastructure | Static | nas01 .20 |
| .100–.149 | Virtual machines (last octet = VM ID) | Static | vm-debian01 .100, vm-win11 .101, vm-docker01 .110 |
| .150–.199 | Router DHCP pool | DHCP | admin-pc, phones, laptops |
| .200–.249 | LXC containers (last octet = CT ID) | Static | ct-debian01 .200 … ct-wg01 .203 |

Table 4.2 — HT Lab IP allocation plan for 192.168.10.0/24

The **numbering rule** is that a guest's IP address ends in its Proxmox VE ID: VM 110 is `192.168.10.110`, container 202 is `192.168.10.202`. This makes troubleshooting much easier. It also creates one constraint: **VM IDs 150–199 must not be used on this network**, because those addresses belong to the router's DHCP pool. If you need more VMs on the flat network, use IDs 111–149.

Other networks in the design are summarised in Table 4.3.

| Network | Subnet | Purpose | Introduced |
|---|---|---|---|
| Management / flat LAN | 192.168.10.0/24 | Hosts, guests (Parts 4–6), admin | Ch 6 |
| Isolated lab bridge `vmbr1` | 10.99.0.0/24 | Experiments, restore tests | Ch 20 |
| WireGuard VPN | 10.10.10.0/24 | Server .1, laptop .2, phone .3 | Ch 23 |
| Cluster (corosync) | 10.0.0.0/24 on `eno2` | pve01 .10, pve02 .11, pve03 .13 | Ch 41 |
| VLANs 20–60 | 192.168.20–60.0/24 | Optional segmentation | Ch 21 |

Table 4.3 — Other HT Lab networks

The optional VLAN design (Chapter 21) uses VLAN 10 MGMT (192.168.10.0/24), 20 SERVERS, 30 GUEST, 40 STORAGE, 50 BACKUP and 60 DMZ, each with the matching `192.168.<VLAN>.0/24` subnet. You do not need to understand VLANs yet; they are listed so that you avoid using those subnets for anything else.

::: warning
**Check your router before you assign static addresses.** If your router's DHCP pool covers a different range (many routers default to a large range such as .2–.254), static addresses from this plan may collide with devices that already have leases. **Check first:** log in to your router and note its DHCP range and any reserved addresses; run a quick check from your workstation with `ping 192.168.10.10` before installation — there should be no reply. **Recovery:** if a conflict occurs, shrink the router's DHCP pool to .150–.199 using your router's administration page, then renew the leases of affected devices or restart them. Record the change in your IP plan.
:::

If your existing network uses a different subnet — `192.168.1.0/24` is common — you have two options. Either keep your subnet and translate every HT Lab address (for example, `192.168.10.10` becomes `192.168.1.10`), or reconfigure your router to use `192.168.10.0/24`. Translating is usually easier at home; record your mapping in `ip_allocation.xlsx` so that you can convert the book's examples consistently.

## 4.7 Guest inventory

HT Lab uses a simple numbering scheme for Proxmox VE guest IDs:

- **100–199:** virtual machines.
- **200–299:** LXC containers.
- **9000 and above:** templates.
- **9100 and above:** temporary restore-test copies (for example, a test restore of container 201 becomes 9201).

Names use a prefix that shows the type (`vm-`, `ct-`, `tpl-`), a short role and a two-digit number, all in lower case with hyphens.

### 4.7.1 Virtual machine inventory

| ID | Name | IP | vCPU / RAM / Disk | Purpose (chapter) |
|---|---|---|---|---|
| 100 | vm-debian01 | 192.168.10.100 | 2 / 2 GB / 32 GB | First Debian 13 VM (Ch 13) |
| 101 | vm-win11 | 192.168.10.101 | 4 / 8 GB / 80 GB | Windows 11 Pro VM (Ch 14) |
| 110 | vm-docker01 | 192.168.10.110 | 4 / 6 GB / 64 GB | Docker: website, Traefik, Uptime Kuma (Ch 25–27, 29) |
| 9000 | tpl-debian13 | — | 2 / 2 GB / 32 GB | Debian 13 cloud-init template (Ch 15) |

Table 4.4 — HT Lab virtual machine inventory

### 4.7.2 Container inventory

All HT Lab containers are **unprivileged** and based on the Debian 13 standard template.

| ID | Name | IP | vCPU / RAM / Disk | Purpose (chapter) |
|---|---|---|---|---|
| 200 | ct-debian01 | 192.168.10.200 | 1 / 512 MB / 8 GB | First container (Ch 17) |
| 201 | ct-files01 | 192.168.10.201 | 2 / 1 GB / 8 GB + mp0 | Samba file server, share `/srv/samba/shared` (Ch 18, 24) |
| 202 | ct-db01 | 192.168.10.202 | 2 / 2 GB / 16 GB | PostgreSQL, database `htapp`, user `htapp_user` (Ch 28) |
| 203 | ct-wg01 | 192.168.10.203 | 1 / 512 MB / 4 GB | WireGuard VPN gateway, `wg0` (Ch 23) |

Table 4.5 — HT Lab container inventory

The `mp0` entry for `ct-files01` is a separate *mount point* volume that holds the shared files, kept apart from the container's system disk so that it can live on the redundant ZFS pool. You will create it in Chapter 18 and size it to suit your data.

::: {.screenshot id="fig-04-03"}
**Figure 4.3 —** The companion spreadsheet `vm_inventory.xlsx` with the HT Lab example rows and blank rows for the reader's own guests.
*Capture:* Open `06_Companion_Resources/planning/vm_inventory.xlsx` in LibreOffice Calc or Excel, "Inventory" sheet, column widths readable, rows 1–15 visible.
:::

## 4.8 Storage allocation plan

Proxmox VE refers to every place it can store data by a **storage ID**. Each storage can hold particular *content types*: disk images, container volumes, ISO images, container templates and backups. Table 4.6 shows HT Lab's storage plan; the storage types are explained fully in Part Three.

| Storage ID | Type and backing | Content | Introduced |
|---|---|---|---|
| `local` | Directory, `/var/lib/vz` on the NVMe | ISO images, CT templates, early backups | Ch 6 |
| `local-lvm` | LVM-thin pool `pve/data` on the NVMe | VM disks, CT volumes | Ch 6 |
| `data-hdd` | Directory, ext4 at `/mnt/data-hdd` (or `/mnt/pve/data-hdd` if created in the GUI) on the spare 1 TB disk | Backups, ISO images | Ch 10 |
| `tank-zfs` | ZFS pool `tank` (mirror of two HDDs) | VM disks, CT volumes (data) | Ch 11 |
| `nas-nfs` | NFS, `nas01:/srv/nfs/proxmox` | Backups, ISO images | Ch 12 |
| `nas-smb` | SMB/CIFS, `//nas01/proxmox` | Backups, ISO images | Ch 12 |
| `pbs01-store1` | Proxmox Backup Server `pbs01`, datastore `store1` | Backups | Ch 32 |

Table 4.6 — HT Lab storage plan

::: note
**Disks for `data-hdd` and `tank`.** The reference `pve01` has two 2 TB hard disks for the ZFS mirror `tank` (Chapter 11). Chapter 10 creates `data-hdd` on a further disk (a spare 1 TB HDD in the book's examples). If you have only two HDDs, decide now whether you will add a third disk or follow Chapter 10's two-disk route, which uses one HDD for `data-hdd` temporarily and removes it before `tank` is built. Reusing a disk erases everything on it, so never place your only copy of any data on a disk you plan to reuse.
:::

**Capacity check.** Add up the guest disks from Tables 4.4 and 4.5:

- VM disks: 32 + 80 + 64 = 176 GB, plus 32 GB for the template = 208 GB.
- Container root disks: 8 + 8 + 16 + 4 = 36 GB.
- **Total provisioned: 244 GB**, excluding `ct-files01`'s data volume.

LVM-thin and ZFS allocate space only as data is written (*thin provisioning*), so actual use starts much lower. Even so, plan as if the disks will fill: on a 500 GB NVMe drive, the installer reserves space for the Proxmox VE root file system and swap, and the rest becomes the `local-lvm` thin pool. 244 GB of guest disks fits with room to grow, but you should monitor thin-pool usage (Chapter 10), because an overfilled thin pool can cause guests to stop or corrupt data.

The `tank` mirror of two 2 TB disks provides roughly 2 TB of redundant space (a mirror stores everything twice, and ZFS reserves some space for itself). It holds `ct-files01`'s shared data and, later, any guest disks you move off the NVMe.

::: {.screenshot id="fig-04-04"}
**Figure 4.4 —** The companion spreadsheet `storage_planning.xlsx` showing the HT Lab storage IDs and the capacity calculation.
*Capture:* "Storage" sheet with the formula cells for provisioned and remaining capacity visible.
:::

## 4.9 Backup strategy

Backups are designed now, even though you will implement them in Part Seven, because they affect your hardware and storage choices. HT Lab follows the **3-2-1 principle**: at least **three** copies of important data, on **two** different devices or media, with **one** copy off site.

| Copy | When | What | Where | Retention |
|---|---|---|---|---|
| 1 | Daily 01:00 | All guests (snapshot mode) | `pbs01-store1` | 7 daily, 4 weekly, 6 monthly |
| 2 | Sunday 03:00 | Critical guests 201, 202 (vzdump, zstd) | `nas-nfs` | Last 4 |
| 3 | Scheduled sync | PBS datastore | Off-site PBS or encrypted copy | As policy |
| Database | Nightly 00:30 | `pg_dump` of `htapp` | `/var/backups/postgresql` in ct-db01 | As policy |

Table 4.7 — HT Lab backup schedule

The database dump runs before the nightly guest backup, so the guest backup of `ct-db01` also captures a consistent database dump. **Restore tests** are part of the strategy: once a month, a backup is restored to a 9xxx ID on the isolated bridge `vmbr1` and checked. A backup that has never been restored is only a hope.

::: production
**Lab versus production.** HT Lab's schedule is a sensible starting point. A business should set backup frequency from its *recovery point objective* (how much data it can afford to lose) and its *recovery time objective* (how quickly it must be running again). Chapter 30 explains these terms and how to choose them.
:::

## 4.10 Resource allocation worksheet

The final part of the design checks that the guests fit on the host. Table 4.8 totals the HT Lab inventory against the 32 GB reference `pve01`. The template (9000) is not included because templates do not run.

| Guest | vCPU | RAM (GB) | Disk (GB) |
|---|---|---|---|
| 100 vm-debian01 | 2 | 2 | 32 |
| 101 vm-win11 | 4 | 8 | 80 |
| 110 vm-docker01 | 4 | 6 | 64 |
| 200 ct-debian01 | 1 | 0.5 | 8 |
| 201 ct-files01 | 2 | 1 | 8 (+ mp0) |
| 202 ct-db01 | 2 | 2 | 16 |
| 203 ct-wg01 | 1 | 0.5 | 4 |
| **Total (running guests)** | **16** | **20** | **212 (+ mp0)** |

Table 4.8 — HT Lab resource allocation worksheet

Now compare the totals with the host:

**Memory.** On a 32 GB host:

- Guests: 20 GB.
- Proxmox VE host: allow about 2 GB.
- ZFS cache for `tank`: plan 4 GB (Chapter 11 sets the ZFS cache limit on `pve01` to 4 GiB).
- **Planned total: about 26 GB**, leaving roughly 6 GB (about 19 per cent) of headroom.

That headroom matters: it covers backups, updates, short peaks and the next guest you decide to add.

**CPU.** 16 vCPUs on a 6-core, 12-thread processor is a ratio of about 1.3 vCPUs per thread (2.7 per core); on an 8-core, 16-thread processor it is 1 per thread (2 per core). Both are comfortable for HT Lab's mostly idle services. Note that the Windows VM is the most demanding guest; if the host feels slow, it is the first place to look (Chapter 36).

**Disk.** 212 GB of running-guest disks plus the 32 GB template, as calculated in Section 4.8, fits on the 500 GB NVMe drive.

::: tip
**If your host is smaller.** On a 16 GB host, leave `vm-win11` stopped except when you need it, or reduce its memory to 4 GB for light use, and do not run ZFS on the boot drive. On an 8 GB host, follow the containers-first path in Table 3.5 and skip the Windows VM. Record any changes in your worksheet so that you remember why your values differ from the book's.
:::

::: {.screenshot id="fig-04-05"}
**Figure 4.5 —** The resource worksheet in `server_planning.xlsx` showing HT Lab totals and remaining headroom.
*Capture:* "Resources" sheet with totals row and the host capacity cells visible; formulas calculating headroom percentage.
:::

## 4.11 Build phases

HT Lab grows in stages, matching the parts of this book:

1. **Part Two — Install.** `pve01` installed at 192.168.10.10 with `local` and `local-lvm`; no-subscription repository; administrator `htadmin@pve`.
2. **Part Three — Storage.** `data-hdd`, the ZFS pool `tank` (`tank-zfs`), then `nas-nfs` and `nas-smb`.
3. **Part Four — Guests.** VMs 100 and 101, template 9000, containers 200 and 201.
4. **Part Five — Networking.** Bridges, optional VLANs, firewall, and `ct-wg01` for remote access.
5. **Part Six — Services.** Samba on `ct-files01`, Docker on `vm-docker01`, website and Traefik, PostgreSQL on `ct-db01`, and the complete self-hosted environment.
6. **Part Seven — Backups and migration.** Backup jobs, `pbs01`, restore tests and migrations.
7. **Parts Eight and Nine — Operate and scale.** Monitoring, security, updates, and optionally `pve02` and `pve03` for clustering.

## 4.12 Security considerations in the design

Security choices made now are far easier than changes later:

- **Private management.** Port 8006 and SSH to hosts are reachable only from the LAN and the VPN.
- **Minimal port forwarding.** The router forwards only TCP 80 and 443 to Traefik and UDP 51820 to WireGuard.
- **Named administrator.** Day-to-day administration uses `htadmin@pve`; `root@pam` is kept for emergencies (Chapter 8).
- **Unprivileged containers** for every LXC guest.
- **No secrets in documents.** Your planning spreadsheets should never contain passwords. Use a password manager and write `<STRONG-PASSWORD>`-style placeholders in documentation.
- **Backups separated** from the host, with an off-site copy.

## 4.13 Common mistakes

- **Overlapping static addresses with the DHCP pool.**
- **Using VM IDs that break the numbering rule** (for example, VM 160, whose matching address falls in the DHCP pool).
- **Planning backups on the same disk as the guests.**
- **Forgetting the host and ZFS cache** in the memory worksheet.
- **Storing passwords in the planning spreadsheets.**
- **Not updating the design** after changes, so that it stops matching reality.
- **Copying the book's subnet** without checking that it matches, or can be made to match, your own network.

## 4.14 Troubleshooting the plan

| Symptom | Likely cause | Fix |
|---|---|---|
| Memory total exceeds 90% of host RAM | Too many or too large guests | Reduce allocations, stop optional guests, or add RAM |
| An HT Lab address is already in use | Existing device or DHCP lease | Move the device, adjust the DHCP pool, or choose another address and record it |
| Your router uses 192.168.1.0/24 | Different home network | Translate addresses consistently and record the mapping |
| No second machine for pbs01 | Hardware limits | Use `nas-nfs` or `data-hdd` for backups until Ch 32; see Ch 32 alternatives |

Table 4.9 — Planning troubleshooting

## 4.15 Practical exercise: complete your own design worksheet

Use the companion spreadsheets. Each workbook has an example section populated with HT Lab values and a blank section for yours.

1. **Network facts.** In `ip_allocation.xlsx`, record your router's address, subnet, DNS server and current DHCP range. Decide whether you will use `192.168.10.0/24` or translate to your own subnet.
2. **IP plan.** Fill in the blank rows with your hosts and guests, following the ranges in Table 4.2 (or your translated equivalents). Mark each as static or DHCP.
3. **Inventory.** In `vm_inventory.xlsx`, list the guests you plan to build. Start with the HT Lab guests, then add any services from your Chapter 1 audit, choosing VM or container for each.
4. **Storage.** In `storage_planning.xlsx`, record your disks and map them to storage IDs. Check that the provisioned total fits each storage with at least 20 per cent spare.
5. **Resources.** In `server_planning.xlsx`, enter your host's CPU threads and RAM and confirm the headroom calculation shows a positive value of at least 10 per cent.
6. **Backups.** Write down where each of your three backup copies will live. If you do not yet have a second device, note the interim plan.
7. **Diagrams.** Sketch your own physical and logical diagrams on paper, based on Figures 4.1 and 4.2, using your addresses.
8. **Review.** Check every row against the common mistakes in Section 4.13.

Keep these files with your lab documentation; you will refer to them during installation in Chapter 6.

## 4.16 Verification checklist

- [ ] I have recorded my router's subnet, gateway and DHCP range.
- [ ] My IP plan has no static addresses inside the DHCP pool.
- [ ] Every planned guest has an ID, name, IP address and resource allocation.
- [ ] Guest IDs follow the 100/200/9000/9100 scheme, and VM IDs avoid the DHCP range.
- [ ] Each storage ID has a defined purpose and capacity check.
- [ ] My backup plan includes at least two devices and an off-site copy (or a dated plan to add one).
- [ ] My memory worksheet includes the host and ZFS cache and shows at least 10 per cent headroom.
- [ ] My planning files contain no passwords.

## 4.17 Chapter summary

Planning turns a pile of hardware into an environment you can understand, maintain and explain. HT Lab's design consists of a physical diagram (router, switch, `pve01`, and later `pbs01`, `nas01` and optional extra nodes), a logical diagram (guests on `vmbr0`, an isolated `vmbr1`, a VPN for remote management, and a reverse proxy for public services), an IP address plan that keeps static addresses away from the DHCP pool, a guest inventory with predictable IDs and names, a storage plan mapping content to storage IDs, a 3-2-1 backup strategy with monthly restore tests, and a resource worksheet showing that 20 GB of guests fit comfortably on a 32 GB host.

With your own version of these worksheets complete, you are ready to prepare for installation in Chapter 5.

## 4.18 Review questions

1. Give three problems that a written design helps prevent.
2. What is the difference between a physical and a logical network diagram?
3. Why does HT Lab use the last octet of a guest's IP address to match its Proxmox VE ID?
4. Why must VM IDs 150–199 not be used on the HT Lab flat network?
5. What is the purpose of the isolated bridge `vmbr1`?
6. Which ports does the HT Lab router forward, and to which guests? Which port is never forwarded?
7. Explain the 3-2-1 backup principle and how HT Lab applies it.
8. Why does the PostgreSQL dump in `ct-db01` run before the nightly guest backup?
9. Using Table 4.8, calculate the memory headroom on a 32 GB host after allowing 2 GB for the host and 4 GB for the ZFS cache.
10. Why should planning spreadsheets never contain passwords?
