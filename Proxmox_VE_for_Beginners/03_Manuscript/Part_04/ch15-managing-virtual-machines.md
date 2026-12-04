# Chapter 15 — Managing Virtual Machines {#ch15}

Creating a VM takes minutes; looking after it takes years. This chapter covers the everyday operations you will perform on HT Lab's VMs for as long as the lab runs: starting and stopping them correctly, cloning, building templates, taking snapshots, adding resources while a VM runs, growing disks, moving disks between storages, controlling start order, and documenting guests with notes and tags.

The main build in this chapter is **tpl-debian13** (ID 9000), a Debian 13 template prepared with **cloud-init**. From it you will clone new Debian servers — with their own hostname, user, SSH key and IP address — in under a minute. You will use this template to create vm-docker01 in Chapter 25.

## 15.1 Learning objectives

By the end of this chapter you will be able to:

- Distinguish Shutdown from Stop and Reboot from Reset, and choose correctly.
- Create full and linked clones and explain their dependencies.
- Build a cloud-init template from the official Debian 13 cloud image.
- Take, roll back and delete snapshots with and without RAM state, and explain their storage requirements.
- Explain why a snapshot is not a backup.
- Add CPU, memory, disks and network devices, including with hotplug.
- Grow a VM disk and extend the partition and file system inside the guest.
- Move a VM disk to another storage.
- Use start order, notes and tags to keep HT Lab organised.

**Prerequisites**

- vm-debian01 (100) from Chapter 13 running with the QEMU guest agent.
- Storage `local-lvm` and `tank-zfs` (Chapter 11) available.
- An SSH key pair on admin-pc (`ssh-keygen -t ed25519` if you do not yet have one). You need the public key, normally `~/.ssh/id_ed25519.pub`.

## 15.2 Power operations

The toolbar at the top of every VM offers several power actions. They sound similar but behave very differently.

| Action | What happens | Data risk | CLI |
|---|---|---|---|
| Start | QEMU process starts; VM boots | None | `qm start 100` |
| Shutdown | Asks the guest OS to shut down cleanly (agent or ACPI) | None | `qm shutdown 100` |
| Stop | Kills the QEMU process immediately — like pulling the power cable | Unsaved data lost; file system may need repair | `qm stop 100` |
| Reboot | Asks the guest to restart cleanly | None | `qm reboot 100` |
| Reset | Hard reset — like pressing the reset button | As for Stop | `qm reset 100` |
| Pause / Resume | Freezes the VM in memory without saving to disk | None while host stays up | `qm suspend 100` / `qm resume 100` |
| Hibernate | Saves RAM to disk and stops the VM | None if completed | `qm suspend 100 --todisk 1` |

Table 15.1 — VM power operations

**Always use Shutdown or Reboot first.** They depend on the guest responding, through the QEMU guest agent or an ACPI (Advanced Configuration and Power Interface) power-button event. If the guest has hung and does not respond after the timeout, then use Stop or Reset. On the command line, `qm shutdown 100 --timeout 120 --forceStop 1` waits two minutes and then stops the VM if it has not shut down.

::: warning
**Stop and Reset are hard power operations.** They discard anything the guest has not written to disk and can corrupt databases or file systems. Check first: open the console to see whether the guest is truly hung. Recovery: after a forced stop, start the VM and let the guest check its file systems; for database guests, check the database logs.
:::

## 15.3 Cloning

A clone is a new VM made from an existing VM or template. Right-click the source in the resource tree and choose **Clone**, or use `qm clone`.

### 15.3.1 Full and linked clones

- A **full clone** copies every disk completely. It is fully independent of the source: you can delete the source afterwards. It takes as long as copying the data and uses as much space.
- A **linked clone** creates new disks that reference the source's disks as a read-only base and store only the changes. It is almost instant and very space-efficient, but it **depends on the source**: the source must be a **template**, it cannot be deleted while linked clones exist, and the clone must stay on the same storage. Linked clones need storage that supports them, such as LVM-thin, ZFS or qcow2 files on directory storage.

For HT Lab, use **full clones** for long-lived servers (they are simpler to back up, move and reason about) and linked clones for short-lived test VMs.

### 15.3.2 Cloning a running VM

You can clone a running VM; Proxmox VE copies the disks while it runs. The clone is then like a computer that lost power at the moment of copying, so it is cleaner to shut the source down first or clone from a template. A clone of an installed system also keeps the same hostname, SSH host keys and, for Debian, machine ID — which is exactly the problem templates with cloud-init solve.

## 15.4 Templates and cloud-init: building tpl-debian13

A **template** is a VM marked read-only. You cannot start it; you can only clone it. **Cloud-init** is a standard tool, used by all major cloud providers, that runs inside a Linux guest on first boot and applies settings — hostname, users, SSH keys, network configuration — supplied from outside. Proxmox VE supplies these settings through a small virtual **cloud-init drive** attached to the VM.

Combining them gives you a template that produces a correctly personalised server every time you clone it.

### 15.4.1 Download the Debian cloud image

Debian publishes ready-made cloud images. The **genericcloud** variant is intended for virtual machines: it is small, includes cloud-init and omits drivers for physical hardware. On pve01, as root:

```bash
mkdir -p /root/images && cd /root/images
wget https://cloud.debian.org/images/cloud/trixie/latest/\
debian-13-genericcloud-amd64.qcow2
wget https://cloud.debian.org/images/cloud/trixie/latest/SHA512SUMS
sha512sum --ignore-missing -c SHA512SUMS
```

The check must report `debian-13-genericcloud-amd64.qcow2: OK`. The file is a qcow2 disk image of a few hundred megabytes containing a pre-installed Debian 13 system.

### 15.4.2 Create the VM shell

Create VM 9000 without a disk:

```bash
qm create 9000 \
  --name tpl-debian13 \
  --ostype l26 \
  --machine q35 \
  --cpu x86-64-v2-AES --sockets 1 --cores 2 \
  --memory 2048 --balloon 1024 \
  --scsihw virtio-scsi-single \
  --net0 virtio,bridge=vmbr0,firewall=1 \
  --agent enabled=1 \
  --serial0 socket --vga serial0
```

The last line adds a serial port and uses it as the display. Cloud images print their console to the serial port, and this lets you use the **xterm.js** console with copy and paste.

### 15.4.3 Import the cloud image as the VM's disk

Current Proxmox VE versions can import an image while attaching it, with `import-from`:

```bash
qm set 9000 --scsi0 \
  local-lvm:0,import-from=/root/images/debian-13-genericcloud-amd64.qcow2,\
discard=on,iothread=1,ssd=1
```

`local-lvm:0` with `import-from` means "create a new volume on `local-lvm` sized to fit the imported image". Proxmox VE converts the qcow2 file to the storage's format.

The older two-step method also still works and you will see it in many guides. `qm disk import` (also available under its older name `qm importdisk`) imports the image as an *unused* disk, which you then attach:

```bash
qm disk import 9000 \
  /root/images/debian-13-genericcloud-amd64.qcow2 local-lvm
qm set 9000 --scsi0 local-lvm:vm-9000-disk-0,discard=on,iothread=1,ssd=1
```

Use one method or the other, not both. Check `qm config 9000` to see the exact volume name created.

### 15.4.4 Add the cloud-init drive, boot order and disk size

```bash
qm set 9000 --ide2 local-lvm:cloudinit
qm set 9000 --boot order=scsi0
qm disk resize 9000 scsi0 32G
```

- `--ide2 local-lvm:cloudinit` adds the cloud-init drive. Proxmox VE regenerates its contents each time the VM starts with changed settings.
- `--boot order=scsi0` boots straight from the imported disk.
- The cloud image's disk is only about 3 GB. `qm disk resize` grows it to the 32 GB HT Lab standard. Cloud-init grows the partition and file system automatically on first boot.

### 15.4.5 Set default cloud-init values

You can set default values on the template that every clone inherits. In the web interface, open VM 9000's **Cloud-Init** panel, or use `qm set`:

```bash
qm set 9000 --ciuser htadmin
qm set 9000 --sshkeys /root/htadmin_ed25519.pub
qm set 9000 --ipconfig0 ip=dhcp
qm set 9000 --nameserver 192.168.10.1 --searchdomain htlab.internal
```

Copy your public key from admin-pc to `/root/htadmin_ed25519.pub` on pve01 first (for example with `scp`). Only the *public* key goes on the server. The template uses DHCP so that an unconfigured clone never collides with an existing static address; you set a static address on each clone.

The `--cipassword` option can set a password, but SSH keys are safer. If you set one, use `<STRONG-PASSWORD>` and remember that it is stored hashed in the VM configuration.

::: {.screenshot id="fig-15-01"}
**Figure 15.1 —** Cloud-Init panel for tpl-debian13 showing user htadmin, SSH public key, DNS settings and IP Config (net0) set to DHCP.
*Capture:* VM 9000 → Cloud-Init panel listing User, Password (none), DNS domain htlab.internal, DNS servers 192.168.10.1, SSH public key (truncated), IP Config net0 ip=dhcp.
:::

### 15.4.6 Convert to a template

::: warning
**Irreversible in practice.** Converting a VM to a template makes its disks read-only base images; you cannot start the template any more, and with linked clones in existence you cannot change its base disk. Check first: run `qm config 9000` and make sure the disk, cloud-init drive and defaults are correct. Recovery: you can full-clone the template to a normal VM, fix it, and create a new template.
:::

```bash
qm template 9000
```

In the web interface, the same action is **More → Convert to template**. The icon in the resource tree changes to show that 9000 is now a template.

You may notice that the template has never been booted. That is intentional: the cloud image is already installed, and cloud-init runs in each clone on its first boot.

### 15.4.7 Cloning a server from the template

Create a practice VM, ID 120, with a static address. This VM is temporary; Chapter 25 uses the same steps for vm-docker01.

```bash
qm clone 9000 120 --name vm-test120 --full 1 --storage local-lvm
qm set 120 --ipconfig0 ip=192.168.10.120/24,gw=192.168.10.1
qm start 120
```

After 30–60 seconds, from admin-pc:

```bash
ssh htadmin@192.168.10.120
```

You log in with your SSH key; no password is needed. Inside, check the hostname (`vm-test120`, taken from the VM name), the disk size (`df -h /`), and install the guest agent, which the genericcloud image does not include by default:

```bash
sudo apt update && sudo apt install qemu-guest-agent
sudo systemctl start qemu-guest-agent
```

::: tip
To avoid installing the agent on every clone, you can supply a custom cloud-init "vendor" snippet that installs packages on first boot. This uses the `--cicustom` option and a snippet stored on a storage with the *Snippets* content type. It is a useful next step once you are comfortable; see the Proxmox VE Cloud-Init documentation.
:::

::: {.screenshot id="fig-15-02"}
**Figure 15.2 —** Clone dialog from template 9000 with Mode "Full Clone", target storage local-lvm and name vm-test120.
*Capture:* Right-click VM 9000 → Clone dialog showing Target node pve01, VM ID 120, Name vm-test120, Mode Full Clone, Target Storage local-lvm.
:::

## 15.5 Snapshots

A **snapshot** records the state of a VM's disks — and optionally its memory — at a moment in time, so that you can return to that moment later. Snapshots are ideal before risky changes: an upgrade, a configuration experiment, a driver update.

### 15.5.1 Storage requirements

Snapshots are implemented by the storage, so not every storage supports them:

| Storage type | VM snapshots |
|---|---|
| LVM-thin (`local-lvm`) | Yes |
| ZFS (`tank-zfs`) | Yes |
| Directory/NFS/SMB with qcow2 disks | Yes |
| Directory/NFS/SMB with raw disks | No |
| Plain (thick) LVM | Since Proxmox VE 9, only with the `snapshot-as-volume-chain` storage option (new disks) |

Table 15.2 — Snapshot support by storage (summary; check the storage table in the Proxmox VE documentation for your version)

vm-debian01's disk is on `local-lvm`, so snapshots are available. All disks of a VM must be on snapshot-capable storage, and a VM with a passed-through physical device generally cannot be snapshotted.

### 15.5.2 With or without RAM

When you take a snapshot of a running VM you can tick **Include RAM**:

- **Without RAM**, the snapshot contains the disks only. Rolling back is like booting after a power cut at that moment. If the guest agent is running, Proxmox VE asks it to freeze the file systems first, so the disks are consistent.
- **With RAM**, Proxmox VE also saves the VM's memory and CPU state. Rolling back resumes the VM exactly where it was, with programs running. It takes longer and uses extra storage roughly equal to the VM's memory size.

### 15.5.3 Taking and using a snapshot

In vm-debian01's **Snapshots** panel, click **Take Snapshot**, name it `before-upgrade` (letters, digits, hyphens and underscores only; must start with a letter), add a description, and decide about RAM. On the command line:

```bash
qm snapshot 100 before-upgrade --description "Before apt full-upgrade"
qm snapshot 100 with-ram --vmstate 1
qm listsnapshot 100
```

To return to a snapshot:

::: warning
**Destructive operation.** Rolling back discards every change made to the VM since the snapshot — files, installed packages, logs and database changes. Check first: `qm listsnapshot 100` and confirm the snapshot name and time; if you need anything from the current state, copy it off the VM first. Recovery: none for the discarded changes unless you have a backup or take another snapshot of the current state before rolling back.
:::

```bash
qm rollback 100 before-upgrade
```

Delete snapshots you no longer need:

```bash
qm delsnapshot 100 with-ram
```

Old snapshots consume space and, on some storage types, slow down disk access. Keep them for hours or days, not months.

::: {.screenshot id="fig-15-03"}
**Figure 15.3 —** Snapshots panel for vm-debian01 showing the snapshot tree with "before-upgrade" and "NOW".
*Capture:* VM 100 → Snapshots with two snapshots, one with RAM indicated, and the Rollback / Remove buttons visible.
:::

### 15.5.4 A snapshot is not a backup

![Figure 15.4 — Snapshot (same storage, point-in-time, dependent on the original) versus backup (separate storage, independent copy)](../../05_Diagrams/svg/d23-snapshot-vs-backup.svg){#fig-15-04}

As Figure 15.4 shows, a snapshot lives **on the same storage as the VM** and depends on the VM's disks. If the disk in pve01 fails, the snapshot is lost with the VM. If you delete the VM, its snapshots are deleted too. A **backup** is a separate, independent copy stored elsewhere — on `data-hdd`, nas01 or pbs01 — that survives the loss of the original. Use snapshots for quick undo; use backups (Part Seven) for protection.

## 15.6 Adjusting resources and hotplug

Change resources in the VM's **Hardware** panel. Some changes take effect immediately on a running VM; others are shown in orange (pending) and apply at the next full stop and start.

**Hotplug** — adding devices to a running VM — is controlled in **Options → Hotplug**. The default allows hotplugging **Disk**, **Network** and **USB**. **Memory** and **CPU** hotplug are disabled by default; enabling them requires the **NUMA** option on the CPU and guest support (modern Linux kernels support it; for CPU hotplug you also set **vCPUs** lower than sockets × cores).

Practical examples on vm-debian01:

```bash
# Add a second 10 GiB disk while running (disk hotplug)
qm set 100 --scsi1 local-lvm:10,discard=on,iothread=1,ssd=1
# Change memory to 3072 MiB (applies at next stop/start
# unless memory hotplug is enabled)
qm set 100 --memory 3072
# Show pending changes
qm pending 100
```

Inside the guest, `lsblk` shows the new disk as `sdb` immediately.

::: tip
Reducing resources is riskier than adding them. Lowering memory below what the guest is using, or removing a disk the guest has mounted, can crash services. Make reductions with the VM shut down.
:::

## 15.7 Growing a disk

You can grow a VM disk while it runs, but you cannot shrink one through Proxmox VE. Growing is two steps: enlarge the virtual disk, then enlarge the partition and file system inside the guest.

### 15.7.1 Step 1 — on pve01

In **Hardware**, select `scsi0`, then **Disk Action → Resize**, and enter the increment, for example 8 GiB. Or:

```bash
qm disk resize 100 scsi0 +8G
```

The `+` means "add this much". Without it, the value is the new absolute size, which must be larger than the current size.

### 15.7.2 Step 2 — inside the guest

With guided partitioning, the Debian installer used in Chapter 13 typically creates the ext4 root partition (`/dev/sda1`) followed by a swap partition (check yours with `lsblk`). When swap sits *after* the root partition, the root partition cannot grow until swap is moved. For a beginner, the simplest robust layout when you expect to grow disks is the cloud-image layout from Section 15.4, where root is the last partition. On such a guest:

```bash
sudo apt install cloud-guest-utils   # provides growpart
lsblk
sudo growpart /dev/sda 1
sudo resize2fs /dev/sda1
df -h /
```

On cloud-image clones, the root partition may be a different number; read `lsblk` and use that number. If the file system is XFS, use `xfs_growfs /` instead of `resize2fs`. If the guest uses LVM inside, grow the partition with `growpart`, then the physical volume with `pvresize`, then the logical volume and file system together with `lvextend -r`.

For vm-debian01 itself, with swap after the root partition, the practical options are to add a second disk and mount it where you need space (Section 15.6), or to remove and recreate the swap partition with a partitioning tool before growing root. The second is an intermediate task; take a backup first.

::: warning
**Partition changes inside a guest.** Running `growpart` on the wrong disk or partition number can damage the partition table. Check first: compare `lsblk` output before and after the Proxmox resize and take a snapshot (`qm snapshot 100 before-grow`). Recovery: roll back the snapshot.
:::

::: {.screenshot id="fig-15-05"}
**Figure 15.5 —** Resize Disk dialog for scsi0 with a size increment of 8 GiB.
*Capture:* VM 100 → Hardware → scsi0 selected → Disk Action → Resize dialog, Size Increment (GiB) 8.
:::

## 15.8 Moving a disk to another storage

You might move a disk from `local-lvm` (on the NVMe) to `tank-zfs` (the mirrored HDD pool) to gain redundancy, or back for speed. Select the disk, then **Disk Action → Move Storage**, choose the target, and decide whether to tick **Delete source**. This works while the VM runs.

```bash
qm disk move 100 scsi1 tank-zfs --delete 1
```

Without `--delete 1`, the old volume is kept as an *unused* disk in the configuration, so you can check the move before removing it.

::: warning
**Data removal.** `--delete 1` removes the source volume after a successful copy. Check first: ensure the target storage has enough free space (`pvesm status`) and that no snapshots exist on the disk — snapshots are not moved and may block the operation. Recovery: if you kept the source (no `--delete`), reattach it from the unused disk entry.
:::

## 15.9 Start order, notes and tags

### 15.9.1 Start order across HT Lab

You set the start order for vm-debian01 in Chapter 13. Check the whole host at a glance with `grep -H startup /etc/pve/qemu-server/*.conf /etc/pve/lxc/*.conf`. For VMs that should start only on demand, such as vm-win11, leave **Start at boot** off.

### 15.9.2 Notes

Every guest has a **Notes** area on its **Summary** panel. Click the edit (cog) icon, write documentation in **Markdown**, and save. Proxmox VE renders headings, lists, links and code. A good note for vm-debian01:

```text
## vm-debian01
- Purpose: general Debian test server (Chapter 13)
- IP: 192.168.10.100 — DNS vm-debian01.htlab.internal
- Admin: htadmin (sudo), SSH key auth
- Backups: daily via pbs01-store1 (from Chapter 32)
- Owner: HT Lab administrator
```

Notes are stored in the VM's configuration file, so they travel with backups and clones.

### 15.9.3 Tags

Tags are short labels shown beside the guest's name in the resource tree, and you can search and sort by them. Add them in the guest's header (the pencil icon next to existing tags) or with:

```bash
qm set 100 --tags "debian;lab;linux"
qm set 101 --tags "windows;desktop"
qm set 9000 --tags "template;debian"
```

Use a small, consistent vocabulary — for example operating system, role and environment. Tag colours can be customised under **Datacenter → Options**.

::: {.screenshot id="fig-15-06"}
**Figure 15.6 —** Resource tree showing vm-debian01, vm-win11 and tpl-debian13 with tags, and the Notes panel rendered as Markdown.
*Capture:* Resource tree with tags visible beside guest names; VM 100 Summary with Notes rendered.
:::

## 15.10 Security and safety considerations

- **Clones inherit secrets.** A clone of an installed system carries its SSH host keys, machine ID and any stored credentials. Use templates with cloud-init, or regenerate keys after cloning.
- **Keep only public keys** in cloud-init settings. Never place private keys on pve01.
- **Restrict who can roll back.** Rollback is destructive; Chapter 38 assigns roles that allow snapshots without full administrative rights.
- **Snapshots are not backups**; do not rely on them for recovery from hardware failure.
- **Templates age.** Rebuild tpl-debian13 from a fresh cloud image every few months so that clones start with current packages.

## 15.11 Common mistakes

- Using **Stop** when **Shutdown** was intended.
- Deleting a template that **linked clones** depend on (Proxmox VE prevents this, but people then delete the clones by mistake).
- Forgetting to **resize inside the guest** after resizing the disk.
- Entering an absolute size smaller than the current size when meaning to add space.
- Keeping **snapshots for months**, filling `local-lvm`.
- Booting the cloud image **before** making it a template, so cloud-init runs once and records that it has finished.
- Setting a static `ipconfig0` on the **template**, so every clone fights over the same address.

## 15.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Clone boots but no SSH access | Wrong key, or cloud-init drive missing | Check Cloud-Init panel; `qm cloudinit dump 120 user` |
| Clone has old network settings | Settings changed while running | Use **Regenerate Image** in Cloud-Init panel, then restart |
| "snapshot feature is not available" | A disk is on raw directory storage or similar | Move disk to LVM-thin, ZFS or qcow2 |
| Resize succeeded but `df` shows old size | Guest partition/file system not grown | `growpart` and `resize2fs` |
| Move Storage fails | Snapshots exist, or target full | Remove snapshots; free space on target |
| Linked clone option greyed out | Source is not a template, or storage lacks support | Convert source to template; use supported storage |
| Hotplugged memory not visible | Memory hotplug or NUMA not enabled | Enable both; stop and start VM |

Table 15.3 — Troubleshooting VM management

## 15.13 Practical exercise — HT Lab task

1. Shut down vm-debian01 with **Shutdown** and start it again; observe the task log.
2. Take a snapshot `before-upgrade` of vm-debian01 without RAM; install a package (`sudo apt install htop`); roll back and confirm `htop` is gone; delete the snapshot.
3. Build tpl-debian13 (9000) from the Debian genericcloud image with cloud-init defaults: user `htadmin`, your SSH public key, DHCP, DNS 192.168.10.1, search domain `htlab.internal`. Convert it to a template.
4. Full-clone it to VM 120 with address 192.168.10.120/24 and log in by SSH.
5. Grow VM 120's disk by 8 GiB and extend the root file system inside the guest.
6. Add notes and tags to 100, 101 and 9000.
7. Destroy VM 120 when finished (`qm stop 120 && qm destroy 120 --purge`, after confirming with `qm config 120`).

## 15.14 Verification checklist

- [ ] You can explain when to use Shutdown versus Stop.
- [ ] tpl-debian13 (9000) is a template with `scsi0` (32 GiB), `ide2` cloud-init drive, serial console and DHCP default.
- [ ] A full clone from 9000 boots, takes its name as hostname, and accepts your SSH key.
- [ ] You took, rolled back and deleted a snapshot.
- [ ] You grew a disk and the guest's `df -h /` shows the new size.
- [ ] Notes and tags are present on all HT Lab VMs.
- [ ] Practice VM 120 has been destroyed.

## 15.15 Chapter summary

You learned the difference between graceful and hard power operations, between full and linked clones, and between snapshots and backups. You built tpl-debian13 from Debian's official cloud image using `import-from` (or `qm disk import`), a cloud-init drive and `qm template`, and cloned a personalised server from it in moments. You adjusted resources with hotplug, grew a disk in two steps, moved a disk between storages, and documented guests with Markdown notes and tags. Chapter 16 turns to Proxmox VE's other kind of guest: Linux containers.

## 15.16 Review questions

1. What is the difference between Shutdown and Stop, and when is Stop appropriate?
2. Give two advantages and two limitations of a linked clone.
3. What does cloud-init do, and how does Proxmox VE pass settings to it?
4. Why does tpl-debian13 use DHCP in `ipconfig0` rather than a static address?
5. What does `qm set 9000 --scsi0 local-lvm:0,import-from=...` do?
6. What additional data does a snapshot "with RAM" contain, and what does rolling back to it feel like?
7. Explain why a snapshot is not a backup.
8. After `qm disk resize 100 scsi0 +8G`, what must you do inside the guest?
9. Which hotplug types are enabled by default, and what is needed for memory hotplug?
10. Where are a VM's Notes stored, and what markup language do they use?
