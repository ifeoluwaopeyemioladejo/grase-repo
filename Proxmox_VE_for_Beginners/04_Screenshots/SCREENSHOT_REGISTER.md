# Screenshot Register

Generated 2026-12-04 by `tools/registers.py` from the manuscript placeholders. Capture each screenshot on the HT Lab (Proxmox VE 9.3), save it as `04_Screenshots/<filename>` (PNG, ≥ 1600 px wide, browser zoom 100 %, light theme), redact per the brief, and rebuild: the build replaces the placeholder automatically.

**Total placeholders: 207 · captured: 0**

| File | Ch | Fig | Description | Status |
|---|---|---|---|---|
| fig-01-05.png | 1 | 1.5 | Windows Task Manager, Performance tab, showing CPU utilisation, memory in use and the virtualisation status of the processor. | PENDING CAPTURE |
| fig-02-01.png | 2 | 2.1 | The Proxmox VE 9.3 web interface showing the Datacenter view with node `pve01` selected in the resource tree. | PENDING CAPTURE |
| fig-02-03.png | 2 | 2.3 | The node's Subscription panel showing no subscription key installed. | PENDING CAPTURE |
| fig-02-04.png | 2 | 2.4 | The node's Repositories panel listing the configured APT repositories and their status. | PENDING CAPTURE |
| fig-03-02.png | 3 | 3.2 | A typical UEFI firmware setup screen showing the processor virtualisation option enabled. | PENDING CAPTURE |
| fig-03-03.png | 3 | 3.3 | Firmware setup showing the VT-d (or AMD IOMMU) option. | PENDING CAPTURE |
| fig-03-04.png | 3 | 3.4 | A plug-in power meter measuring the idle power draw of the pve01 workstation. | PENDING CAPTURE |
| fig-04-03.png | 4 | 4.3 | The companion spreadsheet `vm_inventory.xlsx` with the HT Lab example rows and blank rows for the reader's own guests. | PENDING CAPTURE |
| fig-04-04.png | 4 | 4.4 | The companion spreadsheet `storage_planning.xlsx` showing the HT Lab storage IDs and the capacity calculation. | PENDING CAPTURE |
| fig-04-05.png | 4 | 4.5 | The resource worksheet in `server_planning.xlsx` showing HT Lab totals and remaining headroom. | PENDING CAPTURE |
| fig-05-02.png | 5 | 5.2 | The Proxmox VE 9.3 ISO entry on the official downloads page, showing the file name and its SHA-256 checksum. | PENDING CAPTURE |
| fig-05-03.png | 5 | 5.3 | Verifying the installer checksum with `Get-FileHash` in Windows PowerShell; the comparison returns `True`. | PENDING CAPTURE |
| fig-05-04.png | 5 | 5.4 | balenaEtcher ready to flash the Proxmox VE ISO to an 8 GB USB drive. | PENDING CAPTURE |
| fig-05-05.png | 5 | 5.5 | Rufus asking for the write mode, with "Write in DD Image mode" selected. | PENDING CAPTURE |
| fig-05-06.png | 5 | 5.6 | Firmware setup screen on a business workstation with Intel Virtualization Technology and VT-d enabled. | PENDING CAPTURE |
| fig-05-07.png | 5 | 5.7 | Router DHCP settings with the address pool set to 192.168.10.150–192.168.10.199, leaving 192.168.10.10 free for pve01. | PENDING CAPTURE |
| fig-06-01.png | 6 | 6.1 | The Proxmox VE 9.3 installer boot menu with "Install Proxmox VE (Graphical)" highlighted. | PENDING CAPTURE |
| fig-06-02.png | 6 | 6.2 | The installer's End User License Agreement screen. | PENDING CAPTURE |
| fig-06-03.png | 6 | 6.3 | Target disk selection with the 500 GB NVMe drive selected. | PENDING CAPTURE |
| fig-06-04.png | 6 | 6.4 | The Options dialog showing the file system drop-down with ext4 selected and the advanced LVM fields. | PENDING CAPTURE |
| fig-06-05.png | 6 | 6.5 | Location and time zone screen set to United Kingdom, Europe/London, UK keyboard. | PENDING CAPTURE |
| fig-06-06.png | 6 | 6.6 | Administration password and email screen (password fields masked, email alerts@example.com). | PENDING CAPTURE |
| fig-06-07.png | 6 | 6.7 | Management network screen completed for pve01: eno1, pve01.htlab.internal, 192.168.10.10/24, gateway and DNS 192.168.10.1. | PENDING CAPTURE |
| fig-06-08.png | 6 | 6.8 | The network Advanced Options dialog showing interface name pinning, management bond and management VLAN settings. | PENDING CAPTURE |
| fig-06-09.png | 6 | 6.9 | Installation summary for pve01 before clicking Install. | PENDING CAPTURE |
| fig-06-10.png | 6 | 6.10 | Installation in progress with the progress bar part-way. | PENDING CAPTURE |
| fig-06-11.png | 6 | 6.11 | Boot loader menu on pve01's first boot. | PENDING CAPTURE |
| fig-06-12.png | 6 | 6.12 | pve01 console after first boot: welcome banner showing https://192.168.10.10:8006/ and the login prompt. | PENDING CAPTURE |
| fig-06-13.png | 6 | 6.13 | Browser certificate warning on first visit to https://192.168.10.10:8006. | PENDING CAPTURE |
| fig-07-02.png | 7 | 7.2 | Firefox certificate viewer showing pve01's SHA-256 fingerprint next to the console output of `pvenode cert info`. | PENDING CAPTURE |
| fig-07-03.png | 7 | 7.3 | Proxmox VE login dialog with User name root and Realm "Linux PAM standard authentication". | PENDING CAPTURE |
| fig-07-04.png | 7 | 7.4 | The "No valid subscription" notice shown at login. | PENDING CAPTURE |
| fig-07-05.png | 7 | 7.5 | The Proxmox VE web interface with the four regions labelled: header, resource tree, content panel, log panel. | PENDING CAPTURE |
| fig-07-06.png | 7 | 7.6 | The resource tree view selector with Server View chosen, showing Datacenter, pve01, local and local-lvm. | PENDING CAPTURE |
| fig-07-07.png | 7 | 7.7 | Datacenter → Summary for HT Lab with one node online and no guests. | PENDING CAPTURE |
| fig-07-08.png | 7 | 7.8 | pve01 → Summary showing CPU, memory, storage graphs, kernel version, boot mode and repository status. | PENDING CAPTURE |
| fig-07-09.png | 7 | 7.9 | pve01 → System → Network showing eno1 and vmbr0 (192.168.10.10/24, bridge port eno1). | PENDING CAPTURE |
| fig-07-10.png | 7 | 7.10 | The node shell open in the browser using xterm.js, with the Shell drop-down showing noVNC, SPICE and xterm.js. | PENDING CAPTURE |
| fig-08-01.png | 8 | 8.1 | pve01 → Updates → Repositories after disabling the enterprise repositories and adding the No-Subscription repositories. | PENDING CAPTURE |
| fig-08-02.png | 8 | 8.2 | The Add Repository dialog with "No-Subscription" selected. | PENDING CAPTURE |
| fig-08-03.png | 8 | 8.3 | pve01 → Updates listing available packages, with the Refresh, Upgrade and Changelog buttons. | PENDING CAPTURE |
| fig-08-04.png | 8 | 8.4 | pve01 → System → DNS with search domain htlab.internal and DNS server 192.168.10.1. | PENDING CAPTURE |
| fig-08-05.png | 8 | 8.5 | pve01 → System → Time showing time zone Europe/London. | PENDING CAPTURE |
| fig-08-06.png | 8 | 8.6 | Datacenter → Notifications → Add SMTP target dialog completed for smtp-htlab. | PENDING CAPTURE |
| fig-08-07.png | 8 | 8.7 | Editing the default notification matcher to notify the smtp-htlab target. | PENDING CAPTURE |
| fig-08-08.png | 8 | 8.8 | Adding the user htadmin in the Proxmox VE authentication server realm. | PENDING CAPTURE |
| fig-08-09.png | 8 | 8.9 | Granting htadmin@pve the Administrator role on path / with Propagate ticked. | PENDING CAPTURE |
| fig-08-10.png | 8 | 8.10 | Adding a TOTP second factor for htadmin@pve. | PENDING CAPTURE |
| fig-09-03.png | 9 | 9.3 | Datacenter → Storage on pve01 showing `local` and `local-lvm`. | PENDING CAPTURE |
| fig-09-04.png | 9 | 9.4 | Edit dialog for the `local` directory storage with the Content drop-down expanded. | PENDING CAPTURE |
| fig-09-05.png | 9 | 9.5 | The `local-lvm (pve01)` storage summary with usage graph and the VM Disks / CT Volumes entries. | PENDING CAPTURE |
| fig-09-06.png | 9 | 9.6 | pve01 → Disks listing the NVMe system disk and the two unused hard disks. | PENDING CAPTURE |
| fig-10-01.png | 10 | 10.1 | pve01 → Disks showing the system NVMe in use and three unused hard disks. | PENDING CAPTURE |
| fig-10-02.png | 10 | 10.2 | The Wipe Disk confirmation for `/dev/sdc`, with the serial number visible in the disk list. | PENDING CAPTURE |
| fig-10-03.png | 10 | 10.3 | Create: Directory dialog with disk `/dev/sdc`, filesystem ext4 and name `data-hdd`. | PENDING CAPTURE |
| fig-10-04.png | 10 | 10.4 | Editing the `data-hdd` storage: content limited to backups and ISO images. | PENDING CAPTURE |
| fig-10-05.png | 10 | 10.5 | Create: Thinpool dialog with disk `/dev/sdb` and name `thin-test`. | PENDING CAPTURE |
| fig-10-06.png | 10 | 10.6 | Uploading the Debian 13 netinst ISO to `data-hdd`, with SHA-512 checksum verification selected. | PENDING CAPTURE |
| fig-10-07.png | 10 | 10.7 | The Templates dialog filtered for `debian-13`, showing the `debian-13-standard` entry. | PENDING CAPTURE |
| fig-10-08.png | 10 | 10.8 | The Move disk dialog for a VM disk, target storage selected and Delete source unticked. | PENDING CAPTURE |
| fig-11-02.png | 11 | 11.2 | Create: ZFS dialog: name `tank`, RAID level Mirror, compression on, ashift 12, two disks selected, Add Storage unticked. | PENDING CAPTURE |
| fig-11-03.png | 11 | 11.3 | pve01 → Disks → ZFS → `tank` detail view showing the mirror vdev and both disks ONLINE. | PENDING CAPTURE |
| fig-11-04.png | 11 | 11.4 | Add: ZFS dialog with ID `tank-zfs`, pool `tank`, content Disk image and Container, Thin provision ticked. | PENDING CAPTURE |
| fig-11-06.png | 11 | 11.6 | pve01 → Disks → ZFS listing the `practice` pool with health DEGRADED next to `tank` ONLINE. | PENDING CAPTURE |
| fig-12-02.png | 12 | 12.2 | Add: NFS dialog for `nas-nfs` with server 192.168.10.20, export `/srv/nfs/proxmox`, content backups and ISO images. | PENDING CAPTURE |
| fig-12-03.png | 12 | 12.3 | The Backup Retention tab of the NFS storage dialog. | PENDING CAPTURE |
| fig-12-04.png | 12 | 12.4 | Add: SMB/CIFS dialog for `nas-smb`, user `pvebackup`, share `proxmox` selected. | PENDING CAPTURE |
| fig-12-05.png | 12 | 12.5 | Datacenter → Storage after Part Three: `local`, `local-lvm`, `data-hdd`, `tank-zfs`, `nas-nfs` and `nas-smb`. | PENDING CAPTURE |
| fig-12-06.png | 12 | 12.6 | Resource tree with `nas-nfs (pve01)` showing the grey question-mark status icon while nas01 is offline. | PENDING CAPTURE |
| fig-13-02.png | 13 | 13.2 | Downloading the Debian 13 netinst ISO directly to `local` storage. | PENDING CAPTURE |
| fig-13-03.png | 13 | 13.3 | Create VM wizard, General tab, with Advanced ticked. | PENDING CAPTURE |
| fig-13-04.png | 13 | 13.4 | System tab: machine q35, BIOS SeaBIOS, SCSI controller VirtIO SCSI single, Qemu Agent ticked. | PENDING CAPTURE |
| fig-13-05.png | 13 | 13.5 | Disks tab: scsi0 on local-lvm, 32 GiB, Discard, IO thread and SSD emulation ticked. | PENDING CAPTURE |
| fig-13-06.png | 13 | 13.6 | vm-debian01 Hardware panel after creation. | PENDING CAPTURE |
| fig-13-07.png | 13 | 13.7 | Debian installer "Configure the network" screen in the noVNC console with the static address entered. | PENDING CAPTURE |
| fig-13-08.png | 13 | 13.8 | vm-debian01 Summary panel with the guest agent reporting the IP address. | PENDING CAPTURE |
| fig-14-01.png | 14 | 14.1 | OS tab for vm-win11 with the Windows ISO and the additional VirtIO drivers ISO selected. | PENDING CAPTURE |
| fig-14-02.png | 14 | 14.2 | System tab: q35, OVMF (UEFI), EFI disk with Pre-Enroll keys, VirtIO SCSI single, Qemu Agent and TPM v2.0. | PENDING CAPTURE |
| fig-14-03.png | 14 | 14.3 | vm-win11 Hardware panel showing EFI disk, TPM state, two CD/DVD drives and scsi0. | PENDING CAPTURE |
| fig-14-04.png | 14 | 14.4 | Windows Setup "Load driver" dialog browsing to `vioscsi\w11\amd64` on the virtio-win CD. | PENDING CAPTURE |
| fig-14-05.png | 14 | 14.5 | The 80 GB VirtIO disk visible after loading the vioscsi driver. | PENDING CAPTURE |
| fig-14-06.png | 14 | 14.6 | Windows Device Manager with VirtIO devices installed and no warnings. | PENDING CAPTURE |
| fig-15-01.png | 15 | 15.1 | Cloud-Init panel for tpl-debian13 showing user htadmin, SSH public key, DNS settings and IP Config (net0) set to DHCP. | PENDING CAPTURE |
| fig-15-02.png | 15 | 15.2 | Clone dialog from template 9000 with Mode "Full Clone", target storage local-lvm and name vm-test120. | PENDING CAPTURE |
| fig-15-03.png | 15 | 15.3 | Snapshots panel for vm-debian01 showing the snapshot tree with "before-upgrade" and "NOW". | PENDING CAPTURE |
| fig-15-05.png | 15 | 15.5 | Resize Disk dialog for scsi0 with a size increment of 8 GiB. | PENDING CAPTURE |
| fig-15-06.png | 15 | 15.6 | Resource tree showing vm-debian01, vm-win11 and tpl-debian13 with tags, and the Notes panel rendered as Markdown. | PENDING CAPTURE |
| fig-17-01.png | 17 | 17.1 | Template list filtered to "debian-13" with debian-13-standard selected. | PENDING CAPTURE |
| fig-17-02.png | 17 | 17.2 | Create CT General tab with Unprivileged container and Nesting ticked. | PENDING CAPTURE |
| fig-17-03.png | 17 | 17.3 | Create CT Network tab with static IPv4 192.168.10.200/24 and gateway 192.168.10.1. | PENDING CAPTURE |
| fig-17-04.png | 17 | 17.4 | ct-debian01 Summary panel showing status running, CPU, memory, swap and bootdisk usage. | PENDING CAPTURE |
| fig-18-01.png | 18 | 18.1 | Add Mount Point dialog for ct-debian01: storage tank-zfs, 4 GiB, path /srv/data, Backup ticked. | PENDING CAPTURE |
| fig-18-03.png | 18 | 18.3 | Resize volume dialog for ct-debian01's rootfs with a 4 GiB increment. | PENDING CAPTURE |
| fig-18-04.png | 18 | 18.4 | ct-files01 Resources panel showing rootfs on local-lvm and mp0 bind mount /tank/shared → /srv/samba/shared. | PENDING CAPTURE |
| fig-19-02.png | 19 | 19.2 | pve01 network overview in the web interface. | PENDING CAPTURE |
| fig-19-03.png | 19 | 19.3 | Running diagnostic commands in the node shell. | PENDING CAPTURE |
| fig-19-04.png | 19 | 19.4 | A container's network settings in the web interface. | PENDING CAPTURE |
| fig-20-02.png | 20 | 20.2 | The node network panel with pending changes. | PENDING CAPTURE |
| fig-20-03.png | 20 | 20.3 | Creating the isolated bridge vmbr1. | PENDING CAPTURE |
| fig-20-04.png | 20 | 20.4 | Adding a container NIC on the isolated bridge. | PENDING CAPTURE |
| fig-21-02.png | 21 | 21.2 | Making vmbr0 VLAN aware. | PENDING CAPTURE |
| fig-21-03.png | 21 | 21.3 | Setting a VLAN tag on a VM network device. | PENDING CAPTURE |
| fig-21-04.png | 21 | 21.4 | The Linux Bond creation dialog. | PENDING CAPTURE |
| fig-22-01.png | 22 | 22.1 | The management IP set at datacenter level. | PENDING CAPTURE |
| fig-22-02.png | 22 | 22.2 | Adding a rule to the "admin" security group. | PENDING CAPTURE |
| fig-22-03.png | 22 | 22.3 | Datacenter firewall options. | PENDING CAPTURE |
| fig-22-04.png | 22 | 22.4 | Guest firewall rules for ct-files01. | PENDING CAPTURE |
| fig-22-05.png | 22 | 22.5 | The node firewall log. | PENDING CAPTURE |
| fig-24-01.png | 24 | 24.1 | Container 201 (ct-files01) summary page showing status, IP address and the mp0 mount point. | PENDING CAPTURE |
| fig-24-02.png | 24 | 24.2 | Windows 11 File Explorer credential prompt when opening \\\\192.168.10.201\\shared. | PENDING CAPTURE |
| fig-24-03.png | 24 | 24.3 | Map Network Drive dialog configured for the HT Lab shared folder. | PENDING CAPTURE |
| fig-24-05.png | 24 | 24.5 | Proxmox firewall rules for ct-files01 permitting SMB (TCP 445) from the LAN and VPN subnets. | PENDING CAPTURE |
| fig-24-06.png | 24 | 24.6 | `smbstatus` output in the ct-files01 console showing connected users and open shares. | PENDING CAPTURE |
| fig-25-02.png | 25 | 25.2 | Clone dialog creating VM 110 (vm-docker01) from template 9000 as a full clone on tank-zfs. | PENDING CAPTURE |
| fig-25-03.png | 25 | 25.3 | Cloud-Init panel for vm-docker01 with static IP 192.168.10.110/24. | PENDING CAPTURE |
| fig-25-04.png | 25 | 25.4 | SSH session to vm-docker01 showing `docker version`, `docker compose version` and the hello-world message. | PENDING CAPTURE |
| fig-25-05.png | 25 | 25.5 | Proxmox firewall rules for vm-docker01 allowing SSH from LAN/VPN and HTTP/HTTPS. | PENDING CAPTURE |
| fig-26-01.png | 26 | 26.1 | The HT Lab welcome page served from vm-docker01, viewed in a browser on the admin PC. | PENDING CAPTURE |
| fig-26-02.png | 26 | 26.2 | Router local DNS settings with an A record for www.htlab.internal pointing to 192.168.10.110. | PENDING CAPTURE |
| fig-26-03.png | 26 | 26.3 | DNS provider control panel showing A records for example.com and www.example.com pointing to 203.0.113.10. | PENDING CAPTURE |
| fig-26-04.png | 26 | 26.4 | `docker compose logs -f web` following live access-log entries while a browser loads the site. | PENDING CAPTURE |
| fig-26-05.png | 26 | 26.5 | vm-docker01 Summary page in Proxmox showing CPU, memory and network graphs. | PENDING CAPTURE |
| fig-27-02.png | 27 | 27.2 | Router port-forwarding rules sending TCP 80 and 443 to 192.168.10.110. | PENDING CAPTURE |
| fig-27-03.png | 27 | 27.3 | Browser certificate viewer showing a Let's Encrypt staging certificate for www.example.com. | PENDING CAPTURE |
| fig-27-04.png | 27 | 27.4 | The HT Lab website at https://www.example.com with a trusted padlock. | PENDING CAPTURE |
| fig-31-01.png | 31 | 31.1 | Editing storage `data-hdd`: content types including VZDump backup file. | PENDING CAPTURE |
| fig-31-02.png | 31 | 31.2 | Backup Retention tab for storage `nas-nfs` with Keep Last set to 4. | PENDING CAPTURE |
| fig-31-03.png | 31 | 31.3 | Backup now dialog for ct-files01. | PENDING CAPTURE |
| fig-31-04.png | 31 | 31.4 | Task log of a successful container backup. | PENDING CAPTURE |
| fig-31-05.png | 31 | 31.5 | Creating the weekly backup job to nas-nfs. | PENDING CAPTURE |
| fig-31-06.png | 31 | 31.6 | Backup job list with the weekly job and its next run time. | PENDING CAPTURE |
| fig-31-07.png | 31 | 31.7 | Restore dialog for a container backup to ID 9201. | PENDING CAPTURE |
| fig-31-08.png | 31 | 31.8 | Restored test container 9201 with its network moved to vmbr1. | PENDING CAPTURE |
| fig-32-02.png | 32 | 32.2 | PBS installer network configuration for pbs01. | PENDING CAPTURE |
| fig-32-03.png | 32 | 32.3 | PBS dashboard after first login. | PENDING CAPTURE |
| fig-32-04.png | 32 | 32.4 | Creating a ZFS mirror with "Add as Datastore" on pbs01. | PENDING CAPTURE |
| fig-32-05.png | 32 | 32.5 | API token permission for pbs-backup@pbs!pve01 on /datastore/store1. | PENDING CAPTURE |
| fig-32-06.png | 32 | 32.6 | Adding storage pbs01-store1 in Proxmox VE. | PENDING CAPTURE |
| fig-32-07.png | 32 | 32.7 | Daily 01:00 backup job of all guests to pbs01-store1. | PENDING CAPTURE |
| fig-32-08.png | 32 | 32.8 | Prune & GC Jobs panel for datastore store1. | PENDING CAPTURE |
| fig-32-09.png | 32 | 32.9 | File Restore browsing a snapshot of ct-files01. | PENDING CAPTURE |
| fig-33-02.png | 33 | 33.2 | Migrate dialog for vm-docker01 with local disks. | PENDING CAPTURE |
| fig-33-03.png | 33 | 33.3 | Restoring the pve-old container archive on pve01. | PENDING CAPTURE |
| fig-33-04.png | 33 | 33.4 | Migrated ct-files01 running on pve01 on the isolated test bridge. | PENDING CAPTURE |
| fig-36-02.png | 36 | 36.2 | Node Summary for pve01 showing CPU usage and CPU pressure graphs. | PENDING CAPTURE |
| fig-36-03.png | 36 | 36.3 | pve01 Summary during the nightly backup window showing an IO delay spike. | PENDING CAPTURE |
| fig-36-04.png | 36 | 36.4 | Datacenter search view listing HT Lab guests with CPU and memory columns. | PENDING CAPTURE |
| fig-37-01.png | 37 | 37.1 | pve01 Summary panel with the timeframe selector open. | PENDING CAPTURE |
| fig-37-02.png | 37 | 37.2 | Task details window for a failed backup task. | PENDING CAPTURE |
| fig-37-03.png | 37 | 37.3 | Disks view on pve01 showing the NVMe drive and both HDDs with S.M.A.R.T. status. | PENDING CAPTURE |
| fig-37-04.png | 37 | 37.4 | S.M.A.R.T. values for one HDD in the tank mirror. | PENDING CAPTURE |
| fig-37-05.png | 37 | 37.5 | Datacenter → Metric Server → Add → InfluxDB dialog. | PENDING CAPTURE |
| fig-37-06.png | 37 | 37.6 | HT Lab troubleshooting notes page with the six-step method and a filled-in example entry. | PENDING CAPTURE |
| fig-38-01.png | 38 | 38.1 | Add Group Permission dialog granting PVEVMUser on /pool/services. | PENDING CAPTURE |
| fig-38-02.png | 38 | 38.2 | TFA dialog for htadmin@pve showing a TOTP entry and recovery keys. | PENDING CAPTURE |
| fig-38-03.png | 38 | 38.3 | API Tokens list showing htadmin@pve!monitoring with privilege separation enabled. | PENDING CAPTURE |
| fig-38-04.png | 38 | 38.4 | pve01 Certificates panel with an ACME domain entry using a DNS challenge plugin. | PENDING CAPTURE |
| fig-39-01.png | 39 | 39.1 | pve01 → Updates → Repositories showing Debian and pve-no-subscription repositories and status messages. | PENDING CAPTURE |
| fig-39-02.png | 39 | 39.2 | pve01 → Updates listing available packages including a new kernel. | PENDING CAPTURE |
| fig-39-03.png | 39 | 39.3 | Datacenter → Backup job list showing the 01:00 PBS job and 03:00 NFS job with next run times. | PENDING CAPTURE |
| fig-41-02.png | 41 | 41.2 | Create Cluster dialog on pve01 with two corosync links. | PENDING CAPTURE |
| fig-41-03.png | 41 | 41.3 | Cluster Join Information dialog showing the encoded join string. | PENDING CAPTURE |
| fig-41-04.png | 41 | 41.4 | Join Cluster dialog on pve02 with pasted information and both links set. | PENDING CAPTURE |
| fig-41-05.png | 41 | 41.5 | Datacenter → Cluster view listing pve01, pve02 and pve03 with their link addresses. | PENDING CAPTURE |
| fig-41-06.png | 41 | 41.6 | Migrate dialog for VM 100 with target node pve02 and online mode. | PENDING CAPTURE |
| fig-41-07.png | 41 | 41.7 | pve01 resource tree showing nested node VMs 141–143 attached to vmbr1. | PENDING CAPTURE |
| fig-42-02.png | 42 | 42.2 | Replication job for VM 110 to pve02 every 15 minutes. | PENDING CAPTURE |
| fig-42-03.png | 42 | 42.3 | Datacenter → HA showing the HA status, CRM master and vm:110 as started. | PENDING CAPTURE |
| fig-42-04.png | 42 | 42.4 | Node affinity rule prefer-pve01 with node priorities. | PENDING CAPTURE |
| fig-42-05.png | 42 | 42.5 | HA status during failover: node marked fenced, vm:110 in recovery. | PENDING CAPTURE |
| fig-42-06.png | 42 | 42.6 | Enabling node maintenance for pve01 from the HA panel. | PENDING CAPTURE |
| fig-43-02.png | 43 | 43.2 | Ceph installation wizard: version and repository selection. | PENDING CAPTURE |
| fig-43-03.png | 43 | 43.3 | Ceph configuration step: public and cluster network selection. | PENDING CAPTURE |
| fig-43-04.png | 43 | 43.4 | Ceph → OSD list showing three OSDs, one per node, up and in. | PENDING CAPTURE |
| fig-43-05.png | 43 | 43.5 | Ceph status dashboard showing HEALTH_OK, monitors, managers and PG states. | PENDING CAPTURE |
| fig-44-01.png | 44 | 44.1 | Creating the resource pool pool-dev. | PENDING CAPTURE |
| fig-44-02.png | 44 | 44.2 | Adding ct-debian01 (200) as a member of pool-dev. | PENDING CAPTURE |
| fig-44-03.png | 44 | 44.3 | Granting PVEVMUser on /pool/pool-dev to a test user. | PENDING CAPTURE |
| fig-44-04.png | 44 | 44.4 | Resource tree as seen by devtest@pve: only CT 200 visible. | PENDING CAPTURE |
| fig-45-04.png | 45 | 45.4 | Datacenter → Summary of the final HT Lab showing node, guests and storage health. | PENDING CAPTURE |
| fig-45-05.png | 45 | 45.5 | Datacenter → Backup showing the daily PBS job and the weekly NFS job. | PENDING CAPTURE |
| fig-45-06.png | 45 | 45.6 | Uptime Kuma dashboard on status.example.com showing all HT Lab checks. | PENDING CAPTURE |
| fig-45-07.png | 45 | 45.7 | Datacenter → Notifications showing targets and matchers for alerts@example.com. | PENDING CAPTURE |
| fig-45-08.png | 45 | 45.8 | pve01 → Updates showing no pending updates and the configured repositories. | PENDING CAPTURE |
| fig-46-02.png | 46 | 46.2 | Proxmox VE installer: management network configuration for pve01. | PENDING CAPTURE |
| fig-46-03.png | 46 | 46.3 | First login to the Proxmox VE web interface on pve01. | PENDING CAPTURE |
| fig-46-04.png | 46 | 46.4 | Network panel of pve01 showing VLAN-aware vmbr0 and isolated vmbr1. | PENDING CAPTURE |
| fig-46-05.png | 46 | 46.5 | Download from URL dialog for storage local, with checksum verification. | PENDING CAPTURE |
| fig-46-06.png | 46 | 46.6 | Create VM wizard, System tab, for vm-debian01. | PENDING CAPTURE |
| fig-46-07.png | 46 | 46.7 | Summary panel of VM 100 showing the IP address reported by the guest agent. | PENDING CAPTURE |
| fig-46-08.png | 46 | 46.8 | Windows Setup "Load driver" step showing the VirtIO SCSI driver. | PENDING CAPTURE |
| fig-46-09.png | 46 | 46.9 | Create CT wizard, General tab, with Unprivileged container ticked. | PENDING CAPTURE |
| fig-46-10.png | 46 | 46.10 | Clone dialog for VM 100 configured as a full clone to ID 190. | PENDING CAPTURE |
| fig-46-11.png | 46 | 46.11 | Cloud-Init panel of template 9000. | PENDING CAPTURE |
| fig-46-12.png | 46 | 46.12 | Create ZFS dialog with two disks selected as a mirror. | PENDING CAPTURE |
| fig-46-13.png | 46 | 46.13 | Add NFS storage dialog for nas-nfs. | PENDING CAPTURE |
| fig-46-15.png | 46 | 46.15 | The shared folder on ct-files01 opened from Windows File Explorer. | PENDING CAPTURE |
| fig-46-16.png | 46 | 46.16 | SSH session on vm-docker01 after a successful Docker installation. | PENDING CAPTURE |
| fig-46-17.png | 46 | 46.17 | The HT Lab test page served by nginx on vm-docker01. | PENDING CAPTURE |
| fig-46-19.png | 46 | 46.19 | Browser certificate details for the site served through Traefik. | PENDING CAPTURE |
| fig-46-21.png | 46 | 46.21 | WireGuard client on the admin laptop with an active tunnel. | PENDING CAPTURE |
| fig-46-22.png | 46 | 46.22 | psql session from vm-docker01 connected to the htapp database on ct-db01. | PENDING CAPTURE |
| fig-46-24.png | 46 | 46.24 | Backup job dialog for the daily PBS job. | PENDING CAPTURE |
| fig-46-25.png | 46 | 46.25 | Retention settings for the daily backup job. | PENDING CAPTURE |
| fig-46-26.png | 46 | 46.26 | Restore dialog for a container backup on nas-nfs. | PENDING CAPTURE |
| fig-46-28.png | 46 | 46.28 | Migrate dialog for VM 100 with target node pve02. | PENDING CAPTURE |
| fig-46-30.png | 46 | 46.30 | Restoring ct-db01 on pve02 from Proxmox Backup Server. | PENDING CAPTURE |
