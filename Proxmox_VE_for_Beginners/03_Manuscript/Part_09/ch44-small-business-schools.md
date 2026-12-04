# Chapter 44 — Proxmox for Small Businesses and Schools {#ch44}

Everything you have built in HT Lab — a virtualisation host, a file server, a database, websites behind a reverse proxy, a VPN, monitoring and a proper backup system — maps directly onto the needs of small organisations. A twelve-person accounting firm, a secondary school and a small IT support company all need reliable services, sensible access control and a way to recover when something goes wrong. Few of them have a dedicated infrastructure team.

This chapter steps out of the lab to look at how Proxmox VE is applied in these settings. You will learn how to plan which services to run, how to separate them, how to size hardware, how to design backup policies and role-based access, how to think about business continuity and disaster recovery, and when to pay for a support subscription. Three **fictional** case studies then show the same decisions made in three different contexts. Throughout, HT Lab serves as the reference design you can adapt.

::: note
**The organisations in this chapter are invented.** Northbridge Accounting, Riverside Academy and Clearline IT are fictional examples created to illustrate planning decisions. Any resemblance to real organisations is coincidental. Their addresses follow the HT Lab documentation ranges.
:::

## 44.1 Learning objectives

By the end of this chapter you will be able to:

- identify typical small-organisation workloads and choose VM or container placement for each;
- apply service separation to limit the impact of failures and compromises;
- plan CPU, memory, storage and growth for a small Proxmox VE deployment;
- write a backup policy with retention, off-site copies and restore testing;
- design role-based access control (RBAC) for different staff roles;
- explain business continuity and disaster recovery in plain terms, including RTO and RPO;
- weigh up subscription and support options;
- apply these ideas to three realistic, fictional case studies.

**Prerequisites:** the completed HT Lab services (Parts Four to Seven), user and permission management (Chapter 8), firewalling (Chapter 22), backups with PBS (Chapters 30–32), and the clustering concepts from Chapters 41–43.

## 44.2 Typical workloads

| Workload | Typical form in Proxmox VE | HT Lab equivalent |
|---|---|---|
| Websites, intranet | Docker in a VM behind a reverse proxy, or an LXC web server | `vm-docker01` (110), Traefik |
| Databases | Dedicated unprivileged LXC or VM | `ct-db01` (202), PostgreSQL |
| File server | LXC with Samba, data on ZFS dataset | `ct-files01` (201) |
| School management / MIS | Vendor-supplied VM, often Windows Server | `vm-win11` (101) pattern |
| Examination platform | Web app + database, isolated network segment | 110 + 202 pattern on VLAN 20/30 |
| Line-of-business apps | Windows VM with vendor software | `vm-win11` (101) pattern |
| Remote access | WireGuard container | `ct-wg01` (203) |
| Development/test environments | Clones from templates on an isolated bridge | `tpl-debian13` (9000), `vmbr1` |
| Monitoring | Uptime Kuma, built-in graphs, notifications | Chapters 29, 38 |

Table 44.1 — Small-organisation workloads and their HT Lab equivalents

Some guidelines for choosing VM or container (Chapter 16):

- **Vendor software** that specifies a supported operating system — common for school management information systems (MIS) and accounting packages — belongs in a **VM** running exactly that operating system, so the vendor will support it.
- **Linux services you control** (Samba, PostgreSQL, web servers) run efficiently in **unprivileged LXC containers**.
- **Docker-based applications** belong in a **VM** (as with `vm-docker01`), which keeps Docker's own networking and privileges away from the host.
- **Anything internet-facing** should be isolated on its own network segment (the DMZ VLAN 60 in HT Lab's design) and reached through a reverse proxy.

### 44.2.1 Development environments

A virtualisation host is an excellent place for developers or IT staff to try updates before production. Clone a production guest from backup into the 9100+ ID range on the isolated bridge `vmbr1` (as in HT Lab's monthly restore test), test the change, then destroy the clone. Linked clones from `tpl-debian13` give quick, disposable Linux servers.

## 44.3 Service separation

**Service separation** means running one main service per guest instead of putting everything on one big server. It costs a little more RAM and a little more administration, but brings clear benefits:

- **Fault isolation** — a crashed or full web server does not take the file server down with it.
- **Security boundaries** — if the public website is compromised, the attacker is confined to one guest on the DMZ network, not on the machine holding payroll data.
- **Independent maintenance** — you can update, snapshot, restore or move one service at a time.
- **Clear backup and restore** — restoring "the database" means restoring one guest.
- **Clear ownership** — each guest has one purpose, one owner and one documentation page (Chapter 45 templates).

Network segmentation complements this. HT Lab's VLAN plan (Chapter 21) — MGMT 10, SERVERS 20, GUEST 30, STORAGE 40, BACKUP 50, DMZ 60 — is a good starting point for any small organisation. Students' devices, visitors' laptops and the public website should never share a network with the Proxmox VE management interface.

## 44.4 Resource planning

Start with an inventory of services and their needs, then add headroom.

1. **List each guest** with vCPU, RAM and disk, as in HT Lab's guest inventory.
2. **Add the host's own needs.** Reserve RAM for Proxmox VE itself and, with ZFS, for the ARC cache (Chapter 36).
3. **Allow for peaks.** A school's exam platform may be idle for weeks and then busy for a fortnight. Size for the peak.
4. **Allow for growth.** Plan at least 30–50% spare RAM and storage for new services over the hardware's life.
5. **Allow for failure.** In a two- or three-node cluster, the remaining nodes must be able to run the essential guests when one node is down. In a two-node cluster, that means each node must be able to carry *all* essential guests alone.

| Item | Rule of thumb for small deployments |
|---|---|
| CPU | vCPU overcommit of 2–4× physical cores is usually fine for light office workloads; monitor CPU pressure |
| RAM | Do not overcommit for production; sum guest RAM + host + ZFS ARC + growth |
| Storage capacity | Data size × growth over 3–5 years, plus snapshots; keep pools below ~80% |
| Storage performance | SSD/NVMe for VM disks and databases; HDD for bulk files and backups |
| Network | 1 GbE adequate for most offices; 10 GbE for storage, Ceph or large backups |

Table 44.2 — Resource planning rules of thumb (starting points, not guarantees)

Use the monitoring from Chapters 29, 36 and 38 to check your estimates once services are live. Real measurements beat rules of thumb.

## 44.5 Backup policies

A backup policy is a short written document stating **what** is backed up, **how often**, **where to**, **for how long**, **who checks it**, and **how restores are tested**. HT Lab's schedule (Chapter 30) is a sound template:

- daily backups of all guests to Proxmox Backup Server, retaining 7 daily, 4 weekly and 6 monthly;
- a weekly second copy of critical guests to a different device (`nas-nfs`);
- an off-site third copy via PBS sync or encrypted copy;
- application-level dumps (such as nightly `pg_dump`) for databases;
- a monthly restore test to an isolated network.

This follows the **3-2-1 rule**: three copies of data, on two different kinds of storage or device, with one copy off-site. Many organisations now also aim for at least one copy that cannot be altered or deleted by an attacker who gains administrator access — for example a remote PBS with restricted credentials, or removable media rotated off-site.

For organisations, add:

- **Retention driven by obligations.** Accounting firms and schools often have legal or contractual record-keeping requirements. Confirm them with the organisation's advisers; do not guess.
- **Ownership.** Name who receives backup failure notifications and who signs off restore tests.
- **Data protection.** Backups of personal data are themselves personal data. Encrypt off-site copies (PBS client-side encryption) and control who can restore them.

## 44.6 Access control by staff role

Proxmox VE's role-based access control (RBAC) lets you grant precisely the permissions each person needs (Chapter 8). Combine **users** (or groups), **roles** (sets of privileges) and **paths** (what they apply to — the whole datacenter, a node, a storage, a pool of guests).

**Resource pools** are the key tool for small organisations: put related guests in a pool (for example `pool-exams` or `pool-finance`) and grant permissions on `/pool/<name>`.

| Staff role | Proxmox VE access | Built-in role (path) |
|---|---|---|
| IT manager / lead admin | Full administration, own named account | `Administrator` on `/` (with two-factor authentication) |
| Second-line technician | Manage guests, run backups, no host or user changes | `PVEVMAdmin` on relevant pools; `PVEDatastoreUser` on backup storage |
| Developer | Start/stop and console on test guests only | `PVEVMUser` on `/pool/pool-dev` |
| Exams officer / teacher | Usually none — uses the application, not Proxmox | — |
| Auditor | Read-only view | `PVEAuditor` on `/` |
| External support provider | Time-limited account, specific pools | `PVEVMAdmin` on agreed pools; expiry date set |

Table 44.3 — Example RBAC design by role

To create a pool in the GUI, go to **Datacenter → Permissions → Pools → Create**, then add members from the pool's **Members** tab. Permissions are granted under **Datacenter → Permissions → Add → User Permission** (or Group Permission), choosing the path `/pool/<name>` and a role.

::: {.screenshot id="fig-44-01"}
**Figure 44.1 —** Creating the resource pool pool-dev.
*Capture:* Datacenter → Permissions → Pools → Create dialog with name `pool-dev` and a comment.
:::

::: {.screenshot id="fig-44-02"}
**Figure 44.2 —** Adding ct-debian01 (200) as a member of pool-dev.
*Capture:* Pool pool-dev → Members → Add → Virtual Machine, CT 200 selected.
:::

::: {.screenshot id="fig-44-03"}
**Figure 44.3 —** Granting PVEVMUser on /pool/pool-dev to a test user.
*Capture:* Datacenter → Permissions → Add → User Permission: Path `/pool/pool-dev`, User `devtest@pve`, Role `PVEVMUser`, Propagate ticked.
:::

The CLI equivalents use `pveum` (Chapter 8):

```bash
pveum pool add pool-dev --comment "Developer test guests"
pveum pool modify pool-dev --vms 200
pveum user add devtest@pve --comment "Temporary test account" \
  --expire $(date -d '+30 days' +%s)   # account expires in 30 days
pveum acl modify /pool/pool-dev --users devtest@pve --roles PVEVMUser
pveum user permissions devtest@pve
```

The last command lists the effective permissions for the user — a quick audit tool.

Principles:

- **Named accounts only.** No shared "admin" logins. `root@pam` is kept for emergencies, with its password sealed and stored safely.
- **Two-factor authentication (2FA)** for every administrative account (Chapter 37).
- **Least privilege.** Start with the smallest role and add privileges when a real need appears.
- **Expiry and review.** Set expiry dates on contractor accounts and review all accounts each term or quarter.
- **Application users are separate.** Staff and students log in to the applications (file shares, MIS, exam platform), never to Proxmox VE.

## 44.7 Business continuity and disaster recovery

**Business continuity (BC)** is about keeping the organisation working when something goes wrong — including manual workarounds. **Disaster recovery (DR)** is the technical part: restoring IT services after a serious incident.

Two numbers frame every DR decision:

- **Recovery time objective (RTO)** — how long a service can be unavailable before the impact becomes unacceptable.
- **Recovery point objective (RPO)** — how much data, measured in time, the organisation can afford to lose.

| Service | RTO (example) | RPO (example) | Technique |
|---|---|---|---|
| Exam platform during exams | 15 minutes | 5 minutes | HA + frequent replication; paper fallback |
| Accounting database | 4 hours | 24 hours (plus manual re-entry) | Nightly dump + PBS restore |
| File server | 1 working day | 24 hours | PBS restore; snapshots for quick file recovery |
| Public website | 1 working day | 1 week | Rebuild from Compose files + backup |

Table 44.4 — Example RTO/RPO decisions (agree real values with the organisation)

Map threats to recovery methods (see diagram d20 in Chapter 30): a failed disk is handled by ZFS mirroring; an accidental deletion by snapshots or PBS file-level restore; a failed host by HA or restore to another host; ransomware by isolated, immutable or off-site backups; and loss of the building by off-site backups plus replacement hardware or a hosted recovery site.

A plan that has not been rehearsed is not a plan. Hold a short **tabletop exercise** each year: "The server room flooded last night — what do we do, in what order, and who phones whom?"

## 44.8 Subscriptions and support

Proxmox VE is free and open-source software under the GNU Affero General Public License (AGPL) version 3. All features are available without a subscription. Proxmox Server Solutions GmbH sells **subscriptions** per physical CPU socket, which provide:

- access to the **enterprise repository**, whose updates receive additional testing before release;
- depending on the level, **technical support** from Proxmox staff with defined response times;
- a way to fund the project's development.

Proxmox also has a network of partners who offer local support, consultancy and training.

When should a small organisation pay?

- **Production systems the organisation depends on** — the enterprise repository and access to support are inexpensive relative to the cost of a day's outage.
- **When in-house skills are limited** — a support contract is an escalation route when your administrator is on holiday.
- **Regulated or contractual environments** — schools and accounting firms may need to show that critical systems are supported.

A home lab or training environment is a sensible place for the no-subscription repository. Whatever you choose, *do not* hide or bypass the subscription notice; check current subscription levels and prices on the Proxmox website rather than relying on any figure printed in a book.

::: production
**Support covers the software, not your design.** A subscription does not make up for missing backups, an undocumented network or a single overworked administrator. Budget also for hardware warranties with suitable response times, spare parts, and time for staff training and documentation.
:::

## 44.9 Case study 1 — Northbridge Accounting (fictional)

**Profile:** a 12-person accounting firm in one office. Staff use Windows laptops. Software: a vendor-supplied practice management and accounting package with a Windows server component, client document storage, email in a cloud service.

**Requirements:** client data confidentiality, reliable daily operation during working hours, heavy workload during tax deadlines, records retention obligations, remote work for some staff.

**Design:**

- **One** well-specified server (`pve01` pattern): 8-core CPU, 64 GB RAM, mirrored NVMe SSDs for VM disks, ZFS mirror of two larger disks for file data. Hardware warranty with next-business-day replacement.
- Guests: a Windows Server VM for the accounting package (vendor-supported); an unprivileged LXC Samba file server for client documents with ZFS snapshots every hour during working hours; a WireGuard container for remote staff; a small monitoring guest.
- **No cluster.** The RTO of four hours during normal periods is met by restoring from PBS to the same or replacement hardware. The firm accepted this after comparing it with the cost of a second server.
- **Backups:** nightly to a PBS server in a separate cabinet; weekly sync to a remote PBS at the partner's managed-services provider; encrypted.
- **Access:** one internal "IT champion" with `PVEVMUser` on the file server and accounting VM to restart services; full administration by an external support partner with named 2FA accounts.
- **Before tax deadlines:** a restore test of the accounting VM and a check of free storage.

**Lesson:** a single, well-backed-up server with tested restores and a support partner can fully meet a small firm's needs. Clustering would add cost without solving its main risks (ransomware, accidental deletion, data protection), which backups and access control address.

## 44.10 Case study 2 — Riverside Academy (fictional)

**Profile:** a secondary school of around 1,100 students and 120 staff. Uses an online examination platform for internal mock exams and some assessments, a cloud-hosted school management system, an on-site file server for staff and student work, and a learning resources website.

**Requirements:** the exam platform **must** be available during exam sessions (a failure in the middle of an exam affects hundreds of students); student data protection; strict separation between student, staff and administrative networks; a small IT team of two technicians and one network manager.

**Design:**

- **Three-node cluster** (the `pve01`/`pve02`/`pve03` pattern) with a dedicated corosync network on a separate switch, redundant second link on the management VLAN.
- Exam platform: web application VM and database container on ZFS storage, **replicated every 5 minutes** to a second node, configured as **HA resources** with a node affinity rule. A resource affinity rule keeps the two load-balanced exam web VMs on different nodes.
- During exam periods: **change freeze**; HA status checked before each session; a printed paper fallback procedure for invigilators if the platform is unavailable for more than 15 minutes.
- Networks: student devices on a GUEST-type VLAN with access only to the exam platform's web front end via the reverse proxy; staff VLAN; management VLAN reachable only from the IT office and VPN.
- File server: LXC with Samba; staff and students authenticate against the school's existing directory service (Chapter 24 covers Samba basics; directory integration is a specialist topic beyond this book); snapshots at the end of each lesson block.
- **Backups:** nightly PBS backups; weekly sync to a PBS at a partner school (reciprocal off-site arrangement, encrypted); termly restore test of the exam platform.
- **Access:** network manager is `Administrator` with 2FA; technicians are `PVEVMAdmin` on the `pool-exams` and `pool-files` pools; no teaching staff have Proxmox VE accounts.
- **Maintenance:** node updates only outside exam windows, one node at a time, using HA node maintenance mode.

**Lesson:** HA is justified when there is a short, critical window with a high cost of failure — and it is combined with a non-technical fallback, a change freeze and rehearsed procedures. The cluster still sits in one building; off-site backups cover the building-loss scenario.

## 44.11 Case study 3 — Clearline IT (fictional)

**Profile:** a two-person managed service provider (MSP) supporting about fifteen small clients, several of which run Proxmox VE on a single server.

**Requirements:** consistent, low-effort management across many sites; secure remote access; reliable, centrally monitored backups; clear separation between clients; evidence of good practice for clients' insurers.

**Design:**

- A **standard build** for every client: documented installation checklist, standard storage IDs, standard guest naming, standard backup job — essentially the HT Lab specification adapted per client. Templates from `06_Companion_Resources/templates/` record each site.
- **Remote access** via a WireGuard tunnel to each client site, never by exposing port 8006. Each client has separate keys.
- **Backups:** each client's PBS syncs to Clearline's own off-site PBS, with a **separate datastore and separate credentials per client**, and client-side encryption so Clearline's storage holds only encrypted backups.
- **Central visibility:** notifications from every site's Proxmox VE and PBS to a shared mailbox and ticketing system; uptime checks per site. Larger MSPs may evaluate Proxmox Datacenter Manager for viewing multiple independent installations; Clearline treats this as a future project.
- **Access control:** named accounts for each Clearline engineer on each site, with 2FA; client staff get only the roles they request.
- **Subscriptions:** Clearline recommends a basic-level subscription for each client's production host, both for the enterprise repository and as an escalation route.
- **Change management:** every change goes through a short change request (Chapter 45 template), approved by the client contact and recorded.

**Lesson:** for an MSP, consistency is the main defence against mistakes. A standard design, standard documentation and strong separation between clients matter more than advanced features.

## 44.12 Security and safety considerations

- Treat the Proxmox VE management interface as the most sensitive system in the organisation: VLAN-isolated, reachable only by administrators via VPN, protected by 2FA.
- Keep student, visitor and public-facing services in separate network segments, with firewall rules between them (Chapter 22).
- Apply data-protection obligations (for UK organisations, UK GDPR) to virtual machines, backups and logs alike; seek proper advice on legal obligations.
- Patch promptly but plan around critical periods (exams, tax deadlines).
- Keep an asset register and documentation (Chapter 45).

## 44.13 Common mistakes

- Running every service on one big VM "because it is simpler".
- Giving teachers or office staff Proxmox VE accounts when they only need application access.
- Shared administrator passwords, or no 2FA.
- Building a cluster without the budget for networking, a QDevice or skills.
- No off-site backup, or off-site backups that are never restore-tested.
- Assuming a subscription or a cluster removes the need for documentation.
- Patching the exam server on the morning of an exam.

## 44.14 Troubleshooting (planning problems)

| Symptom | Likely cause | Fix |
|---|---|---|
| Server runs out of RAM after a year | No growth allowance; ZFS ARC not accounted for | Re-plan with Table 44.2; limit ARC; add RAM |
| Restore takes far longer than RTO | RTO never tested; slow backup storage | Rehearse restores; faster PBS storage; restore priorities |
| Staff can see guests they should not | Permissions granted on `/` instead of pools | Move to pool-based permissions; audit with `pveum user permissions` |
| Vendor refuses support | Unsupported guest OS or configuration | Run vendor software in a VM on the supported OS |
| Off-site sync silently failing | No notifications for sync jobs | Configure notifications; weekly review of job status |

Table 44.5 — Planning-related troubleshooting

## 44.15 Practical exercise

Pick one of the three fictional organisations (or a real organisation you know, using fictional details):

1. Write a guest inventory table with ID, name, VM/LXC, vCPU/RAM/disk and purpose.
2. Assign each guest an RTO and RPO and choose the technique to meet it.
3. Design an RBAC table for at least four staff roles using resource pools.
4. Write a one-page backup policy using HT Lab's schedule as a model.
5. In HT Lab, create a resource pool `pool-dev`, add `ct-debian01` (200), create a test user `devtest@pve` (set a password with `pveum passwd devtest@pve`) and grant it `PVEVMUser` on `/pool/pool-dev`, as in Section 44.6. Log in as that user in a private browser window and confirm it sees only that container (Figure 44.4). Remove the test user afterwards with `pveum user delete devtest@pve`.

::: warning
**Deleting users and permissions.** `pveum user delete` removes the account and its permission entries immediately. *Check first:* run `pveum user list` and confirm you are deleting `devtest@pve`, not `htadmin@pve`. *Recovery:* recreate the user and re-add its permissions; keep `root@pam` available so you can never lock yourself out.
:::

::: {.screenshot id="fig-44-04"}
**Figure 44.4 —** Resource tree as seen by devtest@pve: only CT 200 visible.
*Capture:* Private browser window logged in as devtest@pve, Server View showing only ct-debian01.
:::
6. Decide, with reasons, whether your chosen organisation needs a cluster, HA or Ceph.

## 44.16 Verification checklist

- [ ] Each workload is assigned to a VM or container with a stated reason.
- [ ] Services are separated and internet-facing services sit on a separate segment.
- [ ] Resource plan includes host, ZFS, peaks, growth and failure capacity.
- [ ] Backup policy covers 3-2-1, retention, ownership and restore tests.
- [ ] RBAC design uses named accounts, 2FA, least privilege and pools.
- [ ] RTO and RPO are agreed for each critical service.
- [ ] Support/subscription decision recorded.

## 44.17 Chapter summary

Small organisations need the same building blocks as HT Lab: separated services, sensible resource planning, disciplined backups, least-privilege access and a rehearsed recovery plan. Vendor software usually belongs in a VM on a supported operating system; Linux services you control fit well in unprivileged containers. RTO and RPO turn vague worries into concrete technical decisions. Subscriptions provide tested updates and support; they do not replace good design. The three fictional case studies show that the right answer varies: a single server with excellent backups for an accounting firm, a three-node HA cluster with a paper fallback for a school's exam platform, and rigorous standardisation for a small MSP.

## 44.18 Review questions

1. Why should vendor-supplied software normally run in a VM rather than a container?
2. Give four benefits of service separation.
3. What five factors should a resource plan account for?
4. Explain the 3-2-1 backup rule and how HT Lab implements it.
5. Why are resource pools useful for RBAC in small organisations?
6. Define RTO and RPO and give an example of each.
7. What does a Proxmox VE subscription provide, and what does it not provide?
8. Why did Northbridge Accounting choose not to build a cluster?
9. What non-technical measures complement HA for Riverside Academy's exam platform?
10. Why is standardisation so important for Clearline IT?
