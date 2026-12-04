# Chapter 6 — Installing Proxmox VE {#ch6}

This is the chapter in which HT Lab comes to life. You will boot the USB stick you prepared in Chapter 5, step through the Proxmox Virtual Environment (Proxmox VE) 9.3 installer one screen at a time, and finish with **pve01** running at `192.168.10.10`, answering on the network and serving its web interface on port 8006.

Every screen is explained: what each field means, which value HT Lab uses and why, and which alternatives you might choose on different hardware. The installer is quick — the copying stage usually takes only a few minutes — but the decisions you make on the disk and network screens shape the whole server, so read each section before you click **Next**.

## 6.1 Learning objectives

By the end of this chapter you will be able to:

- Boot the Proxmox VE installer and choose between the graphical, terminal user interface (TUI) and serial console modes.
- Explain the installer's file system choices — ext4, XFS, ZFS (in several RAID levels) and Btrfs — and choose one for a given machine.
- Use the advanced disk options `hdsize`, `swapsize`, `maxroot`, `minfree` and `maxvz` to control how the disk is divided.
- Enter location, password, email and network settings correctly for pve01.
- Verify a fresh installation from the console and from your workstation.

**Prerequisites**

- Chapter 5 completed: verified USB installer, firmware configured (UEFI, VT-x/AMD-V, IOMMU), target disk identified, data disks protected, `192.168.10.10` reserved and free.
- Table 5.4 (installation values for pve01) to hand.
- Monitor, keyboard and (for the graphical installer) mouse connected to pve01; network cable connected to `eno1`.

## 6.2 What the installer will do

The Proxmox VE installer is a complete Debian 13 "Trixie" system with the Proxmox packages pre-loaded. In a single pass it:

1. Partitions and formats the disk(s) you choose.
2. Copies the operating system, the Proxmox VE kernel with KVM (Kernel-based Virtual Machine) and LXC (Linux Containers) support, and the management tools.
3. Writes your time zone, keyboard, password, email and network settings.
4. Installs a boot loader and prepares the web interface.

With the HT Lab choice of **ext4 on a single NVMe drive**, the installer uses the Logical Volume Manager (LVM). It creates a volume group called `pve` containing three logical volumes: `root` (the operating system), `swap`, and `data` — a *thin pool* used for virtual machine disks. These become the two storage entries you will see in the web interface: `local` (a directory at `/var/lib/vz` on the root volume, for ISO images, templates and backups) and `local-lvm` (the `data` thin pool, for VM and container disks). Chapter 9 explains these storage types in depth.

::: note
**Notation.** In this chapter "click **Next**" means the button at the bottom right of each installer screen. Every button can also be pressed from the keyboard with **Alt** plus the underlined letter — for example **Alt+N** for Next.
:::

## 6.3 Booting the installer

Insert the USB stick into pve01 and power it on. Press the one-time boot menu key (often **F12**, **F11** or **Esc** — see Section 5.6.6) and choose the USB device, making sure you pick its **UEFI** entry if the menu lists the stick twice. After a few seconds the Proxmox VE boot menu appears (Figure 6.1).

::: {.screenshot id="fig-06-01"}
**Figure 6.1 —** The Proxmox VE 9.3 installer boot menu with "Install Proxmox VE (Graphical)" highlighted.
*Capture:* First screen after booting the USB stick on pve01 in UEFI mode. Include the Advanced Options entry.
:::

Table 6.1 summarises the menu entries in Proxmox VE 9.x.

| Menu entry | Use it when |
|---|---|
| Install Proxmox VE (Graphical) | Normal installation — the HT Lab choice |
| Install Proxmox VE (Terminal UI) | Graphical installer fails or display drivers misbehave |
| Install Proxmox VE (Terminal UI, Serial Console) | Headless server with only a serial port |
| Advanced Options → Debug modes | Troubleshooting; also gives a live rescue shell |
| Advanced Options → Automated | Testing an unattended installation set-up |
| Advanced Options → Rescue Boot | Booting an existing install whose boot loader is broken |
| Advanced Options → Test Memory (memtest86+) | Checking RAM; needs Secure Boot off; x86 only |

Table 6.1 — Installer boot menu options

### 6.3.1 Graphical or terminal UI?

The **graphical** and **terminal UI** installers share the same installation code and ask the same questions; only the presentation differs. The terminal UI is text-based and generally copes better with very old or very new graphics hardware. If the graphical installer shows a black screen, garbled display or freezes during boot, reboot and choose **Install Proxmox VE (Terminal UI)** instead. If even that fails, you can add the `nomodeset` kernel parameter, which stops Linux loading graphics drivers: highlight the Terminal UI entry, press **e**, move to the end of the line beginning `linux`, add a space and `nomodeset`, then press **Ctrl+X** or **F10** to boot.

The **serial console** option is for rack servers with no display at all; you are unlikely to need it in HT Lab.

### 6.3.2 A note on automated installation

Proxmox VE can also be installed **unattended**: you prepare an *answer file* (written in TOML, Tom's Obvious Minimal Language) describing disks, network and passwords, then create a customised ISO that fetches the answer file from the ISO itself, a USB partition or a web server. The prepared ISO shows an extra "Automated Installation" boot entry that starts by itself after a ten-second timeout. This is valuable when you install many identical servers; for a single HT Lab host the interactive installer is simpler and teaches you what each setting does. The official "Automated Installation" wiki page describes the `proxmox-auto-install-assistant` tool used to prepare such images.

Select **Install Proxmox VE (Graphical)** and press **Enter**. The installer loads, checks the hardware and shows the licence agreement.

## 6.4 The End User License Agreement

The first screen is the End User License Agreement (EULA). Proxmox VE's software is free and open source, licensed under the GNU Affero General Public License version 3 (AGPLv3); the agreement explains the licensing and the relationship to subscriptions. Read it and click **I agree** to continue.

::: {.screenshot id="fig-06-02"}
**Figure 6.2 —** The installer's End User License Agreement screen.
*Capture:* EULA screen, top of the text visible, "I agree" button visible.
:::

## 6.5 Target disk and file system

The next screen, **Target Harddisk**, is the most important one (Figure 6.3). It shows a drop-down list of disks and an **Options** button.

::: {.screenshot id="fig-06-03"}
**Figure 6.3 —** Target disk selection with the 500 GB NVMe drive selected.
*Capture:* Target Harddisk screen on pve01 showing the NVMe drive (e.g. /dev/nvme0n1) in the drop-down. Data HDDs disconnected, so only one disk is listed.
:::

::: warning
**Destructive operation.** Every disk the installer uses is completely erased — all partitions, all data, any other operating system.
**Check first:** confirm the selected device matches the NVMe drive you recorded in Table 5.3 by its size and model; if your data hard disks are still connected, make sure neither is selected.
**Recovery:** none after the installation starts. If you notice a mistake now, simply choose a different disk; nothing is written until you click **Install** on the summary screen.
:::

For pve01, select the **NVMe drive** (it will appear as something like `/dev/nvme0n1` with a size of about 465–476 GiB — disk makers count 500 GB in decimal units, while the installer shows binary gibibytes).

### 6.5.1 Choosing a file system

Click **Options** to open the file system dialog (Figure 6.4). The default is **ext4**. Table 6.2 compares the choices.

| File system | Disks | Strengths | Points to consider |
|---|---|---|---|
| ext4 (LVM) | 1 | Simple, mature, low RAM use; gives `local-lvm` thin pool | No redundancy; no checksums of data |
| XFS (LVM) | 1 | Mature; good with large files | Cannot be shrunk; otherwise like ext4 |
| ZFS RAID0/1/10, RAIDZ-1/2/3 | 1+ | Software RAID, checksums, compression, snapshots | Needs more RAM; never on hardware RAID |
| Btrfs RAID0/1/10 | 1+ | Checksums, snapshots, software RAID | **Technology preview** — not for production |

Table 6.2 — Installer file system choices

The ZFS RAID levels need at least: RAID0 — 1 disk (no redundancy); RAID1 (mirror) — 2 disks; RAID10 (striped mirrors) — 4 disks; RAIDZ-1 — 3 disks; RAIDZ-2 — 4 disks; RAIDZ-3 — 5 disks. When ZFS is chosen, the installer creates a pool called `rpool`, and the guest storage appears as `local-zfs` instead of `local-lvm`.

**HT Lab decision.** pve01 has a single NVMe system disk, so there is nothing to mirror: we choose **ext4**. This matches the storage IDs used throughout the book (`local` and `local-lvm`), keeps memory free for guests, and leaves ZFS to be learned properly on the two hard disks in Chapter 11, where it will have the redundancy it is designed for.

::: production
**Lab versus production.** On a production server, the operating system disk is a single point of failure. A common production choice is **ZFS RAID1 across two SSDs** (preferably enterprise SSDs with power-loss protection) so that the host keeps running if one disk dies. If you have two identical SSDs, this is a sound alternative; just remember to read `local-zfs` wherever this book says `local-lvm`.
:::

::: {.screenshot id="fig-06-04"}
**Figure 6.4 —** The Options dialog showing the file system drop-down with ext4 selected and the advanced LVM fields.
*Capture:* Options dialog open on the Target Harddisk screen; file system list expanded if possible, showing ext4, xfs, zfs (RAID levels) and btrfs entries.
:::

### 6.5.2 Advanced LVM options (ext4 and XFS)

With ext4 or XFS selected, the Options dialog shows five size fields. Leaving them empty uses sensible defaults; filling them in lets you reserve space or change the balance between the operating system and guest storage. Table 6.3 summarises the defaults documented for Proxmox VE 9.

| Option | Meaning | Default |
|---|---|---|
| `hdsize` | Total disk space to use | Whole disk |
| `swapsize` | Size of the swap volume | Size of RAM, min 4 GB, max 8 GB, never above hdsize/8; `0` = no swap |
| `maxroot` | Maximum size of the `root` volume | hdsize/4, capped at 96 GiB (if disk > 48 GiB) |
| `minfree` | Space left unallocated in volume group `pve` | 16 GB if disk > 128 GB, else hdsize/8 |
| `maxvz` | Maximum size of the `data` thin pool | Whatever remains; `0` = no `data` pool |

Table 6.3 — Advanced LVM options

The data volume takes whatever is left: *data size = hdsize − root size − swap size − minfree*, limited by `maxvz`.

Here is how the defaults work out for pve01. This is a worked calculation, not captured installer output:

- Usable disk ≈ 465 GiB, so `hdsize` = 465.
- `maxroot`: a quarter would be about 116 GiB, but the cap is 96 GiB, so **root ≈ 96 GiB**.
- `swapsize`: pve01 has 32 GB of RAM, above the 8 GB maximum, so **swap = 8 GB**.
- `minfree`: the disk is larger than 128 GB, so **16 GB** stays free in the volume group.
- `data` thin pool ≈ 465 − 96 − 8 − 16 ≈ **345 GiB** for VM and container disks.

That balance suits HT Lab well, so **leave all five fields at their defaults**. Reasons you might change them on other machines:

- A small (say 128 GB) disk where you would rather have a larger root for ISO images: raise `maxroot`.
- A plan to store everything as files on `local` and never use `local-lvm`: set `maxvz` to `0` (then the root volume grows to fill the space).
- Wanting to keep part of the disk for something else entirely: set `hdsize` lower than the disk.

::: tip
**Why leave `minfree`?** Classic (non-thin) LVM snapshots need free space in the volume group. Leaving the default 16 GB also gives you breathing room to grow `root` later if it fills up.
:::

### 6.5.3 Advanced ZFS and Btrfs options

If you choose ZFS, the dialog instead offers:

- **ashift** — the pool's sector size as a power of two. `12` (4 KiB sectors) suits almost all modern disks; it must be at least the sector size of the disks, including any future replacement disk.
- **compress** — whether compression is enabled on `rpool` (the default, lz4-based "on", is a good choice).
- **checksum** — the checksum algorithm; leave the default.
- **copies** — extra copies of each block on the *same* disk; this is not a substitute for a mirror. Leave at 1.
- **ARC max size** — the most RAM the ZFS cache (Adaptive Replacement Cache) may use. The installer proposes a value based on installed memory; Chapter 11 discusses tuning.
- **hdsize** — how much of each disk to use; applies to every disk in the pool.

ZFS installations do not create a swap volume. Proxmox recommends roughly 4 GB plus 1 GB of RAM per terabyte of raw disk for ZFS.

Btrfs offers **compress** (off by default; `on`/`zlib`, `lzo` or `zstd`) and **hdsize**, and also creates no swap. Because Btrfs is still a technology preview in Proxmox VE 9.3, this book does not use it.

Close the Options dialog with **OK**, confirm the NVMe disk is still selected, and click **Next**.

## 6.6 Location, time zone and keyboard

The **Location and Time Zone selection** screen (Figure 6.5) has three fields. The installer often detects them automatically from the network; check each one.

- **Country:** type `United Kingdom`. The country is used to choose a nearby Debian download mirror.
- **Time zone:** `Europe/London`. This gives correct local times in logs and schedules, including the change between Greenwich Mean Time and British Summer Time.
- **Keyboard Layout:** the United Kingdom English layout (shown as "United Kingdom" or "U.K. English" depending on the list). Choosing the wrong layout is the commonest cause of "my password doesn't work" after installation, because symbols such as `@`, `"` and `#` sit on different keys on UK and US keyboards.

::: {.screenshot id="fig-06-05"}
**Figure 6.5 —** Location and time zone screen set to United Kingdom, Europe/London, UK keyboard.
*Capture:* Location screen with all three fields completed for HT Lab.
:::

Click **Next**.

## 6.7 Administrator password and email

The **Administration Password and Email Address** screen (Figure 6.6) sets the password for the Linux superuser, `root`, and the address that receives system notifications.

- **Password / Confirm:** the installer requires at least 8 characters; Proxmox recommends at least 12 with a mix of upper and lower case, digits and symbols, and no dictionary words, keyboard patterns or personal details. In this book the password is shown as `<STRONG-PASSWORD>`; use a long, unique password and store it in a password manager. This account can do *anything* on pve01.
- **Email:** `alerts@example.com` in HT Lab. Use a real mailbox you read; the installer will not accept the placeholder `mail@example.invalid`. This address is attached to the `root@pam` user and receives notifications such as package updates and failed jobs. Chapter 8 configures how those emails are actually delivered.

::: {.screenshot id="fig-06-06"}
**Figure 6.6 —** Administration password and email screen (password fields masked, email alerts@example.com).
*Capture:* Password screen with both password fields filled (masked) and the HT Lab email address.
:::

::: tip
**Type the password once in a text editor first?** No — never put the root password in an unencrypted file. Instead, if you are unsure of the keyboard layout, choose a password whose symbols you have already tested on this keyboard, or temporarily use only letters and digits (still long) and change it after confirming the layout in Chapter 8.
:::

Click **Next**.

## 6.8 Management network configuration

The **Management Network Configuration** screen (Figure 6.7) sets the address that you will use to manage pve01. The installer pre-fills the fields with whatever it learned from your router by DHCP — those values are a *suggestion*, not a choice. Replace them with the static values from Table 5.4.

| Field | HT Lab value |
|---|---|
| Management Interface | The onboard port (book: `eno1`) |
| Hostname (FQDN) | pve01.htlab.internal |
| IP Address (CIDR) | 192.168.10.10/24 |
| Gateway | 192.168.10.1 |
| DNS Server | 192.168.10.1 |

Table 6.4 — pve01 management network settings

Notes on each field:

- **Management Interface.** The drop-down lists every network port by its Linux name. A filled circle in front of the name means the port has a link — choose the one with the cable plugged in. Its real name might be `eno1`, `enp1s0` or `enp0s31f6`; this book writes `eno1`, so substitute your own name wherever you see it.
- **Hostname (FQDN).** Enter the fully qualified name, `pve01.htlab.internal`. The installer splits it into the short hostname `pve01` and the domain `htlab.internal`. Choose the name carefully: renaming a Proxmox VE host later is possible but fiddly, and it is very awkward once the host joins a cluster.
- **IP Address (CIDR).** CIDR (Classless Inter-Domain Routing) notation combines address and prefix length: `/24` means the subnet mask 255.255.255.0.
- **Gateway** and **DNS Server.** Both are the HT Lab router at `192.168.10.1`.

The installer accepts *either* an IPv4 or an IPv6 address, not both; additional addresses can be added afterwards. HT Lab uses IPv4.

::: {.screenshot id="fig-06-07"}
**Figure 6.7 —** Management network screen completed for pve01: eno1, pve01.htlab.internal, 192.168.10.10/24, gateway and DNS 192.168.10.1.
*Capture:* Network screen with HT Lab values entered; ensure the interface drop-down shows the link indicator.
:::

### 6.8.1 Advanced network options

An **Advanced Options** button on the network screen opens three settings for the management network (these were added to the installer during the Proxmox VE 9.x series, so they may be missing from older 9.x ISOs):

- **Interface Name Pinning** gives network ports fixed names tied to their MAC (Media Access Control) addresses, so the names cannot change after a kernel, firmware or hardware update. Pinned names default to `nic0`, `nic1` and so on. If you enable pinning, your management port will be called `nic0` rather than `eno1`; that is perfectly fine — just use that name wherever this book writes `eno1`.
- **Management Bond** joins two or more ports into `bond0` for resilience (default mode active-backup, which needs no switch configuration).
- **Management VLAN** tags the management network with a VLAN (Virtual Local Area Network) ID; the host address then lives on `vmbr0.<tag>`. HT Lab's management network is untagged at this stage (VLANs arrive in Chapter 21), so leave this disabled.

For pve01 we leave the advanced options at their defaults. Whatever name the management interface ends up with, write it in your lab notes now.

Click **Next**.

::: {.screenshot id="fig-06-08"}
**Figure 6.8 —** The network Advanced Options dialog showing interface name pinning, management bond and management VLAN settings.
*Capture:* Advanced Options dialog from the network screen, all options at their defaults.
:::

## 6.9 Summary and installation

The **Summary** screen (Figure 6.9) lists every choice you made. Check each line against Tables 5.3 and 6.4, paying particular attention to:

- the target disk (the NVMe drive, not a hard disk);
- the file system (ext4);
- the time zone (Europe/London) and keyboard (United Kingdom);
- the hostname, IP address/prefix, gateway and DNS server.

If anything is wrong, use **Previous** to go back. There is also an option to reboot automatically when installation completes; leave it ticked.

::: {.screenshot id="fig-06-09"}
**Figure 6.9 —** Installation summary for pve01 before clicking Install.
*Capture:* Summary screen with all HT Lab values visible; automatic reboot option visible.
:::

::: warning
**Point of no return.** Clicking **Install** starts erasing and partitioning the target disk.
**Check first:** re-read the target disk line on the summary one last time.
**Recovery:** if you have chosen the wrong disk, click **Previous** now. Once installation begins, the original contents of that disk are lost.
:::

Click **Install**. A progress bar appears (Figure 6.10) while the installer formats the disk, copies packages and configures the system. Copying usually takes several minutes, depending on the speed of the USB stick and the target disk. While it runs, the installer displays short tips about Proxmox VE features.

::: {.screenshot id="fig-06-10"}
**Figure 6.10 —** Installation in progress with the progress bar part-way.
*Capture:* Progress screen during package extraction.
:::

When it finishes, the installer reports success and shows the web address it expects you to use. If automatic reboot is ticked, it restarts after a few seconds. **Remove the USB stick as the machine restarts** — otherwise the firmware may boot the installer again.

::: version
**Proxmox VE 8.x difference.** The 8.x installers offered the same file systems (ext4, XFS, ZFS, Btrfs as a technology preview) and the same graphical and terminal UI modes. The network screen's Advanced Options (interface name pinning, management bond and management VLAN) are 9.x additions. The 8.x installer also documented a minimum root size requirement for `maxroot`, which 9.x replaced with the defaults shown in Table 6.3. Proxmox VE 8 reached end of life in August 2026; install 9.x for any new host.
:::

## 6.10 First boot

After the reboot, the boot loader menu appears briefly (Figure 6.11) and starts the default "Proxmox VE GNU/Linux" entry. On UEFI systems with Secure Boot enabled, Proxmox uses GRUB with a signed shim; on some UEFI installations without Secure Boot it uses `systemd-boot`, which looks plainer. Either is normal.

::: {.screenshot id="fig-06-11"}
**Figure 6.11 —** Boot loader menu on pve01's first boot.
*Capture:* GRUB (or systemd-boot) menu with the Proxmox VE entry highlighted.
:::

After about a minute the console shows a welcome banner and login prompt (Figure 6.12). The banner tells you the address of the web interface — for pve01 it should read `https://192.168.10.10:8006/`. If the address shown is not what you expect, stop and check Section 6.14 before going further.

::: {.screenshot id="fig-06-12"}
**Figure 6.12 —** pve01 console after first boot: welcome banner showing https://192.168.10.10:8006/ and the login prompt.
*Capture:* Physical console of pve01 after first boot. Nothing sensitive is displayed.
:::

## 6.11 Verifying the installation

Verification happens in two places: on pve01's own console, and from admin-pc.

### 6.11.1 On the console

Log in as `root` with the password you set. (Linux does not echo password characters — that is expected.) Then run these checks.

**Proxmox VE version.** `pveversion` prints the main version; `-v` adds every component:

```bash
pveversion -v
```

Example output (illustrative — your values will differ; abridged):

```text
proxmox-ve: 9.3.0 (running kernel: 6.x.y-z-pve)
pve-manager: 9.3.x (running version: 9.3.x/0123456789abcdef)
proxmox-kernel-helper: 9.x.y
pve-cluster: 9.x.y
qemu-server: 9.x.y
pve-container: 6.x.y
...
```

Check that the first lines name **9.3**.

**Network address.** `ip a` (short for `ip address`) lists interfaces:

```bash
ip -brief address
```

Example output (illustrative — your values will differ):

```text
lo       UNKNOWN  127.0.0.1/8 ::1/128
eno1     UP
vmbr0    UP       192.168.10.10/24 fe80::xxxx:xxxx:xxxx:xxxx/64
```

Notice that the IP address sits on **`vmbr0`**, not on `eno1`. The installer created a *Linux bridge* — a virtual switch — called `vmbr0` with `eno1` as its uplink, so that guests can share the physical connection. This is normal and is explained fully in Chapter 20.

**Name resolution for the host itself.** The hostname must resolve to the management address, not to `127.0.1.1`:

```bash
hostname --fqdn
cat /etc/hosts
```

Expect `pve01.htlab.internal`, and a line in `/etc/hosts` mapping `192.168.10.10` to `pve01.htlab.internal pve01`.

**Connectivity.** Test the gateway, an internet address and DNS resolution in turn. Each test narrows down where a problem lies:

```bash
ping -c 3 192.168.10.1
ping -c 3 1.1.1.1
ping -c 3 deb.debian.org
```

If the first fails, check the cable, interface and address; if only the second fails, check the gateway; if only the third fails, check the DNS server.

**Web service and storage.** Confirm the web proxy service is running and the storage was created:

```bash
systemctl status pveproxy --no-pager
pvesm status
```

`pveproxy` should be **active (running)**, and `pvesm status` should list `local` (type `dir`) and `local-lvm` (type `lvmthin`), both active.

**Virtualisation extensions.** Re-run the check from Chapter 5 now that you are on the host:

```bash
grep -E -c '(vmx|svm)' /proc/cpuinfo
```

A result of zero means VT-x/AMD-V is still disabled in firmware; fix it before Chapter 13.

### 6.11.2 From admin-pc

On your workstation, first check that pve01 answers:

```bash
ping -c 4 192.168.10.10
```

Then open a browser and go to:

```text
https://192.168.10.10:8006
```

Note the `https://` and the port `:8006`. Your browser will warn that the connection is not private, because pve01 uses a self-signed certificate (Figure 6.13). **Do not click through yet.** Chapter 7 shows how to check the certificate's fingerprint so that you know you are talking to pve01 and not something pretending to be it. For now it is enough that you reached the warning page — it proves the web service is answering.

::: {.screenshot id="fig-06-13"}
**Figure 6.13 —** Browser certificate warning on first visit to https://192.168.10.10:8006.
*Capture:* Firefox or Chrome on admin-pc showing the self-signed certificate warning page for 192.168.10.10:8006. No other tabs visible.
:::

## 6.12 Security and safety considerations

- **Root is all-powerful.** Use a strong, unique root password and keep it in a password manager. Chapter 8 creates a separate administrator account, `htadmin@pve`, for day-to-day use.
- **Keep port 8006 on the internal network.** Never forward it from your router to the internet. Remote administration comes later through WireGuard (Chapter 23).
- **Physical console access equals root access** for anyone who can reboot into rescue mode. Keep pve01 somewhere secure.
- **Store the installer stick safely.** It contains the Rescue Boot option you may need if the host fails to boot.

## 6.13 Common mistakes

- **Leaving the DHCP-suggested address in place.** The installer pre-fills whatever DHCP offered (often an address inside the pool, such as `192.168.10.153`). Always overwrite it with `192.168.10.10/24`.
- **Entering only `pve01` as the hostname.** The field wants an FQDN; use `pve01.htlab.internal`.
- **Choosing the wrong keyboard layout,** then being unable to log in because `@` or `"` is in a different place.
- **Selecting a hard disk instead of the NVMe drive** when the data disks are left connected.
- **Choosing ZFS RAID0 on a single disk "because ZFS is better".** It works, but gives no redundancy and uses more RAM; on a single disk ext4 is the simpler choice for beginners.
- **Leaving the USB stick in,** so the machine boots straight back into the installer.
- **Typing `http://` or forgetting `:8006`** when browsing to the web interface.

## 6.14 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Graphical installer black screen or hangs | Graphics driver problem | Use Terminal UI; if needed add `nomodeset` (Section 6.3.1) |
| "No hard disk found" | SATA in RAID/RST mode, or unsupported controller | Set AHCI in firmware; check the disk in firmware |
| Installation fails part-way | Corrupt USB write or failing disk/RAM | Check errors on the second console (**Ctrl+Alt+F2**); rewrite USB; run memtest86+ |
| Reboots into the installer again | USB stick still inserted / first in boot order | Remove the stick; set NVMe first |
| Banner shows wrong IP address | Wrong value typed in installer | Fix in `/etc/network/interfaces` and `/etc/hosts` (Chapter 8 shows the files), then `ifreload -a` |
| Can ping .10 but browser fails | Wrong URL (`http`, missing `:8006`) or `pveproxy` stopped | Use `https://192.168.10.10:8006`; `systemctl restart pveproxy` |
| Cannot ping the gateway | Cable in wrong port, or wrong interface chosen | Check link lights; `ip -brief link`; re-check the bridge port |
| Login refused at console | Keyboard layout mismatch | Try the password as typed on a US layout; reset via rescue mode if needed |

Table 6.5 — Installation troubleshooting

::: note
**Getting more information.** If the installer reports an error, switch to the second virtual terminal with **Ctrl+Alt+F2** to read the detailed messages, and return with **Ctrl+Alt+F1** (or the terminal shown on screen). Photograph any error for your notes before rebooting.
:::

## 6.15 Practical exercise — install pve01

1. Boot pve01 from the USB stick in UEFI mode and choose **Install Proxmox VE (Graphical)**.
2. Select the 500 GB NVMe drive, file system **ext4**, default advanced LVM options.
3. Set country United Kingdom, time zone Europe/London, keyboard United Kingdom.
4. Set a strong root password and the email `alerts@example.com`.
5. Configure the management network with the values in Table 6.4.
6. Check the summary, install, and remove the USB stick on reboot.
7. On the console, run `pveversion -v`, `ip -brief address`, `hostname --fqdn`, the three `ping` tests and `pvesm status`. Record the kernel version and the actual name of your management interface.
8. From admin-pc, ping `192.168.10.10` and open `https://192.168.10.10:8006` until you see the certificate warning. Stop there.

**Stretch task.** Run `lvs` and `vgs` on pve01 and compare the sizes of `root`, `swap` and `data` with the worked calculation in Section 6.5.2. Note any differences in your lab notes — remember the installer works in binary units.

## 6.16 Verification checklist

- [ ] Installer booted in UEFI mode.
- [ ] ext4 installed on the NVMe drive; hard disks untouched.
- [ ] Time zone Europe/London; UK keyboard works for the root password.
- [ ] `pveversion -v` reports Proxmox VE 9.3.
- [ ] `vmbr0` holds `192.168.10.10/24` with `eno1` (or your interface) as its port.
- [ ] `hostname --fqdn` returns `pve01.htlab.internal`; `/etc/hosts` maps it to 192.168.10.10.
- [ ] Gateway, internet IP and DNS name all ping successfully.
- [ ] `pvesm status` lists active `local` and `local-lvm`.
- [ ] `grep -E -c '(vmx|svm)' /proc/cpuinfo` returns more than zero.
- [ ] Browser on admin-pc reaches the certificate warning at `https://192.168.10.10:8006`.
- [ ] USB installer stick removed and stored.

## 6.17 Chapter summary

pve01 now exists. You booted the Proxmox VE 9.3 installer, learned the purpose of each boot option, and chose the graphical installer. You compared ext4, XFS, ZFS and the Btrfs technology preview, chose ext4 for HT Lab's single NVMe disk, and saw how `hdsize`, `swapsize`, `maxroot`, `minfree` and `maxvz` divide the disk into `root`, `swap` and the `data` thin pool. You set the UK location, a strong root password, the notification address, and the static management network with the FQDN `pve01.htlab.internal`. Finally you verified the result from the console and from admin-pc. In Chapter 7 you will deal with the certificate warning properly and log in to the web interface for the first time.

## 6.18 Review questions

1. What is the difference between the graphical and terminal UI installers, and when would you choose the terminal UI?
2. Which file system does HT Lab use for pve01's system disk, and why was ZFS not chosen at this stage?
3. Name the minimum number of disks for ZFS RAID1, RAID10 and RAIDZ-2.
4. What does Proxmox VE 9.3 call the support status of Btrfs, and what does that imply?
5. Explain what `maxroot`, `swapsize` and `minfree` control. With the defaults, roughly how large is the `root` volume on pve01's 500 GB disk?
6. Why does the installer ask for a fully qualified domain name rather than just a hostname?
7. After installation, `ip a` shows the address 192.168.10.10 on `vmbr0` rather than on `eno1`. Why?
8. Give the exact URL used to reach pve01's web interface, and explain why the browser shows a warning.
9. If you enable interface name pinning in the installer, what will the management interface probably be called?
10. Which three `ping` commands help locate a network fault, and what does each one test?
