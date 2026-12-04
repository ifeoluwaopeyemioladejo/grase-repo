<!--
  Server Runbook Template — Proxmox VE for Beginners (Chapter 45)
  How to use: copy this file, replace every <PLACEHOLDER>, delete guidance
  comments you no longer need. Example values are the fictional HT Lab
  values (htlab.internal, 192.168.10.0/24). NEVER write passwords, private
  keys or encryption keys in this document: record WHERE they are stored.
-->

# Server Runbook — <HOSTNAME> (<ENVIRONMENT NAME>)

| Field | Value |
|---|---|
| Document owner | <NAME / ROLE> |
| Deputy | <NAME / ROLE> |
| Last reviewed | <YYYY-MM-DD> |
| Next review due | <YYYY-MM-DD> <!-- quarterly recommended --> |
| Offline copy location | <e.g. printed copy in IT office safe; encrypted USB> |

## 1. System overview

<!-- One paragraph: what this server does and who depends on it. -->
<Example: pve01 is the main Proxmox VE 9.3 host for HT Lab. It runs the file
server, database, Docker host (website, status page) and VPN gateway.>

Diagrams: <link/path to physical diagram (d06)>, <logical diagram (d07)>,
<complete architecture (d21)>.

## 2. Hardware and support

| Item | Value |
|---|---|
| Make / model | <MODEL> |
| Serial number | <SERIAL> |
| CPU / RAM | <e.g. 8 cores / 32 GB> |
| Disks | <e.g. 500 GB NVMe (OS, local-lvm); 2 × 2 TB HDD ZFS mirror tank> |
| Location | <ROOM / RACK / SHELF> |
| UPS | <MODEL, runtime, shutdown method> |
| Warranty expires | <YYYY-MM-DD>, response <e.g. next business day> |
| Hardware support contact | <VENDOR, phone, contract number> |
| Software subscription | <None / Proxmox subscription level, key stored in PASSWORD MANAGER> |
| Software support contact | <Proxmox / partner contact> |

## 3. Network

| Item | Value |
|---|---|
| Hostname / FQDN | <pve01 / pve01.htlab.internal> |
| Management IP | <192.168.10.10/24>, gateway <192.168.10.1> |
| DNS | <192.168.10.1> |
| Bridges | <vmbr0 (VLAN-aware, eno1); vmbr1 (isolated, 10.99.0.0/24)> |
| VLANs in use | <10, 20, 30, 40, 50, 60 — see VLAN table> |
| Cluster links (if any) | <link0 eno2 10.0.0.10; link1 192.168.10.10> |
| Admin access path | <WireGuard ct-wg01, VPN subnet 10.10.10.0/24, then https://192.168.10.10:8006> |
| Internet-exposed ports | <80/443 → 192.168.10.110; UDP 51820 → 192.168.10.203. 8006 NOT exposed.> |

## 4. Storage

| Storage ID | Type | Backing | Content | Alert threshold |
|---|---|---|---|---|
| <local> | <Directory> | </var/lib/vz> | <ISO, templates> | <80%> |
| <tank-zfs> | <ZFS> | <pool tank, mirror> | <VM/CT disks> | <80%> |
| <pbs01-store1> | <PBS> | <pbs01 datastore store1> | <backups> | <80%> |

## 5. Access and credentials (locations only)

| Account | Purpose | 2FA | Credential stored in |
|---|---|---|---|
| <root@pam> | <Emergency only> | <yes/no> | <PASSWORD MANAGER entry; sealed envelope in safe> |
| <htadmin@pve> | <Daily administration> | <TOTP> | <PASSWORD MANAGER entry> |
| <PBS encryption key> | <Backup encryption> | — | <PASSWORD MANAGER + paper copy in safe> |
| <WireGuard keys> | <VPN> | — | <On devices; backup in PASSWORD MANAGER> |

## 6. Guests

<!-- Summary only; each guest has its own page (guest_documentation_template.md). -->

| ID | Name | Type | IP | Owner | Restore priority |
|---|---|---|---|---|---|
| <203> | <ct-wg01> | <LXC> | <192.168.10.203> | <NAME> | <1> |
| <202> | <ct-db01> | <LXC> | <192.168.10.202> | <NAME> | <2> |

## 7. Routine operations

| Frequency | Task | Owner |
|---|---|---|
| Daily | <Review backup/notification emails> | <NAME> |
| Weekly | <Check storage usage, Uptime Kuma history> | <NAME> |
| Monthly | <Updates via change request; restore test to vmbr1> | <NAME> |
| Quarterly | <Access, firewall and runbook review> | <NAME> |
| Yearly | <Full recovery rehearsal; tabletop exercise> | <NAME> |

## 8. Backup configuration

| Job | Schedule | Target | Retention |
|---|---|---|---|
| <All guests> | <Daily 01:00, snapshot> | <pbs01-store1> | <7 daily, 4 weekly, 6 monthly> |
| <Critical 201, 202> | <Sun 03:00, zstd> | <nas-nfs> | <keep-last 4> |
| <Off-site> | <PBS sync schedule> | <REMOTE PBS> | <REMOTE POLICY> |

## 9. Recovery procedures

<!-- Write numbered steps a colleague can follow. Start each with "Check first". -->

### 9.1 <Scenario: disk failure in tank>
1. Check first: <zpool status tank; identify failed disk by serial>
2. <Steps…>
3. Verify: <zpool status shows ONLINE after resilver>

### 9.2 <Scenario: restore a guest>
1. Check first: <confirm backup date and integrity in PBS>
2. Restore to new ID <9xxx> on <vmbr1>; verify data.
3. Shut down original, swap IDs/network, record in change log.

### 9.3 <Scenario: complete host loss>
1. <Declare incident: who may declare, who to inform>
2. <Install Proxmox VE on replacement; network as section 3>
3. <Re-add pbs01-store1 (fingerprint stored in PASSWORD MANAGER)>
4. <Restore in priority order from section 6>
5. <Verify services, update documentation, review incident>

## 10. Contacts and escalation

| Role | Name | Phone | Email |
|---|---|---|---|
| <Primary admin> | <NAME> | <PHONE> | <alerts@example.com> |
| <Deputy> | <NAME> | <PHONE> | <EMAIL> |
| <Management contact> | <NAME> | <PHONE> | <EMAIL> |

## 11. Change log

| Date | Change request | Summary | By |
|---|---|---|---|
| <YYYY-MM-DD> | <CR-0001> | <Description> | <NAME> |
