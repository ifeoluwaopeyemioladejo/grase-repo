<!--
  Guest Documentation Template — Proxmox VE for Beginners (Chapter 45)
  One page per VM or container. Replace every <PLACEHOLDER>. Example values
  are fictional HT Lab values. Record where secrets live, never the secrets.
-->

# Guest <ID> — <NAME>

| Field | Value |
|---|---|
| ID / name | <202 / ct-db01> |
| Type | <VM / LXC (unprivileged)> |
| Node (normal) | <pve01> |
| Owner | <NAME / ROLE> |
| Purpose | <PostgreSQL database htapp for the sample application> |
| Criticality | <High / Medium / Low> |
| RTO / RPO | <e.g. 4 hours / 24 hours> |
| Last reviewed | <YYYY-MM-DD> |

## 1. Platform
| Item | Value |
|---|---|
| Operating system | <Debian 13> |
| vCPU / RAM | <2 / 2 GB> |
| Disks | <rootfs 16 GB on tank-zfs; mount points> |
| Start at boot / order | <Yes / order 2, delay 30 s> |
| Guest agent (VMs) | <Installed / N/A> |
| Resource pool | <pool-name> |

## 2. Network
| Item | Value |
|---|---|
| Bridge / VLAN | <vmbr0 / untagged or VLAN 20> |
| IP / gateway | <192.168.10.202/24 via 192.168.10.1> |
| DNS name | <ct-db01.htlab.internal> |
| Firewall rules | <Allow TCP 5432 from 192.168.10.110 only; SSH from admin> |

## 3. Services
| Service | Port | Notes |
|---|---|---|
| <PostgreSQL> | <5432/tcp> | <Database htapp, user htapp_user> |
| <SSH> | <22/tcp> | <Key auth only> |

## 4. Dependencies
- Depends on: <e.g. tank-zfs storage, network>
- Required by: <e.g. vm-docker01 app.example.com>

## 5. Backup and replication
| Item | Value |
|---|---|
| Proxmox backup | <Daily 01:00 → pbs01-store1; weekly → nas-nfs> |
| Application backup | <pg_dump 00:30 → /var/backups/postgresql> |
| Replication / HA | <None / pvesr 202-0 to pve02 */15; HA ct:202> |
| Last restore test | <YYYY-MM-DD, result> |

## 6. Credentials (locations only)
| Credential | Stored in |
|---|---|
| <htadmin SSH key> | <PASSWORD MANAGER entry> |
| <Database password> | <PASSWORD MANAGER entry> |

## 7. Recovery steps
1. Check first: <is the problem inside the guest or on the host?>
2. <Snapshot rollback / restore to ID 9202 on vmbr1 / pg_dump restore>
3. Verify: <connect with psql, check row counts / application works>

## 8. Change history
| Date | CR | Change | By |
|---|---|---|---|
| <YYYY-MM-DD> | <CR-NNNN> | <Summary> | <NAME> |
