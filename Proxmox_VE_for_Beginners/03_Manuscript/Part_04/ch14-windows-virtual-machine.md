# Chapter 14 — Creating a Windows Virtual Machine {#ch14}

Many people come to Proxmox VE because they need to run Windows alongside Linux: a desktop for a single application, a test machine, a small file or line-of-business server. In this chapter you build **vm-win11**, a Windows 11 Pro virtual machine with ID 101 and the address 192.168.10.101, sized at 4 vCPUs, 8 GB of memory and an 80 GB disk.

Windows differs from Debian in three ways that matter. First, Windows 11 has hardware requirements — Unified Extensible Firmware Interface (UEFI) firmware, Secure Boot and a Trusted Platform Module (TPM) 2.0 — that you must meet with virtual hardware. Second, Windows does not include drivers for the fast VirtIO devices, so you will load them from a separate driver disc during installation. Third, Windows needs a valid licence. This chapter meets all three properly; it does not use, and you should not use, any of the bypass tricks found online.

## 14.1 Learning objectives

By the end of this chapter you will be able to:

- Obtain Windows 11 installation media from Microsoft and explain the licensing requirement.
- Download the VirtIO drivers ISO and explain what it contains.
- Create a VM with OVMF (UEFI) firmware, an EFI disk with pre-enrolled Secure Boot keys and a virtual TPM 2.0.
- Load the VirtIO SCSI (`vioscsi`) and network (`NetKVM`) drivers during Windows Setup.
- Install the VirtIO guest tools and QEMU guest agent.
- Enable Remote Desktop safely, limited to the local network or VPN.
- Apply sensible performance settings for Windows guests.
- Understand the 2023 Secure Boot certificate update and how Proxmox VE handles it.

**Prerequisites**

- Chapter 13 completed; you understand every tab of the Create VM wizard.
- At least 85 GB free on `local-lvm` and about 7 GB free on `local` for ISO images.
- 8 GB of RAM available on pve01 for this VM in addition to existing guests (reduce to 4 GB if your host has 16 GB).
- A valid Windows 11 Pro licence (product key or a digital licence linked to a Microsoft account).

## 14.2 Licensing and media

### 14.2.1 Licensing

Windows is licensed software. Running it in a VM does not change that: you need a licence that permits installation on the virtual machine. Retail licences can generally be moved to a new device; many OEM licences that came with a physical PC are tied to that PC and cannot be moved to a VM. Volume and subscription licences have their own terms. Check the terms of the licence you hold, and if in doubt ask the supplier.

You can install Windows 11 and use it for a limited time without entering a product key; it will remind you to activate it and some personalisation features will be restricted. This is acceptable for a short lab exercise, but a VM that you keep must be activated with a valid licence.

::: production
**Lab versus production.** In a business, record which licence each Windows VM uses and keep proof of purchase. Windows Server has different licensing (per-core, with virtualisation rights that depend on the edition). Windows Server 2025 can be installed with exactly the same steps as this chapter; its licensing is outside the scope of this book.
:::

### 14.2.2 Windows 11 installation media

Download the Windows 11 disc image (ISO) for x64 devices from Microsoft's official software download page. Choose your language (English International for HT Lab) and save the file — named something like `Win11_<RELEASE>_EnglishInternational_x64.iso` — to admin-pc. Then upload it to pve01 under **local → ISO Images → Upload**. The file is around 6–7 GB, so the upload takes a few minutes.

Only use media from Microsoft. Modified "pre-activated" or "debloated" images are a security risk and may breach the licence.

### 14.2.3 The VirtIO drivers ISO

The Fedora project builds and signs Windows drivers for all the VirtIO devices Proxmox VE uses, and publishes them as an ISO image. The Proxmox VE documentation links to the **stable** build at `fedorapeople.org`, in the `virtio-win` direct-downloads area. Download the stable `virtio-win.iso` straight to pve01:

1. Select **local → ISO Images → Download from URL**.
2. Paste the stable `virtio-win.iso` link from the Proxmox VE "Windows VirtIO Drivers" wiki page, click **Query URL**, then **Download**.

The ISO contains, among others:

| Folder | Device | Needed |
|---|---|---|
| `vioscsi` | VirtIO SCSI disk controller | During setup |
| `NetKVM` | VirtIO network card | During or after setup |
| `Balloon` | Memory balloon device | After setup |
| `vioserial` | Serial channel for guest agent | After setup |
| `guest-agent` | QEMU guest agent installer | After setup |

Table 14.1 — Key folders on the VirtIO drivers ISO

It also contains `virtio-win-guest-tools.exe`, an installer that adds all drivers and the guest agent in one step.

::: note
The **stable** build is the one tested for Windows releases; the **latest** build has newer fixes but less testing. If a specific Windows update causes problems, check the Proxmox forum and the "Windows VirtIO Drivers" wiki page for known issues before changing driver versions.
:::

## 14.3 Windows 11 requirements and how Proxmox VE meets them

Windows 11 checks for:

- **A 64-bit processor with at least 2 cores** and a supported instruction set. The default **x86-64-v2-AES** CPU type is sufficient for installation; Section 14.8 discusses alternatives.
- **4 GB RAM** minimum.
- **64 GB storage** minimum. vm-win11 uses 80 GB.
- **UEFI with Secure Boot capability.** Proxmox VE provides this with **OVMF** firmware and an **EFI disk** with pre-enrolled keys.
- **TPM 2.0.** Proxmox VE provides a software TPM (vTPM) stored on a small **TPM state** volume.

Because every requirement is met, Windows 11 installs normally with no registry edits or bypasses.

## 14.4 Creating vm-win11 in the wizard

Click **Create VM**, tick **Advanced**, and use the values below.

### 14.4.1 General

- **Node** pve01, **VM ID** 101, **Name** vm-win11.
- **Start at boot** — leave unticked for now; a desktop VM is often started on demand. If you want it always on, set order 3.

### 14.4.2 OS

- **Use CD/DVD disc image file (iso)**: storage `local`, the Windows 11 ISO.
- **Guest OS Type**: **Microsoft Windows**; **Version**: **11/2022/2025**.
- Tick **Add additional drive for VirtIO drivers** and select `virtio-win.iso` on `local`. The wizard then attaches the drivers ISO as a second CD drive, so you can reach it during setup.

Selecting the Windows type changes several defaults on later tabs, such as the machine type, firmware and a TPM, so set it before moving on.

::: {.screenshot id="fig-14-01"}
**Figure 14.1 —** OS tab for vm-win11 with the Windows ISO and the additional VirtIO drivers ISO selected.
*Capture:* Create VM → OS tab, Guest OS type Microsoft Windows 11/2022/2025, "Add additional drive for VirtIO drivers" ticked with virtio-win.iso.
:::

### 14.4.3 System

| Setting | Value | Reason |
|---|---|---|
| Machine | q35 | Native PCIe; recommended for Windows 11 |
| BIOS | OVMF (UEFI) | Windows 11 requires UEFI |
| Add EFI Disk | Ticked, storage local-lvm | Stores UEFI variables and boot entries |
| Pre-Enroll keys | Ticked | Secure Boot works out of the box |
| SCSI Controller | VirtIO SCSI single | Fast disk controller (vioscsi driver) |
| Qemu Agent | Ticked | Clean shutdown, IP reporting |
| Add TPM | Ticked, storage local-lvm, version v2.0 | Windows 11 requires TPM 2.0 |

Table 14.2 — System tab for vm-win11

**EFI disk.** The EFI disk is a tiny volume (shown as 4 MB in the default format) that stores the firmware's non-volatile variables — the boot order and the Secure Boot key databases. **Pre-Enroll keys** loads the standard distribution and Microsoft keys so that Secure Boot is enabled and Windows' signed boot loader is trusted.

**TPM state.** The vTPM is provided by `swtpm`, a software TPM emulator running on pve01. Its state — including keys that BitLocker or Windows Hello might use — is kept on the TPM state volume. Always choose **v2.0**; version 1.2 does not satisfy Windows 11.

::: warning
**Data-protection note.** If BitLocker is enabled inside vm-win11, the TPM state volume holds the keys that unlock the disk. Deleting or replacing the TPM state, or restoring the VM disk without its TPM state, can leave Windows asking for the BitLocker recovery key. Before enabling BitLocker, save the recovery key somewhere outside the VM. Recovery: enter the recovery key at boot.
:::

**Machine version.** For Windows guests, Proxmox VE records the machine version at creation (for example `pc-q35-10.0` style values) so that later QEMU updates do not change the virtual hardware and trigger driver re-detection or activation issues. Leave this as set automatically.

::: {.screenshot id="fig-14-02"}
**Figure 14.2 —** System tab: q35, OVMF (UEFI), EFI disk with Pre-Enroll keys, VirtIO SCSI single, Qemu Agent and TPM v2.0.
*Capture:* Create VM → System tab with Advanced ticked showing the values in Table 14.2.
:::

### 14.4.4 Disks

- **Bus/Device** SCSI 0, **Storage** local-lvm, **Size** 80 GiB.
- **Cache** Default (No cache). See Section 14.8 before changing.
- **Discard** ticked; **IO thread** ticked; **SSD emulation** ticked. Windows then runs its "Optimise Drives" task as TRIM rather than defragmentation, returning freed space to the thin pool.

### 14.4.5 CPU

- **Sockets** 1, **Cores** 4.
- **Type** x86-64-v2-AES (default). See Section 14.8.

Client editions of Windows are licensed for a limited number of physical processor sockets; keeping one socket and adding cores avoids any problem.

### 14.4.6 Memory

- **Memory** 8192 MiB.
- **Minimum memory** 8192 MiB (equal to the maximum), with the ballooning device left ticked.

Setting minimum equal to maximum means Proxmox VE will not try to reclaim memory from Windows, while the balloon driver still reports real usage to the graphs once the guest tools are installed. Dynamic ballooning with Windows guests works, but can cause noticeable slowdowns when memory is reclaimed; fixed memory is simpler for beginners.

### 14.4.7 Network

- **Bridge** vmbr0, **Model** VirtIO (paravirtualised), **Firewall** ticked.

Windows Setup has no VirtIO network driver; you will load it during setup or install it afterwards.

### 14.4.8 Confirm

Leave **Start after created** unticked, click **Finish**, and check **Hardware**. You should see two CD/DVD drives (Windows ISO and `virtio-win.iso`), an EFI disk, a TPM state volume, `scsi0` 80 GB and `net0`.

::: {.screenshot id="fig-14-03"}
**Figure 14.3 —** vm-win11 Hardware panel showing EFI disk, TPM state, two CD/DVD drives and scsi0.
*Capture:* VM 101 → Hardware with efidisk0, tpmstate0 (v2.0), ide0/ide2 ISOs, scsi0 80G, net0 virtio.
:::

### 14.4.9 Command-line equivalent

The equivalent `qm create` command, for documentation (use your actual ISO file names):

```bash
qm create 101 \
  --name vm-win11 \
  --ostype win11 \
  --machine q35 \
  --bios ovmf \
  --efidisk0 local-lvm:1,efitype=4m,pre-enrolled-keys=1 \
  --tpmstate0 local-lvm:1,version=v2.0 \
  --scsihw virtio-scsi-single \
  --scsi0 local-lvm:80,discard=on,iothread=1,ssd=1 \
  --ide2 local:iso/Win11_<RELEASE>_EnglishInternational_x64.iso,media=cdrom \
  --ide0 local:iso/virtio-win.iso,media=cdrom \
  --boot 'order=scsi0;ide2' \
  --sockets 1 --cores 4 --cpu x86-64-v2-AES \
  --memory 8192 --balloon 8192 \
  --net0 virtio,bridge=vmbr0,firewall=1 \
  --agent enabled=1
```

For the EFI disk and TPM state, the size `1` is a placeholder; Proxmox VE allocates the correct small size itself.

## 14.5 Installing Windows 11

### 14.5.1 Booting the installer

Start the VM and open the **Console** immediately. UEFI firmware shows "Press any key to boot from CD or DVD" for only a few seconds; click into the console and press a key. If you miss it, the firmware drops into the UEFI shell or boot manager. Use the console's **Send Key** menu to send **Ctrl+Alt+Del** and try again.

Choose your language, time and keyboard (United Kingdom), then **Install now** or the equivalent option in the current setup program. Enter your product key or choose **I don't have a product key** if you will activate later with a digital licence. Choose **Windows 11 Pro** and accept the licence terms.

### 14.5.2 Loading the VirtIO SCSI driver

When asked where to install Windows, the list of drives is empty — Windows cannot see a VirtIO SCSI disk without a driver.

1. Click **Load driver**, then **Browse**.
2. Open the `virtio-win` CD drive, then `vioscsi\w11\amd64`.
3. Click **OK**. Windows lists "Red Hat VirtIO SCSI pass-through controller". Select it and click **Next**.
4. The 80 GB unallocated disk appears.

While you are here, you can load the network driver the same way: **Load driver → Browse → `NetKVM\w11\amd64`**. Loading it now means Windows has network access during setup, which current Windows 11 setup expects for a Microsoft account sign-in.

::: {.screenshot id="fig-14-04"}
**Figure 14.4 —** Windows Setup "Load driver" dialog browsing to `vioscsi\w11\amd64` on the virtio-win CD.
*Capture:* Console of VM 101, Windows Setup driver browser with the vioscsi w11 amd64 folder selected.
:::

::: {.screenshot id="fig-14-05"}
**Figure 14.5 —** The 80 GB VirtIO disk visible after loading the vioscsi driver.
*Capture:* Windows Setup "Where do you want to install Windows?" listing Drive 0 Unallocated Space 80.0 GB.
:::

### 14.5.3 Completing setup

Select the unallocated space and click **Next**; Windows creates its partitions automatically. Installation copies files and reboots several times. Do not press a key at the "boot from CD" prompt on later reboots.

During the out-of-box experience (OOBE), choose the United Kingdom region and keyboard, name the device `vm-win11`, and sign in or create a local account as your licence and organisation allow. Choose `htadmin` as the account name if you create a local account, with a `<STRONG-PASSWORD>`.

## 14.6 Installing the VirtIO guest tools and guest agent

After the first login:

1. Open **File Explorer**, browse to the `virtio-win` CD drive.
2. Run `virtio-win-guest-tools.exe` and accept the defaults. It installs the drivers for every VirtIO device (network, balloon, serial, display and others) and the **QEMU guest agent** service.
3. Restart Windows when prompted.

Afterwards, open **Device Manager** and confirm there are no devices with a yellow warning mark, and that **Network adapters** shows "Red Hat VirtIO Ethernet Adapter".

On pve01, check the agent:

```bash
qm guest cmd 101 ping
qm guest cmd 101 network-get-interfaces
```

The VM's **Summary** panel should now show its IP addresses, and **Shutdown** in the web interface should shut Windows down cleanly.

::: {.screenshot id="fig-14-06"}
**Figure 14.6 —** Windows Device Manager with VirtIO devices installed and no warnings.
*Capture:* Device Manager inside VM 101 with Network adapters and Storage controllers expanded showing Red Hat VirtIO devices.
:::

### 14.6.1 Setting the static address

In **Settings → Network & internet → Ethernet → IP assignment → Edit**, choose **Manual**, enable IPv4, and enter:

- IP address `192.168.10.101`, subnet mask `255.255.255.0` (prefix length 24)
- Gateway `192.168.10.1`
- Preferred DNS `192.168.10.1`

Or, in an elevated PowerShell window (the interface alias may differ; check with `Get-NetAdapter`):

```powershell
Get-NetAdapter
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.10.101 `
  -PrefixLength 24 -DefaultGateway 192.168.10.1
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" `
  -ServerAddresses 192.168.10.1
```

### 14.6.2 Removing the installation media

Once Windows and the tools are installed, set both CD/DVD drives to **Do not use any media** under **Hardware**, or remove the extra drive entirely. Keep `virtio-win.iso` in `local` for future driver updates.

## 14.7 Enabling Remote Desktop safely

The console is fine for setup, but Remote Desktop Protocol (RDP) gives a much better Windows experience. Windows 11 **Pro** can accept RDP connections; the Home edition cannot.

1. In **Settings → System → Remote Desktop**, switch **Remote Desktop** on.
2. Keep **Require devices to use Network Level Authentication to connect** enabled. Network Level Authentication (NLA) requires a user to authenticate before a full session is created, which reduces exposure.
3. Under **Remote Desktop users**, add only the accounts that need access.

Windows adds a firewall rule for RDP (TCP port 3389). Restrict it to HT Lab's networks: in **Windows Defender Firewall with Advanced Security**, open the inbound **Remote Desktop – User Mode (TCP-In)** rule, go to **Scope**, and under **Remote IP address** add `192.168.10.0/24` and the WireGuard subnet `10.10.10.0/24` (Chapter 23).

::: warning
**Never forward port 3389 from the internet.** RDP exposed to the internet is constantly scanned and attacked. Reach vm-win11 from outside only through the WireGuard VPN built in Chapter 23. Check first: on your router, confirm there is no port-forward rule for 3389. Recovery if you exposed it: remove the forward, change the passwords of every account that could log in, and review the Windows Security event log for failed and successful logons.
:::

From admin-pc, connect with the Remote Desktop client to `192.168.10.101`.

## 14.8 Performance settings for Windows guests

**CPU type.** The default x86-64-v2-AES type works and keeps live migration options open. Some Windows releases and features benefit from newer instruction sets or from Hyper-V enlightenments, which Proxmox VE enables automatically for Windows guest types. If you have a single host, or identical hosts, **host** usually gives the best performance. If you need migration between different CPU generations, use the highest common model, such as **x86-64-v3**, supported by all of them. Change the type only with the VM shut down, and expect Windows to re-detect the processor.

**Ballooning service.** The `virtio-win-guest-tools` installer includes the balloon driver and service. Without them, Proxmox VE shows memory usage for a Windows VM as nearly 100 % because it cannot see inside the guest. With them, the graphs are accurate.

**VirtIO everywhere.** Use VirtIO SCSI for disks and VirtIO for networking. Emulated SATA and E1000 devices work without drivers but are significantly slower.

**Disk cache.** The default *No cache* is safe. *Write back* can improve Windows' perceived disk speed, but data held only in the host's cache is lost if pve01 loses power. Use it only if pve01 is on an uninterruptible power supply (UPS) and you understand the risk.

**Power settings.** Inside Windows, set the power plan so the VM does not sleep or hibernate; a sleeping VM may not wake cleanly from the console.

**Display.** The default display is fine for RDP use. Avoid allocating large video memory unless you need it.

## 14.9 Secure Boot certificate updates (2023 certificates)

Secure Boot relies on certificates stored in the EFI disk. Microsoft's original 2011 Secure Boot certificates expire during 2026 and have been replaced by **2023** certificates (the "Microsoft UEFI CA 2023", "Windows UEFI CA 2023" and "Microsoft Corporation KEK 2K CA 2023" certificates). Guests need the new certificates to keep receiving updated boot components.

During the Proxmox VE 9.1 and 9.2 releases, Proxmox VE gained the ability to enrol these 2023 certificates into a VM's EFI disk from the command line, the API and the web interface. In practice:

- **New VMs** created on a current Proxmox VE 9 release with **Pre-Enroll keys** receive the 2023 certificates when the EFI disk is created. In the configuration this is recorded as `ms-cert=2023k` on `efidisk0`.
- **Existing VMs** created before the update can have the certificates enrolled afterwards. Select the VM's **EFI Disk** in **Hardware** and choose **Disk Action → Enroll Updated Certificates**, or use `qm enroll-efi-keys <vmid>` from the shell. Shut the VM down first.

Because this area changed during the Proxmox VE 9 series, check the current Proxmox VE release notes and the `qm` manual page on your host (`man qm`, search for `efidisk` and `enroll-efi-keys`) for the exact option names and behaviour before you act.

::: warning
**Change to boot firmware.** Altering Secure Boot keys on an existing VM can stop it booting if done incorrectly. Enrolling new keys can also make an active BitLocker ask for its recovery key at the next boot. Check first: have the BitLocker recovery key to hand and take a backup of vm-win11 (Chapter 31) or at least a snapshot (Chapter 15). Recovery: restore the backup, or roll back the snapshot.
:::

Inside Windows, you can check which certificates are present with PowerShell as administrator. The following returns `True` if the Windows UEFI CA 2023 certificate is in the allowed database:

```powershell
[System.Text.Encoding]::ASCII.GetString(
  (Get-SecureBootUEFI db).bytes) -match 'Windows UEFI CA 2023'
```

## 14.10 Security and safety considerations

- **Licensing:** use only genuine media and valid licences. Never use activation cracks; they are illegal and commonly carry malware.
- **Updates:** run Windows Update immediately after installation and keep Microsoft Defender enabled.
- **RDP:** LAN and VPN only, with NLA, strong passwords and a limited user list.
- **BitLocker:** if you enable it, store the recovery key outside the VM and include the TPM state in backups (Proxmox VE backups include it).
- **Least privilege:** use a standard Windows account for daily use and an administrator account only for administration.

## 14.11 Common mistakes

- **Missing the "press any key" prompt** and landing in the UEFI shell. Send Ctrl+Alt+Del and be quick.
- **Choosing SeaBIOS** for Windows 11. Setup then reports the PC does not meet requirements. Recreate the VM with OVMF; firmware cannot simply be switched on an installed system.
- **Forgetting the TPM** or choosing version 1.2.
- **No disk in setup** because the `vioscsi` driver was not loaded.
- **Loading the wrong driver folder** (for example `w10` or `x86`). Use the folder matching Windows 11 and `amd64`.
- **Memory shown at 100 %** because the guest tools (balloon service) are not installed.
- **Using a Home edition** and then searching for the RDP setting that does not exist.

## 14.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "This PC can't run Windows 11" | No TPM 2.0, SeaBIOS, or Secure Boot off | Use OVMF, EFI disk with pre-enrolled keys, TPM v2.0 |
| UEFI shell appears instead of setup | Missed "press any key" prompt | Send Ctrl+Alt+Del, press a key promptly |
| No drives in "Where to install" | VirtIO SCSI driver missing | Load `vioscsi\w11\amd64` |
| No network after install | NetKVM driver not installed | Run `virtio-win-guest-tools.exe` |
| GUI Shutdown does nothing | Guest agent not running | Install guest tools; check "QEMU Guest Agent" service |
| Boot hangs after changing CPU type | Guest incompatible with new model | Revert CPU type; check Proxmox forum for known issues |
| Cannot RDP from admin-pc | RDP off, firewall scope, or Home edition | Enable RDP; check rule scope; use Pro |

Table 14.3 — Troubleshooting vm-win11

## 14.13 Practical exercise — HT Lab task

1. Download the Windows 11 ISO from Microsoft and upload it to `local`; download the stable `virtio-win.iso` to `local`.
2. Create vm-win11 (ID 101): q35, OVMF with EFI disk and pre-enrolled keys, TPM v2.0, VirtIO SCSI single, 80 GB disk with discard/IO thread/SSD, 4 cores, 8192 MiB, VirtIO network on vmbr0.
3. Install Windows 11 Pro, loading `vioscsi` and `NetKVM` during setup.
4. Install `virtio-win-guest-tools.exe`; confirm `qm guest cmd 101 ping` succeeds.
5. Set the static address 192.168.10.101/24.
6. Enable RDP with NLA and restrict the firewall rule to 192.168.10.0/24 and 10.10.10.0/24.
7. Remove both ISOs from the VM and record vm-win11 in your HT Lab inventory, including the licence used.

## 14.14 Verification checklist

- [ ] VM 101 uses q35, OVMF, an EFI disk with pre-enrolled keys and a TPM v2.0 state volume.
- [ ] Windows 11 Pro is installed and activated, or scheduled for activation with a valid licence.
- [ ] Device Manager shows no unknown devices.
- [ ] `qm guest cmd 101 ping` succeeds and the Summary shows 192.168.10.101.
- [ ] Shutdown from the Proxmox interface shuts Windows down cleanly.
- [ ] RDP works from admin-pc; NLA is on; scope is limited to LAN and VPN subnets.
- [ ] No router port-forward exists for TCP 3389.
- [ ] Secure Boot certificate status checked against Section 14.9.

## 14.15 Chapter summary

You built vm-win11 with virtual hardware that genuinely meets Windows 11's requirements: q35, OVMF UEFI firmware with an EFI disk and pre-enrolled Secure Boot keys, and a software TPM 2.0. You loaded the VirtIO SCSI and network drivers during setup, installed the guest tools and agent, gave the VM a static address, and enabled Remote Desktop in a way that never exposes it to the internet. You also learned about the 2023 Secure Boot certificates and how current Proxmox VE releases enrol them. Chapter 15 turns from building single VMs to managing them: cloning, templates, snapshots and resizing.

## 14.16 Review questions

1. Which three firmware-related features must a VM provide for Windows 11, and how does Proxmox VE provide each?
2. Why can Windows Setup not see the virtual disk without loading a driver, and which folder on the VirtIO ISO contains it?
3. What does the TPM state volume store, and why does it matter if BitLocker is enabled?
4. What does `virtio-win-guest-tools.exe` install?
5. Why might Proxmox VE show a Windows VM's memory usage as nearly 100 %?
6. Give two measures that make RDP access to vm-win11 safer.
7. When would you choose the `host` CPU type for vm-win11, and what do you give up?
8. Why were new Secure Boot certificates needed, and how can you add them to an existing VM?
9. Why is it important to obtain Windows media only from Microsoft?
