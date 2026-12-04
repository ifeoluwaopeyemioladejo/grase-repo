# Final Assessment — Marking Guide

*Proxmox VE for Beginners* (First Edition, Proxmox VE 9.3) — Chapter 49, Sections 49.5 and 49.6.

Use this guide with `final_assessment_answer_key.md`. Marks: Section A 75, Section B 100, Section C 200 (total 375), weighted 20% / 30% / 50%.

## 49.5.1 Points and weighting

| Section | Marks available | Weight in final score | How marked |
|---|---|---|---|
| A — Multiple choice | 75 | 20% | 1 mark per correct answer |
| B — Short answer | 100 | 30% | 4 marks per question, one per key point (Section 49.7.2) |
| C — Practical | 200 | 50% | 10 marks per task: 4 configuration, 4 success evidence, 2 safety and documentation |

Table 49.2 — Marks and weighting

Calculate your weighted score as follows:

```text
Final % = (A / 75 × 20) + (B / 100 × 30) + (C / 200 × 50)
```

The practical section carries half the weight because the book's purpose is to make you capable of building and running a real server. A reader who can recite facts but cannot restore a backup has not yet met that purpose.

## 49.5.2 Grade bands

| Grade | Final weighted score | Additional conditions |
|---|---|---|
| Distinction | 85% and above | At least 70% in each section; Tasks C12, C18 (or its alternative) and C19 fully met |
| Merit | 70–84% | At least 60% in each section; Task C19 fully met |
| Pass | 55–69% | At least 50% in each section; at least 14 practical tasks attempted with evidence |
| Not yet competent | Below 55%, or any section below 50% | Review the chapters indicated by your weakest answers and retake |

Table 49.3 — Grade bands

::: note
The restore test (Task C19) is a condition for Merit and Distinction because a backup strategy that has never been tested cannot be trusted. Chapter 30 explains why.
:::

## 49.5.3 Marking short answers

Each short-answer question lists four key points in the answer key. Award one mark for each point that is present and correct, even if expressed differently. Do not award marks for points that are stated but contradicted elsewhere in the answer, and do not give extra marks for length. Where an answer contains a dangerous recommendation (for example forwarding port 8006 to the internet, or using `chmod 777` to fix permissions), deduct one mark, to a minimum of zero for that question.

## 49.5.4 Marking practical tasks

| Component | 0 marks | Partial | Full |
|---|---|---|---|
| Configuration (4) | Not attempted or wrong | Mostly correct, one or two settings differ from specification (2) | All settings as specified (4) |
| Success evidence (4) | No evidence | Some criteria evidenced (1–3) | Every criterion evidenced with commands, output or screenshots (4) |
| Safety and documentation (2) | No backup/snapshot, no log entry | Either precaution or documentation present (1) | Precaution taken and change logged with date and result (2) |

Table 49.4 — Practical task rubric

If you are assessing yourself, be strict: if you cannot show evidence, award the mark as not achieved. If a tutor is assessing you, they may ask you to demonstrate any task live or to explain any setting.

## 49.5.5 Retakes and self-study

If you do not reach the grade you want, list every question and task where you lost marks, map each to its chapter, and revisit those chapters' exercises and verification checklists. Retake Section A and B after at least a week, without looking at your previous answers. For Section C, re-demonstrate only the tasks that were not fully met.

## 49.6 Final competency checklist

Use this checklist as a summary of your capability after completing the book. Tick an item only when you can do it without step-by-step instructions, or explain it clearly to someone else.

**Foundations and installation**

- [ ] I can explain Type 1 and Type 2 hypervisors, VMs versus containers, and the Proxmox VE architecture.
- [ ] I can plan hardware, addresses and names for a new virtualisation host.
- [ ] I can install Proxmox VE 9.x, choose a suitable boot file system and verify the ISO checksum.
- [ ] I can configure repositories correctly and apply updates safely with `apt full-upgrade`.

**Storage**

- [ ] I can explain the storages `local`, `local-lvm`, Directory, ZFS, NFS, SMB and PBS and their content types.
- [ ] I can create a ZFS mirror, check its health, scrub it and replace a failed disk.
- [ ] I can monitor disk space, thin-pool usage and SSD wear.

**Guests**

- [ ] I can create Linux and Windows VMs with appropriate VirtIO settings and the guest agent.
- [ ] I can create templates, use cloud-init and choose between full and linked clones.
- [ ] I can create unprivileged containers and configure bind mounts with correct ID mapping.
- [ ] I can use snapshots safely and explain why they are not backups.

**Networking and security**

- [ ] I can configure bridges, an isolated bridge and VLAN-aware networking.
- [ ] I can configure the Proxmox VE firewall without locking myself out.
- [ ] I can provide remote access through WireGuard and never expose port 8006.
- [ ] I can create users, groups, roles, API tokens and two-factor authentication following least privilege.

**Services**

- [ ] I can run Samba, Docker with Compose, a website behind Traefik with TLS, and PostgreSQL in appropriate guests.
- [ ] I can restrict services to the networks that need them and monitor their availability.

**Backup, recovery and migration**

- [ ] I can design a 3-2-1 backup strategy with defined RPO and RTO.
- [ ] I can configure scheduled backups to Proxmox Backup Server and a second location with retention.
- [ ] I can perform and document a restore test, including file-level restore.
- [ ] I can migrate guests between hosts and import VMs from another hypervisor.

**Operations and scale**

- [ ] I can troubleshoot using task logs, the journal and resource graphs, and recover from common failures.
- [ ] I can maintain the host on a schedule and perform a major-version upgrade using the official checklist.
- [ ] I can explain clustering, quorum, QDevices, HA fencing, storage replication and Ceph requirements.
- [ ] I can review a design for production readiness and document it so others can operate it.

When you can tick every item, you are ready for the next steps described in Chapter 50.
