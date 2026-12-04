# Chapter 32 — Proxmox Backup Server {#ch32}

In Chapter 31 you protected the critical HT Lab guests with weekly full archives on `nas01`. Those archives are self-contained and easy to understand, but they are large, they do not verify themselves, and keeping months of history would fill the NAS quickly. This chapter builds the primary backup system of HT Lab: **Proxmox Backup Server (PBS)** on the machine `pbs01` (192.168.10.12). You will install it, create the datastore `store1`, give `pve01` a backup-only API token, add the storage `pbs01-store1`, create the daily 01:00 backup job, and have PBS itself handle retention, verification and garbage collection. You will then add client-side encryption, an off-site sync, file-level restore and a backup of the bind-mounted share data that container backups miss.

## 32.1 Learning objectives

By the end of this chapter you will be able to:

- Describe how PBS stores backups as deduplicated chunks in a datastore, and why it should be a separate failure domain.
- Install PBS 4.x on `pbs01` and apply the correct package repository.
- Create a datastore, a dedicated user and an API token with the least privilege needed.
- Add PBS as a storage in Proxmox VE using the server fingerprint.
- Create backup, prune, garbage collection and verification schedules.
- Enable client-side encryption and keep the key safe, including a paper copy.
- Configure an off-site copy with a sync job (pull or push) and understand namespaces.
- Restore whole guests and individual files, and use `proxmox-backup-client` for host directories.

**Prerequisites**

- Chapter 30 (concepts and DR plan) and Chapter 31 (vzdump, restore to `vmbr1`).
- A machine for `pbs01`: ideally a separate small computer with at least 4 GB of RAM (more for ZFS), a small system disk and one or more data disks. Alternatively, a VM on `pve02` (Section 32.3.3).
- The installer image written to a USB stick (as in Chapter 5).

## 32.2 How Proxmox Backup Server works

PBS is a separate product from the Proxmox team, based on Debian, with its own web interface on **port 8007**. Proxmox VE talks to it through a storage plugin, so from `pve01`'s point of view it is just another backup target — but it behaves very differently from a directory.

### 32.2.1 Datastores, chunks and indexes

A **datastore** is a directory (on ZFS, ext4 or XFS) in which PBS keeps backups. Inside it:

- The hidden `.chunks` directory holds **chunks** — pieces of backup data, each named after its SHA-256 checksum. A chunk with the same content is stored only once, however many backups contain it. That is **deduplication**.
- Each backup is a **snapshot** (PBS's word for a single backup point) consisting of small **index** files listing which chunks make up each disk or archive, plus a **manifest**. VM disks use fixed-size chunks; container and host file archives use variable-size chunks in the Proxmox archive format (`.pxar`).
- Snapshots are grouped into **backup groups** — for example `vm/110` or `ct/201` — and groups may be organised into **namespaces**.

Because each snapshot index references a complete set of chunks, every snapshot is a full restore point even though each backup only *uploaded* new chunks. Deleting (pruning) a snapshot removes its index; **garbage collection** later deletes chunks that no index references any more.

### 32.2.2 Why a separate machine

The HT Lab architecture in Figure 32.1 places PBS on its own hardware. That gives a **separate failure domain**: a dead `pve01` power supply, a corrupted `tank` pool or an operating-system mistake on `pve01` does not touch `pbs01`. It also allows a separate security domain: `pve01` holds only a token that can *add* backups, not delete them.

![Figure 32.1 — HT Lab backup architecture with pbs01, nas01 and an off-site PBS](../../05_Diagrams/svg/d16-backup-architecture.svg){#fig-32-01}

::: warning
**Never run PBS as a VM on `pve01` storing its datastore on `pve01`'s disks.** It looks like a backup but shares every failure of the host it is protecting. If `pve01` dies, you lose both the guests and the backups.
:::

## 32.3 Installing PBS on pbs01

### 32.3.1 Versions

PBS 4.x is based on Debian 13 "Trixie", the same base as Proxmox VE 9. At the time of writing, the most recent release we could confirm was **PBS 4.2** (released April 2026). Download the current 4.x ISO image from the Proxmox website, check its SHA-256 checksum as you did for Proxmox VE in Chapter 5, and check the release notes for changes since this book was written.

### 32.3.2 Bare-metal installation (preferred)

The installer looks and behaves like the Proxmox VE installer in Chapter 6.

1. Boot `pbs01` from the USB stick and choose the graphical install.
2. Accept the licence agreement (the GNU Affero General Public Licence, AGPL v3).
3. **Target disk:** choose the small system disk only. Leave the data disks for the datastore. If you have two system disks, a ZFS mirror (RAID1) is a good choice.
4. **Location and time zone:** United Kingdom, Europe/London, keyboard United Kingdom.
5. **Password and email:** a strong root password (`<STRONG-PASSWORD>`) and `alerts@example.com`.
6. **Network:** management interface (for example `eno1`), hostname `pbs01.htlab.internal`, IP `192.168.10.12/24`, gateway `192.168.10.1`, DNS `192.168.10.1`.
7. Confirm the summary and install. Reboot and remove the USB stick.

Browse to `https://192.168.10.12:8007` from `admin-pc`, accept the self-signed certificate warning (you will verify the fingerprint properly in Section 32.6), and log in as `root` with realm "Linux PAM standard authentication".

::: {.screenshot id="fig-32-02"}
**Figure 32.2 —** PBS installer network configuration for pbs01.
*Capture:* PBS installer "Management Network Configuration" with hostname pbs01.htlab.internal, IP 192.168.10.12/24, gateway and DNS 192.168.10.1.
:::

::: {.screenshot id="fig-32-03"}
**Figure 32.3 —** PBS dashboard after first login.
*Capture:* https://192.168.10.12:8007 Dashboard with CPU, memory, datastore usage panels and the Show Fingerprint button visible.
:::

**Package repositories.** Like Proxmox VE 9, PBS 4 is configured with Debian's deb822 `.sources` files. Without a subscription, disable the enterprise repository and enable the no-subscription repository in **Administration → Repositories**, then run updates in **Administration → Updates** (or `apt update && apt full-upgrade` in the PBS shell). The component names are `pbs-enterprise` and `pbs-no-subscription` with suite `trixie`; check the current PBS documentation for the exact file contents before editing by hand.

### 32.3.3 PBS as a VM on pve02 (acceptable for a lab)

If you do not have a spare computer, running PBS as a VM on the second host `pve02` (192.168.10.11) is acceptable for learning, provided that:

- `pve02` is a different physical machine from `pve01`.
- The datastore disk is on storage that is *not* shared with `pve01` — ideally a dedicated physical disk passed through to the VM or a separate pool on `pve02`.
- You accept that losing `pve02` loses the backups, so the off-site copy (Section 32.11) becomes more important.
- You do not back up the PBS VM into itself.

Give it 2 vCPUs, 4 GB RAM, a 32 GB system disk and a large data disk, with the IP 192.168.10.12 as above.

::: production
**Lab versus production.** In production, PBS should be on dedicated hardware with redundant disks, reliable power and its own monitoring. A PBS VM on the cluster it protects is a common but poor pattern.
:::

## 32.4 Creating the datastore store1

### 32.4.1 Web interface

If `pbs01` has two data disks, create a ZFS mirror; with one disk, a directory on ext4 or XFS works.

1. **Administration → Storage / Disks**. Confirm the data disks are listed and unused. If a disk shows old partitions, select it and use **Wipe Disk** (see the warning below).
2. Open the **ZFS** tab and click **Create: ZFS**. Name `store1`, select both data disks, RAID level **Mirror**, compression `on` (lz4), and tick **Add as Datastore**. Alternatively, use the **Directory** tab with filesystem ext4 or xfs and **Add as Datastore** ticked.
3. A datastore named `store1` appears in the left-hand menu under **Datastore**.

::: warning
**Wiping or creating a pool erases the disks.** Creating a ZFS pool or directory on a disk destroys anything on it. Check the disk model, serial number and size in **Storage / Disks** (or with `lsblk -o NAME,SIZE,MODEL,SERIAL` in the shell) and confirm it is not the system disk. There is no recovery other than restoring that disk's previous contents from another backup.
:::

::: {.screenshot id="fig-32-04"}
**Figure 32.4 —** Creating a ZFS mirror with "Add as Datastore" on pbs01.
*Capture:* Administration → Storage / Disks → ZFS → Create: ZFS dialog, name store1, two disks selected, RAID Level Mirror, Add as Datastore ticked.
:::

### 32.4.2 Command line

On `pbs01`, a directory-based datastore on an already mounted filesystem is created with:

```bash
lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINT
proxmox-backup-manager datastore create store1 /mnt/datastore/store1
proxmox-backup-manager datastore list
```

The `proxmox-backup-manager disk` sub-commands can also initialise disks and create ZFS pools or filesystems; check `proxmox-backup-manager disk --help` on your version.

## 32.5 Users, API tokens and permissions

`pve01` should not log in to PBS as `root`. Create a dedicated user and an API token that can only add backups to `store1`.

### 32.5.1 Web interface

1. **Configuration → Access Control → User Management → Add.** User name `pbs-backup`, realm **Proxmox Backup authentication server** (`pbs`), password `<STRONG-PASSWORD>`. The full user ID is `pbs-backup@pbs`.
2. **API Token** tab → **Add.** User `pbs-backup@pbs`, token name `pve01`. Click **Add** and **copy the secret now** — it is displayed only once. The token ID is `pbs-backup@pbs!pve01`.
3. **Permissions** tab → **Add → User Permission**: path `/datastore/store1`, user `pbs-backup@pbs`, role **DatastoreBackup**.
4. **Add → API Token Permission**: path `/datastore/store1`, token `pbs-backup@pbs!pve01`, role **DatastoreBackup**.

A token's effective permissions are limited by its owner's, so both entries are needed.

::: {.screenshot id="fig-32-05"}
**Figure 32.5 —** API token permission for pbs-backup@pbs!pve01 on /datastore/store1.
*Capture:* Configuration → Access Control → Permissions showing two entries for /datastore/store1 with role DatastoreBackup (user and token). Token secret must not be visible.
:::

### 32.5.2 Command line

```bash
proxmox-backup-manager user create pbs-backup@pbs
proxmox-backup-manager user generate-token pbs-backup@pbs pve01
proxmox-backup-manager acl update /datastore/store1 DatastoreBackup \
  --auth-id pbs-backup@pbs
proxmox-backup-manager acl update /datastore/store1 DatastoreBackup \
  --auth-id 'pbs-backup@pbs!pve01'
proxmox-backup-manager acl list
```

Quote the token ID: the `!` character has a special meaning in interactive shells.

### 32.5.3 Why DatastoreBackup

The **DatastoreBackup** role allows creating backups and reading back the backups the token owns. It does **not** allow pruning or deleting. That is deliberate: if ransomware or an attacker gains root on `pve01`, they can read the token but cannot use it to wipe `store1`. Retention is therefore enforced on PBS by prune jobs (Section 32.8), not by `pve01`.

::: note
Backup-only permissions reduce risk but are not a perfect wall: a compromised client can still upload unwanted backups, which then interact with retention. Long retention, verification jobs and an off-site copy that `pve01` cannot reach are the further layers.
:::

## 32.6 Connecting Proxmox VE to PBS

### 32.6.1 Get the fingerprint

PBS uses a self-signed TLS certificate. Proxmox VE pins its **fingerprint** (a SHA-256 hash of the certificate) to know it is talking to the real `pbs01`. Read it on the PBS **Dashboard → Show Fingerprint**, or in the PBS shell:

```bash
proxmox-backup-manager cert info | grep -i fingerprint
```

### 32.6.2 Add the storage in the web interface

On `pve01`:

1. **Datacenter → Storage → Add → Proxmox Backup Server.**
2. **ID** `pbs01-store1`; **Server** `192.168.10.12`; **Username** `pbs-backup@pbs!pve01`; **Password** the token secret; **Datastore** `store1`; **Fingerprint** paste the value from PBS.
3. **Backup Retention** tab: leave **Keep all backups** ticked. PBS prunes, and the token is not allowed to.
4. Leave **Encryption** for now (Section 32.10). Click **Add**.

The storage appears under `pve01` with a usage graph. Its **Backups** view lists the PBS snapshots.

::: {.screenshot id="fig-32-06"}
**Figure 32.6 —** Adding storage pbs01-store1 in Proxmox VE.
*Capture:* Datacenter → Storage → Add → Proxmox Backup Server, General tab completed with ID pbs01-store1, server 192.168.10.12, username pbs-backup@pbs!pve01, datastore store1, fingerprint field filled (partly blurred). Password field masked.
:::

### 32.6.3 Command line

```bash
pvesm add pbs pbs01-store1 --server 192.168.10.12 --datastore store1 \
  --username 'pbs-backup@pbs!pve01' --password '<TOKEN-SECRET>' \
  --fingerprint '<PBS-FINGERPRINT>'
pvesm status
```

The secret is stored in `/etc/pve/priv/storage/pbs01-store1.pw`, readable only by root. Because typing the secret on the command line may leave it in shell history, prefer the GUI or clear the history entry afterwards.

## 32.7 The daily backup job

The HT Lab specification calls for a daily backup of all guests at 01:00 to `pbs01-store1` in snapshot mode.

1. **Datacenter → Backup → Add.**
2. **General:** Node All; Storage `pbs01-store1`; Schedule `01:00`; Selection mode **All**; Mode **Snapshot**.
3. **Retention:** leave **Keep all backups**.
4. **Note Template:** `{{guestname}} daily`.
5. **Advanced:** for containers, the **PBS change detection mode** can be set to `metadata`, which lets later backups skip re-reading unchanged files by comparing file metadata with the previous backup. Leave the default until you have a baseline, then experiment.
6. **Create**, then **Run now** once.

Selection mode **All** automatically includes guests you create in future — the template 9000 included. If you do not want templates or test copies backed up, use **Exclude selected VMs** instead.

::: {.screenshot id="fig-32-07"}
**Figure 32.7 —** Daily 01:00 backup job of all guests to pbs01-store1.
*Capture:* Datacenter → Backup → Add/Edit: Storage pbs01-store1, Schedule 01:00, Selection mode All, Mode Snapshot.
:::

The first backup of each guest uploads everything; later runs upload only changed chunks. Running VMs use QEMU dirty bitmaps to skip reading unchanged blocks; after a VM restart, the next backup reads the full disk but still uploads only new chunks.

## 32.8 Prune jobs and garbage collection

### 32.8.1 Prune job

On PBS, open **Datastore → store1 → Prune & GC Jobs** and add a **prune job**:

- Schedule: `daily` (any time after the backups finish, for example `03:30`).
- Keep Daily `7`, Keep Weekly `4`, Keep Monthly `6`.
- Namespace: root, with all sub-namespaces if you use them.

The prune dialog previews nothing on its own; to see the effect for one group, use the **Prune** action on a backup group in **Datastore → store1 → Content**, which shows which snapshots would be kept.

::: warning
**Prune jobs permanently delete snapshots.** A mistyped retention (for example `keep-daily 1`) removes history across every group on the next run. Before saving, check the values against your DR plan and try the group-level prune preview. Protected snapshots are never pruned. After pruning, the data can only be recovered from the off-site copy.
:::

### 32.8.2 Garbage collection

Pruning removes indexes; **garbage collection (GC)** reclaims the space by deleting chunks no longer referenced. GC marks every chunk still in use, then removes chunks that were not marked and have not been touched for a safety period (a little over a day), so it never deletes chunks belonging to a backup that is still running. Consequently disk space returns a day or so after pruning, not immediately.

Set the GC schedule on the same panel, for example `sat 05:00` or `daily`. In the shell:

```bash
proxmox-backup-manager datastore update store1 --gc-schedule 'daily'
proxmox-backup-manager garbage-collection start store1
proxmox-backup-manager garbage-collection status store1
```

::: {.screenshot id="fig-32-08"}
**Figure 32.8 —** Prune & GC Jobs panel for datastore store1.
*Capture:* Datastore store1 → Prune & GC Jobs: prune job with keep-daily 7, weekly 4, monthly 6, and the garbage collection schedule.
:::

## 32.9 Verification jobs

A **verification job** reads every chunk referenced by a snapshot and recalculates its checksum. It detects silent corruption on the datastore disks.

On PBS: **Datastore → store1 → Verify Jobs → Add**. Schedule `sun 06:00`; tick **Skip Verified** and set **Re-Verify After** to `30` days, so each run checks new snapshots plus any older than a month. Snapshots that fail verification are marked, and the next backup of that guest uploads the missing or damaged chunks again rather than trusting them.

The datastore's **Options** also include verifying new snapshots immediately after backup. This doubles reads on the datastore but catches problems early; leave it off on slow disks.

## 32.10 Client-side encryption

With encryption enabled on the Proxmox VE storage, data is encrypted on `pve01` with AES-256 in Galois/Counter Mode (GCM) before it leaves; PBS stores only encrypted chunks.

1. On `pve01`, **Datacenter → Storage → pbs01-store1 → Edit → Encryption**.
2. Choose **Auto-generate a client encryption key** and click **OK**.
3. Proxmox VE shows the key and offers to **download** it and to **print** a paper key (a QR code plus text). Do both now.

The key is stored on `pve01` in `/etc/pve/priv/storage/pbs01-store1.enc`. From the command line:

```bash
pvesm set pbs01-store1 --encryption-key autogen
proxmox-backup-client key paperkey /etc/pve/priv/storage/pbs01-store1.enc \
  --output-format text
```

::: warning
**No key, no restore.** If `pve01` is destroyed and you have no other copy of the key, every encrypted backup on `pbs01` and off-site is permanently unreadable. Before relying on encryption: store the key file on an encrypted USB stick kept away from HT Lab, print the paper key and put it somewhere safe, and record its location in the DR plan. Test that you can restore using the saved copy.
:::

Notes:

- Encrypted and unencrypted backups of the same guest do not deduplicate against each other, so the first encrypted backup uploads everything again.
- Verification still works on encrypted snapshots (checksums are over the stored data); PBS never needs the key.
- File-level restore from Proxmox VE still works because `pve01` holds the key.

## 32.11 Off-site copies: remotes and sync jobs

A **sync job** copies backup snapshots from one PBS datastore to another, transferring only missing chunks.

### 32.11.1 Pull from off-site (recommended)

An off-site PBS — call it `pbs-offsite`, at `<OFFSITE-PBS-ADDRESS>`, reachable over the WireGuard VPN of Chapter 23 or a site-to-site tunnel — *pulls* from `pbs01`.

1. On `pbs01`, create a user `sync-reader@pbs` with role **DatastoreReader** on `/datastore/store1`.
2. On `pbs-offsite`, **Configuration → Remotes → Add**: Remote ID `pbs01`, host `192.168.10.12`, user `sync-reader@pbs`, its password or token, and `pbs01`'s fingerprint.
3. On `pbs-offsite`, create a local datastore (for example `offsite1`), then **Datastore → offsite1 → Sync Jobs → Add**: source remote `pbs01`, source datastore `store1`, schedule `05:00`, and leave **Remove vanished** unticked to begin with.

Because the off-site server initiates the connection and holds the credentials, an attacker on `pve01` or `pbs01` has no login to `pbs-offsite`. Give `offsite1` its own prune job with longer retention if you wish.

::: warning
**"Remove vanished" deletes on the target.** With it enabled, snapshots that disappear from `store1` (pruned or deleted) are also removed from the off-site copy. That keeps the two in step, but it also means a mass deletion on `pbs01` propagates. Leave it off and let the off-site prune job manage retention. If you enable it, check the source carefully first; recovery is impossible once both copies are gone.
:::

### 32.11.2 Push sync

Since PBS 3.3, sync jobs can also run in the **push** direction: `pbs01` sends to a remote that cannot reach back into your network. This suits an off-site server behind a firewall or a hosted PBS. PBS 4.2 added the option to encrypt snapshots during a push. The trade-off is that `pbs01` then holds credentials for the off-site server, so give that remote user only the permissions needed to add backups. Check the current "Managing Remotes & Sync" documentation for the required roles.

### 32.11.3 Removable datastores (offline copy)

PBS 3.3 and later can create a **removable datastore** on a USB disk, recognised by its filesystem UUID. Plug it in, mount it from the web interface, run a sync job to it (optionally triggered automatically when the disk is mounted), unmount, and store the disk somewhere else. This is a simple way to get the "offline" copy of 3-2-1-1-0. While the disk is absent, a scheduled sync job to it will fail with a "not mounted" error, so prefer the run-on-mount trigger.

### 32.11.4 Namespaces

A **namespace** is a folder-like level inside a datastore for separating backup groups — for example `pve01`, `pve02` and `hosts`. Namespaces let several clusters share a datastore without ID collisions (two different VMs numbered 100), let you grant permissions per namespace, and let sync jobs copy a subset. Create one in **Datastore → store1 → Content → Add Namespace**, then set **Namespace** on the Proxmox VE storage entry. For HT Lab a single root namespace is enough until `pve02` joins.

## 32.12 Restoring from PBS

### 32.12.1 Whole guests

Restore exactly as in Chapter 31 — select `pbs01-store1 → Backups`, pick a snapshot, click **Restore**, choose a free 9xxx ID, move the network to `vmbr1`. For VMs, PBS offers **live restore**: the VM starts immediately while its disks are fetched in the background. This shortens downtime but the VM runs slowly until the restore completes, and if the restore fails, data written in the meantime is lost. Use it only for urgent recoveries.

### 32.12.2 File-level restore

1. In Proxmox VE, open `pbs01-store1 → Backups`, select a snapshot of `ct-files01` (or a VM) and click **File Restore**.
2. Browse the archive tree, select a file or folder and click **Download**. Folders download as a compressed archive.

For VM backups, Proxmox VE starts a small, temporary helper VM to read the guest filesystems; this takes a few seconds and requires a filesystem the helper understands. In the PBS web interface, container and host archives (`.pxar`) can also be browsed in **Datastore → Content**.

::: {.screenshot id="fig-32-09"}
**Figure 32.9 —** File Restore browsing a snapshot of ct-files01.
*Capture:* pbs01-store1 → Backups → select ct/201 snapshot → File Restore window showing the directory tree with /etc/samba expanded and the Download button.
:::

## 32.13 Protecting the share data in /tank/shared

`ct-files01`'s Samba share is a bind mount of the host directory `/tank/shared` (a ZFS dataset on `pve01`, owned `100000:103001` with mode `2770` — container `root` and group `htstaff`). As Chapter 31 showed, no container backup of 201 contains it. HT Lab protects it in two layers:

1. **ZFS snapshots** of `tank/shared` for fast, short-term rollback of accidental deletions or ransomware damage. These live on the same pool, so they are *not* a backup (Chapter 30).
2. **A file-level backup** of `/tank/shared` from `pve01` to `pbs01` with `proxmox-backup-client`, which gives deduplicated, verified, pruned and off-site-synchronised history like every other backup.

### 32.13.1 ZFS snapshots for short-term rollback

Take a snapshot manually to see how it works:

```bash
zfs snapshot tank/shared@manual-$(date +%Y%m%d-%H%M)
zfs list -t snapshot -o name,used,creation tank/shared
```

Files in a snapshot can be read through the hidden directory `/tank/shared/.zfs/snapshot/<name>/`, so a deleted document can be copied back without restoring anything. Automate snapshots with a small systemd timer or a tool such as `zfs-auto-snapshot` (Debian package of the same name), keeping, for example, hourly snapshots for a day and daily snapshots for a week. Check the package's documentation for how it selects datasets; you want `tank/shared`, not every guest volume.

::: warning
**Rolling back a dataset discards everything newer.** `zfs rollback tank/shared@<snapshot>` returns the whole share to that moment, deleting every change made since — and with `-r`, destroying later snapshots too. Check the snapshot name with `zfs list -t snapshot` and prefer copying individual files out of `.zfs/snapshot/` instead. Recovery from an unwanted rollback is only possible from the PBS backup.
:::

### 32.13.2 File-level backup to pbs01

`proxmox-backup-client` is installed on every Proxmox VE host. It backs up a directory as a `.pxar` archive into a **host** backup group. The repository string has the form `<user>!<token>@<server>:<datastore>`; with the HT Lab token that is `pbs-backup@pbs!pve01@192.168.10.12:store1`. The token's DatastoreBackup role is sufficient to create this backup.

Store the token secret in a root-only file rather than on the command line:

```bash
install -m 600 /dev/null /root/.pbs-shared.pw
nano /root/.pbs-shared.pw          # paste <TOKEN-SECRET>, save
```

Run the first backup by hand on `pve01`:

```bash
export PBS_PASSWORD_FILE=/root/.pbs-shared.pw
export PBS_FINGERPRINT='<PBS-FINGERPRINT>'
proxmox-backup-client backup shared.pxar:/tank/shared \
  --repository 'pbs-backup@pbs!pve01@192.168.10.12:store1' \
  --backup-id pve01-shared \
  --keyfile /etc/pve/priv/storage/pbs01-store1.enc
proxmox-backup-client snapshot list \
  --repository 'pbs-backup@pbs!pve01@192.168.10.12:store1'
```

- `shared.pxar:/tank/shared` names the archive (`shared.pxar`) and the directory to back up.
- `--backup-id pve01-shared` names the backup group `host/pve01-shared`; without it the host name is used.
- `--keyfile` encrypts with the same key as the guest backups (Section 32.10). Omit it if you did not enable encryption.
- By default the client does not cross into other mounted filesystems, so ZFS snapshot directories and other mounts below the path are skipped.

The first run reads and uploads all 1.2 TB (several hours over 1 Gbit/s); later runs still read every file but upload only changed chunks. Ownership (numeric `100000:103001` and the users' mapped UIDs), permissions, ACLs and extended attributes are stored in the archive.

### 32.13.3 Run it nightly with a systemd timer

Create the service unit `/etc/systemd/system/pbs-backup-shared.service`:

```ini
[Unit]
Description=Back up /tank/shared to pbs01 (store1)
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
Environment=PBS_REPOSITORY=pbs-backup@pbs!pve01@192.168.10.12:store1
Environment=PBS_PASSWORD_FILE=/root/.pbs-shared.pw
Environment=PBS_FINGERPRINT=<PBS-FINGERPRINT>
ExecStart=/usr/bin/proxmox-backup-client backup \
  shared.pxar:/tank/shared --backup-id pve01-shared \
  --keyfile /etc/pve/priv/storage/pbs01-store1.enc
```

and the timer `/etc/systemd/system/pbs-backup-shared.timer`:

```ini
[Unit]
Description=Nightly backup of /tank/shared to pbs01

[Timer]
OnCalendar=*-*-* 02:30
Persistent=true

[Install]
WantedBy=timers.target
```

Activate and test it:

```bash
systemctl daemon-reload
systemctl enable --now pbs-backup-shared.timer
systemctl list-timers pbs-backup-shared.timer
systemctl start pbs-backup-shared.service
journalctl -u pbs-backup-shared.service --since today
```

`02:30` starts after the 01:00 guest backups and before the 03:30 prune job. `Persistent=true` runs a missed backup after the host was off. Unlike Proxmox VE backup jobs, this timer does not use the Proxmox notification system, so check `journalctl` after the first nights, and add an `OnFailure=` unit or an Uptime Kuma push monitor (Chapter 37) if you want alerts. The prune, verify and sync jobs on `store1` cover the `host/pve01-shared` group automatically.

### 32.13.4 Restore test for the share

Restore to an empty directory — never directly over `/tank/shared`:

```bash
export PBS_REPOSITORY='pbs-backup@pbs!pve01@192.168.10.12:store1'
export PBS_PASSWORD_FILE=/root/.pbs-shared.pw
export PBS_FINGERPRINT='<PBS-FINGERPRINT>'
proxmox-backup-client snapshot list
mkdir /root/restore-shared
proxmox-backup-client restore host/pve01-shared/<SNAPSHOT-TIME> \
  shared.pxar /root/restore-shared \
  --keyfile /etc/pve/priv/storage/pbs01-store1.enc
stat -c '%u:%g %a' /root/restore-shared /tank/shared
```

Both lines of the `stat` output should read `100000:103001 2770`. Compare a few files with `sha256sum` against the live share, and check an ACL with `getfacl`. For a single file, the interactive `proxmox-backup-client catalog shell` lets you browse a snapshot and extract just what you need, and the PBS web interface can browse `.pxar` archives in **Datastore → store1 → Content**. Delete `/root/restore-shared` when the test is done.

## 32.14 Recovery testing

Extend the monthly restore test from Chapter 31:

1. Restore 201 from `pbs01-store1` as 9201 on `vmbr1`, detaching its `mp0` bind mount before first start.
2. Restore a folder from the `host/pve01-shared` group (Section 32.13.4) and compare its checksums and ownership with the live share.
3. Check the most recent verification job result for `store1`.
4. On `pbs-offsite`, confirm the latest snapshot time of `ct/201` is from last night.
5. Every quarter, restore once using the *paper or USB copy* of the encryption key on a host that does not already have it.

## 32.15 Security and safety considerations

- Keep port 8007 on the management network only; never forward it from the internet. Reach the off-site PBS over VPN.
- Use API tokens per client; revoke a token if a host is compromised.
- Enable two-factor authentication for PBS `root` and administrative users.
- Back up `pbs01`'s own configuration (`/etc/proxmox-backup`) somewhere else; you can rebuild PBS and re-add an intact datastore, but you will want the users, jobs and remotes.
- Keep PBS updated — security advisories are published on the Proxmox forum.

## 32.16 Common mistakes

- Using `root@pam` on `pve01` to connect to PBS.
- Forgetting the token permission (only the user has rights), producing "permission check failed".
- Setting retention on the Proxmox VE storage as well as PBS, causing prune errors because the token is not allowed to prune.
- Expecting free space immediately after pruning, before garbage collection.
- Enabling encryption without saving the key elsewhere.
- Running PBS on the same hardware or disks as the guests.

## 32.17 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Adding storage fails with certificate error | Wrong or missing fingerprint | Copy fingerprint from PBS Dashboard again |
| "permission check failed" during backup | Token lacks DatastoreBackup on `/datastore/store1` | Add API token permission, not only user permission |
| Backup log shows prune error | PVE storage/job retention set; token cannot prune | Set PVE side to keep all; prune on PBS |
| Datastore full though old backups pruned | GC not yet run or safety period not passed | Run GC; wait a day; add disk space |
| Verify job reports failed snapshots | Disk errors or corruption | Check disk health (`smartctl`), next backup re-uploads; restore from off-site if needed |
| Sync job fails "not mounted" | Removable datastore unplugged | Use run-on-mount; ignore scheduled failures |
| File Restore window empty for VM | Unsupported guest filesystem or helper VM failed | Check task log; restore the whole VM to 9xxx instead |

Table 32.1 — PBS troubleshooting

## 32.18 Practical exercise

1. Install PBS on `pbs01` (192.168.10.12) and switch to the no-subscription repository.
2. Create datastore `store1`, user `pbs-backup@pbs`, token `pve01`, and DatastoreBackup permissions for both.
3. Add `pbs01-store1` on `pve01` with the fingerprint and keep-all retention.
4. Create the daily 01:00 job of all guests; run it once.
5. On PBS create the prune job (7/4/6), a GC schedule and a weekly verify job.
6. Enable encryption, download the key and print the paper key. Store both away from HT Lab.
7. Snapshot `tank/shared`, then back it up with `proxmox-backup-client` and enable the nightly `pbs-backup-shared.timer` (use a small test directory if your share is not yet migrated).
8. Restore one file through File Restore and compare checksums.
9. Update your DR plan with the fingerprint, token name (not the secret), key location and job schedules.

## 32.19 Verification checklist

- [ ] `https://192.168.10.12:8007` is reachable only from the management network.
- [ ] `store1` exists and has prune, GC and verify schedules.
- [ ] `pve01` connects with `pbs-backup@pbs!pve01`, which has only DatastoreBackup.
- [ ] The daily 01:00 job completed for every guest.
- [ ] The encryption key exists in at least two places outside `pve01`.
- [ ] `tank/shared` has ZFS snapshots and a nightly `host/pve01-shared` backup on `store1`, and a restore of it has been tested.
- [ ] A file restore and a whole-guest restore to 9201 both succeeded.
- [ ] An off-site or removable copy is planned or configured.

## 32.20 Chapter summary

Proxmox Backup Server stores backups as checksummed, deduplicated chunks in a datastore, so every snapshot is a full restore point while each run transfers only changes. Running it on separate hardware gives a separate failure domain, and a backup-only API token means `pve01` cannot delete its own history. PBS, not Proxmox VE, enforces HT Lab's 7/4/6 retention with prune jobs; garbage collection reclaims space a day later; verification jobs catch silent corruption. Client-side encryption protects data on `pbs01` and off-site, provided the key is kept safe. Sync jobs — pull from an off-site PBS, push since PBS 3.3, or to removable datastores — provide the third and offline copies. File Restore and `proxmox-backup-client` make single-file and host-directory recovery practical. With Chapters 30–32 complete, HT Lab meets its 3-2-1 design.

## 32.21 Review questions

1. What is a chunk, and how does PBS know that two chunks are identical?
2. Why is a PBS VM on `pve01` with its datastore on `tank` a poor design?
3. Why does HT Lab give the `pve01` token the DatastoreBackup role rather than DatastorePowerUser?
4. What does garbage collection do, and why does space not return immediately after pruning?
5. Where is the fingerprint used, and how do you find it?
6. What happens to encrypted backups if the key is lost, and what two copies of the key does this chapter recommend?
7. Compare pull and push sync jobs in terms of where credentials live.
8. What does the "Remove vanished" option do, and why is it risky?
9. Describe the two layers HT Lab uses to protect `/tank/shared`, and why both are needed.
10. Give two uses of namespaces.
