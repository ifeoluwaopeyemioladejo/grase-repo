# Chapter 45 — Building a Production-Ready Virtualisation Environment {#ch45}

You started this book with an unused computer. You now have HT Lab: a Proxmox VE 9.3 host running a file server, a database, a Docker host with a reverse-proxied website and status page, a WireGuard VPN, monitoring and a three-tier backup system — and, if you followed Part Nine's optional paths, a cluster as well. This final chapter of Part Nine pulls everything together.

You will review the final HT Lab architecture as a whole, write it down properly using the companion documentation templates, check every area against a production readiness checklist, and rehearse the recovery procedures that matter most. Finally, you will look honestly at the gap between a well-run lab and an environment that a business pays professionals to keep running — support subscriptions, redundancy, change management, service level agreements, round-the-clock monitoring and staffing.

## 45.1 Learning objectives

By the end of this chapter you will be able to:

- describe the complete HT Lab architecture: physical, logical, network, storage, security, backup and monitoring;
- produce a guest inventory and per-guest documentation;
- write a server runbook with recovery procedures;
- use a change request process for risky work;
- assess an environment against a production readiness checklist;
- explain what separates a lab from a professionally supported production environment.

**Prerequisites:** all HT Lab work from Parts Two to Eight. Clustering (Chapters 41–43) is optional. Companion files: `06_Companion_Resources/templates/server_runbook_template.md`, `change_request_template.md`, `guest_documentation_template.md` and `06_Companion_Resources/checklists/production_readiness_checklist.md`.

## 45.2 The final HT Lab architecture

Figure 45.1 shows the complete HT Lab design: the public path from the internet through the router to Traefik, the administrative path through WireGuard, the services and their data, and the backup and monitoring layers.

![Figure 45.1 — Complete HT Lab architecture: public path, VPN admin path, services, database, storage, backups and monitoring](../../05_Diagrams/svg/d21-ht-lab-complete.svg){#fig-45-01}

Figure 45.2 shows the logical view of guests on `vmbr0` with their addresses.

![Figure 45.2 — HT Lab logical view: vmbr0 with guests 100, 101, 110 and 200–203](../../05_Diagrams/svg/d07-ht-lab-logical.svg){#fig-45-02}

### 45.2.1 Physical layer

| Device | Address | Role |
|---|---|---|
| router | 192.168.10.1 | Gateway, DHCP (pool .150–.199), port forwards 80/443 → .110, UDP 51820 → .203 |
| switch01 | 192.168.10.2 | Managed switch, VLAN trunk to pve01 |
| pve01 | 192.168.10.10 | Main Proxmox VE 9.3 host |
| pve02 | 192.168.10.11 | Optional second node (cluster, migration) |
| pbs01 | 192.168.10.12 | Proxmox Backup Server, datastore `store1` |
| pve03 | 192.168.10.13 | Optional third node or QDevice host |
| nas01 | 192.168.10.20 | NFS/SMB storage for second backup copy and ISOs |

Table 45.1 — HT Lab physical inventory

### 45.2.2 Network design

The management network is 192.168.10.0/24 on `vmbr0` (VLAN-aware, on `eno1`). The isolated bridge `vmbr1` (10.99.0.0/24) hosts restore tests and the nested lab. The optional segmented design from Chapter 21 adds VLANs 20 (SERVERS), 30 (GUEST), 40 (STORAGE), 50 (BACKUP) and 60 (DMZ). Corosync, if clustered, uses `eno2` on 10.0.0.0/24 with the management network as a fallback link. The WireGuard VPN uses 10.10.10.0/24.

Rules that never change:

- Port 8006 (the Proxmox VE web interface) is **never** forwarded from the internet and **never** routed through Traefik. Administrators reach it over WireGuard.
- Only TCP 80/443 (to Traefik) and UDP 51820 (to WireGuard) are forwarded from the public address 203.0.113.10.
- `status.example.com` is restricted to LAN and VPN addresses by a Traefik IP allow list.

### 45.2.3 Guest inventory

| ID | Name | Type | IP | Purpose |
|---|---|---|---|---|
| 100 | vm-debian01 | VM | 192.168.10.100 | General Debian 13 VM |
| 101 | vm-win11 | VM | 192.168.10.101 | Windows 11 desktop/admin VM |
| 110 | vm-docker01 | VM | 192.168.10.110 | Docker: Traefik, website, app, Uptime Kuma |
| 200 | ct-debian01 | LXC | 192.168.10.200 | Test container |
| 201 | ct-files01 | LXC | 192.168.10.201 | Samba file server |
| 202 | ct-db01 | LXC | 192.168.10.202 | PostgreSQL `htapp` |
| 203 | ct-wg01 | LXC | 192.168.10.203 | WireGuard gateway |
| 9000 | tpl-debian13 | Template | — | Cloud-init Debian template |

Table 45.2 — HT Lab guest inventory (resources per HT Lab specification)

Every guest above should have a completed **guest documentation** page (template in Section 45.4.2).

### 45.2.4 Storage design

| Storage ID | Backing | Used for |
|---|---|---|
| `local` | /var/lib/vz on system disk | ISO images, container templates |
| `local-lvm` | LVM-thin on NVMe | Fast VM/CT disks |
| `tank-zfs` | ZFS mirror `tank` on 2 × HDD | VM/CT disks, file server data, replication source |
| `data-hdd` | ext4 directory | Ad-hoc backups, ISOs |
| `nas-nfs` / `nas-smb` | nas01 | Weekly second backup copy, ISOs |
| `pbs01-store1` | PBS datastore | Primary backups |

Table 45.3 — HT Lab storage design

Check storage health regularly: `zpool status` should report no errors; scrubs should run monthly; usage of `tank` and the PBS datastore should stay below about 80%.

### 45.2.5 Security configuration summary

- `htadmin@pve` for daily administration with two-factor authentication; `root@pam` reserved for emergencies.
- Proxmox VE firewall enabled at datacenter, node and guest level with explicit allow rules (Chapter 22).
- SSH key authentication for administrators; password login disabled for root over SSH where practical (Chapter 37).
- Unprivileged containers throughout; Docker isolated inside a VM.
- Updates from the correct deb822 repositories (`/etc/apt/sources.list.d/proxmox.sources`), applied on a schedule.
- TLS certificates: Let's Encrypt on Traefik for public names; Proxmox VE's own certificate for the internal interface.
- Notifications to `alerts@example.com` for backup, replication, HA and system events.

### 45.2.6 Backup schedule

The HT Lab backup schedule (Chapters 30–32) is:

| When | What | Where | Retention |
|---|---|---|---|
| Daily 00:30 | `pg_dump` of `htapp` inside ct-db01 | `/var/backups/postgresql` (included in guest backup) | Per script rotation |
| Daily 01:00 | All guests, snapshot mode | `pbs01-store1` | keep-daily 7, keep-weekly 4, keep-monthly 6 |
| Sunday 03:00 | Critical guests 201, 202, vzdump zstd | `nas-nfs` | keep-last 4 |
| Scheduled | PBS sync to remote PBS or encrypted copy | Off-site | Per remote policy |
| Monthly | Restore test to ID 9xxx on `vmbr1` | Isolated | Record result |

Table 45.4 — HT Lab backup schedule (3-2-1)

### 45.2.7 Monitoring configuration

- **Proxmox VE built-in graphs** for node and guest CPU, memory, disk and network (Chapter 36).
- **Notifications** via the Proxmox VE notification system (Chapter 38) for backup jobs, replication, fencing and updates.
- **Uptime Kuma** on `vm-docker01`, published as `status.example.com` (LAN/VPN only), checking `www.example.com`, `app.example.com`, the Samba port on 201, PostgreSQL on 202, WireGuard reachability and the PBS web interface.
- **Optional:** Prometheus node exporter on guests for detailed metrics.
- **SMART and ZFS:** `smartd` and ZFS event notifications (`zed`) send disk warnings to `alerts@example.com`.

A blind spot: Uptime Kuma runs on `vm-docker01`, so if that VM or `pve01` is down, Uptime Kuma cannot tell you. Production environments monitor from *outside* the system being monitored — for example a second, small monitoring instance on another device or a hosted uptime service.

## 45.3 Recovery procedures

Recovery procedures are short, step-by-step documents written *before* you need them, so that you — or a colleague — can follow them calmly. Figure 45.3 maps the main failure scenarios to recovery methods and to the RPO and RTO you can realistically expect.

![Figure 45.3 — Disaster recovery scenarios mapped to recovery method, RPO and RTO](../../05_Diagrams/svg/d20-disaster-recovery.svg){#fig-45-03}

HT Lab's minimum set of procedures:

| Scenario | Procedure summary | Chapter reference |
|---|---|---|
| One disk in `tank` fails | `zpool status` → identify disk by serial → replace → `zpool replace` → watch resilver | 11 |
| File deleted from share | Restore from ZFS snapshot or PBS file-level restore | 11, 32 |
| Guest corrupted or failed update | Roll back snapshot, or restore guest from PBS to new ID, verify, swap | 15, 31 |
| Database corrupted | Restore `pg_dump` into ct-db01, or restore ct-db01 from PBS | 28, 31 |
| Ransomware on a guest | Isolate guest, restore from a known-clean backup to `vmbr1`, verify, cut over; rotate credentials | 31, 37 |
| pve01 hardware failure | Install Proxmox VE 9.3 on replacement, re-add `pbs01-store1`, restore guests in priority order | 6, 31, 34 |
| pbs01 failure | Rebuild PBS, re-sync from off-site; temporarily use `nas-nfs` copies | 32 |
| Loss of building | Replacement hardware; restore from off-site copy; update DNS/router | 32, 34 |

Table 45.5 — Recovery procedures for HT Lab

For each, record in the runbook: who may declare the incident, the order in which services are restored (for HT Lab: router and WireGuard → database → file server → Docker host → others), where credentials are kept, and how success is verified.

::: warning
**Restores can overwrite good data.** Restoring a guest over its existing ID replaces its current disks. *Check first:* restore to a new ID (9100+ range, e.g. 9202 for ct-db01) on the isolated bridge `vmbr1`, verify the data, then shut down the original and swap. *Recovery:* if you overwrite the wrong guest, restore its previous backup — which is why you never delete old backups during an incident.
:::

### 45.3.1 Rehearsing a full restore

At least once, rehearse the most serious scenario: "`pve01` is gone". In HT Lab, you can simulate it safely by restoring the critical guests onto `pve02` (or into the nested lab) from `pbs01-store1`, with networks attached to `vmbr1` so they do not clash with the running originals. Time each step. The total is your *measured* RTO; compare it with what the business (or you) assumed.

## 45.4 Documentation

Documentation is what turns your knowledge into an organisation's asset. Write it for a competent colleague who has never seen HT Lab and must recover it at 03:00.

### 45.4.1 The server runbook

The **server runbook** (`06_Companion_Resources/templates/server_runbook_template.md`) is the single entry point. It contains: system overview and diagrams; hardware, warranty and support contacts; network addresses and VLANs; storage; access methods and where credentials are kept (never the credentials themselves); routine operations (updates, backups, checks); and the recovery procedures from Section 45.3.

### 45.4.2 Guest documentation

One page per guest (`guest_documentation_template.md`): ID, name, type, owner, purpose, operating system, resources, network, storage, services and ports, dependencies, backup and replication, recovery steps, and change history.

### 45.4.3 Change requests

A **change request** (`change_request_template.md`) describes a planned change: what, why, risk, impact, the exact steps, the check-first, the rollback plan, testing, approval and outcome. Use it for anything that could cause an outage — updates of the host, network or firewall changes, storage changes, cluster changes, major application upgrades. In a lab, the approver may be you; the value is in thinking through the rollback *before* you start.

::: {.screenshot id="fig-45-04"}
**Figure 45.4 —** Datacenter → Summary of the final HT Lab showing node, guests and storage health.
*Capture:* pve01 Datacenter Summary with all guests running and no warnings. Hide public IP if displayed.
:::

::: {.screenshot id="fig-45-05"}
**Figure 45.5 —** Datacenter → Backup showing the daily PBS job and the weekly NFS job.
*Capture:* Backup jobs list with schedules 01:00 daily and Sun 03:00, targets pbs01-store1 and nas-nfs.
:::

::: {.screenshot id="fig-45-06"}
**Figure 45.6 —** Uptime Kuma dashboard on status.example.com showing all HT Lab checks.
*Capture:* Uptime Kuma via VPN, all monitors green.
:::

::: {.screenshot id="fig-45-07"}
**Figure 45.7 —** Datacenter → Notifications showing targets and matchers for alerts@example.com.
*Capture:* Notification targets and matchers configured in Chapter 38.
:::

### 45.4.4 Exporting configuration for the documentation

Several commands help you capture current state into your documentation (run on `pve01`):

```bash
pveversion -v              # exact package versions
qm list                    # VMs with status
pct list                   # containers with status
pvesm status               # storage IDs, types and usage
cat /etc/network/interfaces
pveum user list            # users (no secrets displayed)
pvesh get /cluster/backup --output-format yaml   # backup jobs
zpool status tank
```

Save the output with a date in your documentation repository. Do **not** copy private keys, passwords, PBS encryption keys or WireGuard private keys into documentation; record *where* they are stored instead (for example "password manager, vault HT Lab, entry pbs01 encryption key; paper copy in sealed envelope in safe").

### 45.4.5 Routine operations calendar

Documentation also records the routine work that keeps the environment healthy. Without a calendar, routine checks quietly stop happening. HT Lab's operations calendar:

| Frequency | Task | Evidence recorded |
|---|---|---|
| Daily | Read backup and notification emails; investigate any failure the same day | Ticket or log entry for each failure |
| Weekly | Check `pvesm status` and PBS datastore usage; review Uptime Kuma history; apply guest security updates | Short weekly note |
| Monthly | Apply Proxmox VE and PBS updates via change request; restore test to `vmbr1`; check `zpool status` after the scrub; PBS verify job results | Change request; restore test record |
| Quarterly | Review user accounts, permissions and 2FA; review firewall rules; review runbook accuracy; test VPN access from outside | Signed review checklist |
| Yearly | Full-host recovery rehearsal; tabletop disaster exercise; hardware warranty and capacity review; replace UPS batteries if due | Rehearsal report with measured RTO |

Table 45.6 — HT Lab routine operations calendar

Put these tasks in a shared calendar or ticketing system with reminders, and name an owner for each. In a one-person lab, the owner is you; in an organisation, name a deputy as well.

## 45.5 The production readiness checklist

The companion checklist (`06_Companion_Resources/checklists/production_readiness_checklist.md`) groups checks into areas. A summary:

| Area | Key questions |
|---|---|
| Hardware | Warranty? Spare disks? UPS with clean shutdown configured? |
| Host | Correct repositories? Up to date? Time synced? Hostname/IP fixed? |
| Network | Management isolated? 8006 not exposed? Firewall enabled with default deny? |
| Storage | Redundant (mirror)? Scrubs scheduled? Below 80% used? |
| Guests | Each documented? Owner named? Guest agent installed? Start-at-boot order? |
| Security | Named accounts, 2FA, least privilege? SSH keys? Updates scheduled? |
| Backups | 3-2-1? Encrypted off-site? Restore tested this month? Notifications? |
| Monitoring | External checks? Disk/SMART alerts? Who receives alerts? |
| Recovery | Runbook complete? RTO/RPO agreed and measured? |
| Operations | Change process? Maintenance window? Support contacts? |

Table 45.7 — Production readiness areas

Work through the full checklist for HT Lab. Every "no" becomes either a task or a consciously accepted risk, written down with the reason.

::: {.screenshot id="fig-45-08"}
**Figure 45.8 —** pve01 → Updates showing no pending updates and the configured repositories.
*Capture:* Node → Updates and Node → Updates → Repositories, with trixie components visible.
:::

## 45.6 Lab versus professionally supported production

HT Lab, completed to the checklist, is a well-run small environment. It is worth being honest about what a professionally supported production environment adds.

### 45.6.1 Support subscriptions

Production Proxmox VE hosts typically use the **enterprise repository** through a subscription, with access to vendor support and an agreed response time. Proxmox Backup Server has its own subscriptions. Hardware vendors provide warranty with on-site or next-business-day replacement. In the lab, the no-subscription repository and community forum are appropriate.

### 45.6.2 Redundancy

HT Lab has deliberate single points of failure: one main host, one router, one switch, one internet connection, one power circuit. Production systems remove those that matter to the business — dual power supplies on separate UPS-protected circuits, redundant switches with bonded links, a cluster with HA or a cold-standby host, and sometimes a second site. Each layer costs money; the RTO/RPO decisions in Chapter 44 tell you which ones are worth it.

### 45.6.3 Change management

In the lab you can try something and roll back. In production, changes are planned, reviewed, approved, scheduled in a maintenance window, communicated to users, performed with a rollback plan, and recorded. Emergency changes are documented afterwards. This is not bureaucracy for its own sake: most outages are caused by changes.

### 45.6.4 Service level agreements

A **service level agreement (SLA)** is a commitment — internal or contractual — about availability, response and restoration times. For example, "the file server is available 08:00–18:00 on working days, with incidents responded to within one hour". SLAs must be realistic: they must match the hardware, redundancy, support contracts and staffing behind them. Do not promise 99.99% availability from a single server.

### 45.6.5 Monitoring around the clock

A lab can wait until morning. Many businesses cannot. Round-the-clock (24/7) monitoring means alerts reach someone who is awake and on call, with an escalation path if they do not respond, and monitoring from outside the environment so that a total outage is itself detected.

### 45.6.6 Staffing and skills

Production depends on people: at least two people who can operate and recover the environment (so holidays and illness are covered), documented procedures, training time, and access to vendor or partner support. A single expert with everything in their head is itself a single point of failure.

::: production
**The honest summary.** The techniques in this book are the same ones used in production. What differs is the surrounding discipline and investment: redundancy where the business needs it, support contracts, change management, SLAs, 24/7 monitoring and adequate staffing. If you are building for an organisation, budget for these from the start — and if they are not available, set expectations accordingly.
:::

## 45.7 Security and safety considerations

- Store documentation securely: it describes how to access and recover your systems. Keep secrets in a password manager, not in the runbook.
- Keep an offline copy (printed or on an encrypted USB drive) of the runbook and recovery procedures, since the documentation server may be down when you need it.
- Review access, firewall rules and backups at least quarterly, and after staff changes.
- Treat the restore test as a security control: it proves you can recover from ransomware.

## 45.8 Common mistakes

- Documentation written once and never updated.
- Storing passwords in the runbook or in a shared spreadsheet.
- Never rehearsing a full-host recovery, then discovering the RTO is days rather than hours.
- Monitoring that runs on the same host it monitors.
- Changes made on Friday afternoon without a rollback plan.
- Promising an SLA the design and staffing cannot deliver.

## 45.9 Troubleshooting (readiness gaps)

| Symptom | Likely cause | Fix |
|---|---|---|
| Restore rehearsal fails | Missing PBS encryption key or credentials | Store keys in password manager and offline copy; re-test |
| No alert when pve01 went down | Monitoring hosted on pve01 | Add external monitoring |
| Colleague cannot follow runbook | Steps assume knowledge | Have someone else perform a rehearsal and rewrite unclear steps |
| Updates broke a service | No change process or test | Use change requests; test on clones on `vmbr1` first |
| Storage filled unexpectedly | No capacity alerts | Add thresholds to monitoring; review monthly |

Table 45.8 — Readiness gaps and fixes

## 45.10 Practical exercise

1. Copy the four companion files into your HT Lab documentation folder.
2. Complete the server runbook for `pve01`, including the diagrams from this chapter and the backup schedule.
3. Complete guest documentation pages for at least 201, 202 and 110.
4. Raise a change request for the next Proxmox VE update on `pve01`, including check-first and rollback steps; carry it out and record the outcome.
5. Rehearse the "`pve01` hardware failure" procedure for ct-db01 by restoring it to ID 9202 on `vmbr1`; time the restore and verify the `htapp` database.
6. Work through the production readiness checklist and list every gap with a decision: fix, accept (with reason) or defer (with date).

## 45.11 Verification checklist

- [ ] Server runbook complete and stored with an offline copy.
- [ ] Guest documentation exists for every guest in Table 45.2.
- [ ] Backup schedule matches Table 45.4 and the latest jobs succeeded.
- [ ] A restore rehearsal was completed and its time recorded.
- [ ] At least one change request was completed end to end.
- [ ] Production readiness checklist completed; gaps recorded with decisions.
- [ ] No secrets stored in documentation.

## 45.12 Chapter summary

A production-ready environment is defined less by its software than by its documentation, its tested recovery procedures and the discipline with which it is changed and monitored. HT Lab's final architecture combines a single, well-protected host with separated services, a VPN-only management path, a 3-2-1 backup schedule with monthly restore tests, and layered monitoring. The server runbook, guest pages, change requests and readiness checklist make that design repeatable and recoverable by someone other than its builder. Professionally supported production adds subscriptions, redundancy, change management, SLAs, 24/7 monitoring and adequate staffing — investments to be matched to what the organisation genuinely needs.

## 45.13 Review questions

1. Name the two network paths into HT Lab from the internet and the ports they use. Which port is never exposed?
2. Why is it a blind spot that Uptime Kuma runs on `vm-docker01`?
3. What should a server runbook contain, and what must it never contain?
4. Why should a test restore use a new guest ID on `vmbr1`?
5. List the stages of a change request.
6. What is an SLA, and why must it match the design and staffing?
7. Give four single points of failure in HT Lab and how production might remove them.
8. In what order would you restore HT Lab's services after losing `pve01`, and why?
9. What does 24/7 monitoring require beyond software?
10. How should a "no" on the production readiness checklist be handled?
