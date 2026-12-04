# Proxmox VE Command Cheat Sheet (HT Lab)

*Proxmox VE for Beginners*, Chapter 47 companion · Proxmox VE 9.x · Run as `root` on the node unless noted. ⚠ = destructive or disruptive: check the target and backups first. Values are fictional HT Lab values. Check `man <command>` on your version.

## Guests: VMs (`qm`) and containers (`pct`)

```bash
qm list ; pct list                       # inventory on this node
qm config 100 ; pct config 201           # show configuration
qm start 100 ; qm shutdown 100           # start / clean ACPI shutdown
qm stop 100                              # ⚠ hard power-off
qm set 110 --memory 6144 --cores 4       # change resources
qm set 100 --onboot 1                    # start at boot
qm snapshot 100 pre-upgrade              # snapshot
qm rollback 100 pre-upgrade              # ⚠ discard later changes
qm clone 9000 110 --name vm-docker01 --full 1 --storage local-lvm
qm template 9000                         # convert to template
qm disk resize 110 scsi0 +16G            # grow disk (never shrinks)
qm migrate 100 pve02 --online --with-local-disks --targetstorage local-lvm
qm guest cmd 100 ping                    # guest agent alive?
qm unlock 100                            # clear stale lock (no task running!)
qm destroy 190 --purge 1                 # ⚠ delete VM + disks
pct enter 202                            # root shell in container
pct exec 202 -- systemctl status postgresql
pct set 201 --mp0 /tank/shared,mp=/srv/samba/shared   # bind mount
pct resize 202 rootfs +8G
pct migrate 200 pve02 --restart --target-storage local-lvm
pct destroy 9200 --purge 1               # ⚠ delete container
```

## Storage (`pvesm`) and templates (`pveam`)

```bash
pvesm status                             # usage / active
pvesm list nas-nfs --content backup
pvesm add nfs nas-nfs --server 192.168.10.20 --export /srv/nfs/proxmox \
  --content backup,iso
pvesm prune-backups nas-nfs --vmid 201 --keep-last 4 --dry-run 1
pvesm free <volume-id>                   # ⚠ delete volume / archive
pveam update ; pveam available --section system
pveam download local debian-13-standard_<VERSION>_amd64.tar.zst
```

## Backup and restore

```bash
vzdump 201 202 --storage nas-nfs --mode snapshot --compress zstd
vzdump --all 1 --storage pbs01-store1 --mode snapshot
qmrestore <archive> 9110 --storage local-lvm --unique 1   # test copy
pct restore 9201 <archive> --storage local-lvm            # test copy
qmrestore <archive> 110 --force 1        # ⚠ overwrite existing VM
pvesh get /cluster/backup                # list backup jobs
```

## Cluster, HA, users, API

```bash
pvecm status                             # want "Quorate: Yes"
pvecm nodes
pvecm expected 1                         # ⚠ emergency only, others OFF
ha-manager status
ha-manager add vm:110 --state started
ha-manager crm-command node-maintenance enable pve01
pveum user add htadmin@pve ; pveum passwd htadmin@pve
pveum acl modify / --groups admins --roles Administrator
pveum user token add htadmin@pve monitor --privsep 1
pvesh get /cluster/resources --type vm --output-format json-pretty
pveversion -v                            # versions for support requests
```

## Services and logs

```bash
systemctl status pveproxy pvedaemon pvestatd pve-cluster
systemctl restart pveproxy               # web UI on 8006 stuck
systemctl list-units --failed
journalctl -b -p err                     # errors this boot
journalctl -u pveproxy --since "1 hour ago"
journalctl -f                            # follow live
```

## Disks, space, ZFS and LVM

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE,MODEL,SERIAL,MOUNTPOINTS
ls -l /dev/disk/by-id/                   # stable disk names
df -h ; du -h -x --max-depth=1 / | sort -h
lvs pve/data                             # thin pool Data% / Meta%
vgs ; pvs
zpool status -x                          # "all pools are healthy"
zpool scrub tank
zfs list -r tank ; zfs list -t snapshot
zfs snapshot tank/shared@before-change
zfs destroy -nv tank/shared@old          # dry run before ⚠ destroy
smartctl -H /dev/sda ; smartctl -a /dev/nvme0
```

## Network and remote access

```bash
ip -br addr ; ip route ; bridge link     # addresses, routes, bridge ports
ss -tlnp ; ss -ulnp                      # listening TCP / UDP
ifreload -a                              # ⚠ apply /etc/network/interfaces
ssh root@192.168.10.10                   # LAN or WireGuard only
ssh-keygen -R 192.168.10.10              # after a reinstall
rsync -aHAX --numeric-ids --dry-run <src>/ <dst>/   # always dry-run first
rsync -aHAX --numeric-ids --delete <src>/ <dst>/    # ⚠ deletes extras
```

## HT Lab at a glance

| Item | Value |
|---|---|
| Hosts | pve01 .10 · pve02 .11 · pbs01 .12 · nas01 .20 (192.168.10.0/24, gw .1) |
| Guests | 100 vm-debian01 · 101 vm-win11 · 110 vm-docker01 · 200 ct-debian01 · 201 ct-files01 · 202 ct-db01 · 203 ct-wg01 · 9000 tpl-debian13 |
| Storage | local · local-lvm · data-hdd · tank-zfs · nas-nfs · nas-smb · pbs01-store1 |
| Bridges | vmbr0 (LAN, VLAN-aware) · vmbr1 (isolated 10.99.0.0/24) |
| Never expose | Port 8006 (web UI) or 22 (SSH) to the internet |
