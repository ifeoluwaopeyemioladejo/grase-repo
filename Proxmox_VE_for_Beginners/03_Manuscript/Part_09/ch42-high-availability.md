# Chapter 42 — High Availability {#ch42}

In Chapter 41 you joined HT Lab's nodes into the cluster `htlab`. If `pve01` failed now, its guests would simply stop and wait for you. **High Availability (HA)** changes that: the cluster watches selected guests and, if the node running them dies, automatically starts them again on a surviving node — usually within a few minutes and without anyone logging in.

In this chapter you will learn how the Proxmox VE HA stack decides that a node has failed, why it must **fence** that node before recovering guests, and why HA needs shared or replicated storage. You will make `vm-docker01` (110) highly available using ZFS storage replication between `pve01` and `pve02`, define where it should prefer to run using the HA rules introduced in Proxmox VE 9, test a failover in the lab, and use maintenance mode to patch a node without triggering recovery.

::: note
**Prerequisites for the practical sections:** a quorate cluster of at least three votes (three nodes, or two nodes plus a QDevice — Chapter 41). The nested practice cluster from Section 41.11 is ideal for failover tests. If you have a single node, read the concepts and skip the walkthroughs.
:::

## 42.1 Learning objectives

By the end of this chapter you will be able to:

- explain what HA does and does not protect against;
- describe the Cluster Resource Manager (CRM), Local Resource Manager (LRM) and their roles;
- explain fencing and the role of the watchdog;
- choose between shared storage and ZFS storage replication for HA guests, and explain the recovery point objective (RPO) of replication;
- add HA resources and create node affinity and resource affinity rules (Proxmox VE 9 HA rules);
- test failover safely and interpret the result;
- use node maintenance mode, and disarm and re-arm HA for whole-cluster maintenance.

**Prerequisites:**

- Cluster `htlab` with quorum (Chapter 41).
- ZFS pool `tank` with storage `tank-zfs` on `pve01` (Chapter 11), and an identically named ZFS pool on `pve02`.
- Working backups to `pbs01-store1` (Chapter 32).

## 42.2 Principles of High Availability

HA is about **reducing downtime after a failure**, not eliminating it. When a node fails, a Proxmox VE HA guest experiences:

1. the failure itself — the guest stops instantly, like pulling the power cord;
2. a **detection and fencing delay** — the cluster waits to be sure the node is really gone (typically around one to two minutes in total, depending on the situation);
3. a **cold boot** of the guest on another node — operating system start-up, services starting, file system checks.

In other words, HA turns "down until an administrator arrives" into "down for a few minutes". The guest is *restarted*, not seamlessly moved; anything in its memory is lost, just as after a power cut. Applications must be able to recover from an unclean shutdown — journalled file systems and databases such as PostgreSQL generally can.

HA protects against the loss of **one node** (or more, if quorum survives). It does **not** protect against:

- failures inside the guest (a crashed application, a full disk, a bad update) — HA only checks the VM is running at the hypervisor level;
- data corruption, accidental deletion or ransomware — which are replicated faithfully; only backups help;
- loss of the whole site — fire, flood, power cut or internet outage affecting every node in the same building.

::: production
**Single building ≠ disaster resilience.** Three nodes in the same rack, on the same power circuit and the same switch, protect you from a failed motherboard or disk — not from a tripped breaker, a failed switch or a burst pipe. Real disaster resilience needs off-site backups (Chapter 32), a tested recovery plan (Chapter 45) and, for larger organisations, a second site. Treat HA as one layer, not the whole answer.
:::

## 42.3 How the HA stack works

Figure 42.1 summarises the main components.

![Figure 42.1 — HA manager, node failure, watchdog fencing and recovery on a surviving node with replicated storage](../../05_Diagrams/svg/d19-high-availability.svg){#fig-42-01}

### 42.3.1 HA resources

An **HA resource** is a guest that the HA stack manages, written as `vm:<id>` or `ct:<id>` — for example `vm:110` or `ct:202`. Each resource has a requested state:

| State | Meaning |
|---|---|
| `started` | HA keeps the guest running and recovers it after node failure |
| `stopped` | HA keeps it stopped (but still tracks it) |
| `disabled` | Guest stopped and not recovered |
| `ignored` | HA temporarily ignores the resource; you manage it manually |

Table 42.1 — Requested states of HA resources

Two further options control recovery behaviour: **max_restart** (how many times to try restarting the guest on the same node if it fails to start, default 1) and **max_relocate** (how many times to try moving it to another node if restarts fail, default 1).

Once a guest is HA-managed, start and stop it through HA (the GUI does this automatically). If you shut down an HA guest from *inside* the operating system, HA will notice it has stopped and start it again — which surprises many beginners.

### 42.3.2 CRM and LRM

The HA stack has two services on every node:

- **Local Resource Manager (LRM)** — `pve-ha-lrm`. Runs on each node, starts and stops the HA guests assigned to that node, and reports their status.
- **Cluster Resource Manager (CRM)** — `pve-ha-crm`. One node at a time is elected the **CRM master**. It reads the HA configuration and status, decides where each resource should run, and handles recovery when a node fails.

Both coordinate through files in `/etc/pve/ha/`, so they rely on pmxcfs and quorum. A node that loses quorum cannot take part in HA decisions.

### 42.3.3 Failure detection and fencing

How does the CRM know a node has really failed and is not just slow? And how can it be certain the failed node will not keep running the guest, leading to two copies writing to the same disk?

The answer is **fencing** — making sure a failed node is definitely isolated before its guests are started elsewhere. Proxmox VE fences using a **watchdog**:

- Every node with active HA resources arms a watchdog timer, managed by the `watchdog-mux` service. The LRM must regularly "pet" the watchdog, and it only does so while the node is **quorate** and healthy.
- If a node loses quorum (for example, its network cable is pulled), the LRM stops petting the watchdog. After the timeout (about 60 seconds), the watchdog **hard-resets the node**. The node fences itself.
- Meanwhile, the quorate part of the cluster waits long enough to be sure the lost node has self-fenced, then the CRM master marks it fenced and recovers its HA guests onto surviving nodes.

By default Proxmox VE uses the Linux kernel's **software watchdog**, `softdog`, which needs no special hardware. Servers with a hardware watchdog (for example IPMI-based watchdogs on server mainboards) can use it instead by configuring `/etc/default/pve-ha-manager`; follow the official HA documentation if you do so.

::: warning
**HA nodes can reboot themselves.** On a node with active HA resources, losing quorum — for example by unplugging the corosync network or shutting down too many other nodes — causes that node to reset after about a minute, *even if it was healthy*. Check before maintenance that quorum will be kept, and use maintenance mode or disarm HA (Section 42.8) for planned work. If a node resets unexpectedly, check `journalctl -b -1 -u pve-ha-lrm -u corosync` on it after it boots to see why.
:::

### 42.3.4 Service recovery

After fencing, the CRM chooses a new node for each resource, considering HA rules (Section 42.5), which nodes are online and — depending on the configured scheduler — node load. The guest is then started on that node. The CRM can only recover a guest if its disks are available on the new node, which brings us to storage.

## 42.4 Storage for HA: shared or replicated

HA moves a guest's **configuration**; the guest's **disks** must already be reachable from the target node. There are two approaches.

### 42.4.1 Shared storage

With shared storage, every node accesses the same disks over the network: NFS, iSCSI, or Ceph RBD (Chapter 43). Recovery is straightforward and loses no data that was written to disk. The downside is that the storage itself becomes critical. A single NAS such as `nas01` is a single point of failure; if it goes down, every HA guest stops regardless of how many nodes you have. For real HA, the storage must also be redundant.

### 42.4.2 ZFS storage replication

For small clusters without shared storage, Proxmox VE offers **storage replication** for guests on ZFS. The replication service (`pvesr`) takes ZFS snapshots of a guest's disks on a schedule and sends only the changes to one or more other nodes. A replicated guest therefore has an up-to-date (or nearly up-to-date) copy of its disks waiting on the target.

Key points:

- Both nodes need a ZFS storage with the **same storage ID** (for HT Lab: `tank-zfs` on `pve01` and `pve02`).
- Replication is **asynchronous**. If a node fails, the guest is recovered from the last successful replication. Anything written since then is lost. The maximum amount of data you are prepared to lose is called the **recovery point objective (RPO)**. With the default schedule of every 15 minutes, your RPO is up to 15 minutes plus the time to complete a sync. You can schedule as often as every minute, at the cost of more load.
- Replication also makes migration fast, because only the latest changes need to be transferred.
- Replication works only for ZFS-backed disks. A guest with a disk on `local-lvm` cannot be replicated.

| Approach | Data loss on failure | Cost and complexity | Fits HT Lab? |
|---|---|---|---|
| Single NAS (NFS) | None written to disk | Low, but NAS is a single point of failure | Lab only |
| ZFS replication | Up to RPO (e.g. 15 min) | Low, two or more nodes with ZFS | Yes |
| Ceph | None written to disk | High: 3+ nodes, fast network | Chapter 43 |

Table 42.2 — Storage options for HA

::: tip
For `ct-db01` (202), replication's RPO combines well with the nightly `pg_dump` and PBS backups from Chapter 30. Decide, and write down, how much data loss each service can tolerate — that decision drives the replication schedule.
:::

## 42.5 HA groups become HA rules in Proxmox VE 9

Earlier versions of Proxmox VE used **HA groups** to say which nodes a resource was allowed or preferred to run on. Proxmox VE 9 replaces groups with a more flexible system of **HA rules**:

- **Node affinity rules** say which nodes a set of resources should (or, if *strict*, must) run on, with optional **priorities** per node. Higher priority nodes are preferred.
- **Resource affinity rules** say whether a set of resources should run **together** on the same node (positive affinity) or be kept **apart** on different nodes (negative affinity). For example, two redundant web servers should never share a node.

::: version
**Proxmox VE 8.x difference.** HA groups (under **Datacenter → HA → Groups**) are deprecated in Proxmox VE 9. When a cluster is upgraded, existing groups are migrated automatically to equivalent node affinity rules once all nodes run version 9. If you follow older tutorials that create HA groups, use node affinity rules instead.
:::

### 42.5.1 Failback

By default a node affinity rule has **failback** enabled: when a higher-priority node returns after a failure, the resource migrates back to it automatically. That is usually what you want in a small cluster, but a failback causes a short migration of its own. If you would rather move guests back at a quiet time, disable failback for that rule.

## 42.6 Walkthrough: making vm-docker01 highly available

HT Lab's plan: `vm-docker01` (110) normally runs on `pve01`, falls back to `pve02` if `pve01` fails, and its disks are replicated to `pve02` every 15 minutes. This assumes VM 110's disk is on `tank-zfs` (move it with **Hardware → Disk Action → Move Storage** if it is on `local-lvm`; Chapter 11).

### 42.6.1 Create the replication job — GUI

1. Select VM 110 → **Replication** → **Add**.
2. Target: `pve02`. Schedule: `*/15` (every 15 minutes). Optionally set a rate limit so replication does not saturate the network.
3. Click **Create**. The first run copies the full disk; later runs only send changes.

::: {.screenshot id="fig-42-02"}
**Figure 42.2 —** Replication job for VM 110 to pve02 every 15 minutes.
*Capture:* VM 110 → Replication tab, Add dialog with Target pve02, Schedule */15.
:::

### 42.6.2 Create the replication job — CLI

Replication job IDs have the form `<guest-id>-<number>`:

```bash
pvesr create-local-job 110-0 pve02 --schedule "*/15"
pvesr status
```

`pvesr status` shows the last sync time, duration and any failure for each job on that node.

### 42.6.3 Add the HA resource — GUI

1. Go to **Datacenter → HA** and in the **Resources** section click **Add**.
2. Select VM **110**. Set the requested state to **started**; leave max restart and max relocate at 1.
3. Click **Add**.

::: {.screenshot id="fig-42-03"}
**Figure 42.3 —** Datacenter → HA showing the HA status, CRM master and vm:110 as started.
*Capture:* Datacenter → HA overview after adding vm:110; status panel shows quorum OK, master node, LRM states.
:::

### 42.6.4 Create a node affinity rule — GUI

1. In **Datacenter → HA → Affinity Rules** (the exact label may vary slightly by minor version), add a **Node Affinity** rule.
2. Name it `prefer-pve01`. Resources: `vm:110`. Nodes: `pve01` priority 2, `pve02` priority 1. Leave *strict* off, so that the guest may run on `pve03` if both preferred nodes are unavailable.
3. Save.

::: {.screenshot id="fig-42-04"}
**Figure 42.4 —** Node affinity rule prefer-pve01 with node priorities.
*Capture:* HA rules panel, Add Node Affinity dialog: resource vm:110, pve01 priority 2, pve02 priority 1, strict unchecked.
:::

### 42.6.5 The same with ha-manager

```bash
ha-manager add vm:110 --state started --max_restart 1 \
  --max_relocate 1
ha-manager rules add node-affinity prefer-pve01 \
  --resources vm:110 --nodes pve01:2,pve02:1
ha-manager rules list
ha-manager status
```

Example output of `ha-manager status` (illustrative — your values will differ):

```text
quorum OK
master pve02 (active, Fri Dec  4 11:02:10 2026)
lrm pve01 (active, Fri Dec  4 11:02:12 2026)
lrm pve02 (idle, Fri Dec  4 11:02:09 2026)
lrm pve03 (idle, Fri Dec  4 11:02:11 2026)
service vm:110 (pve01, started)
```

An LRM shows `idle` when it currently has no HA resources to manage.

A resource affinity rule to keep two hypothetical redundant web VMs apart would look like this (check `man ha-manager` for the options in your version):

```bash
ha-manager rules add resource-affinity keep-web-apart \
  --resources vm:120,vm:121 --affinity negative
```

## 42.7 Testing failover in the lab

A failover you have never tested is a hope, not a plan. Test in the nested lab (Section 41.11) or on physical nodes at a time when an outage is acceptable.

::: warning
**Destructive test: simulated node failure.** Forcibly powering off a node stops every guest on it instantly, without a clean shutdown, and may corrupt data that was not yet written. *Check first:* run the test in the nested lab, or ensure the node holds only test guests; confirm `ha-manager status` shows quorum OK and replication `pvesr status` shows a recent successful sync; confirm backups are current. *Recovery:* if a guest does not recover, start it manually on another node from the replicated disks, or restore from `pbs01-store1`.
:::

Procedure:

1. In the guest, note the time with `date` and create a test file, so you can see which data survived.
2. Simulate the failure: for a nested node, use **Stop** on VM 141 from the *outer* `pve01` (which pulls the virtual power cord). For a physical node, pull its power cable — do not use the shutdown button, which is a *clean* shutdown and behaves differently.
3. Watch **Datacenter → HA** on a surviving node. You will see the failed node's LRM become unreachable, then the node marked as **fence**, and later the resource **recovery** onto `pve02`.
4. Record how long it took from failure until the guest answered pings again.
5. Check which data survived: files written after the last replication will be missing — that is your RPO in action.
6. Power the failed node back on. With failback enabled, VM 110 migrates back to `pve01` once it is healthy.

::: {.screenshot id="fig-42-05"}
**Figure 42.5 —** HA status during failover: node marked fenced, vm:110 in recovery.
*Capture:* Nested cluster Datacenter → HA during the test, showing fence state and recovering service.
:::

Also test a **clean shutdown** of a node with HA guests. Behaviour depends on the cluster-wide **shutdown policy** (set in **Datacenter → Options → HA Settings**): with the default *conditional* policy, a reboot freezes HA guests in place while a full shutdown recovers them elsewhere; *migrate* moves them away first. Read the policy descriptions in the official documentation and choose one deliberately.

## 42.8 Maintenance mode, and disarming HA

### 42.8.1 Node maintenance mode

When you need to update and reboot one node, put it in **maintenance mode** first. The HA stack then migrates all HA resources away from that node (to other eligible nodes according to the rules) and does not move anything back until maintenance is disabled.

From the CLI:

```bash
ha-manager crm-command node-maintenance enable pve01
# wait until ha-manager status shows no services on pve01
# ... apply updates, reboot pve01 ...
ha-manager crm-command node-maintenance disable pve01
```

Proxmox VE 9.3 adds a **Node Maintenance** control in the HA status panel of the GUI, so you can enable and disable maintenance for a node without the shell.

::: {.screenshot id="fig-42-06"}
**Figure 42.6 —** Enabling node maintenance for pve01 from the HA panel.
*Capture:* Datacenter → HA in PVE 9.3, Node Maintenance control for pve01; status shows maintenance mode.
:::

Non-HA guests are not moved by maintenance mode; migrate them yourself.

### 42.8.2 Disarming HA for cluster-wide maintenance

Some work affects every node — for example replacing the corosync switch, or a planned full-site power-down. If the switch is replaced while HA is armed, every node may lose quorum and fence itself. Proxmox VE 9.2 introduced commands to **disarm** HA cluster-wide and **arm** it again afterwards:

```bash
ha-manager crm-command disarm-ha freeze
# ... perform cluster-wide maintenance ...
ha-manager crm-command arm-ha
```

While disarmed, the watchdogs are released so nodes will not self-fence, and HA does not act on resources. The mode after `disarm-ha` chooses how resources are treated: `freeze` keeps resources in their HA state but applies no changes; `ignore` drops them from HA tracking so you can manage guests manually (often used for a full cluster shutdown). `ha-manager status` shows whether HA is disarmed. Check `man ha-manager` on your nodes for the exact behaviour in your version, and **always re-arm** when finished — a disarmed cluster provides no HA protection.

::: warning
**Forgetting to re-arm.** A disarmed HA stack will not recover guests after a real failure. Add "re-arm HA and verify with `ha-manager status`" as the last line of every maintenance change request (Chapter 45 template).
:::

## 42.9 Security and safety considerations

- HA increases the impact of corosync network problems: a flapping link can now *reboot nodes*. Keep corosync on a dedicated, redundant link (Chapter 41).
- Not every guest should be HA. Add only services whose automatic restart is safe and valuable. A guest that must never run twice (for example one with licences tied to a single instance) needs particular care.
- HA recovery bypasses the human check that might notice "this node failed because the building is on fire". Keep notifications configured (Chapter 38) so a failover always generates an alert.
- Replication sends disk data across the network; keep it on trusted networks (management or the BACKUP VLAN 50).
- Document which guests are HA, their rules and replication RPOs.

## 42.10 Common mistakes

- Expecting HA in a two-node cluster without a QDevice — the survivor has no quorum and cannot recover anything.
- Enabling HA for guests on `local-lvm` with no replication — they cannot start elsewhere.
- Shutting down an HA guest from inside the OS and wondering why it starts again.
- Pulling the corosync cable "to test", causing healthy nodes to fence.
- Forgetting failback and being surprised by an automatic migration when a node returns.
- Doing cluster-wide network work without disarming HA, or forgetting to re-arm it.
- Treating HA as a backup or disaster-recovery strategy.

## 42.11 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Resource stuck in `fence` state | Failed node not yet confirmed fenced; cluster not quorate | Wait for watchdog timeout; check quorum; never bypass by force-starting elsewhere while the node may be alive |
| Resource in `error` state | Guest failed to start after restarts/relocations | Check task log; fix cause; `ha-manager set vm:110 --state disabled` then `--state started` |
| Node rebooted unexpectedly | Lost quorum while HA active; watchdog reset | Check corosync logs from the previous boot; fix network |
| Replication job failing | Missing `tank-zfs` on target, full pool, network issue | `pvesr status`; check `zpool list` on both nodes |
| Guest recovered with old data | Normal: replication RPO | Shorten schedule if acceptable; restore lost data from backup |
| Maintenance mode never finishes | No eligible node due to strict rules or resources | Review node affinity rules and free capacity |

Table 42.3 — HA troubleshooting

## 42.12 Practical exercise

1. In your cluster, ensure `tank-zfs` exists on `pve01` and `pve02`.
2. Create a replication job for VM 110 to `pve02` every 15 minutes and confirm a successful sync with `pvesr status`.
3. Add `vm:110` as an HA resource and create the node affinity rule `prefer-pve01`.
4. In the nested lab (recommended), simulate failure of the node running VM 110; measure the time to recovery and the data lost.
5. Bring the node back and watch failback.
6. Use node maintenance mode to evacuate a node, "patch" it (run `apt update`), reboot and disable maintenance.
7. Write a one-paragraph summary of your RPO and observed recovery time for the HT Lab documentation.

## 42.13 Verification checklist

- [ ] Cluster quorate with at least three votes.
- [ ] Replication job for VM 110 shows recent success.
- [ ] `ha-manager status` lists `vm:110` as started on the preferred node.
- [ ] Node affinity rule visible in `ha-manager rules list`.
- [ ] A failover test was performed, timed and documented.
- [ ] Maintenance mode was enabled and disabled successfully.
- [ ] HA is armed (not disarmed) at the end of the chapter.
- [ ] Notifications alert you to fencing and recovery events.

## 42.14 Chapter summary

High Availability restarts important guests on a surviving node when a node fails. The CRM decides, the LRM on each node acts, and watchdog-based fencing (using `softdog` by default) guarantees a failed node is isolated before recovery. HA needs quorum and needs the guest's disks to be reachable on the target: either redundant shared storage or ZFS replication, whose schedule defines your recovery point objective. Proxmox VE 9 replaces HA groups with node and resource affinity rules; version 9.2 adds cluster-wide disarm and arm commands, and 9.3 adds node maintenance control in the GUI. HA reduces downtime from hardware failure but is not a backup and does not protect against site-wide disasters.

## 42.15 Review questions

1. What happens to a guest's memory contents when HA recovers it on another node?
2. Describe the roles of the CRM and the LRM.
3. What is fencing, and how does Proxmox VE achieve it by default?
4. Why might a perfectly healthy node reboot itself in an HA cluster?
5. What is a recovery point objective, and how does the replication schedule affect it?
6. What replaced HA groups in Proxmox VE 9, and what happens to existing groups on upgrade?
7. What is the difference between a node affinity rule and a resource affinity rule?
8. Why should you pull the power cable, rather than use a clean shutdown, to simulate a node failure?
9. When would you use `ha-manager crm-command disarm-ha`, and what must you remember afterwards?
10. Give two failures that HA does not protect against.
