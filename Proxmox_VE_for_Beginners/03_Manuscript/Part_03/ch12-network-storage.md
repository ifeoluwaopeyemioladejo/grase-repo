# Chapter 12 — Network Storage {#ch12}

Everything you have built so far lives inside pve01. If pve01's power supply
fails, its motherboard dies or someone carries it away, `local`, `data-hdd`
and `tank` all go with it. Network storage puts data on a *different*
machine. In HT Lab that machine is **nas01** (192.168.10.20), a small file
server that will hold ISO images and, from Chapter 31, a second copy of your
most important backups.

In this chapter you build nas01 as a minimal Debian 13 server offering both
a Network File System (NFS) export and a Server Message Block (SMB) share,
connect them to pve01 as `nas-nfs` and `nas-smb`, and learn to diagnose the
most common network-storage problem: a storage that suddenly shows a grey
question mark. The chapter ends with a brief overview of iSCSI.

## 12.1 Learning objectives

By the end of this chapter you will be able to:

- Explain how Proxmox VE mounts NFS and SMB/CIFS storage and why both are
  *shared* storages.
- Build a minimal Debian NFS and Samba server for a lab.
- Restrict an NFS export to specific hosts and explain root squashing.
- Add NFS and SMB/CIFS storage through the web interface and with `pvesm`.
- Describe where Proxmox stores SMB credentials.
- Choose NFS versions and mount options.
- Troubleshoot unavailable network storage with `pvesm status`,
  `showmount`, `rpcinfo`, `smbclient` and the system journal.
- Describe what iSCSI is and when you might use it.

**Prerequisites**

- Chapters 9–11 completed.
- A second machine for nas01: an old PC, a small single-board computer with a
  USB or SATA disk, or an existing NAS (Network Attached Storage) appliance
  that supports NFS and SMB. It needs a static address of 192.168.10.20.
- Basic Debian administration (Chapter 8 covered the same skills on pve01).

![Figure 12.1 — pve01 mounting nas01's NFS export and SMB share over the HT Lab LAN for ISO images and backups](../../05_Diagrams/svg/d13-network-storage.svg){#fig-12-01}

## 12.2 How Proxmox uses network file storage

NFS and SMB both let one computer use a directory that physically lives on
another. When you add one as a Proxmox storage:

1. Proxmox mounts the remote export or share at `/mnt/pve/<storage-id>` —
   for example `/mnt/pve/nas-nfs`.
2. It creates the usual sub-folders (`dump/`, `template/iso/` and so on)
   inside, just as for a directory storage.
3. The `pvestatd` service checks the storage regularly and reports its
   status and free space to the web interface.

Both are file-level storages, so they can hold any content type. Because
every node can mount the same export, Proxmox marks them as shared (Section
9.5).

**NFS or SMB?** NFS is native to Linux and Unix, simple, and the usual first
choice between Linux machines. SMB is native to Windows and is what most NAS
appliances and Windows file servers speak best. HT Lab uses both so you learn
both; in your own environment you will probably pick one.

## 12.3 Building nas01

nas01 must be a separate physical machine to provide real protection. For
pure practice you *can* run nas01 as a VM on pve01, but a backup stored on a
VM on the same host is lost with that host — treat that arrangement as a
learning shortcut only.

Install Debian 13 with no desktop environment and only the "SSH server" and
"standard system utilities" tasks. Give it these settings:

| Setting | Value |
|---|---|
| Host name | `nas01` |
| Domain | `htlab.internal` |
| IP address | 192.168.10.20/24 (static) |
| Gateway / DNS | 192.168.10.1 |
| Admin user | `htadmin` |
| Data location | `/srv` on a dedicated data disk if available |

Table 12.1 — nas01 settings

On Debian 13 a static address is configured in `/etc/network/interfaces` if
you chose the classic network setup during installation. Replace `eno1` with
your interface name (`ip -br link` shows it):

```conf
# /etc/network/interfaces on nas01
auto lo
iface lo inet loopback

auto eno1
iface eno1 inet static
    address 192.168.10.20/24
    gateway 192.168.10.1
```

Put `nameserver 192.168.10.1` in `/etc/resolv.conf` if the installer did not,
then reboot and check with `ip -br addr` and `ping -c 3 192.168.10.10`. Add
`nas01.htlab.internal` to your router's local DNS if it supports it.

The rest of this section runs on nas01 as `root` (use `sudo -i` from
`htadmin`).

### 12.3.1 The NFS export

Install the NFS server and create the export directory:

```bash
apt update
apt install nfs-kernel-server
mkdir -p /srv/nfs/proxmox
```

NFS access is controlled in `/etc/exports`. Restrict the export to the three
HT Lab Proxmox-family hosts, pve01 (192.168.10.10), pve02 (192.168.10.11) and
pbs01 (192.168.10.12). Add this line (wrapped here for print; in the file it
may be one line, or continued with a backslash):

```conf
# /etc/exports on nas01 - HT Lab Chapter 12
/srv/nfs/proxmox \
  192.168.10.10(rw,sync,no_subtree_check,no_root_squash) \
  192.168.10.11(rw,sync,no_subtree_check,no_root_squash) \
  192.168.10.12(rw,sync,no_subtree_check,no_root_squash)
```

The options mean:

- `rw` — read-write access.
- `sync` — the server confirms writes only once they reach its disk. Safer
  than `async` for backups.
- `no_subtree_check` — disables a legacy check that causes problems when
  files are renamed; recommended by the `exports` manual page.
- `no_root_squash` — see Section 12.3.2.

Apply and confirm:

```bash
exportfs -ra       # re-read /etc/exports
exportfs -v        # show what is exported and to whom
```

### 12.3.2 Root squashing and Proxmox

By default, NFS servers apply **root squashing**: requests from the client's
`root` user are treated as coming from an unprivileged anonymous user
(`nobody`). That is a sensible protection — `root` on a client machine should
not automatically be `root` on the file server.

Proxmox, however, performs its storage operations as `root`. It creates
directories, writes backup archives and sets file permissions. With root
squashing on, those operations run as `nobody` and commonly fail with
"permission denied", or leave files the Proxmox host cannot manage later. You
have two reasonable choices:

1. **`no_root_squash`, tightly restricted** (HT Lab's choice). Root on the
   listed hosts acts as root on this export — and only on this export. You
   compensate by listing individual host addresses, never a whole subnet,
   and by exporting a dedicated directory rather than all of `/srv`.
2. **`all_squash` with a dedicated owner.** Map every client user, including
   root, to one account (`anonuid=` and `anongid=` options) that owns
   `/srv/nfs/proxmox`. This avoids granting root, but some operations that
   need to change ownership will not behave as Proxmox expects. Test any
   such setup thoroughly before trusting backups to it.

::: production
**Lab versus production.** In production, put storage traffic on its own
network (HT Lab's optional VLAN 40, 192.168.40.0/24, from Chapter 21) and
firewall nas01 so that only the storage clients can reach the NFS and SMB
ports. NFS without Kerberos authenticates by IP address alone, so anyone who
can claim an allowed address can access the export.
:::

### 12.3.3 The SMB share

Install Samba and create an account for Proxmox to use. Samba users must also
exist as Linux users; this one needs no login shell or home directory:

```bash
apt install samba smbclient
useradd --system --no-create-home --shell /usr/sbin/nologin pvebackup
smbpasswd -a pvebackup          # set a Samba password: <STRONG-PASSWORD>
mkdir -p /srv/samba/proxmox
chown pvebackup:pvebackup /srv/samba/proxmox
chmod 0750 /srv/samba/proxmox
```

Back up the Samba configuration and append the share definition:

```bash
cp /etc/samba/smb.conf /etc/samba/smb.conf.orig
nano /etc/samba/smb.conf
```

```ini
# Appended to /etc/samba/smb.conf on nas01 - HT Lab Chapter 12
[proxmox]
   # Directory that backs the share
   path = /srv/samba/proxmox
   # Only this Samba account may connect
   valid users = pvebackup
   # Allow writing (backups, ISO uploads)
   read only = no
   # Only the Proxmox-family hosts may connect at all
   hosts allow = 192.168.10.10 192.168.10.11 192.168.10.12 127.0.0.1
   hosts deny = 0.0.0.0/0
   # New files/directories private to pvebackup
   create mask = 0640
   directory mask = 0750
```

Check the syntax and restart:

```bash
testparm -s                   # parse smb.conf and report errors
systemctl restart smbd
smbclient -L //localhost -U pvebackup   # should list the 'proxmox' share
```

Modern Samba releases refuse the obsolete SMB1 protocol by default, which is
what you want. Proxmox negotiates SMB 2 or 3 automatically.

::: warning
**Changing a running file server.** Editing `/etc/exports` or `smb.conf` and
restarting services can disconnect clients that are using nas01 — including a
backup that is running.

*Check first:* make sure no backup job is running (Datacenter → Backup and
the task log on pve01), and validate the configuration with `exportfs -v` or
`testparm -s`.

*Recover:* restore the original with
`cp /etc/samba/smb.conf.orig /etc/samba/smb.conf` (or undo your
`/etc/exports` change), then `exportfs -ra` or `systemctl restart smbd`.
:::

## 12.4 Adding `nas-nfs`

First check, from pve01's shell, that nas01 offers the export to pve01:

```bash
pvesm scan nfs 192.168.10.20
showmount -e 192.168.10.20
```

Both should list `/srv/nfs/proxmox`.

**GUI method**

1. **Datacenter → Storage → Add → NFS**.
2. **ID:** `nas-nfs`.
3. **Server:** `192.168.10.20`.
4. **Export:** choose `/srv/nfs/proxmox` from the drop-down (Proxmox queries
   the server when you open it).
5. **Content:** `VZDump backup file` and `ISO image`.
6. **Nodes:** leave as *All* — nas01 can serve every HT Lab node.
7. Open **Advanced** (tick the checkbox at the bottom of the dialog) and set
   **NFS Version** to `4.2`.
8. Click **Add**.

::: {.screenshot id="fig-12-02"}
**Figure 12.2 —** Add: NFS dialog for `nas-nfs` with server 192.168.10.20, export `/srv/nfs/proxmox`, content backups and ISO images.
*Capture:* Datacenter → Storage → Add → NFS, General tab filled in, Advanced ticked, NFS Version 4.2.
:::

::: {.screenshot id="fig-12-03"}
**Figure 12.3 —** The Backup Retention tab of the NFS storage dialog.
*Capture:* Same dialog, Backup Retention tab. Leave "Keep all backups" for now; Chapter 31 sets retention.
:::

**CLI method**

```bash
pvesm add nfs nas-nfs --server 192.168.10.20 \
    --export /srv/nfs/proxmox --content backup,iso \
    --options vers=4.2
pvesm status
mount | grep /mnt/pve/nas-nfs
```

The `mount` line shows the actual options in use, including the NFS version.

## 12.5 Adding `nas-smb`

Check the share from pve01 (you will be prompted for the password):

```bash
smbclient -L //192.168.10.20 -U pvebackup
```

**GUI method**

1. **Datacenter → Storage → Add → SMB/CIFS**.
2. **ID:** `nas-smb`.
3. **Server:** `192.168.10.20`.
4. **Username:** `pvebackup`; **Password:** the Samba password you set.
5. **Share:** choose `proxmox` from the drop-down (it is filled once the
   credentials work).
6. Leave **Domain** empty (nas01 is not part of a Windows domain).
7. **Content:** `VZDump backup file` and `ISO image`.
8. Click **Add**.

::: {.screenshot id="fig-12-04"}
**Figure 12.4 —** Add: SMB/CIFS dialog for `nas-smb`, user `pvebackup`, share `proxmox` selected.
*Capture:* Datacenter → Storage → Add → SMB/CIFS, password field masked. Do not show any real password.
:::

**CLI method**

```bash
pvesm add cifs nas-smb --server 192.168.10.20 --share proxmox \
    --username pvebackup --password --content backup,iso \
    --smbversion 3
```

Given without a value, `--password` makes `pvesm` prompt for it, so the
password does not end up in your shell history. Avoid typing
`--password <STRONG-PASSWORD>` on the command line for the same reason.

::: {.screenshot id="fig-12-05"}
**Figure 12.5 —** Datacenter → Storage after Part Three: `local`, `local-lvm`, `data-hdd`, `tank-zfs`, `nas-nfs` and `nas-smb`.
*Capture:* Datacenter → Storage list with all six storages, Shared column showing Yes for the two network storages.
:::

### 12.5.1 Where the password is stored

Proxmox does not put the SMB password in `storage.cfg`, which is readable by
more processes and copied around the cluster in plain view. It stores it in
a separate file under the private, root-only part of the cluster file system:

```bash
ls -l /etc/pve/priv/storage/
```

On current releases you should see `nas-smb.pw`. (Very old versions used
`/etc/pve/priv/<storage-id>.cred`; you may still meet that name in old
guides.) Do not copy this file into notes, tickets or screenshots. To change
the password later, use **Edit** on the storage in the web interface, or
`pvesm set nas-smb --password`, then check that the storage is `active`.

## 12.6 NFS versions and mount options

| Version | Characteristics | When to use |
|---|---|---|
| NFSv3 | Stateless; needs `rpcbind` and extra ports | Old NAS devices |
| NFSv4.0/4.1 | Stateful, one TCP port (2049) | General use |
| NFSv4.2 | Adds server-side copy, sparse files | Current Linux servers |

Table 12.2 — NFS versions

If you leave the version unset, client and server negotiate the highest
version both support. Setting it explicitly (`vers=4.2`) makes behaviour
predictable and a mismatch obvious.

Mount options go in the storage's `options` field, comma-separated, exactly
as you would pass them to `mount -o`. Proxmox mounts NFS as a *hard* mount by
default, meaning that if nas01 disappears, processes accessing the mount wait
until it returns rather than receiving errors. This protects data but can make
commands such as `df` or `ls /mnt/pve` hang — a symptom you will meet in the
troubleshooting section. Beginners should not change this to a *soft* mount:
soft mounts can silently corrupt files that are being written when the server
goes away.

For SMB, `--smbversion` selects the protocol dialect (`2.0`, `2.1`, `3`,
`3.0`, `3.11` or `default`). `3` is a good choice with a modern Samba server.

## 12.7 Permissions and backups

Network storage behaves differently from local disks in a few ways that
affect backups:

- **Ownership.** On `nas-nfs` with `no_root_squash`, files are owned by root
  on nas01. On `nas-smb`, everything is written as `pvebackup`, whatever
  Proxmox thinks the owner is. Neither matters to Proxmox, but it matters if
  you browse the share from another machine.
- **Locking and temporary files.** Backups first write a temporary file and
  rename it when finished. Root squashing or restrictive SMB permissions can
  break that step even when plain writes work.
- **Speed.** A 1 Gbit/s (gigabit per second) link moves at most roughly
  110–120 MB/s in practice, often less. Large backups take time; schedule them
  outside working hours (Chapter 31).
- **Who can delete backups.** Anyone with write access to the share can
  delete or encrypt your backup files. This is one reason HT Lab's primary
  backup target is Proxmox Backup Server (Chapter 32), and nas01 holds only a
  second copy.

As a quick test that Proxmox can write, upload a small ISO image to `nas-nfs`
and `nas-smb` (Section 10.8), then delete it again from the storage's **ISO
Images** panel. Your first real backup to `nas-nfs` happens in Chapter 31.

## 12.8 Disabling and removing network storage

When nas01 needs maintenance, disable the storages first so pve01 stops
checking them and does not try to use them:

```bash
pvesm set nas-nfs --disable 1
pvesm set nas-smb --disable 1
# ... maintenance on nas01 ...
pvesm set nas-nfs --disable 0
pvesm set nas-smb --disable 0
```

In the GUI, untick **Enable** in the storage's **Edit** dialog.

::: warning
**Removing a storage definition.** `pvesm remove nas-nfs` (or **Remove** in
Datacenter → Storage) deletes the definition, and any backup job or guest
disk that refers to it will fail.

*Check first:* `grep -r nas-nfs /etc/pve/` finds jobs and guest
configurations that use it. Removing the definition does *not* delete files
on nas01.

*Recover:* add the storage again with the same ID and options; the existing
files reappear.
:::

## 12.9 Security and safety considerations

- Export to individual host addresses, never to `*` or a whole subnet.
- Keep nas01 updated and its SSH access limited to administrators.
- Use a dedicated Samba account (`pvebackup`) with a strong, unique password.
- Remember that NFS (without Kerberos) and SMB traffic on the LAN is not a
  substitute for network separation; Chapter 21's storage VLAN improves this.
- nas01 is not a backup of itself. If backups on it matter, they need a
  further copy elsewhere (Chapter 30's 3-2-1 rule).

## 12.10 Common mistakes

- Exporting with `root_squash` (the default) and wondering why backups fail
  with permission errors.
- Forgetting `exportfs -ra` after editing `/etc/exports`.
- Typing the Samba password on the command line, where it is saved in shell
  history.
- Running nas01 as a VM on pve01 and calling it an independent backup.
- Changing an NFS storage to a soft mount to "fix" hangs.
- Restricting a network storage to one node in a cluster where every node
  needs it.

## 12.11 Troubleshooting network storage

Work from the bottom of the stack upwards: network, then server, then
service, then Proxmox.

1. **Can pve01 reach nas01?**
   `ping -c 3 192.168.10.20`.
2. **Is the NFS service answering?**
   `rpcinfo -p 192.168.10.20` lists the RPC (Remote Procedure Call) services
   the server offers — look for `nfs` and, for NFSv3, `mountd`.
   `showmount -e 192.168.10.20` lists exports; it relies on `mountd`, so an
   NFSv4-only server may not answer it even when NFSv4 works.
3. **Is the SMB service answering, and do the credentials work?**
   `smbclient -L //192.168.10.20 -U pvebackup`.
4. **Is the storage mounted?**
   `mount | grep /mnt/pve` and `stat /mnt/pve/nas-nfs`.
5. **What does Proxmox think?**
   `pvesm status`, and the service log:
   `journalctl -u pvestatd --since "1 hour ago"`. Messages such as
   `storage 'nas-nfs' is not online` confirm the check is failing.

### 12.11.1 The grey question mark

A storage (or even a whole node and its guests) showing a grey **`?`** icon
in the resource tree means that `pvestatd` could not collect status
information recently — not necessarily that the storage is broken. Because
`pvestatd` checks node, guest and storage status in one loop, a single
network storage that hangs (for example a hard-mounted NFS export whose
server has gone away) can stall the loop and grey out everything on the node,
while the guests themselves keep running.

::: {.screenshot id="fig-12-06"}
**Figure 12.6 —** Resource tree with `nas-nfs (pve01)` showing the grey question-mark status icon while nas01 is offline.
*Capture:* Shut nas01 down briefly, wait a few minutes, capture the tree. Restart nas01 afterwards.
:::

To recover:

1. Bring nas01 back, or disable the storage
   (`pvesm set nas-nfs --disable 1`).
2. Restart the status daemon: `systemctl restart pvestatd`.
3. If an NFS mount is hung and nas01 will not return soon, a lazy unmount
   detaches it: `umount -l /mnt/pve/nas-nfs`. Processes that were blocked may
   receive errors.

| Symptom | Likely cause | Fix |
|---|---|---|
| Export drop-down empty | Host not allowed in `/etc/exports`; firewall | Fix exports, `exportfs -ra` |
| `mount.nfs: access denied` | Client IP not in export list | Check pve01's real source IP |
| Permission denied writing backups | `root_squash` | Section 12.3.2 |
| SMB share list empty in dialog | Wrong password or `hosts allow` | Test with `smbclient -L` |
| `mount error(13)` for CIFS | Authentication failed | Reset with `smbpasswd`, `pvesm set` |
| Grey `?` on node or storage | `pvestatd` blocked by dead mount | Section 12.11.1 |

Table 12.3 — Network storage troubleshooting

## 12.12 iSCSI in brief

Internet Small Computer Systems Interface (iSCSI) provides **block** storage
over the network rather than files. The vocabulary:

- **Target** — the storage server exporting disks.
- **Initiator** — the client (Proxmox) that connects to them.
- **LUN** (Logical Unit Number) — one exported disk.
- **IQN** (iSCSI Qualified Name) — the unique name of a target or initiator,
  such as `iqn.2026-12.internal.htlab:nas01`.

In Proxmox you typically add the iSCSI target as an `iscsi` storage (with
**Use LUNs directly** switched off), then add an `lvm` storage on top of the
LUN so Proxmox can carve VM disks out of it. Because every node can see the
LUN, the resulting LVM storage can be shared — which is how many businesses
run Proxmox on an existing SAN (Storage Area Network). The trade-offs for a
beginner: thick LVM on iSCSI has no native snapshots (Proxmox VE 9 offers
volume-chain snapshots as a technology preview, see Section 9.4.2), it cannot
hold ISOs or backups, and it needs a fast, ideally dedicated, network.

HT Lab does not use iSCSI. If you want to experiment, Debian's `targetcli-fb`
package can turn nas01 into an iSCSI target; follow the Proxmox VE
administration guide's iSCSI and LVM sections and keep the experiment on the
isolated storage VLAN.

## 12.13 Practical exercise

**HT Lab task: connect nas01.**

1. Build nas01 at 192.168.10.20 with the NFS export and SMB share in Section
   12.3.
2. Add `nas-nfs` (NFS 4.2) and `nas-smb` (SMB 3) to pve01 with content
   `backup,iso`.
3. Upload a small ISO to each storage, confirm it appears on nas01 under
   `/srv/nfs/proxmox/template/iso/` and `/srv/samba/proxmox/template/iso/`,
   then delete it.
4. Shut nas01 down for five minutes and observe pve01's resource tree. Record
   what `pvesm status` and `journalctl -u pvestatd` report.
5. Start nas01 again and confirm both storages return to `active`.
6. Update your HT Lab notes: storage IDs, export path, share name, account
   name (never the password).

## 12.14 Verification checklist

- [ ] `exportfs -v` on nas01 lists `/srv/nfs/proxmox` for .10, .11 and .12.
- [ ] `smbclient -L //192.168.10.20 -U pvebackup` lists the `proxmox` share.
- [ ] `pvesm status` on pve01 shows `nas-nfs` and `nas-smb` as `active`.
- [ ] `mount | grep /mnt/pve` shows NFS version 4.2 for `nas-nfs`.
- [ ] `/etc/pve/priv/storage/nas-smb.pw` exists and is readable only by root.
- [ ] I have seen the grey `?` state and recovered from it.

## 12.15 Chapter summary

Network storage keeps data off the Proxmox host. You built nas01 as a
minimal Debian 13 server exporting `/srv/nfs/proxmox` over NFS to three
named hosts and sharing `proxmox` over SMB to the account `pvebackup`, and
added them to pve01 as `nas-nfs` and `nas-smb`. Proxmox mounts both under
`/mnt/pve/`, treats them as shared, and keeps SMB passwords in the root-only
`/etc/pve/priv/storage/` directory. Root squashing protects NFS servers but
conflicts with Proxmox's root-owned operations, so HT Lab uses
`no_root_squash` restricted to individual hosts. When a network storage goes
away, `pvestatd` reports it with a grey question mark; you diagnose from the
network upwards with `ping`, `rpcinfo`, `showmount`, `smbclient`, `mount`
and `pvesm status`. iSCSI offers shared block storage, usually with LVM on
top, but is not used in HT Lab. pve01's storage is now ready for the guests
you create in Part Four.

## 12.16 Review questions

1. Where does Proxmox mount NFS and SMB storages on the host?
2. Why is nas01 running as a VM on pve01 not a real backup location?
3. What does root squashing do, and why does it cause problems for Proxmox?
4. Why does HT Lab list individual IP addresses in `/etc/exports`?
5. Where does Proxmox store the password for `nas-smb`?
6. Why should you not type the SMB password on the `pvesm` command line?
7. What is the difference between a hard and a soft NFS mount, and which
   does Proxmox use by default?
8. What does a grey question-mark icon on a storage mean?
9. Which commands would you use to check whether nas01's NFS and SMB
   services are answering?
10. In iSCSI terms, what are a target, an initiator and a LUN?
