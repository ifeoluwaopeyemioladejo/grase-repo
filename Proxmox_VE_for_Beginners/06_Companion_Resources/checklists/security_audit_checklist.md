# HT Lab Security Audit Checklist

Companion to *Proxmox VE for Beginners*, Chapter 38. Run quarterly and after
any significant change. For each control, record the evidence you checked
(command output, screenshot reference, date) — "I think so" is not evidence.

Host(s) audited: `pve01` / `pbs01` / ______  ·  Date: ________  ·  Auditor: ________

Status key: **OK** = in place and evidenced · **GAP** = missing or partial ·
**N/A** = not applicable (explain).

## 1. Accounts and authentication

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 1.1 | `root@pam` has a unique, long password stored in a password manager | Password manager entry exists | | |
| 1.2 | `root@pam` used only for emergencies | Task History filtered by user | | |
| 1.3 | Every administrator has a named account (e.g. `htadmin@pve`); no shared logins | Datacenter → Permissions → Users | | |
| 1.4 | Disabled/expired accounts for people who have left | Users list, expiry column | | |
| 1.5 | TFA enrolled for every administrator incl. `root@pam` | `pveum user list` / TFA panel | | |
| 1.6 | TFA recovery keys stored offline, separate from the TFA device | Physical check | | |
| 1.7 | WebAuthn ID/origin match the host name in use (if WebAuthn used) | Datacenter → Options | | |

## 2. Authorisation (RBAC)

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 2.1 | Permissions assigned to groups, not individuals | Datacenter → Permissions | | |
| 2.2 | `Administrator` on `/` limited to the minimum number of people | `pveum acl list` | | |
| 2.3 | Operators use least-privilege roles (e.g. `PVEVMUser` on a pool) | `pveum user permissions <user>` | | |
| 2.4 | No unexplained ACL entries | `pveum acl list` reviewed line by line | | |

## 3. API tokens and automation

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 3.1 | All tokens have privilege separation enabled | API Tokens panel | | |
| 3.2 | Each token has only the role it needs (e.g. `PVEAuditor`) | `pveum acl list` | | |
| 3.3 | Tokens have owners, comments and expiry where possible | API Tokens panel | | |
| 3.4 | Unused tokens removed | API Tokens panel | | |
| 3.5 | No token secrets in scripts, docs or repositories | Search scripts for `PVEAPIToken=` | | |

## 4. SSH

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 4.1 | Password authentication disabled | `sshd -T \| grep passwordauthentication` | | |
| 4.2 | `PermitRootLogin prohibit-password` (not `no` on cluster nodes) | `sshd -T \| grep permitrootlogin` | | |
| 4.3 | `authorized_keys` contains only known keys | `cat /root/.ssh/authorized_keys` | | |
| 4.4 | SSH reachable only from MGMT and VPN subnets | Firewall rules | | |

## 5. Network

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 5.1 | Ports 8006 and 22 not forwarded on the router | Router port-forward list | | |
| 5.2 | 8006 not routed through the reverse proxy | Traefik configuration | | |
| 5.3 | Datacenter/node firewall enabled, input policy DROP | Datacenter → Firewall → Options | | |
| 5.4 | Management allowed only from 192.168.10.0/24 and 10.10.10.0/24 | Firewall rules / IP sets | | |
| 5.5 | Remote administration only via WireGuard (`ct-wg01`) | Router, WireGuard config | | |
| 5.6 | Internet-facing guests segmented from management (VLAN 60 DMZ) | Guest NIC tags, router rules | | |
| 5.7 | Guest firewalls enabled where appropriate | Guest → Firewall | | |
| 5.8 | Test/untrusted guests on isolated bridge or GUEST VLAN | Guest NIC config | | |

## 6. TLS

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 6.1 | Browser trusts the management certificate (no warning) | Open https://pve01.htlab.internal:8006 | | |
| 6.2 | Certificate approach documented (cluster CA / internal CA / DNS-01) | Notes | | |
| 6.3 | ACME DNS credentials scoped to the minimum and stored securely | DNS provider console | | |
| 6.4 | Certificate expiry > 30 days | `openssl x509 -noout -dates -in ...` | | |

## 7. Patching

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 7.1 | Host on a supported Proxmox VE release | `pveversion` | | |
| 7.2 | Updates applied within the last 7 days | `/var/log/apt/history.log` | | |
| 7.3 | Running kernel is the newest installed | `uname -r` vs `proxmox-boot-tool kernel list` | | |
| 7.4 | Guests and Docker images updated | Guest checks | | |
| 7.5 | `pbs01` updated | `proxmox-backup-manager versions` | | |

## 8. Backups

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 8.1 | PVE uses a dedicated PBS user/token, not PBS `root@pam` | Storage config for `pbs01-store1` | | |
| 8.2 | That credential cannot prune or delete snapshots | PBS permissions | | |
| 8.3 | Client-side encryption enabled; key stored off-host (and on paper) | Storage config; physical check | | |
| 8.4 | Off-site copy pulled by the remote side with its own credentials | PBS sync job | | |
| 8.5 | An offline copy exists (removable disk/tape) | Physical check | | |
| 8.6 | Restore test passed this month | Maintenance log | | |

## 9. Logging and audit

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 9.1 | Failed logins reviewed weekly | Maintenance log | | |
| 9.2 | Journal is persistent | `journalctl --list-boots` shows several boots | | |
| 9.3 | Alerts (backup, SMART, ZFS) reach `alerts@example.com` | Test email received | | |
| 9.4 | Production: logs forwarded to a separate log server | Log server | | |

## 10. Secrets

| # | Control | How to check | Status | Evidence |
|---|---|---|---|---|
| 10.1 | All secrets in a password manager | Password manager review | | |
| 10.2 | Break-glass secrets also stored offline | Physical check | | |
| 10.3 | No secrets in documentation or scripts (placeholders only) | Search notes and scripts | | |
| 10.4 | Secrets rotated after staff changes or device loss | Change log | | |

## Summary

| Area | OK | GAP | Actions and owner | Due date |
|---|---|---|---|---|
| Accounts | | | | |
| RBAC | | | | |
| API | | | | |
| SSH | | | | |
| Network | | | | |
| TLS | | | | |
| Patching | | | | |
| Backups | | | | |
| Logging | | | | |
| Secrets | | | | |
