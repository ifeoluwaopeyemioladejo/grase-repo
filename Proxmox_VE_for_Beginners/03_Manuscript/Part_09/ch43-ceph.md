# Chapter 43 — Introduction to Ceph {#ch43}

In Chapter 42 you saw that High Availability needs a guest's disks to be available on more than one node. ZFS replication solves that for small clusters, at the cost of losing a few minutes of data on failure. **Ceph** takes a different approach: it combines the disks of several nodes into one distributed storage system in which every write is stored on several nodes *before* it is acknowledged. If a node fails, nothing that was written is lost, and any surviving node can start the guest at once.

Proxmox VE integrates Ceph closely — you can install, configure and monitor it from the web interface. That makes it tempting to switch on. This chapter explains what Ceph is, how its parts fit together, what hardware and networking it genuinely requires, and why it is best treated as an **advanced, optional** technology for HT Lab. You will tour the installation wizard and the basic commands, ideally in the nested practice cluster from Chapter 41, but you will not move real HT Lab guests onto Ceph.

## 43.1 Learning objectives

By the end of this chapter you will be able to:

- explain what distributed, software-defined storage is and how Ceph differs from a NAS or ZFS;
- describe the roles of Ceph monitors (MON), managers (MGR), object storage daemons (OSD) and metadata servers (MDS);
- explain pools, replica `size` and `min_size`, placement groups (PGs) and the PG autoscaler;
- describe Ceph's network, hardware and failure-domain requirements;
- outline the Proxmox VE Ceph installation wizard and basic `pveceph` and `ceph` commands;
- decide whether Ceph is appropriate for a given organisation.

**Prerequisites:**

- A quorate cluster of three nodes (Chapter 41) — physical or nested.
- Understanding of HA and replication (Chapter 42).
- Understanding of storage types in Proxmox VE (Chapter 9) and ZFS (Chapter 11).

## 43.2 What distributed storage means

A NAS such as `nas01` is *centralised* storage: one box holds the data and serves it over the network. If that box fails, all storage is unavailable. ZFS on `pve01` is *local* storage: very reliable within the host, but only that host can use it directly.

**Ceph** is an open-source, **software-defined, distributed** storage system. Each node contributes its local disks; Ceph spreads data across all of them, keeps several copies (or erasure-coded fragments) on different nodes, and repairs itself automatically when a disk or node fails. To Proxmox VE, Ceph appears as:

- **RBD (RADOS Block Device)** — block storage for VM disks and container volumes. This is the most common use in Proxmox VE.
- **CephFS** — a distributed POSIX file system, which Proxmox VE can use for ISO images, templates and backups.

Underneath both is **RADOS** (Reliable Autonomic Distributed Object Store), Ceph's core object store. When several nodes both run guests *and* provide Ceph storage, the design is called **hyper-converged** — compute and storage on the same servers.

## 43.3 Ceph components

Figure 43.1 shows a small three-node Ceph cluster as used with Proxmox VE.

![Figure 43.1 — Ceph cluster: MON, MGR and OSDs on three nodes, pools with replication size 3, public and cluster networks](../../05_Diagrams/svg/d22-ceph-overview.svg){#fig-43-01}

### 43.3.1 Monitors (MON)

**Ceph Monitors** maintain the authoritative maps of the cluster: which OSDs exist and are up, how data is placed, and who may connect. Like corosync, monitors use **quorum** — a majority must agree. You therefore need an odd number, and **three monitors** (one per node) is the usual minimum for a small cluster. Monitors need fast, reliable local storage for their database but little else.

### 43.3.2 Managers (MGR)

**Ceph Managers** collect metrics, provide the dashboard-style status shown in Proxmox VE and run modules such as the PG autoscaler. Only one manager is active at a time; others are standbys. Running one manager per monitor node is a sensible default.

### 43.3.3 Object storage daemons (OSD)

An **OSD** is the process that stores data on one physical disk. Each disk you give to Ceph becomes one OSD. OSDs store data using the **BlueStore** back end, replicate data to each other, check it for consistency ("scrubbing") and rebalance when disks are added or lost. OSDs are where most CPU, memory and network resources go. By default each BlueStore OSD aims to use about 4 GiB of RAM for caching (the `osd_memory_target` setting), so a node with four OSDs needs roughly 16 GiB *just for Ceph* on top of its guests and the host.

### 43.3.4 Metadata servers (MDS) and CephFS

The **MDS** is needed only for CephFS. It stores the file-system metadata (directories, file names, permissions). If you use only RBD for VM disks, you do not need an MDS. Proxmox VE can create CephFS and its MDS from the GUI when you want a shared file system for ISOs and templates.

## 43.4 Pools, replicas and placement groups

### 43.4.1 Pools

A **pool** is a logical partition of the Ceph cluster with its own rules for replication. In Proxmox VE you typically create one RBD pool for VM and container disks, for example `vmpool`, and add it as a storage.

### 43.4.2 size and min_size

Every replicated pool has two crucial settings:

- **size** — how many copies of each object Ceph keeps. The default and recommendation is **3**.
- **min_size** — the minimum number of copies that must be available for Ceph to accept input/output (I/O). The default and recommendation is **2**.

With `size 3, min_size 2` and copies on three different nodes, one node can fail and data remains fully readable and writeable (two copies remain); Ceph then works to restore the third copy elsewhere if space allows. If a second node fails before recovery, the remaining single copy is still intact but I/O to affected data **pauses** until another copy is available — protecting you from writing data that exists in only one place.

::: warning
**Never reduce `size` to 2 and `min_size` to 1 to "save space".** With only one copy accepting writes, a single further disk failure can permanently lose data, and the Ceph and Proxmox documentation strongly advise against it. *Check first:* `ceph osd pool get vmpool size` and `min_size`. *Recovery:* if a pool was created with unsafe values, increase `size` and `min_size` (after confirming free capacity) and wait for Ceph to report `HEALTH_OK`.
:::

Usable capacity is roughly raw capacity divided by `size`. Three nodes each with 2 TB of OSDs (6 TB raw) give about 2 TB usable with `size 3` — and you should keep free space well above the "near full" warning threshold so that Ceph can recover after a failure. As a planning rule, do not plan to fill more than about 70–80% of usable capacity.

### 43.4.3 Placement groups and the autoscaler

Ceph does not track every object individually when deciding where it lives. Objects are hashed into **placement groups (PGs)**, and each PG is mapped to a set of OSDs by the **CRUSH** algorithm (Controlled Replication Under Scalable Hashing). Too few PGs give uneven data distribution; too many waste resources.

Choosing PG counts used to be a dark art. Modern Ceph includes the **PG autoscaler**, which adjusts PG numbers per pool automatically based on how much data the pool holds or is expected to hold. Proxmox VE enables it for new pools. For a beginner, the right advice is: leave the autoscaler on and, if you know a pool will hold most of the data, set its *target ratio* so the autoscaler can plan ahead.

## 43.5 Failure domains

A **failure domain** is a set of components that can fail together. CRUSH rules decide which failure domain copies must be separated across. The default rule for Proxmox VE replicated pools places each copy on a different **host**. That means:

- with three nodes and `size 3`, each node holds one copy of every object;
- losing one host loses one copy, which is tolerable;
- two OSDs on the *same* host failing never loses more than one copy of any object.

Larger organisations add racks, rooms or power feeds as failure domains. As with HA, three nodes in one rack on one power circuit still share the building, the switch and the power — Ceph protects against component failure, not site loss.

::: note
**Why three nodes is the minimum.** With `size 3` and host as the failure domain, Ceph needs at least three hosts to place three copies. With only three hosts, a failed host cannot be "re-replicated" elsewhere — the cluster runs degraded until the host returns. Many practitioners therefore recommend four or more nodes for production, so Ceph can heal itself after a host failure.
:::

## 43.6 Network requirements

Ceph moves a lot of data between nodes: every write is sent to three OSDs on three hosts, and recovery after a failure can copy terabytes. The network is often the deciding factor between a Ceph cluster that works well and one that is painfully slow.

- **Bandwidth:** a gigabit network is acceptable only for a tiny lab. The Proxmox documentation recommends at least **10 Gbit/s** for Ceph, and faster (25 Gbit/s and above) for all-flash clusters.
- **Separation:** Ceph distinguishes a **public network** (clients — here, the Proxmox VE nodes running guests — talk to MONs and OSDs) and an optional **cluster network** (OSD-to-OSD replication and recovery traffic). Separating them moves heavy replication traffic off the client path.
- **Keep corosync separate.** Ceph recovery traffic must never share the corosync link; a saturated link delays corosync tokens, which can break quorum and — with HA — fence nodes.
- **Redundancy:** bonded links to two switches remove the network as a single point of failure in production.

For an HT Lab example design, Ceph's public network could use 10.1.0.0/24 with a separate cluster network on 10.2.0.0/24, both on dedicated NICs, while corosync stays on `eno2` 10.0.0.0/24. Your real addressing will depend on how many network ports your nodes have.

## 43.7 Hardware requirements

| Component | Lab minimum | Production guidance |
|---|---|---|
| Nodes | 3 | 3 minimum; 4+ preferred for self-healing |
| Network | 1 GbE (slow, lab only) | 10 GbE or faster, redundant, separate Ceph and corosync |
| OSD disks | Any spare disk per node | Enterprise SSD/NVMe with power-loss protection (PLP) |
| RAM | 4 GB extra per node in nested lab | Host + guests + at least 8 GiB per OSD (recommended) + MON/MGR |
| CPU | 2 vCPUs per nested node | Sufficient cores for guests plus OSD processing |
| Disk controller | — | HBA or IT-mode controller; no hardware RAID beneath OSDs |

Table 43.1 — Ceph hardware guidance (summary; check current Proxmox recommendations)

**Why enterprise SSDs with power-loss protection?** Ceph frequently asks disks to confirm that data is safely on stable storage (synchronous writes). Consumer SSDs often perform poorly on these writes and may lose acknowledged data during a power cut. Enterprise SSDs with **power-loss protection (PLP)** have capacitors that let them flush their caches safely, and they handle sync writes far better. Hard disks work, but are slow for VM workloads.

**Why no RAID controller?** Ceph manages redundancy itself and needs direct control of each disk. A RAID controller hides disk failures and adds a second, conflicting layer of caching.

## 43.8 Ceph in Proxmox VE 9.3

Proxmox VE packages and tests Ceph releases in its own repositories. In Proxmox VE 9.3 the default and stable Ceph release is **Ceph Tentacle (20.2)**. The newer **Ceph Umbrella (21.2)** is supported as an opt-in choice since late 2026; Tentacle remains the default for new setups. Ceph has its own repositories with enterprise and no-subscription variants, just like Proxmox VE itself; the installation wizard configures them.

::: version
**Earlier versions.** Proxmox VE 9.0 shipped with Ceph Squid (19.2) as its default (Tentacle became the default during the 9.1 cycle), and Proxmox VE 8.x used Reef and Squid. Upgrading Ceph is a separate, documented procedure from upgrading Proxmox VE. Always read the official upgrade guide for the specific Ceph release pair before upgrading.
:::

### 43.8.1 Overview of the GUI installation wizard

In a test cluster (the nested lab is ideal, with an extra 32 GB virtual disk added to each nested node to act as an OSD), select a node and open **Ceph**. If Ceph is not installed, Proxmox VE offers to install it:

1. **Installation:** choose the Ceph version (Tentacle is the default) and the repository (enterprise or no-subscription), then let the wizard install packages.
2. **Configuration:** choose the **public network** and optionally a separate **cluster network**, and confirm the first monitor and manager on this node. Set the default replica numbers (leave 3/2).
3. Repeat the installation on the other nodes (configuration is shared via `/etc/pve/ceph.conf`).
4. Under **Ceph → Monitor**, create a monitor and manager on each of the other two nodes.
5. Under **Ceph → OSD**, click **Create: OSD** on each node and select the empty disk.
6. Under **Ceph → Pools**, create a pool (for example `vmpool`) with size 3, min size 2, PG autoscale on, and tick the option to **add it as a storage**.

::: {.screenshot id="fig-43-02"}
**Figure 43.2 —** Ceph installation wizard: version and repository selection.
*Capture:* Nested node → Ceph → Install Ceph. Show version selector (Tentacle) and repository choice.
:::

::: {.screenshot id="fig-43-03"}
**Figure 43.3 —** Ceph configuration step: public and cluster network selection.
*Capture:* Wizard configuration page with network fields and first monitor node.
:::

::: {.screenshot id="fig-43-04"}
**Figure 43.4 —** Ceph → OSD list showing three OSDs, one per node, up and in.
*Capture:* Nested cluster, OSD tree with host buckets.
:::

::: {.screenshot id="fig-43-05"}
**Figure 43.5 —** Ceph status dashboard showing HEALTH_OK, monitors, managers and PG states.
*Capture:* Datacenter or node → Ceph overview after pool creation.
:::

### 43.8.2 The CLI equivalents (overview)

The `pveceph` tool wraps common tasks; `ceph` is the native Ceph command. A typical sequence (illustrative — check `pveceph help` for current options) is:

```bash
# on every node: install Ceph packages
pveceph install --repository no-subscription

# on the first node: initial configuration with the public network
pveceph init --network 10.1.0.0/24 --cluster-network 10.2.0.0/24

# on each node: create a monitor and a manager
pveceph mon create
pveceph mgr create
```

::: warning
**Destructive operation: creating an OSD wipes the disk.** `pveceph osd create /dev/sdX` erases everything on the target disk. *Check first:* identify the disk with `lsblk -o NAME,SIZE,MODEL,SERIAL` and confirm it is the empty disk you added, not a disk in `tank` or the system disk. *Recovery:* there is none for the wiped data; restore from backup if you chose the wrong disk.
:::

```bash
# on each node: turn an empty disk into an OSD
pveceph osd create /dev/sdb

# once: create a replicated pool and add it as Proxmox VE storage
pveceph pool create vmpool --add_storages
```

Useful status commands:

```bash
ceph -s                # overall health, MON/MGR/OSD and PG summary
ceph health detail     # explanation of any warnings
ceph osd tree          # OSDs grouped by host, up/down and in/out
ceph df                # raw and per-pool usage
```

Example output of `ceph -s` (illustrative — your values will differ):

```text
  cluster:
    id:     3f0c9c2e-0000-0000-0000-000000000000
    health: HEALTH_OK

  services:
    mon: 3 daemons, quorum pve01,pve02,pve03
    mgr: pve01(active), standbys: pve02, pve03
    osd: 3 osds: 3 up, 3 in

  data:
    pools:   2 pools, 33 pgs
    usage:   1.2 GiB used, 95 GiB / 96 GiB avail
    pgs:     33 active+clean
```

The states to learn are **HEALTH_OK**, **HEALTH_WARN** (something needs attention, data usually safe) and **HEALTH_ERR** (act now). PGs should be `active+clean`; `degraded`, `undersized` or `recovering` appear during failures and recovery.

## 43.9 Operational complexity

Ceph is powerful, but it brings real ongoing work:

- **Monitoring** — you must watch health, capacity, slow operations and disk wear continuously and act on warnings.
- **Capacity planning** — a nearly full Ceph cluster can block writes. Expansion means adding disks or nodes and waiting for rebalancing.
- **Failures and recovery** — replacing a failed OSD is routine but must be done correctly (mark out, wait for recovery, destroy, replace, create).
- **Upgrades** — Ceph releases are upgraded on their own schedule and procedure.
- **Performance tuning** — small clusters can disappoint if hardware or networking is under-specified.
- **Skills** — someone in the organisation (or a support provider) must understand Ceph well enough to handle a bad day.

::: production
**Is Ceph right for you?** Ceph shines when you have three or more servers with fast networking and enterprise SSDs, need shared storage without a single point of failure, and have the skills or a support subscription to run it. For a small office with one or two servers, ZFS with replication and good backups is usually simpler, cheaper and easier to recover. For HT Lab, Ceph is a learning exercise in the nested cluster — not a production storage choice.
:::

## 43.10 Security and safety considerations

- Ceph clients authenticate using **cephx** keys; Proxmox VE manages these under `/etc/pve/priv/`. Protect node `root` access accordingly.
- Ceph traffic is not encrypted on the wire by default. Keep Ceph public and cluster networks on dedicated, trusted VLANs or switches.
- Never expose Ceph monitor or OSD ports outside the storage networks.
- Destroying OSDs, pools or monitors deletes data or reduces redundancy. Always check `ceph -s` shows `HEALTH_OK` before removing anything.
- Ceph is not a backup. Deleted or encrypted data is replicated three times, faithfully. Keep PBS backups (Chapter 32).

## 43.11 Common mistakes

- Running Ceph on a single shared 1 GbE network together with corosync.
- Using consumer SSDs without PLP and then suffering poor performance or data loss after power failure.
- Placing OSDs on top of hardware RAID volumes.
- Building Ceph with fewer than three nodes, or reducing `size`/`min_size` to make it "fit".
- Filling the cluster close to capacity, leaving no room to recover after a failure.
- Ignoring `HEALTH_WARN` messages for weeks.
- Treating replicas as backups.

## 43.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `HEALTH_WARN` with degraded PGs | OSD or host down | `ceph osd tree`; bring host/OSD back or replace disk; wait for recovery |
| Slow VM disk performance | 1 GbE network, consumer SSDs, HDDs | Upgrade network/disks; separate cluster network |
| Monitor out of quorum | Network or time sync problem | Check connectivity and `chronyc tracking` on all nodes |
| Writes blocked, "full" warnings | Cluster above full ratio | Delete unneeded data, add OSDs; never raise full ratios casually |
| OSD will not create | Disk has old partitions or is in use | Confirm the correct disk; wipe it with the GUI **Wipe Disk** action only after checking |
| Too many / too few PGs warning | Autoscaler off or targets unset | Enable autoscaler; set target ratio |

Table 43.2 — Ceph troubleshooting

## 43.13 Practical exercise (nested lab only)

1. Add a 32 GB empty disk to each nested node VM (141–143).
2. Install Ceph Tentacle on all three nodes using the wizard, with the public network on 10.99.0.0/24 (the nested lab has only one network; note in your documentation why this is not acceptable in production).
3. Create a monitor and manager on each node and one OSD per node.
4. Create the pool `vmpool` with size 3 / min_size 2 and add it as storage.
5. Create a small test VM on `vmpool` inside the nested cluster.
6. Stop one nested node and observe `ceph -s` (degraded PGs, I/O continuing). Start it again and watch recovery to `HEALTH_OK`.
7. Record your observations, including how long recovery took.

## 43.14 Verification checklist

- [ ] I can explain the roles of MON, MGR, OSD and MDS.
- [ ] I know why `size 3, min_size 2` is the safe default.
- [ ] I can state Ceph's minimum node count and network recommendations.
- [ ] (Nested lab) `ceph -s` shows `HEALTH_OK` with three MONs and three OSDs.
- [ ] (Nested lab) a node failure produced degraded but available data, followed by recovery.
- [ ] I have documented whether Ceph is appropriate for HT Lab and why.

## 43.15 Chapter summary

Ceph is distributed, self-healing storage that turns the disks of several nodes into shared block storage (RBD) and an optional file system (CephFS). Monitors hold the cluster maps using quorum; managers provide metrics and modules; OSDs store the data, one per disk; and MDS daemons serve CephFS. Replicated pools with `size 3, min_size 2` spread copies across hosts, and placement groups — managed by the autoscaler — decide where data lives. Ceph needs at least three nodes, fast and separate networks, enterprise SSDs with power-loss protection and no RAID controllers. Proxmox VE 9.3 ships Ceph Tentacle 20.2 as its default release and a clear GUI wizard. Ceph is excellent when properly resourced and operated, and an unnecessary risk when it is not.

## 43.16 Review questions

1. What is the difference between centralised, local and distributed storage?
2. What do Ceph monitors do, and why do you need an odd number of them?
3. What is an OSD, and how many OSDs does a node with four data disks typically run?
4. Explain `size` and `min_size` and what happens with `size 3, min_size 2` when one node fails.
5. What are placement groups, and what does the autoscaler do?
6. Why is the default failure domain "host", and what does it imply for a three-node cluster?
7. Why are enterprise SSDs with power-loss protection recommended for Ceph?
8. Why should Ceph traffic be separated from corosync traffic?
9. Which Ceph release is the default in Proxmox VE 9.3?
10. Give three reasons why a five-person office might choose ZFS replication instead of Ceph.
