# Chapter 41 — Introduction to Proxmox Clustering {#ch41}

So far, every guest in HT Lab has lived on a single Proxmox VE host, `pve01`. You can back it up, restore it and even migrate it to a new machine (Chapters 33 and 34), but there is always one box at the centre of everything. In this chapter you will learn how several Proxmox VE hosts — called **nodes** — can be joined into a **cluster** that is managed from one web interface, shares one configuration, and lets you move guests between nodes while they keep running.

You will study the pieces that make a cluster work: corosync, the cluster communication layer; quorum, the voting system that stops a cluster from tearing itself apart; and pmxcfs, the cluster file system behind `/etc/pve`. You will then choose between two optional build paths: a physical cluster of `pve01`, `pve02` and `pve03` with a dedicated cluster network on `eno2`, or an isolated three-node *nested* practice cluster that runs inside virtual machines on `pve01`. Either way, you will create a cluster called `htlab`, join nodes to it, check its health and learn the safe way to remove a node.

::: note
**This chapter is optional for single-host readers.** Nothing in later chapters requires a cluster. If you have only `pve01`, read the concepts, build the nested lab if you have spare memory, and skip the physical walkthrough.
:::

## 41.1 Learning objectives

By the end of this chapter you will be able to:

- explain what a Proxmox VE cluster is, and what it does and does not provide;
- describe the roles of corosync, Kronosnet, quorum and the Proxmox cluster file system (pmxcfs);
- calculate quorum for clusters of two, three, four and five nodes, and explain why two-node clusters need special planning;
- design a cluster network with a dedicated link and a redundant fallback link;
- create a cluster and join nodes using the web interface and the `pvecm` command;
- explain why a joining node must not contain guests and why node names and addresses must not change;
- add an external QDevice to provide a tie-breaking vote;
- remove a node safely with `pvecm delnode`;
- build an isolated three-node nested practice cluster and understand its limitations.

**Prerequisites:**

- A working `pve01` with up-to-date packages (Chapters 6–8).
- Comfort with Linux bridges and the `/etc/network/interfaces` file (Chapter 20).
- Understanding of backup and restore (Chapters 30–32) — you will take backups before every cluster change.
- For the physical path: `pve02` (192.168.10.11) and optionally `pve03` (192.168.10.13), freshly installed with Proxmox VE 9.3 and each with a second network interface `eno2`.
- For the nested path: about 12–16 GB of free RAM on `pve01` and the isolated bridge `vmbr1` (Chapter 20).

## 41.2 What a cluster is (and is not)

A Proxmox VE cluster is a group of nodes that agree to share one configuration. Once nodes are clustered:

- **One interface manages everything.** Log in to any node's web interface on port 8006 and you will see every node, guest and storage in the cluster in the resource tree.
- **Configuration is shared.** Guest configuration files, storage definitions, users, permissions, firewall rules and backup jobs are stored once and replicated to every node.
- **Guests can move.** You can migrate a virtual machine (VM) or container from one node to another, offline or — for VMs on suitable storage — while it keeps running.
- **Guest IDs are unique cluster-wide.** There can only be one guest 110 in the whole cluster.
- **The cluster becomes the foundation** for High Availability (Chapter 42), storage replication and Ceph (Chapter 43).

It is equally important to understand what a cluster does **not** do on its own:

- It does **not** make guests highly available. If a node fails, its guests stop until you act — unless you configure High Availability (HA).
- It does **not** share disks. Each node's `local-lvm` and `tank-zfs` storage is still local to that node. Live migration of guests on local storage has to copy the disks across the network.
- It does **not** replace backups. A mistake replicated to every node is still a mistake; ransomware that reaches `root` on one node can reach the cluster configuration.
- It does **not** combine CPU or RAM into one giant machine. A single VM still runs on a single node.

::: production
**Lab versus production.** In a business, the main reasons to cluster are central management, planned maintenance without downtime (migrate guests away, patch, reboot, migrate back) and, with HA, faster recovery from hardware failure. A cluster costs more hardware, more networking and more operational knowledge. Small organisations should justify it against simply buying a well-specified single server with excellent backups.
:::

## 41.3 Cluster architecture

Figure 41.1 shows the main building blocks of a three-node cluster.

![Figure 41.1 — Three-node cluster with corosync links, votes and quorum, plus a two-node + QDevice variant](../../05_Diagrams/svg/d18-cluster-quorum.svg){#fig-41-01}

### 41.3.1 Nodes

Each node is a complete, independent Proxmox VE installation with its own kernel, its own local storage and its own web interface. Nodes are identified by their **hostname** (for example `pve02`) and by a numeric **node ID** that corosync assigns when the node joins. The cluster has a **cluster name** (we will use `htlab`), which is fixed once created.

Proxmox VE supports clusters well beyond the size of any small business; the practical limit depends on the network and is discussed in the official Cluster Manager documentation. For HT Lab, two or three nodes are enough to learn every concept.

### 41.3.2 Corosync and Kronosnet

**Corosync** is the open-source group communication engine that nodes use to know who is alive and to deliver cluster messages in a guaranteed order. Proxmox VE uses corosync version 3, which sends its traffic through the **Kronosnet** (knet) transport. Kronosnet supports several independent network **links** per node and fails over between them automatically, which is how a cluster can survive the loss of one network path.

Corosync is not heavy on bandwidth, but it is **very sensitive to latency and jitter**. Every node sends regular "I am alive" tokens; if a token does not come back in time, the cluster assumes something is wrong and may reconfigure membership. The Proxmox VE administration guide requires a reliable network with latencies **under 5 milliseconds** (LAN performance) between all nodes; above around 10 ms, operation becomes unlikely with more than three nodes. In practice, well-run clusters see far less (often below 1 ms). This is why:

- stretching a cluster between two buildings over a slow or shared link is a bad idea;
- corosync should **not** share a busy link with backups, storage traffic or live migration, which can saturate the link and delay tokens;
- corosync over Wi-Fi or a VPN across the internet is not supported for production.

Corosync uses UDP ports in the 5405–5412 range. If you run the Proxmox VE firewall (Chapter 22), the default cluster rules allow this traffic between nodes; any external firewall between nodes must allow it too.

### 41.3.3 Quorum

**Quorum** is the rule that a group of nodes may only make changes if it holds a **majority of the votes**. Each node normally has one vote. A partition of the cluster that holds more than half of the total votes is **quorate** and continues to work normally. A partition without a majority becomes read-only for cluster configuration: you cannot start guests that are not already running, change configuration or create guests there.

Why so strict? Imagine the network between two halves of a cluster fails. Each half can still see itself but not the other. Without quorum, each half might decide the other has died and start the same guests — two copies of `ct-db01` writing to the same database files would corrupt them. This situation is called **split brain**. Requiring a majority guarantees that at most one side can act.

The formula is simple: with *N* total votes, quorum is ⌊N/2⌋ + 1 (half the votes, rounded down, plus one).

| Nodes (votes) | Votes needed for quorum | Node failures tolerated |
|---|---|---|
| 1 | 1 | 0 |
| 2 | 2 | 0 |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | 2 |
| 2 + QDevice (3 votes) | 2 | 1 |

Table 41.1 — Quorum maths for small clusters

Notice two things in Table 41.1. First, a **two-node cluster tolerates no failures**: if either node goes down, the survivor holds one vote out of two, which is not a majority, so it loses quorum. Second, **adding a fourth node does not improve failure tolerance** over three — you still survive only one failure. Odd numbers of votes are more efficient, which is why three nodes is the usual starting point.

::: warning
**Never "fix" quorum by giving a node extra votes or by permanently lowering expected votes.** Commands such as `pvecm expected 1` exist for supervised emergency recovery only (Section 41.10). Used casually, they disable the protection against split brain. If you lower expected votes on both halves of a partitioned cluster, both may write configuration and you will have to reconcile the damage by hand.
:::

### 41.3.4 Two-node clusters and the QDevice

Many small offices start with exactly two servers. A plain two-node cluster is still useful for central management and migration, but whenever one node is off — even for a planned reboot — the other loses quorum and you cannot start or change guests on it.

The supported solution is a **QDevice** (quorum device): a small external machine that runs the `corosync-qnetd` daemon and gives the cluster one extra vote. With two nodes plus a QDevice there are three votes; quorum is two; and either node can fail while the survivor plus the QDevice remain quorate.

The QDevice:

- runs on a separate host — a small Debian machine, a Raspberry Pi-class device or a VM on *another* system (never a guest on the cluster it arbitrates, because it would vanish with the node that hosts it);
- does **not** need to run Proxmox VE and does not store guests;
- communicates over TCP (port 5403 by default) and, unlike corosync, is not bound by the low-latency requirement — it can even run outside the cluster's LAN, although a reliable connection is still wise;
- is mainly recommended for clusters with an **even** number of nodes. The Proxmox documentation advises against a QDevice on odd-numbered clusters unless you fully understand the trade-offs, because in that configuration the QDevice's vote behaviour can make the cluster less, not more, tolerant in some failure combinations.

In HT Lab the `pve03` position (192.168.10.13) doubles as the QDevice host if you have only two full Proxmox VE nodes.

### 41.3.5 pmxcfs — the shared configuration under /etc/pve

The **Proxmox Cluster File System (pmxcfs)** is a small, database-backed file system mounted at `/etc/pve` on every node. It is provided by the `pve-cluster` service and stores its data in an SQLite database at `/var/lib/pve-cluster/config.db`. Corosync replicates every change to all nodes in real time.

Important files you will recognise:

| Path under /etc/pve | Contents |
|---|---|
| `corosync.conf` | Cluster membership and corosync links |
| `storage.cfg` | Storage definitions (shared cluster-wide) |
| `user.cfg` | Users, groups, roles and permissions |
| `nodes/<node>/qemu-server/` | VM configuration files for that node |
| `nodes/<node>/lxc/` | Container configuration files for that node |
| `firewall/cluster.fw` | Cluster-wide firewall rules |
| `jobs.cfg`, `replication.cfg` | Backup and replication jobs |

Table 41.2 — Key files in the cluster file system

Two consequences matter for administrators. First, when a node loses quorum, `/etc/pve` becomes **read-only** on that node — this is quorum protection in action. Second, pmxcfs is designed for small configuration files; it is not a place to store ISO images or backups.

::: tip
"Which node is a VM on?" is answered by the directory its configuration file sits in. Migration literally moves `/etc/pve/nodes/pve01/qemu-server/110.conf` to `/etc/pve/nodes/pve02/qemu-server/110.conf` (along with the disks). Never move these files by hand while a guest is running.
:::

### 41.3.6 Migration

With a cluster you can move guests between nodes:

- **Offline migration** — the guest is stopped, its disks and configuration are moved, and it is started on the target.
- **Online (live) migration of VMs** — the VM keeps running while its memory (and, for local disks, its disk contents) is copied to the target; at the end it is paused for a very short moment and resumed on the target. On shared storage only memory needs copying, which is fast. On local storage the whole disk is copied, which can take a long time and needs matching storage on the target.
- **Containers** cannot be live-migrated. They use **restart migration**: the container is stopped, moved and started again, causing a short outage.

Live migration requires compatible CPUs. If your nodes have different CPU generations, set the VM's CPU type to a common baseline model (for example one of the `x86-64-v2-AES` or `x86-64-v3` models discussed in Chapter 13) rather than `host`.

## 41.4 Planning the cluster network

The HT Lab cluster design uses two corosync links:

| Link | Network | Interface | pve01 | pve02 | pve03 |
|---|---|---|---|---|---|
| link0 (primary) | 10.0.0.0/24 dedicated | `eno2` | 10.0.0.10 | 10.0.0.11 | 10.0.0.13 |
| link1 (fallback) | 192.168.10.0/24 management | `vmbr0` on `eno1` | 192.168.10.10 | 192.168.10.11 | 192.168.10.13 |

Table 41.3 — HT Lab corosync links

The dedicated link0 carries only corosync, so backups or migrations on the management network cannot delay cluster tokens. Link1 is a **redundant** path: if the `eno2` switch or cable fails, Kronosnet switches to link1 automatically. Corosync supports up to eight links. Note that a single bonded interface counts as one link from corosync's point of view; separate links on separate physical paths give better protection.

For a three-node lab, `eno2` can connect to a small dedicated unmanaged gigabit switch, or to a separate VLAN on `switch01`. Bandwidth needs are tiny; reliability and low latency matter.

Configure `eno2` on each node before creating the cluster. On `pve02`, for example, add this stanza to `/etc/network/interfaces` (or use **System → Network → Create → Linux Bridge/Network Device** in the GUI):

```ini
# Dedicated corosync link (link0) - no gateway on this network
auto eno2
iface eno2 inet static
        address 10.0.0.11/24
```

Apply with `ifreload -a` and check from each node that the others answer:

```bash
ping -c 3 10.0.0.10
ping -c 3 10.0.0.13
```

::: warning
**Network changes can cut you off.** Edit only the new `eno2` stanza; do not touch `vmbr0`, which carries the management IP. Check first with `ip -br addr` that `eno2` is the second, unused port. If you lose access, use the physical console to restore `/etc/network/interfaces` from the copy you made beforehand (`cp /etc/network/interfaces /root/interfaces.bak`).
:::

### 41.4.1 Name resolution and fixed addresses

Every node must be able to resolve every other node's hostname, and these names and IP addresses **must not change after the cluster is formed**. Corosync membership, SSH host keys, certificates and the node directories under `/etc/pve/nodes/` all depend on them. Changing a node's hostname or cluster IP afterwards is possible only with a careful manual procedure; the realistic approach is to remove the node, reinstall it and join it again.

Add all nodes to `/etc/hosts` on each node (keep the line for the node itself that the installer created):

```text
192.168.10.10 pve01.htlab.internal pve01
192.168.10.11 pve02.htlab.internal pve02
192.168.10.13 pve03.htlab.internal pve03
```

Also make sure that time is synchronised on all nodes (Proxmox VE uses `chrony` by default) — clock drift causes certificate and log confusion.

## 41.5 Preparing nodes to join

Before a node joins an existing cluster, check the following:

1. **Same major version.** All nodes should run Proxmox VE 9.3 with current updates. Mixed versions are supported only temporarily during upgrades.
2. **No guests on the joining node.** A joining node must be empty of VMs and containers. When it joins, its own `/etc/pve` is replaced by the cluster's copy; any local guest configuration would be lost or would clash with an existing guest ID. HT Lab already uses IDs 100, 101, 110, 200–203 and 9000 on `pve01` — a fresh `pve02` that had its own test VM 100 would conflict. If a node has guests you want to keep, **back them up** (Chapter 30), delete them, join the cluster, then restore them with new unused IDs.
3. **Storage IDs do not clash.** The joining node adopts the cluster's `storage.cfg`. Local storage on the new node that is not in the cluster configuration must be re-added afterwards (and you may need to restrict a storage to certain nodes using the **Nodes** field in the storage dialog).
4. **Hostname and IPs final.** As discussed above.
5. **Reachable on both links.** Ping tests succeed on 10.0.0.0/24 and 192.168.10.0/24.
6. **Root login available.** Joining needs the `root@pam` password of an existing cluster node (or its API token fingerprint) for the initial exchange.

The first node — the one you create the cluster on — *may* already have guests. That is why HT Lab creates the cluster on `pve01`, which already hosts everything, and joins the empty `pve02` and `pve03`.

::: warning
**Back up before any cluster change.** Creating or joining a cluster rewrites `/etc/pve`. Before you begin, confirm last night's backup of all guests to `pbs01-store1` succeeded (**Datacenter → Backup**, or the task log), and copy the node configuration: `tar czf /root/pve-etc-$(date +%F).tgz /etc/pve /etc/network/interfaces /etc/hosts`. Recovery from a failed join is usually "reinstall the joining node and try again", which is painless only if it held nothing.
:::

## 41.6 Creating the cluster — GUI

On `pve01`:

1. Open **Datacenter → Cluster** and click **Create Cluster**.
2. Enter the **Cluster Name** `htlab`. Choose carefully: it cannot be changed later.
3. Under **Cluster Network**, set **Link 0** to `10.0.0.10` (the `eno2` address). Click **Add** to create **Link 1** and choose `192.168.10.10`.
4. Click **Create** and watch the task log until it reports success.

::: {.screenshot id="fig-41-02"}
**Figure 41.2 —** Create Cluster dialog on pve01 with two corosync links.
*Capture:* Datacenter → Cluster → Create Cluster. Name `htlab`, Link 0 = 10.0.0.10, Link 1 = 192.168.10.10. No other nodes yet.
:::

Then click **Join Information** and **Copy Information**. This encoded block contains the cluster's address, its certificate fingerprint and link details. You will paste it into each joining node.

::: {.screenshot id="fig-41-03"}
**Figure 41.3 —** Cluster Join Information dialog showing the encoded join string.
*Capture:* Datacenter → Cluster → Join Information on pve01. Blur the fingerprint if desired.
:::

## 41.7 Joining nodes — GUI

On `pve02` (logged in to *its own* web interface at `https://192.168.10.11:8006`):

1. Open **Datacenter → Cluster → Join Cluster**.
2. Paste the join information. The peer address and fingerprint fill in automatically.
3. Enter the `root@pam` **Password** of `pve01`.
4. Set this node's links: **Link 0** = `10.0.0.11`, **Link 1** = `192.168.10.11`.
5. Click **Join 'htlab'**.

::: {.screenshot id="fig-41-04"}
**Figure 41.4 —** Join Cluster dialog on pve02 with pasted information and both links set.
*Capture:* pve02 Datacenter → Cluster → Join Cluster. Password field empty in the capture.
:::

During the join, the node's certificates are regenerated and its web interface restarts. Your browser session to `pve02` will drop — this is expected. Reload the page after a minute, or simply refresh the `pve01` interface: `pve02` now appears in the resource tree. Repeat for `pve03` with `10.0.0.13` and `192.168.10.13`.

::: {.screenshot id="fig-41-05"}
**Figure 41.5 —** Datacenter → Cluster view listing pve01, pve02 and pve03 with their link addresses.
*Capture:* Cluster Nodes panel after all three joined; resource tree on the left showing three nodes.
:::

## 41.8 Creating and joining — CLI

The same operations from the shell use `pvecm` (Proxmox VE Cluster Manager). On `pve01`:

```bash
pvecm create htlab --link0 10.0.0.10 --link1 192.168.10.10
```

On `pve02`, run the join command, giving the address of an **existing** cluster node first and this node's own link addresses as options:

```bash
pvecm add 10.0.0.10 --link0 10.0.0.11 --link1 192.168.10.11
```

You will be asked for the `root@pam` password of `pve01` and to confirm its certificate fingerprint. Compare the fingerprint with the one shown in **Datacenter → Cluster → Join Information** before typing `yes`. Repeat on `pve03`:

```bash
pvecm add 10.0.0.10 --link0 10.0.0.13 --link1 192.168.10.13
```

### 41.8.1 Checking cluster health

```bash
pvecm status
```

Example output (illustrative — your values will differ):

```text
Cluster information
-------------------
Name:             htlab
Config Version:   3
Transport:        knet
Secure auth:      on

Quorum information
------------------
Date:             Fri Dec  4 10:15:02 2026
Quorum provider:  corosync_votequorum
Nodes:            3
Node ID:          0x00000001
Ring ID:          1.d
Quorate:          Yes

Votequorum information
----------------------
Expected votes:   3
Highest expected: 3
Total votes:      3
Quorum:           2
Flags:            Quorate

Membership information
----------------------
    Nodeid      Votes Name
0x00000001          1 10.0.0.10 (local)
0x00000002          1 10.0.0.11
0x00000003          1 10.0.0.13
```

The lines to read first are **Quorate: Yes**, **Total votes** and **Quorum**. `pvecm nodes` gives a shorter membership list:

```bash
pvecm nodes
```

To check the state of each corosync link, use:

```bash
corosync-cfgtool -s
```

Each link to each peer should report as connected. If link0 shows a problem while link1 is fine, the cluster still works — but you have lost your redundancy and should fix `eno2` promptly.

You can view the generated configuration with `cat /etc/pve/corosync.conf`. Do not edit it casually: the documented procedure is to edit a copy, increase `config_version`, and move it into place, because a syntax error can break communication for the whole cluster.

### 41.8.2 Testing migration

With nodes joined, try moving a non-critical guest. In the GUI, right-click `vm-debian01` (100) and choose **Migrate**, select `pve02` as the target, tick online mode if offered, and start. From the CLI:

```bash
qm migrate 100 pve02 --online --with-local-disks
pct migrate 200 pve02 --restart
```

`--with-local-disks` is needed when the VM's disk is on `local-lvm` or `tank-zfs`, which exist only on `pve01`; the target must have a storage with the same ID or you must choose a target storage (`--targetstorage`). Migrate the guests back to `pve01` afterwards, since the rest of the book assumes they live there.

::: {.screenshot id="fig-41-06"}
**Figure 41.6 —** Migrate dialog for VM 100 with target node pve02 and online mode.
*Capture:* Right-click VM 100 → Migrate. Show Target node, Mode, and local-disk notice.
:::

## 41.9 Adding a QDevice (two-node clusters)

If you have only `pve01` and `pve02`, use a small Debian 13 machine at 192.168.10.13 as the QDevice host.

On the **external QDevice host**:

```bash
apt update
apt install corosync-qnetd
```

On **every cluster node**:

```bash
apt install corosync-qdevice
```

Then, on **one** cluster node:

```bash
pvecm qdevice setup 192.168.10.13
```

The command uses SSH to copy certificates to the QDevice host (it will ask for that host's root password, so root SSH login must be temporarily allowed there), configures the corosync-qdevice service on each node and adds the extra vote. Afterwards, `pvecm status` should show **Total votes: 3** and a `Qdevice` entry in the membership list.

::: warning
**Changing quorum configuration.** Adding or removing a QDevice changes the vote count for the whole cluster. Check `pvecm status` shows the cluster quorate and both nodes online before you start. If setup fails part-way, `pvecm qdevice remove` reverts the configuration; then fix the cause (usually SSH access or a firewall blocking TCP 5403 on the QDevice host) and try again. Disable root SSH password login on the QDevice host again afterwards.
:::

## 41.10 Removing a node safely

Removing a node is a destructive cluster operation and must follow a strict order.

::: warning
**Destructive operation: `pvecm delnode`.** This permanently removes a node from cluster membership. A removed node must **never** come back online on the cluster network with its old configuration, or it can confuse corosync and damage the cluster.

*Check first:* migrate or back up and remove every guest on the node; confirm with `pvecm status` that the remaining nodes will still be quorate without it; remove the node from any HA rules, replication jobs and storage node restrictions.

*Recovery:* there is no "undo". If you removed the wrong node, reinstall it and join it again as a new node; restore its guests from backup.
:::

The procedure for removing `pve03`:

1. Migrate all guests off `pve03`, and delete any replication jobs that target it.
2. On `pve03`, note its node ID with `pvecm nodes`, then **power it off**. Do not just stop services.
3. On a remaining node (for example `pve01`), run:

```bash
pvecm delnode pve03
```

4. Check `pvecm status`; expected votes should drop to 2 (or 3 with a QDevice).
5. The directory `/etc/pve/nodes/pve03` may remain; once you are sure you do not need anything in it, you may delete it.
6. Before reusing `pve03`'s hardware, **reinstall** Proxmox VE on it. Do not boot the old installation on the same network.

## 41.11 Optional: an isolated three-node nested practice cluster

If you do not have spare hardware, you can practise everything in this chapter with three Proxmox VE installations running as VMs on `pve01`. This is called **nested virtualisation**: a hypervisor running inside a guest of another hypervisor.

### 41.11.1 Nested virtualisation limitations

Be clear about what a nested lab can and cannot teach:

- **Performance is poor.** Guests inside nested nodes run noticeably slower, and live migration inside the nested cluster is slow.
- **All "nodes" share one physical machine.** Failure tests are simulations: powering off a nested node is a realistic test of quorum and HA, but nothing about it tells you how real hardware, real switches or real power supplies behave.
- **Network timing is artificial.** Latency between nested nodes is near zero, so you cannot learn about corosync problems caused by real congestion.
- **Watchdog fencing is simulated.** The software watchdog used by HA (Chapter 42) works inside VMs, but it is not representative of hardware watchdog behaviour.
- **It is not supported for production.** Nested clusters are for learning only.

### 41.11.2 Building the nested lab

The nested lab runs on the isolated bridge `vmbr1` (10.99.0.0/24, no physical port), so its nodes can never interfere with your real HT Lab. Because they are isolated, they cannot reach the internet for updates; that is acceptable for practice.

| VM ID | VM name | Hostname inside | Address on vmbr1 |
|---|---|---|---|
| 141 | pve01-nested | pve01.nested.htlab.internal | 10.99.0.10/24 |
| 142 | pve02-nested | pve02.nested.htlab.internal | 10.99.0.11/24 |
| 143 | pve03-nested | pve03.nested.htlab.internal | 10.99.0.13/24 |

Table 41.4 — Nested practice cluster (separate domain, isolated bridge)

Using the same short hostnames as the real nodes lets you rehearse the exact commands, while the separate domain and isolated bridge keep them apart.

1. **Check nested virtualisation is enabled on pve01.** For Intel CPUs:

```bash
cat /sys/module/kvm_intel/parameters/nested
```

For AMD, check `/sys/module/kvm_amd/parameters/nested`. `Y` or `1` means enabled. On current kernels it is normally enabled by default; if not, consult the official "Nested Virtualization" wiki page before changing module options.

2. **Create three VMs** from the Proxmox VE 9.3 ISO (Chapter 13 process): 2 vCPUs, 4 GB RAM, 32 GB disk on `local-lvm`, network on `vmbr1`, and **CPU type `host`** so the virtualisation extensions are passed through. From the CLI you could set the CPU type afterwards with:

```bash
qm set 141 --cpu host
```

3. **Install Proxmox VE** in each VM with the hostname and static address from Table 41.4, gateway left as 10.99.0.1 (it will not exist; that is fine) and DNS 10.99.0.1.
4. **Reach the nested web interfaces.** Because `vmbr1` is isolated, use a small management VM on `vmbr1` with a desktop browser, or temporarily add a second NIC on `vmbr0` to *one* nested node for management. Keep corosync on `vmbr1` only.
5. **Create the cluster** on the nested `pve01` with a single link (`pvecm create htlab-nested --link0 10.99.0.10`) and join the other two with `pvecm add 10.99.0.10 --link0 10.99.0.11` and `--link0 10.99.0.13`.

::: {.screenshot id="fig-41-07"}
**Figure 41.7 —** pve01 resource tree showing nested node VMs 141–143 attached to vmbr1.
*Capture:* Real pve01 GUI; VM 141 Hardware tab showing CPU type host and net0 on vmbr1.
:::

Now experiment: shut down one nested node and watch `pvecm status` on another (still quorate); shut down a second and watch the survivor lose quorum and `/etc/pve` become read-only (try `touch /etc/pve/test` — it fails). Start the nodes again and watch quorum return.

## 41.12 Limitations and design considerations

- **Clusters are not for distance.** Do not stretch a corosync cluster across sites connected by the internet. For multi-site setups, use separate clusters and replicate backups between them (for example with Proxmox Backup Server sync jobs, Chapter 32), or investigate Proxmox Datacenter Manager for central management of separate clusters.
- **Local storage limits migration speed** and rules out automatic HA recovery unless you add replication or shared storage (Chapters 42–43).
- **Every node must be maintained.** Updates must be applied to all nodes, one at a time, keeping versions consistent.
- **Cluster size changes quorum.** Removing or adding a node changes how many failures you can survive. Re-check Table 41.1 before each change.
- **Mixed hardware complicates live migration** because of CPU feature differences.

## 41.13 Security and safety considerations

- Corosync traffic is authenticated and encrypted with a cluster key (`/etc/corosync/authkey`), but the dedicated cluster network should still be isolated from untrusted devices.
- A cluster shares `root` trust: nodes exchange SSH keys and certificates. Compromise of one node's `root` account is effectively compromise of the cluster. Protect every node equally (Chapter 37).
- Never expose port 8006 or corosync ports to the internet. Administer the cluster over the WireGuard VPN (Chapter 23).
- Keep the `root@pam` password strong and known only to administrators; it is needed for joins and emergencies. Day-to-day work should use `htadmin@pve` with appropriate permissions.
- Document the cluster: names, IDs, links, QDevice host and the date each node joined.

## 41.14 Common mistakes

- Joining a node that still has guests, causing ID clashes or lost configuration.
- Changing a node's hostname or IP after clustering.
- Running corosync only over the busy management network shared with backups.
- Building a two-node cluster without a QDevice and being surprised that one node cannot start guests while the other is down.
- Running the QDevice as a VM *inside* the cluster it is meant to arbitrate.
- Using `pvecm expected 1` as a "fix" and leaving it that way.
- Booting a removed node again on the same network.
- Assuming a cluster equals High Availability.

## 41.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Join fails with certificate or authentication error | Wrong password, fingerprint mismatch, time out of sync | Check `root@pam` password; compare fingerprint; verify `chronyc tracking` on both nodes |
| Join refused because node has guests | Guests or configuration exist on the joining node | Back up, remove guests, retry; restore with free IDs afterwards |
| `pvecm status` shows **Quorate: No** | Too many nodes down or network partition | Check links with `corosync-cfgtool -s`, cables, switch; bring nodes back rather than lowering votes |
| `/etc/pve` read-only, "permission denied" on edits | Node has lost quorum | Restore connectivity; emergency only: `pvecm expected 1` on a single isolated node, then revert |
| Nodes flap in and out of the cluster | Latency or congestion on corosync link | Move corosync to the dedicated `eno2` link; separate backup/migration traffic |
| QDevice vote missing | Firewall blocks TCP 5403; `corosync-qdevice` not running | Open port on QDevice host; `systemctl status corosync-qdevice` on nodes |
| Live migration fails on CPU features | CPU type `host` on different CPU generations | Use a common baseline CPU model for the VM |

Table 41.5 — Cluster troubleshooting

Useful logs: `journalctl -u corosync -u pve-cluster --since "1 hour ago"`.

::: warning
**Emergency quorum override.** `pvecm expected 1` tells a node that one vote is enough. Use it only when you are certain the other nodes are powered off and will not return unexpectedly (for example, a single surviving node after hardware failure, to start critical guests from backup). Check first with `pvecm status` and physically confirm the other nodes are off. When they return, reboot the overridden node or restore expected votes to normal so the cluster recalculates quorum.
:::

## 41.16 Practical exercise

Choose the physical path (`pve01` + `pve02` [+ `pve03` or QDevice]) or the nested path (VMs 141–143):

1. Record each node's hostname, management IP, cluster link IPs and planned node order in your HT Lab documentation.
2. Back up all guests and archive `/etc/pve` on `pve01`.
3. Configure `eno2` (physical path) and test pings on both links.
4. Create the cluster `htlab` on `pve01` with two links.
5. Join the remaining nodes, one GUI and one CLI.
6. Run `pvecm status`, `pvecm nodes` and `corosync-cfgtool -s` and record the vote and quorum numbers.
7. Migrate `ct-debian01` (200) to another node and back. Note the downtime.
8. In the nested lab only: power off nodes one by one and record when quorum is lost.

## 41.17 Verification checklist

- [ ] All nodes resolve each other's names and ping on both corosync links.
- [ ] `pvecm status` shows **Quorate: Yes** and the expected vote total.
- [ ] `corosync-cfgtool -s` shows all links connected.
- [ ] The cluster name and node list are recorded in HT Lab documentation.
- [ ] A test guest migrated successfully and was moved back.
- [ ] Two-node clusters have a working QDevice on an external host.
- [ ] Guests are back on `pve01` and nightly backups still succeed.

## 41.18 Chapter summary

A Proxmox VE cluster joins independent nodes into one managed system with a shared configuration in `/etc/pve`, maintained by pmxcfs and replicated over corosync. Corosync needs a reliable, low-latency network, ideally a dedicated link with a redundant fallback. Quorum — a strict majority of votes — protects against split brain; three nodes tolerate one failure, while two nodes tolerate none without a QDevice. Joining nodes must be empty, and node names and addresses must stay fixed. Removing a node is permanent and must be planned. A nested lab is excellent for learning but tells you nothing about real hardware failures. Most importantly, a cluster alone is not High Availability — which is the subject of Chapter 42.

## 41.19 Review questions

1. List three things a Proxmox VE cluster provides and two things it does not provide on its own.
2. What is quorum, and why does a cluster partition without quorum refuse to change configuration?
3. Calculate the quorum and the number of tolerated node failures for a five-node cluster.
4. Why does a two-node cluster need special planning, and how does a QDevice help?
5. Why should corosync have a dedicated network link, and what does a second link provide?
6. Why must a node be empty of guests before it joins a cluster?
7. What is pmxcfs, where is it mounted, and what happens to it when a node loses quorum?
8. Describe the correct order of steps to remove a node with `pvecm delnode`.
9. Give three limitations of a nested practice cluster.
10. When is `pvecm expected 1` appropriate, and what are the risks?
