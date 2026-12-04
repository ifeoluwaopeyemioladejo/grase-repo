# QA Report — Part Eight: Performance, Security and Maintenance (Chapters 36–40)

Date: 2026-12-04. Target release: Proxmox VE 9.3 (Debian 13 "Trixie").
No live Proxmox lab was available. **Nothing in these chapters has been lab-tested.** All terminal output is labelled "Example output (illustrative — your values will differ)".

**Important limitation:** direct page fetches from `pve.proxmox.com`, `proxmox.com` and `forum.proxmox.com` were blocked by this session's network policy (DNS not resolvable). Verification was done through web-search results that quote or summarise the official Proxmox wiki/admin guide, Proxmox developer mailing-list patches (lore.proxmox.com), Proxmox staff forum posts and the Debian 13 release notes. Items marked "Verified against official documentation" below should be re-checked against the live official pages before print (the session must allow `pve.proxmox.com`).

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_08/part08-intro.md | 438 | — |
| 03_Manuscript/Part_08/ch36-resource-planning-performance.md | 6,898 | 3,500 |
| 03_Manuscript/Part_08/ch37-monitoring-troubleshooting.md | 4,048 | 3,500 |
| 03_Manuscript/Part_08/ch38-securing-proxmox.md | 4,798 | 3,800 |
| 03_Manuscript/Part_08/ch39-updates-maintenance.md | 3,818 | 3,200 |
| 03_Manuscript/Part_08/ch40-common-problems.md | 6,104 | 5,500 |
| 07_Assessments/review_answers/ch36.md – ch40.md | (incl. below) | — |
| 06_Companion_Resources/checklists/maintenance_checklist.md | (incl. below) | — |
| 06_Companion_Resources/checklists/security_audit_checklist.md | (incl. below) | — |
| 06_Companion_Resources/scripts/health-check.sh | (incl. below) | — |

Total Part Eight manuscript: 26,104 words (`wc -w` counts tables and code blocks, which are heavy in Ch 36 and 40). Answers + companion resources: 5,081 words.

`health-check.sh`: `bash -n` syntax check passed; smoke-run in the (non-Proxmox) drafting container degraded gracefully (Proxmox-specific checks skipped, exit code 1 on warnings). It has **not** been run on a Proxmox VE host. It is read-only: no service restarts, no SMART self-tests, no writes except a temp file removed on exit.

## Per-chapter figures

### Part opener
No figures.

### Chapter 36 — Resource Planning and Performance
Diagrams: Figure 36.1 `d08-cpu-memory-allocation`.
Screenshots:
- fig-36-02 — Processors dialog for vm-win11 with Advanced ticked, showing Type, CPU units and CPU limit.
- fig-36-03 — Node Summary for pve01 showing CPU usage and CPU pressure graphs.
- fig-36-04 — pve01 Summary during the nightly backup window showing an IO delay spike.
- fig-36-05 — Datacenter search view listing HT Lab guests with CPU and memory columns.
Tables 36.1–36.9 (overcommit ratios, device classes, cache modes, HT Lab allocation, workload profiles, Examples A/B/C, troubleshooting). Arithmetic of Examples A (22 vCPU / 28 GB / 312 GB), B (50 / 69 / 772) and C (80 / 116 / 1,288) re-checked.

### Chapter 37 — Monitoring and Troubleshooting
Diagrams: none.
Screenshots:
- fig-37-01 — pve01 Summary panel with the timeframe selector open.
- fig-37-02 — Task details window for a failed backup task.
- fig-37-03 — Disks view on pve01 showing the NVMe drive and both HDDs with S.M.A.R.T. status.
- fig-37-04 — S.M.A.R.T. values for one HDD in the tank mirror.
- fig-37-05 — Datacenter → Metric Server → Add → InfluxDB dialog.
- fig-37-06 — HT Lab troubleshooting notes page with the six-step method and a filled-in example entry.

### Chapter 38 — Securing Your Proxmox Environment
Diagrams: none referenced (d11, d14, d15 are relevant background; text cross-references Chapters 21, 23, 27 instead).
Screenshots:
- fig-38-01 — Add Group Permission dialog granting PVEVMUser on /pool/services.
- fig-38-02 — TFA dialog for htadmin@pve showing a TOTP entry and recovery keys.
- fig-38-03 — API Tokens list showing htadmin@pve!monitoring with privilege separation enabled.
- fig-38-04 — pve01 Certificates panel with an ACME domain entry using a DNS challenge plugin.

### Chapter 39 — Updates, Upgrades and Routine Maintenance
Diagrams: none.
Screenshots:
- fig-39-01 — pve01 → Updates → Repositories showing Debian and pve-no-subscription repositories and status messages.
- fig-39-02 — pve01 → Updates listing available packages including a new kernel.
- fig-39-03 — Start/Shutdown order dialog for ct-db01 with order 2 and a start-up delay.
- fig-39-04 — Datacenter → Backup job list showing the 01:00 PBS job and 03:00 NFS job with next run times.
No screenshots of a production major upgrade (as briefed).

### Chapter 40 — Common Proxmox Problems and Solutions
Diagrams: none.
Screenshots:
- fig-40-01 — Proxmox VE login dialog with the Realm drop-down open.
- fig-40-02 — Task output for a failed VM start caused by a lock.
- fig-40-03 — local-lvm storage Summary showing usage approaching capacity.
- fig-40-04 — Failed backup task output showing an error for one guest.
- fig-40-05 — pve01 → System → Certificates listing pve-ssl.pem with issuer, SANs and expiry.
19 problems covered, each with Symptoms / Likely causes / Diagnose / Safe solution / Verify.

## Verification table

| Procedure / fact | Chapter | Status | Source |
|---|---|---|---|
| cpuunits default 100 on cgroup v2, range 1–10000; cpulimit ↔ CPUQuota | 36 | Verified against official documentation (dev list doc patches); Not lab-tested | https://lists.proxmox.com/pipermail/pve-devel/2022-August/053672.html ; https://lore.proxmox.com/all/20221007124156.110246-1-f.ebner@proxmox.com/t |
| `qm set --cpulimit/--cpuunits`, `pct set --cpuunits` | 36 | Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html (not fetched; from knowledge) |
| ZFS ARC installer default 10% RAM, max 16 GiB, since PVE 8.1, written to /etc/modprobe.d/zfs.conf | 36 | Verified (dev list + docs patch); Not lab-tested | https://lore.proxmox.com/pve-devel/20240305125907.388891-1-c.heiss@proxmox.com/t |
| Setting zfs_arc_max at runtime and persistently; update-initramfs for ZFS root | 36 | Not lab-tested | https://pve.proxmox.com/wiki/ZFS_on_Linux (not fetched) |
| Auto-ballooning threshold 80% host memory | 36 | Not verified this session (from knowledge of admin guide) — re-check | https://pve.proxmox.com/pve-docs/pve-admin-guide.html (qm memory section) |
| ksmtuned default activation ≈80% (KSM_THRES_COEF=20) | 36 | Community-reported only; text hedged | https://forum.proxmox.com/threads/recommendations-on-ksm-threshold-with-ballooning-enabled.169769/ |
| vm.swappiness 10 suggestion for ZFS hosts; no swap on ZFS | 36 | Not verified this session (admin guide ZFS section) — re-check | https://pve.proxmox.com/wiki/ZFS_on_Linux |
| Default CPU type x86-64-v2-AES for new VMs | 36 | Not verified this session — re-check for 9.3 | https://pve.proxmox.com/pve-docs/chapter-qm.html |
| PVE 9 pressure (PSI) graphs for nodes/guests; no history before 9; QEMU IO-pressure over-reporting bug fixed later | 36, 37 | Verified via Proxmox staff/dev statements (search summaries); Not lab-tested | https://forum.proxmox.com/threads/proxmox-virtual-environment-9-0-released.169258/ ; https://mail-archive.com/pve-devel@lists.proxmox.com/msg29069.html ; https://forum.proxmox.com/posts/860749/ |
| Storage IOPS/throughput/latency orders of magnitude | 36 | Typical vendor-spec ranges, labelled "not measured" | General knowledge; no single source |
| VM disk cache modes, IO thread, VirtIO SCSI single, multiqueue | 36 | Not lab-tested | https://pve.proxmox.com/wiki/Performance_Tweaks ; admin guide (not fetched) |
| RRD graphs, timeframes, average/maximum; Task History; System → Syslog | 37 | Not lab-tested (GUI labels from knowledge) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html |
| `pvenode task list/log` | 37 | Not lab-tested | https://pve.proxmox.com/pve-docs/pvenode.1.html |
| smartctl -a / -t short / -l selftest; smartd.conf DEVICESCAN -s schedule, -M test | 37 | Not lab-tested | https://www.smartmontools.org/ (man smartd.conf) |
| External metric server: Graphite (UDP 2003 default) and InfluxDB (UDP or HTTP(S) v2 API), /etc/pve/status.cfg | 37 | Verified (official wiki via search summary); Not lab-tested | https://pve.proxmox.com/wiki/External_Metric_Server ; https://gitea.basealt.ru/Proxmox/pve-docs/src/branch/master/pve-external-metric-server.adoc |
| Realms pam/pve/LDAP/AD/OpenID; RBAC roles, paths, propagate; `pveum` pool/group/user/acl commands | 38 | Not lab-tested | https://pve.proxmox.com/wiki/User_Management |
| TFA: TOTP, WebAuthn (Datacenter → Options), recovery keys, Yubico OTP; realm-enforced TFA vs WebAuthn caveat | 38 | Verified (wiki + staff forum posts via search); Not lab-tested | https://pve.proxmox.com/wiki/Two-Factor_Authentication ; https://forum.proxmox.com/threads/howto-webauthn-passkeys-across-cluster-or-on-single-node.165331/ |
| SSH drop-in hardening; prohibit-password needed for cluster | 38 | Not lab-tested | Debian sshd_config(5); https://pve.proxmox.com/wiki/Cluster_Manager |
| API tokens with privsep; `PVEAPIToken=` header | 38 | Not lab-tested | https://pve.proxmox.com/wiki/User_Management ; https://pve.proxmox.com/wiki/Proxmox_VE_API |
| ACME DNS-01 via `pvenode acme ...`; custom cert paths pveproxy-ssl.pem/.key | 38 | Not lab-tested | https://pve.proxmox.com/wiki/Certificate_Management |
| PBS roles (DatastoreBackup), encryption, protected snapshots, pull sync | 38 | Not lab-tested; text tells reader to check PBS docs for prune rights | https://pbs.proxmox.com/docs/user-management.html |
| deb822 `proxmox.sources` for trixie / pve-no-subscription | 39 | Not lab-tested (consistent with style guide) | https://pve.proxmox.com/wiki/Package_Repositories |
| `apt full-upgrade` not `apt upgrade` | 39 | Not lab-tested | https://pve.proxmox.com/wiki/System_Software_Updates |
| PVE does not reliably create /var/run/reboot-required; compare uname -r with installed kernels; needrestart caveat | 39 | Community/staff forum statements via search | https://forum.proxmox.com/threads/feature-request-reboot-required.43433/ ; https://forum.proxmox.com/threads/156352/ |
| `proxmox-boot-tool kernel list/pin/unpin` | 39 | Not lab-tested | https://pve.proxmox.com/wiki/Host_Bootloader |
| `pve8to9 --full` checker: read-only, in latest 8.4 packages; Ceph 19.2 prerequisite | 39 | Verified (official wiki via search summary) | https://pve.proxmox.com/wiki/Upgrade_from_8_to_9 |
| PVE 8 EOL August 2026 | 39 | From HT_LAB_SPEC (not independently re-checked) | HT_LAB_SPEC.md |
| `qm unlock`, `qm migrate --online --with-local-disks --targetstorage` | 40 | Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html |
| `pct start <id> --debug` recommended over lxc-start; `pct fsck` | 40 | Verified (staff forum advice via search); Not lab-tested | https://forum.proxmox.com/threads/lxc-container-fails-to-start-after-proxmox-update.161676/ |
| `pvecm updatecerts --force` + restart pveproxy | 40 | Community-confirmed; Not lab-tested | https://forum.proxmox.com/threads/restore-self-signed-ssl-and-ca-for-node.96800/ |
| Debian 13: `last`/`lastb`/`lastlog` removed; `wtmpdb` replacement | 40 | Verified against official documentation | https://www.debian.org/releases/trixie/release-notes/issues |
| Persistent journal by creating /var/log/journal | 40 | Not lab-tested | systemd journald.conf(5) |
| LXC nesting=1,keyctl=1 for Docker in unprivileged CT | 40 | Not lab-tested | https://pve.proxmox.com/wiki/Linux_Container |
| Thin pool overcommit, `lvs`, `lvextend`, `fstrim`, `pct fstrim` | 40 | Not lab-tested | https://pve.proxmox.com/wiki/Storage:_LVM_Thin |
| health-check.sh | 37, 40 | Syntax-checked; smoke-run on non-Proxmox Linux; Not lab-tested on PVE | — |

## Sources

| Title | URL | Software version | Accessed | Chapter |
|---|---|---|---|---|
| Upgrade from 8 to 9 (Proxmox wiki, via search) | https://pve.proxmox.com/wiki/Upgrade_from_8_to_9 | PVE 8.4 → 9.x | 2026-12-04 | 39 |
| StorageReview: Proxmox VE 8 to 9 upgrade guide | https://www.storagereview.com/review/proxmox-ve-8-to-9-upgrade-guide | PVE 9.0 | 2026-12-04 | 39 |
| pve-devel: installer ZFS arc_max option / docs clamp patch | https://lore.proxmox.com/pve-devel/20240305125907.388891-1-c.heiss@proxmox.com/t | PVE 8.1+ | 2026-12-04 | 36 |
| pve-devel: cpuunits defaults to 100, not 1024 | https://lists.proxmox.com/pipermail/pve-devel/2022-August/053672.html | PVE 7.x+ (cgroup v2) | 2026-12-04 | 36 |
| pve-devel: qm resource limits doc update | https://lore.proxmox.com/all/20221007124156.110246-1-f.ebner@proxmox.com/t | PVE 7.3+ | 2026-12-04 | 36 |
| Proxmox forum: PVE 9.0 released (PSI graphs) | https://forum.proxmox.com/threads/proxmox-virtual-environment-9-0-released.169258/ | PVE 9.0 | 2026-12-04 | 36, 37 |
| pve-devel: guest PSI graphs patch | https://mail-archive.com/pve-devel@lists.proxmox.com/msg29069.html | PVE 9.0 | 2026-12-04 | 36 |
| Proxmox forum: IO pressure stall unexplained | https://forum.proxmox.com/posts/860749/ | PVE 9.x | 2026-12-04 | 36 |
| Proxmox forum: KSM threshold with ballooning | https://forum.proxmox.com/threads/recommendations-on-ksm-threshold-with-ballooning-enabled.169769/ | PVE 9.x | 2026-12-04 | 36 |
| Proxmox VE 9.1 press release | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-1 | PVE 9.1 | 2026-12-04 | 36 (context) |
| External Metric Server (Proxmox wiki / pve-docs source) | https://pve.proxmox.com/wiki/External_Metric_Server | PVE 8/9 | 2026-12-04 | 37 |
| Two-Factor Authentication (Proxmox wiki) | https://pve.proxmox.com/wiki/Two-Factor_Authentication | PVE 7+ | 2026-12-04 | 38 |
| Proxmox forum: WebAuthn/passkeys howto | https://forum.proxmox.com/threads/howto-webauthn-passkeys-across-cluster-or-on-single-node.165331/ | PVE 8.x | 2026-12-04 | 38 |
| Proxmox forum: Feature request — reboot required | https://forum.proxmox.com/threads/feature-request-reboot-required.43433/ | PVE 5–9 | 2026-12-04 | 39 |
| Proxmox forum: how do you know when a reboot is required | https://forum.proxmox.com/threads/156352/ | PVE 8–9 | 2026-12-04 | 39 |
| Proxmox forum: LXC fails to start after update (`pct start --debug`) | https://forum.proxmox.com/threads/lxc-container-fails-to-start-after-proxmox-update.161676/ | PVE 8.x | 2026-12-04 | 40 |
| Proxmox forum: restore self-signed SSL and CA | https://forum.proxmox.com/threads/restore-self-signed-ssl-and-ca-for-node.96800/ | PVE 7–8 | 2026-12-04 | 40 |
| Debian 13 release notes — issues (last/lastlog/wtmpdb) | https://www.debian.org/releases/trixie/release-notes/issues | Debian 13 | 2026-12-04 | 40 |
| Proxmox VE Administration Guide (not fetchable; referenced for re-check) | https://pve.proxmox.com/pve-docs/pve-admin-guide.html | PVE 9.x | 2026-12-04 | 36–40 |
| PBS user management | https://pbs.proxmox.com/docs/user-management.html | PBS 4.x | 2026-12-04 | 38 |

## Open issues / facts not verified

1. **Network block:** pve.proxmox.com / proxmox.com / forum.proxmox.com could not be fetched; re-check all "Not verified this session" rows above against the live admin guide before print.
2. **Auto-ballooning 80% threshold** and **swappiness=10 recommendation** — written from knowledge of the admin guide; confirm wording for 9.3.
3. **Default VM CPU type in 9.3** (`x86-64-v2-AES`) — confirm it has not changed in 9.2/9.3.
4. **GUI labels** to re-check on a 9.3 lab: "Task History", "System → Syslog", "Show S.M.A.R.T. values", "Disk Action → Move Storage", "Upload Custom Certificate", "Delete Custom Certificate", "Datacenter → Options → WebAuthn Settings", "Datacenter → Metric Server". Metric server types: Pulumi provider lists `opentelemetry`, suggesting a newer PVE release added an OpenTelemetry target — chapter text says "newer releases may list further types"; confirm and name it if present in 9.3.
5. **PBS role needed to prune/delete** — text deliberately tells readers to check PBS docs; editor should confirm `DatastoreBackup` cannot remove snapshots in PBS 4.x and tighten the wording.
6. **`pveum user tfa delete`** syntax mentioned for lock-out recovery — confirm in `pveum(1)` for 9.3.
7. **Ch 39 host config backup**: another writer has created `06_Companion_Resources/scripts/backup-host-config.sh`; consider cross-referencing it from Section 39.6 during editing (I did not read or edit it).
8. **Ch 40 problem count**: 19 problems (the part opener says nineteen). Brief listed "incorrect IP config", etc.; all requested topics are covered.
9. **Memory test option on the Proxmox VE installer ISO** (Ch 40.21) — hedged "on many systems"; confirm whether the 9.x ISO still ships memtest86+ in its boot menu.
10. **Chapter 38 cross-reference**: assumes Chapter 8 configured notification mail for root to reach `alerts@example.com`, and Chapter 32 configured an off-site PBS with a pull sync job — confirm with those chapters' authors.

## Suggested new diagrams

- **d25-troubleshooting-method** (Ch 37, 40): six-step loop (define → what changed → evidence → hypothesis → smallest reversible test → verify/record) with a stack ladder (hardware → host network → storage → PVE services → guest OS → application). Would replace screenshot fig-37-06.
- **d26-rbac-model** (Ch 38): user/group/token → ACL (role + path + propagate) → object tree (/, /nodes/pve01, /vms/110, /storage/tank-zfs, /pool/services), showing `operators` group with PVEVMUser on /pool/services.
- **d27-backup-protection** (Ch 38): pve01 holding a backup-only credential → pbs01 (prune by PBS jobs) ← off-site PBS pulling with its own credential; offline disk; encryption key stored off-host.
