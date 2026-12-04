# Part Nine — Clustering and Business Deployment {#part9}

Until now, HT Lab has lived on one machine. `pve01` hosts every virtual machine and container, `pbs01` keeps the backups, and `nas01` holds a second copy. That design is honest and sensible for a home lab or a very small office — but it has one obvious weakness: when `pve01` stops, everything stops.

Part Nine looks beyond the single host. You will learn how several Proxmox VE servers can be joined into a **cluster** that shares configuration and lets you move guests between machines; how **High Availability** can restart important guests automatically when a node fails; and how **Ceph** can turn the local disks of several servers into one resilient pool of storage. These are powerful features, and each one adds moving parts. A recurring theme of these chapters is knowing when *not* to use them.

The second half of the part steps out of the lab and into real organisations. Chapter 44 looks at how small businesses, schools and managed service providers actually use Proxmox VE, through three clearly fictional case studies. Chapter 45 then brings the whole book together: you will review the final HT Lab design, document it properly and work through a production readiness checklist, and you will learn the difference between a well-run lab and an environment someone pays you to keep running.

What you will need:

- **For Chapters 41–43:** either a second and third physical machine (`pve02` at 192.168.10.11 and `pve03` at 192.168.10.13), ideally each with a second network card, or enough spare memory on `pve01` (about 12–16 GB free) to build a small *nested* practice cluster inside virtual machines. Every exercise in these chapters is optional; nothing later in the book depends on you building a cluster.
- **For Chapters 44–45:** the working HT Lab from Parts Two to Eight, and the companion templates in `06_Companion_Resources/`.

| Chapter | What you will learn |
|---|---|
| 41 | How clusters, corosync and quorum work; creating and joining a cluster safely |
| 42 | High Availability, fencing, replication and maintenance mode |
| 43 | What Ceph is, what it needs, and when it is worth the complexity |
| 44 | Applying Proxmox VE in small businesses, schools and MSPs |
| 45 | Turning HT Lab into a documented, production-ready environment |

Table P9.1 — Chapters in Part Nine

::: production
**A word of caution before you begin.** Clustering, High Availability and Ceph can make an environment *more* fragile if they are deployed without suitable hardware, networking and operational discipline. A single, well-backed-up server with a tested restore procedure is often more reliable in practice than a poorly planned two-node cluster. Read each chapter's "lab versus production" boxes carefully.
:::
