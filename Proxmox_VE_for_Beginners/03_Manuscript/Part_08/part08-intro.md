# Part Eight — Performance, Security and Maintenance {#part8}

By the end of Part Seven, HT Lab is no longer an experiment. The host `pve01` runs a Debian virtual machine, a Windows 11 desktop, a Docker host serving a website behind Traefik, a Samba file server, a PostgreSQL database and a WireGuard gateway. Every guest is backed up to Proxmox Backup Server, and you have practised restoring them. You have built something that people could rely on.

Systems that people rely on need looking after. Part Eight is about the work that happens after the exciting part is over: making sure the server has enough capacity, noticing problems before your users do, keeping intruders out, applying updates safely, and fixing things calmly when they go wrong.

The five chapters in this part are:

- **Chapter 36 — Resource Planning and Performance.** How Proxmox VE shares processor time, memory, storage and network bandwidth between guests, how to read the signs of contention, and how to size a host for 10, 20 or 30 mixed workloads with sensible headroom.
- **Chapter 37 — Monitoring and Troubleshooting.** The built-in graphs, logs and task history, disk health monitoring with SMART, the handful of Linux commands that answer most questions, external metric servers, and a repeatable method for working through any fault.
- **Chapter 38 — Securing Your Proxmox Environment.** Accounts and authentication realms, role-based access control, two-factor authentication, SSH and API token hygiene, network isolation, certificates for an internal host name, protecting backups, and a production security checklist.
- **Chapter 39 — Updates, Upgrades and Routine Maintenance.** A safe update routine, kernel updates and reboots, major version upgrades, configuration backups, maintenance windows, and a calendar of daily, weekly, monthly and quarterly tasks.
- **Chapter 40 — Common Proxmox Problems and Solutions.** Twenty-two problems that beginners meet again and again, each with symptoms, likely causes, diagnostic commands, a safe fix and a way to confirm the fix worked.

None of these chapters adds a new service to HT Lab. Instead, they make every existing service more dependable. You will finish this part with a host that is sized deliberately, watched continuously, locked down sensibly and maintained on a schedule — and with a companion maintenance checklist, a security audit checklist and a read-only health-check script that you can keep using long after you finish the book.

::: production
**Lab versus production.** Everything in Part Eight applies to a home lab, but it matters far more when other people depend on the server. If HT Lab is the model for a small office or school system, treat the checklists in this part as the minimum standard, not an optional extra.
:::
