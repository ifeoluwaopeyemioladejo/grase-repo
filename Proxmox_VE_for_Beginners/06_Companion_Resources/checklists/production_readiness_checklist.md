<!--
  Production Readiness Checklist — Proxmox VE for Beginners (Chapter 45)
  Tick each item, or record a decision: FIX (with task), ACCEPT (with reason)
  or DEFER (with date). Values shown are fictional HT Lab examples.
-->

# Production Readiness Checklist — <ENVIRONMENT NAME>

Reviewed by: <NAME>  Date: <YYYY-MM-DD>  Next review: <YYYY-MM-DD>

## 1. Hardware and power
- [ ] Hardware under warranty with known response time
- [ ] Spare disk(s) of the right size available
- [ ] UPS installed; host shuts down cleanly on low battery (tested)
- [ ] Server in a secure, ventilated location

## 2. Proxmox VE host
- [ ] Proxmox VE 9.x on supported release; `pveversion -v` recorded
- [ ] Correct deb822 repositories (enterprise or no-subscription) configured
- [ ] Updates applied within agreed window; reboot after kernel updates
- [ ] Time synchronised (`chronyc tracking`)
- [ ] Hostname and IP fixed and documented
- [ ] SMART monitoring and ZFS event notifications enabled

## 3. Network
- [ ] Management interface on isolated network/VLAN
- [ ] Port 8006 NOT exposed to the internet; admin via VPN only
- [ ] Only required ports forwarded (e.g. 80/443, UDP 51820)
- [ ] Proxmox VE firewall enabled with explicit allow rules
- [ ] Internet-facing guests in a separate segment (DMZ)
- [ ] Cluster: dedicated corosync link + redundant link (if clustered)

## 4. Storage
- [ ] Redundant storage for guests (ZFS mirror / RAID / Ceph)
- [ ] Scrubs scheduled and results reviewed
- [ ] All storage below 80% used; alerts configured
- [ ] Storage IDs and purposes documented

## 5. Guests
- [ ] Every guest has a documentation page and an owner
- [ ] Guest agent installed in VMs
- [ ] Start-at-boot and boot order set for essential guests
- [ ] Unprivileged containers used where possible
- [ ] Guests patched on a schedule

## 6. Identity and access
- [ ] Named accounts only; no shared admin logins
- [ ] 2FA on all administrative accounts
- [ ] `root@pam` reserved for emergencies, credential sealed
- [ ] Least-privilege roles on pools; permissions audited
- [ ] Leavers' accounts removed; contractor accounts have expiry dates
- [ ] SSH key authentication for administrators

## 7. Backups
- [ ] Daily backups of all guests to PBS succeed
- [ ] Second copy on a different device
- [ ] Off-site copy, encrypted; encryption key stored safely (two places)
- [ ] Application-level dumps for databases
- [ ] Restore test performed this month and recorded
- [ ] Backup failure notifications reach a named person

## 8. Monitoring and alerting
- [ ] Service checks for every user-facing service
- [ ] Monitoring from outside the monitored host
- [ ] Capacity, SMART and backup alerts configured
- [ ] Named recipients and escalation path for alerts

## 9. High availability (if used)
- [ ] Cluster quorate with ≥ 3 votes (QDevice for 2 nodes)
- [ ] HA guests on shared or replicated storage; RPO documented
- [ ] Failover tested and timed
- [ ] HA armed; maintenance procedure documented

## 10. Recovery and continuity
- [ ] RTO and RPO agreed for each critical service
- [ ] Runbook complete with recovery procedures; offline copy exists
- [ ] Full-host recovery rehearsed; measured RTO recorded
- [ ] Ransomware scenario considered (isolated/immutable backups)
- [ ] Non-technical fallback for critical services documented

## 11. Operations and support
- [ ] Change request process in use
- [ ] Maintenance windows agreed with users
- [ ] Support subscription / partner decision recorded
- [ ] At least two people can operate and recover the system
- [ ] Routine operations calendar with owners

## Gaps and decisions
| Item | Decision (FIX/ACCEPT/DEFER) | Reason / task | Owner | Date |
|---|---|---|---|---|
| <ITEM> | <DECISION> | <REASON> | <NAME> | <YYYY-MM-DD> |
