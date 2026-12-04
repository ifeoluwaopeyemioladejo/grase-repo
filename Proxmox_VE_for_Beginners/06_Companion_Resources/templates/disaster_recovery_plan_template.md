# Disaster Recovery Plan — HT Lab (template)

> Companion to Chapter 30 of *Proxmox VE for Beginners*. Example values are the
> book's fictional HT Lab. Store a copy of the completed plan **outside** the
> systems it protects (e.g. on admin-pc and on paper).
> Never write secrets here — record only where they are kept.

Version: `<1.0>`  Owner: `<NAME>`  Approved: `<DATE>`  Next review: `<DATE>`

## 1. Scope and contacts

| Role | Name | Contact |
|---|---|---|
| Plan owner | `<NAME>` | alerts@example.com |
| Deputy (can restore without the owner) | `<NAME>` | `<CONTACT>` |
| Off-site location contact | `<NAME>` | `<CONTACT>` |

## 2. Inventory and objectives

| ID | Name | Type | Data held | Class (critical / important / rebuildable) | RPO | RTO |
|---|---|---|---|---|---|---|
| 201 | ct-files01 | LXC | Samba config; share data in `/tank/shared` (bind mount, owned 100000:103001 mode 2770 — NOT in CT backups; protected by ZFS snapshots + `host/pve01-shared` PBS backup) | critical | 24 h | 8 h |
| 202 | ct-db01 | LXC | PostgreSQL `htapp` (+ nightly `pg_dump`) | critical | 24 h | 2 h |
| 110 | vm-docker01 | VM | Website, Traefik, Uptime Kuma | important | 24 h | 2 h |
| 203 | ct-wg01 | LXC | WireGuard keys/config | important | 7 d | 1 h |
| 100 | vm-debian01 | VM | `<…>` | `<…>` | | |
| 101 | vm-win11 | VM | `<…>` | rebuildable | 7 d | 1 d |
| 200 | ct-debian01 | LXC | `<…>` | `<…>` | | |
| 9000 | tpl-debian13 | template | template | rebuildable | | |
| host | pve01 | host | config: network, storage.cfg, /etc/pve | critical | — | 2 d |

Worked estimate (replace with your numbers): data size `<GB>` ÷ throughput `<MB/s>` = `<s>` transfer, + detection `<h>` + hardware `<h>` + checks `<h>` = RTO.

## 3. Copies (3-2-1-1-0)

| Copy | Location | Device | Method | Verified by |
|---|---|---|---|---|
| Original | pve01 | NVMe + tank mirror | — | ZFS scrub |
| 2 | pbs01 / store1 | separate machine | daily 01:00 job | PBS verify job |
| 3 | nas01 / nas-nfs | NAS | weekly Sun 03:00 vzdump | monthly restore test |
| Off-site | `<OFFSITE-PBS-ADDRESS>` | other building | pull sync job | off-site verify job |
| Offline (optional) | `<USB disk location>` | removable datastore | sync on mount | `<…>` |

## 4. Critical dependencies (locations only)

- PBS encryption key: file at `<LOCATION>`; paper key at `<LOCATION>`.
- PBS fingerprint (not secret): `<FINGERPRINT>`.
- Root / admin credentials: `<password manager entry name>`.
- Proxmox VE 9.3 and PBS 4.x installer USB sticks: `<LOCATION>`.
- Host configuration export (network, storage, firewall): `<LOCATION>`.

## 5. Recovery procedures

### 5.1 Single disk failure in `tank`
1. Confirm alert / `zpool status tank`.
2. Identify failed disk by serial number.
3. Replace disk; `zpool replace`; monitor resilver (Chapter 11).
4. Record incident.

### 5.2 Accidental deletion (files or guest)
1. Establish what, where and when it was last good.
2. Files: PBS File Restore or ZFS snapshot → restore to a temporary folder → copy back.
3. Guest: restore newest good backup to a free 9xxx ID on vmbr1 → verify → replace.
4. Record incident.

### 5.3 Ransomware
1. Isolate: disconnect affected clients; stop the share (`pct shutdown 201`).
2. Do NOT delete backups; check PBS snapshots are intact.
3. Determine when encryption began.
4. Restore the last clean backup to 9xxx on vmbr1; scan and verify.
5. Replace damaged data; reset credentials; patch entry point.
6. Record incident; review.

### 5.4 Complete loss of pve01
1. Obtain replacement hardware (`<SUPPLIER / SPARE LOCATION>`).
2. Install Proxmox VE 9.3 with hostname pve01, IP 192.168.10.10 (Chapter 6).
3. Recreate bridges vmbr0/vmbr1 and storages with identical IDs (Chapters 9–12, 20).
4. Add `pbs01-store1` (fingerprint, token, **encryption key**).
5. Restore guests in priority order: 202, 201, 110, 203, others. Recreate dataset `tank/shared` (acltype=posixacl, xattr=sa) and restore `host/pve01-shared` into it with `proxmox-backup-client restore`; check `stat -c '%u:%g %a' /tank/shared` = `100000:103001 2770`; re-add the CT 201 bind mount.
6. Verify services; re-enable backup jobs.

### 5.5 Loss of pve01 and pbs01 (site loss)
1. As 5.4, but add the off-site PBS as storage, or sync back from it.
2. Requires encryption key from off-site/paper copy.

## 6. Testing schedule

| Test | Frequency | Last done | Result |
|---|---|---|---|
| Restore one guest to 9xxx on vmbr1 | Monthly | | |
| File-level restore + checksum compare | Monthly | | |
| Restore using off-site key copy | Quarterly | | |
| Walk-through of scenario 5.4 | Yearly | | |

## 7. Review and change log

| Date | Change | By |
|---|---|---|
| `<DATE>` | First version | `<NAME>` |
