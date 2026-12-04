# Chapter 34 — Migrating Large File Servers {#ch34}

In Chapter 33 you moved the `ct-files01` container's system from the old host `pve-old` to `pve01`. What you did not move was the reason the container exists: **1.2 TB of shared files** in `/mnt/data/shared` on `pve-old`, bind-mounted into the container as `/srv/samba/shared`. Container backups exclude bind mounts, and even if they did not, squeezing 1.2 TB through a backup-and-restore cycle in one maintenance window would mean a long outage.

This chapter is a complete migration project. You will copy the data to a new ZFS dataset `tank/shared` on `pve01` with **`rsync`** over Secure Shell (SSH) while users keep working, repeat the copy to pick up changes, perform a short final sync with Samba stopped, verify that every file, owner, permission, access control list (ACL) and extended attribute (xattr) arrived intact, switch users over, and keep a tested way back.

## 34.1 Learning objectives

By the end of this chapter you will be able to:

- Plan a large data migration: space, file counts, filesystem features, timing and rollback.
- Prepare a ZFS dataset that can hold POSIX ACLs and extended attributes.
- Set up temporary key-based SSH access between hosts.
- Use `rsync` with `-a`, `-H`, `-A`, `-X`, `--numeric-ids`, `--info=progress2`, `--partial`/`--partial-dir` and `--dry-run`, and understand trailing-slash rules.
- Explain why `--delete` is dangerous and use it safely.
- Preserve ownership of data used by unprivileged containers.
- Run long transfers inside `tmux` so they survive a dropped connection.
- Verify the copy and carry out cutover and rollback.

**Prerequisites**

- Chapter 33 completed: container 201 restored on `pve01`, stopped, its old `mp0` removed.
- ZFS pool `tank` on `pve01` (Chapter 11).
- Unprivileged containers and UID mapping (Chapter 18); Samba in `ct-files01` (Chapter 24).
- Root SSH access to both `pve01` (192.168.10.10) and `pve-old` (192.168.10.9).

## 34.2 The project

| Item | Source | Destination |
|---|---|---|
| Host | `pve-old`, 192.168.10.9, Proxmox VE 8.4 | `pve01`, 192.168.10.10, Proxmox VE 9.3 |
| Data path | `/mnt/data/shared` | `/tank/shared` (ZFS dataset `tank/shared`) |
| Size | about 1.2 TB | — |
| Container | `ct-files01` (201), unprivileged | `ct-files01` (201), unprivileged |
| Mount in container | `mp0: /mnt/data/shared,mp=/srv/samba/shared` | `mp0: /tank/shared,mp=/srv/samba/shared` |
| UID/GID mapping | container 0–65535 → host 100000–165535 | same |

Table 34.1 — HT Lab file server migration

Figure 34.1 shows the data path and the order of events.

![Figure 34.1 — Migration paths: system by backup-restore, data by rsync, then cutover](../../05_Diagrams/svg/d17-migration.svg){#fig-34-01}

The plan in outline:

1. **Survey** both sides: sizes, file counts, ACLs, xattrs, ownership, free space.
2. **Prepare** `tank/shared` with the right properties.
3. **Connect**: temporary SSH key from `pve01` to `pve-old`.
4. **Pass 1** (bulk copy) while users work — hours.
5. **Pass 2…n** (incremental) to shrink the difference — minutes.
6. **Maintenance window:** stop the old container, final pass with deletions, verify, cutover.
7. **Rollback** window: keep `pve-old` intact until you are confident.

## 34.3 Survey the source

On `pve-old`:

```bash
hostname
findmnt -no SOURCE,FSTYPE,OPTIONS /mnt/data
df -h /mnt/data
du -sh /mnt/data/shared
find /mnt/data/shared -type f | wc -l
find /mnt/data/shared -type d | wc -l
```

`du` and `find` read the whole directory tree, which for 1.2 TB of small files may take many minutes. Write the numbers into the migration checklist; you will compare them at the end.

Look at ownership and permissions. Because `ct-files01` is unprivileged, every ID inside it is shifted by 100000 on the host. In HT Lab the share belongs to the container's `root` (UID 0 → host 100000) and the group `htstaff` (GID 3001 → host 103001), with mode `2770`: full access for owner and group, nothing for others, and the set-group-ID bit so new files inherit the `htstaff` group. Check the share directory itself and its contents:

```bash
stat -c '%u:%g %a %n' /mnt/data/shared
ls -ln /mnt/data/shared | head
```

Example output (illustrative — your values will differ):

```text
100000:103001 2770 /mnt/data/shared
drwxrws---+ 12 101001 103001 4096 Nov 28 10:14 Finance
drwxrws---+  8 101002 103001 4096 Nov 30 16:02 Projects
-rw-rw----   1 101001 103001 5123 Dec  1 09:41 readme.txt
```

The first line is the canonical HT Lab ownership: `100000:103001`, mode `2770`. The `s` in `drwxrws---` is the inherited set-group-ID bit; owners such as 101001 are container users (UID 1001 inside) mapped into the host range.

The `+` after the permissions means the item has an ACL. Check ACLs and extended attributes on a sample:

```bash
getfacl -n /mnt/data/shared/Finance
getfattr -d -m - /mnt/data/shared/readme.txt
```

If `getfattr` is missing, install the `attr` package. Samba may store Windows metadata (such as DOS attributes) in xattrs named `user.DOSATTRIB`; that is why xattrs matter. Finally, look for hard links (several names for one file), which `-H` preserves:

```bash
find /mnt/data/shared -type f -links +1 | head
```

Check the ID mapping in use on the old host so you can compare it with `pve01`:

```bash
cat /etc/subuid /etc/subgid
grep -E 'idmap|unprivileged' /etc/pve/lxc/201.conf
```

Expect `root:100000:65536` and no custom `lxc.idmap` lines. If `pve-old` uses a custom mapping (for example, a user mapped one-to-one as in Chapter 18), `pve01`'s container must use exactly the same mapping.

## 34.4 Prepare the destination

### 34.4.1 Space

On `pve01`:

```bash
zpool list tank
zfs list -o name,used,avail,refer,mountpoint tank
```

`tank` is a mirror of two 2 TB disks, so roughly 1.8 TB is usable, and part of that already holds guest volumes. 1.2 TB of data plus existing guests may leave little room. ZFS performance and safety suffer when a pool is very full; aim to stay below about 80 per cent. If the numbers do not fit, stop and plan — larger disks, archive old data first, or keep the data on separate disks — before copying anything. Compression (lz4) usually saves some space on documents but very little on photos, videos or already-compressed archives, so do not count on it.

### 34.4.2 Create the dataset

```bash
zfs create -o acltype=posixacl -o xattr=sa -o compression=lz4 \
  tank/shared
zfs get acltype,xattr,compression,mountpoint tank/shared
```

- `acltype=posixacl` enables POSIX ACLs on the dataset. Without it, `rsync -A` fails with errors such as "Operation not supported" when setting ACLs.
- `xattr=sa` stores extended attributes in the file's metadata (system attributes) rather than in hidden directories, which is much faster for Samba-style workloads.
- `compression=lz4` is cheap and usually worthwhile.

Do not set ownership on the new, empty dataset by hand: the first `rsync` pass copies the source directory's `100000:103001` and mode `2770` on to `/tank/shared` (Section 34.6.2). Then confirm it is truly mounted from ZFS — not just an empty directory on the system disk:

```bash
findmnt -no SOURCE,FSTYPE /tank/shared
```

Expected: `tank/shared zfs`. If nothing is printed, the dataset is not mounted and a copy would fill the root filesystem of `pve01`.

::: note
`pct` and the `tank-zfs` storage create their own datasets (`tank/subvol-201-disk-0` and similar). A separate dataset `tank/shared`, not managed as a Proxmox storage volume, is deliberate: it is bind-mounted into the container and protected by `proxmox-backup-client` (Chapter 32) and ZFS snapshots.
:::

### 34.4.3 Source filesystem

The source is probably ext4. On ext4, ACLs and user xattrs are enabled by default on current Debian; the `getfacl` and `getfattr` output in Section 34.3 confirms they are in use. If the source were a filesystem without ACL support, there would simply be no ACLs to copy.

## 34.5 SSH access for the copy

You will run `rsync` on `pve01` and *pull* from `pve-old`. Running on the destination keeps the log, the `tmux` session and the verification on the machine that will own the data.

`rsync` must run as `root` on both ends to read every file and to set arbitrary owners. Create a dedicated key, so you can revoke it cleanly afterwards. On `pve01`:

```bash
ssh-keygen -t ed25519 -f /root/.ssh/id_migrate -C 'pve01-migration'
ssh-copy-id -i /root/.ssh/id_migrate.pub root@192.168.10.9
ssh -i /root/.ssh/id_migrate root@192.168.10.9 hostname
```

The last command should print `pve-old` without asking for a password. Leave the key without a passphrase only for the duration of the project.

## 34.6 rsync in depth

`rsync` compares source and destination and transfers only what is missing or different. Run again, it copies only the changes — ideal for migrating live data in several passes.

### 34.6.1 The options you will use

| Option | Meaning |
|---|---|
| `-a` | Archive: recurse, and keep symlinks, permissions, modification times, group, owner and device files (`-rlptgoD`) |
| `-H` | Preserve hard links (otherwise each name becomes a separate copy) |
| `-A` | Preserve ACLs (implies permissions) |
| `-X` | Preserve extended attributes |
| `--numeric-ids` | Keep numeric user and group IDs instead of mapping by name |
| `--info=progress2` | One overall progress line for the whole transfer |
| `--partial` | Keep partly transferred files so an interrupted large file resumes |
| `--partial-dir=DIR` | Keep partial files in a hidden directory instead of under the final name |
| `-n`, `--dry-run` | Show what would happen; change nothing |
| `-i`, `--itemize-changes` | List each change with a code showing what differs |
| `--delete` | Delete files on the destination that are not on the source |
| `--log-file=FILE` | Write a log of what was done |
| `-e 'ssh …'` | Remote shell command, here to choose the SSH key |

Table 34.2 — rsync options for the migration

Why `--numeric-ids` matters here: by default `rsync` translates owners by *name* — "the file is owned by `alice` on the source, so make it `alice` on the destination". The data on the host is owned by numbers such as 100000 and 103001 that have no name on either host, and the low-numbered IDs that do have names could differ between the hosts. With `--numeric-ids`, 103001 stays 103001 and 101001 stays 101001. Because both hosts use the same unprivileged mapping (container GID 3001 `htstaff` ↔ host GID 103001, container UID 1001 ↔ host UID 101001; see Figure 34.2), the files appear inside the new container with exactly the same owners as before. ACL entries are copied by number too.

![Figure 34.2 — Unprivileged container UID mapping and bind-mount ownership](../../05_Diagrams/svg/d24-lxc-uid-mapping.svg){#fig-34-02}

### 34.6.2 Trailing slashes

The most common `rsync` mistake is the slash at the end of the *source*:

- `rsync -a /mnt/data/shared/ /tank/shared/` copies the **contents** of `shared` into `/tank/shared`. Result: `/tank/shared/Finance`. This is what you want.
- `rsync -a /mnt/data/shared /tank/shared/` copies the **directory itself**. Result: `/tank/shared/shared/Finance`.

A slash on the destination makes no difference. Always write both paths with a trailing slash in this project, and always look at the dry run's first lines to confirm the paths.

### 34.6.3 Why --delete is dangerous

`--delete` makes the destination an exact mirror by removing anything not on the source. With the wrong source path — a typo, an unmounted source directory that appears empty, or a missing trailing slash — it deletes the *destination's* data. In the passes before cutover you do not need it at all; files deleted by users during the migration are simply cleaned up in the final pass.

::: warning
**`rsync --delete` permanently removes files on the destination.** Before any run that includes `--delete`: (1) run the identical command with `-n` (dry run) and `-i`; (2) read the "deleting" lines — there should be only a handful, matching files users really removed; (3) confirm the source is mounted (`findmnt /mnt/data` on `pve-old`) and non-empty. Add `--max-delete=100` as a safety limit so an unexpected mass deletion stops early. Recovery: take a ZFS snapshot of `tank/shared` first (Section 34.8.2) and roll back to it; otherwise copy again from the source.
:::

## 34.7 Long transfers with tmux

A 1.2 TB transfer takes hours. If you run it in an ordinary SSH session from `admin-pc` and your laptop sleeps, the session ends and `rsync` is killed. A terminal multiplexer keeps the session running on the server.

On `pve01`:

```bash
apt install tmux
tmux new -s migrate
```

Run the transfer inside it. To leave it running, press **Ctrl+B**, then **D** (detach). Later, from any SSH session:

```bash
tmux attach -t migrate
```

`screen` works the same way (`screen -S migrate`, detach with **Ctrl+A**, **D**, reattach with `screen -r migrate`). Use whichever you prefer.

::: {.screenshot id="fig-34-03"}
**Figure 34.3 —** rsync bulk pass running inside tmux on pve01.
*Capture:* SSH session to pve01 showing a tmux status bar named "migrate" and an rsync --info=progress2 line with bytes copied, percentage, speed and time remaining.
:::

## 34.8 The copy passes

### 34.8.1 Pass 0 — dry run

Inside `tmux` on `pve01`, set variables to avoid typos and run a dry run first:

```bash
SRC='root@192.168.10.9:/mnt/data/shared/'
DST='/tank/shared/'
SSHCMD='ssh -i /root/.ssh/id_migrate'
mkdir -p /root/migration-logs
rsync -aHAX --numeric-ids -n -i -e "$SSHCMD" "$SRC" "$DST" | head -20
```

Check that the listed paths look like `Finance/…`, not `shared/Finance/…`.

### 34.8.2 Pass 1 — bulk copy

Users keep working on `pve-old`. Files that change during this pass are picked up later.

```bash
rsync -aHAX --numeric-ids --info=progress2 --partial-dir=.rsync-partial \
  --log-file=/root/migration-logs/pass1.log -e "$SSHCMD" "$SRC" "$DST"
```

At about 100 MB/s on 1 gigabit Ethernet, 1.2 TB takes around 3.5 hours of pure transfer; many small files make it slower. To leave bandwidth for users you can add `--bwlimit=50M` (about 50 MB/s).

An exit status of 0 means success. Status 24 ("some files vanished before they could be transferred") is normal when users delete files during the copy. Status 23 ("partial transfer due to error") needs investigation — look at the end of the log for "failed" or "Permission denied".

After pass 1, take a snapshot of the destination so that later passes — especially the one with `--delete` — can be undone:

```bash
zfs snapshot tank/shared@after-pass1
```

### 34.8.3 Pass 2 and later — incremental

Run the same command again (log to `pass2.log`). Only new and changed files move, but `rsync` must still check every file's size and time, so even an incremental pass over a large tree takes a while. Repeat until a pass finishes in a few minutes. Record the duration of the last pass — the final pass will take about as long, which tells you how long the maintenance window must be.

## 34.9 The maintenance window

Announce the window to users. Then follow these steps in order.

### 34.9.1 Stop writes on the source

On `pve-old`, stop the whole container so nothing can change the data, and make sure it will not start again by itself:

```bash
pct shutdown 201 --timeout 120
pct set 201 --onboot 0
pct status 201
```

Stopping only Samba (`pct exec 201 -- systemctl stop smbd nmbd`) also works, but stopping the container guarantees no other process writes and frees IP 192.168.10.201.

### 34.9.2 Final pass with deletions

Take a fresh snapshot, dry run, read the output, then run for real:

```bash
zfs snapshot tank/shared@before-final
rsync -aHAX --numeric-ids --delete --max-delete=100 -n -i -e "$SSHCMD" \
  "$SRC" "$DST" | tee /root/migration-logs/final-dryrun.txt
grep -c '^\*deleting' /root/migration-logs/final-dryrun.txt
```

If the number of deletions is plausible, run without `-n`:

```bash
rsync -aHAX --numeric-ids --delete --max-delete=100 --info=progress2 \
  --log-file=/root/migration-logs/final.log -e "$SSHCMD" "$SRC" "$DST"
```

## 34.10 Verification

Do not trust a migration because `rsync` said it finished. Use three independent checks.

**1. Checksum dry run.** This reads every file on both sides and compares contents, not just size and time. It is slow, but an empty list means the trees match:

```bash
rsync -aHAX --numeric-ids --delete --checksum -n -i -e "$SSHCMD" \
  "$SRC" "$DST" | tee /root/migration-logs/verify.txt
wc -l /root/migration-logs/verify.txt
```

Expect zero lines, or only lines for directories whose times differ.

**2. Counts and sizes.** Compare with the survey:

```bash
find /tank/shared -type f | wc -l
find /tank/shared -type d | wc -l
du -sh --apparent-size /tank/shared
ssh -i /root/.ssh/id_migrate root@192.168.10.9 \
  'du -sh --apparent-size /mnt/data/shared'
```

Use `--apparent-size` because ZFS compression makes the on-disk usage smaller than the file sizes.

**3. Samples and metadata.** Pick random files and compare their SHA-256 hashes, and compare the ACLs of the whole tree:

```bash
cd /tank/shared
find . -type f | shuf -n 20 > /root/migration-logs/sample.txt
xargs -d '\n' sha256sum < /root/migration-logs/sample.txt > /root/s-new
ssh -i /root/.ssh/id_migrate root@192.168.10.9 \
  'cd /mnt/data/shared && xargs -d "\n" sha256sum' \
  < /root/migration-logs/sample.txt > /root/s-old
diff /root/s-old /root/s-new && echo "Samples identical"
getfacl -R -n . | sha256sum
ssh -i /root/.ssh/id_migrate root@192.168.10.9 \
  'cd /mnt/data/shared && getfacl -R -n . | sha256sum'
```

The two ACL hashes must be identical. Finally, check the share root and a sample of entries against the canonical ownership recorded in Section 34.3:

```bash
stat -c '%u:%g %a %n' /tank/shared
ls -ln /tank/shared | head
```

The first line must read `100000:103001 2770 /tank/shared`. Because both paths were given with a trailing slash, `rsync` applied the source directory's owner, group and mode to `/tank/shared` itself; if it shows `0:0 755` (root of the host), the copy was run without the trailing slash or without root privileges — correct it with `chown 100000:103001 /tank/shared` and `chmod 2770 /tank/shared`, then investigate why.

## 34.11 Cutover

Now connect the data to the container restored in Chapter 33 and put it back on the LAN.

1. Look at the original network line on `pve-old` so you can keep the same MAC address (useful for DHCP reservations and switch port security):

   ```bash
   ssh -i /root/.ssh/id_migrate root@192.168.10.9 \
     'grep ^net0 /etc/pve/lxc/201.conf'
   ```

2. On `pve01`, add the bind mount and the production network settings, using the `hwaddr` value from step 1:

   ```bash
   pct set 201 --mp0 /tank/shared,mp=/srv/samba/shared
   pct set 201 --net0 name=eth0,bridge=vmbr0,hwaddr=<ORIGINAL-MAC>,\
   ip=192.168.10.201/24,gw=192.168.10.1
   pct set 201 --onboot 1
   pct start 201
   ```

   Bind mounts can only be added by `root@pam`, from the command line, as in Chapter 18.

3. Inside the container, check ownership as the container sees it — the share root should show `root:htstaff 2770`, and files should belong to the expected users and the `htstaff` group, not to `nobody` or `nogroup`:

   ```bash
   pct exec 201 -- stat -c '%U:%G %a' /srv/samba/shared
   pct exec 201 -- ls -l /srv/samba/shared | head
   pct exec 201 -- systemctl status smbd --no-pager
   ```

4. From `admin-pc`, connect to `\\192.168.10.201\shared` (or the share name from Chapter 24) as a normal user. Open, create, rename and delete a test file. Check a folder restricted by ACL is still restricted for a user without access.

::: {.screenshot id="fig-34-04"}
**Figure 34.4 —** ct-files01 on pve01 after cutover with the new bind mount.
*Capture:* pve01 → CT 201 → Resources showing Mount Point (mp0) /tank/shared at /srv/samba/shared, and Network showing vmbr0, 192.168.10.201/24.
:::

::: {.screenshot id="fig-34-05"}
**Figure 34.5 —** Accessing the migrated share from admin-pc.
*Capture:* Windows File Explorer on admin-pc showing \\192.168.10.201\shared with the top-level folders. No real user names visible.
:::

5. Protect the new location immediately. Container backups of 201 do not include the bind-mounted `/tank/shared`, so apply both layers from Section 32.13: enable automatic ZFS snapshots of `tank/shared`, and run `systemctl start pbs-backup-shared.service` once (then confirm the nightly `pbs-backup-shared.timer` is enabled). Also confirm container 201 is in the daily 01:00 PBS job.

## 34.12 Rollback

Decide in advance how long rollback remains possible — for example, one week — and what triggers it (missing data, broken permissions, application errors).

To roll back:

1. On `pve01`: `pct shutdown 201` and `pct set 201 --onboot 0`.
2. If users wrote data on `pve01` since cutover, copy only *new and changed* files back to `pve-old` — **without** `--delete` — after a dry run.
3. On `pve-old`: `pct set 201 --onboot 1` and `pct start 201`.
4. Investigate, fix, and plan a new window.

::: {.screenshot id="fig-34-06"}
**Figure 34.6 —** The original ct-files01 on pve-old, stopped and excluded from start at boot during the rollback period.
*Capture:* pve-old web interface → CT 201 → Options showing "Start at boot: No", status stopped; Notes field reading "Migrated to pve01 — keep until rollback date".
:::

When the rollback period ends without problems, clean up:

```bash
# on pve-old: remove the migration key line from authorized_keys
grep -n 'pve01-migration' /root/.ssh/authorized_keys
# on pve01:
rm /root/.ssh/id_migrate /root/.ssh/id_migrate.pub
zfs list -t snapshot tank/shared
```

Keep `tank/shared@before-final` until you are certain, then destroy the migration snapshots with `zfs destroy tank/shared@after-pass1` (check the exact name first — a mistyped `zfs destroy` without `@` would target the dataset).

::: warning
**Decommissioning pve-old destroys the last original copy.** Before wiping `pve-old` or its data disk, confirm: the rollback period has passed, at least one successful PBS backup of `/tank/shared` and of container 201 exists and has been test-restored, and the off-site copy has synchronised. Once the old disks are wiped, recovery is possible only from those backups.
:::

## 34.13 The companion script

`06_Companion_Resources/scripts/rsync-migrate.sh` wraps the commands in this chapter. It runs a **dry run by default**, refuses to copy (`--execute`) unless you type the destination path again to confirm, offers a `--verify` checksum comparison, checks that the destination is a mounted filesystem, refuses `--delete` unless you request it explicitly, and writes timestamped logs. Read it before use; it is a teaching aid, not a replacement for understanding the steps.

## 34.14 Security and safety considerations

- The migration key gives root access to `pve-old`. Use a dedicated key, keep it only on `pve01`, and remove it afterwards.
- Never reverse source and destination. Use variables, and read the dry run.
- Keep the source untouched until the rollback period ends.
- The data includes personal and financial documents: transfer only over the management network and keep logs (which contain file names) private.

## 34.15 Common mistakes

- Missing trailing slash on the source, creating `/tank/shared/shared`.
- Forgetting `-A` or `-X`, or a dataset without `acltype=posixacl`, so ACLs or Samba attributes silently disappear.
- Leaving out `--numeric-ids`, letting low IDs be remapped by name.
- Different unprivileged mappings on the two hosts, so files appear as `nobody` in the container.
- Running `--delete` against an unmounted or wrong source.
- Copying to `/tank/shared` while the pool is not imported, filling the root filesystem.
- Starting both containers with IP 192.168.10.201.
- Comparing `du` output without `--apparent-size` and concluding data is missing.

## 34.16 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `set_acl: … Operation not supported` | Dataset lacks POSIX ACL support | `zfs set acltype=posixacl tank/shared`; rerun |
| Files show owner `nobody` in container | ID mapping differs or `--numeric-ids` missing | Align `idmap`; re-run with `--numeric-ids` |
| Exit code 24 | Files deleted during copy | Normal during live passes |
| Exit code 23 | Some files could not be read or written | Check log for "Permission denied"; fix and rerun |
| Transfer restarts large file from zero | No `--partial`/`--partial-dir` | Add `--partial-dir=.rsync-partial` |
| Pass 2 still takes hours | Huge number of files to scan | Expected; schedule window around last pass time |
| Dry run lists every file as new | Wrong path level (trailing slash) | Fix paths; check with `-n -i` |
| `/` on pve01 filling up | `/tank/shared` not mounted | Stop rsync; `zfs mount tank/shared`; delete stray files from the root FS |

Table 34.3 — File migration troubleshooting

## 34.17 Practical exercise

If you do not have 1.2 TB to move, create a test tree on the source with a few thousand files, a hard link, the canonical ownership on the top directory (`chown 100000:103001` and `chmod 2770`), an ACL (`setfacl -m u:101005:rwx`) and an xattr (`setfattr -n user.test -v hello`).

1. Survey the source and fill in the checklist.
2. Create `tank/shared` with `acltype=posixacl`, `xattr=sa`, `compression=lz4`; confirm with `findmnt`.
3. Create and test the migration SSH key.
4. In `tmux`, run a dry run, then pass 1; snapshot; then pass 2.
5. Delete one file on the source, then perform the "maintenance window" steps: stop the source container, final pass with `--delete` (dry run first), verify with all three methods.
6. Cut over and test access from `admin-pc`, including the ACL-restricted folder.
7. Practise the rollback once, then cut over again.
8. Remove the migration key.

## 34.18 Verification checklist

- [ ] File and directory counts match the survey.
- [ ] The checksum dry run reported no differences.
- [ ] Sample SHA-256 hashes and the recursive ACL hash match.
- [ ] `/tank/shared` is `100000:103001` mode `2770` on the host and `root:htstaff 2770` inside the container (no `nobody`).
- [ ] Users can read and write; ACL restrictions still apply.
- [ ] Only one `ct-files01` runs; `pve-old`'s copy has `onboot` disabled.
- [ ] `/tank/shared` is in a PBS backup.
- [ ] The migration SSH key has been removed.

## 34.19 Chapter summary

Large file servers are migrated in passes: a bulk copy while users work, incremental passes to shrink the gap, and a short final pass during a maintenance window with the source stopped. `rsync -aHAX --numeric-ids` preserves contents, owners, permissions, hard links, ACLs and xattrs; the destination must support them (`acltype=posixacl`, `xattr=sa` on ZFS) and both hosts must share the same unprivileged ID mapping. Trailing slashes decide whether contents or the directory itself are copied, and `--delete` must only be used after a dry run, with a snapshot and a deletion limit. `tmux` keeps long transfers alive. Verification uses checksums, counts and samples, and rollback stays possible until the old host is retired. HT Lab's file server now runs entirely on `pve01`.

## 34.20 Review questions

1. Why was the share data not moved together with the container backup in Chapter 33?
2. What do `-H`, `-A` and `-X` add to `-a`?
3. Why is `--numeric-ids` essential when migrating data used by an unprivileged container?
4. What is the difference between `rsync -a /mnt/data/shared/ /tank/shared/` and `rsync -a /mnt/data/shared /tank/shared/`?
5. Which two ZFS properties did you set on `tank/shared` for ACLs and xattrs, and why?
6. Give three precautions before running `rsync` with `--delete`.
7. Why run the transfer inside `tmux`?
8. What does rsync exit code 24 mean, and is it a problem during pass 1?
9. Describe three independent ways to verify the copy.
10. What must be true before you wipe `pve-old`?
