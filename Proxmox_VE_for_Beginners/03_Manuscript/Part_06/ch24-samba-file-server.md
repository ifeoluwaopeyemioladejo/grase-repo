# Chapter 24 — Building a Linux File Server {#ch24}

Almost every organisation, however small, needs somewhere to keep shared files: letters, spreadsheets, scanned invoices, photos of the last office party. In this chapter you turn **ct-files01** (container ID 201, 192.168.10.201) — the unprivileged LXC container you created and gave a data mount point in Chapter 18 — into a proper file server using **Samba**, the open-source implementation of the Server Message Block (SMB) protocol that Windows uses for file sharing.

By the end of the chapter HT Lab will have three shares on ct-files01:

- **`shared`** — a general working area for everyone in the `htstaff` group;
- **`finance`** — a restricted area that only members of the `htfinance` group can open;
- **`public`** — a read-only area for documents everyone may read but only the administrator may change.

You will connect to these shares from Windows and Linux, learn exactly how Samba's own settings and ordinary Linux permissions combine, and see what the unprivileged container's user-ID mapping does to file ownership on the Proxmox host.

## 24.1 Learning objectives

After working through this chapter you will be able to:

- explain what Samba and SMB are and why a container is a good home for a file server;
- install Samba in a Debian 13 container and write a clean, secure `smb.conf`;
- create Linux users and groups and matching Samba passwords;
- use setgid directories, `force group`, `create mask` and `directory mask` to keep permissions consistent;
- predict the effective access a user will have by combining share settings and filesystem permissions;
- connect to shares from Windows (including mapping a drive) and from Linux (`smbclient` and a CIFS mount);
- validate the configuration with `testparm` and restrict access by user and by network;
- explain how unprivileged UID/GID mapping changes ownership as seen from pve01;
- plan backups for the share data.

**Prerequisites**

- ct-files01 (ID 201) exists, is unprivileged and runs Debian 13 (Chapter 17).
- The bind mount `mp0` makes the host ZFS dataset `/tank/shared` appear inside the container at `/srv/samba/shared`, owned on the host by `100000:103001` with mode 2770 (Chapter 18).
- The group `htstaff` (GID 3001) exists inside the container and `htadmin` is a member (Chapter 18).
- The container has the static address 192.168.10.201/24 with gateway 192.168.10.1 (Chapters 17 and 20).
- You can reach the container's console from the Proxmox web interface, or by SSH as `htadmin`.
- The Proxmox firewall configuration from Chapter 22 (security groups `admin` and `fileserver` on CT 201) and, for remote access, the WireGuard tunnel from Chapter 23.

## 24.2 Samba, SMB and why a container

**SMB** is the network file-sharing protocol built into Windows and supported by macOS, Linux, Android and most network-attached storage (NAS) devices. When you type `\\server\share` into Windows Explorer, you are speaking SMB. The modern dialects are SMB 2 and SMB 3; the original SMB 1 (sometimes called CIFS, Common Internet File System) is obsolete, insecure and disabled by default in current Windows releases. **Samba** is the long-standing open-source server that speaks SMB on Linux. It handles authentication, share definitions, file locking and the translation between Windows-style expectations and Linux files.

A file server is an excellent fit for an unprivileged LXC container. Samba is an ordinary Linux service; it needs no custom kernel, very little memory (ct-files01 has 1 GB, which is generous) and benefits from the near-native disk performance of a container. Keeping it separate from vm-docker01 and ct-db01 also means you can back up, restore or migrate the file server on its own — something you will do in Chapters 31 and 34.

::: note
**Samba in a container versus a NAS.** In Chapter 12 you used nas01 as *storage for Proxmox* (backups and ISO images). ct-files01 is different: it is a *service for people*. Mixing the two roles on one device makes backups and permissions harder to reason about, so HT Lab keeps them apart.
:::

## 24.3 How Samba permissions really work

Before installing anything, it is worth understanding the single idea that causes most file-server confusion: **Samba never overrides Linux permissions.** Every request passes through two gates, and a user gets only what *both* gates allow.

1. **The Samba gate.** The share definition decides *who may connect* (`valid users`, `hosts allow`) and *whether writing is permitted at all* (`read only`, `write list`).
2. **The Linux gate.** Once connected, Samba performs every file operation *as the Linux user* the person authenticated as. The kernel then applies the normal owner/group/other permission bits (and any access control lists).

Table 24.1 shows how the two gates combine.

| Share setting | Linux permission on file | Result for the user |
|---|---|---|
| `read only = no` | user can write | Can write |
| `read only = no` | user can only read | Read only |
| `read only = yes` | user can write | Read only |
| user not in `valid users` | anything | Cannot connect |

Table 24.1 — Effective access is the intersection of Samba and Linux rules

Three further settings shape what *new* files look like:

- **`create mask`** — the maximum permission bits a newly created file may have. `0660` means owner and group may read and write; others get nothing.
- **`directory mask`** — the same for new directories. `2770` keeps the setgid bit (explained below) and gives the group full access.
- **`force group`** — makes every file created through the share belong to a given group, regardless of the creating user's primary group.

The **setgid bit** on a directory (the `2` in `2770`) tells Linux that new files and subdirectories created inside should inherit the directory's group rather than the creator's primary group. Combined with `force group` it guarantees that everything in the finance area belongs to `htfinance`, so every member of that group can open what any other member saved. Without it, files would end up owned by each user's private group and colleagues would see "Access denied" on each other's documents — the classic file-server complaint.

## 24.4 Planning users, groups and IDs

HT Lab uses fixed numeric IDs so that ownership remains predictable on the host, in backups and after migration (Chapter 34 depends on this). Table 24.2 lists the plan.

| Name | Type | UID/GID in container | Purpose |
|---|---|---|---|
| `htstaff` | group | 3001 | Everyone who uses `shared` |
| `htfinance` | group | 3002 | Members allowed into `finance` |
| `amira` | user | 2001 | Office user (htstaff) |
| `ben` | user | 2002 | Office user (htstaff, htfinance) |
| `htadmin` | user | (existing) | Administrator; may write to `public` |

Table 24.2 — HT Lab file-server identities (fictional users)

::: note
**Why not a group called `staff`?** Debian already ships a system group named `staff` (GID 50), historically used to let people write to `/usr/local`. Running `groupadd staff` on Debian 13 therefore fails with "group 'staff' already exists", and adding office users to the existing group would quietly hand them extra rights. Using a prefixed name such as `htstaff` avoids both problems.
:::

## 24.5 Installing Samba

Open a shell in ct-files01. In the Proxmox web interface, select **201 (ct-files01)** in the resource tree and choose **Console**, or connect by SSH as `htadmin` and use `sudo`. The commands in this chapter assume a root shell (`sudo -i`).

::: {.screenshot id="fig-24-01"}
**Figure 24.1 —** Container 201 (ct-files01) resources showing the root disk and the mp0 bind mount.
*Capture:* Proxmox web interface, Datacenter › pve01 › 201 (ct-files01) › Resources, showing Root Disk local-lvm 8G and Mount Point (mp0) /tank/shared,mp=/srv/samba/shared. Hide nothing sensitive.
:::

First confirm the data mount point is present and has space:

```bash
findmnt /srv/samba/shared
df -h /srv/samba/shared
```

If `findmnt` prints nothing, stop and revisit Chapter 18; creating shares on the container's small root filesystem would fill it quickly.

Update the package lists and install Samba plus the client tools you will use for testing:

```bash
apt update
apt install samba smbclient cifs-utils
```

The `samba` package pulls in `smbd`, the file-sharing daemon. Check that it is running:

```bash
systemctl status smbd --no-pager
```

Debian also installs `nmbd`, which provides the old NetBIOS name service used by SMB 1-era network browsing. HT Lab does not need it, because clients will connect by IP address or DNS name. You will disable it in the configuration and stop the service shortly.

## 24.6 Writing smb.conf

Samba's configuration lives in `/etc/samba/smb.conf`. The Debian default file is long and full of commented examples. Keep it as a reference and start with a clean file:

```bash
cp /etc/samba/smb.conf /etc/samba/smb.conf.debian-default
```

### 24.6.1 The [global] section

Create `/etc/samba/smb.conf` with your preferred editor (`nano /etc/samba/smb.conf`) and begin with the global settings:

```ini
[global]
   workgroup = WORKGROUP
   server string = HT Lab file server (ct-files01)
   server role = standalone server

   # Modern protocols only: no SMB1
   server min protocol = SMB2_10
   disable netbios = yes
   smb ports = 445

   # Who may talk to this server at all
   hosts allow = 127.0.0.1 192.168.10.0/24 10.10.10.0/24
   hosts deny = 0.0.0.0/0

   # Users are local accounts with Samba passwords
   security = user
   passdb backend = tdbsam
   map to guest = never

   # No printers on this server
   load printers = no
   printing = bsd
   printcap name = /dev/null
   disable spoolss = yes

   # Logging
   log file = /var/log/samba/log.%m
   max log size = 1000
   logging = file
```

Here is what the important lines do:

- **`server role = standalone server`** — this server keeps its own user database; it is not joined to a Windows domain.
- **`server min protocol = SMB2_10`** — refuses SMB 1 and the earliest SMB 2.0 dialect. Every supported Windows, macOS and Linux client speaks SMB 2.1 or later. If every client in your lab is Windows 10/11, macOS or a current Linux, you may raise this to `SMB3`.
- **`disable netbios = yes`** and **`smb ports = 445`** — turn off the legacy NetBIOS name service and listen only on TCP port 445, the modern SMB port.
- **`hosts allow`** — only the HT Lab network (192.168.10.0/24), the WireGuard VPN subnet (10.10.10.0/24) and the container itself may connect. `hosts deny = 0.0.0.0/0` makes the default explicit. Note that if ct-wg01 masquerades VPN traffic (Chapter 23), VPN clients will appear as 192.168.10.203, which is already covered by the LAN range.
- **`map to guest = never`** — a mistyped password is rejected rather than silently turned into anonymous guest access.
- The printing lines stop Samba from trying to share printers, which avoids noisy log messages in a container with no print system.

### 24.6.2 The share sections

Add the three shares beneath `[global]`:

```ini
[shared]
   comment = HT Lab shared files
   path = /srv/samba/shared
   valid users = @htstaff
   read only = no
   force group = htstaff
   create mask = 0660
   directory mask = 2770
   hide unreadable = yes

[finance]
   comment = Finance (restricted)
   path = /srv/samba/shared/finance
   valid users = @htfinance
   read only = no
   force group = htfinance
   create mask = 0660
   directory mask = 2770

[public]
   comment = Read-only documents
   path = /srv/samba/public
   valid users = @htstaff htadmin
   read only = yes
   write list = htadmin
   force group = htstaff
   create mask = 0664
   directory mask = 2775
```

Points to notice:

- **`valid users = @htstaff`** — the `@` means "members of this Linux group". Anyone else is refused at connection time.
- **`finance` lives inside the `shared` tree** so that it sits on the same bind-mounted ZFS dataset (`tank/shared`) and is protected by the same host-side backups (Section 24.12). Its directory will have permissions that exclude non-finance staff, and **`hide unreadable = yes`** on `[shared]` hides it from people who cannot open it, so they are not confronted with a folder that always says "Access denied".
- **`public`** is read-only for everyone, except that `write list = htadmin` lets the administrator publish documents. It sits on the container's root filesystem (`/srv/samba/public`) because it is small; move it under `/srv/samba/shared` if you expect it to grow. Because it is on the root filesystem, it *is* included in ordinary container backups.

::: note
**Why no anonymous "guest" share?** Current Windows 11 Pro releases block "insecure guest logons" to SMB servers by default, and Microsoft recommends leaving that protection on. A share that requires a normal account but is read-only gives the same convenience without weakening clients.
:::

A complete, commented version of this file is provided in the companion resources as `06_Companion_Resources/examples/samba/smb.conf.example`.

### 24.6.3 Checking the file with testparm

`testparm` reads `smb.conf`, reports syntax errors and prints the effective configuration:

```bash
testparm
```

```text
Example output (illustrative — your values will differ)
Load smb config files from /etc/samba/smb.conf
Loaded services file OK.
Weak crypto is allowed by GnuTLS (e.g. NTLM as a compatibility fallback)

Server role: ROLE_STANDALONE

Press enter to see a dump of your service definitions
```

"Loaded services file OK" is what you are looking for. Any line beginning `Unknown parameter` or `Invalid` means a typing mistake; fix it before going further. Use `testparm -s` to print the effective configuration without waiting for Enter, which is handy when comparing settings.

## 24.7 Creating groups, users and directories

### 24.7.1 Groups and users

The general group `htstaff` (GID 3001) was created in Chapter 18, when you prepared the bind mount. Confirm it exists, then create the finance group with the next fixed GID:

```bash
getent group htstaff
groupadd --gid 3002 htfinance
```

If `getent` prints nothing, create the group now with `groupadd --gid 3001 htstaff` — the GID must be 3001 to match the host ownership `100000:103001` you set on `/tank/shared`.

Create the office users. They need Linux accounts so that Samba can act as them, but they never log in to a shell, so give them no home directory and a non-login shell:

```bash
useradd --uid 2001 --gid htstaff --no-create-home \
  --shell /usr/sbin/nologin amira
useradd --uid 2002 --gid htstaff --groups htfinance \
  --no-create-home --shell /usr/sbin/nologin ben
usermod -aG htstaff htadmin   # already done in Chapter 18
```

Samba keeps its own password database, separate from `/etc/shadow`. Give each user a Samba password with `smbpasswd -a`, which prompts twice:

```bash
smbpasswd -a amira
smbpasswd -a ben
smbpasswd -a htadmin
```

Choose strong, unique passwords and record them in your password manager — never in the runbook. List the Samba users to confirm:

```bash
pdbedit -L
```

```text
Example output (illustrative — your values will differ)
amira:2001:
ben:2002:
htadmin:1000:
```

::: tip
To stop someone using the file server without deleting their account, disable the Samba entry with `smbpasswd -d amira`; re-enable it later with `smbpasswd -e amira`.
:::

### 24.7.2 Directories and permissions

Now prepare the directories. The share root should already belong to `root` and the `htstaff` group with mode 2770, because you set host ownership in Chapter 18; the first two commands below simply make sure. The setgid bit means everything created inside inherits the group:

```bash
chown root:htstaff /srv/samba/shared
chmod 2770 /srv/samba/shared

mkdir -p /srv/samba/shared/finance
chown root:htfinance /srv/samba/shared/finance
chmod 2770 /srv/samba/shared/finance

mkdir -p /srv/samba/public
chown htadmin:htstaff /srv/samba/public
chmod 2775 /srv/samba/public
```

Check the result:

```bash
ls -ld /srv/samba/shared /srv/samba/shared/finance /srv/samba/public
```

```text
Example output (illustrative — your values will differ)
drwxrws--- 3 root    htstaff   4096 ... /srv/samba/shared
drwxrws--- 2 root    htfinance 4096 ... /srv/samba/shared/finance
drwxrwsr-x 2 htadmin htstaff   4096 ... /srv/samba/public
```

The lowercase `s` in the group execute position is the setgid bit.

Work through what this means for each user. Amira is in `htstaff`, so she can open `shared`; she is not in `htfinance`, so Samba refuses `finance` at connection time, and the Linux permissions (`2770`, group `htfinance`) would block her even if the share rule were missing — two layers of protection. Ben is in both groups, so he can use both shares. In `public`, Samba's `read only = yes` blocks Amira and Ben from writing even though the directory is group-writable; only `htadmin`, on the `write list`, gets through both gates.

### 24.7.3 Applying the configuration

Restart Samba to load the new configuration, and stop the NetBIOS daemon you no longer need:

```bash
systemctl restart smbd
systemctl disable --now nmbd
```

Confirm Samba is listening only on port 445:

```bash
ss -tlnp | grep smbd
```

## 24.8 Connecting from Windows

On the admin PC or the Windows 11 VM (vm-win11, 192.168.10.101), open File Explorer and type the following into the address bar:

```text
\\192.168.10.201\shared
```

Windows asks for credentials. Enter `amira` (or `ct-files01\amira` if Windows tries to add its own domain) and her Samba password. The share opens; create a test document to prove you can write.

::: {.screenshot id="fig-24-02"}
**Figure 24.2 —** Windows 11 File Explorer credential prompt when opening \\\\192.168.10.201\\shared.
*Capture:* Windows 11 "Enter network credentials" dialog with user name field showing amira; password field empty.
:::

To make the share appear as a drive letter, right-click **This PC**, choose **Map network drive**, pick a letter such as `S:`, enter `\\192.168.10.201\shared`, tick **Reconnect at sign-in** and **Connect using different credentials**, then supply the Samba account.

::: {.screenshot id="fig-24-03"}
**Figure 24.3 —** Map Network Drive dialog configured for the HT Lab shared folder.
*Capture:* Windows 11 Map Network Drive dialog: Drive S:, Folder \\\\192.168.10.201\\shared, both checkboxes ticked.
:::

The equivalent command in PowerShell or Command Prompt is:

```powershell
net use S: \\192.168.10.201\shared /user:amira /persistent:yes
```

Windows prompts for the password. Use `net use` with no arguments to list mapped drives, and `net use S: /delete` to remove one.

::: tip
Once you add an internal DNS record `files.htlab.internal → 192.168.10.201` on the router (Chapter 19), you can use `\\files.htlab.internal\shared` instead of the IP address. Using a name means that if the server ever moves, only the DNS record changes.
:::

Windows caches the credentials it used for a server for the session. If you test as Amira and then want to test as Ben, disconnect first (`net use * /delete`) or sign out, otherwise Windows quietly reuses Amira's identity and you will be puzzled why Ben cannot see `finance`.

## 24.9 Connecting from Linux

From vm-debian01 (192.168.10.100) or any Linux machine, install the client tools (`apt install smbclient cifs-utils`) and list the shares that Amira can see:

```bash
smbclient -L //192.168.10.201 -U amira
```

```text
Example output (illustrative — your values will differ)
	Sharename       Type      Comment
	---------       ----      -------
	shared          Disk      HT Lab shared files
	finance         Disk      Finance (restricted)
	public          Disk      Read-only documents
	IPC$            IPC       IPC Service (HT Lab file server ...)
SMB1 disabled -- no workgroup available
```

The list shows every share, including `finance`; *listing* is not the same as *access*. Open an interactive session to test access:

```bash
smbclient //192.168.10.201/finance -U amira
```

Amira receives `NT_STATUS_ACCESS_DENIED`, which is exactly what you want. Ben, by contrast, gets an `smb: \>` prompt where `ls`, `put` and `get` work much like an FTP client.

For everyday use you will want the share mounted like a local folder. Store credentials in a root-only file rather than on the command line, where they would be visible in the process list and shell history:

```bash
install -m 600 /dev/null /root/.smb-ben
nano /root/.smb-ben
```

with content:

```ini
username=ben
password=<STRONG-PASSWORD>
```

Then mount:

```bash
mkdir -p /mnt/finance
mount -t cifs //192.168.10.201/finance /mnt/finance \
  -o credentials=/root/.smb-ben,vers=3.1.1,uid=htadmin,gid=htadmin
```

The `uid` and `gid` options control how the files *appear* on the client; access on the server is still decided by Ben's identity. To mount at boot, add a line to `/etc/fstab` with the same options plus `_netdev,nofail`, so the client does not hang at boot if ct-files01 is down.

## 24.10 What the host sees: unprivileged ID mapping

ct-files01 is an *unprivileged* container. As you learned in Chapter 18 (see Figure 24.4), its user and group IDs are shifted by 100000 when they reach the host. Root inside the container (UID 0) is UID 100000 on pve01; Amira (UID 2001) is UID 102001; the `htfinance` group (GID 3002) is GID 103002.

![Figure 24.4 — Unprivileged container UID/GID mapping and bind-mount ownership](../../05_Diagrams/svg/d24-lxc-uid-mapping.svg){#fig-24-04}

On pve01, look at the files behind mp0 — the bind-mounted host directory `/tank/shared`. Use `ls -ln` to show numbers rather than names:

```bash
ls -ldn /tank/shared
ls -ln /tank/shared/
```

```text
Example output (illustrative — your values will differ)
drwxrws--- 3 100000 103001 4 ... /tank/shared
drwxrws--- 2 100000 103002 2 ... finance
-rw-rw---- 1 102001 103001 0 ... minutes-2026-12.odt
```

The host has no users called `amira` or groups called `htfinance`, so it shows raw numbers. This has practical consequences:

- **Do not "fix" ownership on the host** with `chown` to host users. Doing so makes files unreadable inside the container. If you must set ownership from the host, add 100000 to the container IDs (for example `chown 102001:103001`).
- **Bind-mounted host directories must be pre-owned** by the shifted IDs, otherwise the container sees them as owned by `nobody` and cannot write. That is why Chapter 18 set `/tank/shared` to `100000:103001`.
- **Restores and migrations preserve numeric IDs**, which is why HT Lab fixed the UIDs and GIDs in Table 24.2. Chapter 34 relies on this when moving ct-files01 between hosts.

## 24.11 Access control in depth

You now have three layers of access control, from the outside in:

1. **Proxmox firewall** (Chapter 22). ct-files01's firewall allows SMB only from the LAN (`lan_net`, 192.168.10.0/24) and the VPN (`vpn_net`, 10.10.10.0/24) and drops everything else. This stops unwanted traffic before it reaches Samba.
2. **Samba host and user rules** — `hosts allow`, `valid users`, `read only` and `write list`.
3. **Linux permissions** — owner, group, mode bits and the setgid inheritance you configured.

You configured this in Chapter 22 by inserting the datacenter security groups `admin` (SSH and ping from `+management`) and `fileserver` (the SMB macro from `lan_net` and `vpn_net`) into CT 201's rule list. Check it now: select **201 (ct-files01) › Firewall** and confirm both groups are listed and enabled, that **Firewall › Options** shows the firewall enabled, and that the network device has its firewall checkbox ticked. If you skipped Chapter 22's exercise, use **Insert: Security Group** to add `admin` and then `fileserver`.

::: {.screenshot id="fig-24-05"}
**Figure 24.5 —** Proxmox firewall rules for ct-files01: security groups admin and fileserver.
*Capture:* 201 (ct-files01) › Firewall rules list showing the security-group entries admin and fileserver (both enabled), with Options showing Firewall Yes and Input Policy DROP.
:::

::: warning
**Firewall change.** Setting the container's input policy to DROP without an allow rule for SSH or the console path you use can lock you out of ct-files01 over the network. *Check first:* review the rule list and confirm an SSH rule from your management network exists. *Recover:* the Proxmox web console (Console tab) works regardless of the guest firewall; use it, or untick **Enable** under **Firewall › Options**, then correct the rules.
:::

The equivalent configuration file on the host is `/etc/pve/firewall/201.fw`, which refers to the groups defined in `/etc/pve/firewall/cluster.fw`:

```ini
[OPTIONS]
enable: 1
policy_in: DROP

[RULES]
GROUP admin
GROUP fileserver
```

The `fileserver` group's SMB macro covers TCP 445 (and the legacy NetBIOS ports, which Samba no longer listens on here). Run `pve-firewall compile` on pve01 if you want to see the rules that result.

Never forward port 445 from your router to the internet. SMB was not designed to be exposed publicly and is a favourite target of automated attacks. Remote users reach the file server through WireGuard instead.

## 24.12 Backup planning for the file server

The data in `shared` and `finance` is probably the most irreplaceable data in HT Lab. Plan its protection now, even though you will implement the backups in Part Seven:

- **The share data is *not* in the container backup.** mp0 is a bind mount of the host dataset `/tank/shared`, and vzdump never includes bind mounts — the `backup=1` option has no effect on them, and the backup log notes that the mount point was excluded (Chapter 18). A container backup of CT 201 contains the operating system, Samba configuration, password database and the small `public` share, but **not** `shared` or `finance`. Until Part Seven is in place, treat the share data as unprotected.
- **Two separate protections are therefore needed.** The container itself is backed up like every other guest: daily to Proxmox Backup Server and weekly to nas01 (Chapter 30). The data in `/tank/shared` is protected on the host: ZFS snapshots of the `tank/shared` dataset for quick "undo" and a file-level backup to pbs01 with `proxmox-backup-client` (both set up in Section 32.13; Chapter 31 shows why container backups miss the share), giving an independent copy on another machine, with an off-site copy as the third.
- **File-level recovery.** ZFS snapshots and Proxmox Backup Server file-level backups both let you restore individual files, which is the commonest file-server request ("I deleted a spreadsheet yesterday").
- **Document the split.** Record in CT 201's **Notes** (as Chapter 18 suggested) and in your runbook that the share data lives in `/tank/shared` on pve01 and how it is backed up. Whoever restores CT 201 must know the data is not inside it.
- **Size and growth.** Watch the share usage (`df -h /srv/samba/shared` inside the container, or `zfs list tank/shared` on pve01). A full share makes Samba return confusing errors to Windows clients.
- **Configuration.** `/etc/samba/smb.conf` and the Samba password database (`/var/lib/samba/private/passdb.tdb`) live on the root filesystem and are included in every container backup. Keep a copy of `smb.conf` in your documentation too.

::: production
**Lab versus production.** For a real office, schedule frequent ZFS snapshots of `tank/shared` (Chapter 11), consider Samba's `vfs_shadow_copy2` module so that users can restore previous versions from Windows Explorer, and plan for central identity (for example an Active Directory domain) once you have more than a handful of users.
:::

## 24.13 Security and safety considerations

- **No SMB 1, no guest access, no internet exposure.** These three rules remove the most common file-server attack paths.
- **Strong, unique Samba passwords.** Samba passwords are separate from Linux passwords; make sure departing users are disabled (`smbpasswd -d`) and removed from groups promptly.
- **Least privilege.** Put users only in the groups they need. Review membership with `getent group htstaff htfinance`.
- **Keep the container updated.** Samba receives regular security fixes; run `apt update && apt full-upgrade` as part of the routine in Chapter 39.
- **Logs.** Per-client logs are in `/var/log/samba/`. Raise `log level` temporarily (for example `log level = 2`) when troubleshooting, then return it to the default.
- **Ransomware awareness.** A user's infected Windows PC can encrypt everything that user can write to. Good backups (Part Seven), restricted write access and the read-only `public` share all limit the damage.

## 24.14 Common mistakes

- **Creating the Linux user but forgetting `smbpasswd -a`.** The user exists but cannot log in to Samba.
- **Adding users to a group while they are connected.** Group membership is read at connection time; disconnect and reconnect (or restart the client) for changes to take effect.
- **Forgetting the setgid bit**, so new files get the creator's primary group and colleagues cannot open them.
- **Running `chmod -R 777` to "fix" access.** This removes all protection and still does not repair group ownership. Fix groups and setgid instead.
- **Changing ownership from the host without the 100000 offset**, leaving files owned by `nobody` inside the container.
- **Using `groupadd staff` on Debian** and hitting the existing system group.
- **Expecting the Windows "Network" browser to show the server.** With NetBIOS disabled, connect by `\\IP` or DNS name instead.

## 24.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `NT_STATUS_LOGON_FAILURE` | No Samba password, wrong password or disabled account | `pdbedit -L`; reset with `smbpasswd -a user`; `smbpasswd -e user` |
| `NT_STATUS_ACCESS_DENIED` on connect | User not in `valid users` group, or `hosts allow` excludes client | `id user`; check client IP; `testparm -s` |
| Can connect but cannot write | Share is `read only`, or Linux permissions deny | Check share; `ls -ld` the directory; check group and mode |
| Colleagues cannot open each other's files | Missing setgid bit or `force group` | `chmod g+s` on directories; add `force group`; fix existing files with `chgrp -R` |
| Windows: "You can't access this shared folder because your organisation's security policies block unauthenticated guest access" | A guest mapping was attempted | Use a named account; keep `map to guest = never` |
| Connection times out | Proxmox firewall or `smbd` not running | `systemctl status smbd`; check 201 firewall rules and log |
| Files show as `nobody:nogroup` inside CT | Bind mount owned by unshifted host IDs | Re-own on host with 100000 offset (Section 24.10) |

Table 24.3 — Samba troubleshooting

`smbstatus` (run in the container) shows who is connected, from where, which shares they have open and which files are locked — the first command to run when a user reports a problem.

::: {.screenshot id="fig-24-06"}
**Figure 24.6 —** `smbstatus` output in the ct-files01 console showing connected users and open shares.
*Capture:* Proxmox console for CT 201 after Amira and Ben connect from two clients; run `smbstatus`. Blur client host names if they are real.
:::

## 24.16 Practical exercise — the HT Lab office shares

1. Install Samba in ct-files01 and create the `[global]`, `[shared]`, `[finance]` and `[public]` sections exactly as in Section 24.6.
2. Create the groups and users from Table 24.2 and give each a Samba password.
3. Set ownership and permissions on the three directories.
4. From vm-win11, map `S:` to `shared` as Amira and create a document. Confirm you cannot open `finance`.
5. Disconnect, then map `F:` to `finance` as Ben. Create a spreadsheet.
6. From vm-debian01, mount `finance` as Ben with a credentials file. Confirm the spreadsheet from step 5 is visible.
7. As Ben, try to create a file in `public` with `smbclient`. It must fail. As `htadmin`, it must succeed.
8. On pve01, list the files in `/tank/shared` with `ls -ln` and identify Amira's and Ben's files by their shifted UIDs.
9. Confirm CT 201's firewall contains the `admin` and `fileserver` security groups (Chapter 22) and that access still works from the LAN.
10. Add a short page to your HT Lab documentation listing the shares, groups, and who to ask for access.

## 24.17 Verification checklist

- [ ] `testparm` reports "Loaded services file OK" with no unknown parameters.
- [ ] `smbd` is active; `nmbd` is disabled; `ss` shows only port 445.
- [ ] SMB 1 is refused (`server min protocol` set to SMB2_10 or higher).
- [ ] Amira can read and write `shared` but cannot open `finance`.
- [ ] Ben can read and write both `shared` and `finance`.
- [ ] Only `htadmin` can write to `public`.
- [ ] New files in `finance` belong to group `htfinance` with mode `0660`.
- [ ] Proxmox firewall on CT 201 uses the `admin` and `fileserver` groups, so SMB is allowed only from the LAN and VPN subnets.
- [ ] CT 201's Notes and your runbook record that the share data in `/tank/shared` is outside container backups and needs host-side protection (Chapters 31–32).
- [ ] Port 445 is *not* forwarded on the router.

## 24.18 Chapter summary

You turned ct-files01 into a Samba file server with three shares that reflect real office needs: a general area, a restricted finance area and a read-only area. You learned that Samba and Linux permissions act as two gates and that a user gets only what both allow; that setgid directories and `force group` keep group ownership consistent; and that `create mask` and `directory mask` control the permissions of new items. You connected from Windows and Linux, restricted access with `valid users`, `hosts allow` and the Proxmox firewall, and saw how unprivileged ID mapping makes container users appear as shifted numeric IDs on pve01. Finally, you planned the backups that Part Seven will implement. In the next chapter you build the Docker host that will run HT Lab's web services.

## 24.19 Review questions

1. Why is SMB 1 disabled, and which `smb.conf` setting enforces this in HT Lab?
2. A user is in `valid users` for a share marked `read only = no`, but the directory's Linux permissions are `0750` owned by another user and group. Can the user write? Explain.
3. What does the setgid bit on a directory do, and why does it matter on a shared folder?
4. What is the difference between `create mask` and `directory mask`?
5. Why must you run `smbpasswd -a` even after creating a Linux user?
6. Amira's file has UID 2001 inside ct-files01. What UID does pve01 show, and why?
7. Why does HT Lab use a group called `htstaff` rather than `staff`?
8. Name three independent layers that restrict who can reach the `finance` share.
9. Why should you never forward TCP port 445 from the router, and how should remote staff reach the file server instead?
10. Why is the data in the `shared` and `finance` shares *not* included in a vzdump backup of container 201, and how will HT Lab protect it instead?
