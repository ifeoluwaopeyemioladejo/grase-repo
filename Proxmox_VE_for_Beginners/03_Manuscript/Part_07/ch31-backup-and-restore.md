# Chapter 31 — Proxmox Backup and Restore {#ch31}

In Chapter 30 you wrote a disaster recovery plan for HT Lab. This chapter puts its first parts into action using the backup tool built into every Proxmox VE host: **`vzdump`**. You will prepare storage to hold backups, take a manual backup of `ct-files01`, understand the three backup modes, set retention, schedule the weekly Sunday 03:00 job for the critical guests to `nas-nfs`, configure notifications so failures cannot go unnoticed, and — most importantly — restore a container and a VM to test IDs on the isolated bridge `vmbr1` without disturbing the production guests.

Everything here works with any Proxmox VE storage that accepts backups: a directory such as `data-hdd`, an NFS share such as `nas-nfs`, or a Proxmox Backup Server (PBS) storage, which Chapter 32 adds.

## 31.1 Learning objectives

By the end of this chapter you will be able to:

- Enable the backup content type on a storage and set default retention.
- Back up a VM or container from the web interface and from the command line.
- Choose between `snapshot`, `suspend` and `stop` modes for VMs and containers.
- Choose a compression algorithm and understand the resulting files.
- Create scheduled backup jobs using calendar event syntax.
- Configure notes templates, protected backups and notifications.
- Restore VMs with `qmrestore` and containers with `pct restore`, including to a new ID on an isolated network.
- Read backup logs and check archive integrity.

**Prerequisites**

- Storages `data-hdd` (Chapter 10) and `nas-nfs` (Chapter 12) exist on `pve01`.
- The isolated bridge `vmbr1` exists (Chapter 20).
- The QEMU guest agent is installed and enabled in your Linux VMs (Chapter 13).
- Notifications are configured to send to `alerts@example.com` (Chapter 8).
- HT Lab guests from Part Six are running.

## 31.2 How vzdump works

`vzdump` is the Proxmox VE backup program. Whether you click **Backup now** in the web interface or a scheduled job runs at 01:00, `vzdump` does the work. For each guest it:

1. Saves the guest configuration (for example, `/etc/pve/qemu-server/110.conf` or `/etc/pve/lxc/201.conf`).
2. Reads the guest's disks or filesystem in a consistent state, according to the chosen **mode**.
3. Writes the result either as a single compressed archive file to a file-based storage, or as chunks to a PBS datastore.
4. Applies the retention policy, pruning old backups.
5. Writes a log and sends a notification.

On a file-based storage, archives land in the `dump/` sub-directory of the storage path. VM backups use the Virtual Machine Archive (VMA) format; container backups are tar archives. The file names encode the type, guest ID and time stamp:

```text
vzdump-qemu-110-2026_12_06-01_00_04.vma.zst
vzdump-lxc-201-2026_12_06-03_00_11.tar.zst
```

Each archive normally has a matching `.log` file, and a `.notes` file if the backup has notes.

## 31.3 Preparing storage for backups

A storage will only accept backups if its content types include **backup** (shown in the GUI as "VZDump backup file").

### 31.3.1 In the web interface

1. Go to **Datacenter → Storage**, select `data-hdd`, and click **Edit**.
2. In **Content**, make sure **VZDump backup file** is selected along with any existing types such as ISO image.
3. Open the **Backup Retention** tab. Clear **Keep all backups** and set, for example, **Keep Last** to `3`. This becomes the default retention for backups written to this storage.
4. Click **OK**. Repeat for `nas-nfs`, using **Keep Last** `4` to match the HT Lab weekly schedule.

::: {.screenshot id="fig-31-01"}
**Figure 31.1 —** Editing storage `data-hdd`: content types including VZDump backup file.
*Capture:* Datacenter → Storage → data-hdd → Edit, General tab, Content drop-down open with "VZDump backup file" and "ISO image" selected.
:::

::: {.screenshot id="fig-31-02"}
**Figure 31.2 —** Backup Retention tab for storage `nas-nfs` with Keep Last set to 4.
*Capture:* Datacenter → Storage → nas-nfs → Edit → Backup Retention tab; "Keep all backups" cleared; Keep Last = 4.
:::

### 31.3.2 From the command line

First, look at the current settings so you do not lose existing content types:

```bash
pvesm status
grep -A6 "dir: data-hdd" /etc/pve/storage.cfg
```

The `--content` option *replaces* the whole list, so include every type you want to keep:

```bash
pvesm set data-hdd --content backup,iso
pvesm set data-hdd --prune-backups keep-last=3
pvesm set nas-nfs --prune-backups keep-last=4
```

::: warning
**Changing content types can hide data.** If you set `--content` without a type that is already in use (for example, removing `iso`), the existing files stay on disk but disappear from the web interface and cannot be selected. Check the current `content` line in `/etc/pve/storage.cfg` first. To recover, run `pvesm set` again with the complete list.
:::

::: note
Never use `local` for anything other than early experiments. It lives on the same NVMe disk as the operating system and the guests, so a backup there dies with the host (Chapter 30).
:::

## 31.4 Backup modes

The mode decides how `vzdump` obtains a consistent image of a running guest. The same three names mean slightly different things for VMs and containers.

### 31.4.1 Virtual machines

- **Snapshot** — the VM keeps running. QEMU tracks writes during the backup so that the backup represents the instant it started. If the QEMU guest agent is enabled and running, Proxmox VE asks it to **freeze** guest filesystems (flushing pending writes) for that instant and **thaw** them immediately afterwards, giving a filesystem-consistent backup. This is the default and the right choice for almost everything.
- **Suspend** — the VM is paused for the start of the backup. For VMs this offers little over snapshot mode and adds downtime; the documentation recommends snapshot mode instead.
- **Stop** — the VM is shut down cleanly, the backup is started, and the VM is started again almost immediately while the backup continues in the background. This gives the highest consistency at the cost of a short outage (the shutdown and boot time).

Note that a "snapshot mode" backup of a VM does **not** use or leave behind a storage snapshot such as those in Chapter 15. It is a QEMU feature and works on any storage type.

::: tip
For snapshot-mode backups of busy VMs to a slow target, Proxmox VE offers **fleecing**: old data about to be overwritten is first copied to a fast local "fleecing image" rather than waiting for the backup target. This can reduce the slowdown a guest sees during backup. It needs extra space on a fast, thin-provisioned storage such as `local-lvm`. You find it in the backup job's **Advanced** tab; leave it off until you have a reason.
:::

### 31.4.2 Containers

- **Snapshot** — uses a snapshot of the container's storage (ZFS, LVM-thin or Ceph). The container keeps running. *All* volumes included in the backup must be on snapshot-capable storage; otherwise the task log reports that snapshot mode is not possible and falls back to suspend mode. Check the log.
- **Suspend** — copies the container's files with `rsync` to a temporary location while it runs, then briefly freezes the container for a second, quick `rsync` of the changes, then resumes it. Downtime is short but the temporary copy needs space.
- **Stop** — stops the container, backs it up, and starts it again. Simple and consistent; downtime lasts the whole backup.

| Mode | VM downtime | CT downtime | Consistency | HT Lab use |
|---|---|---|---|---|
| snapshot | None | None | Filesystem (VM with agent) / crash (CT) | Default for all guests |
| suspend | Short pause | Short freeze | Good | Rarely |
| stop | Shutdown + boot | Whole backup | Highest | Before major upgrades |

Table 31.1 — Backup modes for VMs and containers

### 31.4.3 What a container backup includes

A container backup always contains the root filesystem. Additional mount points (`mp0`, `mp1`, …) that are storage volumes are included only if their **Backup** option is enabled. **Bind mounts and device mounts are never included.** Check `ct-files01` now:

```bash
pct config 201
```

Example output (illustrative — your values will differ):

```text
arch: amd64
hostname: ct-files01
memory: 1024
mp0: /tank/shared,mp=/srv/samba/shared
net0: name=eth0,bridge=vmbr0,ip=192.168.10.201/24,gw=192.168.10.1,...
rootfs: tank-zfs:subvol-201-disk-0,size=8G
unprivileged: 1
```

In HT Lab, `mp0` is a **bind mount** of the host directory `/tank/shared`, so the Samba share data is **not** in any `vzdump` or PBS backup of container 201 — not in this chapter's manual backup, not in the weekly `nas-nfs` job, and not in the daily PBS job of Chapter 32. A backup of 201 gives you the container's system, Samba configuration and users; the files must be protected separately. Chapter 32 does this with ZFS snapshots of `tank/shared` and a file-level backup of `/tank/shared` to `pbs01`. (For comparison: had `mp0` read `tank-zfs:subvol-201-disk-1,...`, it would be a storage volume and included as long as its backup flag was set.)

## 31.5 Compression

For file-based storage you choose a compression algorithm:

| Option | Notes |
|---|---|
| `zstd` | Zstandard. Fast and compresses well; the default in the web interface; uses several threads |
| `gzip` | Widely compatible; slower |
| `lzo` | Very fast, weaker compression |
| `0` (none) | No compression; largest files |

Table 31.2 — Compression choices for vzdump archives

Use `zstd`. The `zstd` option controls how many threads it uses (`0` means half of the available cores). When the target is PBS, PBS compresses chunks itself and the compression setting does not apply.

## 31.6 A manual backup

### 31.6.1 In the web interface

1. Select container **201 (ct-files01)** in the resource tree and open **Backup**.
2. Click **Backup now**.
3. Set **Storage** to `data-hdd`, **Mode** to `Snapshot`, **Compression** to `ZSTD (fast and good)`.
4. In **Notes**, leave the default template `{{guestname}}` or write something such as `Before Samba upgrade`.
5. Optionally tick **Protected** (Section 31.8).
6. Click **Backup**. A task window opens and streams the log.

::: {.screenshot id="fig-31-03"}
**Figure 31.3 —** Backup now dialog for ct-files01.
*Capture:* CT 201 → Backup → Backup now. Storage data-hdd, Mode Snapshot, Compression ZSTD, Notes "{{guestname}}", Protected unticked.
:::

::: {.screenshot id="fig-31-04"}
**Figure 31.4 —** Task log of a successful container backup.
*Capture:* Task viewer for the vzdump task of CT 201, showing mode, archive name, size and "Backup job finished successfully". Crop node-specific details if needed.
:::

### 31.6.2 From the command line

Open a shell on `pve01` (as `root`, or `htadmin@pve` with the appropriate privileges through the web shell) and run:

```bash
vzdump 201 --storage data-hdd --mode snapshot --compress zstd \
  --notes-template '{{guestname}} manual'
```

To back up several guests, list their IDs (`vzdump 201 202 ...`); `--all 1` backs up every guest on the node, and `--exclude` skips some. List what is on the storage:

```bash
pvesm list data-hdd --content backup
```

Example output (illustrative — your values will differ):

```text
Volid                                                   Format  Type    Size VMID
data-hdd:backup/vzdump-lxc-201-2026_12_04-14_10_02.tar.zst tar.zst backup 512345678 201
```

### 31.6.3 Notes templates

Notes make the backup list readable. The template may contain these variables, filled in at backup time:

- `{{guestname}}` — the guest's name, such as `ct-files01`
- `{{vmid}}` — the guest ID
- `{{node}}` — the host, such as `pve01`
- `{{cluster}}` — the cluster name, if any
- `{{uid}}` — the guest's unique identity (new in Proxmox VE 9.3; older nodes in a cluster refuse jobs that use it)

A template like `{{guestname}} on {{node}} ({{vmid}})` produces notes such as "ct-files01 on pve01 (201)".

## 31.7 Retention in practice

Retention can be set in two places:

- On the **storage** (Section 31.3) — the default for every backup written there.
- On the **backup job** (or the `--prune-backups` option of a manual run) — overrides the storage setting for that job.

The options are `keep-last`, `keep-hourly`, `keep-daily`, `keep-weekly`, `keep-monthly`, `keep-yearly` and `keep-all`. Pruning runs automatically after each backup, but only for the guest just backed up.

Preview what a policy would remove before trusting it:

```bash
pvesm prune-backups data-hdd --vmid 201 \
  --keep-last 3 --dry-run 1
```

The output lists each backup with `keep` or `remove`. In the web interface, the storage's **Backups** view has a **Prune group** button that shows the same preview.

::: warning
**Pruning deletes backups.** Running `pvesm prune-backups` without `--dry-run`, or tightening a job's retention, permanently removes older archives on the next run. Always run with `--dry-run` first and read every `remove` line. There is no undo; protect any backup you must keep (Section 31.8) before changing retention.
:::

The older `maxfiles` option was deprecated in Proxmox VE 7 and has been dropped in Proxmox VE 9; if you meet it in an older guide, translate it to `keep-last`.

## 31.8 Protected backups

A backup marked **protected** cannot be pruned or removed until the protection is cleared. Use it for backups you must keep regardless of retention, such as "last known good before migration".

- **GUI:** select the storage → **Backups**, select the archive, and use the protection button in the toolbar to toggle it (or tick **Protected** in the Backup now dialog).
- **CLI:** add `--protected 1` when you create the backup:

```bash
vzdump 201 --storage data-hdd --mode snapshot --compress zstd \
  --protected 1 --notes-template '{{guestname}} before migration'
```

To change protection on an existing archive from the command line, use the storage content API through `pvesh` (`pvesh set /nodes/<node>/storage/<storage>/content/<volume-id> --protected 1`). The web interface is simpler and less error-prone for this.

Protected backups still count towards storage space, so review them periodically.

## 31.9 Scheduled backup jobs

Manual backups are for special occasions. Routine protection comes from **backup jobs**, defined under **Datacenter → Backup** and run by the Proxmox scheduler.

### 31.9.1 Calendar event syntax

The **Schedule** field uses a calendar event format similar to systemd timers:

| Schedule | Meaning |
|---|---|
| `01:00` | Every day at 01:00 |
| `sun 03:00` | Every Sunday at 03:00 |
| `mon..fri 22:30` | Weekdays at 22:30 |
| `sat 02:00` | Saturdays at 02:00 |
| `*-*-01 04:00` | The first day of every month at 04:00 |
| `*/6:00` | Every six hours (00:00, 06:00, 12:00, 18:00) |

Table 31.3 — Calendar event examples

The drop-down offers common examples, and recent versions provide a schedule simulator on the Backup panel to show the next run times. The schedule runs in the host's time zone — Europe/London for HT Lab — so be aware of the jump at daylight-saving changes.

### 31.9.2 Creating the weekly NAS job in the web interface

The HT Lab specification requires a weekly Sunday 03:00 backup of the critical guests 201 and 202 to `nas-nfs`, kept four times. (The daily 01:00 job to PBS is created in Chapter 32.)

1. **Datacenter → Backup → Add**.
2. **General** tab: **Node** `pve01` (or All); **Storage** `nas-nfs`; **Schedule** `sun 03:00`; **Selection mode** `Include selected VMs`; tick **201** and **202**; **Mode** `Snapshot`; **Compression** `ZSTD`.
3. **Retention** tab: clear **Keep all backups** and set **Keep Last** `4`.
4. **Note Template** tab: `{{guestname}} weekly NAS copy`.
5. **Advanced** tab: leave defaults for now. Here you can set a bandwidth limit, zstd threads, fleecing, and whether a missed run should be repeated after the host was off.
6. Make sure **Enable** is ticked and click **Create**.

Select the job and click **Run now** once, so you know it works before Sunday.

::: {.screenshot id="fig-31-05"}
**Figure 31.5 —** Creating the weekly backup job to nas-nfs.
*Capture:* Datacenter → Backup → Add, General tab: Storage nas-nfs, Schedule "sun 03:00", Selection mode "Include selected VMs", 201 and 202 ticked, Mode Snapshot, Compression ZSTD.
:::

::: {.screenshot id="fig-31-06"}
**Figure 31.6 —** Backup job list with the weekly job and its next run time.
*Capture:* Datacenter → Backup with the job row showing schedule, storage, selection and Next Run.
:::

::: tip
**Datacenter → Backup** also has a view of guests that are *not* covered by any job. After adding guests, check it — a new VM that nobody added to a job is a common gap.
:::

### 31.9.3 The same job from the command line

Backup jobs are stored cluster-wide in `/etc/pve/jobs.cfg` and can be managed through the API with `pvesh`:

```bash
pvesh create /cluster/backup --schedule 'sun 03:00' \
  --vmid 201,202 --storage nas-nfs --mode snapshot --compress zstd \
  --prune-backups keep-last=4 \
  --notes-template '{{guestname}} weekly NAS copy' --enabled 1
pvesh get /cluster/backup
```

Prefer the web interface for editing jobs, so you can see every option.

## 31.10 Notifications

A backup that fails silently is worse than none, because you believe you are protected. In Proxmox VE 9 the **notification system** (Datacenter → Notifications) sends events — including backup job results — to targets such as an email address through `sendmail` or an SMTP server, Gotify or a webhook. **Matchers** decide which events go to which targets.

1. In **Datacenter → Notifications**, confirm a target that delivers to `alerts@example.com` exists (Chapter 8).
2. Check that a matcher sends backup events (type `vzdump`) to that target. The default matcher sends everything to the default target.
3. In each backup job's **Notifications** tab, leave **Use global notification settings** selected (the default). The legacy option, **Use sendmail to send an email (legacy)**, emails fixed recipients directly but may be removed in a future release.
4. Test: send a test notification from the target and confirm it arrives.

::: note
Decide whether you want an email for every *successful* backup or only for failures. Daily success emails train people to ignore them. A good compromise is: failures always, plus a weekly glance at the backup list. Matchers can filter on severity.
:::

## 31.11 Backup logs

- Each backup task's log is in the **Tasks** panel at the bottom of the web interface and on the node under **Task History**.
- Each archive on file-based storage has a `.log` file beside it.
- The most recent log per guest is kept under `/var/log/vzdump/`.

```bash
ls /var/log/vzdump/
less /var/log/vzdump/lxc-201.log
```

Things to look for: the mode actually used (look for a fallback from snapshot), the archive size, warnings about the guest agent, and the final status line.

## 31.12 Checking archive integrity

File-based `vzdump` archives have no built-in verification job (PBS does; see Chapter 32). You can at least check that the compressed file is intact:

```bash
cd /mnt/data-hdd/dump
zstd -t vzdump-lxc-201-2026_12_04-14_10_02.tar.zst
zstd -dc vzdump-lxc-201-2026_12_04-14_10_02.tar.zst | tar -tf - \
  | head
```

The first command tests the compression layer; the second lists the first files inside the tar archive. Neither proves the guest will boot. Only a restore does.

## 31.13 Restoring

You will restore to **new IDs on the isolated bridge `vmbr1`** so the copies cannot clash with production. HT Lab reserves 9100+ for restore tests: container 201 becomes **9201**.

::: warning
**Restoring over an existing guest destroys it.** If you restore to an ID that already exists (for example, restoring into 201 itself), Proxmox VE replaces that guest's disks and configuration with the backup's — everything changed since the backup is lost. In the GUI the restore from a guest's own Backup tab targets that guest. Always check the target ID is free first: `qm status <id>` and `pct status <id>` should report that the guest does not exist. To recover from an accidental overwrite, restore the newest backup of the guest, accepting the data loss since that backup.
:::

### 31.13.1 Why restored copies are dangerous on the LAN

A restored `ct-files01` has the same hostname and static IP (192.168.10.201) as the running one. Started on `vmbr0`, it would create an IP conflict, could register itself in DNS, and — in the case of a bind mount restored in the configuration — could even write to the live share. So:

- Restore without starting.
- Move every network interface to `vmbr1` (and/or disconnect it) **before** first start.
- Remove bind mounts and disable start at boot.

### 31.13.2 Restoring a container in the web interface

1. Select **Datacenter → pve01 → nas-nfs** (or `data-hdd`) → **Backups**, and pick the newest archive for 201.
2. Click **Restore**. Set **CT** (the target ID) to `9201`, **Storage** to `tank-zfs`. Leave **Privilege Level** at **From Backup** (the backup is unprivileged). Leave **Start after restore** unticked.
3. Click **Restore** and wait for the task to finish.
4. Select the new CT 9201 → **Options**: set **Start at boot** to No.
5. **Resources**: `mp0` is the bind mount of `/tank/shared` — the *live* share. Select it and **Remove** it before the first start (this removes only the configuration entry, not the host data). Bind-mount entries can only be changed by `root@pam`; if the button is unavailable, use the command line below.
6. **Network**: edit `net0`; set **Bridge** to `vmbr1` and **IPv4** to `10.99.0.201/24` with no gateway.
7. Start 9201 and open its **Console**.

::: {.screenshot id="fig-31-07"}
**Figure 31.7 —** Restore dialog for a container backup to ID 9201.
*Capture:* Storage nas-nfs → Backups → select vzdump-lxc-201 → Restore. CT 9201, Storage tank-zfs, Privilege Level "From Backup", Start after restore unticked.
:::

::: {.screenshot id="fig-31-08"}
**Figure 31.8 —** Restored test container 9201 with its network moved to vmbr1.
*Capture:* CT 9201 → Network, net0 showing bridge vmbr1 and IP 10.99.0.201/24.
:::

### 31.13.3 Restoring a container from the command line

```bash
pct status 9201        # should say the container does not exist
pvesm list nas-nfs --content backup | grep lxc-201
pct restore 9201 \
  nas-nfs:backup/vzdump-lxc-201-2026_12_06-03_00_11.tar.zst \
  --storage tank-zfs --unprivileged 1
pct config 9201        # look for bind mounts and onboot
pct set 9201 --onboot 0
pct set 9201 --delete mp0      # detach the live /tank/shared bind mount
pct set 9201 --net0 name=eth0,bridge=vmbr1,ip=10.99.0.201/24
pct start 9201
pct enter 9201
```

Inside the test container, check the service: `systemctl status smbd`, look at `/etc/samba/smb.conf`, and confirm users exist. Then `exit`.

::: note
**Unprivileged restores.** A backup of an unprivileged container restores as unprivileged. To convert a backup of a *privileged* container to unprivileged, pass `--unprivileged 1`; file ownership is shifted into the mapped range (Chapter 18). Some files, such as device nodes, may fail to extract; `--ignore-unpack-errors 1` lets the restore continue, but review the log.
:::

### 31.13.4 Restoring a VM

The same pattern for a VM, using `vm-docker01` (110) restored as 9110:

```bash
qm status 9110         # should say the VM does not exist
qmrestore nas-nfs:backup/vzdump-qemu-110-2026_12_06-01_00_04.vma.zst \
  9110 --storage tank-zfs --unique 1
qm set 9110 --onboot 0
qm set 9110 --net0 virtio,bridge=vmbr1,link_down=1
qm start 9110
```

`--unique 1` generates new MAC addresses and other unique identifiers; `link_down=1` starts the VM with its virtual network cable unplugged, so you can log in on the console, change the guest's IP address to the `10.99.0.0/24` range, and then reconnect with `qm set 9110 --net0 virtio,bridge=vmbr1`. In the GUI, the VM restore dialog has a **Unique** checkbox and lets you choose the target VM ID and storage.

::: tip
In the restore dialogs of recent Proxmox VE versions you can also override name, cores and memory. Giving the copy a name such as `restoretest-ct-files01` makes it obvious in the resource tree.
:::

### 31.13.5 Cleaning up

When the test is complete, record the result in your DR plan's test log, then remove the copy.

::: warning
**Destroying a guest is permanent.** `pct destroy` and `qm destroy` delete the guest and its disks. Check the ID twice — `9201` is the test copy; `201` is production. Run `pct config 9201 | grep hostname` first. Recovery is only possible from a backup.
:::

```bash
pct stop 9201
pct destroy 9201
qm stop 9110
qm destroy 9110
```

## 31.14 File-level restore

Restoring a whole guest to get one file back is slow. With file-based `vzdump` archives you can extract a single file from a container's tar archive to a temporary directory on the host:

```bash
mkdir -p /root/restore-tmp
zstd -dc /mnt/data-hdd/dump/vzdump-lxc-201-2026_12_04-14_10_02.tar.zst \
  | tar -xf - -C /root/restore-tmp ./etc/samba/smb.conf
```

For VM archives this is awkward. The convenient way is Proxmox Backup Server, which offers a **File Restore** button that browses inside VM and container backups directly from the web interface (Chapter 32).

## 31.15 Security and safety considerations

- Backups contain secrets. Restrict who can read backup storage; the `nas-nfs` export should be reachable only from Proxmox hosts.
- Users need `VM.Backup` on a guest and `Datastore.AllocateSpace` on the storage to back up; restoring requires more. Do not hand out backup rights casually.
- Restore tests belong on `vmbr1`, with start-at-boot disabled.
- Archive files on NFS can be deleted by anyone with root on `pve01`. That is why the PBS design in Chapter 32 limits what `pve01` can delete.

## 31.16 Common mistakes

- Forgetting to add the **backup** content type, so the storage does not appear in the backup dialog.
- Using `--content` and accidentally removing other content types.
- Assuming bind-mounted data is in the container backup.
- Restoring a copy that boots on `vmbr0` with production IP addresses.
- Leaving retention at **Keep all backups** until the NAS fills.
- Setting the schedule for a time the host is normally switched off.
- Ignoring notifications, or sending them to an unread mailbox.

## 31.17 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Storage not offered in Backup now | Content type lacks backup | Add "VZDump backup file" to the storage |
| Log says snapshot mode not possible, using suspend | A CT volume is on non-snapshot storage, e.g. a directory | Move the volume to ZFS or LVM-thin, or accept suspend |
| VM backup warns guest agent not running | Agent not installed/enabled | Install `qemu-guest-agent`, enable agent in VM Options |
| Backup fails "no space left on device" | Target full or temporary directory full | Prune, add space, or set a tmpdir on larger storage |
| Restore refuses: ID already exists | Target ID in use | Choose a free ID (9xxx) |
| Job did not run at 03:00 | Host off, job disabled, wrong node selected | Check job, enable repeat-missed, check host uptime |
| No email after job | Matcher/target misconfigured | Test target; check matcher for vzdump events |

Table 31.4 — Backup and restore troubleshooting

## 31.18 Practical exercise

1. Enable backup content and retention on `data-hdd` (keep-last 3) and `nas-nfs` (keep-last 4).
2. Take a manual snapshot-mode backup of 201 to `data-hdd` with a notes template, and mark it protected.
3. Create the HT Lab weekly job: Sunday 03:00, guests 201 and 202, `nas-nfs`, zstd, keep-last 4. Run it once now.
4. Confirm a notification email arrived (or the failure email, if something went wrong).
5. Restore 201 as 9201 on `tank-zfs`, move it to `vmbr1` at `10.99.0.201/24`, remove any bind mount, start it and check Samba's configuration.
6. Record the time the restore took in your DR plan; compare it with the RTO you set in Chapter 30.
7. Destroy 9201 when finished.

## 31.19 Verification checklist

- [ ] `data-hdd` and `nas-nfs` show "VZDump backup file" in their content.
- [ ] A protected manual backup of 201 exists.
- [ ] The Sunday 03:00 job exists, is enabled and has run successfully once.
- [ ] I received a backup notification at `alerts@example.com`.
- [ ] I restored 201 as 9201 on `vmbr1` without any IP conflict on the LAN.
- [ ] I know whether `ct-files01`'s share data is inside its backup.
- [ ] The test copy has been removed and the result logged.

## 31.20 Chapter summary

`vzdump` backs up VMs and containers to any storage with the backup content type, as compressed full archives on file storage or as chunks on PBS. Snapshot mode is the default and, for VMs with the guest agent, produces filesystem-consistent backups with no downtime; container snapshot mode depends on snapshot-capable storage, and bind mounts are never included. Retention is set on storages and jobs with keep-* rules, previewed with a dry run, and protected backups escape pruning. Backup jobs use calendar event schedules and should always be paired with notifications. Restores with `qmrestore` and `pct restore` belong on fresh 9xxx IDs, on `vmbr1`, with start-at-boot disabled and bind mounts removed. You now have a weekly second copy on `nas01`; Chapter 32 adds the daily, deduplicated, verified primary backup on `pbs01`.

## 31.21 Review questions

1. Which content type must a storage have before it can hold backups, and what is the risk when changing content types with `pvesm set`?
2. Describe what happens to a VM during a stop-mode backup.
3. What does the QEMU guest agent contribute to a snapshot-mode backup?
4. Why might a container snapshot-mode backup run in suspend mode instead, and where would you see this?
5. Write the `vzdump` command to back up container 202 to `nas-nfs` in snapshot mode with zstd compression and the note "ct-db01 manual".
6. What schedule string runs a job every Sunday at 03:00?
7. Where can retention be set, and which setting wins if both are set?
8. What does marking a backup as protected do?
9. List three steps you take before first starting a restored copy of `ct-files01`, and explain why.
10. Why is `--unique 1` useful when restoring a VM as a test copy?
