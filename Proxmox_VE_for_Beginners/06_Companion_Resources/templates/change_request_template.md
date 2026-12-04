<!--
  Change Request Template — Proxmox VE for Beginners (Chapter 45)
  Use for any change that could cause an outage: host/PBS updates, network
  or firewall changes, storage changes, cluster/HA changes, major application
  upgrades. Replace every <PLACEHOLDER>. Never include secrets.
-->

# Change Request <CR-NNNN>

| Field | Value |
|---|---|
| Title | <e.g. Apply Proxmox VE 9.3.x updates to pve01> |
| Requested by | <NAME> |
| Date raised | <YYYY-MM-DD> |
| Change type | <Standard / Normal / Emergency> |
| Systems affected | <pve01; guests 100–203> |
| Planned window | <YYYY-MM-DD HH:MM–HH:MM Europe/London> |
| Users notified | <Who / how / when> |

## 1. Description and reason
<What will change and why. Link to advisory or release notes if relevant.>

## 2. Risk and impact
| Item | Assessment |
|---|---|
| Risk level | <Low / Medium / High> |
| Expected downtime | <e.g. 10 minutes for host reboot> |
| Services affected | <List> |
| Worst credible outcome | <e.g. host fails to boot new kernel> |

## 3. Pre-checks ("check first")
- [ ] <Latest backups of all affected guests succeeded (date/time)>
- [ ] <Restore point available, e.g. config archive /root/pve-etc-YYYY-MM-DD.tgz>
- [ ] <Console access available (physical / IPMI)>
- [ ] <Cluster quorate; HA maintenance mode or disarm planned if relevant>
- [ ] <Free disk space checked>

## 4. Implementation steps
1. <Step, with exact command or GUI path>
2. <Step>
3. <Step>

## 5. Verification
- [ ] <pveversion shows expected version>
- [ ] <All guests running; Uptime Kuma checks green>
- [ ] <Backup job runs successfully next night>

## 6. Rollback plan
<Exact steps to return to the previous state, and the point at which you will
decide to roll back (e.g. "if host not reachable 20 minutes after reboot,
boot previous kernel from boot menu").>

## 7. Approval
| Role | Name | Decision | Date |
|---|---|---|---|
| <Approver> | <NAME> | <Approved / Rejected> | <YYYY-MM-DD> |

## 8. Outcome
| Field | Value |
|---|---|
| Completed | <YYYY-MM-DD HH:MM> |
| Result | <Successful / Rolled back / Partial> |
| Actual downtime | <Minutes> |
| Issues and follow-ups | <Notes> |
| Documentation updated | <Runbook section / guest page> |
| HA re-armed / maintenance disabled (if used) | <Yes / N/A> |
