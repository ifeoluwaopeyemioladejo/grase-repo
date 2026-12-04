# Chapter 11 — ZFS for Beginners {#ch11}

pve01 has two 2 TB hard disks waiting for a purpose. In this chapter they
become `tank`: a mirrored ZFS pool that keeps two copies of every block,
checks every read against a checksum, compresses data transparently and can
take instant snapshots. You will add it to Proxmox as the storage `tank-zfs`,
where the guests that matter most in HT Lab — the file server, the database —
will live.

ZFS has a reputation for being complicated. Much of it is optional. This
chapter teaches the parts a beginner needs to run a mirror safely: how pools
are built, how to read their health, how to replace a failed disk, and how
much memory ZFS wants. You will practise a disk failure before you have any
data to lose.

## 11.1 Learning objectives

By the end of this chapter you will be able to:

- Explain pools, virtual devices (vdevs), mirrors and RAIDZ levels.
- Describe checksums, self-healing, compression, datasets and zvols.
- Choose a sensible `ashift` and explain why it cannot be changed later.
- Create the mirror pool `tank` in the web interface and with `zpool create`.
- Add the storage `tank-zfs` to Proxmox.
- Take, list, roll back and destroy ZFS snapshots.
- Run and schedule scrubs and read `zpool status`.
- Replace a failed disk using `zpool replace`.
- Size and limit the ZFS Adaptive Replacement Cache (ARC).
- Explain why RAID and ZFS are not backups.

**Prerequisites**

- Chapter 10 completed. `/dev/sda` and `/dev/sdb` (your device names will
  differ) are empty, and you have recorded their `/dev/disk/by-id` names.
- If you placed `data-hdd` on one of these disks, read Section 11.17 first.

## 11.2 What ZFS is

ZFS combines two jobs that Linux normally splits: a **volume manager**
(which decides which disks hold which data, like LVM or software RAID) and a
**file system** (which organises files, like ext4). Because one piece of
software sees both layers, it can do things neither could alone — for
example, notice that a block read from one disk is corrupt and quietly
repair it from the other.

Proxmox VE includes ZFS (through the OpenZFS project) in its kernel and
tools; there is nothing extra to install. The Proxmox installer can put the
operating system itself on ZFS. HT Lab installed the system on the NVMe drive
with ext4 and LVM (Chapter 6), and uses ZFS for the data pool only.

## 11.3 Pools and vdevs

![Figure 11.1 — ZFS architecture in HT Lab: pool `tank`, one mirror vdev of two disks, datasets and zvols, and the Proxmox storage `tank-zfs`](../../05_Diagrams/svg/d12-zfs-architecture.svg){#fig-11-01}

A ZFS **pool** (zpool) is the top-level unit of storage, with a name such as
`tank` or the installer's `rpool`. A pool is built from one or more **virtual
devices (vdevs)**, and each vdev is built from one or more disks. Figure 11.1
shows the HT Lab layout.

The vdev layout decides redundancy:

| vdev type | Minimum disks | Survives | Usable space (approx.) |
|---|---|---|---|
| Single disk | 1 | No disk failure | 100% |
| Mirror | 2 | All but one disk per mirror | 1 disk's worth |
| RAIDZ1 | 3 | 1 disk | (n − 1) disks |
| RAIDZ2 | 4 | 2 disks | (n − 2) disks |
| RAIDZ3 | 5 | 3 disks | (n − 3) disks |

Table 11.1 — ZFS vdev types

RAIDZ is ZFS's version of parity RAID (comparable to RAID 5, 6 and a
triple-parity level). RAIDZ2 and RAIDZ3 can technically be built from fewer
disks than shown, but the table lists sensible minimums.

Two rules matter more than any other:

1. **Redundancy lives in the vdev, not the pool.** A pool stripes data across
   all its vdevs. If any one vdev fails completely, the entire pool is lost.
   Never add a single unprotected disk to a pool made of mirrors.
2. **Layout decisions are hard to undo.** You can add vdevs to a pool and
   attach extra disks to a mirror, but you cannot easily remove a RAIDZ vdev
   or change its parity level. Plan the layout before you create the pool.

For virtual machine disks, mirrors (and striped mirrors — the installer calls
them RAID10) usually perform better than RAIDZ, because random writes do not
need parity calculations across many disks. With two disks, a mirror is the
only redundant choice anyway, so HT Lab uses one mirror vdev.

::: note
**Special vdevs.** Larger pools can add a *special* vdev — typically a
mirrored pair of SSDs — that stores metadata and optionally small blocks, to
speed up a pool of hard disks. There are also *log* (SLOG) and *cache*
(L2ARC) vdevs. A special vdev is part of the pool: if it is lost, the pool is
lost, so it must be at least as redundant as the data vdevs. HT Lab does not
use any of these; they are listed here so the terms are not a mystery.
:::

## 11.4 Checksums, self-healing and scrubs

ZFS stores a checksum for every block it writes and verifies it on every
read. If the checksum does not match — because of a failing disk, a bad
cable or a controller fault — ZFS knows the data is wrong. On a mirror or
RAIDZ vdev it then reads the good copy, returns that to the application and
rewrites the bad copy. This is **self-healing**.

Self-healing only happens when data is read. Data you rarely read could
silently rot on one disk for months. A **scrub** reads every block in the
pool, verifies it and repairs anything it can. On Proxmox VE, the ZFS
packages install a periodic job (a cron file, `/etc/cron.d/zfsutils-linux`,
derived from Debian's packaging) that scrubs every pool on the **second
Sunday of each month**, and trims SSD pools on the first Sunday. Check the
file on your own system:

```bash
cat /etc/cron.d/zfsutils-linux
```

You can also scrub manually at any time (Section 11.11).

## 11.5 Compression

ZFS compresses blocks transparently before writing them. Modern algorithms
are so fast that compression often *improves* performance, because fewer
bytes go to the disk.

- **`lz4`** — very fast, modest compression; the long-standing default when
  you set `compression=on`.
- **`zstd`** — better compression for a little more CPU (Central Processing
  Unit) time; levels from `zstd-1` to `zstd-19`.

For a beginner's pool, `lz4` (or `on`) is a safe choice and what HT Lab uses.
Compression is set per dataset and applies only to data written after the
change.

## 11.6 Datasets, zvols and how Proxmox uses them

Inside a pool you create two kinds of objects:

- A **dataset** is a ZFS file system, mounted like any directory
  (`/tank/...`). Datasets inherit properties from their parent and can have
  their own compression, quotas and snapshots.
- A **zvol** (ZFS volume) is a block device carved out of the pool, which
  appears under `/dev/zvol/`.

When you add a pool as a `zfspool` storage, Proxmox creates **zvols** for VM
disks (named like `tank/vm-100-disk-0`) and **datasets** for container
volumes (named like `tank/subvol-201-disk-0`). Snapshots of a VM disk are
snapshots of its zvol.

The storage option **Thin provision** (`sparse 1` in `storage.cfg`) creates
zvols without a reservation, so they consume only the space actually
written. Without it, every zvol reserves its full size up front.

## 11.7 `ashift` — matching the disk's sector size

`ashift` tells ZFS the smallest block it should write to a disk, as a power of
two: `ashift=9` means 512 bytes, `ashift=12` means 4,096 bytes (4 KiB). Most
modern hard disks and SSDs have 4 KiB physical sectors even if they report
512 bytes for compatibility. Writing smaller blocks than the physical sector
forces slow read-modify-write cycles.

`ashift=12` is the safe choice for nearly all current disks and is what
Proxmox's GUI proposes by default. **`ashift` is fixed per vdev when the vdev
is created**; getting it wrong means destroying and recreating the pool.

## 11.8 Memory: the ARC

ZFS caches recently and frequently used data in RAM in the **Adaptive
Replacement Cache (ARC)**. A large ARC makes reads fast, but on a
virtualisation host the same RAM is needed by your guests.

Upstream OpenZFS on Linux lets the ARC grow to a large share of RAM by
default. Proxmox therefore sets its own limit:

- For **new installations from Proxmox VE 8.1 onwards**, the installer
  writes an ARC limit of **10% of installed RAM, capped at 16 GiB**, to
  `/etc/modprobe.d/zfs.conf`. According to Proxmox staff, early 8.1
  installers did this only for installations onto ZFS; from the 8.4 installer
  onwards it also applies when the system is installed onto ext4 or XFS, as
  HT Lab is.
- Systems installed or upgraded from older releases keep whatever was
  configured before.

Check what your system has:

```bash
cat /etc/modprobe.d/zfs.conf
cat /sys/module/zfs/parameters/zfs_arc_max   # 0 means "ZFS default"
arc_summary | head -n 30                    # current ARC size and target
```

On pve01 with 32 GB of RAM, a 10% limit is about 3.2 GiB, which is a
reasonable starting point for a pool of two hard disks hosting a handful of
guests. The usual rule of thumb in the Proxmox documentation is roughly 2 GiB
plus about 1 GiB per terabyte of pool storage; for `tank` (2 TB usable) that
suggests about 4 GiB.

To set the limit to 4 GiB (4 × 1024³ = 4294967296 bytes), edit
`/etc/modprobe.d/zfs.conf` so that it contains exactly one such line:

```conf
# Limit ZFS ARC to 4 GiB (HT Lab, Chapter 11)
options zfs zfs_arc_max=4294967296
```

Apply it immediately without a reboot, and make it permanent for future boots:

```bash
echo 4294967296 > /sys/module/zfs/parameters/zfs_arc_max
update-initramfs -u -k all
```

The `update-initramfs` step matters most when the root file system is on ZFS,
because the module is then loaded from the initial RAM disk; running it on
HT Lab does no harm. If you set a maximum below the current minimum
(`zfs_arc_min`), the kernel ignores it — check with `arc_summary`.

::: tip
The memory graph on pve01's **Summary** page counts the ARC as used memory.
High "used" RAM on a ZFS host is therefore normal and does not mean you are
short of memory; the ARC shrinks when the kernel needs room. Chapter 36 looks
at memory planning in more detail.
:::

## 11.9 Lab: creating the mirror pool `tank`

::: warning
**Destructive operation — creating a pool erases both disks.** Every byte
on the two selected disks is overwritten by the new pool.

*Check first:* run `lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINTS` and
`ls -l /dev/disk/by-id/ | grep -v part`. Confirm the two serial numbers match
the disks you reserved for `tank` in Chapter 10, that neither is mounted, and
that neither carries `data-hdd` or the system. Remove any leftover storage
entry (such as `thin-test`) first.

*Recover:* none for the overwritten data. If you chose the wrong disk,
stop, destroy the new pool (`zpool destroy tank`) and restore from backup.
:::

### 11.9.1 GUI method

1. Select **pve01 → Disks → ZFS** and click **Create: ZFS**.
2. **Name:** `tank`.
3. **RAID Level:** `Mirror`.
4. **Compression:** `on` (or `lz4`).
5. **ashift:** `12`.
6. Select both 2 TB disks in the device list — check the serial numbers.
7. **Untick Add Storage.** If it is left ticked, Proxmox creates a storage
   with the same ID as the pool (`tank`); HT Lab's convention is `tank-zfs`,
   which you add in Section 11.10.
8. Click **Create** and wait for `TASK OK`.

::: {.screenshot id="fig-11-02"}
**Figure 11.2 —** Create: ZFS dialog: name `tank`, RAID level Mirror, compression on, ashift 12, two disks selected, Add Storage unticked.
*Capture:* pve01 → Disks → ZFS → Create: ZFS with both HDDs ticked. Serials may be blurred.
:::

### 11.9.2 CLI method

Use the by-id names you recorded:

```bash
zpool create -o ashift=12 -O compression=lz4 -O atime=off tank \
    mirror /dev/disk/by-id/ata-HDD-MODEL-A_SERIAL-A1 \
           /dev/disk/by-id/ata-HDD-MODEL-A_SERIAL-A2
```

- `-o ashift=12` sets a pool (vdev) property.
- `-O compression=lz4` and `-O atime=off` set properties on the root dataset,
  which every child inherits. `atime=off` stops ZFS writing a timestamp each
  time a file is read.
- `mirror` introduces the vdev type, followed by its disks.

`zpool create` refuses disks that contain partitions or file systems unless
you add `-f`. **Do not add `-f` by habit**: the refusal is protecting you.
Investigate and wipe the disk deliberately (Section 10.5) instead.

Check the result:

```bash
zpool status tank
zpool list tank
zfs list -r tank
```

Example `zpool status` output (illustrative — your values will differ):

```text
  pool: tank
 state: ONLINE
config:

        NAME                            STATE     READ WRITE CKSUM
        tank                            ONLINE       0     0     0
          mirror-0                      ONLINE       0     0     0
            ata-HDD-MODEL-A_SERIAL-A1   ONLINE       0     0     0
            ata-HDD-MODEL-A_SERIAL-A2   ONLINE       0     0     0

errors: No known data errors
```

::: {.screenshot id="fig-11-03"}
**Figure 11.3 —** pve01 → Disks → ZFS → `tank` detail view showing the mirror vdev and both disks ONLINE.
*Capture:* Select tank in the ZFS list and click Detail. Health ONLINE, both members visible.
:::

The `READ`, `WRITE` and `CKSUM` columns count errors per device. They should
be zero. A growing count on one disk is an early warning.

## 11.10 Adding the `tank-zfs` storage

**GUI method**

1. **Datacenter → Storage → Add → ZFS**.
2. **ID:** `tank-zfs`. **ZFS Pool:** `tank`.
3. **Content:** `Disk image, Container`.
4. Tick **Thin provision**.
5. **Nodes:** `pve01` (important once pve02 joins in Part Nine, unless pve02
   also gets a pool called `tank`).
6. Click **Add**.

::: {.screenshot id="fig-11-04"}
**Figure 11.4 —** Add: ZFS dialog with ID `tank-zfs`, pool `tank`, content Disk image and Container, Thin provision ticked.
*Capture:* Datacenter → Storage → Add → ZFS, filled in before clicking Add.
:::

**CLI method**

```bash
pvesm add zfspool tank-zfs --pool tank --content images,rootdir \
    --sparse 1 --nodes pve01
pvesm status
```

`tank-zfs` should appear as `active` with roughly 1.8 TiB available.

## 11.11 Health checks, scrubs and alerts

Three commands cover day-to-day health:

```bash
zpool status -x      # prints "all pools are healthy" or only the problems
zpool status tank    # full detail, including last scrub result
zpool list           # size, allocated, free, fragmentation, health
```

Run a scrub now so you know what a clean result looks like:

```bash
zpool scrub tank
zpool status tank    # shows progress, then "scrub repaired 0B ..."
```

A scrub of an empty pool finishes in seconds; on a full 2 TB pool of hard
disks expect hours. Guests keep running, though disk-heavy work slows down.
To stop a running scrub, use `zpool scrub -s tank`.

**Email alerts.** The ZFS Event Daemon (ZED) watches for pool events — a disk
faulted, a scrub finished with errors — and can email you. Its settings are in
`/etc/zfs/zed.d/zed.rc`. Make sure the address line is set and not commented
out:

```conf
ZED_EMAIL_ADDR="root"
```

Mail for `root` reaches the address you configured for `root@pam` and the
notification system in Chapter 8, for example `alerts@example.com`. Setting
`ZED_NOTIFY_VERBOSE=1` additionally reports successful scrubs, which is a
reassuring heartbeat. Restart the daemon after editing:

```bash
systemctl restart zfs-zed
```

## 11.12 Snapshots and rollback

A ZFS snapshot is a read-only, point-in-time view of a dataset or zvol. It
is created instantly and initially uses no space; it grows as the live data
diverges from it.

Proxmox creates ZFS snapshots for you when you snapshot a guest on
`tank-zfs` (Chapter 15). It is still worth seeing the mechanism directly.
Practise on a scratch dataset:

```bash
zfs create tank/demo
echo "version 1" > /tank/demo/notes.txt
zfs snapshot tank/demo@before-change
echo "version 2 - oops" > /tank/demo/notes.txt
rm /tank/demo/notes.txt
zfs list -t snapshot -r tank/demo
```

You can read the old file without rolling back, through the hidden
`.zfs/snapshot` directory:

```bash
cat /tank/demo/.zfs/snapshot/before-change/notes.txt
```

::: warning
**Rollback discards later changes.** `zfs rollback` returns the dataset to
the snapshot and throws away everything written since. With `-r` it also
destroys any newer snapshots.

*Check first:* `zfs list -t snapshot -r <dataset>` — make sure you are
rolling back the right dataset to the right snapshot, and copy out any newer
files you want to keep from the live dataset.

*Recover:* none for the discarded changes; restore from backup.
:::

```bash
zfs rollback tank/demo@before-change
cat /tank/demo/notes.txt          # prints "version 1"
```

Clean up the demonstration:

```bash
zfs destroy tank/demo@before-change
zfs destroy tank/demo
```

Do not roll back the zvols or subvols that Proxmox manages with `zfs` directly
— use the guest's **Snapshots** panel instead, so Proxmox's configuration
stays consistent with the disk.

![Figure 11.5 — Snapshot versus backup: a snapshot lives on the same pool and is lost with it](../../05_Diagrams/svg/d23-snapshot-vs-backup.svg){#fig-11-05}

## 11.13 Replacing a failed disk

When a disk in `tank` fails, `zpool status` reports the pool as `DEGRADED`
and the disk as `FAULTED`, `UNAVAIL` or `REMOVED`. The pool keeps working
from the other disk — but it now has no redundancy, so replace the disk
promptly.

The replacement procedure for a data pool such as `tank`:

1. Identify the failed disk by its by-id name in `zpool status tank`, and
   match the serial number to the physical disk.
2. If the disk is still listed as online but failing, take it offline:
   `zpool offline tank /dev/disk/by-id/<OLD-DISK-ID>`.
3. Power down if your hardware lacks hot-swap, swap the disk, power up.
4. Find the new disk's by-id name with `ls -l /dev/disk/by-id/`.
5. Replace:

```bash
zpool replace tank /dev/disk/by-id/<OLD-DISK-ID> \
    /dev/disk/by-id/<NEW-DISK-ID>
zpool status tank        # watch the "resilver" progress
```

ZFS copies (*resilvers*) only the allocated data from the healthy disk to the
new one. When it finishes, the pool returns to `ONLINE`.

::: note
**Bootable ZFS disks are different.** If Proxmox itself is installed on ZFS
(`rpool`), each disk also has boot partitions. Replacing such a disk needs
extra steps — copying the partition table and initialising the boot loader
with `proxmox-boot-tool` — described in the Proxmox VE administration guide.
`tank` is a data-only pool, so the simple procedure above is enough.
:::

### 11.13.1 Lab: practising a failure safely

You do not need spare hardware or a broken disk to practise. OpenZFS can
build a pool from ordinary files, which is useful for exactly this kind of
experiment (never for real data). Create three 1 GiB sparse files and a
practice mirror:

```bash
mkdir -p /root/zfs-lab
truncate -s 1G /root/zfs-lab/disk1.img /root/zfs-lab/disk2.img \
    /root/zfs-lab/disk3.img
zpool create practice mirror /root/zfs-lab/disk1.img \
    /root/zfs-lab/disk2.img
cp -r /etc /practice/      # some data to resilver
zpool status practice
```

Simulate a failure by taking one "disk" offline:

```bash
zpool offline practice /root/zfs-lab/disk2.img
zpool status practice      # state: DEGRADED, disk2 OFFLINE
zpool status -x            # now reports the problem
```

::: {.screenshot id="fig-11-06"}
**Figure 11.6 —** pve01 → Disks → ZFS listing the `practice` pool with health DEGRADED next to `tank` ONLINE.
*Capture:* Take while disk2.img is offline. If the GUI does not list file-backed pools, capture the shell output of `zpool status practice` instead and label it illustrative.
:::

Replace it with the spare file, exactly as you would a real disk:

```bash
zpool replace practice /root/zfs-lab/disk2.img /root/zfs-lab/disk3.img
zpool status practice      # resilvered, state: ONLINE again
zpool scrub practice
```

::: warning
**Destroying the practice pool.** `zpool destroy` deletes a pool and all its
data instantly, with no confirmation prompt.

*Check first:* type the name carefully and run `zpool list` to confirm you
are destroying `practice`, **not** `tank`.

*Recover:* none.
:::

```bash
zpool destroy practice
rm -r /root/zfs-lab
```

If you build a nested Proxmox VE lab (a Proxmox VM running inside pve01, as
some readers do for Part Nine), you can repeat the exercise with real
virtual disks: detach one from the VM's hardware list to simulate a failure,
then add a new disk and run `zpool replace`.

## 11.14 Why RAID and ZFS are not backups

A mirror protects you from one thing: a disk failing. It does not protect
against:

- Deleting the wrong file or VM — the deletion is mirrored instantly.
- Ransomware or a compromised guest encrypting its disk.
- A bad update corrupting a database.
- Theft, fire, flood, or a power surge that destroys both disks.
- A mistyped `zpool destroy`.

Snapshots help with the first three only if the pool itself survives. Real
backups — independent copies on another device and, ideally, off-site — are
the subject of Part Seven. Until then, keep nothing on `tank` that exists
nowhere else.

## 11.15 Security and safety considerations

- Use `/dev/disk/by-id` names for every `zpool` command that names a disk.
- Never use `-f` with `zpool create` or `zpool add` unless you know exactly
  why it is needed.
- Be careful with `zpool add`: adding a single disk to a mirror pool creates a
  new unprotected vdev. To grow a mirror into a three-way mirror you need
  `zpool attach`, which is a different command.
- Keep pool usage below about 80% for good performance and headroom.
- Make sure ZED email works before you need it.
- Avoid hardware RAID controllers in RAID mode under ZFS; ZFS needs direct
  access to the disks (HBA or "IT" mode).

## 11.16 Common mistakes

- Creating the pool with `/dev/sdX` names, then being confused when they
  change.
- Leaving **Add Storage** ticked and ending up with a storage called `tank`
  as well as `tank-zfs`.
- Choosing `ashift=9` (or letting a disk that misreports its sector size
  choose it).
- Expecting the ARC to stay small — or panicking when "used" memory rises.
- Treating the mirror as a backup.
- Rolling back Proxmox-managed zvols with `zfs rollback` instead of the GUI.

## 11.17 If `data-hdd` shared a disk with `tank`

If, following the note in Section 10.2, you placed `data-hdd` on one of the
two hard disks, move its contents and remove it before creating `tank`:

1. Copy anything you need from `data-hdd` (ISOs are easy to re-download).
2. Remove the storage: `pvesm remove data-hdd`.
3. Unmount it and remove its fstab line (or, for a GUI-created directory,
   use **Disks → Directory → More → Destroy**, if offered, or disable the
   `mnt-pve-data\x2dhdd.mount` systemd unit).
4. Wipe the disk (Section 10.5), then create `tank` (Section 11.9).

Afterwards, recreate `data-hdd` as a dataset on `tank`:

```bash
zfs create -o mountpoint=/mnt/data-hdd tank/data-hdd
pvesm add dir data-hdd --path /mnt/data-hdd \
    --content backup,iso --is_mountpoint yes
```

The storage ID, content and path match the HT Lab specification, though the
data now sits on the mirror rather than on a separate disk.

## 11.18 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `zpool create`: disk "contains a filesystem" | Old signatures | Check, then wipe deliberately |
| Pool `DEGRADED` | Disk failed or offline | Section 11.13 |
| `CKSUM` errors rising on one disk | Disk, cable or port fault | Reseat/replace cable, scrub, replace disk |
| Pool missing after reboot | Pool not imported | `zpool import tank`; check cache |
| Host short of RAM | ARC limit too high | Lower `zfs_arc_max` (Section 11.8) |
| `tank-zfs` shows no free space | Pool full or reservations | `zfs list -o space`; enable `sparse` |

Table 11.2 — ZFS troubleshooting

## 11.19 Practical exercise

**HT Lab task: build and prove `tank`.**

1. Create the mirror pool `tank` (GUI or CLI) with `ashift=12` and `lz4`.
2. Add the storage `tank-zfs` with content `images,rootdir`, thin
   provisioning on, restricted to `pve01`.
3. Run a scrub and record the result.
4. Complete the snapshot and rollback demonstration in Section 11.12.
5. Complete the file-backed failure drill in Section 11.13.1.
6. Check and, if appropriate, set `zfs_arc_max`; record the value.
7. Set `ZED_EMAIL_ADDR` and restart `zfs-zed`.
8. Record the by-id names and serial numbers of both `tank` disks, and label
   the physical disks if you can.

## 11.20 Verification checklist

- [ ] `zpool status -x` reports all pools healthy.
- [ ] `zpool status tank` shows one `mirror-0` vdev with two by-id members.
- [ ] `zpool get ashift tank` shows `12`; `zfs get compression tank` shows
      `lz4` or `on`.
- [ ] `pvesm status` lists `tank-zfs` as `active`.
- [ ] I have performed a scrub and know where to read its result.
- [ ] I have practised `zpool offline` and `zpool replace` on the practice
      pool and destroyed it afterwards.
- [ ] The ARC limit is known and documented.

## 11.21 Chapter summary

ZFS combines volume management and a file system. A pool is built from
vdevs; redundancy belongs to each vdev, so a mirror or RAIDZ vdev survives
disk failures while a pool with one unprotected vdev does not. Checksums
detect corruption, mirrors heal it, and monthly scrubs check data you rarely
read. `ashift=12` suits modern disks and cannot be changed later.
Proxmox stores VM disks as zvols and container volumes as datasets, and
limits the ARC to 10% of RAM (maximum 16 GiB) on new installations. HT Lab
now has the mirror pool `tank` and the storage `tank-zfs`, and you have
practised a disk replacement. None of it is a backup — that comes in Part
Seven.

## 11.22 Review questions

1. What is the difference between a pool and a vdev?
2. Why does losing one vdev destroy the whole pool?
3. How many disk failures can a RAIDZ2 vdev survive?
4. What does a scrub do, and when does Proxmox VE run one by default?
5. Why is `ashift=12` recommended, and why must you get it right first time?
6. How does Proxmox store VM disks and container volumes on a ZFS storage?
7. What ARC limit does the Proxmox installer set on new installations, and
   where is it stored?
8. Which command replaces a failed disk, and why should you use by-id names?
9. Why should you untick **Add Storage** when creating `tank` in the GUI?
10. Give three events that a ZFS mirror does not protect you against.
