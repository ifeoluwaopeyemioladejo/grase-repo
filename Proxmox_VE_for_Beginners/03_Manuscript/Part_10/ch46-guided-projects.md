# Chapter 46 — Guided Practical Projects {#ch46}

Reading about virtualisation is useful. Doing it is what makes it stick. This chapter collects twenty practical projects that together rebuild, extend and stress-test HT Lab. Some take fifteen minutes, others most of an afternoon. Each one draws on one or more earlier chapters, so the projects double as a revision course. When a step needs more explanation than fits here, the project points you back to the chapter that covers it in full.

The projects follow the life of a real server. You install Proxmox Virtual Environment (Proxmox VE) on `pve01`, configure its network and storage, and create virtual machines (VMs) and Linux Containers (LXC). You then deploy the services HT Lab exists to provide, protect them with backups, move them between hosts and, in the final project, recover from a simulated loss of the whole server. Repeat any project as often as you like. The clean-up section at the end of each one is there to make that safe.

## 46.1 How to use these projects

### 46.1.1 Learning objectives

By the end of this chapter you will be able to:

- rebuild every major component of HT Lab from a written procedure, without relying on memory alone
- choose between the web interface and the command-line interface (CLI) for each task, and know how to do both
- check your own work with objective verification steps instead of "it seems to work"
- roll back or clean up after an exercise so the lab returns to a known state
- rehearse failure scenarios (deleted containers, failed hosts) before they happen for real

### 46.1.2 The project card format

Each project starts with a short card:

- **Learning objectives**: what you will be able to do afterwards.
- **Required equipment**: hardware and files you need.
- **Prerequisites**: earlier projects and chapters to complete first.
- **Estimated time**: a realistic figure for a first attempt, excluding downloads. Repeat attempts are usually much faster.

The card is followed by **Steps** (graphical user interface, GUI, first, then the CLI equivalent), **Expected results**, **Troubleshooting**, **Verification** and **Clean-up / rollback**. The steps are deliberately condensed. If a step does not make sense, go back to the referenced chapter before continuing. Do not guess.

### 46.1.3 Ground rules

1. **Use the HT Lab values.** Hostnames, IP addresses, guest IDs and storage IDs match the lab specification used throughout the book. A few projects need a temporary guest. These use IDs 190–199 for practice VMs and 9100+ for restore tests, and they are always destroyed during clean-up.
2. **Run CLI commands as `root` on `pve01`** (through the node's **Shell** button in the web interface, or over Secure Shell (SSH) from `admin-pc`) unless a step says otherwise. Commands inside guests run as `htadmin` with `sudo`.
3. **Keep a lab notebook.** Note the date, the project, anything that differed from the book and how you fixed it. Chapter 45 explains why this habit matters in production.
4. **Read every warning box before typing.** Several projects destroy data by design, and the check-first step is not optional.
5. **No output in this chapter was captured from a live system.** Where output is shown it is labelled illustrative. Your version numbers, timestamps and MAC addresses will differ.

![Figure 46.1 — The complete HT Lab architecture that the twenty projects build and exercise](../../05_Diagrams/svg/d21-ht-lab-complete.svg){#fig-46-01}

| No. | Project | Main chapters | Time |
|---|---|---|---|
| 1 | Install Proxmox VE | 5, 6 | 60 min |
| 2 | Configure the management network | 19, 20 | 45 min |
| 3 | Upload an ISO image | 7, 9 | 15 min |
| 4 | Create a Debian VM | 13 | 45 min |
| 5 | Create a Windows VM | 14 | 75 min |
| 6 | Create an unprivileged LXC | 16, 17 | 30 min |
| 7 | Clone a VM | 15 | 30 min |
| 8 | Create a reusable template | 15 | 45 min |
| 9 | Add local storage | 10, 11 | 45 min |
| 10 | Configure network storage | 12 | 40 min |
| 11 | Build a Samba file server | 18, 24 | 60 min |
| 12 | Deploy Docker | 25 | 45 min |
| 13 | Host a website | 26 | 30 min |
| 14 | Configure a reverse proxy | 27 | 60 min |
| 15 | Configure WireGuard | 22, 23 | 60 min |
| 16 | Deploy a database server | 28 | 45 min |
| 17 | Create a scheduled backup | 31, 32 | 40 min |
| 18 | Restore a deleted laboratory container | 31 | 30 min |
| 19 | Migrate a guest between hosts | 33, 41 | 45 min |
| 20 | Recover from a simulated server failure | 30–32 | 120 min |

Table 46.1 — The twenty guided projects, their source chapters and estimated first-attempt times

::: note
Projects 19 and 20 need a second Proxmox VE host (`pve02`). Projects 17 and 20 work best with Proxmox Backup Server (PBS) on `pbs01`, but each describes a fallback that uses network storage instead. Every other project runs on a single host.
:::

## 46.2 Project 1 — Install Proxmox VE

**Learning objectives:** prepare installation media, configure firmware for virtualisation, install Proxmox VE 9.3 with HT Lab's network identity, and log in to the web interface for the first time.

**Required equipment:** the `pve01` machine (64-bit CPU with Intel VT-x or AMD-V, 32 GB RAM recommended, 500 GB NVMe disk), a USB flash drive of 8 GB or more, `admin-pc`, a wired connection to the HT Lab router, and a temporary monitor and keyboard.

**Prerequisites:** Chapter 5 (preparing for installation) and Chapter 6 (installing Proxmox VE). Back up anything on the target disk that you want to keep.

**Estimated time:** 60 minutes.

::: warning
**Destructive operation.** The installer erases the disk you select as the target, and every partition on it. **Check first:** in the installer's target disk list, identify the 500 GB NVMe disk by size and model, and physically disconnect any data disks you are unsure about. **Recovery:** there is no undo. Data can only be recovered from a backup taken before you started.
:::

### Steps

1. On `admin-pc`, download the current Proxmox VE 9.x ISO installer from the official Proxmox downloads page and compare its SHA-256 checksum with the one published on that page (`sha256sum proxmox-ve_9.*.iso` on Linux, `Get-FileHash` in Windows PowerShell).
2. Write the image to the USB drive in raw mode with balenaEtcher, Rufus (choose *DD image* mode when asked) or `dd` on Linux. Chapter 5 shows each tool.
3. In the firmware setup on `pve01`, enable the virtualisation extensions (VT-x/AMD-V, and VT-d/AMD-Vi if available), select UEFI boot, and set the USB drive as the first boot device.
4. Boot the installer and choose the graphical installation. Accept the end-user licence agreement (EULA).
5. On the target disk screen, select the NVMe disk. Leave the filesystem at the default (ext4 on Logical Volume Manager, LVM) unless you followed the ZFS option in Chapter 6.
6. Location and time zone: country **United Kingdom**, time zone **Europe/London**, keyboard **United Kingdom**.
7. Enter a strong `root` password (`<STRONG-PASSWORD>`) and the notification address `alerts@example.com`.
8. On the management network screen, set the interface to `eno1` (or your machine's equivalent), hostname (FQDN) `pve01.htlab.internal`, IP address (CIDR) `192.168.10.10/24`, gateway `192.168.10.1`, DNS server `192.168.10.1`.
9. Review the summary, start the installation, then remove the USB drive when prompted and let the machine reboot.
10. From `admin-pc`, browse to `https://192.168.10.10:8006`, accept the self-signed certificate warning, and log in as `root` with realm *Linux PAM standard authentication*.

::: {.screenshot id="fig-46-02"}
**Figure 46.2 —** Proxmox VE installer: management network configuration for pve01.
*Capture:* Installer "Management Network Configuration" screen with eno1, pve01.htlab.internal, 192.168.10.10/24, gateway and DNS 192.168.10.1 filled in.
:::

**CLI equivalent (after first boot):** there is no CLI installer for beginners, but you can confirm the result from the console:

```bash
pveversion
hostname --fqdn
ip -br addr show vmbr0
```

::: {.screenshot id="fig-46-03"}
**Figure 46.3 —** First login to the Proxmox VE web interface on pve01.
*Capture:* Browser at https://192.168.10.10:8006 showing the login dialog with realm "Linux PAM standard authentication" selected. Hide the password field contents.
:::

### Expected results

The console of `pve01` shows a welcome banner pointing to `https://192.168.10.10:8006/`. The web interface loads, shows a datacenter containing one node called `pve01`, and lists the storages `local` and `local-lvm`. `pveversion` reports a `pve-manager/9.x` version.

### Troubleshooting

- **Installer reports that no virtualisation support was detected:** VT-x/AMD-V is disabled in the firmware. Enable it and reinstall, or carry on and enable it later (VMs will not start until you do).
- **Browser cannot reach port 8006:** check the cable, check the address with `ip -br addr`, and make sure `admin-pc` is on 192.168.10.0/24. Remember the `https://` prefix.
- **USB drive does not boot:** rewrite it in raw/DD mode, and check whether Secure Boot needs adjusting (Chapter 5).

### Verification

- [ ] `pveversion` shows Proxmox VE 9.x.
- [ ] `hostname --fqdn` prints `pve01.htlab.internal`.
- [ ] `systemctl status pveproxy` shows *active (running)*.
- [ ] You can log in to the web interface from `admin-pc`.

### Clean-up / rollback

None is needed, because this is the foundation for every later project. To start over, reinstall from the USB drive. Before rehearsing a reinstall on a host that already runs guests, read Project 20.

## 46.3 Project 2 — Configure the management network

**Learning objectives:** read and safely edit the host network configuration, make `vmbr0` VLAN-aware, create the isolated bridge `vmbr1`, and recover if a change cuts you off.

**Required equipment:** `pve01` after Project 1, and console access (a monitor and keyboard, or the server's out-of-band management) in case you lose network access.

**Prerequisites:** Project 1; Chapter 19 (networking fundamentals) and Chapter 20 (Proxmox virtual networking).

**Estimated time:** 45 minutes.

::: warning
**Network change.** A mistake in `/etc/network/interfaces` can disconnect `pve01` from the network, and with it the web interface. **Check first:** make sure you have local console access, and back up the file (step 1). **Recovery:** at the console, copy the backup back into place and run `ifreload -a`.
:::

### Steps

1. Open the node shell and back up the current configuration:

   ```bash
   cp /etc/network/interfaces /root/interfaces.bak-$(date +%F)
   cat /etc/network/interfaces
   ```

2. **GUI:** select **pve01 → System → Network**. Confirm that `vmbr0` is a Linux Bridge with bridge port `eno1` and address `192.168.10.10/24`. Edit `vmbr0`, tick **VLAN aware** and click **OK**.
3. **GUI:** click **Create → Linux Bridge**. Name it `vmbr1`, leave **Bridge ports** and the IP fields empty, set the comment to `Isolated lab network 10.99.0.0/24`, and click **Create**.
4. Review the pending changes shown at the bottom of the panel, then click **Apply Configuration**.
5. **CLI equivalent:** edit `/etc/network/interfaces` so that it contains the stanzas below, then apply the change with `ifreload -a`.

   ```conf
   auto vmbr0
   iface vmbr0 inet static
       address 192.168.10.10/24
       gateway 192.168.10.1
       bridge-ports eno1
       bridge-stp off
       bridge-fd 0
       bridge-vlan-aware yes
       bridge-vids 2-4094
   # Isolated lab network 10.99.0.0/24
   auto vmbr1
   iface vmbr1 inet manual
       bridge-ports none
       bridge-stp off
       bridge-fd 0
   ```

6. Check that `/etc/hosts` maps `192.168.10.10` to `pve01.htlab.internal pve01`, and that `/etc/resolv.conf` (or **System → DNS**) uses `192.168.10.1` with search domain `htlab.internal`.

::: {.screenshot id="fig-46-04"}
**Figure 46.4 —** Network panel of pve01 showing VLAN-aware vmbr0 and isolated vmbr1.
*Capture:* pve01 → System → Network with vmbr0 (VLAN aware = Yes, ports eno1, CIDR 192.168.10.10/24) and vmbr1 (no ports, comment visible).
:::

### Expected results

The network panel lists `eno1` (network device), `vmbr0` (active, VLAN aware) and `vmbr1` (active, no ports). The web session stays connected while the change is applied.

### Troubleshooting

- **Web interface stops responding after applying:** a typo in the `address` or `bridge-ports` line is the usual cause. Restore the backup from the console (see Clean-up).
- **`ifreload -a` reports an error:** run `ifreload -a -v` to see which line it rejects. Indentation and spelling of option names matter.
- **The interface is not called `eno1`:** use the name shown by `ip -br link`. The book uses `eno1` only as an example.

### Verification

- [ ] `ip -br addr show vmbr0` shows `192.168.10.10/24` and state `UP`.
- [ ] `ping -c 3 192.168.10.1` succeeds.
- [ ] `bridge vlan show dev vmbr0` lists VLAN entries, which confirms VLAN awareness.
- [ ] `ip -br link show vmbr1` shows the bridge.

### Clean-up / rollback

Keep both bridges, because later projects use them. To roll back completely, restore the backup at the console:

```bash
cp /root/interfaces.bak-<DATE> /etc/network/interfaces
ifreload -a
```

## 46.4 Project 3 — Upload an ISO image

**Learning objectives:** obtain installation media from an official source, verify its integrity, and store it on `pve01` with both the GUI and the CLI.

**Required equipment:** `pve01`, internet access, and about 1 GB of free space on storage `local`.

**Prerequisites:** Project 1; Chapter 7 (web interface) and Chapter 9 (storage concepts).

**Estimated time:** 15 minutes.

### Steps

1. From the Debian website, note the exact file name of the current Debian 13 "netinst" image for `amd64` and the location of its `SHA512SUMS` file. The book writes the file name as `debian-13.<x>.0-amd64-netinst.iso`. Substitute the real one.
2. **GUI (download from URL):** select **Datacenter → pve01 → local (pve01) → ISO Images → Download from URL**. Paste the image URL, click **Query URL**, choose the SHA-512 hash algorithm, paste the published checksum and click **Download**. Proxmox VE checks the hash once the download finishes.
3. **GUI (upload):** alternatively, download the file to `admin-pc` first and use **Upload** in the same panel.
4. **CLI equivalent:**

   ```bash
   cd /var/lib/vz/template/iso
   wget https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/\
   debian-13.<x>.0-amd64-netinst.iso
   wget https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/SHA512SUMS
   sha512sum --check --ignore-missing SHA512SUMS
   pvesm list local --content iso
   ```

5. Repeat for the VirtIO driver ISO (`virtio-win.iso`) from the Fedora project's virtio-win download location. Project 5 needs it.

::: {.screenshot id="fig-46-05"}
**Figure 46.5 —** Download from URL dialog for storage local, with checksum verification.
*Capture:* local (pve01) → ISO Images → Download from URL dialog with URL queried, file name filled, hash algorithm SHA-512 selected. Checksum field may be truncated.
:::

### Expected results

`local:iso/debian-13.<x>.0-amd64-netinst.iso` (and later `local:iso/virtio-win.iso`) appears in the ISO Images list. The `sha512sum` check reports `OK` for the file.

### Troubleshooting

- **Checksum mismatch:** delete the file and download it again. Never install from an image that fails verification.
- **"No space left on device":** check `df -h /var/lib/vz`. Remove old ISOs or use `data-hdd` once Project 9 is complete.
- **ISO missing from the VM wizard:** the storage must have the *ISO image* content type enabled (**Datacenter → Storage → Edit → Content**).

### Verification

- [ ] `pvesm list local --content iso` lists the Debian image.
- [ ] The checksum check passed.

### Clean-up / rollback

Keep the ISOs for Projects 4 and 5. To remove one later, use the **Remove** button in the GUI, or run:

```bash
pvesm free local:iso/debian-13.<x>.0-amd64-netinst.iso
```

## 46.5 Project 4 — Create a Debian VM

**Learning objectives:** create `vm-debian01` (ID 100) with sensible modern defaults, install Debian 13, and integrate the QEMU guest agent.

**Required equipment:** `pve01` with about 34 GB free on `local-lvm`, and the Debian ISO from Project 3.

**Prerequisites:** Projects 1–3; Chapter 13 (first virtual machine).

**Estimated time:** 45 minutes.

### Steps

1. **GUI:** click **Create VM**.
   - *General:* node `pve01`, VM ID `100`, name `vm-debian01`.
   - *OS:* the Debian ISO from `local`, guest OS type Linux.
   - *System:* machine `q35`, BIOS `OVMF (UEFI)`, add an EFI disk on `local-lvm`, SCSI controller *VirtIO SCSI single*, tick **Qemu Agent**.
   - *Disks:* bus SCSI, storage `local-lvm`, size 32 GiB. Tick **Discard** and **IO thread**.
   - *CPU:* 1 socket, 2 cores, and leave the default CPU type (this keeps live migration possible in Project 19).
   - *Memory:* 2048 MiB.
   - *Network:* bridge `vmbr0`, model *VirtIO (paravirtualized)*.
2. **CLI equivalent:**

   ```bash
   qm create 100 --name vm-debian01 --ostype l26 --machine q35 \
     --bios ovmf --efidisk0 local-lvm:1,efitype=4m,pre-enrolled-keys=1 \
     --scsihw virtio-scsi-single \
     --scsi0 local-lvm:32,discard=on,iothread=1 \
     --ide2 local:iso/debian-13.<x>.0-amd64-netinst.iso,media=cdrom \
     --boot 'order=scsi0;ide2' --cores 2 --memory 2048 \
     --net0 virtio,bridge=vmbr0 --agent enabled=1
   ```

3. Start the VM (`qm start 100`) and open **Console**. Install Debian 13: hostname `vm-debian01`, domain `htlab.internal`, user `htadmin`, and select *SSH server* and *standard system utilities*.
4. After the first boot, set the static address `192.168.10.100/24` with gateway `192.168.10.1` in `/etc/network/interfaces` (Chapter 13 shows the file), then install the guest agent:

   ```bash
   sudo apt update && sudo apt install -y qemu-guest-agent
   sudo systemctl start qemu-guest-agent
   ```

5. Remove the ISO from the virtual CD drive: **Hardware → CD/DVD Drive → Edit → Do not use any media**, or `qm set 100 --ide2 none,media=cdrom`.

::: {.screenshot id="fig-46-06"}
**Figure 46.6 —** Create VM wizard, System tab, for vm-debian01.
*Capture:* Create: Virtual Machine → System tab with q35, OVMF (UEFI), EFI storage local-lvm, VirtIO SCSI single and Qemu Agent ticked.
:::

::: {.screenshot id="fig-46-07"}
**Figure 46.7 —** Summary panel of VM 100 showing the IP address reported by the guest agent.
*Capture:* vm-debian01 → Summary, status running, IPs field showing 192.168.10.100.
:::

### Expected results

VM 100 boots from its own disk. The **Summary** panel shows `192.168.10.100` (reported by the guest agent), and `ssh htadmin@192.168.10.100` from `admin-pc` reaches a Debian 13 shell.

### Troubleshooting

- **The VM boots into the UEFI shell:** the boot order is wrong or the ISO was detached too early. Check **Options → Boot Order**.
- **"Secure Boot violation":** the image is not signed for the pre-enrolled keys. Debian's official images are signed. Re-download the image, or recreate the EFI disk without pre-enrolled keys (Chapter 13).
- **No IP in Summary:** the agent is not running in the guest, or **Qemu Agent** is not enabled in **Options**. A full shutdown and start (not a reboot) is needed after enabling it.

### Verification

- [ ] `qm status 100` prints `status: running`.
- [ ] `qm guest cmd 100 ping` returns without error.
- [ ] `ping -c 3 192.168.10.100` succeeds from `pve01`.
- [ ] `qm config 100` shows `agent: enabled=1` and `scsi0: local-lvm:vm-100-disk-1,...`.

### Clean-up / rollback

Keep VM 100: later projects clone and migrate it. If the installation went badly wrong, destroy the VM and start again (see the warning in Project 7 before using `qm destroy`).

## 46.6 Project 5 — Create a Windows VM

**Learning objectives:** create `vm-win11` (ID 101) with UEFI, Secure Boot and a virtual Trusted Platform Module (TPM) 2.0, load VirtIO drivers during setup, and install the guest tools.

**Required equipment:** `pve01` with 8 GB RAM and 82 GB of `local-lvm` to spare, a Windows 11 ISO and a **valid Windows licence**, and `virtio-win.iso` from Project 3.

**Prerequisites:** Projects 1–3; Chapter 14 (Windows virtual machine).

**Estimated time:** 75 minutes.

::: note
This project meets Windows 11's requirements properly, with a virtual TPM and Secure Boot. Do not use registry or installer workarounds to bypass hardware or licensing checks.
:::

### Steps

1. **GUI:** in **Create VM**:
   - *General:* ID `101`, name `vm-win11`.
   - *OS:* Windows 11 ISO, type *Microsoft Windows*, version *11/2022/2025*. Tick **Add additional drive for VirtIO drivers** and select `virtio-win.iso` (if your version's wizard does not offer this, add a second CD/DVD drive after creation).
   - *System:* `q35`, `OVMF (UEFI)`, EFI disk and **TPM** state on `local-lvm` (TPM version v2.0), VirtIO SCSI single, Qemu Agent ticked.
   - *Disks:* SCSI, 80 GiB, Discard and IO thread.
   - *CPU:* 4 cores. *Memory:* 8192 MiB. *Network:* `vmbr0`, VirtIO.
2. **CLI equivalent:**

   ```bash
   qm create 101 --name vm-win11 --ostype win11 --machine q35 \
     --bios ovmf --efidisk0 local-lvm:1,efitype=4m,pre-enrolled-keys=1 \
     --tpmstate0 local-lvm:1,version=v2.0 \
     --scsihw virtio-scsi-single \
     --scsi0 local-lvm:80,discard=on,iothread=1 \
     --ide2 local:iso/<WINDOWS-11-ISO>.iso,media=cdrom \
     --ide0 local:iso/virtio-win.iso,media=cdrom \
     --cores 4 --memory 8192 --net0 virtio,bridge=vmbr0 --agent enabled=1
   ```

3. Start the VM and press a key at the "Press any key to boot from CD" prompt.
4. When Setup reports that no disk was found, choose **Load driver**, browse to the VirtIO CD, and select the `vioscsi` driver folder for Windows 11 `amd64`. The 80 GB disk appears.
5. Finish installation. Then run the VirtIO guest tools installer from the VirtIO CD (it installs the network, balloon and other drivers plus the QEMU guest agent).
6. Set the static IP address `192.168.10.101/24`, gateway and DNS `192.168.10.1`, and computer name `vm-win11`. Activate Windows with your licence.

::: {.screenshot id="fig-46-08"}
**Figure 46.8 —** Windows Setup "Load driver" step showing the VirtIO SCSI driver.
*Capture:* Windows 11 Setup driver selection list with the Red Hat VirtIO SCSI pass-through controller highlighted.
:::

### Expected results

Windows 11 boots from the SCSI disk. Device Manager shows no unknown devices, the **Summary** panel in Proxmox VE shows `192.168.10.101`, and Windows Security reports that a TPM 2.0 is present.

### Troubleshooting

- **"This PC can't run Windows 11":** the TPM state or EFI disk is missing, or the BIOS is set to SeaBIOS. Check **Hardware**.
- **No network after installation:** the VirtIO network driver is not installed. Run the guest tools installer again.
- **Very slow installation:** check that the disk bus is SCSI (not IDE) and that the host is not swapping (`free -h`).

### Verification

- [ ] `qm config 101` shows `tpmstate0`, `efidisk0` and `bios: ovmf`.
- [ ] `qm guest cmd 101 ping` succeeds.
- [ ] Remote Desktop or console login works, and `ping 192.168.10.1` succeeds inside Windows.

### Clean-up / rollback

Detach both ISOs when you have finished (`qm set 101 --ide2 none,media=cdrom --ide0 none,media=cdrom`). Keep the VM, or take a snapshot named `clean-install` (`qm snapshot 101 clean-install`) so that you can return to a fresh state later with `qm rollback 101 clean-install`.

## 46.7 Project 6 — Create an unprivileged LXC

**Learning objectives:** download a container template, create `ct-debian01` (ID 200) as an unprivileged container, and confirm the user-ID mapping that makes it safer than a privileged container.

**Required equipment:** `pve01` with about 9 GB free on `local-lvm`, and internet access for the template download.

**Prerequisites:** Projects 1–2; Chapter 16 (introduction to LXC) and Chapter 17 (creating containers).

**Estimated time:** 30 minutes.

### Steps

1. **Template (GUI):** **local (pve01) → CT Templates → Templates**, search for `debian-13-standard` and click **Download**.
2. **Template (CLI):**

   ```bash
   pveam update
   pveam available --section system | grep debian-13
   pveam download local debian-13-standard_<VERSION>_amd64.tar.zst
   ```

3. **GUI:** click **Create CT**.
   - *General:* CT ID `200`, hostname `ct-debian01`, **Unprivileged container** ticked, **Nesting** ticked, root password, and optionally your SSH public key.
   - *Template:* `local` → `debian-13-standard_...`.
   - *Disks:* `local-lvm`, 8 GiB. *CPU:* 1 core. *Memory:* 512 MiB, swap 512 MiB.
   - *Network:* `eth0` on `vmbr0`, static IPv4 `192.168.10.200/24`, gateway `192.168.10.1`.
   - *DNS:* domain `htlab.internal`, server `192.168.10.1`.
4. **CLI equivalent** (this version sets the root password afterwards, so that the password does not end up in your shell history):

   ```bash
   pct create 200 \
     local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
     --hostname ct-debian01 --unprivileged 1 --features nesting=1 \
     --cores 1 --memory 512 --swap 512 --rootfs local-lvm:8 \
     --net0 name=eth0,bridge=vmbr0,ip=192.168.10.200/24,gw=192.168.10.1 \
     --nameserver 192.168.10.1 --searchdomain htlab.internal \
     --ssh-public-keys /root/.ssh/authorized_keys
   pct start 200
   pct exec 200 -- passwd root
   ```

5. Update the container: `pct exec 200 -- bash -c "apt update && apt -y full-upgrade"`.

::: {.screenshot id="fig-46-09"}
**Figure 46.9 —** Create CT wizard, General tab, with Unprivileged container ticked.
*Capture:* Create: LXC Container → General with CT ID 200, hostname ct-debian01, Unprivileged container and Nesting ticked. Password fields masked.
:::

### Expected results

Container 200 starts within a few seconds, responds to ping at `192.168.10.200`, and `pct enter 200` gives a root shell inside it. The configuration shows `unprivileged: 1`.

### Troubleshooting

- **Template download fails:** run `pveam update` first, and check the host's DNS and internet access.
- **Container starts but has no network:** check the gateway, and that `vmbr0` (not `vmbr1`) was selected.
- **`apt` errors about locale:** harmless on first boot. Run `dpkg-reconfigure locales` inside the container.

### Verification

- [ ] `pct config 200 | grep unprivileged` prints `unprivileged: 1`.
- [ ] `pct exec 200 -- cat /proc/self/uid_map` shows `0 100000 65536` (container root is host UID 100000).
- [ ] `ping -c 3 192.168.10.200` succeeds.

### Clean-up / rollback

Keep container 200: Project 18 deletes and restores it on purpose. If creation failed partway, see the `pct destroy` warning in Project 18 before removing it.

## 46.8 Project 7 — Clone a VM

**Learning objectives:** make a full clone of `vm-debian01`, understand why a clone needs a new identity before it joins the network, and give it one safely.

**Required equipment:** `pve01` with about 34 GB free on `local-lvm`.

**Prerequisites:** Project 4; Project 2 (for `vmbr1`); Chapter 15 (managing virtual machines).

**Estimated time:** 30 minutes.

### Steps

1. Shut down VM 100 cleanly so the clone is consistent: `qm shutdown 100`.
2. **GUI:** right-click `vm-debian01` → **Clone**. Target node `pve01`, VM ID `190`, name `vm-clone-test`, mode **Full Clone**, target storage `local-lvm`. Click **Clone**.
3. **CLI equivalent:**

   ```bash
   qm clone 100 190 --name vm-clone-test --full 1 --storage local-lvm
   ```

4. Before starting the clone, move its network card to the isolated bridge so that its duplicate static IP address cannot clash with VM 100. **GUI:** **Hardware → Network Device → Edit → Bridge `vmbr1`** (the MAC address is kept). **CLI:** copy the MAC address from `qm config 190 | grep net0`, then run:

   ```bash
   qm set 190 --net0 virtio=<MAC-FROM-CONFIG>,bridge=vmbr1
   ```

5. Start both VMs (`qm start 100`, `qm start 190`). In the clone's console, give it a new identity:

   ```bash
   sudo hostnamectl set-hostname vm-clone-test
   sudo rm -f /etc/machine-id /var/lib/dbus/machine-id
   sudo systemd-machine-id-setup
   sudo rm -f /etc/ssh/ssh_host_*
   sudo dpkg-reconfigure openssh-server
   ```

6. Edit `/etc/network/interfaces` in the clone to use `10.99.0.190/24` (no gateway on the isolated network), and update `/etc/hosts` with the new hostname.

::: {.screenshot id="fig-46-10"}
**Figure 46.10 —** Clone dialog for VM 100 configured as a full clone to ID 190.
*Capture:* Clone VM dialog with target node pve01, VM ID 190, name vm-clone-test, Mode Full Clone, target storage local-lvm.
:::

### Expected results

VM 190 appears in the tree with its own disk (`vm-190-disk-1`), a different MAC address from VM 100, and, after step 5, a unique machine ID and new SSH host keys.

### Troubleshooting

- **"Linked clone feature is not supported":** linked clones are only possible from templates (Project 8). Use a full clone here.
- **Two machines answer on 192.168.10.100:** the clone was started on `vmbr0` with the old configuration. Stop VM 190 at once and repeat step 4.
- **Clone is slow:** full clones copy every block of data. That is normal on HDDs.

### Verification

- [ ] `qm config 190` shows `bridge=vmbr1` and a different `virtio=` MAC from `qm config 100`.
- [ ] `cat /etc/machine-id` differs between the two VMs.
- [ ] VM 100 is still reachable at `192.168.10.100`.

### Clean-up / rollback

::: warning
**Destructive operation.** `qm destroy` deletes the VM's configuration and all of its disks. **Check first:** run `qm config 190` and confirm the name is `vm-clone-test`, not `vm-debian01`. **Recovery:** only from a backup. Clones are not backed up unless you added them to a job.
:::

```bash
qm stop 190
qm destroy 190 --purge 1
```

## 46.9 Project 8 — Create a reusable template

**Learning objectives:** build `tpl-debian13` (ID 9000) from the official Debian cloud image with cloud-init, convert it to a template, and deploy a linked clone in under a minute.

**Required equipment:** `pve01`, internet access, and about 3 GB on `local` plus space on `local-lvm`.

**Prerequisites:** Projects 1–4; Chapter 15 (templates and cloud-init).

**Estimated time:** 45 minutes.

### Steps

1. Download the Debian 13 *genericcloud* `amd64` image (QCOW2 format) from Debian's official cloud image site (`cloud.debian.org`, the `trixie` → `latest` directory) and check it against the published SHA-512 checksums:

   ```bash
   mkdir -p /var/lib/vz/import-tmp && cd /var/lib/vz/import-tmp
   wget https://cloud.debian.org/images/cloud/trixie/latest/\
   debian-13-genericcloud-amd64.qcow2
   wget https://cloud.debian.org/images/cloud/trixie/latest/SHA512SUMS
   sha512sum --check --ignore-missing SHA512SUMS
   ```

2. Create the VM shell and import the disk (CLI is the practical route here):

   ```bash
   qm create 9000 --name tpl-debian13 --ostype l26 --machine q35 \
     --cores 2 --memory 2048 --net0 virtio,bridge=vmbr0 \
     --scsihw virtio-scsi-single --agent enabled=1 \
     --serial0 socket --vga serial0
   qm set 9000 --scsi0 local-lvm:0,import-from=\
   /var/lib/vz/import-tmp/debian-13-genericcloud-amd64.qcow2,discard=on
   qm disk resize 9000 scsi0 32G
   qm set 9000 --ide2 local-lvm:cloudinit --boot order=scsi0
   qm set 9000 --ciuser htadmin --sshkeys /root/.ssh/authorized_keys \
     --ipconfig0 ip=dhcp --nameserver 192.168.10.1 \
     --searchdomain htlab.internal
   ```

3. **GUI review:** open VM 9000 → **Cloud-Init** and check the user, SSH key and IP configuration (DHCP). Do not start the VM. A template should never have booted with a real identity.
4. Convert it to a template. **GUI:** right-click → **Convert to template**. **CLI:** `qm template 9000`.
5. Test the template with a linked clone that has a static address:

   ```bash
   qm clone 9000 191 --name vm-tpl-test
   qm set 191 --ipconfig0 ip=192.168.10.191/24,gw=192.168.10.1
   qm start 191
   ```

::: {.screenshot id="fig-46-11"}
**Figure 46.11 —** Cloud-Init panel of template 9000.
*Capture:* tpl-debian13 → Cloud-Init showing User htadmin, SSH public key (truncated), DNS domain htlab.internal, IP Config ip=dhcp.
:::

::: note
The address `192.168.10.191` is a temporary practice address outside the router's DHCP pool. It is released when you destroy VM 191 in the clean-up step.
:::

### Expected results

VM 9000 shows a template icon and cannot be started. Clone 191 boots in well under a minute, and `ssh htadmin@192.168.10.191` works with your key and no password. Its disk is a thin linked clone (named like `base-9000-disk-0/vm-191-disk-0` on `local-lvm`).

### Troubleshooting

- **The clone boots but has no SSH key:** the cloud-init drive is missing. Check that `ide2: local-lvm:vm-9000-cloudinit` exists in the template configuration.
- **Black console:** the cloud image uses a serial console. Use **Console → xterm.js**, or keep `--vga serial0`.
- **`import-from` refused:** importing from an absolute path is limited to `root@pam`. Run the command as root in the node shell.

### Verification

- [ ] `qm config 9000 | grep template` prints `template: 1`.
- [ ] `qm config 191` shows a disk that references `base-9000`.
- [ ] `ssh htadmin@192.168.10.191 hostname` prints `vm-tpl-test`.

### Clean-up / rollback

Destroy the test clone (`qm stop 191 && qm destroy 191 --purge 1`), after checking the ID as in Project 7. Delete the downloaded image with `rm -r /var/lib/vz/import-tmp`. Keep template 9000: Project 12 uses it.

## 46.10 Project 9 — Add local storage

**Learning objectives:** identify disks safely, add the directory storage `data-hdd`, and (Part B) create the ZFS mirror `tank` and register it as `tank-zfs`.

**Required equipment:** Part A needs one spare disk. Part B needs two identical spare disks (the reference build uses 2 × 2 TB HDDs). If you only have two spare disks, complete Part B and add `data-hdd` later on another disk, as Chapters 10 and 11 discuss.

**Prerequisites:** Project 1; Chapter 10 (local storage) and Chapter 11 (ZFS).

**Estimated time:** 45 minutes.

::: warning
**Destructive operation.** Partitioning, formatting and `zpool create` erase the selected disks completely. **Check first:** run `lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINTS` and `ls -l /dev/disk/by-id/`, and match model *and* serial number against the labels on the physical disks. Never select the disk that holds `/` or the `pve` volume group. **Recovery:** none. Data on a wiped disk can only come from a backup.
:::

### Steps — Part A: directory storage `data-hdd`

1. Identify the disk (the book uses `/dev/sdc` as the example; yours may differ).
2. **GUI route:** **pve01 → Disks → Directory → Create: Directory**. Select the disk, filesystem `ext4`, name `data-hdd`, and tick **Add Storage**. The GUI mounts it under `/mnt/pve/data-hdd`.
3. **CLI route** (mounts at the book's canonical path `/mnt/data-hdd`):

   ```bash
   wipefs --all /dev/sdc
   parted -s /dev/sdc mklabel gpt mkpart data-hdd ext4 0% 100%
   mkfs.ext4 -L data-hdd /dev/sdc1
   mkdir -p /mnt/data-hdd
   echo "UUID=$(blkid -s UUID -o value /dev/sdc1) /mnt/data-hdd ext4 \
   defaults,nofail 0 2" >> /etc/fstab
   systemctl daemon-reload && mount /mnt/data-hdd
   pvesm add dir data-hdd --path /mnt/data-hdd \
     --content backup,iso --is_mountpoint yes
   ```

### Steps — Part B: ZFS mirror `tank`

4. **GUI route:** **pve01 → Disks → ZFS → Create: ZFS**. Name `tank`, RAID level *Mirror*, compression `lz4`, `ashift` 12. Select both disks and tick **Add Storage** (then rename the storage ID to `tank-zfs` if the dialog used the pool name).
5. **CLI route:**

   ```bash
   zpool create -o ashift=12 -O compression=lz4 tank mirror \
     /dev/disk/by-id/ata-<DISK-A-MODEL_SERIAL> \
     /dev/disk/by-id/ata-<DISK-B-MODEL_SERIAL>
   pvesm add zfspool tank-zfs --pool tank --content images,rootdir \
     --sparse 1
   ```

::: {.screenshot id="fig-46-12"}
**Figure 46.12 —** Create ZFS dialog with two disks selected as a mirror.
*Capture:* pve01 → Disks → ZFS → Create: ZFS with name tank, RAID Level Mirror, compression lz4, ashift 12, two HDDs ticked. Serial numbers may be blurred.
:::

### Expected results

**Datacenter → Storage** lists `data-hdd` (Directory, content VZDump backup file and ISO image) and `tank-zfs` (ZFS, content Disk image and Container). `zpool status tank` shows a `mirror-0` vdev with both disks `ONLINE`.

### Troubleshooting

- **"Disk is in use" in the GUI:** the disk still carries old partitions or a filesystem signature. After triple-checking that it is the right disk, use **Disks → Wipe Disk**, or `wipefs --all`.
- **`data-hdd` storage shows as inactive after a reboot:** the fstab entry is wrong, or the mount failed. `is_mountpoint yes` stops Proxmox VE writing to the empty directory in that case, which is exactly why you set it. Check with `findmnt /mnt/data-hdd`.
- **Pool not imported at boot:** see Chapter 11 on `zfs-import-cache` and by-id device names.

### Verification

- [ ] `pvesm status` shows `data-hdd` and `tank-zfs` as `active`.
- [ ] `df -h /mnt/data-hdd` shows the new filesystem.
- [ ] `zpool status -x` prints `all pools are healthy`.

### Clean-up / rollback

Keep both storages for later projects. To undo Part A: `pvesm remove data-hdd`, `umount /mnt/data-hdd`, and remove the fstab line. Undoing Part B means `pvesm remove tank-zfs` followed by `zpool destroy tank`. Read the `zpool destroy` warning in Chapter 47 first.

## 46.11 Project 10 — Configure network storage

**Learning objectives:** connect `pve01` to the NFS export and SMB/CIFS share on `nas01`, as storages `nas-nfs` and `nas-smb`, for backups and ISO images.

**Required equipment:** `nas01` (192.168.10.20) exporting `/srv/nfs/proxmox` over the Network File System (NFS) and sharing `proxmox` over Server Message Block (SMB), plus a dedicated SMB account (`<SMB-USER>`).

**Prerequisites:** Projects 1–2; Chapter 12 (network storage), which also shows the server-side configuration of `nas01`.

**Estimated time:** 40 minutes.

### Steps

1. On `nas01`, make sure the NFS export allows `pve01` only, for example `/srv/nfs/proxmox 192.168.10.10(rw,sync,no_subtree_check,no_root_squash)` in `/etc/exports`. Chapter 12 explains the security trade-off of `no_root_squash`.
2. From `pve01`, check what the NAS offers:

   ```bash
   pvesm scan nfs 192.168.10.20
   pvesm scan cifs 192.168.10.20 --username <SMB-USER> \
     --password '<STRONG-PASSWORD>'
   ```

3. **GUI:** **Datacenter → Storage → Add → NFS**. ID `nas-nfs`, server `192.168.10.20`, export `/srv/nfs/proxmox`, content *VZDump backup file* and *ISO image*. Then **Add → SMB/CIFS**. ID `nas-smb`, server `192.168.10.20`, username `<SMB-USER>`, password, share `proxmox`, the same content types.
4. **CLI equivalent:**

   ```bash
   pvesm add nfs nas-nfs --server 192.168.10.20 \
     --export /srv/nfs/proxmox --content backup,iso
   pvesm add cifs nas-smb --server 192.168.10.20 --share proxmox \
     --username <SMB-USER> --password '<STRONG-PASSWORD>' \
     --content backup,iso
   ```

   Leading the command with a space keeps the password out of the shell history if `HISTCONTROL` includes `ignorespace`. Proxmox VE stores it in `/etc/pve/priv/storage/nas-smb.pw`.

::: {.screenshot id="fig-46-13"}
**Figure 46.13 —** Add NFS storage dialog for nas-nfs.
*Capture:* Datacenter → Storage → Add: NFS with ID nas-nfs, server 192.168.10.20, export /srv/nfs/proxmox selected from the drop-down, content VZDump backup file and ISO image.
:::

### Expected results

Both storages appear under `pve01` with a usage bar. They are mounted at `/mnt/pve/nas-nfs` and `/mnt/pve/nas-smb`.

### Troubleshooting

- **Export list empty:** the NFS server is not running, or a firewall between the hosts blocks it. Test with `showmount -e 192.168.10.20` (from the `nfs-common` package).
- **"Permission denied" writing backups to NFS:** root squashing maps `root` to `nobody`. Adjust the export as Chapter 12 explains.
- **SMB "mount error(13)":** wrong credentials or domain. Try `smbclient -L //192.168.10.20 -U <SMB-USER>`.
- **Storage shows a grey question mark:** the NAS is unreachable. Check `ping 192.168.10.20` and `pvesm status`.

### Verification

- [ ] `pvesm status` lists `nas-nfs` and `nas-smb` as `active`.
- [ ] `touch /mnt/pve/nas-nfs/test && rm /mnt/pve/nas-nfs/test` succeeds.
- [ ] `findmnt -t nfs,nfs4,cifs` shows both mounts.

### Clean-up / rollback

Keep both storages. Project 17 writes backups to `nas-nfs`. To remove a storage definition (this does not delete files on the NAS), run `pvesm remove nas-smb`.

## 46.12 Project 11 — Build a Samba file server

**Learning objectives:** create `ct-files01` (ID 201) with its data on the ZFS dataset `tank/shared` through a bind mount, map ownership correctly for an unprivileged container, and publish the `shared` share with Samba.

**Required equipment:** `pve01` with the `tank` pool from Project 9, and a Windows, macOS or Linux client (`admin-pc`).

**Prerequisites:** Projects 6 and 9; Chapter 18 (LXC storage and mount points) and Chapter 24 (Linux file server).

**Estimated time:** 60 minutes.

![Figure 46.14 — How container UIDs map to host UIDs for the bind-mounted share](../../05_Diagrams/svg/d24-lxc-uid-mapping.svg){#fig-46-14}

### Steps

1. Create the dataset on the host and the container (adjust the template version):

   ```bash
   zfs create tank/shared
   pct create 201 \
     local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
     --hostname ct-files01 --unprivileged 1 --features nesting=1 \
     --cores 2 --memory 1024 --swap 512 --rootfs local-lvm:8 \
     --net0 name=eth0,bridge=vmbr0,ip=192.168.10.201/24,gw=192.168.10.1 \
     --nameserver 192.168.10.1 --searchdomain htlab.internal
   ```

2. Add the bind mount. **GUI:** bind mounts cannot be created in the GUI, so use the CLI:

   ```bash
   pct set 201 --mp0 /tank/shared,mp=/srv/samba/shared
   ```

3. Inside the container (`pct start 201 && pct enter 201`), create the user and group:

   ```bash
   apt update && apt install -y samba
   groupadd --gid 1001 smbshare
   useradd --uid 1000 --create-home --groups smbshare htadmin
   smbpasswd -a htadmin
   ```

4. On the **host**, give the dataset to the mapped IDs (container UID 1000 is host UID 101000, and container GID 1001 is host GID 101001):

   ```bash
   chown 101000:101001 /tank/shared
   chmod 2770 /tank/shared
   ```

5. Back in the container, append the share to `/etc/samba/smb.conf`, check the syntax with `testparm`, and restart Samba:

   ```ini
   [shared]
      path = /srv/samba/shared
      read only = no
      valid users = @smbshare
      force group = smbshare
      create mask = 0660
      directory mask = 2770
   ```

   ```bash
   testparm -s && systemctl restart smbd
   ```

6. From `admin-pc`, open `\\192.168.10.201\shared` (Windows) or `smb://192.168.10.201/shared` (macOS/Linux) and sign in as `htadmin`.

::: {.screenshot id="fig-46-15"}
**Figure 46.15 —** The shared folder on ct-files01 opened from Windows File Explorer.
*Capture:* File Explorer at \\192.168.10.201\shared with a test folder and file created by htadmin.
:::

### Expected results

You can create, rename and delete files in the share. On the host, `ls -ln /tank/shared` shows new files owned by `101000` with group `101001`.

### Troubleshooting

- **"Permission denied" when writing:** the host ownership in step 4 does not match the mapped IDs. Compare `pct exec 201 -- id htadmin` with `ls -ln /tank/shared`.
- **Share not visible:** run `testparm` and check that `smbd` is running. If the Proxmox firewall is enabled for the container (Chapter 22), allow TCP 445 from 192.168.10.0/24.
- **Container will not start after adding `mp0`:** the host path does not exist. Check `zfs list tank/shared`.

### Verification

- [ ] `smbclient -L //192.168.10.201 -U htadmin` lists `shared`.
- [ ] A file created from `admin-pc` appears under `/tank/shared` on the host.
- [ ] `pct config 201` shows `mp0: /tank/shared,mp=/srv/samba/shared`.

::: production
**Lab versus production.** Bind mount points are **not** included in `vzdump` backups of the container. The data in `/tank/shared` needs its own protection: ZFS snapshots replicated elsewhere, an rsync copy, or a file-level backup (Chapters 30 and 34). Project 20 shows the consequences of forgetting this.
:::

### Clean-up / rollback

Keep `ct-files01`, as later projects back it up and restore it. To remove only the share, delete the `[shared]` section and restart `smbd`.

## 46.13 Project 12 — Deploy Docker

**Learning objectives:** deploy `vm-docker01` (ID 110) from the template, and install Docker Engine and the Compose plugin from Docker's official repository.

**Required equipment:** `pve01` with 6 GB RAM and 64 GB of `local-lvm` free, plus internet access.

**Prerequisites:** Project 8; Chapter 25 (Docker and Docker Compose).

**Estimated time:** 45 minutes.

::: note
HT Lab runs Docker inside a VM rather than in an LXC container. The VM has its own kernel, which avoids the nesting and AppArmor complications of Docker in LXC and keeps the container runtime isolated from the host. Chapter 25 discusses the trade-off.
:::

### Steps

1. Deploy the VM from template 9000. **GUI:** right-click `tpl-debian13` → **Clone**, ID `110`, name `vm-docker01`, mode **Full Clone**, storage `local-lvm`. Then set the resources and cloud-init IP. **CLI:**

   ```bash
   qm clone 9000 110 --name vm-docker01 --full 1 --storage local-lvm
   qm set 110 --cores 4 --memory 6144 \
     --ipconfig0 ip=192.168.10.110/24,gw=192.168.10.1
   qm disk resize 110 scsi0 64G
   qm start 110
   ```

2. SSH in (`ssh htadmin@192.168.10.110`) and install the guest agent: `sudo apt update && sudo apt install -y qemu-guest-agent`.
3. Add Docker's repository in deb822 format, as Docker's Debian installation guide describes:

   ```bash
   sudo apt install -y ca-certificates curl
   sudo install -m 0755 -d /etc/apt/keyrings
   sudo curl -fsSL https://download.docker.com/linux/debian/gpg \
     -o /etc/apt/keyrings/docker.asc
   sudo chmod a+r /etc/apt/keyrings/docker.asc
   sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<'SRC'
   Types: deb
   URIs: https://download.docker.com/linux/debian
   Suites: trixie
   Components: stable
   Signed-By: /etc/apt/keyrings/docker.asc
   SRC
   ```

4. Install and test:

   ```bash
   sudo apt update
   sudo apt install -y docker-ce docker-ce-cli containerd.io \
     docker-buildx-plugin docker-compose-plugin
   sudo docker run --rm hello-world
   ```

5. Optionally let `htadmin` run Docker without `sudo` (`sudo usermod -aG docker htadmin`, then log out and back in). Membership of the `docker` group is equivalent to root access on the VM. Grant it only to administrators.

::: {.screenshot id="fig-46-16"}
**Figure 46.16 —** SSH session on vm-docker01 after a successful Docker installation.
*Capture:* Terminal showing `docker version` (client and server sections) and `docker compose version`. Illustrative versions.
:::

### Expected results

`hello-world` prints its welcome message and exits. `systemctl is-active docker` prints `active`. VM 110 shows `192.168.10.110` in its **Summary**.

### Troubleshooting

- **`NO_PUBKEY` or signature errors from `apt`:** the key file is missing or unreadable. Repeat the `curl` and `chmod` lines.
- **Clone still has a 32 GB disk inside the guest:** cloud-init grows the root filesystem on first boot. If you resized after the first boot, reboot once, or follow Chapter 15's procedure for growing the partition.
- **`permission denied ... docker.sock`:** you are not in the `docker` group yet. Log out and back in, or use `sudo`.

### Verification

- [ ] `docker compose version` prints a version string.
- [ ] `qm config 110` shows `cores: 4`, `memory: 6144` and a 64G `scsi0`.
- [ ] `df -h /` inside the VM shows roughly 60 GB or more.

### Clean-up / rollback

Remove the test image with `sudo docker image rm hello-world`. Keep the VM for Projects 13 and 14.

## 46.14 Project 13 — Host a website

**Learning objectives:** publish a static website from an nginx container managed with Docker Compose, with the content kept outside the container.

**Required equipment:** `vm-docker01` from Project 12.

**Prerequisites:** Project 12; Chapter 26 (hosting your first website).

**Estimated time:** 30 minutes.

### Steps

1. Create the project directory and some content:

   ```bash
   sudo mkdir -p /opt/website/html && cd /opt/website
   echo '<h1>Welcome to HT Lab</h1>' | sudo tee html/index.html
   ```

2. Create `/opt/website/compose.yaml`:

   ```yaml
   services:
     web:
       image: nginx:stable-alpine     # official nginx image, small base
       container_name: htlab-web
       restart: unless-stopped        # survive reboots
       ports:
         - "8080:80"                  # host 8080 -> container 80
       volumes:
         - ./html:/usr/share/nginx/html:ro   # content, read-only
   ```

3. Start it and check the logs:

   ```bash
   sudo docker compose up -d
   sudo docker compose ps
   sudo docker compose logs --tail 20 web
   ```

4. **GUI check:** from `admin-pc`, browse to `http://192.168.10.110:8080`.

::: {.screenshot id="fig-46-17"}
**Figure 46.17 —** The HT Lab test page served by nginx on vm-docker01.
*Capture:* Browser at http://192.168.10.110:8080 showing "Welcome to HT Lab".
:::

### Expected results

The page loads from `admin-pc`. Editing `html/index.html` and refreshing the browser shows the change immediately, without restarting the container.

### Troubleshooting

- **Connection refused:** run `docker compose ps` to see whether the container is running. Check port conflicts with `sudo ss -tlnp | grep 8080`.
- **403 Forbidden:** there is no `index.html`, or its permissions prevent nginx reading it. Run `ls -l html/`.
- **YAML errors:** indentation must use spaces, not tabs. Validate with `docker compose config`.

### Verification

- [ ] `curl -s http://192.168.10.110:8080 | grep "HT Lab"` returns the heading.
- [ ] `sudo docker inspect -f '{{.HostConfig.RestartPolicy.Name}}' htlab-web` prints `unless-stopped`.
- [ ] After `sudo reboot` of the VM, the site is back without manual action.

### Clean-up / rollback

Keep the site, because Project 14 puts it behind Traefik. To remove it entirely, run `cd /opt/website && sudo docker compose down` and delete the directory.

## 46.15 Project 14 — Configure a reverse proxy

**Learning objectives:** run Traefik v3 as a reverse proxy on `vm-docker01`, route `www.example.com` to the website, obtain TLS certificates automatically through ACME, and restrict the status site to LAN and VPN clients.

**Required equipment:** `vm-docker01`, and router port forwards for TCP 80 and 443 to `192.168.10.110`. To obtain real certificates you need a domain you control. `example.com` is used as a placeholder throughout, and Let's Encrypt will not issue certificates for it.

**Prerequisites:** Project 13; Chapter 27 (reverse proxies and SSL).

**Estimated time:** 60 minutes.

![Figure 46.18 — Request flow from the internet through Traefik to the HT Lab services](../../05_Diagrams/svg/d14-reverse-proxy.svg){#fig-46-18}

::: warning
**Security-relevant change.** Forwarding ports 80 and 443 exposes `vm-docker01` to the internet. **Check first:** forward only 80/443, only to `192.168.10.110`, and never forward 8006 (the Proxmox web interface). **Recovery:** delete the port forwards on the router. Traffic stops immediately.
:::

### Steps

1. Create a shared Docker network and the Traefik project:

   ```bash
   sudo docker network create proxy
   sudo mkdir -p /opt/traefik/letsencrypt && cd /opt/traefik
   sudo touch letsencrypt/acme.json && sudo chmod 600 letsencrypt/acme.json
   ```

2. Create `/opt/traefik/compose.yaml` (pin a specific v3 release in place of `<V3-TAG>`):

   ```yaml
   services:
     traefik:
       image: traefik:<V3-TAG>
       restart: unless-stopped
       command:
         - --providers.docker=true
         - --providers.docker.exposedbydefault=false
         - --entrypoints.web.address=:80
         - --entrypoints.websecure.address=:443
         - --entrypoints.web.http.redirections.entrypoint.to=websecure
         - --certificatesresolvers.le.acme.email=alerts@example.com
         - --certificatesresolvers.le.acme.storage=/letsencrypt/acme.json
         - --certificatesresolvers.le.acme.httpchallenge.entrypoint=web
         # While testing, use the staging CA to avoid rate limits:
         # - --certificatesresolvers.le.acme.caserver=https://acme-staging-v02.api.letsencrypt.org/directory
       ports:
         - "80:80"
         - "443:443"
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock:ro
         - ./letsencrypt:/letsencrypt
       networks: [proxy]
   networks:
     proxy:
       external: true
   ```

3. Change `/opt/website/compose.yaml` so that the site joins `proxy`, drops its published port, and gains router labels:

   ```yaml
   services:
     web:
       image: nginx:stable-alpine
       container_name: htlab-web
       restart: unless-stopped
       volumes:
         - ./html:/usr/share/nginx/html:ro
       networks: [proxy]
       labels:
         - traefik.enable=true
         - traefik.http.routers.www.rule=Host(`www.example.com`)
         - traefik.http.routers.www.entrypoints=websecure
         - traefik.http.routers.www.tls.certresolver=le
   networks:
     proxy:
       external: true
   ```

4. For the status site (Uptime Kuma, Chapter 29), add an IP allow-list middleware so that only LAN and VPN clients can reach it:

   ```yaml
         - traefik.http.middlewares.lan-only.ipallowlist.sourcerange=192.168.10.0/24,10.10.10.0/24
         - traefik.http.routers.status.middlewares=lan-only
   ```

5. Start Traefik, then recreate the website: `cd /opt/traefik && sudo docker compose up -d`, then `cd /opt/website && sudo docker compose up -d`.
6. Create public DNS `A` records for `www`, `app` and `status` pointing at `203.0.113.10` (your real public address in practice), and add the router port forwards.

::: {.screenshot id="fig-46-19"}
**Figure 46.19 —** Browser certificate details for the site served through Traefik.
*Capture:* Browser padlock → certificate viewer showing the site's certificate issued by Let's Encrypt (or the staging CA). Use your own domain; blur it if required.
:::

### Expected results

`http://www.example.com` redirects to HTTPS and shows the HT Lab page with a valid certificate. Requests to `status.example.com` from outside the allow-listed ranges receive `403 Forbidden`.

### Troubleshooting

- **Traefik logs "unable to obtain ACME certificate":** DNS does not point at your public address yet, or port 80 is not forwarded (the HTTP challenge needs it). Check with `sudo docker compose logs traefik`.
- **404 page not found from Traefik:** the router rule does not match the host name, or the container is not on the `proxy` network or lacks `traefik.enable=true`.
- **Every visitor appears as one IP address and the allow-list blocks everyone:** check the router's port forwarding mode. Chapter 27 explains how source addresses must be preserved.

### Verification

- [ ] `sudo ss -tlnp | grep -E ':80 |:443 '` shows `docker-proxy` listening.
- [ ] `curl -I http://www.example.com` (your domain) returns a redirect to `https://`.
- [ ] `stat -c %a /opt/traefik/letsencrypt/acme.json` prints `600`.
- [ ] Port 8006 is **not** reachable from outside (test from a mobile connection).

### Clean-up / rollback

To roll back to Project 13, remove the router forwards, stop Traefik (`cd /opt/traefik && sudo docker compose down`), and restore the earlier website `compose.yaml` with its `8080:80` port mapping.

## 46.16 Project 15 — Configure WireGuard

**Learning objectives:** build `ct-wg01` (ID 203) as a WireGuard gateway, connect the admin laptop as a peer, and reach the Proxmox web interface remotely without exposing it.

**Required equipment:** `pve01`, a laptop with the WireGuard client, a router that can forward UDP 51820, and a separate internet connection (for example a mobile hotspot) to test from.

**Prerequisites:** Project 6; Chapter 22 (firewalls) and Chapter 23 (WireGuard).

**Estimated time:** 60 minutes.

![Figure 46.20 — WireGuard remote-access path into HT Lab](../../05_Diagrams/svg/d15-wireguard.svg){#fig-46-20}

### Steps

1. Create the container (1 core, 512 MB RAM, 4 GB disk):

   ```bash
   pct create 203 \
     local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
     --hostname ct-wg01 --unprivileged 1 --features nesting=1 \
     --cores 1 --memory 512 --rootfs local-lvm:4 \
     --net0 name=eth0,bridge=vmbr0,ip=192.168.10.203/24,gw=192.168.10.1 \
     --nameserver 192.168.10.1 --onboot 1
   pct start 203 && pct enter 203
   ```

2. Inside the container, install the tools, enable forwarding, and generate keys:

   ```bash
   apt update && apt install -y wireguard-tools iptables
   echo 'net.ipv4.ip_forward = 1' > /etc/sysctl.d/99-wireguard.conf
   sysctl --system
   cd /etc/wireguard && umask 077
   wg genkey | tee server.key | wg pubkey > server.pub
   ```

3. Create `/etc/wireguard/wg0.conf` (generate the laptop's key pair on the laptop):

   ```ini
   [Interface]
   Address = 10.10.10.1/24
   ListenPort = 51820
   PrivateKey = <SERVER-PRIVATE-KEY>
   # NAT VPN clients behind ct-wg01's LAN address
   PostUp = iptables -t nat -A POSTROUTING -s 10.10.10.0/24 -o eth0 -j MASQUERADE
   PostDown = iptables -t nat -D POSTROUTING -s 10.10.10.0/24 -o eth0 -j MASQUERADE

   [Peer]
   # admin laptop
   PublicKey = <LAPTOP-PUBLIC-KEY>
   AllowedIPs = 10.10.10.2/32
   ```

4. Start the interface and enable it at boot: `systemctl enable --now wg-quick@wg0`.
5. On the router, forward **UDP 51820** from `203.0.113.10` to `192.168.10.203`. If the Proxmox firewall is enabled for CT 203, add an inbound rule for UDP 51820 (**CT 203 → Firewall → Add**).
6. Configure the laptop client:

   ```ini
   [Interface]
   PrivateKey = <LAPTOP-PRIVATE-KEY>
   Address = 10.10.10.2/24
   DNS = 192.168.10.1

   [Peer]
   PublicKey = <SERVER-PUBLIC-KEY>
   Endpoint = 203.0.113.10:51820
   AllowedIPs = 10.10.10.0/24, 192.168.10.0/24
   PersistentKeepalive = 25
   ```

::: {.screenshot id="fig-46-21"}
**Figure 46.21 —** WireGuard client on the admin laptop with an active tunnel.
*Capture:* WireGuard client showing tunnel "htlab" active, latest handshake a few seconds ago, transfer counters non-zero. Hide key material.
:::

### Expected results

With the laptop on the mobile hotspot, activating the tunnel lets you open `https://192.168.10.10:8006`. On `ct-wg01`, `wg show` lists the laptop peer with a recent handshake.

### Troubleshooting

- **No handshake:** the port forward is missing or points at the wrong address, the keys are swapped (each side needs the *other* side's public key), or the endpoint address is wrong.
- **Handshake works but the LAN is unreachable:** IP forwarding is off (`sysctl net.ipv4.ip_forward`), or the masquerade rule is missing (`iptables -t nat -S`).
- **`wg-quick` fails with "Operation not supported":** the WireGuard module is not available. It ships with the Proxmox VE kernel; check `lsmod | grep wireguard` on the host and run `modprobe wireguard` there.

### Verification

- [ ] `wg show wg0` lists the peer with `latest handshake` populated.
- [ ] From the laptop, `ping 10.10.10.1` and `ping 192.168.10.10` succeed over the tunnel.
- [ ] Port 8006 is still **not** forwarded on the router.

### Clean-up / rollback

To disable remote access quickly, remove the router forward, or run `systemctl disable --now wg-quick@wg0` in CT 203. To revoke a lost laptop, delete its `[Peer]` block and run `systemctl restart wg-quick@wg0`.

## 46.17 Project 16 — Deploy a database server

**Learning objectives:** build `ct-db01` (ID 202) running PostgreSQL, create the database `htapp` owned by `htapp_user`, allow network access only from `vm-docker01`, and schedule nightly dumps.

**Required equipment:** `pve01` with 2 GB RAM and 16 GB of `local-lvm` free.

**Prerequisites:** Project 6 (and Project 12 for the client test); Chapter 28 (database server).

**Estimated time:** 45 minutes.

### Steps

1. Create and start the container:

   ```bash
   pct create 202 \
     local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
     --hostname ct-db01 --unprivileged 1 --features nesting=1 \
     --cores 2 --memory 2048 --rootfs local-lvm:16 \
     --net0 name=eth0,bridge=vmbr0,ip=192.168.10.202/24,gw=192.168.10.1 \
     --nameserver 192.168.10.1 --onboot 1
   pct start 202 && pct enter 202
   ```

2. Install PostgreSQL and create the role and database:

   ```bash
   apt update && apt install -y postgresql
   pg_lsclusters            # note the version number, e.g. 17
   su - postgres -c "createuser --pwprompt htapp_user"
   su - postgres -c "createdb --owner=htapp_user htapp"
   ```

3. Allow network connections. In `/etc/postgresql/<VER>/main/postgresql.conf` set:

   ```conf
   listen_addresses = 'localhost,192.168.10.202'
   ```

   Append this to `/etc/postgresql/<VER>/main/pg_hba.conf`:

   ```conf
   # TYPE  DATABASE  USER        ADDRESS            METHOD
   host    htapp     htapp_user  192.168.10.110/32  scram-sha-256
   ```

   Then run `systemctl restart postgresql`.
4. Schedule the nightly dump at 00:30, as specified for HT Lab, by creating `/etc/cron.d/htapp-dump`:

   ```conf
   30 0 * * * postgres pg_dump -Fc htapp > /var/backups/postgresql/htapp-$(date +\%F).dump
   ```

   Create the directory first (`install -d -o postgres -m 700 /var/backups/postgresql`), and remember to prune old dumps (Chapter 28).
5. **GUI:** optionally restrict TCP 5432 with a Proxmox firewall rule on CT 202 that accepts only source `192.168.10.110` (Chapter 22).
6. Test from `vm-docker01`:

   ```bash
   sudo apt install -y postgresql-client
   psql -h 192.168.10.202 -U htapp_user -d htapp -c 'SELECT version();'
   ```

::: {.screenshot id="fig-46-22"}
**Figure 46.22 —** psql session from vm-docker01 connected to the htapp database on ct-db01.
*Capture:* Terminal on vm-docker01 showing the psql command and the version() result row. Illustrative version string.
:::

### Expected results

The `psql` test prompts for the `htapp_user` password and returns one row containing the PostgreSQL version. Connections from any other address are rejected with a `pg_hba.conf` error.

### Troubleshooting

- **"Connection refused":** PostgreSQL is still listening only on localhost. Check with `ss -tlnp | grep 5432` inside the container.
- **"no pg_hba.conf entry for host":** the client address or database name in `pg_hba.conf` does not match. Remember to restart or reload after editing.
- **"password authentication failed":** reset the password with `su - postgres -c "psql -c '\password htapp_user'"`.

### Verification

- [ ] `pct exec 202 -- ss -tlnp` shows port 5432 on `192.168.10.202`.
- [ ] The client test from `192.168.10.110` succeeds.
- [ ] A test from `pve01` (`psql -h 192.168.10.202 -U htapp_user htapp`) is refused. This is the correct result.
- [ ] Running the cron command manually creates a dump file in `/var/backups/postgresql`.

### Clean-up / rollback

Keep `ct-db01`. To remove a test dump, delete it from `/var/backups/postgresql`. To withdraw network access, remove the `pg_hba.conf` line and reload PostgreSQL.

## 46.18 Project 17 — Create a scheduled backup

**Learning objectives:** create HT Lab's two backup jobs (daily to Proxmox Backup Server, and a weekly second copy to the NAS), set retention, run a job on demand, and confirm that backups exist.

**Required equipment:** `pbs01` with datastore `store1` added to `pve01` as storage `pbs01-store1` (Chapter 32), and `nas-nfs` from Project 10. **Fallback:** without PBS, point the daily job at `nas-nfs` or `data-hdd` instead.

**Prerequisites:** Projects 10, 11 and 16; Chapter 31 (backup and restore) and Chapter 32 (PBS).

**Estimated time:** 40 minutes.

![Figure 46.23 — HT Lab backup architecture: daily PBS backups, weekly NAS copy and off-site sync](../../05_Diagrams/svg/d16-backup-architecture.svg){#fig-46-23}

### Steps

1. If `pbs01-store1` is not yet defined, add it (the fingerprint is shown on the PBS dashboard, and Chapter 32 explains the dedicated backup user):

   ```bash
   pvesm add pbs pbs01-store1 --server 192.168.10.12 --datastore store1 \
     --username <BACKUP-USER>@pbs --fingerprint <PBS-FINGERPRINT> \
     --password '<STRONG-PASSWORD>' --content backup
   ```

2. **GUI, daily job:** **Datacenter → Backup → Add**. Storage `pbs01-store1`, schedule `01:00`, selection mode *All*, mode *Snapshot*. On the **Retention** tab set keep-daily 7, keep-weekly 4, keep-monthly 6. Set the notification options to reach `alerts@example.com`.
3. **GUI, weekly job:** **Add** again. Storage `nas-nfs`, schedule `sun 03:00`, selection mode *Include selected VMs* with 201 and 202, mode *Snapshot*, compression *ZSTD*, retention keep-last 4.
4. **CLI equivalent** (the jobs are stored in `/etc/pve/jobs.cfg`):

   ```bash
   pvesh create /cluster/backup --schedule '01:00' \
     --storage pbs01-store1 --all 1 --mode snapshot \
     --prune-backups 'keep-daily=7,keep-weekly=4,keep-monthly=6' \
     --comment 'HT Lab daily to PBS'
   pvesh create /cluster/backup --schedule 'sun 03:00' \
     --storage nas-nfs --vmid 201,202 --mode snapshot --compress zstd \
     --prune-backups 'keep-last=4' --comment 'HT Lab weekly NAS copy'
   ```

5. Run the weekly job now to prove it works: select it and click **Run now**. Alternatively, take a one-off backup from the CLI:

   ```bash
   vzdump 201 202 --storage nas-nfs --mode snapshot --compress zstd
   ```

::: {.screenshot id="fig-46-24"}
**Figure 46.24 —** Backup job dialog for the daily PBS job.
*Capture:* Datacenter → Backup → Add/Edit, General tab with storage pbs01-store1, schedule 01:00, selection mode All, mode Snapshot.
:::

::: {.screenshot id="fig-46-25"}
**Figure 46.25 —** Retention settings for the daily backup job.
*Capture:* Same dialog, Retention tab with Keep Daily 7, Keep Weekly 4, Keep Monthly 6.
:::

### Expected results

Both jobs appear under **Datacenter → Backup** with their next run times. The manual run's task log ends with `TASK OK`, and the backups are listed under **nas-nfs → Backups**.

### Troubleshooting

- **Container backup falls back to "suspend" mode:** a mount point on storage that cannot be snapshotted is the usual reason. Read the task log. Remember that bind mounts (such as CT 201's `mp0`) are skipped.
- **PBS storage shows an error or "fingerprint mismatch":** PBS was reinstalled or its certificate changed. Update the fingerprint (Chapter 32).
- **Job never runs:** check that the job is enabled and that the host clock is right (`timedatectl`).

### Verification

- [ ] `pvesh get /cluster/backup` lists both jobs.
- [ ] `pvesm list nas-nfs --content backup` shows archives for 201 and 202.
- [ ] After the first night, `pvesm list pbs01-store1` shows a snapshot for every guest.
- [ ] A notification email arrived at `alerts@example.com` (or the configured target).

### Clean-up / rollback

Keep the jobs. That is the point of this project. To pause a job without deleting it, untick **Enable** in the job dialog. Delete backup archives only through the GUI or `pvesm free`, after reading the warning in Chapter 47.

## 46.19 Project 18 — Restore a deleted laboratory container

**Learning objectives:** prove that a backup can be restored, first beside the original (the safe test) and then after deliberately deleting the original container.

**Required equipment:** `pve01`, container `ct-debian01` (200), and a backup of it on `nas-nfs`, `data-hdd` or `pbs01-store1`.

**Prerequisites:** Projects 6 and 17; Chapter 31 (backup and restore).

**Estimated time:** 30 minutes.

### Steps — Part A: safe restore test

1. Take a fresh backup and note a marker file:

   ```bash
   pct exec 200 -- bash -c 'date > /root/restore-marker.txt'
   vzdump 200 --storage nas-nfs --mode snapshot --compress zstd
   pvesm list nas-nfs --vmid 200
   ```

2. Restore it as ID 9200 **without starting it**, and move it to the isolated bridge so that its IP address does not clash with the original:

   ```bash
   pct restore 9200 \
     nas-nfs:backup/vzdump-lxc-200-<TIMESTAMP>.tar.zst \
     --storage local-lvm
   pct set 9200 --hostname ct-restore-test \
     --net0 name=eth0,bridge=vmbr1,ip=10.99.0.200/24
   pct start 9200
   pct exec 9200 -- cat /root/restore-marker.txt
   ```

### Steps — Part B: delete and restore the original

::: warning
**Destructive operation.** `pct destroy` permanently deletes container 200 and its root disk. **Check first:** confirm that Part A succeeded, that `pvesm list nas-nfs --vmid 200` shows the archive you just made, and that `pct config 200` shows hostname `ct-debian01`. **Recovery:** the restore in step 5. If no valid backup exists, there is no recovery.
:::

3. Record the configuration for comparison: `pct config 200 > /root/ct200-before.txt`.
4. Delete the container. **GUI:** stop it, then **More → Remove**, typing the ID to confirm, with **Purge from job configurations** ticked. **CLI:**

   ```bash
   pct stop 200
   pct destroy 200 --purge 1
   ```

5. Restore it. **GUI:** **nas-nfs → Backups**, select the archive → **Restore**, CT ID `200`, storage `local-lvm`, and **Unique** *unticked* (so that the MAC address is kept). **CLI:**

   ```bash
   pct restore 200 \
     nas-nfs:backup/vzdump-lxc-200-<TIMESTAMP>.tar.zst \
     --storage local-lvm
   pct start 200
   ```

::: {.screenshot id="fig-46-26"}
**Figure 46.26 —** Restore dialog for a container backup on nas-nfs.
*Capture:* nas-nfs → Backups → Restore: CT ID 200, Storage local-lvm, Unique unticked, Start after restore unticked.
:::

### Expected results

In Part A, CT 9200 starts on `vmbr1` and contains the marker file. In Part B, CT 200 is back with the same hostname, IP address and MAC address, and `diff <(pct config 200) /root/ct200-before.txt` shows few or no differences.

### Troubleshooting

- **"CT 200 already exists":** the original has not been deleted. In Part A, use the 9200 ID.
- **Restore fails with a storage error:** the target storage does not allow container content (`rootdir`). Choose `local-lvm` or `tank-zfs`.
- **Because you used `--purge`, the restored container is not in the backup job any more:** add it back under **Datacenter → Backup → Edit**, or keep the *All* selection mode used in Project 17.

### Verification

- [ ] `pct exec 200 -- cat /root/restore-marker.txt` shows the timestamp from step 1.
- [ ] `ping -c 3 192.168.10.200` succeeds.
- [ ] CT 200 is covered by a backup job again.

### Clean-up / rollback

Destroy the test copy after checking the ID with `pct config 9200`, then run `pct stop 9200 && pct destroy 9200 --purge 1`. Record the date and outcome of the restore test in your lab notebook. HT Lab repeats it monthly.

## 46.20 Project 19 — Migrate a guest between hosts

**Learning objectives:** move a VM between `pve01` and `pve02` live, move a container with restart migration, and understand the offline alternative for hosts that are not clustered.

**Required equipment:** `pve02` (192.168.10.11) running the same Proxmox VE version as `pve01`, joined to the same cluster (Chapter 41), with a `local-lvm` storage of its own. A cluster network on `eno2` (10.0.0.0/24) is recommended.

**Prerequisites:** Projects 4 and 6; Chapter 33 (migrating guests) and Chapter 41 (clustering).

**Estimated time:** 45 minutes.

![Figure 46.27 — Migration paths between HT Lab hosts](../../05_Diagrams/svg/d17-migration.svg){#fig-46-27}

### Steps

1. Check cluster health first: `pvecm status` must show `Quorate: Yes`.
2. Detach any ISO from VM 100 (`qm set 100 --ide2 none,media=cdrom`), because a local ISO blocks migration.
3. **GUI, VM 100:** right-click `vm-debian01` → **Migrate**. Target `pve02`, mode online, target storage `local-lvm`. Click **Migrate**. **CLI:**

   ```bash
   qm migrate 100 pve02 --online --with-local-disks \
     --targetstorage local-lvm
   ```

4. While it migrates, run `ping 192.168.10.100` from `admin-pc` and watch for at most a dropped packet or two at the switchover.
5. **Container 200 (restart migration):** containers cannot be live-migrated. The restart mode shuts the container down, moves it, and starts it again:

   ```bash
   pct migrate 200 pve02 --restart --target-storage local-lvm
   ```

6. **No cluster?** Use the offline path from Chapter 33: back up to storage that both hosts can reach (`nas-nfs`), then restore on `pve02` with the same ID, and remove the original only after verifying the copy.

::: {.screenshot id="fig-46-28"}
**Figure 46.28 —** Migrate dialog for VM 100 with target node pve02.
*Capture:* Migrate VM 100 dialog showing source pve01, target pve02, Mode Online, target storage local-lvm, local disk migration notice.
:::

### Expected results

VM 100 and CT 200 appear under `pve02` in the resource tree, and both keep their IP addresses. The task logs end with `TASK OK` (for the VM, the log shows the disk mirror and RAM transfer phases).

### Troubleshooting

- **"can't migrate local disk ... cdrom":** an ISO is still attached (see step 2).
- **"migration aborted" with a CPU error:** the VM uses CPU type `host`, and the two hosts have different CPUs. Use a common model such as the default `x86-64-v2-AES` (Chapter 36).
- **Container fails to migrate:** bind mounts (like CT 201's `mp0`) tie a container to one host. Migrate only containers without them, or follow Chapter 34.
- **Migration is very slow:** it is running over the 1 GbE management link. Chapter 41 shows how to configure a dedicated migration network.

### Verification

- [ ] `pvesh get /cluster/resources --type vm` shows `node: pve02` for 100 and 200.
- [ ] `ssh htadmin@192.168.10.100 uptime` shows an unchanged uptime (live migration does not reboot the VM).
- [ ] CT 200's uptime is reset (restart migration does restart it).

### Clean-up / rollback

Move both guests back: `qm migrate 100 pve01 --online --with-local-disks --targetstorage local-lvm` and `pct migrate 200 pve01 --restart --target-storage local-lvm`.

## 46.21 Project 20 — Recover from a simulated server failure

**Learning objectives:** respond calmly to the loss of `pve01`: assess, decide, restore the critical services in priority order on `pve02` from Proxmox Backup Server, verify them, and plan the return.

**Required equipment:** `pve01`, `pve02`, and `pbs01` holding recent backups of guests 110, 201, 202 and 203 (Project 17). The `nas-nfs` storage can stand in for PBS. Allow plenty of time, and run it when nobody else depends on the lab.

**Prerequisites:** Projects 17–19; Chapter 30 (backup and disaster recovery concepts), Chapter 31 and Chapter 32.

**Estimated time:** 120 minutes.

![Figure 46.29 — Disaster scenarios mapped to recovery methods](../../05_Diagrams/svg/d20-disaster-recovery.svg){#fig-46-29}

::: note
**The simulation.** You will *not* damage any disk. Shut `pve01` down and unplug its network cable, then treat it as if its boot disk has failed. Everything else follows as if the failure were real.
:::

### Steps

1. **Declare and record.** Note the time of "failure" in your lab notebook. Using the backup job history, list which guests were lost and when each was last backed up. That gap is your actual recovery point.
2. **Make `pve02` writable (clustered labs only).** In a two-node cluster, `pve02` alone has no quorum, and `/etc/pve` becomes read-only.

   ::: warning
   **Cluster change.** `pvecm expected 1` tells the surviving node to act alone. If `pve01` came back while both nodes believed they were in charge, the cluster configuration could diverge. **Check first:** confirm that `pve01` is powered off and disconnected. **Recovery:** when `pve01` returns, connect it to the network only after Step 8's preparation. Quorum recalculates automatically once both nodes see each other.
   :::

   ```bash
   pvecm status          # shows "Quorate: No"
   pvecm expected 1
   ```

   (A standalone `pve02` skips this step, but it needs the `pbs01-store1` storage added as in Project 17.)
3. **Find the restore points:**

   ```bash
   pvesm list pbs01-store1 --vmid 203
   pvesm list pbs01-store1 --vmid 202
   ```

4. **Restore in priority order:** remote access first (203), then data (202, 201), then applications (110):

   ```bash
   pct restore 203 pbs01-store1:backup/ct/203/<TIMESTAMP> \
     --storage local-lvm
   pct restore 202 pbs01-store1:backup/ct/202/<TIMESTAMP> \
     --storage local-lvm
   pct restore 201 pbs01-store1:backup/ct/201/<TIMESTAMP> \
     --storage local-lvm
   qmrestore pbs01-store1:backup/vm/110/<TIMESTAMP> 110 \
     --storage local-lvm
   ```

   **GUI:** **pbs01-store1 → Backups**, select each guest's newest snapshot → **Restore**, target storage `local-lvm`.
5. **Deal with CT 201's bind mount.** Its configuration still points at `/tank/shared`, which does not exist on `pve02`, so it will not start. Either restore the share's data from its separate copy into a matching path on `pve02`, or remove the mount point temporarily (`pct set 201 --delete mp0`) and serve a read-only notice until the data is back. This is the gap Project 11 warned about.
6. **Start and verify each service:** `pct start 203`, then confirm a WireGuard handshake. `pct start 202`, then run the `psql` test. `qm start 110`, then load the website and check Traefik.
7. **Record the recovery time.** The time from step 1 to the end of step 6 is your measured recovery time objective (RTO) for this scenario.
8. **Plan the return.** Before `pve01` rejoins the network, it must not start its old guests, which would duplicate IP addresses. Boot it with the cable still unplugged, run `qm set <ID> --onboot 0` and `pct set <ID> --onboot 0` for each restored guest, stop them, then reconnect it. Migrate the guests back (Project 19), or keep them on `pve02` and remove the stale copies from `pve01` after verification.

::: {.screenshot id="fig-46-30"}
**Figure 46.30 —** Restoring ct-db01 on pve02 from Proxmox Backup Server.
*Capture:* pve02 selected; pbs01-store1 → Backups list filtered to 202, Restore dialog open with target storage local-lvm.
:::

### Expected results

Within the session, WireGuard, PostgreSQL and the website run on `pve02` at their usual IP addresses, with data as fresh as the last nightly backup. You have a written timeline with the actual recovery point and recovery time.

### Troubleshooting

- **"cluster not ready - no quorum?" when restoring:** step 2 was skipped on a clustered node.
- **Restore refused because "VM 110 already exists":** the guest configuration is still registered under `pve01` in `/etc/pve`. In a cluster, never restore over it. Follow Chapter 41's guidance on moving a dead node's guest configurations, or restore under a 9100+ ID for the drill.
- **Website up but database errors:** the restored database is older than the application expects. Compare with the nightly `pg_dump` from 00:30 (Project 16), which may be more recent.
- **Services slow on `pve02`:** it may have less RAM than `pve01`. Restore the priority guests only.

### Verification

- [ ] `pct list` and `qm list` on `pve02` show 110, 201, 202 and 203 running.
- [ ] WireGuard handshake, `psql` query and website test all pass.
- [ ] Lab notebook has the failure time, recovery point, recovery time and lessons learned.
- [ ] `pve01` is back without IP conflicts.

### Clean-up / rollback

Return to normal operation as in step 8. If you restored drill copies under 9100+ IDs, destroy them after checking each ID. If you lowered the expected votes, run `pvecm status` once both nodes are back and confirm `Quorate: Yes`. Finally, update your recovery runbook with everything that surprised you. Chapter 42 shows how High Availability (HA) can automate parts of this process, and why it still depends on good backups.

## 46.22 Common mistakes across the projects

- **Skipping verification.** "The task said OK" is not the same as "the service works". Run every checklist item.
- **Reusing static IP addresses.** Clones and restores keep their network configuration. Always check where a copy will connect before starting it.
- **Trusting a backup you have never restored.** Projects 18 and 20 exist because untested backups fail when they are needed most.
- **Forgetting bind-mount data.** Container backups do not include bind mounts. Protect `/tank/shared` separately.
- **Copying placeholders literally.** `<VERSION>`, `<TIMESTAMP>` and `<STRONG-PASSWORD>` must be replaced with real values.

## 46.23 Chapter summary

The twenty projects in this chapter take HT Lab from bare metal to a recoverable, documented environment: installation and networking (Projects 1–3), guests and templates (4–8), storage (9–10), services (11–16), and protection and recovery (17–20). Each one gives you a repeatable procedure with objective checks and a way back. Work through them more than once. By the second pass you will find yourself predicting the verification results before you run them, and that is the confidence a Proxmox VE administrator needs.

## 46.24 Review questions

1. Why does Project 7 move a cloned VM to `vmbr1` before its first boot?
2. In Project 8, why should a template never be booted after cloud-init is configured?
3. What does `is_mountpoint yes` protect against for the `data-hdd` storage?
4. Container 201 runs as unprivileged. Which host UID must own `/tank/shared` so that container user `htadmin` (UID 1000) can write to it, and why?
5. Which ports must be forwarded on the router for Projects 14 and 15, and which port must never be forwarded?
6. Why does Project 18 restore to ID 9200 before deleting the original container?
7. Why can't CT 200 be live-migrated in Project 19, and what does restart migration do instead?
8. In Project 20, what risk does `pvecm expected 1` introduce, and how do you control it?
9. Which piece of HT Lab data is not protected by the container backups of CT 201, and how should it be protected?
10. How do you measure the recovery point and recovery time achieved in Project 20?
