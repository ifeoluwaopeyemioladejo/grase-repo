# Chapter 18 — LXC Storage and Mount Points {#ch18}

A container's root disk is fine for the operating system and small applications, but real services need data storage that is sized, placed and protected deliberately. In this chapter you learn the two ways Proxmox VE gives a container extra storage — **storage-backed mount points** and **bind mounts** — and the single idea that trips up nearly everyone using unprivileged containers: **user and group ID mapping**.

You will put this into practice by building **ct-files01** (ID 201, 192.168.10.201), the container that becomes HT Lab's Samba file server in Chapter 24. Its share directory, `/srv/samba/shared`, will live on the mirrored ZFS pool `tank` at `/tank/shared` on pve01, passed into the container as a bind mount, with permissions that work correctly across the ID mapping.

## 18.1 Learning objectives

By the end of this chapter you will be able to:

- Describe the container root file system (rootfs) and how it is stored.
- Add a storage-backed mount point and explain how it is backed up.
- Add a bind mount from a host directory and explain why it is not backed up by `vzdump`.
- Explain how unprivileged containers map user and group IDs, using the 100000 offset.
- Fix permission problems on bind mounts by adjusting host ownership or by custom ID mapping.
- Create read-only mount points.
- Resize root disks and mount points.
- Build ct-files01 with `/srv/samba/shared` ready for Samba.

**Prerequisites**

- Chapter 17: you can create and manage unprivileged containers; the Debian 13 template is in `local`.
- Chapter 11: the ZFS pool `tank` exists and is mounted at `/tank`, with storage `tank-zfs` defined.
- Root access to the pve01 shell (bind mounts can only be configured by `root@pam`).

## 18.2 The root file system

Every container has exactly one **root file system**, configured as `rootfs` in `/etc/pve/lxc/<ID>.conf`, for example:

```text
rootfs: local-lvm:vm-200-disk-0,size=8G
```

How it is stored depends on the storage type:

| Storage | rootfs implemented as |
|---|---|
| `local-lvm` (LVM-thin) | A thin logical volume formatted ext4 |
| `tank-zfs` (ZFS) | A ZFS dataset (file system) with a size quota |
| Directory, NFS | A raw image file containing ext4 |

Table 18.1 — How container volumes are stored

Everything in the container — the operating system, `/home`, `/var` — is on the rootfs unless you add mount points.

## 18.3 Storage-backed mount points

A **storage-backed mount point** is an additional volume, created and managed by Proxmox VE on one of its storages, and mounted at a path inside the container. Mount points are numbered `mp0` to `mp255`.

### 18.3.1 Adding one in the web interface

Try this on ct-debian01 (200):

1. Select **ct-debian01 → Resources → Add → Mount Point**.
2. **Storage** tank-zfs; **Disk size (GiB)** 4; **Path** `/srv/data`.
3. Leave **Backup** ticked. Under **Advanced** you can also set **Read-only**, **ACLs**, **Skip replication** and mount options.
4. Click **Create**.

::: {.screenshot id="fig-18-01"}
**Figure 18.1 —** Add Mount Point dialog for ct-debian01: storage tank-zfs, 4 GiB, path /srv/data, Backup ticked.
*Capture:* CT 200 → Resources → Add → Mount Point dialog with Advanced ticked showing the listed values.
:::

The command-line equivalent is:

```bash
pct set 200 -mp0 tank-zfs:4,mp=/srv/data,backup=1
```

`tank-zfs:4` means "allocate a new 4 GiB volume on `tank-zfs`". The configuration then contains a line such as `mp0: tank-zfs:subvol-200-disk-0,mp=/srv/data,backup=1,size=4G`.

### 18.3.2 Properties of storage-backed mount points

- They are **managed by Proxmox VE**: created, resized, moved, snapshotted and destroyed with the container.
- They are **included in backups** when `backup=1` is set. The rootfs is always included.
- Ownership inside them follows the container's ID mapping automatically, because Proxmox VE creates them for the container.
- If you destroy the container, its storage-backed mount points are **destroyed with it**.

::: warning
**Destructive operation.** Removing a storage-backed mount point from the configuration (**Detach**) leaves it as an *unused* volume; **Remove** on that unused entry, or destroying the container, deletes the data. Check first: `pct config 200` and make sure you have a backup that includes the mount point. Recovery: restore from backup (Chapter 31).
:::

## 18.4 Bind mounts

A **bind mount** makes an *existing directory on pve01* appear inside the container. Nothing is created or managed by Proxmox VE storage; the container simply sees the host directory at the chosen path.

```bash
pct set 201 -mp0 /tank/shared,mp=/srv/samba/shared
```

The source is an absolute host path instead of `storage:size`. Bind mounts are added from the command line, and only `root@pam` may configure them, because they give a container access to host files.

Bind mounts are useful when:

- Data must be reachable from the host or other services, for example for `rsync` migration (Chapter 34) or ZFS snapshots of a specific dataset.
- The data is large and you want to manage its storage directly (ZFS datasets, quotas, compression).
- The data must survive deleting and recreating the container.

### 18.4.1 Why bind mounts are not backed up

`vzdump`, the Proxmox VE backup tool (Chapter 31), backs up the volumes it manages: the rootfs and storage-backed mount points with `backup=1`. A bind mount is not a Proxmox VE volume — it is an arbitrary host directory that might be shared with other containers or be several terabytes in size — so `vzdump` skips it and records in the backup log that it excluded the mount point. The `backup=1` option has no effect on bind mounts.

This means the data in ct-files01's share is **not** in the container's backup. You must protect `/tank/shared` separately, for example with ZFS snapshots, a file-level backup to pbs01, or a copy to nas01. Part Seven designs this protection; until then, treat the share as unprotected.

::: production
**Lab versus production.** Restoring a container from backup restores its configuration line for the bind mount but not the data behind it. If the host directory is gone, the restored container starts with an empty (or missing) share. Always document bind mounts and their separate backup method in the container's Notes.
:::

### 18.4.2 Storage-backed versus bind mount

| Aspect | Storage-backed mount point | Bind mount |
|---|---|---|
| Source | New volume on a Proxmox storage | Existing host directory |
| Created by | Proxmox VE | You, on the host |
| Included in `vzdump` backup | Yes, if `backup=1` | No |
| Snapshots with container | Yes (supporting storage) | No |
| Destroyed with container | Yes | No |
| Migration / replication | Supported (storage permitting; containers use restart migration) | Not directly; host path must exist on target |
| Ownership mapping | Automatic | Must be handled manually (Section 18.5) |

Table 18.2 — Storage-backed mount points versus bind mounts

## 18.5 User and group ID mapping

### 18.5.1 The 100000 offset

Linux identifies file owners by numbers: user IDs (UIDs) and group IDs (GIDs). The names you see, like `root` or `htadmin`, are looked up from those numbers.

An unprivileged container's user namespace maps its IDs onto a high range of host IDs. By default Proxmox VE maps container IDs 0–65535 to host IDs 100000–165535:

| Inside the container | On pve01 |
|---|---|
| UID 0 (root) | UID 100000 |
| UID 1000 (first user, e.g. htadmin) | UID 101000 |
| GID 3001 (a shared group, e.g. htstaff) | GID 103001 |
| UID 65535 | UID 165535 |

Table 18.3 — Default ID mapping for unprivileged containers

![Figure 18.2 — Unprivileged container UIDs 0–65535 mapped to host UIDs 100000–165535, and how a bind-mounted directory's ownership appears on each side](../../05_Diagrams/svg/d24-lxc-uid-mapping.svg){#fig-18-02}

The rule is simple: **host ID = container ID + 100000**, for IDs 0 to 65535. The mapping is defined on pve01 in `/etc/subuid` and `/etc/subgid`, which by default contain:

```text
root:100000:65536
```

This means "the user `root` (which runs the containers) may use 65,536 subordinate IDs starting at 100000".

### 18.5.2 What goes wrong with bind mounts

Suppose you create `/tank/shared` on pve01 as root. It belongs to host UID 0 and GID 0. Host UID 0 is **not mapped** into the container — no container ID corresponds to it — so inside the container the directory appears to be owned by `nobody` and `nogroup` (UID/GID 65534), and even the container's root cannot write to it:

```text
touch: cannot touch '/srv/samba/shared/test': Permission denied
```

The cure is to make the host-side ownership match IDs that *are* mapped.

### 18.5.3 Fix 1 — chown to the mapped IDs

If container root should own the directory, give it to host UID/GID 100000:

```bash
chown 100000:100000 /tank/shared
```

Inside the container, `ls -ld /srv/samba/shared` now shows `root root`. For a file owned by htadmin (container UID 1000) the host owner would be 101000. This works with no change to the container configuration and is the approach HT Lab uses.

### 18.5.4 Fix 2 — custom ID mapping

Sometimes you need a container user to correspond to the *same* number on the host — for example, when the host or another system also writes to the directory as UID 1000. You can then map one ID straight through and keep the rest offset. This example maps container UID and GID 1000 to host UID and GID 1000. Add these lines to `/etc/pve/lxc/201.conf` (with the container stopped):

```conf
lxc.idmap: u 0 100000 1000
lxc.idmap: g 0 100000 1000
lxc.idmap: u 1000 1000 1
lxc.idmap: g 1000 1000 1
lxc.idmap: u 1001 101001 64535
lxc.idmap: g 1001 101001 64535
```

Each line reads: type (`u` user or `g` group), first container ID, first host ID, count. Together they must cover container IDs 0–65535 without gaps or overlaps: 0–999 offset by 100000, 1000 mapped to 1000, and 1001–65535 offset again.

Then allow root on the host to use host ID 1000 by adding a line to **both** `/etc/subuid` and `/etc/subgid`:

```text
root:1000:1
```

Finally `chown 1000:1000 /tank/shared` on the host.

::: warning
**Configuration change that can stop the container starting.** A mistake in `lxc.idmap` lines or a missing `/etc/subuid`/`/etc/subgid` entry prevents the container from starting, typically with an error mentioning `newuidmap` and an "not allowed" range. Changing the mapping on an existing container also makes files in its rootfs appear with the wrong owner for the remapped IDs. Check first: back up the container and copy `/etc/pve/lxc/201.conf`. Recovery: remove the `lxc.idmap` lines to return to the default mapping and start the container again.
:::

Custom mapping is powerful but adds complexity that is easy to forget during migration (Chapter 34). Prefer Fix 1 unless you have a specific need.

## 18.6 Read-only mounts

Add `ro=1` to make a mount point read-only inside the container. This is useful for reference data such as installation media or an archive the container should serve but never change:

```bash
pct set 201 -mp1 /tank/archive,mp=/srv/archive,ro=1
```

Even root inside the container cannot write there. In the web interface, the **Read-only** check box under **Advanced** does the same for storage-backed mount points.

## 18.7 Resizing container storage

Grow the rootfs or a storage-backed mount point with **Resources → (select volume) → Volume Action → Resize** or with `pct resize`. Unlike VMs, there is no guest step: Proxmox VE grows the volume and the file system together, even while the container runs.

```bash
pct resize 200 rootfs +4G
pct resize 200 mp0 +2G
pct exec 200 -- df -h / /srv/data
```

As with VMs, the `+` adds to the current size; without it, the value is the new total and must be larger. Shrinking is not supported by `pct resize`; to shrink, you would back up and restore with a smaller size (Chapter 31).

Bind mounts are not resized with `pct`; their size is whatever the host directory's file system provides. For a ZFS dataset you control it with a quota on the host, for example `zfs set quota=500G tank/shared`.

::: {.screenshot id="fig-18-03"}
**Figure 18.3 —** Resize volume dialog for ct-debian01's rootfs with a 4 GiB increment.
*Capture:* CT 200 → Resources → Root Disk selected → Volume Action → Resize, Size Increment (GiB) 4.
:::

## 18.8 Building ct-files01 for Samba

Now build the real HT Lab file-server container.

### 18.8.1 Create the ZFS dataset on pve01

Rather than a plain directory, create a dedicated ZFS dataset for the share. It can then have its own snapshots, quota and properties:

```bash
zfs create tank/shared
zfs set compression=lz4 tank/shared
zfs set xattr=sa tank/shared
zfs set acltype=posixacl tank/shared
zfs list -o name,mountpoint,used,avail tank/shared
```

`xattr=sa` stores extended attributes efficiently, and `acltype=posixacl` enables POSIX access control lists (ACLs), both of which Samba uses. The dataset is mounted at `/tank/shared`.

### 18.8.2 Create the container

Create ct-files01 with the wizard as in Chapter 17, or with the CLI:

```bash
pct create 201 \
  local:vztmpl/debian-13-standard_13.1-2_amd64.tar.zst \
  --hostname ct-files01 \
  --unprivileged 1 --features nesting=1 \
  --cores 2 --memory 1024 --swap 512 \
  --rootfs local-lvm:8 \
  --net0 name=eth0,bridge=vmbr0,firewall=1,\
ip=192.168.10.201/24,gw=192.168.10.1 \
  --nameserver 192.168.10.1 --searchdomain htlab.internal \
  --ostype debian \
  --ssh-public-keys /root/htadmin_ed25519.pub \
  --onboot 1 --startup order=2,up=15
```

Substitute your downloaded template version. Then protect and tag it, start it, and add htadmin and sudo exactly as in Section 17.5:

```bash
pct set 201 --protection 1 --tags "debian;files;lxc"
pct start 201
```

### 18.8.3 Plan the IDs

Inside ct-files01, Samba users in Chapter 24 will belong to a shared group. Create it now with a fixed GID so the host side can be prepared to match:

```bash
pct exec 201 -- groupadd --gid 3001 htstaff
pct exec 201 -- usermod -aG htstaff htadmin
```

Container GID 3001 corresponds to host GID 103001 (3001 + 100000).

### 18.8.4 Set ownership and permissions on the host

On pve01:

```bash
chown 100000:103001 /tank/shared
chmod 2770 /tank/shared
ls -ldn /tank/shared
```

- Owner host UID 100000 = container root.
- Group host GID 103001 = container group `htstaff`.
- Mode `2770`: owner and group may read, write and enter; others have no access. The leading `2` (setgid) makes new files and folders inherit the `htstaff` group.

### 18.8.5 Add the bind mount

```bash
pct set 201 -mp0 /tank/shared,mp=/srv/samba/shared
pct reboot 201
```

Inside the container, as htadmin (log in again so the new group takes effect):

```bash
ls -ld /srv/samba/shared
touch /srv/samba/shared/hello.txt
ls -l /srv/samba/shared
```

Example output (illustrative — your values will differ):

```text
drwxrws--- 2 root htstaff 3 Dec  4 10:15 /srv/samba/shared
-rw-r--r-- 1 htadmin htstaff 0 Dec  4 10:16 hello.txt
```

On pve01, `ls -ln /tank/shared` shows the same file owned by `101000 103001` — the mapping at work.

::: {.screenshot id="fig-18-04"}
**Figure 18.4 —** ct-files01 Resources panel showing rootfs on local-lvm and mp0 bind mount /tank/shared → /srv/samba/shared.
*Capture:* CT 201 → Resources listing Memory 1.00 GiB, Swap 512 MiB, Cores 2, Root Disk local-lvm:vm-201-disk-0 8G, Mount Point (mp0) /tank/shared,mp=/srv/samba/shared.
:::

### 18.8.6 Document it

Add a note to ct-files01's Summary:

```text
## ct-files01
- Purpose: Samba file server (Chapter 24)
- IP: 192.168.10.201
- mp0: bind mount /tank/shared -> /srv/samba/shared
- NOT included in vzdump backups; protect tank/shared separately
- Share group: htstaff (CT GID 3001 = host GID 103001)
```

An annotated copy of the resulting configuration is in `06_Companion_Resources/examples/lxc/201.conf.example`.

## 18.9 Security and safety considerations

- **Bind mounts expose host data.** Mount only the specific dataset or directory a container needs, never `/`, `/etc` or `/tank` as a whole.
- **Use `ro=1`** whenever the container only needs to read.
- **Keep the 100000 offset** unless you need custom mapping; each custom mapping narrows the isolation between host and container users.
- **Avoid making containers privileged** to "fix" permissions.
- **Protect bind-mounted data separately**; it is outside container backups.
- **Use datasets and quotas** so one container cannot fill the whole pool.

## 18.10 Common mistakes

- Creating the host directory as root and leaving it owned by `0:0`, so it shows as `nobody:nogroup` inside.
- Using `chown 1000:1000` on the host, expecting it to match htadmin inside (it should be `101000`).
- Assuming `backup=1` makes a bind mount appear in backups.
- Writing `lxc.idmap` ranges with gaps or overlaps, or forgetting `/etc/subuid` and `/etc/subgid`.
- Setting `mp=` to a path that already contains data inside the container; the mount hides it.
- Forgetting to log in again after adding a user to a group.

## 18.11 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Files show `nobody nogroup` inside container | Host owner not in mapped range | `chown` to 100000+ID on host |
| "Permission denied" writing to share as htadmin | Not in `htstaff`, or old session | `id htadmin`; log in again; check mode 2770 |
| Container will not start after idmap change | Gaps/overlaps in mapping or missing subuid/subgid | Fix ranges; add `root:1000:1` to both files; or remove idmap |
| Backup log says mount point excluded | It is a bind mount | Expected; back up host data separately |
| `pct set ... -mp0 /tank/...` permission error | Not running as `root@pam` | Run on pve01 shell as root |
| Share empty after restore on new host | Host path missing | Restore data to `/tank/shared` (Chapter 34) |

Table 18.4 — Troubleshooting container storage

## 18.12 Practical exercise — HT Lab task

1. Add a 4 GiB storage-backed mount point `/srv/data` on `tank-zfs` to ct-debian01, write a file to it, and grow it by 2 GiB with `pct resize`.
2. Create the ZFS dataset `tank/shared` with `compression=lz4`, `xattr=sa`, `acltype=posixacl`.
3. Create ct-files01 (201): unprivileged, 2 cores, 1024 MiB, 8 GiB rootfs, 192.168.10.201/24, start at boot order 2.
4. Inside ct-files01 create htadmin (sudo) and group `htstaff` with GID 3001; add htadmin to it.
5. On pve01 set `/tank/shared` to `100000:103001`, mode 2770; add the bind mount at `/srv/samba/shared`.
6. Prove that htadmin can create files in the share and that they appear on the host as UID 101000, GID 103001.
7. Optional: run `vzdump 201 --storage local --mode snapshot` and read the task log for the line reporting that the bind mount point was excluded. Delete that test archive afterwards from **local → Backups**. (Backups are covered properly in Chapter 31.)
8. Compare your `/etc/pve/lxc/201.conf` with the companion example file.

## 18.13 Verification checklist

- [ ] `pct config 200` shows `mp0` on `tank-zfs` with `backup=1`.
- [ ] `zfs list tank/shared` shows the dataset mounted at `/tank/shared`.
- [ ] `pct config 201` shows `unprivileged: 1` and `mp0: /tank/shared,mp=/srv/samba/shared`.
- [ ] `ls -ldn /tank/shared` on pve01 shows `100000 103001` and mode `drwxrws---`.
- [ ] htadmin in ct-files01 can create files in `/srv/samba/shared`.
- [ ] ct-files01's Notes state that the share is not in container backups.

## 18.14 Chapter summary

Containers store their operating system on a single rootfs and gain extra storage through mount points. Storage-backed mount points are Proxmox VE volumes: managed, resizable, snapshotted and backed up with `backup=1`. Bind mounts expose existing host directories, which is flexible and ideal for large shared data, but they are not included in `vzdump` backups and need ownership that respects the unprivileged ID mapping — container ID plus 100000 on the host. You fixed permissions by setting host ownership to mapped IDs, saw how custom `lxc.idmap` mapping works, used read-only mounts and resized volumes. ct-files01 is now ready with `/srv/samba/shared` on the ZFS dataset `tank/shared`. That completes Part Four: HT Lab now runs Linux and Windows VMs and unprivileged containers. Part Five turns to networking.

## 18.15 Review questions

1. What is the difference between a storage-backed mount point and a bind mount?
2. Which container volumes does `vzdump` include in a backup?
3. Why does `vzdump` not back up bind mounts, and what must you do instead?
4. A file is owned by UID 1000 inside an unprivileged container with default mapping. What UID owns it on the host?
5. Why does a root-owned host directory appear as `nobody:nogroup` inside an unprivileged container?
6. What do the three numbers in `lxc.idmap: u 1000 1000 1` mean?
7. Which host files must be edited to allow a custom ID mapping, and what line is added for host ID 1000?
8. How do you make a mount point read-only?
9. What is the difference between resizing a container volume and resizing a VM disk?
10. Why does ct-files01's share directory use mode 2770?
