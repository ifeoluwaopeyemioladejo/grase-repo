# Chapter 9 — Understanding Proxmox Storage {#ch9}

Every virtual machine (VM) and container you build in HT Lab needs somewhere
to live: a virtual disk for its operating system, an installer image to boot
from, a template to clone, a place to write backups. Proxmox Virtual
Environment (Proxmox VE) handles all of this through a single storage layer
that can talk to local disks, network file servers and distributed clusters
in the same way.

This chapter is mostly concepts, but they are concepts you will use every
day. By the end you will be able to look at pve01's storage list in the web
interface, read `/etc/pve/storage.cfg` line by line, and explain why the
installer created two storages instead of one. You will also plan where each
kind of HT Lab data will go — a plan that Chapters 10, 11 and 12 then build.

## 9.1 Learning objectives

By the end of this chapter you will be able to:

- Explain what a Proxmox *storage* is and how it differs from a physical disk.
- Describe the main storage types: directory, Logical Volume Manager (LVM),
  LVM-thin, ZFS, Network File System (NFS), Server Message Block (SMB/CIFS),
  Internet Small Computer Systems Interface (iSCSI), Ceph and Proxmox Backup
  Server (PBS).
- Distinguish file-level from block-level storage, and shared from local
  storage.
- Name each content type (`images`, `rootdir`, `iso`, `vztmpl`, `backup`,
  `snippets`, `import`) and say which storage types can hold it.
- Read and explain the entries in `/etc/pve/storage.cfg`.
- State which storage types support snapshots and thin provisioning.
- Plan the HT Lab storage layout.

**Prerequisites**

- pve01 installed and updated (Chapters 6 and 8).
- You can sign in to the web interface as `htadmin@pve` (Chapter 8) and open
  a shell on pve01 as `root` (Chapter 7).

## 9.2 Disks, volumes and storages

Three words get mixed up constantly, so it is worth fixing them now.

- A **disk** is a physical device: the 500 GB NVMe (Non-Volatile Memory
  Express) solid-state drive in pve01, or one of its two 2 TB SATA (Serial
  ATA) hard disks. Linux names them `/dev/nvme0n1`, `/dev/sda`, `/dev/sdb`
  and so on.
- A **volume** is a piece of space handed to one guest: a VM's virtual hard
  disk, a container's root file system, a single ISO file. Proxmox names
  volumes with a *volume ID* such as `local-lvm:vm-100-disk-0` or
  `local:iso/debian-13.N.0-amd64-netinst.iso` — the part before the colon is
  the storage, the part after is the volume within it.
- A **storage** (sometimes called a *storage pool* in the documentation) is a
  configured place where Proxmox may create, list and delete volumes. It has
  an ID (`local`, `local-lvm`, later `tank-zfs` and `nas-nfs`), a type, a
  backing location and a list of allowed content.

A single disk can host several storages, and one storage can span several
disks. On pve01 the NVMe drive holds both `local` and `local-lvm`, while in
Chapter 11 the storage `tank-zfs` will span two hard disks.

The important idea is that **Proxmox only manages what you have configured as
a storage**. Plugging in a new disk does nothing until you prepare it and add
it, which is exactly what Chapter 10 walks through.

![Figure 9.1 — The Proxmox VE storage layer on pve01: local storages, ZFS, network storages and PBS, with the content each one holds](../../05_Diagrams/svg/d09-storage-architecture.svg){#fig-09-01}

Figure 9.1 shows the full HT Lab storage design you will have built by the
end of Part Seven. Do not worry if some boxes are unfamiliar yet; each one is
explained in this chapter.

## 9.3 File-level and block-level storage

Proxmox storage types fall into two families.

**File-level storage** presents a file system — a tree of directories and
files. A VM disk on file-level storage is an ordinary file, either in *raw*
format (a byte-for-byte image) or in *qcow2* format (QEMU Copy-On-Write
version 2, a format that supports internal snapshots and grows as data is
written). ISO images, container templates and backup archives are also just
files. Directory, NFS, SMB/CIFS and CephFS storages are file-level.

**Block-level storage** hands out raw blocks of space — logical volumes,
ZFS volumes or network block devices. There is no file system between
Proxmox and the space, so you cannot put an ISO image or a backup archive on
it directly. Block storage is used for VM disks and container root file
systems. LVM, LVM-thin, iSCSI and Ceph RADOS Block Device (RBD) are
block-level. ZFS is a little of both: Proxmox's ZFS storage type stores VM
disks as block devices (*zvols*) and container volumes as file systems
(*datasets*), as you will see in Chapter 11.

This distinction explains a common beginner puzzle: "Why can't I upload an
ISO to `local-lvm`?" Because `local-lvm` is block storage, and ISO files need
a file system.

## 9.4 The storage types you will meet

Proxmox VE 9.3 ships plugins for many storage back ends. Table 9.1 lists the
ones a beginner is likely to meet. The *type* column is the keyword used in
`storage.cfg` and on the command line.

| Storage | Type keyword | Level | Shared? | Typical use in HT Lab |
|---|---|---|---|---|
| Directory | `dir` | File | No | `local`, `data-hdd` |
| LVM | `lvm` | Block | Only on shared LUN | Not used |
| LVM-thin | `lvmthin` | Block | No | `local-lvm` |
| ZFS (local) | `zfspool` | Block + file | No | `tank-zfs` |
| NFS | `nfs` | File | Yes | `nas-nfs` |
| SMB/CIFS | `cifs` | File | Yes | `nas-smb` |
| iSCSI | `iscsi` | Block | Yes | Overview only |
| Ceph RBD | `rbd` | Block | Yes | Chapter 43 |
| CephFS | `cephfs` | File | Yes | Chapter 43 |
| Proxmox Backup Server | `pbs` | Backup | Yes | `pbs01-store1` |

Table 9.1 — Common Proxmox VE storage types

### 9.4.1 Directory

A directory storage is simply a folder on a mounted file system. Proxmox
creates a standard set of sub-folders inside it — `images/` for VM disks,
`template/iso/` for ISO images, `template/cache/` for container templates,
`dump/` for backups, `snippets/` for snippets and `import/` for import
sources. The installer's `local` storage is a directory storage at
`/var/lib/vz`.

Directory storage is the easiest to understand and to inspect with ordinary
Linux tools. Its weakness for VM disks is that snapshots depend on the qcow2
file format rather than on the storage itself.

### 9.4.2 LVM and LVM-thin

The Logical Volume Manager (LVM) is a Linux layer that combines disks or
partitions (*physical volumes*, PVs) into a *volume group* (VG) and then
carves the VG into *logical volumes* (LVs). Each VM disk becomes one LV.

Classic (thick) LVM allocates the full size of a volume immediately: a 32 GB
virtual disk consumes 32 GB of the volume group at once. Its strength is that
it also works on a shared block device such as an iSCSI or Fibre Channel
LUN (Logical Unit Number), which several nodes can see at once.

**LVM-thin** adds a *thin pool* inside the volume group. Volumes created in a
thin pool consume space only as data is actually written, and they support
efficient snapshots. The installer's `local-lvm` is an LVM-thin pool called
`data` inside the volume group `pve`. LVM-thin is local-only: it cannot be
shared between nodes.

::: version
**Proxmox VE 9 — snapshots on thick LVM.** Proxmox VE 9.0 introduced
snapshots for thick LVM storage, implemented as *volume chains* (each
snapshot becomes a separate volume, and the running disk continues in a new
one). It is enabled per storage (option `snapshot-as-volume-chain`) and
applies only to disks created after it is switched on. It started as a
technology preview; shortly before the 9.3 release Proxmox declared it ready
for production use. HT Lab does not use thick LVM, so you will not need it;
check the current storage documentation before relying on it.
:::

### 9.4.3 ZFS

ZFS is a combined volume manager and file system with built-in checksums,
compression, snapshots and software RAID (Redundant Array of Independent
Disks). Proxmox can install its own root file system on ZFS, and it can use
any ZFS pool as a `zfspool` storage. Chapter 11 is devoted to it; for now,
remember that ZFS is local to one node, supports thin provisioning and
snapshots, and likes memory.

### 9.4.4 NFS and SMB/CIFS

The Network File System (NFS) and Server Message Block (SMB) — whose older
dialect was called the Common Internet File System (CIFS), which is why
Proxmox calls the storage type `cifs` — are protocols for sharing a
directory across the network. Proxmox mounts the share under
`/mnt/pve/<storage-id>` and then treats it like a directory storage. Because
every node can mount the same share, they are **shared** storages.

In HT Lab, nas01 provides both an NFS export and an SMB share (Chapter 12).
NFS is the more natural fit for Linux hosts; SMB is useful when the file
server is a Windows machine or a NAS (Network Attached Storage) appliance
that is easier to manage through SMB.

### 9.4.5 iSCSI

iSCSI carries block-device commands over an IP network. A storage server (the
*target*) exports LUNs, and Proxmox (the *initiator*) sees them as disks.
You can use LUNs directly as VM disks or, more commonly, put an LVM volume
group on top of one LUN so that Proxmox can carve it up. iSCSI is common in
business environments with a storage area network (SAN); HT Lab covers it
only as an overview in Chapter 12.

### 9.4.6 Ceph

Ceph is a distributed storage system that spreads data across disks in
several nodes and keeps multiple copies. Proxmox integrates it closely: RBD
provides block storage for VMs and containers, and CephFS provides a shared
file system. It needs at least three nodes and fast networking to make sense,
so it appears only in Chapter 43.

### 9.4.7 Proxmox Backup Server

A PBS storage points at a datastore on a Proxmox Backup Server. It holds only
backups, which are deduplicated and can be verified and encrypted. HT Lab's
`pbs01-store1` arrives in Chapter 32.

::: version
**GlusterFS.** Older editions of Proxmox VE included a GlusterFS storage
plugin. It is not available in Proxmox VE 9; if you see it in older guides,
ignore it. Check the Proxmox VE 9 upgrade notes if you are migrating an
older cluster that used it.
:::

## 9.5 Shared versus local storage

A **local** storage is reachable only from the node that owns it. A
**shared** storage presents the same data to every node in a cluster.

On a single host like pve01 this hardly matters. It starts to matter in Part
Nine, when you add pve02:

- With **shared** storage, live migration of a VM only moves its memory and
  state; the disk stays where it is. High availability (HA) can restart a
  guest on a surviving node because its disk is still reachable.
- With **local** storage, migration must copy the whole disk over the network,
  and HA needs replication (ZFS) to have a recent copy on the other node.

Note a subtle trap: the **Shared** flag in a storage definition tells Proxmox
that the *same* data is visible from every node. It does not make anything
shared. If you tick it on a local directory, Proxmox will believe the data is
present on every node and may make wrong decisions during migration. Only set
it when the underlying storage genuinely is shared — which, for NFS, SMB,
Ceph and PBS, Proxmox does for you.

## 9.6 Content types

Every storage declares which kinds of data it accepts. The web interface
calls this field **Content**; in `storage.cfg` it is the `content` line.
Table 9.2 lists the content types.

| Content keyword | Shown in GUI as (approx.) | What it holds |
|---|---|---|
| `images` | Disk image | VM virtual disks |
| `rootdir` | Container | Container root file systems and mount points |
| `iso` | ISO image | Installer and other CD/DVD images |
| `vztmpl` | Container template | Downloaded LXC template archives |
| `backup` | VZDump backup file | Backup archives created by `vzdump` |
| `snippets` | Snippets | Hook scripts, cloud-init user data and similar |
| `import` | Import | OVA/OVF files and disk images for the import wizard |

Table 9.2 — Proxmox VE content types

Proxmox VE 9.3 also offers finer-grained guest types (`vm-vol`, `vm-state`,
`ct-vol`) for advanced layouts; `images` and `rootdir` include them, and are
all HT Lab needs.

A few practical rules follow from Section 9.3:

- `iso`, `vztmpl`, `backup`, `snippets` and `import` need **file-level**
  storage (directory, NFS, SMB, CephFS). PBS storages hold `backup` only.
- `images` and `rootdir` can live on file-level or block-level storage.
- A storage only shows menus for the content you allowed. If the **ISO
  Images** entry is missing from a storage's panel, its content list does not
  include `iso`.

::: note
**The `import` content type.** The `import` content type appeared during the
Proxmox VE 8 series alongside the guest import features: a file-based storage
with `import` enabled gains an `import/` folder where you can place OVA or OVF
appliance files (and, in newer releases, individual disk images) and then
import them as VMs from the web interface. It is available in Proxmox VE 9.
You will not need it until you migrate guests from other platforms (Chapter
35), so HT Lab
does not enable it on its storages by default.
:::

Allow only the content a storage should hold. Keeping VM disks off `local`
and backups off `local-lvm` protects the root file system from filling up,
and it makes the storage list easier to read.

## 9.7 Thin provisioning and snapshots

Two features differ sharply between storage types.

**Thin provisioning** means a volume only uses physical space for data that
has actually been written. A 64 GB virtual disk that contains 6 GB of data
occupies about 6 GB. This lets you *over-commit*: create more virtual capacity
than you physically have, on the assumption that guests will not fill their
disks at once. The risk is obvious — if they do, the pool runs out of space
and every guest on it can stop or corrupt data. Over-commit consciously and
monitor free space (Chapter 37).

**Snapshots** record the state of a disk (and optionally the VM's memory) at
a moment in time so you can roll back. A snapshot is not a backup — it lives
on the same storage as the disk and is lost with it.

![Figure 9.2 — Snapshot versus backup: a snapshot depends on the original storage; a backup is an independent copy elsewhere](../../05_Diagrams/svg/d23-snapshot-vs-backup.svg){#fig-09-02}

Table 9.3 summarises support, based on the storage overview in the Proxmox
VE administration guide.

| Storage type | Snapshots | Thin provisioning | Notes |
|---|---|---|---|
| Directory, NFS, SMB/CIFS | With qcow2 | qcow2 / sparse raw | Format-dependent |
| LVM (thick) | Yes, if enabled (PVE 9) | No | Volume-chain snapshots |
| LVM-thin | Yes | Yes | Local only |
| ZFS (`zfspool`) | Yes | Yes (`sparse`) | Local; replication |
| Ceph RBD | Yes | Yes | Shared, 3+ nodes |
| iSCSI (direct LUN) | No | No | Use LVM on top |
| PBS | n/a | n/a | Backups only |

Table 9.3 — Snapshot and thin-provisioning support by storage type

::: tip
If you want snapshots of VM disks, choose LVM-thin, ZFS or Ceph — or use the
qcow2 format on a file-level storage. In HT Lab, `local-lvm` and `tank-zfs`
both support snapshots, which Chapter 15 relies on.
:::

## 9.8 Reading `/etc/pve/storage.cfg`

All storage definitions live in one file: `/etc/pve/storage.cfg`. It sits
inside `/etc/pve`, the Proxmox cluster file system (pmxcfs), so in a cluster
every node sees the same file. That is why a storage you add on one node
appears in the storage list of every node — and why you should restrict a
local storage to the nodes that actually have it (the **Nodes** field).

Open a shell on pve01 (**pve01 → Shell** in the web interface, or SSH) and
display the file:

```bash
cat /etc/pve/storage.cfg
```

On a fresh installation onto ext4 or XFS with LVM, the file looks broadly
like this:

Example output (illustrative — your values will differ):

```text
dir: local
        path /var/lib/vz
        content iso,vztmpl,backup

lvmthin: local-lvm
        thinpool data
        vgname pve
        content rootdir,images
```

Each block is one storage:

- The first line is `<type>: <storage-id>`. `dir: local` defines a directory
  storage with the ID `local`.
- Indented lines are options, one per line, indented with whitespace (a tab
  in files Proxmox writes).
- `path` is the directory for a `dir` storage.
- `content` is the comma-separated list of allowed content types.
- For `lvmthin`, `vgname` names the volume group and `thinpool` the thin pool
  inside it.
- A blank line separates storages.

If you installed Proxmox onto ZFS instead, you will see a `zfspool: local-zfs`
entry pointing at `rpool/data` instead of `local-lvm`.

By the end of Part Three, pve01's file will contain more entries. Here is a
preview of the `data-hdd`, `tank-zfs` and `nas-nfs` definitions you will
create:

Example (illustrative):

```text
dir: data-hdd
        path /mnt/data-hdd
        content backup,iso
        is_mountpoint yes
        prune-backups keep-all=1

zfspool: tank-zfs
        pool tank
        content images,rootdir
        sparse 1

nfs: nas-nfs
        export /srv/nfs/proxmox
        path /mnt/pve/nas-nfs
        server 192.168.10.20
        content backup,iso
        options vers=4.2
```

Other options you will meet include `nodes` (restrict to listed nodes),
`disable` (temporarily switch off a storage), `shared` (declare a storage as
shared), and `prune-backups` (retention settings for backups, covered in
Chapter 30).

::: warning
**Do not hand-edit `storage.cfg` casually.** A typing mistake can make a
storage disappear from the web interface, which then makes the guests whose
disks live there fail to start. Removing a storage entry does *not* delete
its data, but it does hide it from Proxmox.

*Check first:* prefer the web interface or `pvesm` (below), which validate
input. If you must edit the file, copy it first with
`cp /etc/pve/storage.cfg /root/storage.cfg.bak`.

*Recover:* copy the backup back with
`cp /root/storage.cfg.bak /etc/pve/storage.cfg` and refresh the web
interface.
:::

## 9.9 The `pvesm` command

`pvesm` (Proxmox VE Storage Manager) is the command-line interface to the
same storage layer the web interface uses. A few read-only commands are safe
to try now:

```bash
pvesm status                 # every storage, type, status and usage
pvesm list local             # volumes on the storage 'local'
pvesm list local-lvm         # volumes on 'local-lvm'
pvesm path local-lvm:vm-100-disk-0   # map a volume ID to a path
```

The last command will fail until VM 100 exists in Chapter 13; that is
expected.

Example output of `pvesm status` (illustrative — your values will differ):

```text
Name            Type     Status     Total (KiB)      Used (KiB) Available (KiB)        %
local            dir     active        98497780         4521332        88926732    4.59%
local-lvm    lvmthin     active       365772800               0       365772800    0.00%
```

The sizes are in kibibytes (KiB). `active` means Proxmox can reach the
storage; `inactive` or a missing line means it cannot — Chapter 12 shows how
to investigate.

Later chapters use `pvesm add`, `pvesm set` and `pvesm remove` to create,
change and remove storage definitions.

## 9.10 Viewing storage in the web interface

**GUI walkthrough**

1. Sign in as `htadmin@pve` at `https://192.168.10.10:8006`.
2. Select **Datacenter → Storage**. This is the cluster-wide list of storage
   definitions — the web view of `storage.cfg`. Note the columns for ID,
   type, content, path or target, whether it is shared, and whether it is
   enabled.

::: {.screenshot id="fig-09-03"}
**Figure 9.3 —** Datacenter → Storage on pve01 showing `local` and `local-lvm`.
*Capture:* Datacenter selected, Storage panel open, both default storages visible with their content columns. Nothing sensitive.
:::

3. Double-click `local` (or select it and click **Edit**) to see its dialog:
   ID, directory, content selection and the nodes it is restricted to. Note
   the **Backup Retention** tab. Click **Cancel** without changing anything.

::: {.screenshot id="fig-09-04"}
**Figure 9.4 —** Edit dialog for the `local` directory storage with the Content drop-down expanded.
*Capture:* Edit: Directory dialog, General tab, Content list open showing available content types. Cancel afterwards.
:::

4. In the resource tree on the left, expand **pve01** and click **local
   (pve01)**. The panel shows a **Summary** with usage graphs and one entry
   per allowed content type — **Backups**, **ISO Images**, **CT Templates**
   and so on.
5. Click **local-lvm (pve01)**. Its panel shows **VM Disks** and **CT
   Volumes** instead, because its content is `images,rootdir`.

::: {.screenshot id="fig-09-05"}
**Figure 9.5 —** The `local-lvm (pve01)` storage summary with usage graph and the VM Disks / CT Volumes entries.
*Capture:* pve01 → local-lvm selected in the resource tree, Summary view. Nothing sensitive.
:::

6. Select **pve01 → Disks**. This lists physical disks, not storages.
   Compare the two views: one disk (the NVMe) backs both storages.

::: {.screenshot id="fig-09-06"}
**Figure 9.6 —** pve01 → Disks listing the NVMe system disk and the two unused hard disks.
*Capture:* Disks panel showing device, type, usage, size and model columns. Blur serial numbers if preferred.
:::

## 9.11 Planning HT Lab storage

With the vocabulary in place, here is the plan for pve01 that the next three
chapters build. It follows the HT Lab specification.

| Storage ID | Type | Backing | Content | Built in |
|---|---|---|---|---|
| `local` | Directory | `/var/lib/vz` on NVMe | iso, vztmpl, backup | Installer |
| `local-lvm` | LVM-thin | `pve/data` on NVMe | images, rootdir | Installer |
| `data-hdd` | Directory | `/mnt/data-hdd`, ext4 | backup, iso | Chapter 10 |
| `tank-zfs` | ZFS | pool `tank`, 2 × HDD mirror | images, rootdir | Chapter 11 |
| `nas-nfs` | NFS | nas01:/srv/nfs/proxmox | backup, iso | Chapter 12 |
| `nas-smb` | SMB/CIFS | //nas01/proxmox | backup, iso | Chapter 12 |
| `pbs01-store1` | PBS | pbs01, `store1` | backup | Chapter 32 |

Table 9.4 — HT Lab storage plan

The reasoning:

- **Fast, small NVMe** holds the operating system and the guests that benefit
  most from speed (`local-lvm`).
- **Redundant hard disks** (`tank-zfs`) hold the guests whose data matters
  most, such as the file server and database, protected against a single
  disk failure.
- **Backups never live only on pve01.** `data-hdd` is a convenient local
  staging area, but the real backup targets are on other machines: nas01 and
  pbs01.

::: production
**Lab versus production.** A production server would normally use
enterprise solid-state disks with power-loss protection, keep the operating
system on its own mirrored pair, and never rely on a single host for backups.
HT Lab's design teaches the same principles with hardware you are likely to
have.
:::

## 9.12 Security and safety considerations

- **Storage and permissions.** Proxmox permissions can be granted per storage
  (path `/storage/<id>`). Chapter 8 gave `htadmin@pve` administrator rights;
  in Chapter 38 you will see how to give other users access to only some
  storages.
- **Backups on the host are not backups.** A backup stored on the same
  machine — `local` or `data-hdd` — disappears with the machine.
- **Credentials.** Network storages may need passwords. Proxmox stores them
  under `/etc/pve/priv/`, which only `root` can read. Never put credentials in
  documentation or screenshots.
- **Free space.** Thin-provisioned pools that fill up can halt guests. Plan
  space with headroom and set up alerts (Chapter 37).

## 9.13 Common mistakes

- Trying to upload an ISO to `local-lvm` or any other block storage.
- Ticking **Shared** on a local directory storage.
- Treating snapshots as backups.
- Deleting a storage entry and assuming the data is gone (it is not) — or the
  reverse, wiping a disk and assuming the storage entry is gone (it is not).
- Letting `local` fill up with backups until the root file system is full.
- Over-committing a thin pool without monitoring it.

## 9.14 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| No "ISO Images" entry on a storage | `iso` not in content list | Edit the storage, add ISO image |
| Storage has a grey `?` icon | Status unavailable | See Section 12.11.1 |
| Storage missing on one node | `nodes` restriction | Check the Nodes field |
| Cannot select a storage for a VM disk | `images` not allowed | Add Disk image to content |
| `pvesm status` shows `inactive` | Back end unreachable or unmounted | Check mount/network |

Table 9.5 — Storage troubleshooting quick reference

## 9.15 Practical exercise

**HT Lab task: document pve01's starting storage.**

1. In the web interface, record every storage in **Datacenter → Storage**
   with its type and content.
2. On the shell, run `cat /etc/pve/storage.cfg` and `pvesm status`. Match each
   line to the GUI view.
3. Run `pvesm list local` and note what is already stored there.
4. In your HT Lab notes (started in Chapter 4), copy Table 9.4 and add a
   column "Status" — mark `local` and `local-lvm` as *done*.
5. Answer in your notes: which of pve01's storages could hold a backup, and
   which could hold a VM disk?

## 9.16 Verification checklist

- [ ] I can explain the difference between a disk, a volume and a storage.
- [ ] I know which HT Lab storages are file-level and which are block-level.
- [ ] I can read each line of `/etc/pve/storage.cfg`.
- [ ] `pvesm status` shows `local` and `local-lvm` as `active`.
- [ ] My HT Lab notes contain the storage plan from Table 9.4.

## 9.17 Chapter summary

A Proxmox storage is a configured place where volumes live, with a type,
a backing location and a list of allowed content. File-level storages
(directory, NFS, SMB/CIFS) can hold any content; block-level storages
(LVM, LVM-thin, iSCSI, RBD) hold VM disks and container volumes, while ZFS
mixes both. Shared storages appear identically on every node, which matters
once you build a cluster. Snapshot and thin-provisioning support differ by
type: LVM-thin, ZFS and Ceph support both natively, file storages rely on
qcow2, and thick LVM gains volume-chain snapshots in Proxmox VE 9.
Everything is defined in `/etc/pve/storage.cfg` and managed with the web
interface or `pvesm`. HT Lab will add `data-hdd`, `tank-zfs`, `nas-nfs` and
`nas-smb` in the next three chapters.

## 9.18 Review questions

1. What is the difference between a disk, a volume and a storage in Proxmox
   VE?
2. Why can you not upload an ISO image to `local-lvm`?
3. Name three file-level and three block-level storage types.
4. What does ticking **Shared** on a storage actually do, and why is it
   dangerous on local storage?
5. Which content type would you enable to store container templates?
6. Which storage types support snapshots natively, and how can you get
   snapshots on a directory storage?
7. Explain thin provisioning and the main risk of over-commitment.
8. Where is the storage configuration file, and why is it the same on every
   node of a cluster?
9. In HT Lab, why are backups planned for nas01 and pbs01 rather than only
   `data-hdd`?
10. What is the status of snapshots on thick LVM in Proxmox VE 9?
