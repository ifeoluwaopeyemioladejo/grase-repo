# Chapter 30 — Understanding Backups and Disaster Recovery {#ch30}

HT Lab now holds things that matter: the documents on `ct-files01`, the `htapp` database on `ct-db01`, the website and monitoring stack on `vm-docker01`, and the WireGuard keys on `ct-wg01`. Every one of those services lives on a single physical computer, `pve01`, with a handful of disks. Disks fail, people make mistakes, and malicious software exists. This chapter gives you the vocabulary and the thinking you need before you touch a backup tool, and it ends with you writing the HT Lab disaster recovery (DR) plan that Chapters 31 and 32 then put into practice.

There are few commands in this chapter. That is deliberate. Most backup failures are not caused by a wrong command; they are caused by never having decided what to protect, where copies should live, how long to keep them and how you would actually get them back.

## 30.1 Learning objectives

By the end of this chapter you will be able to:

- Explain why a snapshot is not a backup, and when each is the right tool.
- Describe full, incremental and differential backups, and the "incremental forever" approach with deduplication used by Proxmox Backup Server.
- Design a retention policy using keep-last, daily, weekly, monthly and yearly rules.
- Apply the 3-2-1 rule (and its 3-2-1-1-0 extension) to HT Lab.
- Define recovery point objective (RPO) and recovery time objective (RTO) and calculate realistic values for HT Lab services.
- Explain the roles of encryption, verification and restore testing.
- Map four disaster scenarios — disk failure, accidental deletion, ransomware and complete host loss — to a recovery method.
- Write a DR plan for HT Lab.

**Prerequisites**

- HT Lab guests from Part Six are running (Chapters 24–29).
- You understand Proxmox storage types and content types (Chapter 9) and the storages `data-hdd` (Chapter 10), `tank-zfs` (Chapter 11) and `nas-nfs` (Chapter 12).
- You have used VM snapshots (Chapter 15).

## 30.2 What a backup actually is

A **backup** is an independent copy of data, stored somewhere that does not share the fate of the original, from which you can rebuild the original. Each of those words is doing work:

- **Independent** — the copy does not need the original to be readable. If the original disk vanishes, the copy still works on its own.
- **Stored somewhere else** — on a different disk, a different machine, ideally a different building.
- **From which you can rebuild** — you know how to restore it, and you have proved it.

### 30.2.1 Why a snapshot is not a backup

In Chapter 15 you took snapshots of `vm-debian01` before risky changes. A **snapshot** records the state of a disk (and optionally memory) at one instant, but it does so *on the same storage as the original*. On ZFS and LVM-thin, a snapshot works by keeping the old blocks that have since been overwritten; the unchanged blocks are shared between the snapshot and the live disk. Figure 30.1 shows the difference.

![Figure 30.1 — Snapshot (same storage, dependent) versus backup (separate storage, independent copy)](../../05_Diagrams/svg/d23-snapshot-vs-backup.svg){#fig-30-01}

That design makes snapshots fast and cheap, and it is also exactly why they cannot protect you from a disk failure. If the ZFS pool `tank` is lost, every snapshot on it is lost at the same moment. A snapshot is a short-term undo button. A backup is insurance.

| Property | Snapshot | Backup |
|---|---|---|
| Where it lives | Same storage as the guest | Different storage, ideally different machine |
| Survives loss of the disk or pool | No | Yes |
| Speed to create | Seconds | Minutes to hours |
| Typical lifetime | Hours or days, before a change | Days to years, by retention policy |
| Best for | "Undo" before an upgrade | Recovery from failure, error or attack |

Table 30.1 — Snapshots and backups compared

::: note
Keeping many old snapshots also has a cost: on copy-on-write storage they hold on to overwritten blocks, so they slowly consume space and can slow some operations. Delete snapshots once the change they protected has proved good.
:::

### 30.2.2 What RAID and ZFS mirrors do not do

The `tank` pool is a mirror of two disks. That protects against *one disk dying*. It does not protect against you deleting a file (the deletion is faithfully mirrored), against ransomware encrypting the share (also faithfully mirrored), against a power surge that kills both disks, or against theft of the whole computer. Redundant Array of Independent Disks (RAID) and mirrors improve **availability**; backups provide **recoverability**. You need both.

## 30.3 Types of backup

### 30.3.1 Full, incremental and differential

- A **full backup** copies everything every time. It is simple and each copy stands alone, but it uses the most time, bandwidth and space.
- An **incremental backup** copies only what changed since the *previous backup of any kind*. It is fast and small, but restoring requires the last full backup plus every incremental after it, in order. Lose one link and the chain breaks.
- A **differential backup** copies everything changed since the *last full backup*. Each differential grows over time, but a restore needs only the full plus the latest differential.

| Type | Each run copies | Restore needs | Space used |
|---|---|---|---|
| Full | Everything | One backup | High |
| Incremental | Changes since last backup | Full + all incrementals | Low |
| Differential | Changes since last full | Full + latest differential | Medium, growing |

Table 30.2 — Classic backup types

The built-in Proxmox VE backup tool, `vzdump`, writes a **full** archive file every time it backs up to ordinary storage such as `data-hdd` or `nas-nfs` (Chapter 31). That is wasteful for large guests, but every file is self-contained, which is a valuable property for an extra copy.

### 30.3.2 Incremental forever with deduplication

Proxmox Backup Server (PBS), which you build in Chapter 32, takes a different approach. It splits each backup into **chunks**, identifies each chunk by a cryptographic checksum, and stores each unique chunk only once in a **datastore**. If tomorrow's backup of `vm-docker01` contains 95 per cent of the same chunks as today's, only the new 5 per cent are transferred and stored. This is **deduplication**.

The clever part is that every backup *snapshot* in PBS still looks like a complete full backup — it is a list (an index) of the chunks that make up the guest at that moment. There is no fragile chain of incrementals to replay. Deleting an old backup simply removes its index; a later **garbage collection** job removes chunks no longer referenced by any index. This pattern is often called **incremental forever**: after the first backup, every run transfers only changes, yet every restore point is a full restore point.

For running VMs, Proxmox VE can go further: QEMU keeps a **dirty bitmap** tracking which disk blocks changed since the last backup, so it does not even need to read unchanged blocks. The bitmap is lost when the VM is stopped or the host reboots, after which the next backup must read the whole disk again (but still only sends new chunks).

::: note
Deduplication is excellent at saving space but means one damaged chunk can affect many backups that share it. That is why PBS includes **verification jobs** (Chapter 32), and why you still want a second, independent copy.
:::

## 30.4 Retention: how long to keep backups

A **retention policy** decides which old backups to keep and which to delete ("prune"). Proxmox VE and PBS use the same family of rules:

- `keep-last` — keep the N most recent backups.
- `keep-hourly`, `keep-daily`, `keep-weekly`, `keep-monthly`, `keep-yearly` — keep the newest backup from each of the last N hours, days, weeks, months or years.

Rules are applied in that order, and a backup kept by one rule is not counted again by the next. The HT Lab specification uses:

- **Daily to PBS:** `keep-daily=7, keep-weekly=4, keep-monthly=6`. You can go back to any of the last 7 days, to one backup per week for about a month, and to one per month for about half a year — roughly 17 restore points for each guest.
- **Weekly to `nas-nfs`:** `keep-last=4` — four full archive files of the critical guests (201 and 202).

Why keep months of history? Because some problems are discovered late. A file deleted in July that someone asks for in September is only recoverable if a monthly backup from before July still exists. Ransomware may also sit quietly before it encrypts anything.

::: tip
Retention is a trade-off between space and how far back you can go. With PBS deduplication, extra restore points of slowly changing guests cost very little; with plain `vzdump` archive files every extra restore point costs a full copy.
:::

## 30.5 Where copies live: the 3-2-1 rule

The **3-2-1 rule** is a long-standing guideline:

- **3** copies of your data (the original plus two backups),
- on **2** different types of media or devices,
- with **1** copy off-site.

A modern extension, **3-2-1-1-0**, adds:

- **1** copy that is offline, air-gapped or immutable (cannot be altered or deleted by an attacker who controls your network), and
- **0** errors — backups are verified and restores tested.

Figure 30.2 shows how HT Lab meets the rule.

![Figure 30.2 — HT Lab backup architecture: pve01 to pbs01, second copy on nas01, off-site sync](../../05_Diagrams/svg/d16-backup-architecture.svg){#fig-30-02}

| Copy | Where | Media / device | How |
|---|---|---|---|
| 1 (original) | `pve01` (`local-lvm`, `tank-zfs`) | NVMe + HDD mirror | Live guests |
| 2 | `pbs01`, datastore `store1` | Separate machine | Daily 01:00 backup job (Ch 31–32) |
| 3 | `nas01`, storage `nas-nfs` | Separate NAS | Weekly Sunday 03:00 `vzdump` of 201, 202 |
| 4 (off-site) | Off-site PBS or encrypted copy | Different building | PBS sync job (Ch 32) |

Table 30.3 — HT Lab copies against the 3-2-1 rule

The "offline/immutable" copy is the hardest for a home or small-office lab. Practical options include a removable disk that is unplugged after each sync (PBS supports removable datastores; see Chapter 32), an off-site PBS that *pulls* from `pbs01` using credentials that `pve01` never sees, or an object store with immutability features. The principle is that a single compromised machine should not be able to delete every copy.

::: production
**Lab versus production.** In a business, the off-site copy is not optional, and the person responsible for backups should not be the only person who can restore them. Document access to off-site credentials and encryption keys in a sealed, separately stored location.
:::

## 30.6 RPO and RTO

Two numbers turn vague worry into a plan.

- **Recovery point objective (RPO)** — the maximum amount of *data*, measured in time, you can afford to lose. If backups run once a day at 01:00 and a disk dies at 23:00, everything written since 01:00 — up to 22 hours of changes — is gone. The RPO of a daily backup is therefore up to 24 hours.
- **Recovery time objective (RTO)** — the maximum *time* the service can be down before the damage is unacceptable. It includes noticing the problem, getting hardware, restoring data, and checking it works.

RPO is controlled mainly by backup *frequency*. RTO is controlled by restore *speed*, the availability of spare hardware, and how well rehearsed you are.

### 30.6.1 Worked HT Lab values

Estimate restore time from the amount of data and the realistic throughput of the slowest link. A 1 gigabit per second (Gbit/s) network carries at most about 110–115 megabytes per second (MB/s) in practice; assume about 100 MB/s for planning and be pessimistic about spinning disks.

The 1.2 TB file-share data (Chapter 34) at 100 MB/s:

```text
1.2 TB = 1,200,000 MB
1,200,000 MB / 100 MB/s = 12,000 s ≈ 3.3 hours of pure transfer
```

Add time to notice the failure, prepare the target, verify the data and switch users back, and a realistic RTO for the share is a working day. The `ct-db01` root disk is only 16 GB, so its transfer takes minutes; the time is in checking the database.

| Service | Guest | Planned RPO | Planned RTO | Reasoning |
|---|---|---|---|---|
| File share | 201 + `/tank/shared` | 24 h (hours with ZFS snapshots for deletions) | 8 h | Daily PBS backups of CT and share; 1.2 TB restore ≈ 3–4 h transfer plus checks |
| Database `htapp` | 202 | 24 h (dump at 00:30, backup at 01:00) | 2 h | Small disk; verify with application test |
| Website, Traefik, Uptime Kuma | 110 | 24 h | 2 h | Mostly configuration; site files in Git as well |
| WireGuard gateway | 203 | 7 days | 1 h | Configuration rarely changes; rebuildable |
| Windows 11 test VM | 101 | 7 days | 1 day | Non-essential |
| Whole host `pve01` | all | 24 h | 2 days | Includes obtaining replacement hardware |

Table 30.4 — HT Lab RPO and RTO targets (planning estimates, not measurements)

::: tip
If 24 hours of lost database changes would be unacceptable, shorten the RPO with more frequent `pg_dump` runs or PostgreSQL write-ahead log (WAL) archiving, rather than running whole-guest backups every hour. Match the tool to the data.
:::

## 30.7 Consistency: what is inside the backup

A backup of a running system is only useful if the data in it is consistent.

- **Crash-consistent** — equivalent to pulling the power plug. Journalled filesystems recover, but applications may have half-written data in memory.
- **Filesystem-consistent** — the filesystem was frozen (flushed and paused) for the instant of the backup. Proxmox VE does this for VMs through the **QEMU guest agent**, which you installed in Chapter 13, using a "freeze" and "thaw" of guest filesystems.
- **Application-consistent** — the application itself has written a clean copy. For PostgreSQL, a `pg_dump` produces a logical dump that is guaranteed consistent; that is why HT Lab runs one at 00:30 into `/var/backups/postgresql` *before* the 01:00 guest backup picks it up.

## 30.8 Encryption

Backups contain everything: password hashes, database contents, private keys such as the WireGuard server key. Treat a backup copy as sensitive as the live system.

- **In transit** — PBS uses Transport Layer Security (TLS) between client and server. Copies over NFS within your LAN are not encrypted; that is acceptable on a trusted network, less so across the internet.
- **At rest** — PBS supports **client-side encryption**: data is encrypted on `pve01` before it leaves, so neither `pbs01` nor an off-site server can read it. The catch is total: **lose the key and the backups are unrecoverable.** Chapter 32 shows how to store a paper copy of the key.

## 30.9 Verification and restore testing

"Zero errors" in 3-2-1-1-0 means two different checks:

1. **Verification** — confirming that stored data still matches its checksums. PBS verification jobs re-read every chunk and compare it with its checksum, catching silent corruption.
2. **Restore testing** — actually restoring a guest to a separate ID, starting it on an isolated network, and proving the service works. This catches problems verification cannot: missing data (for example, a bind mount that was never in the backup), a forgotten encryption key, or a procedure nobody remembers.

HT Lab's standard is a monthly restore test to an ID in the 9100+ range on the isolated bridge `vmbr1`, for example restoring `ct-files01` (201) as 9201. Chapter 31 walks through this.

::: warning
**A blind spot you must close.** Proxmox VE container backups do **not** include bind mounts. In HT Lab, the Samba share of `ct-files01` is a bind mount of the host directory `/tank/shared` into the container at `/srv/samba/shared` (Chapters 18, 24 and 34). Backing up container 201 therefore protects the container's operating system, Samba configuration and users, but **not one of the shared files**. You can see this with `pct config 201` on `pve01`: an `mpN:` line whose source is a host path (rather than a storage volume such as `tank-zfs:subvol-...`) is never backed up. Chapter 32 closes the gap with ZFS snapshots of `tank/shared` and a separate file-level backup of `/tank/shared` to `pbs01`.
:::

## 30.10 Disaster scenarios

Figure 30.3 maps the four scenarios you plan for to recovery methods.

![Figure 30.3 — Disaster scenarios mapped to recovery method, RPO and RTO](../../05_Diagrams/svg/d20-disaster-recovery.svg){#fig-30-03}

### 30.10.1 Disk failure

*Example:* one HDD in the `tank` mirror fails. **Recovery:** the mirror keeps running in a degraded state; replace the disk and let ZFS resilver (Chapter 11). No backup needed — *if* you notice. If both disks fail, or the NVMe with `local-lvm` fails, you restore affected guests from PBS onto replacement storage. The lesson: monitoring and email alerts (Chapters 8 and 37) are part of your backup strategy.

### 30.10.2 Accidental deletion

*Example:* a user deletes a folder on the Samba share, or you destroy the wrong container. **Recovery:** for a few files, use file-level restore from a PBS backup (Chapter 32) or a recent ZFS snapshot of the share. For a whole guest, restore the most recent backup. RPO is the time since the last backup or snapshot.

### 30.10.3 Ransomware

*Example:* a Windows PC on the LAN with the share mapped encrypts every file it can write to. **Recovery:** first isolate — disconnect the affected client, stop the share. Identify *when* encryption began, then restore from a backup taken *before* that point to a fresh location, check it, and only then replace the damaged data. This is where long retention and an off-site or immutable copy earn their keep: an attacker with administrative access to `pve01` may try to delete backups it can reach. That is why the HT Lab design gives `pve01` only a backup-only credential on `pbs01` (it cannot prune or delete), and why the off-site copy is *pulled* by a server `pve01` cannot log in to.

### 30.10.4 Complete host failure

*Example:* `pve01`'s motherboard dies, or the machine is stolen. **Recovery:** install Proxmox VE 9.3 on replacement hardware (Chapter 6), recreate the storages and network bridges with the same names (Chapters 9–12 and 20), add `pbs01-store1`, and restore every guest. RTO is dominated by getting hardware and by the size of the data. Keep a copy of your host configuration notes — network settings, storage definitions, the `/etc/pve` contents — outside the host; Chapter 45's documentation pack collects these.

::: note
If `pbs01` is lost too (fire, theft of everything in the room), you recover from the off-site copy. If the off-site copy is encrypted, you need the encryption key from your safe place. Write that dependency into your plan.
:::

## 30.11 Security and safety considerations

- Give each system the least privilege it needs: the Proxmox host should be able to *create* backups, not delete them.
- Protect backup storage from the guests: never export the backup NFS share to guest networks.
- Store encryption keys and recovery passwords outside the systems they protect.
- Restore tests must happen on an isolated network (`vmbr1`) so a restored copy with the same IP address and hostname does not clash with production.
- Treat old backups as live data under data-protection obligations: if you must delete personal data, plan how backups age out.

## 30.12 Common mistakes

- **Treating snapshots or RAID as backups.** Both live on the same hardware.
- **Backing up to the same disk as the guests.** A `local` storage backup dies with the host.
- **Never testing a restore.** The first restore attempt happens during the disaster.
- **Forgetting data outside the guest image** — bind mounts, host configuration, encryption keys.
- **Retention that is too short** to cover problems discovered late.
- **Only one backup credential with full rights**, so ransomware on the host can wipe every copy.
- **No alerts**, so failed backup jobs go unnoticed for weeks.

## 30.13 Troubleshooting your plan

| Symptom | Likely cause | Fix |
|---|---|---|
| Restore test of 201 has empty share | Share is a bind mount, excluded from CT backups | Back up the host directory separately (Ch 32) |
| Backups fill the NAS within weeks | Full `vzdump` archives with long retention | Shorten NAS retention; use PBS for long history |
| RTO estimate far too optimistic | Ignored hardware procurement and checks | Add time for detection, hardware and validation |
| Cannot read off-site backups | Encryption key only stored on lost host | Keep paper and offline copies of keys |

Table 30.5 — Planning problems and fixes

## 30.14 Practical exercise: write the HT Lab DR plan

Open the companion template `06_Companion_Resources/templates/disaster_recovery_plan_template.md` and complete it for HT Lab. Use `backup_schedule_template.md` alongside it.

1. **Inventory.** List every guest from the HT Lab specification (100, 101, 110, 200–203, 9000) with its purpose and the data it holds. On `pve01`, use the shell to cross-check:

   ```bash
   qm list
   pct list
   pct config 201
   ```

   Note any bind mounts in the `pct config` output.

2. **Classify.** Mark each guest critical, important or rebuildable.
3. **Set RPO and RTO** for each, starting from Table 30.4. Justify any change.
4. **Map copies to 3-2-1.** Fill in where copy 2, copy 3 and the off-site copy live.
5. **Write recovery procedures** for the four scenarios in Section 30.10, as numbered steps someone else could follow.
6. **Record dependencies:** encryption key location, PBS fingerprint, administrator contacts (fictional — use `alerts@example.com`), where hardware spares are kept.
7. **Schedule tests:** monthly restore test to 9xxx on `vmbr1`; quarterly full-scenario walkthrough.

Save your completed plan outside `pve01` — for example on `admin-pc` and as a printed copy.

## 30.15 Verification checklist

- [ ] I can explain why a snapshot on `tank` would not survive the loss of the pool.
- [ ] I know which HT Lab data is *not* included in a container backup.
- [ ] My plan has at least three copies, two devices and one off-site copy.
- [ ] Every critical guest has a written RPO and RTO.
- [ ] Encryption keys and credentials are recorded outside `pve01`.
- [ ] A monthly restore test is on the calendar.
- [ ] My DR plan is stored somewhere that survives the loss of HT Lab.

## 30.16 Chapter summary

A backup is an independent, separately stored copy you have proved you can restore; snapshots and mirrors are useful but do not qualify. Full archives are simple and self-contained, while Proxmox Backup Server's chunk-based deduplication gives "incremental forever" with every restore point a full one. Retention rules decide how far back you can go. The 3-2-1 rule — and its 3-2-1-1-0 extension — spreads copies so that no single event destroys them all. RPO and RTO put numbers on acceptable loss and downtime, and they depend on backup frequency, data size and rehearsal. Encryption protects copies but makes the key critical. Verification and restore testing close the loop. You now have a written DR plan; Chapter 31 starts implementing it with `vzdump`.

## 30.17 Review questions

1. Give two reasons why a ZFS snapshot of `ct-db01` is not a backup.
2. What is the difference between an incremental and a differential backup, and what does each need for a restore?
3. Explain in your own words how Proxmox Backup Server achieves "incremental forever" without a fragile chain of incrementals.
4. With `keep-daily=7, keep-weekly=4, keep-monthly=6`, approximately how many restore points exist for a guest after a year of daily backups, and how far back can you go?
5. State the 3-2-1 rule and explain what the extra "1" and "0" in 3-2-1-1-0 add.
6. Backups run at 01:00 daily. A disk fails at 18:30. What is the worst-case data loss, and which objective does it relate to?
7. Estimate the pure transfer time to restore 1.2 TB over 1 Gbit/s, and list three things that make the real RTO longer.
8. Why does HT Lab run `pg_dump` at 00:30 rather than relying solely on the 01:00 guest backup?
9. Why must a restore test of container 201 be performed on `vmbr1` with a different ID?
10. Which HT Lab data would be missing if you restored only the container backup of `ct-files01`, and why?
