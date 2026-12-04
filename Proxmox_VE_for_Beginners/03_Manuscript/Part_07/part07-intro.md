# Part Seven — Backup, Recovery and Migration {#part7}

By the end of Part Six, HT Lab is doing real work. A Samba file server holds shared documents, a PostgreSQL database backs a sample application, a Docker host serves a website through Traefik, and a WireGuard gateway lets you administer everything from outside the building. That is exactly the moment when a lab stops being a toy and starts being something you would be upset to lose.

Part Seven is about making sure you never do lose it, and about moving it safely when the time comes.

- **Chapter 30** sets out the ideas: what a backup is (and why a snapshot is not one), how retention, off-site copies and the 3-2-1 rule fit together, and how to put numbers on "how much data can we lose" and "how long can we be down". You finish by writing the HT Lab disaster recovery plan.
- **Chapter 31** turns the plan into practice with the backup tool built into Proxmox VE, `vzdump`: manual backups, scheduled jobs, retention, notifications and, most importantly, restores you have actually rehearsed.
- **Chapter 32** introduces Proxmox Backup Server on `pbs01`, with deduplicated, verified, optionally encrypted backups and an off-site sync.
- **Chapter 33** covers moving virtual machines and containers between hosts, from a simple backup-and-restore between standalone machines to live migration inside a cluster.
- **Chapter 34** is a complete project: moving 1.2 TB of file-server data from the old host `pve-old` to `pve01` with `rsync`, without losing ownership, permissions or a single file.
- **Chapter 35** shows how to bring guests in from VMware ESXi, Hyper-V, VirtualBox and physical machines.

Two habits run through every chapter in this part. First, **check before you change**: confirm the source, the destination and the free space before any command that copies, overwrites or deletes. Second, **a backup you have not restored is a hope, not a backup**. Each chapter ends with something you restore, compare or verify.
