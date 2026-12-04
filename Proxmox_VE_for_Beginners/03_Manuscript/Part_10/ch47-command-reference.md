# Chapter 47 — Proxmox Command Reference {#ch47}

The Proxmox VE web interface can do almost everything a beginner needs, but sooner or later you will open a shell. Perhaps the web interface is unreachable, perhaps you want to script a repetitive task, or perhaps a forum answer gives you a command to run. This chapter is a working reference for the twenty-six commands you are most likely to use on an HT Lab host. Each entry gives the command's purpose, its syntax, practical examples using HT Lab's IDs and names, the result you should expect, the privileges required, and the safety points you must know before pressing Enter.

The reference is not a replacement for the manual pages. Every Proxmox VE tool has a complete manual page (`man qm`, `man pct` and so on), and the same text is published online in the Proxmox VE documentation. When a command here does not behave as described, the manual page installed on *your* host is the authority, because options do change between releases.

## 47.1 How to use this reference

### 47.1.1 Learning objectives

After working with this chapter you will be able to:

- find the right tool for a task and read its syntax line correctly
- run everyday management commands against HT Lab guests and storage
- recognise destructive subcommands and apply the check-first habit before using them
- use the quick-reference table (Section 47.28) as a desk aid

### 47.1.2 Reading the syntax lines

- `<vmid>`: a required value you supply (for example `100`).
- `[OPTIONS]`: optional `--name value` pairs. Proxmox VE tools also accept a single dash (`-name value`), but this book uses the double-dash form.
- `a | b`: choose one of the alternatives.
- Boolean options take `0` or `1` (for example `--full 1`). Many tools also accept `--full` on its own to mean `1`.
- Most Proxmox VE tools print their own help: `qm help`, `qm help clone`, `pct help migrate`.

### 47.1.3 Privileges

All the Proxmox VE command-line tools in this chapter (`qm`, `pct`, `pvesm`, `pvecm`, `vzdump`, `qmrestore`, `pvesh`, `pveum`, `pveam`, `ha-manager`) are designed to run as **`root` on a Proxmox VE node**. When you run them locally they act with full `root@pam` authority and bypass the permission system. Everything you can do with them, a delegated user such as `htadmin@pve` can do only through the web interface or the API, and only within the privileges granted on the relevant path (for example `VM.PowerMgmt` on `/vms/100`). Each entry names the matching API privileges so that you know what to grant when you delegate the task (Chapter 38).

Standard Linux tools (`lsblk`, `df`, `ip`, `ss`) work partly as an ordinary user, but on a Proxmox VE host you will normally run them as root too.

### 47.1.4 Safety conventions

Commands marked **Destructive** in an entry's safety notes delete data, interrupt service or change the cluster. Before running one:

1. **Identify** the exact target (`qm config <vmid>`, `pct config <vmid>`, `lsblk`, `zpool status`).
2. **Check** that a current, restorable backup exists (`pvesm list <storage> --vmid <vmid>`).
3. **Prefer** a reversible alternative where one exists (shutdown instead of stop, snapshot before change, `--dry-run` before `rsync --delete`).

::: note
No output in this chapter was captured from a live system. Results are *described* rather than reproduced, and any sample lines are illustrative.
:::

## 47.2 `qm` — QEMU/KVM virtual machine manager

**Purpose.** `qm` creates, configures, starts, stops, snapshots, clones, migrates and destroys virtual machines (VMs) that run on QEMU with Kernel-based Virtual Machine (KVM) acceleration. It is the CLI counterpart of almost everything under a VM in the web interface.

**Syntax.**

```text
qm <command> <vmid> [OPTIONS]
qm list | create | set | config | pending | status
qm start | shutdown | stop | reboot | reset | suspend | resume
qm snapshot | listsnapshot | rollback | delsnapshot
qm clone | template | migrate | destroy | unlock
qm disk import | disk resize | disk move | disk rescan | disk unlink
qm guest cmd | guest exec | terminal | showcmd
```

::: warning
**Destructive examples below.** `qm destroy`, `qm rollback`, `qm stop` and `qm disk move --delete 1` delete data or cut power to a guest. **Check first:** `qm config <vmid>` to confirm the name, and `pvesm list <storage> --vmid <vmid>` for a current backup. **Recovery:** restore with `qmrestore` (Section 47.8).
:::

**Practical examples.**

```bash
qm list                                   # all VMs on this node
qm config 100                             # current config of vm-debian01
qm pending 100                            # changes waiting for a restart
qm start 100
qm shutdown 100 --timeout 120             # ACPI shutdown, wait up to 120 s
qm stop 100                               # hard power-off (last resort)
qm set 110 --memory 6144 --cores 4        # change resources
qm set 100 --onboot 1 --startup order=2   # autostart, second in order
qm snapshot 100 pre-upgrade --description "Before apt full-upgrade"
qm listsnapshot 100
qm rollback 100 pre-upgrade
qm delsnapshot 100 pre-upgrade
qm clone 9000 110 --name vm-docker01 --full 1 --storage local-lvm
qm template 9000
qm disk resize 110 scsi0 +16G             # grow a disk by 16 GiB
qm disk move 100 scsi0 tank-zfs --delete 1
qm disk import 100 /root/disk.qcow2 local-lvm
qm migrate 100 pve02 --online --with-local-disks \
  --targetstorage local-lvm
qm guest cmd 100 network-get-interfaces   # needs qemu-guest-agent
qm terminal 110                           # serial console (Ctrl+O exits)
qm unlock 100                             # clear a stale lock
qm destroy 190 --purge 1
```

**Expected result.** Query commands (`list`, `config`, `listsnapshot`) print tables or `key: value` lines. Action commands start a task. When the task finishes successfully the command returns to the prompt, usually without output, and the task appears in the node's task history in the web interface. `qm list` shows the VMID, name, status, memory, boot disk size and PID columns.

**Required privileges.** Root on the node. API equivalents: `VM.Audit` (view), `VM.PowerMgmt` (start/stop), `VM.Config.*` (set), `VM.Snapshot`, `VM.Clone`, `VM.Migrate`, `VM.Allocate` (create/destroy), and `Datastore.AllocateSpace` on the target storage.

**Safety considerations.**

- **Destructive:** `qm destroy` deletes the VM and all of its disks. `--purge 1` also removes it from backup jobs, replication and HA. Check `qm config <vmid>` first.
- **Destructive:** `qm rollback` discards every change made since the snapshot, including data written by users.
- **Disruptive:** `qm stop` and `qm reset` are the equivalent of pulling the power cable. Prefer `qm shutdown`.
- `qm disk move --delete 1` removes the source disk after copying. Leave it out until you have verified the copy.
- `qm unlock` only clears the lock flag. Use it only when you are sure that no backup, migration or snapshot task is still running (check the task list).
- `qm disk resize` can only grow a disk. Shrinking requires a different, riskier procedure.

## 47.3 `pct` — Proxmox container toolkit

**Purpose.** `pct` manages LXC containers: creation from templates, configuration, lifecycle, snapshots, mount points, backup restore and migration. It also gives you a shell inside a container without SSH.

**Syntax.**

```text
pct <command> <vmid> [OPTIONS]
pct list | create | set | config | pending | status
pct start | shutdown | stop | reboot | enter | exec | console
pct snapshot | listsnapshot | rollback | delsnapshot
pct clone | template | migrate | restore | destroy | unlock
pct resize | move-volume | mount | unmount | push | pull | df | fsck
```

::: warning
**Destructive examples below.** `pct rollback`, `pct move-volume --delete 1` and `pct destroy` discard or delete container data. **Check first:** `pct config <vmid>` and a current backup. **Recovery:** `pct restore` from that backup.
:::

**Practical examples.**

```bash
pct list
pct config 201
pct create 200 local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
  --hostname ct-debian01 --unprivileged 1 --rootfs local-lvm:8 \
  --net0 name=eth0,bridge=vmbr0,ip=192.168.10.200/24,gw=192.168.10.1
pct start 202
pct enter 202                              # root shell inside ct-db01
pct exec 202 -- systemctl status postgresql
pct shutdown 203 --timeout 60
pct set 201 --mp0 /tank/shared,mp=/srv/samba/shared
pct set 201 --delete mp0                   # remove a mount point entry
pct resize 202 rootfs +8G
pct move-volume 202 rootfs tank-zfs --delete 1
pct snapshot 202 pre-pg-upgrade
pct rollback 202 pre-pg-upgrade
pct push 203 ./wg0.conf /etc/wireguard/wg0.conf --perms 600
pct pull 202 /var/backups/postgresql/htapp.dump ./htapp.dump
pct df 201                                 # space used per volume
pct restore 9201 nas-nfs:backup/vzdump-lxc-201-<TIMESTAMP>.tar.zst \
  --storage local-lvm
pct migrate 200 pve02 --restart --target-storage local-lvm
pct destroy 9201 --purge 1
```

**Expected result.** `pct list` shows VMID, status, lock and name. `pct enter` changes your prompt to the container's root prompt (type `exit` to leave). `pct exec` prints the command's own output. Restore, clone and migrate commands log progress and return when the task completes.

**Required privileges.** Root on the node. API equivalents mirror those of `qm`: `VM.Audit`, `VM.PowerMgmt`, `VM.Config.*`, `VM.Allocate`, `VM.Snapshot`, `VM.Migrate`, plus `Datastore.AllocateSpace`. Note that `pct enter` and `pct exec` give full root access *inside* the container.

**Safety considerations.**

- **Destructive:** `pct destroy` deletes the container and its volumes. Bind-mounted host directories (such as `/tank/shared`) are *not* deleted, but anything on storage-backed mount points is. `--force 1` destroys even a running container. Avoid it.
- **Destructive:** `pct rollback` discards changes since the snapshot.
- **Destructive:** `pct restore --force 1` overwrites an existing container with the same ID.
- `pct move-volume --delete 1` removes the source volume. Verify the copy first.
- `pct resize` grows a volume only.
- Bind mounts are excluded from backups and prevent migration. Plan for them separately.

## 47.4 `pvesm` — Proxmox VE storage manager

**Purpose.** `pvesm` defines storages (the entries in `/etc/pve/storage.cfg`), shows their status and contents, scans servers for exports, and allocates, frees or prunes volumes.

**Syntax.**

```text
pvesm status [--storage <id>] [--content <type>]
pvesm list <storage> [--content <type>] [--vmid <vmid>]
pvesm add <type> <storage> [OPTIONS]
pvesm set <storage> [OPTIONS]
pvesm remove <storage>
pvesm scan nfs | cifs | pbs | zfs | lvm | lvmthin | iscsi [ARGS]
pvesm alloc <storage> <vmid> <filename> <size>
pvesm free <volume>
pvesm path <volume>
pvesm prune-backups <storage> [--vmid <vmid>] [--dry-run 1] [--keep-*]
```

::: warning
**Destructive examples below.** `pvesm free` deletes a volume or backup archive immediately, and `pvesm remove` detaches a storage that guests may depend on. **Check first:** `pvesm list <storage>` and `grep -r <storage> /etc/pve/qemu-server /etc/pve/lxc`. **Recovery:** a freed volume can only come back from another backup copy, and a removed definition can be re-added with `pvesm add`.
:::

**Practical examples.**

```bash
pvesm status                               # every storage, usage, active?
pvesm list nas-nfs --content backup
pvesm list pbs01-store1 --vmid 202
pvesm scan nfs 192.168.10.20
pvesm add dir data-hdd --path /mnt/data-hdd --content backup,iso \
  --is_mountpoint yes
pvesm add nfs nas-nfs --server 192.168.10.20 \
  --export /srv/nfs/proxmox --content backup,iso
pvesm add zfspool tank-zfs --pool tank --content images,rootdir
pvesm set nas-nfs --disable 1              # temporarily disable
pvesm path local-lvm:vm-100-disk-0         # map volume ID to device path
pvesm prune-backups nas-nfs --vmid 201 --keep-last 4 --dry-run 1
pvesm free nas-nfs:backup/vzdump-lxc-200-<TIMESTAMP>.tar.zst
pvesm remove nas-smb
```

**Expected result.** `pvesm status` prints one line per storage with name, type, status (`active`/`inactive`/`disabled`), total, used, available and percentage. `pvesm list` prints volume IDs with format, type, size and owning VMID. `add`, `set` and `remove` return silently on success and change `/etc/pve/storage.cfg`.

**Required privileges.** Root. API equivalents: `Datastore.Audit` (status, list), `Datastore.Allocate` (add, set, remove), `Datastore.AllocateSpace` and `Datastore.AllocateTemplate` (allocate volumes, upload templates).

**Safety considerations.**

- **Destructive:** `pvesm free` deletes the volume immediately, whether it is a VM disk or a backup archive. Check the volume ID twice.
- **Destructive:** `pvesm prune-backups` without `--dry-run 1` deletes the archives that fall outside the retention rules. Always run the dry run first.
- `pvesm remove` deletes only the storage *definition*, not the data. Guests whose disks live on that storage will fail to start.
- Passwords for CIFS and PBS storages end up in shell history if typed on the command line. Use a leading space (with `HISTCONTROL=ignorespace`) or the web interface.

## 47.5 `pvecm` — Proxmox VE cluster manager

**Purpose.** `pvecm` creates a cluster, joins nodes to it, reports quorum and membership, and handles recovery tasks such as changing expected votes or removing a dead node.

**Syntax.**

```text
pvecm create <clustername> [--link0 <address>]
pvecm add <existing-node-address> [--link0 <address>] [--use_ssh]
pvecm status
pvecm nodes
pvecm expected <votes>
pvecm delnode <node>
pvecm qdevice setup <address>
pvecm updatecerts
```

::: warning
**Cluster changes below.** `pvecm add`, `pvecm expected` and `pvecm delnode` change cluster membership and quorum. **Check first:** `pvecm status` shows `Quorate: Yes` (or, for `expected`, that the other nodes are definitely off), and you have backups of `/etc/pve` and all guests. **Recovery:** see Chapter 41. A node removed with `delnode` must be reinstalled before it rejoins.
:::

**Practical examples.**

```bash
# On pve01: create the cluster using the corosync network on eno2
pvecm create htlab --link0 10.0.0.10
# On pve02: join through pve01, using pve02's own corosync address
pvecm add 192.168.10.10 --link0 10.0.0.11
pvecm status                    # quorum information and member list
pvecm nodes                     # node IDs, votes and names
pvecm qdevice setup 192.168.10.13   # external vote for a 2-node cluster
pvecm expected 1                # emergency only (see warnings)
pvecm delnode pve03             # remove a permanently retired node
```

**Expected result.** `pvecm status` shows the cluster name, the number of nodes, *Expected votes*, *Total votes*, *Quorum* and a *Quorate* flag (`Yes` is what you want), followed by the membership list with each node's address. `pvecm add` prompts for the existing node's root password and fingerprint, then reports progress while it copies the cluster configuration.

**Required privileges.** Root on the nodes involved. Cluster creation and joining cannot be delegated through the normal permission system to an ordinary user.

**Safety considerations.**

- **Cluster change:** `pvecm add` requires the joining node to have **no guests** (its guest configurations would conflict) and replaces its `/etc/pve` with the cluster's copy. Back up any configuration on the joining node first.
- **Cluster change:** `pvecm expected 1` overrides quorum protection. Use it only when you are certain the other nodes are powered off and will stay off. Otherwise you risk a "split brain" in which two halves of the cluster make conflicting changes.
- **Destructive:** `pvecm delnode` permanently removes a node. The removed node must be powered off and must **never** rejoin with the same configuration. Reinstall it first.
- Changing cluster network addresses means editing `corosync.conf` carefully (Chapter 41). Do not improvise.

## 47.6 `pveversion` — show installed versions

**Purpose.** `pveversion` prints the Proxmox VE manager version and running kernel, or the version of every Proxmox VE-related package. It is the first thing to include in a forum post or support request.

**Syntax.**

```text
pveversion [--verbose]
```

**Practical examples.**

```bash
pveversion                      # one line: pve-manager/9.x.y/... (kernel)
pveversion -v                   # every relevant package and version
pveversion -v | grep -E 'kernel|qemu|zfs|lxc'
```

**Expected result.** Without options, a single line naming the `pve-manager` version and the running kernel. With `--verbose` (`-v`), a list of package names and versions, including kernel, QEMU, LXC, ZFS and storage tools.

**Required privileges.** Any local user can run it. In the web interface the same information appears under **Node → Summary → Package versions**, which needs `Sys.Audit`.

**Safety considerations.** Read-only and safe. Compare the output on every node of a cluster: mismatched versions are a common cause of migration problems.

## 47.7 `vzdump` — backup utility for VMs and containers

**Purpose.** `vzdump` creates backups of VMs and containers to any storage with the *backup* content type, including Proxmox Backup Server. Scheduled backup jobs run it in the background, and you can also run it by hand for a one-off backup.

**Syntax.**

```text
vzdump <vmid> [<vmid>...] [OPTIONS]
vzdump --all 1 [--exclude <vmid,...>] [OPTIONS]

Key options:
  --storage <id>            target storage
  --mode snapshot|suspend|stop
  --compress 0|1|gzip|lzo|zstd     (not used for PBS targets)
  --prune-backups keep-last=N,keep-daily=N,keep-weekly=N,...
  --remove 0|1              prune according to retention after backup
  --notes-template <text>   e.g. "{{guestname}} on {{node}}"
  --protected 1             mark the backup as protected from pruning
  --bwlimit <KiB/s>         limit I/O bandwidth
  --fleecing <options>      e.g. enabled=1,storage=local-lvm (VMs)
```

**Practical examples.**

```bash
vzdump 100 --storage nas-nfs --mode snapshot --compress zstd
vzdump 201 202 --storage pbs01-store1 --mode snapshot \
  --notes-template '{{guestname}} manual backup'
vzdump --all 1 --exclude 101 --storage data-hdd --mode snapshot \
  --compress zstd
vzdump 202 --storage nas-nfs --mode stop --protected 1  # before upgrade
vzdump 110 --storage pbs01-store1 --fleecing enabled=1,storage=local-lvm
```

**Expected result.** A task log is printed to the terminal. It names the guest, the mode, any temporary snapshot or freeze/thaw of the guest file systems (with the guest agent), progress percentages and finally the archive name, size and duration. A run that ends with `INFO: Finished Backup of VM <vmid>` and no `ERROR` lines succeeded. File archives are named like `vzdump-qemu-100-<YYYY_MM_DD-hh_mm_ss>.vma.zst` or `vzdump-lxc-201-<...>.tar.zst`.

**Required privileges.** Root. API equivalents: `VM.Backup` on the guest and `Datastore.AllocateSpace` on the target storage.

**Safety considerations.**

- `--mode stop` shuts the guest down for the duration of the backup. Schedule it accordingly.
- `--remove 1` (or a job's retention settings) deletes old backups that fall outside the policy. Make sure the policy is what you intend before the first run.
- Snapshot-mode backups of databases are crash-consistent unless the guest agent freezes the file system. Keep the application-level dumps (Project 16 in Chapter 46).
- Bind mounts and mount points with `backup=0` are not included. Check the log for "excluding" messages.

## 47.8 `qmrestore` — restore a VM backup

**Purpose.** `qmrestore` restores a VM from a `vzdump` archive or PBS snapshot to a given VM ID. (Containers are restored with `pct restore`.)

**Syntax.**

```text
qmrestore <archive> <vmid> [OPTIONS]
  --storage <id>      target storage for the disks
  --unique 1          generate new MAC addresses (and other unique IDs)
  --force 1           overwrite an existing VM with this ID
  --live-restore 1    start the VM while restoring (PBS archives only)
  --bwlimit <KiB/s>
```

**Practical examples.**

```bash
pvesm list pbs01-store1 --vmid 110               # find the snapshot
qmrestore pbs01-store1:backup/vm/110/<TIMESTAMP> 9110 \
  --storage local-lvm --unique 1                 # side-by-side test copy
qmrestore nas-nfs:backup/vzdump-qemu-100-<TIMESTAMP>.vma.zst 100 \
  --storage local-lvm                            # original ID (VM deleted)
qmrestore pbs01-store1:backup/vm/110/<TIMESTAMP> 110 \
  --storage local-lvm --live-restore 1
```

**Expected result.** Progress lines for each disk being written, followed by the restored configuration. The new VM appears in the tree, stopped (unless live-restore was used). A test copy under a 91xx ID should be connected to `vmbr1` before you start it.

**Required privileges.** Root. API equivalents: `VM.Allocate` (new VM) or `VM.Backup` plus `VM.Config.*` (overwrite), `Datastore.Audit` on the source and `Datastore.AllocateSpace` on the target.

**Safety considerations.**

- **Destructive:** `--force 1` replaces an existing VM, including all its disks, with the backup contents. Everything written since the backup is lost.
- Without `--unique 1` the restored VM keeps the original MAC address. Never run it on the same network as the original.
- With `--live-restore 1` the VM runs while data is still being fetched. If PBS becomes unreachable mid-restore, the VM fails. Use it for speed, not for your only copy.

## 47.9 `pvesh` — shell interface to the Proxmox VE API

**Purpose.** `pvesh` calls the Proxmox VE REST API (Representational State Transfer Application Programming Interface) directly from the shell. Anything the web interface does goes through this API, so `pvesh` can reach features that have no dedicated command, such as cluster-wide backup jobs or cluster resources.

**Syntax.**

```text
pvesh get | create | set | delete <api-path> [OPTIONS] \
  [--output-format text|json|json-pretty|yaml]
pvesh ls <api-path>
pvesh usage <api-path> [--verbose]
```

**Practical examples.**

```bash
pvesh ls /nodes/pve01
pvesh get /version
pvesh get /cluster/resources --type vm --output-format json-pretty
pvesh get /nodes/pve01/qemu/100/status/current
pvesh create /nodes/pve01/qemu/100/status/shutdown
pvesh get /cluster/backup                      # list backup jobs
pvesh create /cluster/backup --schedule 'sun 03:00' --storage nas-nfs \
  --vmid 201,202 --mode snapshot --compress zstd
pvesh usage /nodes/{node}/qemu --verbose       # parameters for a path
pvesh get /nodes/pve01/tasks --limit 10        # recent tasks
```

**Expected result.** `get` prints the requested data, formatted as a table in text mode or as JSON (JavaScript Object Notation) when requested. `create`, `set` and `delete` return nothing, or a task ID (UPID) for long-running operations. `usage --verbose` documents each parameter, which is a quick way to discover option names.

**Required privileges.** Run locally as root, `pvesh` acts as `root@pam` with full rights. Over HTTPS, the same API paths are subject to the calling user's or token's ACL (access control list) privileges.

**Safety considerations.** `pvesh` has no "are you sure?" prompts. `delete` and `create` calls on paths such as `/nodes/<node>/qemu/<vmid>` or `/cluster/backup/<id>` take effect immediately. Test complex calls with `get` first, and keep `json-pretty` output for scripts you can review.

## 47.10 `pveum` — Proxmox VE user manager

**Purpose.** `pveum` manages users, groups, roles, access control lists (ACLs), API tokens, authentication realms and two-factor authentication. It is how you put the principle of least privilege into practice from the shell.

**Syntax.**

```text
pveum user add | modify | delete | list | permissions <userid> [OPTIONS]
pveum user token add | list | remove <userid> <tokenid> [OPTIONS]
pveum group add | modify | delete | list <groupid>
pveum role add | modify | delete | list <roleid> [--privs <list>]
pveum acl modify | delete <path> --roles <role> \
  [--users <u>] [--groups <g>] [--tokens <t>] [--propagate 0|1]
pveum acl list
pveum passwd <userid>
```

**Practical examples.**

```bash
pveum user add htadmin@pve --comment "HT Lab administrator" \
  --email alerts@example.com
pveum passwd htadmin@pve                       # prompts for password
pveum group add admins --comment "HT Lab admins"
pveum user modify htadmin@pve --groups admins
pveum acl modify / --groups admins --roles Administrator
pveum user permissions htadmin@pve --path /vms/100
# Read-only API token for monitoring, with privilege separation
pveum user token add htadmin@pve monitor --privsep 1
pveum acl modify / --tokens 'htadmin@pve!monitor' --roles PVEAuditor
pveum role list
pveum acl list
```

**Expected result.** `add`, `modify` and `acl modify` return silently on success. `user token add` prints the full token ID and the **secret value once only**: copy it immediately into a password manager. `user permissions` prints the effective privileges per path, which is the best way to answer "why can't this user do X?".

**Required privileges.** Root. API equivalents: `User.Modify` (users, groups, tokens), `Permissions.Modify` (ACLs), `Sys.Audit` (listing). A user can only grant privileges that they hold.

**Safety considerations.**

- Granting `Administrator` on `/` gives full control of the whole datacenter. Grant narrower roles on narrower paths (`/vms/110`, `/storage/nas-nfs`) where possible.
- **Destructive:** `pveum user delete` and `pveum acl delete` take effect immediately. Do not delete or lock out `root@pam`, which is your emergency account.
- The token secret cannot be shown again. If lost, remove the token and create a new one.

## 47.11 `pveam` — Proxmox VE appliance (template) manager

**Purpose.** `pveam` downloads and lists LXC container templates from the Proxmox template repository (and the TurnKey Linux catalogue), and stores them on a storage with the *vztmpl* content type.

**Syntax.**

```text
pveam update
pveam available [--section system|turnkeylinux|mail]
pveam download <storage> <template>
pveam list <storage>
pveam remove <template-volume-id>
```

**Practical examples.**

```bash
pveam update                                   # refresh the catalogue
pveam available --section system | grep -E 'debian-13|ubuntu-24'
pveam download local debian-13-standard_<VERSION>_amd64.tar.zst
pveam list local
pveam remove local:vztmpl/debian-12-standard_<OLD-VERSION>_amd64.tar.zst
```

**Expected result.** `update` reports that the index was updated. `available` lists section and template names. `download` shows progress and verifies the file's checksum. `list` shows volume IDs and sizes.

**Required privileges.** Root. API equivalent: `Datastore.AllocateTemplate` on the target storage.

**Safety considerations.** `pveam remove` deletes the template file. Existing containers are unaffected, but you cannot create new containers from it until you download it again. Only use templates from sources you trust. A container template is a complete operating system that you will run on your host.

## 47.12 `ha-manager` — High Availability manager

**Purpose.** `ha-manager` configures and monitors High Availability (HA) resources in a cluster. These are guests that the cluster restarts on another node if their node fails. In Proxmox VE 9, placement preferences are expressed as **HA rules** (node-affinity and resource-affinity). These replace the HA groups used in Proxmox VE 8.

**Syntax.**

```text
ha-manager status [--verbose]
ha-manager config
ha-manager add <sid> [--state started|stopped|disabled|ignored] \
  [--max_restart N] [--max_relocate N] [--comment <text>]
ha-manager set <sid> [OPTIONS]
ha-manager remove <sid>
ha-manager migrate | relocate <sid> <node>
ha-manager rules add | set | remove | list | config ...
ha-manager crm-command node-maintenance enable | disable <node>
ha-manager crm-command disarm-ha freeze|ignore  /  arm-ha
```

A service ID (`sid`) is the guest type and ID, for example `vm:110` or `ct:202`.

**Practical examples.**

```bash
ha-manager add vm:110 --state started --max_restart 1 --max_relocate 1
ha-manager add ct:202 --state started
ha-manager status
ha-manager rules add node-affinity prefer-pve01-docker \
  --resources vm:110 --nodes pve01:2,pve02:1
ha-manager rules config
ha-manager migrate vm:110 pve02               # live move via HA stack
ha-manager crm-command node-maintenance enable pve01
ha-manager crm-command node-maintenance disable pve01
ha-manager set vm:110 --state disabled
ha-manager remove vm:110
```

**Expected result.** `status` lists the quorum state, the current cluster resource manager (CRM) master, each node's local resource manager (LRM) state, and each service with its node and state (`started`, `stopped`, `fence`, `recovery` and so on). Configuration commands return silently, and changes appear in `status` within a few seconds.

**Required privileges.** Root. API equivalents: `Sys.Console` on `/` for HA configuration and commands, `Sys.Audit` to view status and configuration.

**Safety considerations.**

- HA needs at least three votes (three nodes, or two nodes plus a QDevice) and shared or replicated storage. On a two-node cluster without a QDevice, a node failure leaves no quorum and HA cannot act (Chapter 42).
- With HA enabled, a node that loses quorum **fences itself** by rebooting through the watchdog. Do not experiment with cluster networking on HA nodes without a maintenance window.
- To stop an HA-managed guest permanently, set its state to `stopped` or `disabled` through `ha-manager` (or the web interface). If you shut it down from inside the guest, HA starts it again.
- HA groups are deprecated in Proxmox VE 9 and migrated to node-affinity rules. Check `man ha-manager` on your version for the exact rule options.

## 47.13 `systemctl` — control systemd services

**Purpose.** `systemctl` starts, stops, restarts, enables and inspects systemd units. Proxmox VE runs as a set of services, and knowing their names turns "the web interface is broken" into a diagnosable problem.

**Syntax.**

```text
systemctl status | start | stop | restart | reload <unit>
systemctl enable | disable [--now] <unit>
systemctl is-active | is-enabled <unit>
systemctl list-units [--failed] [--type=service]
```

Key Proxmox VE units: `pveproxy` (web interface/API on port 8006), `pvedaemon` (privileged API worker), `pvestatd` (status collection), `pve-cluster` (the `/etc/pve` cluster file system), `corosync` (cluster communication), `pve-firewall`, `pve-ha-lrm` and `pve-ha-crm` (HA), and `pvescheduler` (backup jobs and replication).

**Practical examples.**

```bash
systemctl status pveproxy pvedaemon pvestatd
systemctl restart pveproxy                 # web UI not responding
systemctl list-units --failed
systemctl is-enabled pvescheduler
pct exec 203 -- systemctl enable --now wg-quick@wg0
pct exec 201 -- systemctl restart smbd
```

**Expected result.** `status` shows *Loaded* and *Active* lines (look for `active (running)`) and the last few log lines. `restart` returns silently. `list-units --failed` shows `0 loaded units listed` on a healthy host.

**Required privileges.** `status` and `list-units` work as any user. Starting, stopping and enabling require root.

**Safety considerations.**

- Restarting `pveproxy` briefly disconnects web sessions but does not affect guests.
- **Disruptive:** stopping or restarting `pve-cluster` or `corosync` on a cluster node affects quorum and, with HA, can trigger fencing. Follow Chapter 41's procedures instead of restarting them on a whim.
- Do not disable `pvescheduler`, or your backup jobs will silently stop running.

## 47.14 `journalctl` — query the systemd journal

**Purpose.** `journalctl` reads the system log collected by systemd-journald. It is the primary tool for finding out *why* a service failed, a guest did not start or a backup aborted.

**Syntax.**

```text
journalctl [-u <unit>] [-b [<offset>]] [-p <priority>] \
  [--since <time>] [--until <time>] [-f] [-n <lines>] [-r]
journalctl --disk-usage
journalctl --vacuum-time=<age> | --vacuum-size=<size>
```

**Practical examples.**

```bash
journalctl -u pveproxy --since "1 hour ago"
journalctl -b -p err                       # errors since this boot
journalctl -b -1 -n 100                    # last 100 lines of previous boot
journalctl -f                              # follow live (Ctrl+C to stop)
journalctl -u corosync -u pve-cluster --since today
journalctl --since "2026-12-01 00:55" --until "2026-12-01 01:30"
journalctl --disk-usage
```

**Expected result.** Log lines with timestamp, host name, process and message, oldest first (newest first with `-r`). With `-p err` you see only error-level and more severe messages. An empty result means nothing matched your filters, not that the command failed.

**Required privileges.** Root, or membership of the `adm` or `systemd-journal` group, to read the full system journal.

**Safety considerations.** Reading is safe. **Destructive:** `--vacuum-time` and `--vacuum-size` permanently delete older journal files. Copy anything you need for an investigation first. Logs from previous boots (`-b -1`) are only available if the journal is persistent, which it is by default on Proxmox VE.

## 47.15 `lsblk` — list block devices

**Purpose.** `lsblk` shows disks, partitions, LVM volumes and ZFS volumes (zvols) as a tree, with sizes, types and mount points. Use it every time before you partition, format or add a disk.

**Syntax.**

```text
lsblk [-f] [-d] [-o <columns>] [<device>]
```

**Practical examples.**

```bash
lsblk
lsblk -o NAME,SIZE,TYPE,FSTYPE,MODEL,SERIAL,MOUNTPOINTS
lsblk -d -o NAME,SIZE,ROTA,TRAN,MODEL      # disks only; ROTA=1 means HDD
lsblk -f /dev/sdc                          # filesystems and UUIDs
ls -l /dev/disk/by-id/ | grep -v part      # stable names for ZFS
```

**Expected result.** A tree in which the NVMe system disk shows partitions and `pve-root`, `pve-swap` and the `pve-data` thin pool beneath it, while the HDDs in `tank` show `zfs_member` partitions. A blank disk has no children and no FSTYPE.

**Required privileges.** Any user can run it. Some columns (such as SERIAL) may need root.

**Safety considerations.** Read-only. Device names like `/dev/sdb` can change between boots. Confirm a disk by model and serial number, and use `/dev/disk/by-id/...` paths in ZFS commands and `UUID=` entries in `/etc/fstab`.

## 47.16 `df` — report file system space

**Purpose.** `df` shows the size, used space and free space of mounted file systems. Use it to spot a full root file system or a full backup target.

**Syntax.**

```text
df [-h] [-T] [-i] [<path>...]
```

**Practical examples.**

```bash
df -h                                     # human-readable sizes
df -hT /                                  # include filesystem type
df -h /var/lib/vz /mnt/data-hdd /mnt/pve/nas-nfs
df -i /                                   # inode usage
```

**Expected result.** One line per file system with size, used, available, use percentage and mount point. Watch the root file system (`/dev/mapper/pve-root`) in particular: if it fills, services fail in strange ways.

**Required privileges.** Any user.

**Safety considerations.** Read-only. `df` does **not** show usage inside the LVM-thin pool `local-lvm`. Use `lvs` (Section 47.24) for that. For ZFS, `zfs list` is more accurate than `df`, because all datasets in a pool share its free space.

## 47.17 `du` — estimate disk usage of files and directories

**Purpose.** `du` adds up the space used by directories, which helps you find out *what* is filling a file system that `df` reports as full.

**Syntax.**

```text
du [-s] [-h] [-x] [--max-depth=N] [<path>...]
```

**Practical examples.**

```bash
du -sh /var/lib/vz/dump                   # total size of local backups
du -h -x --max-depth=1 / | sort -h        # biggest top-level dirs on root
du -sh /var/lib/vz/template/iso/*
du -sh /tank/shared
```

**Expected result.** A size and a path on each line. With `sort -h`, the largest entries come last.

**Required privileges.** Any user for directories they can read. Root to scan the whole system.

**Safety considerations.** Read-only, but it can take a long time and generate heavy disk I/O on large trees. Run it outside busy hours on `tank`. `-x` keeps it on one file system, so it does not wander into NFS mounts under `/mnt/pve`.

## 47.18 `rsync` — synchronise files locally or over SSH

**Purpose.** `rsync` copies files efficiently, transferring only what has changed. HT Lab uses it to migrate the 1.2 TB file share from `pve-old` to `pve01` (Chapter 34) and for file-level copies of bind-mounted data.

**Syntax.**

```text
rsync [OPTIONS] <source> <destination>
  -a        archive mode (recursive, keep permissions, times, owners, links)
  -H -A -X  keep hard links, ACLs and extended attributes
  --numeric-ids   keep numeric UIDs/GIDs (vital for container data)
  -n / --dry-run  show what would happen without changing anything
  --delete        delete files at the destination that are not at the source
  --info=progress2   overall progress
  -e ssh          use SSH as the transport
```

A trailing slash on the source means "the contents of this directory". Without one, rsync copies the directory itself into the destination.

::: warning
**Destructive option.** `--delete` removes files at the destination that do not exist at the source. Swapping source and destination, or omitting a trailing slash, can wipe the wrong side. **Check first:** run the identical command with `--dry-run` and read the list of deletions. **Recovery:** restore from a ZFS snapshot (`zfs snapshot tank/shared@pre-sync` before you start) or from backup.
:::

**Practical examples.**

```bash
# Initial bulk copy from the old host (run on pve01)
rsync -aHAX --numeric-ids --info=progress2 \
  root@192.168.10.9:/mnt/data/shared/ /tank/shared/
# Final sync at cutover, after a dry run
rsync -aHAX --numeric-ids --delete --dry-run \
  root@192.168.10.9:/mnt/data/shared/ /tank/shared/
rsync -aHAX --numeric-ids --delete \
  root@192.168.10.9:/mnt/data/shared/ /tank/shared/
# Copy a dump file to the NAS mount
rsync -a /var/backups/postgresql/ /mnt/pve/nas-nfs/db-dumps/
```

**Expected result.** With `--info=progress2`, a single progress line showing bytes transferred, percentage and speed. A repeated run transfers very little if nothing has changed. A dry run lists the files that would be copied or deleted.

**Required privileges.** Read access to the source and write access to the destination. Root on both ends to preserve ownership and numeric IDs.

**Safety considerations.** See the warning above before using `--delete`. Long transfers survive a dropped SSH session better inside `tmux` or `screen`, and re-running the same command resumes where it left off.

## 47.19 `ssh` — secure shell

**Purpose.** `ssh` gives you an encrypted remote shell on `pve01`, the guests and other hosts. Related tools generate keys (`ssh-keygen`) and install them (`ssh-copy-id`).

**Syntax.**

```text
ssh [-p <port>] [-i <keyfile>] [-L <local:host:remote>] [user@]<host> [command]
ssh-keygen -t ed25519 [-C <comment>]
ssh-keygen -R <host>
ssh-copy-id [-i <keyfile>] [user@]<host>
```

**Practical examples.**

```bash
ssh-keygen -t ed25519 -C "htadmin@admin-pc"        # on admin-pc
ssh-copy-id root@192.168.10.10
ssh root@192.168.10.10                              # shell on pve01
ssh htadmin@192.168.10.110 'docker compose ls'      # one-off command
ssh -L 8006:192.168.10.10:8006 htadmin@192.168.10.100  # tunnel via a guest
ssh-keygen -R 192.168.10.10                          # forget an old host key
```

**Expected result.** On first connection to a host, a prompt shows the host key fingerprint. Compare it with the fingerprint shown on the host's console before typing `yes`. Afterwards, you get a shell prompt, or the output of the one-off command.

**Required privileges.** A user account on the target. `root` login over SSH is enabled on a fresh Proxmox VE install and is used for cluster operations.

**Safety considerations.**

- A "REMOTE HOST IDENTIFICATION HAS CHANGED" warning is expected after reinstalling a host. Otherwise, treat it as a possible attack and investigate before running `ssh-keygen -R`.
- Never expose SSH or port 8006 on the router. Reach them through WireGuard (Chapter 23).
- When hardening SSH (for example disabling password login, Chapter 38), keep a second session open until you have confirmed that you can still log in. On cluster nodes, do not break root key-based login between nodes, because migration depends on it.

## 47.20 `ip` — show and manipulate network configuration

**Purpose.** `ip` (from the iproute2 package) shows interfaces, addresses, routes and neighbours. It is the fastest way to check what the host's network actually looks like, as opposed to what `/etc/network/interfaces` says it should look like. The companion command `bridge` shows bridge ports and VLANs.

**Syntax.**

```text
ip [-br] [-s] link | addr | route | neigh [show [<dev>]]
ip link set <dev> up | down
bridge link | vlan [show]
```

**Practical examples.**

```bash
ip -br link                    # interfaces and state, one per line
ip -br addr                    # addresses: vmbr0 192.168.10.10/24
ip route                       # default via 192.168.10.1 dev vmbr0
ip neigh                       # ARP/neighbour table
ip -s link show eno1           # packet and error counters
bridge link                    # which tap/veth ports are on vmbr0/vmbr1
bridge vlan show dev vmbr0
```

**Expected result.** With `-br` (brief), one line per interface with name, state (`UP`, `DOWN`, `UNKNOWN`) and addresses. Guest interfaces appear as `tap<vmid>i<n>` (VMs) and `veth<vmid>i<n>` (containers), attached to `vmbr0` or `vmbr1`.

**Required privileges.** Any user can show information. Changes require root.

**Safety considerations.** Changes made with `ip` take effect immediately but are **not persistent**. They disappear at the next reboot or `ifreload -a`. **Disruptive:** `ip link set vmbr0 down` or `ip link set eno1 down` disconnects the host and every guest on that bridge. Do not run it over SSH. Make permanent changes through **System → Network** or `/etc/network/interfaces` (Chapter 20).

## 47.21 `ss` — socket statistics

**Purpose.** `ss` lists listening ports and open connections. Use it to confirm that a service is listening where you expect (8006 on `pve01`, 445 on `ct-files01`, 5432 on `ct-db01`, UDP 51820 on `ct-wg01`) and to see who is connected.

**Syntax.**

```text
ss [-t] [-u] [-l] [-n] [-p] [-s] [state <state>] [<filter>]
```

**Practical examples.**

```bash
ss -tlnp                                   # listening TCP, numeric, process
ss -ulnp                                   # listening UDP
ss -tn state established '( sport = :8006 )'   # who is on the web UI
pct exec 202 -- ss -tlnp                   # inside ct-db01: port 5432
pct exec 203 -- ss -ulnp                   # inside ct-wg01: UDP 51820
ss -s                                      # summary counts
```

**Expected result.** On `pve01`, `ss -tlnp` shows `pveproxy` on `*:8006`, `sshd` on port 22, and on a cluster node the Corosync and related ports. Each line shows the local address and port, the peer, and (with `-p`) the owning process.

**Required privileges.** Any user can list sockets. Root is needed to see the process (`-p`) for sockets owned by other users.

**Safety considerations.** Read-only. A service listening on `0.0.0.0` or `*` accepts connections on every interface. Check whether that is intended, and restrict it with the service's configuration or the firewall (Chapter 22).

## 47.22 `zpool` — manage ZFS storage pools

**Purpose.** `zpool` creates, inspects, maintains and repairs ZFS pools such as HT Lab's mirror `tank`. It works at the level of physical disks and virtual devices (vdevs).

**Syntax.**

```text
zpool status [-x] [-v] [<pool>]
zpool list [-v]
zpool iostat [-v] [<pool>] [<interval>]
zpool scrub [-s] <pool>
zpool create [-o ashift=12] <pool> mirror <dev1> <dev2>
zpool replace <pool> <old-dev> <new-dev>
zpool import [<pool>] | export <pool>
zpool history <pool>
zpool destroy <pool>
```

::: warning
**Destructive subcommands.** `zpool create` erases the listed disks. `zpool destroy tank` destroys the pool and every dataset, zvol and VM disk in it, without asking for confirmation. **Check first:** `zpool status`, `zfs list -r tank`, `pvesm status` (is `tank-zfs` in use?) and current backups. **Recovery:** only from backup. A destroyed pool can sometimes be re-imported with `zpool import -D` if no data has been overwritten since, but do not rely on it.
:::

**Practical examples.**

```bash
zpool status -x                       # "all pools are healthy" if fine
zpool status tank                     # vdev tree, errors, last scrub
zpool list                            # size, allocated, free, health
zpool iostat -v tank 5                # per-disk I/O every 5 seconds
zpool scrub tank                      # verify every block's checksum
zpool replace tank /dev/disk/by-id/ata-<FAILED-DISK> \
  /dev/disk/by-id/ata-<NEW-DISK>
zpool history tank | tail
```

**Expected result.** `zpool status tank` shows `state: ONLINE`, a `mirror-0` vdev with two disks, and zero READ, WRITE and CKSUM errors. After a scrub, the `scan:` line reports how much was repaired (ideally `0B`) and when it finished. During a replace, the pool is `DEGRADED` and shows resilver progress until the new disk has been filled.

**Required privileges.** Root.

**Safety considerations.** Read the warning above before using `create` or `destroy`. In addition:

- `zpool replace` with the wrong disk name can replace the *healthy* half of a mirror. Confirm serial numbers with `lsblk -o NAME,SERIAL` and `ls -l /dev/disk/by-id/`.
- Scrubs are safe but I/O-intensive. HT Lab schedules them monthly (Debian's ZFS packages ship a monthly scrub job).
- `zpool export` makes the pool unavailable to Proxmox VE until it is imported again. Stop the guests that use it first.

## 47.23 `zfs` — manage ZFS datasets, volumes and snapshots

**Purpose.** `zfs` manages what lives *inside* a pool: datasets (file systems such as `tank/shared`), zvols (block devices that Proxmox VE uses for VM disks, such as `tank/vm-110-disk-0`), properties such as compression, and snapshots.

**Syntax.**

```text
zfs list [-t filesystem|volume|snapshot|all] [-r] [-o <props>] [<name>]
zfs create [-o <prop>=<value>] <pool>/<dataset>
zfs get | set <property>[=<value>] <name>
zfs snapshot [-r] <name>@<snapname>
zfs rollback [-r] <name>@<snapname>
zfs send [-i <snap>] <name>@<snap> | zfs receive <target>
zfs destroy [-r] <name>[@<snapname>]
```

::: warning
**Destructive examples below.** `zfs rollback` discards changes made after the snapshot, and `zfs destroy` deletes snapshots or datasets. **Check first:** `zfs list -t snapshot -r tank/shared`, and `zfs destroy -nv <name>` for a dry run. **Recovery:** only from another snapshot copy or a backup.
:::

**Practical examples.**

```bash
zfs list -r tank
zfs list -t snapshot -r tank/shared
zfs create tank/shared
zfs get compression,compressratio tank
zfs set compression=lz4 tank
zfs snapshot tank/shared@before-migration
zfs rollback tank/shared@before-migration
zfs send tank/shared@before-migration | \
  ssh root@192.168.10.11 zfs receive tank/shared-copy
zfs destroy tank/shared@before-migration
```

**Expected result.** `zfs list` shows name, used, available, referenced and mount point. Proxmox VE's guest disks appear as `tank/vm-<vmid>-disk-<n>` (zvols, no mount point) or `tank/subvol-<vmid>-disk-<n>` (container file systems). `get` prints property, value and source (`local`, `default`, `inherited`).

**Required privileges.** Root.

**Safety considerations.**

- **Destructive:** `zfs destroy` deletes datasets or snapshots immediately. `-r` also deletes all children. Use `zfs destroy -nv <name>` (dry run, verbose) first to see what would go.
- **Destructive:** `zfs rollback` discards all changes since the snapshot. It refuses to skip over newer snapshots unless you add `-r`, which destroys those newer snapshots.
- Do not create, roll back or destroy snapshots of Proxmox-managed guest volumes directly. Use `qm snapshot` and `pct snapshot`, so that the guest configuration stays consistent.
- `zfs receive` into an existing dataset can overwrite it. Receive into a new name until you are confident.

## 47.24 `lvs` — display LVM logical volumes

**Purpose.** `lvs` lists Logical Volume Manager (LVM) logical volumes. On a default Proxmox VE installation, it shows the root and swap volumes, the thin pool `data` behind the `local-lvm` storage, and one thin volume per guest disk. It is the right tool for checking how full the thin pool really is.

**Syntax.**

```text
lvs [-a] [-o <fields>] [<vg>[/<lv>]]
```

**Practical examples.**

```bash
lvs                                 # all logical volumes
lvs pve                             # volumes in the 'pve' group
lvs -a pve                          # include hidden metadata volumes
lvs -o lv_name,lv_size,data_percent,metadata_percent pve/data
```

**Expected result.** Rows such as `root`, `swap` and `data` (attribute `twi-aotz--`, a thin pool) and `vm-100-disk-1`, `vm-202-disk-0` and so on (thin volumes in pool `data`). For the thin pool, the `Data%` and `Meta%` columns show real usage. Act well before either reaches 100%.

**Required privileges.** Root.

**Safety considerations.** `lvs` is read-only. Its siblings `lvremove`, `lvresize` and `lvconvert` change volumes.

::: warning
**Destructive related commands.** `lvremove pve/vm-100-disk-1` deletes a guest disk without Proxmox VE knowing, and leaves a broken VM configuration behind. **Check first:** never remove guest volumes with LVM tools. Use `qm destroy`, `qm disk unlink` or `pvesm free`. **Recovery:** only from backup. A thin pool that reaches 100% data or metadata can corrupt guest file systems, so monitor it and extend it (Chapter 10) before that happens.
:::

## 47.25 `vgs` — display LVM volume groups

**Purpose.** `vgs` summarises volume groups, the pools of disk space from which logical volumes are carved. On HT Lab, the volume group `pve` lives on the NVMe system disk.

**Syntax.**

```text
vgs [-o <fields>] [<vg>]
```

**Practical examples.**

```bash
vgs
vgs -o vg_name,vg_size,vg_free,pv_count,lv_count pve
```

**Expected result.** One row per volume group, with the number of physical volumes (`#PV`), logical volumes (`#LV`), total size (`VSize`) and unallocated space (`VFree`). On a default install, `VFree` is small, because the installer gives most of the space to the `data` thin pool.

**Required privileges.** Root.

**Safety considerations.** Read-only. **Destructive related commands:** `vgremove` deletes a volume group and every volume in it, and `vgreduce` removes a disk from it. Never run them against `pve`.

## 47.26 `pvs` — display LVM physical volumes

**Purpose.** `pvs` lists physical volumes (PVs), the disks or partitions that LVM uses. It answers "which disk is the `pve` volume group on?"

**Syntax.**

```text
pvs [-o <fields>] [<device>]
```

**Practical examples.**

```bash
pvs
pvs -o pv_name,vg_name,pv_size,pv_free
```

**Expected result.** A row such as `/dev/nvme0n1p3` in volume group `pve`, with its size and free space. Disks used by ZFS or as plain ext4 (`data-hdd`) do not appear.

**Required privileges.** Root.

**Safety considerations.** Read-only. **Destructive related command:** `pvremove` wipes the LVM label from a disk. `pvcreate` on a disk that holds data overwrites its start. Check with `lsblk -f` first.

## 47.27 `smartctl` — disk health (S.M.A.R.T.)

**Purpose.** `smartctl` (from the `smartmontools` package, installed with Proxmox VE) reads a disk's Self-Monitoring, Analysis and Reporting Technology (S.M.A.R.T.) data and runs its built-in self-tests. Use it to predict disk failure before ZFS or LVM reports errors.

**Syntax.**

```text
smartctl -H | -a | -x <device>
smartctl -t short | long <device>
smartctl -l selftest <device>
smartctl -d sat -a <device>      # USB-attached SATA disks
```

**Practical examples.**

```bash
smartctl -H /dev/sda                    # overall health: PASSED/FAILED
smartctl -a /dev/sda                    # all attributes and logs
smartctl -a /dev/nvme0                  # NVMe health log
smartctl -t short /dev/sdb              # start a ~2-minute self-test
smartctl -l selftest /dev/sdb           # read self-test results
```

**Expected result.** `-H` prints the overall self-assessment, which should read `PASSED` (or `OK` for NVMe). `-a` lists attributes. For HDDs, watch *Reallocated_Sector_Ct*, *Current_Pending_Sector* and *Offline_Uncorrectable*, which should be zero. For NVMe, watch *Percentage Used*, *Media and Data Integrity Errors* and *Available Spare*. The web interface shows a summary under **Node → Disks → Show S.M.A.R.T. values**.

**Required privileges.** Root.

**Safety considerations.** Reading values and short or long self-tests are non-destructive, although long tests slow the disk for hours. A `PASSED` result does not guarantee health. Rising error counts mean "replace soon", whatever the overall verdict. Avoid vendor-specific options you do not understand, as some firmware commands can affect data.

## 47.28 Quick-reference table

| Task | Command | Notes |
|---|---|---|
| List VMs / containers | `qm list` / `pct list` | Per node |
| Show guest config | `qm config 100` / `pct config 201` | Read-only |
| Start / clean shutdown | `qm start 100` / `qm shutdown 100` | `pct` equivalents |
| Hard stop | `qm stop 100` | Last resort |
| Shell in a container | `pct enter 202` | Root inside CT |
| Snapshot / roll back | `qm snapshot 100 pre-upgrade` / `qm rollback 100 pre-upgrade` | Rollback destructive |
| Clone from template | `qm clone 9000 110 --name vm-docker01 --full 1` | |
| Grow a disk | `qm disk resize 110 scsi0 +16G` | Grow only |
| Delete a guest | `qm destroy 190 --purge 1` | **Destructive** |
| Storage status | `pvesm status` | Usage per storage |
| List backups | `pvesm list nas-nfs --content backup` | |
| One-off backup | `vzdump 201 --storage nas-nfs --mode snapshot --compress zstd` | |
| Restore VM | `qmrestore <archive> 9110 --storage local-lvm --unique 1` | Test ID |
| Restore CT | `pct restore 9201 <archive> --storage local-lvm` | Test ID |
| Live-migrate VM | `qm migrate 100 pve02 --online --with-local-disks` | Cluster |
| Migrate CT | `pct migrate 200 pve02 --restart` | Brief outage |
| Cluster health | `pvecm status` | Quorate: Yes |
| HA status | `ha-manager status` | |
| Versions | `pveversion -v` | For support |
| API query | `pvesh get /cluster/resources --type vm` | |
| Add user / grant role | `pveum user add` / `pveum acl modify` | Least privilege |
| Container templates | `pveam update` / `pveam download local <tpl>` | |
| Service status | `systemctl status pveproxy` | |
| Recent errors | `journalctl -b -p err` | |
| Disks | `lsblk -o NAME,SIZE,MODEL,SERIAL` | Before any wipe |
| Free space | `df -h` / `du -sh <dir>` | Not for thin pools |
| Thin pool usage | `lvs pve/data` | Data% / Meta% |
| LVM groups / disks | `vgs` / `pvs` | |
| ZFS health | `zpool status -x` | |
| ZFS datasets | `zfs list -r tank` | |
| Copy files | `rsync -aHAX --numeric-ids <src>/ <dst>/` | `--delete` destructive |
| Remote shell | `ssh root@192.168.10.10` | Via LAN/VPN only |
| Addresses / routes | `ip -br addr` / `ip route` | Non-persistent changes |
| Listening ports | `ss -tlnp` | |
| Disk health | `smartctl -a /dev/sda` | |

Table 47.1 — Quick reference for everyday HT Lab administration

## 47.29 Chapter summary

The Proxmox VE command-line tools follow a consistent pattern. `qm` and `pct` act on guests by ID, `pvesm` on storages, `vzdump`, `qmrestore` and `pct restore` on backups, `pvecm` and `ha-manager` on the cluster, and `pveum` on users and permissions. `pvesh` reaches anything else through the API. Around them sit standard Linux tools for disks (`lsblk`, `smartctl`, `zpool`, `zfs`, `lvs`, `vgs`, `pvs`), space (`df`, `du`), networking (`ip`, `ss`, `ssh`), files (`rsync`) and services (`systemctl`, `journalctl`). Run locally as root, the Proxmox VE tools bypass the permission system, so the check-first habit matters even more on the command line than in the web interface. Keep Table 47.1 and the companion cheat sheet beside you, and check `man <command>` whenever an option behaves differently on your version.

## 47.30 Review questions

1. What is the difference between `qm shutdown 100` and `qm stop 100`, and when should you use each?
2. Why does `df -h` not tell you how full `local-lvm` is, and which command does?
3. What does `--purge 1` add to `qm destroy` or `pct destroy`?
4. Which `vzdump` option deletes old backups according to a retention policy, and how can you preview what `pvesm prune-backups` would remove?
5. Why should you restore a backup with `--unique 1`, or to a 9100+ ID on `vmbr1`, when testing?
6. What risk does `pvecm expected 1` introduce?
7. You run `pvesh` as root on `pve01`. Which permissions apply, and how is that different from calling the API as `htadmin@pve`?
8. What two precautions should you take before running `rsync --delete`?
9. Why should ZFS commands use `/dev/disk/by-id/` paths instead of `/dev/sdX`?
10. Which `smartctl` attributes suggest that an HDD should be replaced soon?
