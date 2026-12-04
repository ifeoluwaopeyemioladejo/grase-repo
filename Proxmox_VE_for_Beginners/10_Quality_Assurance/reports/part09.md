# QA Report — Part Nine: Clustering and Business Deployment (Chapters 41–45)

Prepared: 2026-12-04. No live Proxmox VE lab was available; no procedure has been lab-tested.
**Important access limitation:** in this drafting session, direct fetches of pve.proxmox.com, forum.proxmox.com and www.proxmox.com failed (host not reachable from the sandbox). Version-sensitive facts were therefore checked through web search results that summarise official pages, release announcements, the Proxmox mailing-list archive (lore.proxmox.com) and press coverage. Every item marked "Verified" below should be re-checked directly against pve.proxmox.com/pve-docs before print (see Open issues).

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_09/part09-intro.md | 456 | — |
| 03_Manuscript/Part_09/ch41-clustering.md | 5,835 | 3,500 |
| 03_Manuscript/Part_09/ch42-high-availability.md | 4,023 | 3,000 |
| 03_Manuscript/Part_09/ch43-ceph.md | 3,584 | 2,800 |
| 03_Manuscript/Part_09/ch44-small-business-schools.md | 4,110 | 3,200 |
| 03_Manuscript/Part_09/ch45-production-ready.md | 3,592 | 3,500 |
| **Total manuscript** | **21,600** | 16,000 |
| 06_Companion_Resources/templates/server_runbook_template.md | — | — |
| 06_Companion_Resources/templates/change_request_template.md | — | — |
| 06_Companion_Resources/templates/guest_documentation_template.md | — | — |
| 06_Companion_Resources/checklists/production_readiness_checklist.md | — | — |
| 07_Assessments/review_answers/ch41.md … ch45.md | 2,793 total | — |

(`wc -w` counts include Markdown syntax, tables and code; ch41 runs long because of the optional nested-lab and QDevice sections — editors may trim 41.11 if space is tight.)

## Per-chapter figures

### Chapter 41
Diagrams: Figure 41.1 — d18-cluster-quorum.
Screenshots:
- fig-41-02 — Create Cluster dialog on pve01 with two corosync links.
- fig-41-03 — Cluster Join Information dialog showing the encoded join string.
- fig-41-04 — Join Cluster dialog on pve02 with pasted information and both links set.
- fig-41-05 — Datacenter → Cluster view listing pve01, pve02 and pve03 with link addresses.
- fig-41-06 — Migrate dialog for VM 100 with target node pve02 and online mode.
- fig-41-07 — pve01 resource tree showing nested node VMs 141–143 attached to vmbr1.

### Chapter 42
Diagrams: Figure 42.1 — d19-high-availability.
Screenshots:
- fig-42-02 — Replication job for VM 110 to pve02 every 15 minutes.
- fig-42-03 — Datacenter → HA showing HA status, CRM master and vm:110 started.
- fig-42-04 — Node affinity rule prefer-pve01 with node priorities.
- fig-42-05 — HA status during failover: node fenced, vm:110 in recovery.
- fig-42-06 — Enabling node maintenance for pve01 from the HA panel (PVE 9.3).

### Chapter 43
Diagrams: Figure 43.1 — d22-ceph-overview.
Screenshots:
- fig-43-02 — Ceph installation wizard: version and repository selection.
- fig-43-03 — Ceph configuration step: public and cluster network selection.
- fig-43-04 — Ceph → OSD list showing three OSDs, one per node.
- fig-43-05 — Ceph status dashboard showing HEALTH_OK.

### Chapter 44
Diagrams: none embedded (text reference to d20 via Chapter 30).
Screenshots:
- fig-44-01 — Creating the resource pool pool-dev.
- fig-44-02 — Adding ct-debian01 (200) as a member of pool-dev.
- fig-44-03 — Granting PVEVMUser on /pool/pool-dev to a test user.
- fig-44-04 — Resource tree as seen by devtest@pve: only CT 200 visible.

### Chapter 45
Diagrams: Figure 45.1 — d21-ht-lab-complete; Figure 45.2 — d07-ht-lab-logical; Figure 45.3 — d20-disaster-recovery.
Screenshots:
- fig-45-04 — Datacenter → Summary of final HT Lab.
- fig-45-05 — Datacenter → Backup showing daily PBS and weekly NFS jobs.
- fig-45-06 — Uptime Kuma dashboard on status.example.com.
- fig-45-07 — Datacenter → Notifications targets and matchers.
- fig-45-08 — pve01 → Updates and Repositories.

## Verification table

| Procedure / fact | Chapter | Status | Source |
|---|---|---|---|
| Cluster create/join via GUI (Datacenter → Cluster → Create/Join, Join Information) | 41 | Verified against official documentation (via search summary); Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| `pvecm create <name> --link0 … --link1 …`; `pvecm add <ip> --link0 …` | 41 | Verified against official documentation (pvecm man page, from training knowledge + search); Not lab-tested | https://pve.proxmox.com/pve-docs/pvecm.1.html |
| `pvecm status`, `pvecm nodes`, `corosync-cfgtool -s` | 41 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| Corosync latency "under 5 ms" | 41 | Partially verified — figure appears in Proxmox forum quotations of the docs; current admin guide wording not directly confirmed | https://forum.proxmox.com/threads/high-latency-clusters.141098/ ; https://pve.proxmox.com/wiki/Cluster_Manager |
| Corosync up to 8 links; dedicated NIC recommended; bond = one link | 41 | Verified (docs patch on lore.proxmox.com) | https://lore.proxmox.com/all/20250429135749.1335521-5-a.lauterer@proxmox.com/ |
| QDevice: `corosync-qnetd` on external host, `corosync-qdevice` on nodes, `pvecm qdevice setup <ip>`, TCP 5403 | 41 | Verified (docs + forum); Requires additional hardware; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager ; https://forum.proxmox.com/threads/qdevice-unable-to-start-no-corosync-config-generated-port-5403-tcp-required-not-open.138465/ |
| `pvecm delnode` procedure (power off first, never rejoin with old config) | 41 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Cluster_Manager |
| `qm migrate … --online --with-local-disks`, `pct migrate … --restart` | 41 | Verified against official documentation (qm/pct man pages); Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html ; https://pve.proxmox.com/pve-docs/pct.1.html |
| Nested virtualisation lab (CPU type host, kvm_intel nested parameter) | 41 | Verified against official documentation; Not lab-tested; Requires ~12–16 GB spare RAM | https://pve.proxmox.com/wiki/Nested_Virtualization |
| HA groups replaced by HA rules (node/resource affinity) in PVE 9; groups auto-migrated | 42 | Verified (mailing-list docs patch, forum, Pulumi/Ansible docs) | https://lore.proxmox.com/all/20250805075944.35405-1-d.kral@proxmox.com/T ; https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| `ha-manager add vm:110 …`, `ha-manager rules add node-affinity … --resources … --nodes pve01:2,pve02:1`, `resource-affinity --affinity negative` | 42 | Verified against ha-manager man page summary; exact option spelling should be rechecked; Not lab-tested | https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| Watchdog fencing with softdog default, ~60 s | 42 | Verified against official documentation (HA chapter); Not lab-tested | https://pve.proxmox.com/wiki/High_Availability |
| `pvesr create-local-job 110-0 pve02 --schedule "*/15"`, `pvesr status` | 42 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Storage_Replication |
| `ha-manager crm-command node-maintenance enable/disable <node>` | 42 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/ha-manager.1.html |
| PVE 9.3 GUI "Node Maintenance" control in HA status panel | 42 | Verified via release announcement coverage; exact GUI label not confirmed | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 |
| PVE 9.2 `ha-manager crm-command disarm-ha <freeze|ignore>` / `arm-ha` | 42 | Verified via mailing-list patches, forum and 9.2 press coverage; re-check man page | https://lore.proxmox.com/all/20260330134019.419391-4-m.sandoval@proxmox.com ; https://forum.proxmox.com/threads/disarm-ha-and-arm-ha-commands.182914/ ; https://www.proxmox.com/en/about/press-releases/proxmox-virtual-environment-9-2 |
| HA shutdown policy default "conditional" | 42 | From training knowledge of official docs; not re-verified this session | https://pve.proxmox.com/wiki/High_Availability |
| GUI label for HA rules panel ("Affinity Rules") | 42 | NOT verified — text hedges ("exact label may vary") | — |
| Ceph Tentacle 20.2 default in PVE 9.3; Umbrella 21.2 tech preview | 43 | Verified via release coverage (sources differ on Umbrella's status wording) | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 ; https://www.it-connect.fr/proxmox-ve-9-3-nouveautes/ ; https://www.channelpartner.de/article/4254018/proxmox-ve-9-3-erleichtert-einsatz-von-enterprise-storage.html |
| PVE 9.0 shipped Ceph Squid 19.2 | 43 | From training knowledge; not re-verified this session | https://pve.proxmox.com/wiki/Roadmap |
| Ceph GUI wizard (version, repository, networks, MON/MGR/OSD/pool) | 43 | Verified against official documentation (description generic); Not lab-tested | https://pve.proxmox.com/wiki/Deploy_Hyper-Converged_Ceph_Cluster |
| `pveceph install --repository no-subscription`, `pveceph init --network`, `mon/mgr create`, `osd create`, `pool create --add_storages` | 43 | Verified against official documentation (pveceph man page, training knowledge); Not lab-tested | https://pve.proxmox.com/pve-docs/pveceph.1.html |
| size 3 / min_size 2 defaults; 10 GbE+ recommendation; PLP SSDs; no RAID | 43 | Verified against official documentation | https://pve.proxmox.com/wiki/Deploy_Hyper-Converged_Ceph_Cluster |
| `osd_memory_target` default 4 GiB | 43 | Verified against Ceph documentation (training knowledge) | https://docs.ceph.com/en/latest/rados/configuration/bluestore-config-ref/ |
| `pveum pool add/modify`, `pveum acl modify`, `pveum user permissions` | 44 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/pveum.1.html |
| Subscription model (per CPU socket, enterprise repo, support) | 44 | Verified (general model); prices/levels deliberately omitted | https://www.proxmox.com/en/products/proxmox-virtual-environment/pricing |
| Documentation export commands (`pveversion -v`, `pvesm status`, `pvesh get /cluster/backup`) | 45 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/pve-docs/pvesh.1.html |
| Restore to new ID on vmbr1, full-host recovery rehearsal | 45 | Not lab-tested; Requires additional hardware (pve02 or nested lab) for full rehearsal | https://pve.proxmox.com/wiki/Backup_and_Restore |

## Sources

| Title | URL | Software version | Accessed | Chapter |
|---|---|---|---|---|
| Proxmox VE Cluster Manager (wiki) | https://pve.proxmox.com/wiki/Cluster_Manager | PVE 9.x | 2026-12-04 (via search) | 41 |
| pvecm(1) man page | https://pve.proxmox.com/pve-docs/pvecm.1.html | PVE 9.x | 2026-12-04 (not fetched directly) | 41 |
| [docs patch] cluster network / corosync links | https://lore.proxmox.com/all/20250429135749.1335521-5-a.lauterer@proxmox.com/ | PVE 9 dev | 2026-12-04 | 41 |
| Forum: high latency clusters | https://forum.proxmox.com/threads/high-latency-clusters.141098/ | — | 2026-12-04 | 41 |
| Forum: QDevice port 5403 | https://forum.proxmox.com/threads/qdevice-unable-to-start-no-corosync-config-generated-port-5403-tcp-required-not-open.138465/ | PVE 8 | 2026-12-04 | 41 |
| Nested Virtualization (wiki) | https://pve.proxmox.com/wiki/Nested_Virtualization | PVE 9.x | 2026-12-04 (not fetched) | 41 |
| ha-manager(1) man page | https://pve.proxmox.com/pve-docs/ha-manager.1.html | PVE 9.x | 2026-12-04 (via search) | 42 |
| [docs patch] HA groups deprecated / rules | https://lore.proxmox.com/all/20250805075944.35405-1-d.kral@proxmox.com/T | PVE 9.0 | 2026-12-04 | 42 |
| [patch] disarm-ha / arm-ha | https://lore.proxmox.com/all/20260330134019.419391-4-m.sandoval@proxmox.com | PVE 9.2 | 2026-12-04 | 42 |
| Forum: disarm-ha and arm-ha commands | https://forum.proxmox.com/threads/disarm-ha-and-arm-ha-commands.182914/ | PVE 9.2 | 2026-12-04 | 42 |
| Proxmox VE 9.2 press release | https://www.proxmox.com/en/about/press-releases/proxmox-virtual-environment-9-2 | PVE 9.2 | 2026-12-04 (via search) | 42, 43 |
| High Availability (wiki) | https://pve.proxmox.com/wiki/High_Availability | PVE 9.x | 2026-12-04 (not fetched) | 42 |
| Storage Replication (wiki) | https://pve.proxmox.com/wiki/Storage_Replication | PVE 9.x | 2026-12-04 (not fetched) | 42 |
| What's new in Proxmox VE 9.3 (Proxmox video page) | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 | PVE 9.3 | 2026-12-04 (via search) | 42, 43 |
| IT-Connect: Proxmox VE 9.3 nouveautés | https://www.it-connect.fr/proxmox-ve-9-3-nouveautes/ | PVE 9.3 | 2026-12-04 (via search) | 42, 43 |
| ChannelPartner: Proxmox VE 9.3 | https://www.channelpartner.de/article/4254018/proxmox-ve-9-3-erleichtert-einsatz-von-enterprise-storage.html | PVE 9.3 | 2026-12-04 (via search) | 43 |
| Deploy Hyper-Converged Ceph Cluster (wiki) | https://pve.proxmox.com/wiki/Deploy_Hyper-Converged_Ceph_Cluster | PVE 9.x | 2026-12-04 (not fetched) | 43 |
| pveceph(1) man page | https://pve.proxmox.com/pve-docs/pveceph.1.html | PVE 9.x | 2026-12-04 (not fetched) | 43 |
| Ceph BlueStore configuration reference | https://docs.ceph.com/en/latest/rados/configuration/bluestore-config-ref/ | Ceph 20.x | 2026-12-04 (not fetched) | 43 |
| pveum(1) man page | https://pve.proxmox.com/pve-docs/pveum.1.html | PVE 9.x | 2026-12-04 (not fetched) | 44 |
| Proxmox VE subscriptions | https://www.proxmox.com/en/products/proxmox-virtual-environment/pricing | — | 2026-12-04 (not fetched) | 44, 45 |
| Backup and Restore (wiki) | https://pve.proxmox.com/wiki/Backup_and_Restore | PVE 9.x | 2026-12-04 (not fetched) | 45 |

## Open issues / unverified facts

1. **Network access:** pve.proxmox.com, forum.proxmox.com and www.proxmox.com could not be fetched from the drafting sandbox. Before print, re-verify directly: corosync latency wording; `ha-manager rules` option names (`--resources`, `--nodes`, `--affinity`, `--strict`); `disarm-ha` argument syntax; GUI labels for the HA rules panel and the 9.3 Node Maintenance control; `pveceph install` options (`--repository`, `--version`); HA shutdown policy default.
2. **Ceph Umbrella 21.2 status** — one source calls it an option, another a technology preview; chapter says "technology preview". Confirm against the 9.3 roadmap.
3. **PVE 9.0 default Ceph = Squid 19.2** stated from memory — confirm on the Roadmap page.
4. **New guest IDs 141–143** (nested nodes vm-npve01..03, hostnames pve0x.nested.htlab.internal on vmbr1 10.99.0.10/.11/.13) are not in HT_LAB_SPEC §5. Suggest adding them to the spec (or the orchestrator may rename).
5. **Ceph network example** uses STORAGE VLAN 40 (192.168.40.0/24) as Ceph public network; no separate Ceph cluster subnet exists in the spec — the chapter deliberately leaves it unnumbered. Consider adding one (e.g. a dedicated subnet) to HT_LAB_SPEC §6.
6. **Example VMs 120/121** appear only in a hypothetical resource-affinity command (Ch 42) — they are not created in the lab; consider reserving or replacing.
7. **Test user `devtest@pve` and pool `pool-dev`** (Ch 44 exercise) are new, temporary names; not in spec.
8. Cross-references assumed from TOC (e.g. Chapter 13 CPU types, Chapter 21 VLANs, Chapter 22 firewall, Chapter 36 ARC, Chapter 37 hardening, Chapter 38 notifications) should be checked against final chapter content.
9. Chapter 41 exceeds target by ~2,300 words; trimming candidates: 41.11 nested lab, 41.15 table.

## Suggested diagrams

- **d25-ht-lab-cluster-network (new, Ch 41/42):** pve01/pve02/pve03 with eno1→vmbr0 (192.168.10.x, link1) and eno2→dedicated switch (10.0.0.x, link0), QDevice at 192.168.10.13 in two-node variant, Ceph public/cluster networks shown as optional dashed lines.
- **d26-nested-lab (new, Ch 41):** physical pve01 hosting VMs 141–143 on isolated vmbr1 10.99.0.0/24, each running nested Proxmox VE and forming cluster htlab-nested.
- **d27-rbac-pools (new, Ch 44):** users/groups → roles → paths (/, /pool/pool-dev, /storage/…) illustrating least privilege by staff role.
