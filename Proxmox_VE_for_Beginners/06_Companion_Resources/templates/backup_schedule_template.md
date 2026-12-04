# Backup Schedule — HT Lab (template)

> Companion to Chapters 30–32 of *Proxmox VE for Beginners*. Values shown are the
> fictional HT Lab defaults from the book; replace them with your own.
> Never write passwords, token secrets or encryption keys in this file —
> record only *where* they are kept.

Document owner: `<NAME>`  Last reviewed: `<YYYY-MM-DD>`  Next review: `<YYYY-MM-DD>`

## 1. Backup targets

| Storage ID | Type | Location / device | Purpose | Retention set on |
|---|---|---|---|---|
| `pbs01-store1` | Proxmox Backup Server | pbs01 (192.168.10.12), datastore `store1` | Primary daily copy | PBS prune job |
| `nas-nfs` | NFS | nas01:/srv/nfs/proxmox | Second copy, weekly full archives | Job (keep-last 4) |
| `<OFFSITE-ID>` | PBS (remote) | `<OFFSITE-PBS-ADDRESS>` | Off-site copy | Off-site prune job |
| `<REMOVABLE-ID>` | PBS removable datastore | USB disk, stored `<LOCATION>` | Offline copy (optional) | Its own prune job |

## 2. Scheduled jobs

| # | What | Schedule (calendar event) | Target | Mode | Retention | Notes template |
|---|---|---|---|---|---|---|
| 1 | DB dump `pg_dump htapp` in ct-db01 | 00:30 daily (cron/timer in guest) | `/var/backups/postgresql` | — | `<N>` days in guest | — |
| 2 | All guests | `01:00` | `pbs01-store1` | snapshot | keep-daily 7, keep-weekly 4, keep-monthly 6 (on PBS) | `{{guestname}} daily` |
| 3 | Guests 201, 202 | `sun 03:00` | `nas-nfs` | snapshot, zstd | keep-last 4 | `{{guestname}} weekly NAS copy` |
| 4 | Host dir `/tank/shared` (bind mount of CT 201 — NOT in CT backups) via `proxmox-backup-client`, group `host/pve01-shared` | `*-*-* 02:30` (systemd `pbs-backup-shared.timer`) | `pbs01-store1` | — | PBS prune job | — |
| 4a | ZFS snapshots of `tank/shared` (short-term rollback only, same pool) | hourly / daily (`<tool>`) | pool `tank` | — | `<24 hourly, 7 daily>` | — |
| 5 | Off-site sync (pull) | `05:00` | `<OFFSITE-ID>` | sync job | off-site prune | — |

## 3. PBS maintenance jobs (on pbs01)

| Job | Schedule | Settings |
|---|---|---|
| Prune | `03:30` daily | keep-daily 7, keep-weekly 4, keep-monthly 6 |
| Garbage collection | `<daily / sat 05:00>` | — |
| Verify | `sun 06:00` | skip verified, re-verify after 30 days |

## 4. Notifications

| Event | Target | Matcher | Tested on |
|---|---|---|---|
| Backup job failure | `alerts@example.com` | type = vzdump, severity error | `<DATE>` |
| PBS verify/sync/GC failure | `alerts@example.com` | PBS notification matcher | `<DATE>` |

## 5. Restore tests

| Month | Guest | Restored as | Bridge | Result | Time taken | Tester |
|---|---|---|---|---|---|---|
| `<YYYY-MM>` | 201 ct-files01 | 9201 | vmbr1 | `<pass/fail + notes>` | `<mm>` | `<NAME>` |
| `<YYYY-MM>` | 202 ct-db01 | 9202 | vmbr1 | | | |
| `<YYYY-MM>` | 110 vm-docker01 | 9110 | vmbr1 | | | |

## 6. Change log

| Date | Change | By |
|---|---|---|
| `<DATE>` | Initial schedule | `<NAME>` |
