# Part Three — Storage Management {#part3}

By the end of Part Two, pve01 is installed, updated and reachable at
`https://192.168.10.10:8006`, and you sign in as `htadmin@pve`. It already
has two storage entries that the installer created for you: `local` and
`local-lvm`. That is enough to start a virtual machine, but not enough for
a server you intend to trust with real services.

Part Three turns pve01's disks into a deliberate storage design. You will
learn what each Proxmox storage type is for, then add three kinds of storage
to HT Lab, one chapter at a time:

- **Chapter 9 — Understanding Proxmox Storage.** The vocabulary: storage
  types, content types, shared versus local storage, thin provisioning,
  snapshots and the one configuration file that ties it all together,
  `/etc/pve/storage.cfg`.
- **Chapter 10 — Configuring Local Storage.** Identifying disks safely,
  preparing a dedicated disk as the directory storage `data-hdd`, practising
  with an LVM-thin pool, uploading the Debian 13 installer image, downloading
  the `debian-13-standard` container template and moving virtual disks
  between storages.
- **Chapter 11 — ZFS for Beginners.** Building the mirrored ZFS pool `tank`
  from pve01's two hard disks, adding it as `tank-zfs`, and practising
  snapshots, scrubs and a disk replacement before any real data depends on
  it.
- **Chapter 12 — Network Storage.** Building a small Debian file server,
  nas01, and connecting it to pve01 as `nas-nfs` and `nas-smb` so that later
  chapters have somewhere other than pve01 to keep ISO images and backups.

Storage is where beginners lose data, so these chapters are deliberately
careful. Every command that can erase a disk is preceded by a warning box
that tells you what it destroys, how to check that you have the right disk,
and what recovery is possible. Read those boxes every time, even when the
command looks familiar.

When you finish Part Three, pve01's storage will match the HT Lab storage plan in
Table 4.6 (except `pbs01-store1`, which arrives in Chapter 32), and Part
Four can begin creating virtual machines and containers on it.
