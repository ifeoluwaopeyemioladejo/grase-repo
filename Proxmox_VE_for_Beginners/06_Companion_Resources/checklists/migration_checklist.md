# Migration Checklist (Chapters 33–35)

> Companion to *Proxmox VE for Beginners*. Fictional HT Lab values shown as examples.
> Tick each item; write the actual values in the brackets.

## A. Inventory (source)

- [ ] Source host and version: `<pve-old, 192.168.10.9, PVE 8.4>` (`pveversion`)
- [ ] Guest ID / name / type: `<201 ct-files01 LXC unprivileged>`
- [ ] Disks and sizes (`qm config` / `pct config`): `<rootfs 8G on …>`
- [ ] Mount points / **bind mounts** (not in backups!): `<mp0: /mnt/data/shared>`
- [ ] Snapshots present? (remove/consolidate if required): `<…>`
- [ ] Passthrough hardware (USB/PCI): `<none>`
- [ ] Network: bridge `<vmbr0>`, VLAN tag `<none>`, MAC `<…>`, IP `<192.168.10.201>`
- [ ] Firmware (VMs): `<SeaBIOS / OVMF>`; CPU type `<x86-64-v2-AES>`
- [ ] Dependencies (other guests, DNS, firewall IP sets): `<…>`
- [ ] Unprivileged ID mapping (`/etc/subuid`, `lxc.idmap`): `<root:100000:65536>`
- [ ] Data size (`du -sh`), file count (`find -type f | wc -l`): `<1.2 TB / N files>`

## B. Target readiness

- [ ] Target host and version: `<pve01, 192.168.10.10, PVE 9.3>`
- [ ] Free space checked (`pvesm status`, `zfs list`, `df -h`) with headroom
- [ ] Storage IDs / datasets created (`tank/shared`: acltype=posixacl, xattr=sa)
- [ ] Bridges/VLANs exist with same names: `<vmbr0, vmbr1>`
- [ ] Firewall aliases/IP sets/security groups recreated
- [ ] Target guest ID free (`pct status <ID>` / `qm status <ID>`)
- [ ] Guest OS supported on target (e.g. cgroup v2 on PVE 9)

## C. Method and window

- [ ] Method: cold / live / restart / backup-restore / storage move / rsync / import
- [ ] Fresh backup of source taken: `<archive name>` (protected)
- [ ] Downtime estimate (stop + backup + transfer + restore + checks + 50 %): `<…>`
- [ ] Users notified of window: `<date/time>`
- [ ] Rollback trigger and deadline agreed: `<…>`

## D. Execution log

| Step | Start | End | Notes |
|---|---|---|---|
| Backup / pass 1 | | | |
| Transfer / pass 2…n | | | |
| Source stopped, onboot=0 | | | |
| Final pass / restore | | | |
| Config adjusted (bridge, mp, net) | | | |

## E. Verification

- [ ] Checksums of copied archives match (`sha256sum` both sides)
- [ ] For data: rsync `--checksum -n` shows no differences; counts match; samples match; ACL hash matches
- [ ] Guest boots; no failed services (`systemctl --failed`)
- [ ] Network correct (IP, DNS, MAC, VLAN); no duplicate IPs
- [ ] Application test passed: `<what was tested>`
- [ ] Guest added to backup jobs on target; first backup succeeded
- [ ] Monitoring green

## F. Close-out

- [ ] Source kept stopped, onboot disabled, labelled until `<rollback deadline>`
- [ ] Temporary SSH keys / API tokens / ESXi storage entries removed
- [ ] Documentation and DR plan updated
- [ ] Source decommissioned only after backups of target verified
