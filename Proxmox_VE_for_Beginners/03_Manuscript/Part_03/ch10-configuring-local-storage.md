# Chapter 10 — Configuring Local Storage {#ch10}

In Chapter 9 you planned HT Lab's storage on paper. In this chapter you put
the first part of that plan on pve01's own disks. You will learn to identify
disks with certainty before touching them, add a dedicated disk as the
directory storage `data-hdd`, practise building an LVM-thin pool, upload the
Debian 13 installer image that Chapter 13 needs, download the
`debian-13-standard` container template that Chapter 17 needs, and move a
virtual disk from one storage to another.

This is also the chapter where you first run commands that can destroy data.
The single most important skill here is not any particular command — it is
the habit of proving which disk you are about to change before you change it.

## 10.1 Learning objectives

By the end of this chapter you will be able to:

- Identify disks reliably using `lsblk`, `blkid` and `/dev/disk/by-id`.
- Inspect space with `df -h`, `du -sh`, `pvs`, `vgs`, `lvs` and
  `pvesm status`.
- Wipe a disk safely and create a directory storage, both in the web
  interface and on the command line.
- Create and remove an LVM-thin pool.
- Upload and download ISO images and verify their checksums.
- Download LXC (Linux Containers) templates with `pveam`.
- Move a VM disk between storages with **Move Disk** and `qm disk move`.

**Prerequisites**

- Chapter 9 completed; you know the HT Lab storage plan (Table 9.4).
- pve01 has at least one unused disk in addition to the system NVMe. The HT
  Lab reference machine has two 2 TB hard disks reserved for the ZFS pool
  `tank` in Chapter 11; `data-hdd` needs **another** disk. See Section 10.2.
- A recent backup of anything you care about on any disk attached to pve01.

## 10.2 Which disk will become what?

The HT Lab reference hardware is a 500 GB NVMe drive plus two 2 TB SATA hard
disks. Those two hard disks become the ZFS mirror `tank` in Chapter 11. The
directory storage `data-hdd` needs a separate disk — any spare SATA hard disk
or solid-state disk (SSD) will do; 500 GB or more is comfortable for ISOs and
backups.

This chapter assumes the following layout. **Your device names will almost
certainly differ.**

| Device (example) | Size | Purpose in HT Lab |
|---|---|---|
| `/dev/nvme0n1` | 500 GB | Proxmox system, `local`, `local-lvm` |
| `/dev/sda` | 2 TB | ZFS mirror `tank` (Chapter 11) |
| `/dev/sdb` | 2 TB | ZFS mirror `tank` (Chapter 11); LVM-thin practice here first |
| `/dev/sdc` | 1 TB | `data-hdd` (this chapter) |

Table 10.1 — Example disk allocation on pve01

::: note
**Only two spare disks?** You can still follow along. Use one of the two hard
disks for `data-hdd` now, and in Chapter 11 remove `data-hdd` before building
`tank`. Section 11.17 shows how to recreate `data-hdd` afterwards as a
directory on a ZFS dataset mounted at `/mnt/data-hdd`, so later chapters
still find the same storage ID.
:::

## 10.3 Identifying disks safely

Linux names like `/dev/sda` are assigned in the order the kernel discovers
devices. They can change when you add a disk, change a cable or update
firmware. Never rely on them alone for anything destructive.

### 10.3.1 `lsblk` — the overview

Open a shell on pve01 as `root` and run:

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS,MODEL,SERIAL
```

`lsblk` (list block devices) shows every disk, its partitions and what is
mounted. The `MODEL` and `SERIAL` columns let you match a device name to the
label printed on the physical disk.

Example output (illustrative — your values will differ):

```text
NAME               SIZE TYPE FSTYPE      MOUNTPOINTS MODEL          SERIAL
sda                1.8T disk                         HDD-MODEL-A    SERIAL-A1
sdb                1.8T disk                         HDD-MODEL-A    SERIAL-A2
sdc              931.5G disk                         HDD-MODEL-B    SERIAL-B1
nvme0n1          465.8G disk                         NVME-MODEL     SERIAL-N1
├─nvme0n1p1       1007K part
├─nvme0n1p2          1G part vfat        /boot/efi
└─nvme0n1p3      464.8G part LVM2_member
  ├─pve-swap         8G lvm  swap        [SWAP]
  ├─pve-root        96G lvm  ext4        /
  ├─pve-data_tmeta  3.5G lvm
  └─pve-data      348.8G lvm
```

Read it carefully: the NVMe drive carries the system (partitions, the `pve`
volume group, root and swap); `sda`, `sdb` and `sdc` have no partitions and no
file systems. That is what an unused disk looks like.

### 10.3.2 `/dev/disk/by-id` — stable names

```bash
ls -l /dev/disk/by-id/ | grep -v part
```

Each entry is a symbolic link whose name includes the bus, model and serial
number and which points at the current `sdX` name:

Example output (illustrative):

```text
ata-HDD-MODEL-A_SERIAL-A1 -> ../../sda
ata-HDD-MODEL-A_SERIAL-A2 -> ../../sdb
ata-HDD-MODEL-B_SERIAL-B1 -> ../../sdc
nvme-NVME-MODEL_SERIAL-N1 -> ../../nvme0n1
```

Write down the by-id name of each disk with its intended purpose. These
names do not change between reboots, which is why ZFS and the warnings in
this book prefer them.

### 10.3.3 `blkid` — what is on a disk

```bash
blkid
```

`blkid` prints the file-system type, label and Universally Unique Identifier
(UUID) of every partition or device that has a recognisable signature. An
unused disk does not appear at all. If one of your "spare" disks shows
`TYPE="ntfs"` or `TYPE="zfs_member"`, it still holds data from a previous life
— stop and decide whether you need it before going further.

### 10.3.4 The web interface view

Select **pve01 → Disks**. The table shows each device with its type, usage,
size, model and serial. The **Usage** column says what Proxmox detects on it
(for example `LVM`, `ZFS`, a partition table, or **No**).

::: {.screenshot id="fig-10-01"}
**Figure 10.1 —** pve01 → Disks showing the system NVMe in use and three unused hard disks.
*Capture:* Disks panel, columns Device, Type, Usage, Size, Model, Serial visible; sda/sdb/sdc show Usage "No".
:::

## 10.4 Inspecting space

Before adding storage, learn to see how full the existing storage is.

```bash
df -h                    # mounted file systems, human-readable sizes
du -sh /var/lib/vz/*     # size of each folder under 'local'
pvs                      # LVM physical volumes
vgs                      # LVM volume groups and free space
lvs                      # LVM logical volumes, incl. thin pool usage
pvesm status             # Proxmox's view of every storage
```

- `df -h` (disk free) shows file systems such as `/` (the `pve-root` LV) and
  therefore the space available to `local`.
- `du -sh` (disk usage, summary) shows how much a directory actually uses.
- `lvs` is the best way to see LVM-thin usage. Its `Data%` and `Meta%`
  columns show how full the thin pool's data and metadata are. Either one
  reaching 100% is a serious problem.

Example `lvs` output (illustrative):

```text
  LV            VG  Attr       LSize    Pool Origin Data%  Meta%
  data          pve twi-a-tz-- <348.82g             0.00   0.48
  root          pve -wi-ao----   96.00g
  swap          pve -wi-ao----    8.00g
```

`t` at the start of the attribute string marks the thin pool `data`, which
backs `local-lvm`.

## 10.5 Preparing a disk: wiping

Proxmox's disk tools only offer disks that are empty. A disk with old
partitions or file-system signatures must be wiped first.

::: warning
**Destructive operation — wiping a disk.** Wiping removes the partition
table and file-system signatures from the selected disk. Everything on it
becomes inaccessible. Choosing the wrong device can destroy pve01's operating
system or your only copy of personal data.

*Check first:* confirm the device by **serial number** in `lsblk` and
`ls -l /dev/disk/by-id/`, and check that `lsblk` shows no mount points and
`blkid` shows nothing you need. If in doubt, unplug every disk you do not
intend to wipe.

*Recover:* a quick wipe only erases signatures, so specialist recovery tools
may get some data back if you stop using the disk immediately — but treat a
wipe as permanent. The only reliable recovery is a backup taken beforehand.
:::

**GUI.** Select **pve01 → Disks**, click the disk (for example `/dev/sdc`),
check the serial number in the table, and click **Wipe Disk**. Confirm the
prompt. Proxmox refuses to wipe a disk that is in use, such as the system
disk, which is a useful safety net but not a substitute for checking.

::: {.screenshot id="fig-10-02"}
**Figure 10.2 —** The Wipe Disk confirmation for `/dev/sdc`, with the serial number visible in the disk list.
*Capture:* pve01 → Disks, sdc selected, Wipe Disk confirmation dialog open. Show serial column.
:::

**CLI.** The equivalent uses `wipefs` (remove signatures) and `sgdisk`
(remove the partition tables, both primary and backup GPT — GUID Partition
Table). Use the by-id path, which you copied from Section 10.3.2:

```bash
DISK=/dev/disk/by-id/ata-HDD-MODEL-B_SERIAL-B1   # your third disk
ls -l "$DISK"            # confirm it points at the expected sdX
wipefs --all "$DISK"     # erase file-system/RAID signatures
sgdisk --zap-all "$DISK" # erase GPT and MBR partition tables
```

## 10.6 Creating the `data-hdd` directory storage

`data-hdd` is an ext4 file system on the third disk, used for ISO images and
local backup copies.

### 10.6.1 GUI method

1. Select **pve01 → Disks → Directory** and click **Create: Directory**.
2. **Disk:** choose the wiped disk (`/dev/sdc`). Only unused disks are
   listed.
3. **Filesystem:** `ext4`. (XFS is also offered; ext4 is the simpler choice
   for a beginner and is what HT Lab uses.)
4. **Name:** `data-hdd`.
5. Leave **Add Storage** ticked so that Proxmox creates the storage entry for
   you.
6. Click **Create** and watch the task log until it reports `TASK OK`.

::: {.screenshot id="fig-10-03"}
**Figure 10.3 —** Create: Directory dialog with disk `/dev/sdc`, filesystem ext4 and name `data-hdd`.
*Capture:* pve01 → Disks → Directory → Create: Directory dialog, Add Storage ticked.
:::

Proxmox partitions the disk, formats it, creates a systemd mount unit and
mounts it at **`/mnt/pve/data-hdd`**. The HT Lab specification shows the path
`/mnt/data-hdd`, which is what the CLI method below produces. Either path
works: every later chapter refers to the storage ID `data-hdd`, never to the
path, so choose one method and note the path in your HT Lab records.

7. Select **Datacenter → Storage → data-hdd → Edit**. Set **Content** to
   `VZDump backup file` and `ISO image` only (deselect anything else), then
   click **OK**.

::: {.screenshot id="fig-10-04"}
**Figure 10.4 —** Editing the `data-hdd` storage: content limited to backups and ISO images.
*Capture:* Edit: Directory dialog for data-hdd, Content drop-down showing only VZDump backup file and ISO image selected.
:::

### 10.6.2 CLI method

The CLI route shows you every step the GUI performs. Do **not** run it on a
disk you already prepared with the GUI.

1. Create one partition spanning the disk (type `8300`, "Linux filesystem"):

```bash
DISK=/dev/disk/by-id/ata-HDD-MODEL-B_SERIAL-B1
sgdisk --new=1:0:0 --typecode=1:8300 "$DISK"
partprobe "$DISK"        # ask the kernel to re-read the partition table
ls -l "${DISK}-part1"    # the new partition's by-id link
```

2. Create an ext4 file system with a label:

```bash
mkfs.ext4 -L data-hdd "${DISK}-part1"
```

3. Create the mount point and find the file system's UUID:

```bash
mkdir -p /mnt/data-hdd
blkid "${DISK}-part1"
```

4. Add a line to `/etc/fstab` (the file-system table read at boot), using the
   UUID that `blkid` printed. Edit with `nano /etc/fstab` and append:

```conf
# data-hdd: third disk, ext4, for ISO images and backups (HT Lab Ch 10)
UUID=<UUID-FROM-BLKID>  /mnt/data-hdd  ext4  defaults,nofail  0  2
```

The `nofail` option lets pve01 finish booting even if this disk is missing,
so a failed backup disk cannot stop your virtual machines from starting.

5. Reload systemd so it notices the change, mount, and check:

```bash
systemctl daemon-reload
mount /mnt/data-hdd
df -h /mnt/data-hdd
```

6. Add the Proxmox storage:

```bash
pvesm add dir data-hdd --path /mnt/data-hdd \
    --content backup,iso --is_mountpoint yes
pvesm status
```

The `--is_mountpoint yes` option is important. It tells Proxmox to treat the
storage as offline if nothing is mounted at `/mnt/data-hdd`. Without it, if
the disk failed to mount, Proxmox would happily write backups into the empty
folder on the root file system and fill it up.

::: tip
**fstab or systemd mount unit?** The GUI creates a systemd `.mount` unit in
`/etc/systemd/system/` instead of an fstab line. Both are valid. An fstab
entry is easier for a beginner to read and edit; systemd converts it into a
mount unit at boot anyway.
:::

## 10.7 Practising with an LVM-thin pool

HT Lab's main VM storages are `local-lvm` and (from Chapter 11) `tank-zfs`, so
you do not need a second LVM-thin pool. Building and removing one is still
the best way to understand how `local-lvm` works. You will create a temporary
storage `thin-test` on `/dev/sdb`, which is empty until Chapter 11.

::: warning
**Destructive operation.** Creating an LVM-thin pool erases the selected
disk. Here that is `/dev/sdb`, one of the two hard disks reserved for `tank`.

*Check first:* `lsblk` and `ls -l /dev/disk/by-id/` — confirm the serial
number and that the disk has no partitions or mount points. Wipe it first if
needed (Section 10.5).

*Recover:* nothing on the disk can be recovered after this step; restore from
a backup if you chose the wrong disk.
:::

### 10.7.1 GUI method

1. **pve01 → Disks → LVM-Thin → Create: Thinpool**.
2. **Disk:** `/dev/sdb`. **Name:** `thin-test`. Keep **Add Storage** ticked.
3. Click **Create**.

::: {.screenshot id="fig-10-05"}
**Figure 10.5 —** Create: Thinpool dialog with disk `/dev/sdb` and name `thin-test`.
*Capture:* pve01 → Disks → LVM-Thin → Create: Thinpool dialog filled in, before clicking Create.
:::

Proxmox creates a volume group and a thin pool, both named `thin-test`, and a
storage entry `thin-test` with content `images,rootdir`. Run `vgs` and `lvs`
on the shell to see them.

### 10.7.2 CLI method

```bash
DISK=/dev/disk/by-id/ata-HDD-MODEL-A_SERIAL-A2   # /dev/sdb in this example
pvcreate "$DISK"                         # make it an LVM physical volume
vgcreate vg-thin-test "$DISK"            # new volume group on it
lvcreate --type thin-pool -l 95%FREE \
    -n data vg-thin-test                 # thin pool 'data', 5% kept free
pvesm add lvmthin thin-test --vgname vg-thin-test \
    --thinpool data --content images,rootdir
lvs vg-thin-test
```

Keeping a little space free in the volume group allows the thin pool's
metadata to be extended later with `lvextend --poolmetadatasize`.

### 10.7.3 Removing the practice pool

Remove the storage entry first, then the LVM objects, then the signatures:

::: warning
**Destructive operation.** These commands delete the thin pool and every
volume in it. *Check first:* `pvesm list thin-test` must show no volumes you
need. *Recover:* none — move any wanted disks elsewhere first (Section 10.10).
:::

```bash
pvesm remove thin-test
# GUI-created names: VG 'thin-test', pool 'thin-test'
# CLI-created names: VG 'vg-thin-test', pool 'data'
vgremove vg-thin-test          # removes the VG and its LVs (asks to confirm)
pvremove /dev/disk/by-id/ata-HDD-MODEL-A_SERIAL-A2
wipefs --all /dev/disk/by-id/ata-HDD-MODEL-A_SERIAL-A2
```

If you used the GUI, the newer web interface can also remove the thin pool
from **Disks → LVM-Thin** (select it, then **More → Destroy**), with options
to clean up the storage entry and disk. Use whichever you prefer, then check
that `lsblk` shows `/dev/sdb` without partitions again — it must be clean for
Chapter 11.

## 10.8 ISO images

### 10.8.1 Uploading the Debian 13 netinst image

Chapter 13 installs Debian 13 "Trixie" from its small network-installer
(netinst) image. Download it on your admin workstation from the official
Debian website (`https://www.debian.org/download`). The file name follows the
pattern `debian-13.N.0-amd64-netinst.iso`, where `N` is the current point
release.

Verify it before uploading. In the same download directory Debian publishes
`SHA512SUMS` (and `SHA256SUMS`) together with signed versions of those files.
On Linux or macOS:

```bash
sha512sum debian-13.N.0-amd64-netinst.iso
grep netinst SHA512SUMS
```

On Windows PowerShell:

```powershell
Get-FileHash .\debian-13.N.0-amd64-netinst.iso -Algorithm SHA512
```

The two hash values must match exactly. For stronger assurance, verify the
signature on `SHA512SUMS` with GnuPG as described on the Debian wiki page
"Verifying the authenticity of Debian ISOs".

Now upload:

1. In the resource tree, select **pve01 → data-hdd (pve01) → ISO Images**.
2. Click **Upload**, choose the file, and — optionally but recommended —
   select the hash algorithm `SHA-512` and paste the checksum so Proxmox
   checks it too.
3. Click **Upload** and wait for the task to finish.

::: {.screenshot id="fig-10-06"}
**Figure 10.6 —** Uploading the Debian 13 netinst ISO to `data-hdd`, with SHA-512 checksum verification selected.
*Capture:* data-hdd → ISO Images → Upload dialog with file selected, Hash algorithm SHA-512, checksum field filled.
:::

Uploaded files go first to a temporary directory on pve01 (normally under
`/var/tmp`) and are then moved to the storage, so make sure the root file
system has room for the image.

### 10.8.2 Downloading directly from a URL

Proxmox can fetch an image itself, which saves uploading over a slow
workstation link:

1. **data-hdd (pve01) → ISO Images → Download from URL**.
2. Paste the full image URL from the Debian download page and click **Query
   URL** to fill in the file name and size.
3. Under the advanced options, choose hash algorithm `SHA-512` and paste the
   checksum from `SHA512SUMS`.
4. Click **Download**.

CLI equivalent, downloading straight into the storage's ISO folder:

```bash
cd /mnt/data-hdd/template/iso    # /mnt/pve/data-hdd/... if GUI-created
wget https://<DEBIAN-MIRROR-PATH>/debian-13.N.0-amd64-netinst.iso
wget https://<DEBIAN-MIRROR-PATH>/SHA512SUMS
sha512sum --check --ignore-missing SHA512SUMS
rm SHA512SUMS
pvesm list data-hdd --content iso
```

Replace `<DEBIAN-MIRROR-PATH>` with the directory shown on the Debian
download page. `--ignore-missing` makes `sha512sum` check only the files
you actually downloaded.

## 10.9 Container templates

Containers start from a template: a compressed root file system of a minimal
distribution. HT Lab's containers use the Debian 13 standard template, stored
on `local` (content `vztmpl`).

**GUI method**

1. Select **pve01 → local (pve01) → CT Templates** and click **Templates**.
2. Type `debian-13` in the search field, select the `debian-13-standard`
   entry for `amd64`, and click **Download**.

::: {.screenshot id="fig-10-07"}
**Figure 10.7 —** The Templates dialog filtered for `debian-13`, showing the `debian-13-standard` entry.
*Capture:* local → CT Templates → Templates dialog, search "debian-13", entry selected. Exact version will differ.
:::

**CLI method** with `pveam` (Proxmox VE Appliance Manager):

```bash
pveam update                         # refresh the template index
pveam available --section system | grep debian-13
pveam download local debian-13-standard_<VERSION>_amd64.tar.zst
pveam list local
```

Copy the exact file name from the `pveam available` output; the version part
(for example `13.1-2`) changes when Proxmox rebuilds the template, and
guessing it fails with a "not found" error.

## 10.10 Moving virtual disks between storages

You will use this skill later to move guests onto `tank-zfs`. VM 100 does not
exist until Chapter 13, so read this section now and practise once you have a
VM — or create a throw-away VM with ID 9999 and a 1 GB disk to experiment.

**GUI method (VM)**

1. Select the VM, open **Hardware**, and click its hard disk (for example
   `scsi0`).
2. Choose **Disk Action → Move Storage**.
3. Select the **Target Storage** and, where offered, a **Format**.
4. Leave **Delete source** unticked the first time. Click **Move disk**.

::: {.screenshot id="fig-10-08"}
**Figure 10.8 —** The Move disk dialog for a VM disk, target storage selected and Delete source unticked.
*Capture:* VM → Hardware → Hard Disk → Disk Action → Move Storage dialog. Use a test VM.
:::

The move works while the VM is running (QEMU copies the data live) and while
it is stopped. If you leave **Delete source** unticked, the old volume remains
and appears in the hardware list as an **Unused Disk**, which you can remove
once you are happy with the result.

**CLI method (VM)**

```bash
qm disk move 9999 scsi0 data-hdd --format qcow2
qm config 9999 | grep -E 'scsi0|unused'
```

`qm disk move` takes the VM ID, the disk key and the target storage. `--format`
only applies to file-level targets. Add `--delete 1` to remove the source
after a successful copy.

::: warning
**Deleting the source disk.** `--delete 1` (or **Delete source**) removes the
original volume once the move completes. If the target is a network storage
that later turns out to be missing data, you have no second copy.

*Check first:* move without deleting, start the VM from the new disk and
confirm it works.

*Recover:* if you kept the source, re-attach the **Unused Disk** in the VM's
hardware list. If you deleted it, restore from backup (Chapter 31).
:::

**Containers** use `pct move-volume` (or **Resources → Root Disk → Volume
Action → Move Storage** in the GUI). The container should be stopped:

```bash
pct move-volume 200 rootfs tank-zfs
```

## 10.11 Security and safety considerations

- Always identify disks by serial number before any destructive step.
- Use `nofail` and `is_mountpoint` for removable or secondary disks so a
  missing disk neither blocks boot nor silently fills the root file system.
- Verify the checksum of every ISO you upload. A tampered installer gives an
  attacker the keys to every VM built from it.
- Keep `local` lean: it shares the root file system with Proxmox itself.

## 10.12 Common mistakes

- Wiping `/dev/sda` because "it was `sda` last time" — device names move.
- Creating a directory storage on a folder without mounting the disk, then
  filling the root file system.
- Forgetting to remove the storage entry before wiping a disk, leaving an
  `inactive` storage behind.
- Using a guessed template name with `pveam download`.
- Ticking **Delete source** on the first disk move.

## 10.13 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Disk not offered in Create dialogs | Old signatures or partitions | Wipe Disk (after checking) |
| `data-hdd` inactive after reboot | Not mounted; UUID typo in fstab | `mount -a`, check `blkid` vs fstab |
| Boot drops to emergency mode | fstab error without `nofail` | Fix fstab from rescue shell |
| Upload fails part-way | Root file system full (`/var/tmp`) | Free space, use Download from URL |
| `pveam download` "not found" | Wrong template version string | Re-run `pveam update` and `available` |
| Thin pool at 100% Data% | Over-committed pool | Free space, extend pool, move disks |

Table 10.2 — Local storage troubleshooting

## 10.14 Practical exercise

**HT Lab task: bring `data-hdd` into service.**

1. Identify all disks with `lsblk` and `/dev/disk/by-id`, and record model,
   serial, size and intended purpose in your HT Lab notes.
2. Create `data-hdd` (GUI or CLI) with content `backup,iso`.
3. Upload or download the Debian 13 netinst ISO to `data-hdd` and verify its
   SHA-512 checksum.
4. Download the `debian-13-standard` template to `local`.
5. Create and then remove `thin-test` on `/dev/sdb`, leaving the disk clean.
6. Reboot pve01 and confirm `data-hdd` is `active` afterwards.

## 10.15 Verification checklist

- [ ] I recorded every disk's by-id name, serial and purpose.
- [ ] `pvesm status` shows `data-hdd` as `active` after a reboot.
- [ ] `data-hdd` content is limited to `backup,iso`.
- [ ] The Debian 13 netinst ISO is on `data-hdd` and its checksum matched.
- [ ] `pveam list local` shows a `debian-13-standard` template.
- [ ] `thin-test` is removed and `/dev/sdb` is clean for Chapter 11.

## 10.16 Chapter summary

You learned to identify disks by stable by-id names and serial numbers, to
inspect space with `df`, `du` and the LVM tools, and to wipe a disk safely.
You built `data-hdd` either through **Disks → Directory** or by partitioning,
formatting and mounting by hand before running `pvesm add dir`, and you
practised creating and removing an LVM-thin pool. pve01 now holds a verified
Debian 13 installer image and the `debian-13-standard` container template,
and you know how to move virtual disks between storages. Chapter 11 turns
the two hard disks into the ZFS mirror `tank`.

## 10.17 Review questions

1. Why should you identify disks by `/dev/disk/by-id` rather than `/dev/sdX`?
2. Which command shows thin-pool data and metadata usage?
3. What does the `nofail` mount option do, and why use it for `data-hdd`?
4. What does `--is_mountpoint yes` protect against?
5. What is the default mount path for a directory created through **Disks →
   Directory**?
6. How do you verify a downloaded Debian ISO on Linux?
7. Why must you copy the template name from `pveam available` instead of
   typing it from memory?
8. What happens to the source volume when you move a VM disk without
   **Delete source**?
9. In which order should you remove an LVM-thin storage and its disk?
10. Name two checks you perform before wiping any disk.
