# Chapter 33 — Migrating Virtual Machines and Containers {#ch33}

Sooner or later every guest needs to move. You buy a better server, a disk is filling up, you want to empty a host to upgrade it, or you inherit an old machine whose services must be brought into the new lab. In HT Lab, all three happen: the old host **`pve-old`** (192.168.10.9, Proxmox VE 8.4) still runs the original file server, a second host **`pve02`** (192.168.10.11) is available for cluster experiments, and storage on **`pve01`** needs rebalancing between `local-lvm` and `tank-zfs`.

This chapter explains each kind of migration, when to use it and what can go wrong. The practical centrepiece moves the `ct-files01` container (201) from `pve-old` to `pve01` using backup and restore. Its 1.2 TB of share data is deliberately left for Chapter 34, which needs a different tool.

## 33.1 Learning objectives

By the end of this chapter you will be able to:

- Choose between cold migration, live migration, restart migration, backup-and-restore migration and storage migration.
- Plan a migration: inventory, compatibility checks, downtime and rollback.
- Explain why live migration requires a cluster, and how shared and local storage change the process.
- Migrate a container between standalone hosts with `vzdump`, a file copy and `pct restore`.
- Move a guest's disk between storages.
- Select a CPU type that permits live migration between different processors.
- Handle network differences: bridge names, VLAN tags and MAC addresses.
- Describe cross-cluster options: Proxmox Datacenter Manager and the experimental `qm remote-migrate`.

**Prerequisites**

- Backup and restore with `vzdump` (Chapter 31).
- Storages `data-hdd`, `tank-zfs` and `nas-nfs` on `pve01` (Chapters 10–12).
- SSH access as `root` to the Proxmox hosts from the management network (Chapter 8).
- For live migration: a cluster of `pve01` and `pve02`. Clusters are built in Chapter 41; read Section 33.4 now and practise it after that chapter.

## 33.2 Types of migration

| Type | Guest running? | Requirements | Downtime |
|---|---|---|---|
| Cold (offline) | Stopped | Cluster, or backup/restore | Whole copy |
| Live (online) | VM keeps running | Cluster; compatible CPUs | Milliseconds to seconds at switch-over |
| Restart (containers) | Stopped briefly | Cluster | Container shutdown + start, plus copy if local |
| Backup and restore | Stopped for consistent copy | Any two hosts; shared or copied files | Backup + transfer + restore |
| Storage migration | Usually running (VM) | Same host, second storage | None for VMs; stopped for containers |
| Remote/cross-cluster | VM running | API token on target; PDM or `qm remote-migrate` | Similar to live migration |

Table 33.1 — Migration types at a glance

Figure 33.1 shows the HT Lab migration paths covered in this chapter and the next.

![Figure 33.1 — HT Lab migration paths: backup-restore, rsync data path and cutover](../../05_Diagrams/svg/d17-migration.svg){#fig-33-01}

## 33.3 Planning a migration

Most migration failures are planning failures. Before moving anything, write down:

1. **What is moving.** Guest ID, name, disks (with sizes and storage), mount points, bind mounts, snapshots, attached hardware (USB or PCI passthrough), and dependencies such as "the website needs `ct-db01`".
2. **Where to.** Target host, target storage with enough free space, target bridge names.
3. **Compatibility.** Proxmox VE versions (migrating *to* a newer version is normal; *to* an older one is not supported), CPU type, guest operating system support on the target.
4. **Method.** From Table 33.1.
5. **Downtime window.** Who is affected, when, and for how long.
6. **Verification.** How you will prove the guest works afterwards.
7. **Rollback.** How you go back if it does not. With backup-and-restore, the original stays intact on the source until you remove it — keep it stopped but untouched for an agreed period.

Collect the inventory on the source host:

```bash
pct config 201
qm config 110
pvesm status
pveversion
```

The companion checklist `06_Companion_Resources/checklists/migration_checklist.md` turns this into tick-boxes.

::: tip
Check free space on the target *before* starting, and allow headroom: a 16 GB thin-provisioned disk can be anywhere between a few hundred megabytes and 16 GB of real data. `pvesm status` and `zfs list` on the target give you the numbers.
:::

## 33.4 Migration inside a cluster

A Proxmox VE **cluster** is a group of nodes sharing one configuration database (`/etc/pve`). Because every node already knows every guest's configuration, moving a guest is a matter of moving its running state and, if necessary, its disks. Migration between standalone hosts is not possible in this way, which is why Section 33.6 uses backup and restore.

::: note
A node that joins a cluster must not contain any guests (its guest IDs could clash). Build `pve02` empty, join it to the cluster in Chapter 41, and only then use the methods in this section.
:::

### 33.4.1 Shared storage

If a VM's disks are on storage both nodes can reach — NFS, for example — live migration only needs to copy the VM's memory. QEMU copies RAM to the target while the VM runs, repeatedly re-sending pages that changed, then pauses the VM for a very short moment to send the last changes and the device state, and resumes it on the target. Users typically notice nothing, although a busy VM with much RAM changing quickly takes longer to converge.

### 33.4.2 Local storage

HT Lab's guests live on `local-lvm` and `tank-zfs`, which are local to each node. Proxmox VE can still live-migrate such VMs: it mirrors the disks to the target over the network while the VM runs, then migrates memory. This is slower — every byte of disk crosses the network — and needs a storage on the target with the same ID, or an explicit target storage mapping.

### 33.4.3 Web interface

1. Right-click the VM (for example 110) and choose **Migrate**.
2. Choose **Target node** `pve02`. If the VM is running, the mode is **Online**.
3. If the VM has local disks, the dialog shows them and offers a **Target storage**.
4. Click **Migrate** and watch the task log.

::: {.screenshot id="fig-33-02"}
**Figure 33.2 —** Migrate dialog for vm-docker01 with local disks.
*Capture:* Right-click VM 110 → Migrate: Source node pve01, Target node pve02, Mode Online, Target storage tank-zfs, local disk list visible.
:::

### 33.4.4 Command line

```bash
qm migrate 110 pve02 --online --with-local-disks --targetstorage tank-zfs
```

For a stopped VM, omit `--online`. Common blockers that the pre-check reports: a CD-ROM ISO on storage the target cannot see (eject it), local hardware passthrough, or snapshots on storage types that cannot be migrated with them.

### 33.4.5 Containers: restart migration

Containers cannot be live-migrated. **Restart mode** shuts the container down, moves it (copying local volumes) and starts it on the target:

```bash
pct migrate 200 pve02 --restart --timeout 120
```

`--timeout` is how long to wait for a clean shutdown before stopping it forcibly. In the GUI, the container **Migrate** dialog offers **Restart Mode** when the container is running.

::: tip
If you later use ZFS replication between nodes (Chapter 42), only changes since the last replication must be copied at migration time, making migrations of large guests much quicker.
:::

## 33.5 CPU compatibility

In Chapter 13 you chose a CPU type for each VM. That choice matters now. The VM's virtual processor must keep exactly the same feature set when it moves; if the target's physical CPU lacks an instruction set the guest has started using, the guest could crash, so Proxmox VE refuses or the migration fails.

- **`host`** passes the real CPU's features to the guest — best performance, but live migration only works reliably between identical CPUs.
- **`x86-64-v2-AES`** (the default for new VMs) and the other `x86-64-v*` levels describe a generic feature set supported by a broad range of processors. `x86-64-v3` adds AVX2 and suits most CPUs from roughly the last decade.

Pick the highest level that *all* your nodes support. Changing the CPU type requires a full VM shutdown and start (not just a reboot inside the guest). Windows guests may notice the hardware change; activation is discussed in Chapter 35.

## 33.6 Migrating between standalone hosts: backup and restore

`pve-old` and `pve01` are not in a cluster, and `pve-old` runs an older major version. The reliable method is:

1. Stop the guest on the source (for a consistent copy).
2. Back it up with `vzdump`.
3. Transfer the archive — through shared storage such as `nas-nfs`, or with `rsync`/`scp` over SSH.
4. Restore on the target with `pct restore` or `qmrestore`.
5. Adjust configuration (storage, bridge, mount points), start and verify.

Backups made on Proxmox VE 8.4 can be restored on 9.3; the reverse is not supported. Before migrating a container, check that its operating system works on Proxmox VE 9, which supports only the unified control-group hierarchy (cgroup v2); very old container distributions may not start. The Proxmox VE 9 upgrade notes list such issues.

### 33.6.1 Network differences

Compare the network configuration of both hosts (`cat /etc/network/interfaces`, or **System → Network** in the GUI):

- **Bridge names.** A guest on `vmbr0` will look for `vmbr0` on the target. If `pve-old` used `vmbr2` for the LAN, fix `net0` after restoring.
- **VLAN tags.** A `tag=` setting in `net0` only works if the target bridge is VLAN-aware (Chapter 21).
- **MAC addresses.** Restoring keeps the MAC address unless you request a unique one. Keeping it is often *desirable* — DHCP reservations and licences may depend on it — but only one copy may ever be running.
- **IP addresses.** Containers with static IPs keep them. Never start the source and target copies on the same network at once.
- **Firewall.** Guest firewall rules travel with the guest configuration, but IP sets, aliases and security groups defined at datacenter level on the old host do not. Recreate them first (Chapter 22).

## 33.7 Practical: migrate ct-files01 from pve-old to pve01

In this scenario, `pve-old` runs the production `ct-files01` (ID 201, unprivileged, IP 192.168.10.201) with its share bind-mounted from `/mnt/data/shared`. The `ct-files01` you built on `pve01` in Chapter 24 was a pilot. Here you move the container's system; Chapter 34 moves the 1.2 TB of data and performs the final cutover.

::: note
If you do not have an old host, you can follow along with any second Proxmox VE machine — for example a spare computer or a nested Proxmox VE VM on `vmbr1` — with a small test container.
:::

### 33.7.1 Step 1 — Free the ID on pve01

The pilot on `pve01` also uses ID 201 and IP 192.168.10.201. Keep a protected backup of it, then remove it.

::: warning
**This removes the pilot container on pve01.** `pct destroy` deletes container 201 *on the host where you run it* and its volumes (bind-mounted host directories are not deleted). Run `hostname` first and confirm you are on `pve01`; confirm with `pct config 201` that it is the pilot. Recovery: restore the protected backup taken in the first command.
:::

On `pve01`:

```bash
hostname
vzdump 201 --storage data-hdd --mode stop --compress zstd --protected 1 \
  --notes-template 'pilot {{guestname}} before pve-old migration'
pct config 201
pct destroy 201
```

### 33.7.2 Step 2 — Back up on pve-old

Choose a maintenance window: users cannot reach the share while the container is stopped. On `pve-old` (192.168.10.9):

```bash
hostname
pct config 201
pvesm status
vzdump 201 --storage local --mode stop --compress zstd \
  --notes-template '{{guestname}} migration to pve01'
```

Container backups exclude bind mounts, so the archive contains only the root filesystem (about 8 GB at most) — quick to create and copy. Stop mode gives a clean copy; because the container is restarted afterwards, the share is back in service while you continue.

If `pve-old` can mount `nas-nfs` too, use `--storage nas-nfs` and skip Step 3: `pve01` sees the archive directly.

### 33.7.3 Step 3 — Copy the archive to pve01

From `pve01`, pull the archive over SSH with `rsync` (which you meet in depth in Chapter 34):

```bash
ssh root@192.168.10.9 'ls -lh /var/lib/vz/dump/ | grep lxc-201'
rsync -av --progress \
  root@192.168.10.9:/var/lib/vz/dump/vzdump-lxc-201-<TIMESTAMP>.tar.zst \
  /mnt/data-hdd/dump/
```

Confirm the copy is identical by comparing checksums on both sides:

```bash
ssh root@192.168.10.9 \
  'sha256sum /var/lib/vz/dump/vzdump-lxc-201-<TIMESTAMP>.tar.zst'
sha256sum /mnt/data-hdd/dump/vzdump-lxc-201-<TIMESTAMP>.tar.zst
```

The two hashes must match exactly.

### 33.7.4 Step 4 — Restore on pve01

```bash
pct status 201      # must report that 201 does not exist
pct restore 201 \
  data-hdd:backup/vzdump-lxc-201-<TIMESTAMP>.tar.zst \
  --storage tank-zfs
pct config 201
```

Or in the GUI: **pve01 → data-hdd → Backups**, select the archive, **Restore**, CT `201`, storage `tank-zfs`, **Start after restore** unticked.

::: {.screenshot id="fig-33-03"}
**Figure 33.3 —** Restoring the pve-old container archive on pve01.
*Capture:* pve01 → data-hdd → Backups, vzdump-lxc-201 archive selected, Restore dialog with CT 201, Storage tank-zfs, Start after restore unticked.
:::

### 33.7.5 Step 5 — Adjust the configuration

Look at `pct config 201`. The `mp0` line still points at `/mnt/data/shared`, which does not exist on `pve01` — the container would fail to start. Remove it for now; Chapter 34 adds the new bind mount after the data has been copied. Put the network on `vmbr1` for testing so that it cannot collide with the still-running original on `pve-old`:

```bash
pct set 201 --delete mp0
pct set 201 --onboot 0
pct set 201 --net0 name=eth0,bridge=vmbr1,ip=10.99.0.201/24
pct start 201
pct enter 201
```

Inside the container, check: `cat /etc/os-release`, `systemctl --failed`, `systemctl status smbd`, `pdbedit -L` (Samba users), and `testparm -s` (Samba configuration syntax). Then `exit` and `pct stop 201`.

::: {.screenshot id="fig-33-04"}
**Figure 33.4 —** Migrated ct-files01 running on pve01 on the isolated test bridge.
*Capture:* CT 201 on pve01 → Summary showing status running and Network tab with net0 on vmbr1, 10.99.0.201/24.
:::

### 33.7.6 Step 6 — Downtime estimate

For this container the system part takes minutes. The real downtime comes from the data, so the final cutover is planned in Chapter 34. Record in the checklist: backup time, transfer time and restore time, which together are the downtime of a backup-and-restore migration.

Estimate each part before the window, using the same arithmetic as Chapter 30:

| Phase | What drives it | ct-files01 system (≈ 8 GB) |
|---|---|---|
| Shutdown | Services stopping cleanly | Under a minute |
| Backup | Disk read speed, compression | A few minutes |
| Transfer | Network (≈ 100 MB/s on 1 Gbit/s) | About 1–2 minutes |
| Restore | Target disk write speed | A few minutes |
| Checks | Your test list | 10–15 minutes |

Table 33.2 — Planning the downtime of a backup-and-restore migration (estimates, not measurements)

Add a safety margin of at least 50 per cent and tell users the longer figure. If the window would be too long for a large VM, consider reducing it: copy the bulk of the data in advance (Chapter 34's technique), use shared storage visible to both hosts so no transfer is needed, or build a cluster so that live migration becomes possible.

## 33.8 Storage migration on one host

Moving a disk between storages on the same host — for example from `local-lvm` to `tank-zfs` — is called **storage migration** or **moving a disk/volume**.

- **VMs** can move disks while running. GUI: **VM → Hardware**, select the disk, **Disk Action → Move Storage**, choose the target, tick **Delete source** if wanted.
- **Containers** must be stopped. GUI: **CT → Resources**, select the volume, **Volume Action → Move Storage**.

```bash
qm disk move 100 scsi0 tank-zfs
pct move-volume 202 rootfs tank-zfs
```

::: {.screenshot id="fig-33-05"}
**Figure 33.5 —** Moving the disk of vm-debian01 from local-lvm to tank-zfs.
*Capture:* VM 100 → Hardware, scsi0 selected, Disk Action → Move Storage dialog with Target Storage tank-zfs and "Delete source" unticked.
:::

::: warning
**Deleting the source disk.** Adding `--delete 1` (or ticking **Delete source**) removes the original volume after copying. If anything is wrong with the copy, the original is gone. Move first without deleting, start and test the guest, then remove the old volume (it appears as an **Unused Disk** in the guest's hardware list). Recovery after deletion is only from a backup.
:::

## 33.9 Cross-cluster migration

Two tools move running VMs between hosts or clusters that do not share `/etc/pve`:

- **Proxmox Datacenter Manager (PDM)** — a separate product (1.0 released in December 2025) that connects to several Proxmox VE clusters and standalone nodes ("remotes") and offers migration of guests between them from one interface, including live migration of VMs across clusters. It requires API tokens and network reachability (including the migration ports) between source and target. For a small lab it is optional; for anyone running more than one cluster it is worth evaluating.
- **`qm remote-migrate`** — a command-line tool, marked *experimental* in the manual, that migrates a VM to a node of another cluster using an API token on the target:

```bash
qm remote-migrate 110 110 \
  'host=192.168.10.10,apitoken=PVEAPIToken=<USER>@pve!<TOKEN-ID>=<SECRET>,fingerprint=<FP>' \
  --target-bridge vmbr0 --target-storage tank-zfs --online
```

Because it is experimental, take a backup first and prefer backup-and-restore for important guests. Check the current `qm` manual page for option names, and whether your source and target versions are supported together.

## 33.10 Verification after any migration

- The guest starts without errors; no failed services.
- Network: correct bridge and VLAN, reachable IP, DNS resolves the name to the right address, MAC address as expected.
- Application test: file share opens, database answers, website loads.
- Backups: the guest is in the target host's backup jobs (Chapters 31–32). A guest moved to a new host is easily left out.
- Monitoring: Uptime Kuma checks are green.
- The source copy is stopped, set not to start at boot, and labelled — kept for the rollback period, then removed.

## 33.11 Security and safety considerations

- Migration traffic in a cluster is encrypted over SSH by default; leave it so unless you have a dedicated, trusted migration network.
- Remove temporary SSH keys and API tokens created for a migration once it is complete.
- Never run two copies of the same guest on the network.
- Keep the source guest for an agreed rollback period before destroying it.

## 33.12 Common mistakes

- Starting the restored copy on `vmbr0` while the original still runs.
- Forgetting bind mounts: the container fails to start, or worse, the data is assumed migrated when it is not.
- Using CPU type `host` and then trying to live-migrate to a different processor.
- Not enough space on the target storage.
- Forgetting to add the migrated guest to backup jobs on the new host.
- Restoring a backup from a newer Proxmox VE version on an older one.

## 33.13 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| "can't migrate local disk" / storage not available on target | Target lacks storage ID | Use `--with-local-disks --targetstorage` |
| Live migration aborts, CPU feature error | CPU type `host` or mismatched model | Choose an `x86-64-v*` level both nodes support |
| Migration blocked by CD-ROM | ISO on non-shared storage | Eject the ISO |
| Restored CT fails to start: mount point not found | Bind mount path missing on target | `pct set <id> --delete mpN`, or create the path |
| Container starts but no network | Bridge name differs | Edit `net0` to an existing bridge |
| Copied archive will not restore | Incomplete transfer | Compare `sha256sum`; copy again |
| Restored VM boots, duplicate IP warnings | Source copy still running | Stop source; keep only one copy online |

Table 33.3 — Migration troubleshooting

## 33.14 Practical exercise

1. Complete the inventory section of `migration_checklist.md` for `ct-files01` on `pve-old`.
2. Take a protected backup of the pilot 201 on `pve01` and remove it.
3. Back up 201 on `pve-old` in stop mode; copy it to `pve01`; compare checksums.
4. Restore it as 201 on `tank-zfs`; remove the old `mp0`; put it on `vmbr1`; start and check Samba's configuration.
5. Move the root disk of `vm-debian01` (100) from `local-lvm` to `tank-zfs` without deleting the source; test; then remove the unused disk.
6. Write down the CPU type of each VM and the highest `x86-64-v*` level your hosts support.

## 33.15 Verification checklist

- [ ] I can say which migration method suits each situation in Table 33.1.
- [ ] The archive checksum on `pve01` matched the one on `pve-old`.
- [ ] Container 201 on `pve01` starts on `vmbr1` with no failed services.
- [ ] The original on `pve-old` is still intact for rollback.
- [ ] No two copies of 201 have been on `vmbr0` at the same time.
- [ ] Migrated guests are in the `pve01` backup jobs.

## 33.16 Chapter summary

Migration ranges from moving a disk between two storages on one host to moving a running VM between clusters. Live migration needs a cluster and compatible CPU types; with local storage it also copies disks over the network. Containers move with a short restart. Between standalone hosts, or from an older Proxmox VE version such as 8.4 to 9.3, backup and restore is the dependable method: stop, back up, copy, verify checksums, restore, adjust bridges and mount points, verify. Good migrations are planned: inventory, space, compatibility, downtime, verification and rollback. You have moved `ct-files01`'s system to `pve01`; Chapter 34 moves its data.

## 33.17 Review questions

1. Why can you not live-migrate a VM between two standalone Proxmox VE hosts in the same way as within a cluster?
2. What extra work does live migration perform when a VM's disks are on local storage?
3. What does `--restart` do in `pct migrate`, and why is it needed?
4. Why might CPU type `host` prevent live migration?
5. List the five steps of a backup-and-restore migration.
6. Why did the restored `ct-files01` fail to start (or need changing) on `pve01`, and how did you fix it?
7. How do you confirm a copied backup archive is identical to the original?
8. What is the risk of ticking "Delete source" when moving a disk, and what is the safer approach?
9. Name two tools for migrating between separate clusters and one caution about each.
10. After migrating a guest to a new host, what backup-related check must you make?
