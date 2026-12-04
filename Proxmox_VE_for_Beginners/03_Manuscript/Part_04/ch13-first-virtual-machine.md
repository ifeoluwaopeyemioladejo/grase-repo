# Chapter 13 — Creating Your First Virtual Machine {#ch13}

This is the chapter where HT Lab stops being infrastructure and starts doing work. You will create **vm-debian01**, a Debian 13 "Trixie" virtual machine with ID 100 and the fixed address 192.168.10.100. You will walk through every tab of the Create VM wizard and learn what each option means, why the defaults are what they are, and when you would change them. You will then install Debian from an ISO image through the browser console, install the QEMU guest agent, decide where the VM sits in the host's start-up order, and finally reproduce the whole build with a single `qm create` command.

Nothing here is exotic. A plain Debian server is the most common guest you will ever build, and the decisions you make on these screens — firmware, disk controller, CPU type, memory and network model — repeat for every VM afterwards. Take your time with this chapter; later chapters assume you understand it.

## 13.1 Learning objectives

By the end of this chapter you will be able to:

- Explain what a virtual machine (VM) is in Proxmox VE terms and what the QEMU and KVM components do.
- Complete every tab of the Create VM wizard and justify each choice for a Linux server.
- Choose between the q35 and i440fx machine types and between SeaBIOS and OVMF (UEFI) firmware.
- Configure a virtual disk with the VirtIO SCSI single controller, discard, IO thread and SSD emulation.
- Pick a sensible CPU type and memory size, and understand memory ballooning.
- Install Debian 13 with a static IP address using the noVNC console.
- Install and enable the QEMU guest agent.
- Configure start at boot and start/shutdown order.
- Create, start, inspect and stop the same VM from the command line with `qm`.

**Prerequisites**

- pve01 installed and updated (Chapters 6 and 8), reachable at `https://192.168.10.10:8006`.
- You can log in as `htadmin@pve` with administrator rights (Chapter 8).
- Storage `local` (ISO images) and `local-lvm` (VM disks) available (Chapters 9 and 10).
- About 35 GB free in `local-lvm` and 1 GB free in `local`.

## 13.2 What a virtual machine is in Proxmox VE

A VM is a complete computer made of software. It has a virtual motherboard, a virtual processor, virtual memory, virtual disks and virtual network cards. The guest operating system installed inside it believes it is running on real hardware.

Proxmox VE builds VMs from two cooperating pieces:

- **KVM (Kernel-based Virtual Machine)** is part of the Linux kernel on pve01. It uses the processor's virtualisation extensions (Intel VT-x or AMD-V, which you enabled in the firmware in Chapter 5) so that guest code runs directly on the physical CPU at close to native speed.
- **QEMU (Quick Emulator)** is a user-space program that provides everything else: the emulated motherboard, firmware, disk controllers, network cards and display. Each running VM on pve01 is one QEMU process.

Every VM has a numeric **VM ID** (VMID). HT Lab reserves 100–199 for VMs, 200–299 for containers and 9000 upwards for templates, so the ID alone tells you what kind of guest you are looking at. The VM's configuration lives in a small text file, `/etc/pve/qemu-server/<VMID>.conf`, on the Proxmox cluster file system. Its disks live on whatever storage you choose — for vm-debian01, the LVM-thin pool `local-lvm`.

![Figure 13.1 — VM stack: hardware, Proxmox kernel with KVM, QEMU, guest kernel and applications, compared with a container](../../05_Diagrams/svg/d03-vm-vs-lxc.svg){#fig-13-01}

Figure 13.1 shows where a VM sits. The important point for now is the separate guest kernel: a VM is isolated from the host and from other guests by hardware-assisted virtualisation, which is why it can run any operating system. Chapter 16 compares this with containers.

## 13.3 Getting the Debian 13 installation image

Proxmox VE installs VMs from ISO images stored on a storage that allows the *ISO image* content type. In HT Lab that is `local`.

### 13.3.1 Download from the web interface

1. Open the official Debian download page in your browser on admin-pc and copy the link to the current **netinst** image for **amd64**. The file name follows the pattern `debian-13.X.Y-amd64-netinst.iso`, where `X.Y` is the current point release.
2. In the Proxmox web interface, select **Datacenter → pve01 → local (pve01)** in the resource tree.
3. Choose **ISO Images**, then **Download from URL**.
4. Paste the link and click **Query URL**. Proxmox fills in the file name and size.
5. Expand the hash options if offered, choose **SHA-512**, and paste the checksum published next to the image on the Debian site (in the `SHA512SUMS` file). This lets pve01 verify the download.
6. Click **Download** and wait for the task to finish.

::: {.screenshot id="fig-13-02"}
**Figure 13.2 —** Downloading the Debian 13 netinst ISO directly to `local` storage.
*Capture:* local (pve01) → ISO Images → "Download from URL" dialog with the Debian netinst URL queried, file name filled in and SHA-512 checksum field populated. Hide nothing sensitive.
:::

If pve01 has no direct internet access, download the ISO on admin-pc and use **Upload** in the same panel instead.

### 13.3.2 Command-line alternative

From a shell on pve01 (the **Shell** button for the node, or SSH as root), the ISO directory for `local` is `/var/lib/vz/template/iso`:

```bash
cd /var/lib/vz/template/iso
wget https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/\
debian-13.X.Y-amd64-netinst.iso
wget https://cdimage.debian.org/debian-cd/current/amd64/iso-cd/SHA512SUMS
sha512sum --ignore-missing -c SHA512SUMS
```

Replace `13.X.Y` with the actual version. The last command should print the file name followed by `OK`. If it reports `FAILED`, delete the file and download it again.

## 13.4 The Create VM wizard, tab by tab

Click **Create VM** at the top right of the web interface. Tick **Advanced** at the bottom of the dialog so that every option is visible; several of the settings discussed below are hidden otherwise.

### 13.4.1 General

| Field | HT Lab value | Why |
|---|---|---|
| Node | pve01 | The host that will run the VM |
| VM ID | 100 | First VM in the HT Lab numbering plan |
| Name | vm-debian01 | Matches DNS name vm-debian01.htlab.internal |
| Resource Pool | (empty) | Pools are optional groupings for permissions |
| Start at boot | Ticked | The VM starts when pve01 starts |
| Start/Shutdown order | 2 | See Section 13.8 |
| Startup delay | 30 | Seconds to wait before starting the next guest |

Table 13.1 — General tab values for vm-debian01

Use lower-case names with hyphens. Proxmox VE accepts only valid DNS-style names here, and keeping the VM name identical to the guest's hostname avoids confusion later.

::: {.screenshot id="fig-13-03"}
**Figure 13.3 —** Create VM wizard, General tab, with Advanced ticked.
*Capture:* General tab showing Node pve01, VM ID 100, Name vm-debian01, Start at boot ticked, Start/Shutdown order 2, Startup delay 30.
:::

### 13.4.2 OS

Choose **Use CD/DVD disc image file (iso)**, storage **local**, and select the Debian netinst ISO. Set **Guest OS Type** to **Linux** and **Version** to the current kernel option (for example "7.x - 2.6 Kernel"). The guest type does not install anything; it tells Proxmox VE which defaults to apply and which hardware the guest is likely to support.

### 13.4.3 System

This tab defines the virtual motherboard.

**Graphic card.** Leave **Default**. For a server you only need the console.

**Machine.** Two chipset families are offered:

- **i440fx** emulates an older Intel chipset with a classic PCI bus. It is very widely compatible and is still the default when you leave the field alone.
- **q35** emulates a newer Intel chipset with native PCI Express (PCIe). It is required for PCIe passthrough and is the recommended choice for Windows 11 and modern UEFI guests.

Either works for Debian 13. HT Lab uses **q35** for all new VMs so that every guest is built the same way. When you select q35 you may also see a version selector; leave it on **Latest** unless you have a specific reason to pin a version. Proxmox VE pins the machine version for Windows guests automatically so that a QEMU update does not change the hardware Windows sees.

**BIOS (firmware).** Two firmware types are offered:

- **SeaBIOS** is a traditional PC BIOS. It boots disks with a Master Boot Record (MBR) layout and is the simplest option.
- **OVMF (UEFI)** is an open-source implementation of the Unified Extensible Firmware Interface (UEFI). It supports Secure Boot and GPT boot disks. When you choose OVMF, the wizard asks for an **EFI disk** — a small (4 MB) volume that stores the firmware's settings and boot entries — and offers **Pre-Enroll keys**, which loads the standard Secure Boot keys.

For vm-debian01, **SeaBIOS** is fine and keeps the first build simple. In Chapter 14 you will use OVMF because Windows 11 requires UEFI and Secure Boot. If you prefer UEFI for Linux as well, choose OVMF, put the EFI disk on `local-lvm`, and leave Pre-Enroll keys ticked; Debian's installer supports Secure Boot.

**SCSI Controller.** Choose **VirtIO SCSI single**. VirtIO is a family of *paravirtualised* devices: instead of imitating a real piece of hardware, they use an interface designed for VMs, which is much faster. "Single" means each disk gets its own controller, which is what allows the per-disk IO thread option on the next tab. This is the default for new VMs in current Proxmox VE versions.

**Qemu Agent.** Tick this. The QEMU guest agent is a small service inside the guest that lets the host ask for a clean shutdown, read the guest's IP addresses, and freeze the file systems before snapshots and backups. Ticking the box only adds the virtual communication channel; you must also install the agent inside Debian (Section 13.7).

**Add TPM.** Leave unticked for Linux. Chapter 14 uses a virtual Trusted Platform Module (TPM) for Windows 11.

::: {.screenshot id="fig-13-04"}
**Figure 13.4 —** System tab: machine q35, BIOS SeaBIOS, SCSI controller VirtIO SCSI single, Qemu Agent ticked.
*Capture:* Create VM → System tab with Advanced ticked showing the values above.
:::

### 13.4.4 Disks

The Disks tab creates the first virtual disk.

| Field | HT Lab value | Meaning |
|---|---|---|
| Bus/Device | SCSI 0 | Uses the VirtIO SCSI controller |
| Storage | local-lvm | LVM-thin pool for guest disks |
| Disk size (GiB) | 32 | Thin-provisioned: space used only as written |
| Cache | Default (No cache) | Safest general setting |
| Discard | Ticked | Lets the guest return freed blocks |
| IO thread | Ticked | Separate I/O thread for this disk |
| SSD emulation | Ticked | Tells the guest the disk is solid state |
| Backup | Ticked | Include this disk in backups |

Table 13.2 — Disk settings for vm-debian01

**Bus/Device.** SCSI (through VirtIO SCSI) is the recommended bus. **VirtIO Block** is an older paravirtualised alternative; **SATA** and **IDE** emulate real hardware and are slower, but are useful for guests that have no VirtIO drivers.

**Cache.** The default, *No cache*, means QEMU does not use the host's page cache for the disk, and data is written through to the storage as the guest requests. *Write back* is faster but risks data loss if pve01 loses power, unless your storage is protected. Leave the default unless you have measured a reason to change it.

**Discard.** When the guest deletes files, discard (also called TRIM) lets it tell the storage which blocks are no longer used. On thin storage such as `local-lvm` and ZFS, that space is returned to the pool. Without discard, a thin disk only ever grows.

**IO thread.** Gives the disk its own thread for input/output processing on the host, so a busy disk does not stall the rest of the VM. It requires VirtIO SCSI *single* (or VirtIO Block).

**SSD emulation.** Presents the disk to the guest as a solid-state drive. Some guests then enable discard automatically and avoid spinning-disk optimisations. It does not make the storage faster.

::: {.screenshot id="fig-13-05"}
**Figure 13.5 —** Disks tab: scsi0 on local-lvm, 32 GiB, Discard, IO thread and SSD emulation ticked.
*Capture:* Create VM → Disks tab with Advanced ticked, values as in Table 13.2.
:::

### 13.4.5 CPU

**Sockets and cores.** A VM's vCPU count is *sockets × cores*. Set **Sockets 1, Cores 2**. Use one socket unless you are matching a licence that counts sockets or you have a multi-socket host and are tuning for NUMA (Non-Uniform Memory Access). Two vCPUs is plenty for a small Debian server; you can add more later. Do not give a VM more vCPUs than pve01 has physical threads.

**Type.** The CPU type controls which processor features the guest can see:

- **x86-64-v2-AES** is the default the wizard uses for new VMs in current Proxmox VE releases (shown as "Default (x86-64-v2-AES)"). It exposes a baseline feature set (including the AES instructions for fast encryption) that almost every 64-bit CPU from the last decade supports. Its big advantage is portability: a VM using it can be live-migrated between hosts with different CPU generations, which matters in Part Nine.
- **host** passes through exactly the physical CPU's features. It gives the best performance and access to every instruction set extension, but a VM using it can only be live-migrated to hosts with an identical CPU.
- Other named models (for example **x86-64-v3**) sit between those extremes.

For HT Lab, keep **x86-64-v2-AES** on vm-debian01. If you have one host and never plan to migrate, **host** is a reasonable choice; Chapter 36 discusses the trade-off further.

::: note
The x86-64-v2-AES default is applied by the web interface only. If you omit `--cpu` on the command line or in an API call, the VM falls back to the legacy `kvm64` model. Always set the type explicitly.
:::

### 13.4.6 Memory

Set **Memory (MiB)** to **2048**.

**Ballooning.** With **Ballooning Device** ticked (the default), Proxmox VE adds a virtual "balloon" device to the VM. If you also set a **Minimum memory** lower than the maximum — for example 1024 MiB — the host can reclaim unused memory from the guest when pve01 runs short, by inflating the balloon inside the guest. When minimum and maximum are equal, the device is still useful because it reports the guest's real memory usage to the Proxmox graphs.

For vm-debian01, set Memory 2048 and Minimum memory 1024. Leave ballooning on. Debian's kernel includes the balloon driver.

::: tip
Ballooning is not a substitute for planning. If the sum of guests' minimum memory exceeds what pve01 can provide, guests will slow down or be killed by the out-of-memory handler. Chapter 36 covers memory planning.
:::

### 13.4.7 Network

| Field | HT Lab value |
|---|---|
| Bridge | vmbr0 |
| VLAN Tag | (none) |
| Model | VirtIO (paravirtualised) |
| MAC address | auto |
| Firewall | Ticked |

Table 13.3 — Network settings for vm-debian01

**Bridge.** `vmbr0` is the Linux bridge created by the installer on `eno1` (Chapter 6). It acts as a virtual switch; every guest attached to it is on the 192.168.10.0/24 network. Chapter 20 explains bridges in depth.

**Model.** VirtIO is the fastest. Use **Intel E1000** or **Realtek RTL8139** only for guests without VirtIO drivers.

**Firewall.** Ticking this places the VM's interface behind the Proxmox firewall. Nothing is filtered until you enable and configure the firewall in Chapter 22, but ticking it now saves revisiting every VM later.

### 13.4.8 Confirm

Review the summary. Leave **Start after created** unticked so that you can check the hardware first, then click **Finish**. A task log appears; when it reports `TASK OK`, vm-debian01 appears under pve01 in the resource tree.

Select the VM and open its **Hardware** panel. You should see the memory, processors, BIOS, display, machine, SCSI controller, CD/DVD drive with the ISO, hard disk `scsi0` and network device `net0`.

::: {.screenshot id="fig-13-06"}
**Figure 13.6 —** vm-debian01 Hardware panel after creation.
*Capture:* VM 100 → Hardware, showing Memory 2.00 GiB (min 1.00 GiB), Processors 2 (1 socket, 2 cores) [x86-64-v2-AES], SeaBIOS, q35, VirtIO SCSI single, ide2 ISO, scsi0 32G with discard/iothread/ssd, net0 virtio vmbr0 firewall=1.
:::

## 13.5 Installing Debian 13

### 13.5.1 Opening the console

Select vm-debian01 and click **Start**, then **Console**. The noVNC console opens in the browser and shows the Debian installer boot menu. noVNC is a browser-based Virtual Network Computing (VNC) client; you do not need to install anything on admin-pc.

Choose **Install** (the text installer is lighter over the console than the graphical one).

### 13.5.2 Installer choices for vm-debian01

Work through the screens with these values:

1. **Language** English; **Location** United Kingdom; **Keymap** British English.
2. **Network.** The installer tries DHCP first and will obtain a temporary address from the router's pool (192.168.10.150–199). To set the static address, either press **Esc** when it starts DHCP, or let DHCP finish and then go back with **Configure network manually**. Enter:
   - IP address: `192.168.10.100/24`
   - Gateway: `192.168.10.1`
   - Name server: `192.168.10.1`
3. **Hostname** `vm-debian01`; **Domain name** `htlab.internal`.
4. **Root password.** Leave it **blank**. Debian then disables root login and installs `sudo`, giving the first user administrative rights. This is the HT Lab convention.
5. **Full name / username** `htadmin`; **password** `<STRONG-PASSWORD>`.
6. **Time zone** — the installer offers time zones for the United Kingdom; it will be Europe/London.
7. **Partitioning** Guided – use entire disk; select the 32 GB QEMU disk; **All files in one partition**. Confirm writing changes.

::: warning
**Destructive operation (inside the VM only).** The installer erases the disk you select. In a fresh VM there is only one disk, the empty 32 GB virtual disk, so nothing is lost. If you are installing into a VM that already has data disks attached, check the disk size and name carefully before confirming. Recovery: if you choose the wrong virtual disk, stop the installer, restore that disk from backup (Chapter 31).
:::

8. **Package manager** United Kingdom mirror, `deb.debian.org`; no proxy.
9. **Software selection.** Untick **Debian desktop environment** and any desktop; tick **SSH server** and **standard system utilities**.
10. **GRUB** (with SeaBIOS) — install to the primary drive `/dev/sda`.

When the installer finishes, it asks you to remove the installation media and reboots. Proxmox VE's boot order puts the disk first after installation in most cases, but to be safe, open **Hardware**, select the **CD/DVD Drive**, click **Edit**, and choose **Do not use any media**.

::: {.screenshot id="fig-13-07"}
**Figure 13.7 —** Debian installer "Configure the network" screen in the noVNC console with the static address entered.
*Capture:* Console of VM 100 during installation, IP address field showing 192.168.10.100/24.
:::

### 13.5.3 First login and checks

Log in at the console as `htadmin`, then confirm the network:

```bash
ip -brief address
ip route
ping -c 3 192.168.10.1
ping -c 3 deb.debian.org
```

Example output (illustrative — your values will differ):

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens18            UP             192.168.10.100/24 fe80::be24:11ff:fe12:3456/64
default via 192.168.10.1 dev ens18 onlink
```

The VirtIO network card usually appears as `ens18` in the guest. From admin-pc you can now connect with SSH instead of using the console:

```bash
ssh htadmin@192.168.10.100
```

Update the system:

```bash
sudo apt update
sudo apt full-upgrade
```

## 13.6 Using the console well

The console is your lifeline when networking inside a guest is broken. A few habits help:

- **noVNC** is the default for VMs and works everywhere. Use the side panel to send key combinations such as **Ctrl+Alt+Del**.
- **xterm.js** is a text terminal that supports copy and paste. It needs a serial console configured in the guest, which the cloud-init template in Chapter 15 provides.
- **SPICE** offers better graphics and USB redirection but needs a client on admin-pc; it is rarely needed for servers.

If the console shows a black screen, press a key — Debian blanks the console after a period of inactivity.

## 13.7 Installing the QEMU guest agent

Inside vm-debian01, install and start the agent:

```bash
sudo apt install qemu-guest-agent
sudo systemctl enable --now qemu-guest-agent
systemctl status qemu-guest-agent --no-pager
```

On Debian the service may report that it is *static* and cannot be enabled; this is normal, because it is started automatically when the virtual agent device is present. If the agent was not ticked when the VM was created, enable it now under **Options → QEMU Guest Agent → Use QEMU Guest Agent**, then **shut the VM down and start it again** — a reboot from inside the guest is not enough, because the virtual device is added only when QEMU starts.

Back in the web interface, open vm-debian01's **Summary**. The **IPs** field now shows 192.168.10.100, reported by the agent. From the pve01 shell you can test the agent directly:

```bash
qm guest cmd 100 ping
qm guest cmd 100 network-get-interfaces
```

`qm guest cmd 100 ping` returns nothing and exit status 0 when the agent answers.

::: {.screenshot id="fig-13-08"}
**Figure 13.8 —** vm-debian01 Summary panel with the guest agent reporting the IP address.
*Capture:* VM 100 → Summary, status running, IPs field showing 192.168.10.100 and the IPv6 link-local address.
:::

## 13.8 Start at boot and start/shutdown order

When pve01 boots, it starts every guest with **Start at boot** enabled. **Start/Shutdown order** controls the sequence:

- **Order** — a number; lower numbers start first and shut down last. Guests without an order start after those with one.
- **Startup delay** (`up`) — seconds Proxmox VE waits after starting this guest before starting the next.
- **Shutdown timeout** (`down`) — seconds Proxmox VE waits for this guest to shut down cleanly before stopping it forcibly.

HT Lab uses these orders: infrastructure first (the WireGuard container 203 and database container 202 at order 1), then general servers such as vm-debian01 and the file server at order 2, then the Docker host and Windows VM at order 3. You will apply these as you build each guest.

To set them on vm-debian01, open **Options → Start/Shutdown order**, set order 2, startup delay 30 and leave the shutdown timeout at the default. On the command line:

```bash
qm set 100 --onboot 1 --startup order=2,up=30
```

## 13.9 The command-line equivalent

Everything the wizard does can be done with `qm`, the QEMU/KVM management tool on pve01. This is useful for documentation, repeatability and scripting. The following command would create a VM equivalent to vm-debian01. Do **not** run it now with ID 100, because that ID is already in use; use a spare ID such as 150 if you want to practise, and delete that VM afterwards.

```bash
qm create 150 \
  --name vm-cli-test \
  --ostype l26 \
  --machine q35 \
  --bios seabios \
  --scsihw virtio-scsi-single \
  --scsi0 local-lvm:32,discard=on,iothread=1,ssd=1 \
  --ide2 local:iso/debian-13.X.Y-amd64-netinst.iso,media=cdrom \
  --boot 'order=scsi0;ide2' \
  --sockets 1 --cores 2 --cpu x86-64-v2-AES \
  --memory 2048 --balloon 1024 \
  --net0 virtio,bridge=vmbr0,firewall=1 \
  --agent enabled=1 \
  --onboot 1 --startup order=2,up=30
```

Key points:

- `--ostype l26` means "Linux 2.6 or later kernel" — the same as the Linux guest type in the wizard.
- `--scsi0 local-lvm:32,...` allocates a new 32 GiB volume on `local-lvm`. The `storage:size` form always means "create a new disk of this size in GiB".
- `--boot 'order=scsi0;ide2'` tries the disk first, then the CD; an empty disk is skipped, so the installer still boots the first time.
- `--balloon 1024` sets the minimum memory; `--balloon 0` would disable the balloon device.

Then manage it:

```bash
qm start 150
qm status 150
qm config 150
qm list
qm shutdown 150
```

Example output of `qm status` (illustrative — your values will differ):

```text
status: running
```

`qm config` prints the configuration file in the same `key: value` format stored in `/etc/pve/qemu-server/150.conf`. Compare it with `qm config 100` to see that the GUI and CLI produce the same result.

::: warning
**Destructive operation.** `qm destroy` deletes a VM's configuration and, by default, all of its disks. Check first with `qm config 150` that you have the right ID and that it is the practice VM, not vm-debian01. There is no undo; recovery is only possible from a backup (Chapter 31).
:::

```bash
qm stop 150
qm destroy 150 --purge
```

`--purge` also removes the VM from backup jobs, replication and other configuration that references it.

## 13.10 Security and safety considerations

- **Leave root login disabled** inside guests and use `htadmin` with `sudo`. Later chapters add SSH keys and disable password logins (Chapter 38).
- **Verify ISO checksums.** A tampered installer compromises everything built from it.
- **Tick the Proxmox firewall** on every network device now, even before you enable it.
- **Do not over-commit blindly.** A VM that consumes all host memory can affect every other guest and pve01 itself.
- **Use the least privilege you need.** Creating VMs requires the `VM.Allocate` privilege; day-to-day operators in Chapter 38 receive narrower roles.

## 13.11 Common mistakes

- **Forgetting to install the guest agent** after ticking the box, then wondering why shutdown from the web interface takes minutes or the IP is not shown.
- **Rebooting inside the guest after enabling the agent option** and expecting the device to appear. The VM must be fully stopped and started.
- **Using IDE or E1000 out of habit**, losing VirtIO performance.
- **Choosing a static IP inside the DHCP pool** (192.168.10.150–199). The router may later hand the same address to another device.
- **Not ticking Discard** on thin storage, so `local-lvm` fills up over time even when the guest deletes files.
- **Leaving the ISO attached**, which can keep the installer in the boot path or block migration to another node.

## 13.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "KVM virtualisation configured, but not available" on start | VT-x/AMD-V disabled in firmware | Enable it in the host BIOS/UEFI (Chapter 5) |
| Console shows "No bootable device" | ISO not attached or boot order wrong | Attach the ISO; check Options → Boot Order |
| Installer finds no network | Wrong bridge, or cable unplugged on eno1 | Check Hardware → net0 bridge is vmbr0; check host link |
| Summary shows "Guest agent not running" | Agent not installed or VM not power-cycled | Install `qemu-guest-agent`; shut down and start VM |
| Shutdown from GUI times out | No agent and ACPI not handled | Install agent; ensure guest handles ACPI power button |
| Address conflict warnings | Static IP inside DHCP pool or duplicate | Use an address outside 150–199; check with `ping` first |

Table 13.4 — Troubleshooting vm-debian01

## 13.13 Practical exercise — HT Lab task

1. Download and verify the Debian 13 netinst ISO to `local`.
2. Create vm-debian01 (ID 100) with the values in this chapter.
3. Install Debian 13 with static address 192.168.10.100/24, hostname `vm-debian01`, domain `htlab.internal`, user `htadmin`.
4. Install the QEMU guest agent and confirm the IP appears in the Summary panel.
5. Set start at boot, order 2, startup delay 30.
6. Using `qm create`, build a throw-away VM with ID 150, compare `qm config 150` with `qm config 100`, then destroy VM 150.
7. Record the VM in your HT Lab inventory: ID, name, IP, vCPU, RAM, disk, storage, purpose.

## 13.14 Verification checklist

- [ ] The Debian ISO in `local` passed its SHA-512 check.
- [ ] VM 100 is named vm-debian01 and uses q35, VirtIO SCSI single, VirtIO network on vmbr0 with firewall ticked.
- [ ] `scsi0` is 32 GiB on `local-lvm` with discard, IO thread and SSD emulation.
- [ ] CPU type is set explicitly (x86-64-v2-AES); 2 vCPUs; 2048 MiB memory, minimum 1024 MiB.
- [ ] `ssh htadmin@192.168.10.100` works from admin-pc.
- [ ] `qm guest cmd 100 ping` succeeds and the Summary shows the IP.
- [ ] The ISO has been removed from the CD/DVD drive.
- [ ] `qm config 100` shows `onboot: 1` and `startup: order=2,up=30`.
- [ ] Practice VM 150 has been destroyed.

## 13.15 Chapter summary

You created vm-debian01, the first real guest in HT Lab. You learned that KVM provides hardware-assisted execution while QEMU provides the virtual hardware, and that every choice in the Create VM wizard maps to a line in a text configuration file. For Linux servers, the sound defaults are q35, VirtIO SCSI single with discard and IO thread, VirtIO networking on `vmbr0`, an explicit CPU type, and the QEMU guest agent. You installed Debian 13 with a static address, enabled the agent, placed the VM in the start-up order, and reproduced the build with `qm create`. Chapter 14 applies the same skills to Windows 11, which adds UEFI, Secure Boot, a virtual TPM and driver installation.

## 13.16 Review questions

1. What are the roles of KVM and QEMU in a Proxmox VE virtual machine?
2. Give one reason to choose q35 rather than i440fx as the machine type.
3. What extra volume does Proxmox VE create when you choose OVMF (UEFI) firmware, and what does it store?
4. Why does the IO thread option require the VirtIO SCSI *single* controller?
5. What does the Discard option achieve on `local-lvm`?
6. Compare the x86-64-v2-AES and host CPU types in terms of performance and migration.
7. What two steps are needed before the Summary panel shows a VM's IP address via the guest agent?
8. In a start/shutdown order, which guest shuts down first: order 1 or order 3?
9. In `qm create`, what does `--scsi0 local-lvm:32` instruct Proxmox VE to do?
10. Why should a static guest address not fall inside 192.168.10.150–199 in HT Lab?
