# HT Lab Maintenance Checklist

Companion to *Proxmox VE for Beginners*, Chapters 37 and 39. Print one copy per
month, or copy this file into your own notes system. All host names and
addresses are the fictional HT Lab values; substitute your own.

- Host: `pve01` (192.168.10.10)  ·  Backup server: `pbs01` (192.168.10.12)
- Maintenance window: Sunday 06:00–08:00 (Europe/London)
- Month / year: ______________  ·  Administrator: ______________

## Daily (2 minutes)

| Day | Backup job OK? (01:00 PBS) | Node Summary normal? | Uptime Kuma all green? | Initials |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| … | | | | |

## Weekly (20–40 minutes, in the maintenance window)

- [ ] Confirm the previous night's backups succeeded before changing anything.
- [ ] `pve01 → Updates → Repositories`: no warnings, suite `trixie` only.
- [ ] `apt update` then `apt full-upgrade` on `pve01` (never plain `apt upgrade`).
- [ ] Save `pveversion -v` output to notes.
- [ ] Compare `uname -r` with `proxmox-boot-tool kernel list`; reboot if a newer kernel is installed.
- [ ] After any reboot: all expected guests running (`qm list`, `pct list`).
- [ ] Update Debian guests (`apt update && apt full-upgrade`) and Docker images on `vm-docker01`.
- [ ] Update `pbs01` the same way.
- [ ] Run `health-check.sh` (companion script) and review any WARN lines.
- [ ] `systemctl --failed` is empty on host and key guests.
- [ ] `journalctl -p err -b` reviewed; nothing unexplained.
- [ ] `zpool status -x` reports all pools healthy.
- [ ] Storage usage recorded: `local-lvm` ___ %, `tank-zfs` ___ %, `pbs01-store1` ___ %.
- [ ] Failed web/SSH logins reviewed (`journalctl -u pvedaemon`, `journalctl -u ssh`).
- [ ] Node Summary on **Week (maximum)**: CPU, IO delay, memory, pressure normal.

## Monthly (1–2 hours)

- [ ] Restore test: restore one guest from `pbs01-store1` as ID 9xxx on `vmbr1`; confirm it boots and data is present; delete the test copy.
- [ ] Confirm the monthly ZFS scrub of `tank` ran and found no errors.
- [ ] Review SMART attributes on all disks (reallocated / pending sectors, NVMe wear).
- [ ] Create host configuration archive and copy it off-host (Chapter 39, Section 39.6).
- [ ] Review users, groups, ACLs and API tokens; remove anything unused.
- [ ] Remove old snapshots and unused ISO images / templates.
- [ ] Check PBS prune and garbage-collection jobs ran; datastore usage trend acceptable.
- [ ] Confirm off-site copy (PBS sync) is current.

## Quarterly (half a day)

- [ ] Firmware / BIOS and drive firmware updates (vendor instructions; console access ready).
- [ ] Physical check: dust, fans, cables, UPS battery test.
- [ ] Review certificate expiry for any non-ACME certificates.
- [ ] Capacity review against the Chapter 36 plan (vCPU ratio, memory headroom, storage growth).
- [ ] Complete the security audit checklist (`security_audit_checklist.md`).
- [ ] Read Proxmox VE / PBS release notes; plan any major upgrade.
- [ ] Rehearse (or review) the disaster-recovery plan: reinstall + restore steps still accurate.

## Change and incident log

Use the six-step method from Chapter 37: define, what changed, evidence,
hypothesis, smallest reversible test, verify and record.

| Date | What changed / what happened | Cause | Action taken | How verified | By |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
