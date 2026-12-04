# Chapter 17 — Creating and Managing LXC Containers {#ch17}

With the concepts from Chapter 16 in place, you will now build HT Lab's first container: **ct-debian01**, an unprivileged Debian 13 container with ID 200, 1 vCPU, 512 MB of memory and an 8 GB root disk on `local-lvm`, at the fixed address 192.168.10.200. You will download the template, walk through the Create CT wizard, log in, create the `htadmin` user with working `sudo`, install packages, monitor the container's resources, clone it, and then manage everything from the command line with `pct`.

The same procedure creates every other HT Lab container: ct-files01 (Chapter 18), ct-wg01 (Chapter 23) and ct-db01 (Chapter 28). A companion script that automates it, with safety checks, is described at the end of the chapter.

## 17.1 Learning objectives

By the end of this chapter you will be able to:

- Download a container template with the web interface and with `pveam`.
- Create an unprivileged container with the Create CT wizard and explain every setting.
- Configure a static IP address, DNS and SSH access.
- Create an administrative user and fix "is not in the sudoers file" errors.
- Monitor a container's CPU, memory, swap, disk and network usage.
- Clone a container and convert one into a template.
- Use `pct list`, `status`, `start`, `stop`, `enter`, `exec`, `config`, `set`, `clone` and `create`.

**Prerequisites**

- Chapter 16 (container concepts, unprivileged containers).
- `local` storage with the *Container template* content type and `local-lvm` with *Container* content (Chapter 10).
- About 9 GB free in `local-lvm`.
- Your SSH public key on admin-pc (`~/.ssh/id_ed25519.pub`, created in Chapter 15).

## 17.2 Downloading the Debian 13 template

### 17.2.1 In the web interface

1. Select **local (pve01)** in the resource tree and open **CT Templates**.
2. Click **Templates**. A list of available templates appears, grouped into sections such as *system* (plain distributions) and *turnkeylinux* (application appliances).
3. Type `debian-13` in the search box, select **debian-13-standard**, and click **Download**.
4. Wait for `TASK OK` in the task log.

::: {.screenshot id="fig-17-01"}
**Figure 17.1 —** Template list filtered to "debian-13" with debian-13-standard selected.
*Capture:* local (pve01) → CT Templates → Templates dialog, section system, debian-13-standard row highlighted, Download button visible.
:::

### 17.2.2 With pveam

The Proxmox VE Appliance Manager, `pveam`, does the same from the shell:

```bash
pveam update
pveam available --section system | grep debian-13
pveam download local debian-13-standard_13.1-2_amd64.tar.zst
pveam list local
```

Template file names follow the pattern `<distribution>-<release>-<variant>_<version>-<build>_<architecture>.tar.zst`. The version shown above (`13.1-2`) was current when this book was written; use whatever version `pveam available` lists. Wherever this chapter shows the file name, substitute your own. On disk, templates in `local` live in `/var/lib/vz/template/cache/`, and Proxmox VE refers to them by volume ID, such as `local:vztmpl/debian-13-standard_13.1-2_amd64.tar.zst`.

## 17.3 The Create CT wizard

Click **Create CT** at the top right. Tick **Advanced** to see every option.

### 17.3.1 General

| Field | HT Lab value | Notes |
|---|---|---|
| Node | pve01 | |
| CT ID | 200 | HT Lab containers use 200–299 |
| Hostname | ct-debian01 | Becomes the container's hostname |
| Unprivileged container | Ticked | Default; never untick it in HT Lab |
| Nesting | Ticked | Default for unprivileged containers in current versions |
| Resource Pool | (empty) | |
| Password | `<STRONG-PASSWORD>` | Root password inside the container |
| SSH public key | Your `id_ed25519.pub` | Installed for root |

Table 17.1 — General tab for ct-debian01

The root password and key you enter here are for **root inside the container**, which (because the container is unprivileged) is not root on pve01. You will create `htadmin` for daily use shortly; the root password remains for console access.

::: {.screenshot id="fig-17-02"}
**Figure 17.2 —** Create CT General tab with Unprivileged container and Nesting ticked.
*Capture:* Create CT → General tab, Advanced ticked: Node pve01, CT ID 200, Hostname ct-debian01, Unprivileged container ticked, Nesting ticked, password fields masked, SSH public key loaded.
:::

### 17.3.2 Template

Select storage **local** and the template **debian-13-standard_…_amd64.tar.zst**.

### 17.3.3 Disks

The first disk is the **root disk** (rootfs), which holds the container's entire file system.

- **Storage** local-lvm
- **Disk size (GiB)** 8

On `local-lvm` the root disk is a thin-provisioned logical volume formatted with ext4. On ZFS storage it would be a ZFS dataset instead. You can add further mount points here, but Chapter 18 covers those in detail, so leave the root disk only for now.

### 17.3.4 CPU

**Cores** 1. A container's cores setting limits how many of the host's CPUs it may use at once. Under **Advanced**, **CPU limit** caps total CPU time (for example 0.5 = half a core) and **CPU units** sets relative priority when CPUs are busy. Leave both at their defaults.

### 17.3.5 Memory

- **Memory (MiB)** 512
- **Swap (MiB)** 512

Memory is a hard limit enforced by cgroups: if processes in the container need more, the kernel's out-of-memory (OOM) handler kills one of them inside the container. Swap lets the container page out under pressure; it uses the host's swap space if the host has any. If pve01 has no swap, the container's swap setting has no practical effect.

### 17.3.6 Network

| Field | Value |
|---|---|
| Name | eth0 |
| MAC address | auto |
| Bridge | vmbr0 |
| VLAN Tag | (none) |
| Firewall | Ticked |
| IPv4 | Static |
| IPv4/CIDR | 192.168.10.200/24 |
| Gateway (IPv4) | 192.168.10.1 |
| IPv6 | Static, empty (or SLAAC if your network uses IPv6) |

Table 17.2 — Network settings for ct-debian01

Unlike a VM, a container's IP address is configured **by Proxmox VE** and written into the container's network configuration at start. You do not set it inside the container; changes made inside are overwritten.

::: {.screenshot id="fig-17-03"}
**Figure 17.3 —** Create CT Network tab with static IPv4 192.168.10.200/24 and gateway 192.168.10.1.
*Capture:* Create CT → Network tab: Name eth0, Bridge vmbr0, Firewall ticked, IPv4 Static, IPv4/CIDR 192.168.10.200/24, Gateway 192.168.10.1.
:::

### 17.3.7 DNS

- **DNS domain** `htlab.internal`
- **DNS servers** `192.168.10.1`

If you leave these empty, the container uses pve01's own DNS settings.

### 17.3.8 Confirm

Review the summary. Tick **Start after created** and click **Finish**. Creation takes a few seconds while the template is unpacked.

Then open the container's **Options** and set **Start at boot** to Yes, with **Start/Shutdown order** 2. Because ct-debian01 is a learning container, you may prefer to leave it off; production-style containers such as ct-db01 and ct-wg01 use order 1 later.

::: {.screenshot id="fig-17-04"}
**Figure 17.4 —** ct-debian01 Summary panel showing status running, CPU, memory, swap and bootdisk usage.
*Capture:* CT 200 → Summary with status running, 1 CPU, memory usage around tens of MiB of 512 MiB, swap, bootdisk 8 GiB, graphs visible.
:::

## 17.4 First login and basic configuration

### 17.4.1 Console, pct enter and SSH

There are three ways in:

- **Console** in the web interface — log in as `root` with the password you set.
- **`pct enter 200`** from the pve01 shell — gives a root shell inside the container directly, with no password. This is powerful; only administrators of pve01 can do it.
- **SSH** — from admin-pc, `ssh root@192.168.10.200` works with the key you supplied, because Debian's default SSH configuration allows root logins with keys but not with passwords.

Check the basics from inside the container:

```bash
hostname
ip -brief address
cat /etc/os-release | head -n 3
uname -r
```

`uname -r` prints the **Proxmox VE host's kernel version**, not a Debian 13 kernel — compare it with the value you noted in Chapter 16. This is the shared kernel in action.

### 17.4.2 Updates, time zone and locale

```bash
apt update
apt full-upgrade
```

The container's clock always comes from the host; only the time zone is per container. Set it to match HT Lab:

```bash
timedatectl set-timezone Europe/London
```

Alternatively, from pve01, `pct set 200 --timezone host` makes the container follow pve01's time zone.

If `apt` or other programs print warnings about the locale (for example `LC_ALL` or `en_GB.UTF-8` not being available), install the locale:

```bash
apt install locales
dpkg-reconfigure locales
```

Choose `en_GB.UTF-8 UTF-8` and set it as the default.

## 17.5 Creating htadmin and setting up sudo

The standard Debian template is minimal and may not include `sudo`. As root inside the container:

```bash
apt install sudo
adduser htadmin
usermod -aG sudo htadmin
```

`adduser` prompts for a password (use `<STRONG-PASSWORD>`) and optional details. `usermod -aG sudo htadmin` adds the user to the `sudo` group, which Debian's `/etc/sudoers` already permits to run any command. The `-a` (append) flag is essential: without it, `-G` *replaces* the user's supplementary groups.

Give htadmin your SSH key:

```bash
install -d -m 700 -o htadmin -g htadmin /home/htadmin/.ssh
cp /root/.ssh/authorized_keys /home/htadmin/.ssh/authorized_keys
chown htadmin:htadmin /home/htadmin/.ssh/authorized_keys
chmod 600 /home/htadmin/.ssh/authorized_keys
```

From admin-pc, `ssh htadmin@192.168.10.200`, then test:

```bash
sudo whoami
```

It should print `root` after asking for htadmin's password.

### 17.5.1 Fixing "htadmin is not in the sudoers file"

If you see

```text
htadmin is not in the sudoers file.
```

then the account is not in the `sudo` group, or the group membership has not taken effect yet. Fix it:

1. Check membership: `id htadmin`. If `sudo` is not listed, become root — with `su -` (enter the container's root password) or with `pct enter 200` from pve01 — and run `usermod -aG sudo htadmin`.
2. **Log out completely and log in again.** Group membership is read at login; an existing session keeps the old groups.
3. If `sudo` itself is "command not found", install it as root with `apt install sudo`.

Do not edit `/etc/sudoers` directly to fix this; if you must change sudo rules, use `visudo`, which checks the syntax before saving. A syntax error in `/etc/sudoers` can lock everyone out of `sudo` — in a container, `pct enter` is your recovery route.

### 17.5.2 Tightening SSH

Once key-based login as htadmin works, disable root SSH logins and password authentication by creating a drop-in file:

```bash
sudo tee /etc/ssh/sshd_config.d/10-htlab.conf >/dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
EOF
sudo sshd -t && sudo systemctl reload ssh
```

`sshd -t` checks the configuration first; the reload runs only if the check passes. Keep your current session open and test a new login in a second terminal before closing it.

::: warning
**Lock-out risk.** Disabling password authentication before your key works will lock you out of SSH. Check first: confirm `ssh htadmin@192.168.10.200` logs in with your key in a new terminal. Recovery: use `pct enter 200` from pve01 and remove `/etc/ssh/sshd_config.d/10-htlab.conf`.
:::

## 17.6 Installing packages

Install a few tools you will use throughout the book:

```bash
sudo apt install curl ca-certificates htop vim-tiny
```

Inside an unprivileged container most packages install normally. Packages that try to load kernel modules or change kernel settings for the whole system (for example some firewall tools changing `sysctl` values) may print warnings; that is the shared kernel limiting them, as Chapter 16 explained.

## 17.7 Monitoring container resources

The container's **Summary** panel shows live and historical graphs for CPU, memory, swap, network traffic and disk I/O. Choose the time range (hour, day, week, month, year) from the drop-down menu. Because there is no guest kernel, Proxmox VE sees exactly what the container uses — memory figures for containers are accurate without any agent.

From pve01:

```bash
pct status 200 --verbose
pct exec 200 -- df -h /
pct exec 200 -- free -m
```

Inside the container, `htop` shows only the container's processes, and its memory total reflects the 512 MiB limit.

Example output of `pct exec 200 -- free -m` (illustrative — your values will differ):

```text
               total        used        free      shared  buff/cache   available
Mem:             512          38         440           0          33         473
Swap:            512           0         512
```

If a container repeatedly hits its memory limit, the OOM handler kills processes inside it and you will see messages in the host's kernel log (`journalctl -k` on pve01). Raise the limit with `pct set 200 --memory 1024` — memory and swap changes apply immediately to a running container.

## 17.8 Cloning containers and container templates

### 17.8.1 Cloning

To clone ct-debian01, **shut it down first** unless its storage supports snapshots (both `local-lvm` and `tank-zfs` do, but a stopped clone source is still the clearest approach for beginners). Right-click the container, choose **Clone**, enter a new ID (for example 210) and hostname, and choose **Full Clone**.

```bash
pct shutdown 200
pct clone 200 210 --hostname ct-test210 --full 1 --storage local-lvm
pct set 210 --net0 name=eth0,bridge=vmbr0,firewall=1,\
ip=192.168.10.210/24,gw=192.168.10.1
pct start 200
pct start 210
```

The clone copies the network settings too, so you **must change its IP address** before starting it, as shown, or it will clash with ct-debian01. Its MAC address is regenerated automatically. Inside the clone, SSH host keys are identical to the source; regenerate them if the clone is long-lived:

```bash
pct exec 210 -- bash -c \
  'rm /etc/ssh/ssh_host_* && dpkg-reconfigure openssh-server'
```

### 17.8.2 Container templates

Just as with VMs (Chapter 15), you can convert a prepared container into a template with **More → Convert to template** or `pct template <ID>`, and then clone from it. This is useful once you have a Debian container with htadmin, sudo and your preferred packages ready.

## 17.9 Container options worth knowing

Open ct-debian01's **Options** panel. Most entries mirror the VM options from Chapter 15, but a few are specific to containers:

| Option | What it does | HT Lab setting |
|---|---|---|
| Start at boot / Start/Shutdown order | As for VMs | Yes, order 2 (or off for a learning CT) |
| OS Type | Controls distribution-specific setup at start | debian |
| Architecture | Must match the template | amd64 |
| Console mode | `tty` (default), `console` or `shell` | Default |
| TTY count | Number of virtual terminals | Default (2) |
| Protection | Prevents removal of the container and its disks | Yes for important containers |
| Unprivileged container | Read-only after creation | Yes |
| Features | Nesting, keyctl, FUSE, NFS/SMB mounting and others | Nesting only |

Table 17.3 — Container options

**Protection** is worth enabling on every container that holds real data. With it set, `pct destroy` and the **Remove** button refuse to act until you clear the flag — a cheap safeguard against deleting the wrong ID:

```bash
pct set 200 --protection 1
```

**Features** are the switches that relax the default restrictions. Nesting is the only one HT Lab needs. Others, such as allowing NFS or SMB mounts inside the container, are available only for privileged containers or carry security trade-offs; leave them off and mount network storage on the host instead (Chapter 18).

The **Unprivileged container** setting cannot be changed on an existing container from the Options panel. Converting between privileged and unprivileged requires a backup and a restore with the opposite setting, which re-maps the ownership of every file.

## 17.10 Container snapshots and a word on backups

Containers on `local-lvm` and `tank-zfs` support snapshots, just like VMs. There is no RAM state for containers: a container snapshot captures its volumes only.

```bash
pct snapshot 200 before-change --description "Before SSH hardening"
pct listsnapshot 200
```

::: warning
**Destructive operation.** Rolling back discards every change made since the snapshot. Check first: `pct listsnapshot 200` and confirm the name; copy out anything you need from the current state. Recovery: none for discarded changes unless you have a backup.
:::

```bash
pct rollback 200 before-change
pct delsnapshot 200 before-change
```

As with VMs (Section 15.5), a snapshot lives on the same storage as the container and is not a backup. Part Seven sets up real backups; until then, take a snapshot before any risky change and delete it once you are satisfied.

## 17.11 The pct command reference

| Command | Purpose |
|---|---|
| `pct list` | List all containers on this node with status and name |
| `pct status 200` | Show running/stopped; add `--verbose` for detail |
| `pct start 200` / `pct stop 200` | Start / hard-stop (like pulling the power) |
| `pct shutdown 200` | Clean shutdown via the container's init |
| `pct reboot 200` | Clean reboot |
| `pct enter 200` | Root shell inside the container |
| `pct exec 200 -- <cmd>` | Run one command inside |
| `pct config 200` | Print configuration |
| `pct set 200 --<option> <value>` | Change configuration |
| `pct clone 200 210 ...` | Clone |
| `pct snapshot 200 <name>` | Snapshot (on supporting storage) |
| `pct destroy 210` | Delete container and its volumes |
| `pct start 200 --debug` | Start with detailed LXC log output for troubleshooting |

Table 17.4 — Common pct commands

The configuration file is `/etc/pve/lxc/200.conf`. Read it with `pct config 200`:

Example output (illustrative — your values will differ):

```text
arch: amd64
cores: 1
features: nesting=1
hostname: ct-debian01
memory: 512
nameserver: 192.168.10.1
net0: name=eth0,bridge=vmbr0,firewall=1,gw=192.168.10.1,
  hwaddr=BC:24:11:AA:BB:CC,ip=192.168.10.200/24,type=veth
onboot: 1
ostype: debian
rootfs: local-lvm:vm-200-disk-0,size=8G
searchdomain: htlab.internal
startup: order=2
swap: 512
unprivileged: 1
```

(The `net0` line is shown wrapped for print; in the real file it is one line.)

::: warning
**Destructive operation.** `pct destroy` deletes a container and all its storage-backed volumes. Check first: `pct config 210` to confirm the hostname and that it is the clone, not ct-debian01. Recovery: only from a backup (Chapter 31).
:::

```bash
pct stop 210
pct destroy 210 --purge
```

### 17.11.1 Creating a container entirely from the CLI

This `pct create` command builds a container equivalent to ct-debian01. Use a spare ID such as 250 to practise, then destroy it:

```bash
pct create 250 \
  local:vztmpl/debian-13-standard_13.1-2_amd64.tar.zst \
  --hostname ct-cli-test \
  --unprivileged 1 \
  --features nesting=1 \
  --cores 1 --memory 512 --swap 512 \
  --rootfs local-lvm:8 \
  --net0 name=eth0,bridge=vmbr0,firewall=1,\
ip=192.168.10.250/24,gw=192.168.10.1 \
  --nameserver 192.168.10.1 --searchdomain htlab.internal \
  --ostype debian \
  --ssh-public-keys /root/htadmin_ed25519.pub \
  --onboot 0 \
  --start 1
```

Notes:

- The second argument is the template's **volume ID**.
- `--rootfs local-lvm:8` creates a new 8 GiB root volume on `local-lvm`.
- No `--password` is given, so root inside the container has no usable password: you log in with the SSH key or with `pct enter`. This avoids typing a password on the command line, where it would be saved in your shell history and visible in the process list. If you want console login, set a root password afterwards inside the container with `pct enter 250` and `passwd`.
- Wrapped `--net0` lines must continue without spaces after the comma, as shown.

## 17.12 The companion script

The companion file `06_Companion_Resources/scripts/create-lab-container.sh` wraps `pct create` with checks: it verifies that the ID is free, the template exists, the storage exists, and the IP address is not already answering on the network. It runs in **dry-run mode by default**, printing the command it would execute. Add `--apply` to create the container. Read the script before running it; every line is commented.

```bash
bash create-lab-container.sh --id 250 --hostname ct-cli-test \
  --ip 192.168.10.250/24 --cores 1 --memory 512 --disk 8
```

## 17.13 Security and safety considerations

- **Keep containers unprivileged.** Do not untick the option to work around a problem.
- **Use keys for SSH**, disable root SSH logins and password authentication once keys work.
- **`pct enter` bypasses all authentication** inside the container. Restrict pve01 shell access to administrators (Chapter 38).
- **Clones share SSH host keys and secrets** with their source; regenerate them.
- **Update containers** as well as the host: `apt full-upgrade` inside each container regularly (Chapter 39).
- **Tick the firewall** on every container network interface for Chapter 22.

## 17.14 Common mistakes

- **Setting the IP inside the container**, where Proxmox VE overwrites it at the next start.
- **Starting a clone before changing its IP**, causing an address conflict.
- **Using `usermod -G` without `-a`**, removing the user from all other groups.
- **Expecting sudo to work in the same session** after adding the group.
- **Typing the template file name from this book** instead of the version you downloaded.
- **Giving a container too little memory** for its job, causing silent OOM kills.

## 17.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Template download fails | No internet or DNS on pve01; stale index | Check `ping deb.debian.org` on host; run `pveam update` |
| Container will not start | Typo in config, storage missing, or nesting needed | Run `pct start 200 --debug`; check `journalctl -u pve-container@200` |
| No network inside container | Wrong bridge or gateway, firewall rules | `pct config 200`; check net0 line |
| "is not in the sudoers file" | Not in `sudo` group or old session | `usermod -aG sudo htadmin`; log in again |
| SSH "Permission denied (publickey)" | Key not in `authorized_keys`, wrong permissions | Check `~/.ssh` is 700 and `authorized_keys` is 600, owned by htadmin |
| Locale warnings | `en_GB.UTF-8` not generated | `dpkg-reconfigure locales` |
| Services killed randomly | Memory limit reached | Check `journalctl -k` on host; raise memory |

Table 17.5 — Troubleshooting ct-debian01

## 17.16 Practical exercise — HT Lab task

1. Download `debian-13-standard` to `local` (GUI or `pveam`).
2. Create ct-debian01 (ID 200): unprivileged, nesting, 1 core, 512 MiB memory, 512 MiB swap, 8 GiB rootfs on `local-lvm`, 192.168.10.200/24, gateway 192.168.10.1, DNS 192.168.10.1, domain `htlab.internal`.
3. Update it, set the time zone, create htadmin with sudo and your SSH key, and disable root and password SSH logins.
4. Compare `uname -r` inside the container with pve01's.
5. Clone it to ID 210 with address 192.168.10.210/24, start both, confirm both answer `ping`, then destroy 210.
6. Practise `pct create` with ID 250 (or the companion script in dry-run then `--apply`), then destroy 250.
7. Add notes and tags (`pct set 200 --tags "debian;lab;lxc"`) and enable protection (`pct set 200 --protection 1`).
8. Take a snapshot of ct-debian01, change a file, roll back, and delete the snapshot.

## 17.17 Verification checklist

- [ ] `pct config 200` shows `unprivileged: 1`, `features: nesting=1`, 1 core, 512 MiB memory, 8 GiB rootfs on `local-lvm`.
- [ ] `ssh htadmin@192.168.10.200` works with a key; `sudo whoami` prints `root`.
- [ ] `ssh root@192.168.10.200` is refused.
- [ ] Summary graphs show CPU, memory and network activity.
- [ ] Practice containers 210 and 250 have been destroyed.
- [ ] `pct config 200` shows `protection: 1`.
- [ ] ct-debian01 is recorded in your HT Lab inventory.

## 17.18 Chapter summary

You downloaded the Debian 13 template, created ct-debian01 as an unprivileged container with a static address set by Proxmox VE, and configured it like a real server: updates, time zone, an `htadmin` user with working `sudo`, and key-only SSH. You saw the shared kernel with your own eyes, monitored the container's resources, cloned it safely, and learned the `pct` commands for every task, including creating a container from a single command. Chapter 18 adds storage: mount points, bind mounts and the user-ID mapping that makes shared directories work in unprivileged containers, as you build ct-files01.

## 17.19 Review questions

1. Which tool downloads container templates from the command line, and which subcommand refreshes its index?
2. Why is the root password set in the Create CT wizard not a root password for pve01?
3. Where should you set a container's IP address, and why?
4. What does `usermod -aG sudo htadmin` do, and why is `-a` important?
5. After fixing group membership, why might sudo still fail in your current session?
6. How does a container's memory limit behave when processes exceed it?
7. What must you change on a cloned container before starting it?
8. What is the difference between `pct enter 200` and `pct exec 200 -- <command>`?
9. Why does the `pct create` example omit the `--password` option, and how would you set a root password afterwards?
10. Why does `uname -r` inside ct-debian01 show the host's kernel version?
