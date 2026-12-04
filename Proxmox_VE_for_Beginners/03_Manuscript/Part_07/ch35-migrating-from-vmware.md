# Chapter 35 — Migrating from VMware and Other Hypervisors {#ch35}

Many people arrive at Proxmox VE with virtual machines already running somewhere else: on a VMware ESXi host whose licence is ending, in Microsoft Hyper-V on a Windows server, in VirtualBox on a desktop, or as an old physical computer that should become a VM. This chapter shows how to bring those machines into HT Lab.

Proxmox VE 9.3 offers several routes: an import wizard that reads VMs directly from an ESXi host, import of Open Virtualization Format (OVF) and Open Virtualization Appliance (OVA) packages, and command-line import and conversion of individual disk images. Whichever route you use, the hard part is rarely copying the disk. It is making the guest operating system boot and work on different virtual hardware: new disk controllers, new network cards, new firmware. You will learn to prepare guests before migration, to troubleshoot those that do not boot, and to think about licensing before you start.

All imported test VMs in this chapter use the ID **120** (`vm-imported01`) and start on the isolated bridge `vmbr1`, so they cannot clash with anything on the HT Lab network.

## 35.1 Learning objectives

By the end of this chapter you will be able to:

- Plan a migration from another hypervisor: firmware, controllers, drivers, network and licences.
- Prepare Windows and Linux guests before migration (VirtIO drivers, removal of VMware Tools).
- Import VMs from VMware ESXi with the Proxmox VE import wizard.
- Import OVF/OVA packages from the web interface and with `qm importovf`.
- Convert and import VMDK, VHD/VHDX, VDI, QCOW2 and raw disks with `qemu-img` and `qm disk import`.
- Describe approaches for VirtualBox, Hyper-V and physical-to-virtual (P2V) migration.
- Troubleshoot boot and network problems after import.
- Recognise the licensing implications of moving Windows and leaving VMware.

**Prerequisites**

- Creating VMs, including UEFI firmware, VirtIO devices and the QEMU guest agent (Chapters 13 and 14).
- The VirtIO driver ISO for Windows guests (Chapter 14).
- Storage `tank-zfs` and a file-based storage such as `data-hdd` (Chapters 10–11).
- The isolated bridge `vmbr1` (Chapter 20).
- Backups (Chapters 31–32): take one of every source VM before you start.

## 35.2 Planning

For each VM you intend to move, record in the migration checklist:

| Item | Why it matters | Where to find it |
|---|---|---|
| Operating system and version | Driver support, licensing | Inside guest |
| Firmware: BIOS or UEFI | Proxmox VE must use the same (SeaBIOS or OVMF) | Source VM settings |
| Secure Boot / virtual TPM | Windows 11 needs TPM; Secure Boot keys | Source VM settings |
| Disk controller and disks | First boot usually needs a familiar controller | Source VM settings |
| Network adapters, MAC, IP | Guest NIC names and IP config may change | Source VM settings, guest |
| Snapshots | Must be consolidated before export | Hypervisor snapshot manager |
| Licensing | Activation, licence transfer rights | Licence agreements |

Table 35.1 — Information to collect before migration

Then decide on the route:

- **VMware ESXi 6.5–8.0 reachable over the network** → import wizard (Section 35.4).
- **OVF/OVA export available** (from VMware, VirtualBox and others) → OVA import (Section 35.5).
- **Only disk files** (VMDK, VHDX, VDI, QCOW2, raw) → create a VM and import the disk (Section 35.6).
- **Physical machine** → P2V (Section 35.8).

## 35.3 Preparing guests before migration

The best time to install drivers is while the VM still runs happily on its old platform.

### 35.3.1 Windows guests

1. **Take a backup or snapshot on the source hypervisor.**
2. **Install the VirtIO drivers.** Mount the VirtIO driver ISO in the source VM and run its installer (`virtio-win-guest-tools.exe`), which installs storage, network, balloon and other drivers *and* the QEMU guest agent. Windows will not use them yet, but they will be ready when the virtual hardware changes.
3. **Record network settings.** Run `ipconfig /all` and note any static IP, gateway and DNS servers. On new hardware, Windows sees a new network adapter and the static IP stays attached to the old, now hidden, adapter.
4. **Remove hypervisor tools.** Uninstall VMware Tools (or Hyper-V/VirtualBox guest additions) through **Settings → Apps**. Removing VMware Tools is easiest *before* migration; after migration its uninstaller sometimes refuses to run because it no longer detects VMware.
5. **Shut down cleanly.** Do not use suspend or hibernate. If Windows Fast Startup is enabled, a normal shutdown leaves the system disk in a hibernated state; run `shutdown /s /t 0` from an administrator prompt to perform a full shutdown.

### 35.3.2 Linux guests

Most modern Linux distributions already include VirtIO drivers in the kernel. Check that they are also in the initial RAM disk (initramfs) used at boot, because that is where the disk driver must be present:

```bash
lsinitramfs /boot/initrd.img-$(uname -r) | grep -E 'virtio_(scsi|blk|pci)'
```

That command is for Debian and Ubuntu. On Red Hat-style systems, use `lsinitrd | grep virtio`, and if the modules are missing, rebuild the initramfs with `dracut` including them (see your distribution's documentation). Remove `open-vm-tools` after migration and install `qemu-guest-agent`.

Note the network configuration file in use (`/etc/network/interfaces`, Netplan YAML under `/etc/netplan/`, or NetworkManager), because the interface name will change — for example, from `ens192` on VMware to `ens18` on Proxmox VE.

## 35.4 Importing from VMware ESXi

Since Proxmox VE 8.2, an **ESXi storage plugin** lets Proxmox VE connect to an ESXi host, list its VMs and import them with a wizard. It was designed for and tested against ESXi 6.5 to 8.0. Connecting directly to the ESXi host is recommended; connecting through vCenter is possible but can be much slower.

::: warning
**Import from a powered-off source VM.** Importing a running VM can produce a corrupt copy. Shut the source VM down cleanly first (Section 35.3). Keep it unchanged and powered off until the imported VM is proven; that is your rollback. Do not delete anything on the ESXi side until the migration has passed its verification period.
:::

### 35.4.1 Add the ESXi host as storage

1. **Datacenter → Storage → Add → ESXi.**
2. **ID** `esxi-old`; **Server** `<ESXI-HOST-IP>`; **Username** `root` (or an ESXi account with sufficient rights); **Password** `<STRONG-PASSWORD>`.
3. If the ESXi host uses a self-signed certificate, tick the option to skip certificate verification — acceptable on a trusted management network, but understand that it removes protection against impersonation.
4. Click **Add**. The new storage appears under `pve01`.

::: {.screenshot id="fig-35-01"}
**Figure 35.1 —** Adding an ESXi host as an import source.
*Capture:* Datacenter → Storage → Add → ESXi dialog with ID esxi-old, server placeholder address, username root, certificate verification option visible. Password masked.
:::

The command-line equivalent uses `pvesm add esxi`; check `pvesm help add` on your system for the exact option names, as this plugin is newer than most.

### 35.4.2 Run the import wizard

1. Select storage **esxi-old** under `pve01`. The content view lists the VMs found on the ESXi host.
2. Select the VM and click **Import**.
3. **General:** VM ID `120`, name `vm-imported01`, target storage `tank-zfs`, default bridge `vmbr1` (for testing). The wizard pre-fills CPU, memory, OS type and firmware from the VMware configuration — check them.
4. **Advanced:** for each disk and network card you can change the bus or model. For a **Windows** guest, set the disks to **SATA** for the first boot (Section 35.9.2) unless you are certain the VirtIO SCSI driver is installed and active. For network cards, choose **VirtIO** if VirtIO drivers were installed, otherwise **Intel E1000** for the first boot.
5. **Resulting Config:** read the summary.
6. Leave **Live import** off for your first imports (see below) and click **Import**.

::: {.screenshot id="fig-35-02"}
**Figure 35.2 —** ESXi import wizard General tab.
*Capture:* esxi-old → select VM → Import: VM ID 120, name vm-imported01, storage tank-zfs, bridge vmbr1, firmware and OS type pre-filled.
:::

::: {.screenshot id="fig-35-03"}
**Figure 35.3 —** ESXi import wizard Advanced tab with disk bus and NIC model choices.
*Capture:* Import wizard Advanced tab: disk bus set to SATA, network model set to VirtIO (or E1000), bridge vmbr1.
:::

The wizard copies the disks over the network and creates VM 120. A 100 GB disk over 1 gigabit Ethernet takes roughly 20 minutes of transfer at best; plan accordingly.

**Live import** starts the VM on Proxmox VE straight away while its disks are still being copied in the background. It reduces downtime for large VMs, but the VM runs slowly until the copy completes, and if the import fails part way, changes made in the meantime are lost. Use it only once you are comfortable with normal imports.

### 35.4.3 First boot and clean-up

1. Start VM 120 (it is on `vmbr1`) and watch the **Console**.
2. Log in, check that disks, applications and services are present.
3. Windows: confirm the VirtIO drivers and guest agent are running; set the static IP on the new adapter (Section 35.10); remove any leftover VMware Tools.
4. Linux: fix the network interface name in its configuration; remove `open-vm-tools`; install and enable `qemu-guest-agent`; then enable **QEMU Guest Agent** in the VM's **Options**.
5. Switch the disk bus to VirtIO SCSI if you started on SATA (Section 35.9.2).
6. When everything works, move the network to `vmbr0` (or its VLAN), with the source VM still powered off.
7. Add VM 120 to the HT Lab backup jobs.

When all VMs have been imported, remove the `esxi-old` storage entry from **Datacenter → Storage**. This removes only the connection, not anything on the ESXi host.

## 35.5 Importing OVF and OVA packages

An **OVF** package is a folder with an XML descriptor (`.ovf`), disk images (usually VMDK) and often a manifest (`.mf`) of checksums. An **OVA** is the same thing packed into a single tar file. VMware, VirtualBox and many appliance vendors export these.

### 35.5.1 In the web interface (Proxmox VE 8.3 and later)

1. Give a file-based storage the **Import** content type: **Datacenter → Storage → data-hdd → Edit → Content**, add **Import** while keeping the existing types.
2. Select **data-hdd** under `pve01`; an **Import** view appears. Upload the `.ova` file from `admin-pc`, or use **Download from URL** for an appliance published on the web.
3. Select the uploaded file and click **Import**. The same wizard as Section 35.4.2 opens.
4. If the target storage is not file-based, the wizard uses a **working storage** to extract the OVA first; choose one with enough free space for the unpacked disks.

::: {.screenshot id="fig-35-04"}
**Figure 35.4 —** OVA file in the Import content of storage data-hdd.
*Capture:* pve01 → data-hdd → Import, listing an uploaded .ova file with the Import button highlighted.
:::

### 35.5.2 From the command line

`qm importovf` creates a VM from an OVF descriptor and imports its disks. For an OVA, unpack it first:

```bash
mkdir -p /mnt/data-hdd/import/vm-imported01
cd /mnt/data-hdd/import/vm-imported01
tar -xvf ../vm-imported01.ova
ls
qm importovf 120 vm-imported01.ovf tank-zfs --dryrun
qm importovf 120 vm-imported01.ovf tank-zfs
```

`--dryrun` prints the configuration it would create without creating anything. `qm importovf` reads only part of the OVF information — name, CPU, memory and disks — so afterwards add a network card, set firmware and the OS type:

```bash
qm set 120 --net0 virtio,bridge=vmbr1 --ostype l26
qm config 120
```

## 35.6 Importing individual disk images

When all you have is a disk file, create an empty VM with matching firmware, then import the disk into it.

### 35.6.1 Know your formats

| Format | Typically from | `qemu-img` name |
|---|---|---|
| VMDK | VMware | `vmdk` |
| VHD | Older Hyper-V, Azure | `vpc` |
| VHDX | Hyper-V | `vhdx` |
| VDI | VirtualBox | `vdi` |
| QCOW2 | KVM, Proxmox VE, OpenStack | `qcow2` |
| Raw (`.img`, `.raw`) | `dd` images, cloud images | `raw` |

Table 35.2 — Disk image formats

Inspect any image first:

```bash
qemu-img info /mnt/data-hdd/import/disk1.vmdk
```

The output shows the format, the virtual size (what the guest sees) and the disk size (what the file occupies). VMware disks often consist of a small descriptor `.vmdk` plus a large `-flat.vmdk`; keep both together and point tools at the descriptor.

### 35.6.2 Create the VM shell

For a Linux guest that used BIOS firmware:

```bash
qm create 120 --name vm-imported01 --memory 4096 --cores 2 \
  --ostype l26 --scsihw virtio-scsi-single --net0 virtio,bridge=vmbr1
```

For a guest that used UEFI, add OVMF firmware, the q35 machine type and an EFI disk:

```bash
qm set 120 --bios ovmf --machine q35 --efidisk0 tank-zfs:1,efitype=4m
```

### 35.6.3 Import and attach

`qm disk import` converts the image to the target storage's format and attaches it as an unused disk:

```bash
qm disk import 120 /mnt/data-hdd/import/disk1.vmdk tank-zfs
qm config 120 | grep unused
qm set 120 --scsi0 tank-zfs:vm-120-disk-1
qm set 120 --boot order=scsi0
```

Use the volume name shown by the `unused0` line — it may differ from the example (here `disk-0` is the EFI disk). For a Windows guest's first boot, attach as `--sata0` instead of `--scsi0`. In the web interface the unused disk appears in **Hardware**; double-click it to attach it with a chosen bus, and set the boot order in **Options → Boot Order**.

### 35.6.4 Converting with qemu-img

`qm disk import` handles conversion itself, so you rarely need `qemu-img convert`. It is useful when you want to convert on another machine, or to produce a file for another platform:

```bash
qemu-img convert -p -f vhdx -O qcow2 server.vhdx server.qcow2
qemu-img convert -p -f vmdk -O raw disk1.vmdk disk1.raw
```

`-p` shows progress, `-f` is the input format, `-O` the output format. Converting to raw produces a file the size of the *virtual* disk unless the destination filesystem supports sparse files; check free space first with `df -h`.

## 35.7 VirtualBox and Hyper-V

**VirtualBox.** Remove the Guest Additions inside the guest, shut it down, then either use **File → Export Appliance** to produce an OVA (Section 35.5) or copy the `.vdi` disk and import it (Section 35.6). Delete or merge snapshots first: a VDI with snapshots is a chain of files and exporting the appliance is easier.

**Hyper-V.** Merge or delete checkpoints first (a disk with checkpoints has `.avhdx` difference files). Export the VM or copy its `.vhdx`. Generation 1 Hyper-V VMs use BIOS (SeaBIOS in Proxmox VE); **Generation 2 VMs use UEFI** (OVMF with an EFI disk). Hyper-V integration services are built into current Windows versions and need no removal; on Linux guests, the Hyper-V drivers do no harm. Install VirtIO drivers in Windows guests before export (Section 35.3.1).

## 35.8 Physical to virtual (P2V)

P2V turns a physical computer's disk into a VM disk. Common approaches:

- **Disk imaging with Clonezilla.** Boot the physical machine from Clonezilla live media and save an image of the disk to a network share (for example an NFS export on `nas01`). Create a VM on Proxmox VE with a disk at least as large, boot it from the Clonezilla ISO and restore the image onto the virtual disk. Clonezilla can also clone directly over the network from machine to machine.
- **Raw copy over the network.** From a live Linux environment on the physical machine, stream the whole disk to `pve01` (for example with `dd` piped through `ssh`) into a raw file, then `qm disk import` it. Simple, but copies every block including empty space.
- **Windows tools** that create a VHDX from a running Windows system (such as Microsoft Sysinternals Disk2vhd), followed by import as in Section 35.6.

P2V guests need the same driver preparation as other Windows migrations, plus removal of hardware-specific software (vendor RAID tools, OEM utilities). Physical machines often use UEFI; match the firmware.

::: warning
**Imaging tools can overwrite the wrong disk.** When restoring an image or using `dd`, the target is overwritten without further confirmation. Double-check source and target device names (`lsblk -o NAME,SIZE,MODEL`) before starting. Never run an imaging tool against the Proxmox VE host's own disks. Recovery is only possible from a backup of whatever was overwritten.
:::

## 35.9 Boot troubleshooting

### 35.9.1 Firmware mismatch

**Symptom:** "No bootable device", or the UEFI shell appears. **Cause:** the source used UEFI and the new VM uses SeaBIOS, or the opposite. **Fix:** match the firmware (`qm set 120 --bios ovmf` with an EFI disk, or `--bios seabios`). With OVMF, the EFI disk starts without boot entries for the imported OS; press **Esc** during start-up, open the **Boot Maintenance Manager → Boot From File**, and choose the guest's boot loader, for example `\EFI\BOOT\BOOTX64.EFI`, `\EFI\debian\shimx64.efi` or `\EFI\Microsoft\Boot\bootmgfw.efi`. Once booted, the operating system usually recreates its boot entry.

### 35.9.2 Windows "INACCESSIBLE_BOOT_DEVICE"

**Cause:** Windows has no active driver for the new disk controller. **Fix:**

1. Change the system disk to **SATA** (detach the disk in **Hardware**, then reattach the unused disk as SATA) and boot. Windows has SATA (AHCI) drivers built in.
2. With Windows running, add a small temporary second disk on **VirtIO SCSI** (`qm set 120 --scsi1 tank-zfs:1`). Windows detects it and loads the VirtIO SCSI driver installed earlier (install it from the VirtIO ISO now if needed).
3. Shut down, detach and remove the temporary disk, reattach the system disk as SCSI, set the boot order, and boot.

### 35.9.3 Linux drops to an emergency shell

**Cause:** the initramfs lacks VirtIO drivers, or `/etc/fstab` refers to a device name such as `/dev/sda1` that changed. **Fix:** attach the disk as SATA, boot, rebuild the initramfs with VirtIO modules, and change `/etc/fstab` to use `UUID=` entries (`blkid` lists them). Then switch back to VirtIO SCSI.

### 35.9.4 Windows 11 and TPM

A Windows 11 VM expects a TPM. Add one in **Hardware → Add → TPM State** (version 2.0). Note that the virtual TPM's contents are not migrated from VMware, so anything sealed in the old virtual TPM — notably **BitLocker** keys — will not unlock automatically. Suspend or decrypt BitLocker before migration and make sure you have the recovery key.

## 35.10 Network after migration

- **Interface names change** on Linux (for example `ens192` → `ens18`). Update the network configuration to the new name shown by `ip link`.
- **Windows sees a new adapter.** The old adapter's static IP remains assigned to a hidden device, and Windows may warn that the address is already assigned. Remove the hidden adapter in Device Manager (with hidden devices shown) and set the IP on the new adapter.
- **MAC addresses** are usually new. The import wizard may preserve the original MAC; check. DHCP reservations, licence servers and firewall rules tied to the old MAC need updating, or set the old MAC on the VirtIO adapter.
- **VLANs:** set the `tag` on `net0` if the guest belongs to a VLAN (Chapter 21).

## 35.11 Licensing implications

Migration does not change the rules of the software you run.

- **Windows activation.** Windows ties activation to a hardware fingerprint. Moving to a different hypervisor changes the virtual hardware and may trigger reactivation. Volume-licensed systems activate against a Key Management Service (KMS) or Active Directory; retail and digital licences can often be reactivated, sometimes needing the activation troubleshooter or a call. Licences supplied with a physical computer (OEM licences) are generally tied to that machine and generally may not be moved into a VM. Read your licence terms; this book does not provide legal advice and never recommends bypassing activation.
- **Windows Server** licensing depends on the physical cores of the host and the edition (Standard or Datacenter), regardless of hypervisor. Moving guests to `pve01` means the licensing must cover `pve01`'s processors.
- **VMware licences** and support subscriptions do not transfer to Proxmox VE. Keep the source environment licensed and running until the migration is verified, and check renewal dates so that you are not forced into a rushed cutover.
- **Application licences** bound to a MAC address or hardware ID may need re-issuing; keep the original MAC where you can.

## 35.12 Security and safety considerations

- Keep the source VM powered off and untouched until the imported copy is verified — it is the rollback.
- Start imported VMs on `vmbr1` first; old guests may run outdated, unpatched software and should be updated before joining the LAN.
- Remove the ESXi storage entry and its stored password when finished.
- Treat exported OVA files as sensitive: they contain whole systems.

## 35.13 Common mistakes

- Not installing VirtIO drivers before migrating a Windows guest.
- Firmware mismatch (Hyper-V Generation 2 imported with SeaBIOS).
- Importing a VM that still has snapshots or is still running.
- Forgetting the static IP of a Windows server and losing it with the old adapter.
- Starting the imported copy on the LAN while the original still runs.
- Ignoring BitLocker and losing access to data.
- Deleting the source VM immediately after the import.

## 35.14 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| ESXi storage shows no VMs | Wrong credentials or permissions | Re-enter credentials; use ESXi host, not vCenter |
| Import very slow | Through vCenter, or network limits | Connect directly to ESXi host; check link speed |
| "No bootable device" | Firmware mismatch or wrong boot order | Match BIOS/UEFI; set boot order |
| INACCESSIBLE_BOOT_DEVICE | No driver for disk bus | Boot on SATA, load VirtIO, switch back |
| Linux emergency shell | Missing VirtIO in initramfs or fstab device names | Boot on SATA; rebuild initramfs; use UUIDs |
| No network in Linux guest | Interface renamed | Update config to new name |
| `qm importovf` fails on OVA | OVA not unpacked | `tar -xvf` the OVA first |
| Windows asks to activate | Hardware change | Reactivate under your licence terms |

Table 35.3 — Import troubleshooting

## 35.15 Practical exercise

If you have no ESXi host, use VirtualBox on `admin-pc`: create or use a small Linux VM, remove the Guest Additions, and export it as an OVA.

1. Add **Import** content to `data-hdd`, upload the OVA, and import it as VM 120 `vm-imported01` on `tank-zfs`, bridge `vmbr1`.
2. Repeat with the command line: unpack the OVA, run `qm importovf` with `--dryrun`, then for real (destroy the first copy, or use a free 9xxx ID).
3. Take the VMDK or VDI from the OVA and import it into a new VM shell with `qm disk import`.
4. Boot, fix the network interface name, install `qemu-guest-agent`, and enable the agent option.
5. Deliberately set the wrong firmware and observe the result; fix it.
6. Record the steps, times and problems in the migration checklist.
7. Remove the test VMs and the ESXi storage entry (if added) when finished.

::: warning
**Removing test VMs.** `qm destroy 120` deletes VM 120 and its disks. Confirm with `qm config 120 | grep name` that it is `vm-imported01` before destroying it. Recovery is only from a backup.
:::

## 35.16 Verification checklist

- [ ] Each source VM was backed up and shut down cleanly before import.
- [ ] VirtIO drivers were installed in Windows guests beforehand.
- [ ] Firmware (BIOS/UEFI) matches the source.
- [ ] The imported VM boots on VirtIO SCSI with the guest agent running.
- [ ] Network works with the correct IP on the new interface.
- [ ] Activation and licensing have been checked.
- [ ] The source VM is preserved until the verification period ends.
- [ ] The imported VM is included in backup jobs.

## 35.17 Chapter summary

Migrating from another hypervisor means copying disks and then adapting the guest to new virtual hardware. Proxmox VE's ESXi import wizard, available since 8.2, reads VMs directly from ESXi 6.5–8.0; OVF/OVA packages can be imported from storage with the Import content type or with `qm importovf`; and individual VMDK, VHD/VHDX, VDI, QCOW2 or raw disks are imported with `qm disk import`, with `qemu-img` for inspection and conversion. Prepare guests in advance — VirtIO drivers in, VMware Tools out — and match the firmware. When a guest will not boot, start on SATA, load VirtIO drivers, then switch back. Expect renamed network interfaces, new MAC addresses and possible Windows reactivation, and respect licence terms throughout. This completes Part Seven: HT Lab is backed up, recoverable, and able to absorb guests from anywhere.

## 35.18 Review questions

1. Why should VirtIO drivers be installed in a Windows guest before it leaves VMware?
2. Which ESXi versions was the Proxmox VE import wizard designed for, and why connect to the ESXi host rather than vCenter?
3. What is the difference between an OVF and an OVA, and what must you do with an OVA before `qm importovf`?
4. Which storage content type must be enabled to import OVA files through the web interface?
5. Write the command that imports `disk1.vmdk` into VM 120 on `tank-zfs`, and explain what you must do afterwards.
6. A Hyper-V Generation 2 VM shows "No bootable device" after import. What is the likely cause and fix?
7. Describe the procedure for fixing INACCESSIBLE_BOOT_DEVICE.
8. Why might a Linux guest have no network after import?
9. Give two licensing issues to check before migrating Windows guests.
10. What does live import do, and what is its risk?
