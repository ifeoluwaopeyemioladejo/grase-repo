# Chapter 36 — Resource Planning and Performance {#ch36}

HT Lab has grown one guest at a time. In Chapter 13 you gave `vm-debian01` two virtual processors and 2 GB of memory because that seemed reasonable; in Chapter 14 the Windows 11 virtual machine took four processors and 8 GB; by Chapter 29 the host was running seven guests and a ZFS pool. At no point did you stop and ask whether `pve01` as a whole had the capacity for all of them at once, or what would happen if every guest got busy at the same moment.

This chapter answers those questions. You will learn how Proxmox Virtual Environment (Proxmox VE) shares the four main resources — processor time, memory, storage input/output and network bandwidth — between guests, how to recognise when one of them is under strain, and which settings genuinely help. You will then audit HT Lab's current allocation and work through three planning examples that size a host for 10, 20 and 30 mixed workloads.

The aim is not to squeeze the last percentage of speed out of the hardware. It is to make deliberate, explainable decisions, so that the server behaves predictably under load and you know in advance when it will need more hardware.

## 36.1 Learning objectives

By the end of this chapter you will be able to:

- Explain the difference between physical cores, hardware threads and virtual CPUs (vCPUs), and why a vCPU is not a dedicated core.
- Choose sensible CPU overcommit ratios and VM CPU types, and explain the trade-offs.
- Describe how memory ballooning, Kernel Samepage Merging (KSM), swap and the ZFS Adaptive Replacement Cache (ARC) affect available memory.
- Compare the typical performance characteristics of hard disk drives, SATA solid-state drives and NVMe drives, and choose disk cache modes and IO threads appropriately.
- Recognise CPU, memory and IO contention using steal time and the pressure stall information shown in Proxmox VE 9 graphs.
- Use CPU limits, CPU units and container resource limits to protect important guests.
- Size a Proxmox VE host from workload requirements, including headroom.

Prerequisites:

- A working `pve01` with the HT Lab guests from Parts Four to Six (Chapters 13–29).
- The ZFS pool `tank` and storage `tank-zfs` from Chapter 11.
- Familiarity with the guest Hardware and Resources tabs (Chapters 13, 15 and 17).
- Chapter 3, where you first met these ideas while choosing hardware.

## 36.2 How Proxmox VE shares resources

Every guest on `pve01` believes it has its own processors, memory, disks and network cards. In reality, all of them share one physical machine. The Linux kernel underneath Proxmox VE decides, thousands of times per second, which guest gets to use which physical resource next.

For virtual machines (VMs), each guest runs as a QEMU process on the host, and each of its virtual processors is a thread inside that process. The Linux scheduler treats those threads much like any other program's threads. For Linux Containers (LXC), the container's processes run directly on the host kernel, grouped into a control group (cgroup) that the kernel uses to account for and limit their usage. In both cases, the host kernel is the referee.

Figure 36.1 shows the big picture for HT Lab: a pool of physical cores and threads feeding a scheduler that services the vCPUs of several guests, and a block of physical memory divided between the host's own needs, the ZFS cache and the guests.

![Figure 36.1 — How pve01's physical CPU and memory are shared between guests](../../05_Diagrams/svg/d08-cpu-memory-allocation.svg){#fig-36-01}

The important consequence is that **allocation is not reservation**. Giving a VM four vCPUs does not set aside four cores for it; it allows the VM to *ask* for up to four cores' worth of time at once. Giving a VM 8 GB of memory, on the other hand, usually does mean the host must be able to supply that memory when the guest touches it. CPU is easy to share; memory is much less forgiving.

## 36.3 Processor resources

### 36.3.1 Cores, threads and vCPUs

A modern processor package (a *socket*) contains several **physical cores**, each able to run instructions independently. Many processors also support **simultaneous multithreading** (SMT), which Intel markets as Hyper-Threading: each core presents two **hardware threads** to the operating system. The two threads share the core's execution units, so a second thread typically adds a useful but modest amount of extra throughput — not a second core's worth. Treat an 8-core, 16-thread processor as "8 cores plus a bonus", not as 16 cores.

The Proxmox VE node Summary page reports the processor model, the number of sockets and the total number of logical CPUs (threads). A **virtual CPU (vCPU)** is what a guest sees as one processor. In the VM Hardware tab you set *Sockets* and *Cores*; the number of vCPUs is sockets × cores. For containers, the Resources tab offers a *Cores* value that limits how many host CPUs the container may use at once.

::: note
**A vCPU is not a dedicated core.** The host scheduler places each vCPU thread on whichever physical thread is free. If two guests each have four vCPUs on an eight-thread host and both are busy, they compete. Nothing stops you giving a single VM more vCPUs than you have physical cores, but doing so rarely helps and can hurt.
:::

### 36.3.2 Overcommit ratios: guidance, not rules

Because most guests are idle most of the time, it is normal to allocate more vCPUs in total than the host has physical cores. The **overcommit ratio** is total allocated vCPUs divided by physical cores. Commonly quoted starting points are:

| Workload mix | Typical starting ratio (vCPU : physical core) | Comment |
|---|---|---|
| Latency-sensitive (databases, VoIP, game servers) | 1:1 to 2:1 | Leave room so busy vCPUs rarely wait |
| General servers (file, web, small apps) | 2:1 to 4:1 | Most home and small-office labs sit here |
| Light or bursty (DNS, VPN, monitoring, test VMs) | 4:1 or more | Only if real usage stays low |

Table 36.1 — Planning ratios for vCPU overcommit (rules of thumb, not limits)

These ratios are guidance drawn from common practice, not limits enforced by Proxmox VE, and not promises. The right ratio for HT Lab is the one at which your guests stay responsive, which you can only confirm by watching the graphs described in Section 36.7. Two practical rules matter more than any ratio:

1. **No single guest should have more vCPUs than the host has physical cores.** A VM with more vCPUs than there are cores to run them at once suffers badly when it tries to use them all.
2. **Give each guest as few vCPUs as it needs.** A two-vCPU VM that is often busy is better than an eight-vCPU VM that is mostly idle, because large VMs are harder for the scheduler to fit in.

### 36.3.3 CPU type and flags

The *Type* field in a VM's Processors settings decides which processor model and instruction-set extensions (flags) QEMU presents to the guest. New VMs created in the web interface default to the generic `x86-64-v2-AES` model, which exposes a baseline set of features supported by most processors from roughly the last decade. The main choices are:

- **A generic `x86-64-v*` model** — portable. A VM using it can be live-migrated between hosts with different processors (Chapter 33), provided both support that level.
- **`host`** — passes through every feature of the physical processor. Some workloads (encryption, compression, certain databases and media tools) run noticeably faster. The cost is portability: live migration to a host with a different processor can fail.
- **A named model** such as a specific Intel or AMD generation — a middle ground for clusters with matched hardware.

For HT Lab, keep the default type unless a workload needs a specific feature. If you have only one host and never intend to live-migrate, `host` is a reasonable choice for `vm-docker01`. Individual flags (for example `aes` or `pcid`) can be toggled under *Extra CPU Flags*; leave them alone unless documentation for a specific guest operating system tells you to change one.

::: tip
If a guest application complains that the processor lacks a feature (for instance, some recent software requires `x86-64-v3` instructions), changing the VM's CPU type is the fix. Shut the VM down, change *Type*, and start it again — a reboot from inside the guest is not enough, because the virtual hardware is fixed when QEMU starts.
:::

### 36.3.4 CPU limits and CPU units

Two settings let you control how processor time is shared when guests compete:

- **CPU limit** (`cpulimit`) caps the total CPU time a guest may use, expressed in cores. A VM with 4 vCPUs and a CPU limit of 2 can run on four threads but never consume more than two cores' worth of time overall. The default, 0, means no limit.
- **CPU units** (`cpuunits`) set a relative weight. When the host is busy, a guest with weight 200 receives roughly twice the share of a guest with weight 100. When the host is idle, weight makes no difference. On current Proxmox VE (which uses cgroup version 2), the default is 100 and the allowed range is 1 to 10000.

In the GUI, both appear in the VM's Hardware → Processors dialog with *Advanced* ticked, and in a container's Resources → Cores dialog. From the command line on `pve01`:

```bash
# Give the database container a larger share under contention
pct set 202 --cpuunits 200

# Stop the Windows desktop from using more than 3 cores' worth of time
qm set 101 --cpulimit 3

# Check the result
qm config 101 | grep -E 'cores|sockets|cpulimit|cpuunits'
```

::: {.screenshot id="fig-36-02"}
**Figure 36.2 —** Processors dialog for vm-win11 with Advanced ticked, showing Type, CPU units and CPU limit.
*Capture:* vm-win11 (101) → Hardware → Processors → Edit, Advanced checkbox ticked, CPU limit 3 entered. Cancel without saving if not doing the exercise.
:::

::: note
CPU units only matter when there is contention. Raising `cpuunits` on `ct-db01` (202) protects database response times when the Windows VM starts a large update, but makes no difference on a quiet evening.
:::

### 36.3.5 Container CPU and memory limits (cgroups)

Containers share the host kernel, so their limits are enforced by cgroups rather than by virtual hardware. The *Cores* value restricts how many CPUs the container may use simultaneously; *CPU limit* and *CPU units* work as for VMs. Memory and swap limits (Resources → Memory) are hard ceilings: if processes in `ct-files01` (201) try to use more than its 1 GB plus swap allowance, the kernel's out-of-memory (OOM) handler inside that cgroup terminates a process. That is good for the host — one container cannot starve the others — but it means container limits must be set from real usage, not guesses.

## 36.4 Memory resources

### 36.4.1 How memory is allocated

When you set *Memory* on a VM, you are setting the maximum amount of RAM the guest sees. QEMU allocates host memory as the guest touches pages, so a freshly booted VM may use less than its allocation — but most operating systems soon fill spare memory with file cache, and Windows in particular tends to touch most of its memory. Plan as if every VM will eventually use all of its allocation.

Containers are different. A container's memory setting is a limit, not an allocation; the container uses only what its processes need, plus file cache that the host can reclaim. This is one reason containers are so efficient for small services such as `ct-wg01` (203).

Do not forget the host itself. Proxmox VE's own services, the kernel, network buffers and storage caches all need memory. A common planning figure is to keep at least 2–4 GB for the host on a small system, plus whatever the ZFS ARC is allowed to use (Section 36.4.5).

### 36.4.2 Ballooning

The **balloon device** is a paravirtualised driver inside a VM that can "inflate" to take memory away from the guest and hand it back to the host, or "deflate" to return it. In the VM's Memory settings, ticking *Ballooning Device* (on by default) and setting *Minimum memory* lower than *Memory* enables automatic ballooning: when host memory usage rises past a target (80% by default, configurable in the node's options), the host gradually reclaims memory from VMs down towards their minimum.

Ballooning needs the balloon driver in the guest. Debian and most Linux distributions include it; Windows needs the VirtIO drivers and balloon service installed (Chapter 14). Ballooning is a safety valve, not free memory: a guest squeezed to its minimum will page to its own swap and slow down. Set minimums at a level the guest can genuinely live with.

```bash
# vm-docker01: up to 6 GB, but can be squeezed to 4 GB under pressure
qm set 110 --memory 6144 --balloon 4096
```

::: warning
**Setting `--balloon 0` disables the balloon device entirely**, which also removes the guest's memory statistics from the Proxmox VE summary. Check first with `qm config <vmid> | grep balloon`. To undo, set `--balloon` back to a value equal to or lower than `--memory`, then shut down and start the VM.
:::

### 36.4.3 Kernel Samepage Merging

**Kernel Samepage Merging (KSM)** scans memory for identical pages — for example, the same Debian libraries loaded in several VMs — and keeps one shared copy. Proxmox VE runs the `ksmtuned` service, which starts merging only when host memory usage passes a threshold (commonly reported as about 80% with the default configuration in `/etc/ksmtuned.conf`). The node Summary shows *KSM sharing* when it is active.

KSM saves memory but costs some CPU time for scanning and has a theoretical security downside: memory deduplication has been used in research side-channel attacks between guests. For a home lab running your own guests, the default behaviour is reasonable. If you host untrusted guests from different people on one machine, consider disabling it (`systemctl disable --now ksmtuned`, after reading the Proxmox VE documentation on KSM).

### 36.4.4 Swap and swappiness

**Swap** is disk space used as overflow memory. On `pve01` installed on ext4/LVM (Chapter 6), the installer created a swap logical volume; ZFS-based installs do not create swap by default, and Proxmox documentation advises against putting swap on a ZFS volume because it can deadlock under memory pressure.

The kernel parameter `vm.swappiness` (0–100, default 60 on Debian) influences how eagerly the kernel swaps out memory versus dropping file cache. On a virtualisation host, swapping guest memory to disk makes every guest slow, so many administrators lower it. The Proxmox VE ZFS documentation suggests a value of 10 for hosts using ZFS.

```bash
# Show the current value
cat /proc/sys/vm/swappiness

# Set 10 now and persistently
echo 'vm.swappiness = 10' > /etc/sysctl.d/90-swappiness.conf
sysctl --system
```

Swap is not a substitute for memory. If `free -h` shows the host swapping heavily for long periods, you need fewer or smaller guests, or more RAM.

### 36.4.5 The ZFS ARC

ZFS keeps frequently used data in RAM in its **Adaptive Replacement Cache (ARC)**. On HT Lab, `tank` (Chapter 11) is the ZFS pool, so the ARC competes with your guests for memory. For new installs since Proxmox VE 8.1, the installer limits the ARC to 10% of installed memory, capped at 16 GiB, by writing `zfs_arc_max` to `/etc/modprobe.d/zfs.conf`. If `tank` was created after installation on a host installed without ZFS, the OpenZFS default (62.5% of RAM with the OpenZFS 2.3 series in Proxmox VE 9) may apply instead. Check what is in force:

```bash
# Current limit in bytes (0 means "OpenZFS default")
cat /sys/module/zfs/parameters/zfs_arc_max

# Current ARC size and statistics
arc_summary | head -40
```

ARC memory is released when other programs need it, but not instantly, and a busy host can see guests struggling while the ARC shrinks. Many host-level "high memory usage" alarms are simply the ARC doing its job (Chapter 40 covers this). For `pve01` with 32 GB, a limit of 3–4 GiB is a sensible starting point:

```bash
# 4 GiB = 4 * 1024^3 bytes
echo 'options zfs zfs_arc_max=4294967296' > /etc/modprobe.d/zfs.conf
# Apply now without reboot
echo 4294967296 > /sys/module/zfs/parameters/zfs_arc_max
# If the root filesystem is on ZFS, also refresh the initramfs
update-initramfs -u -k all
```

::: tip
A larger ARC makes repeated reads from `tank` faster. A smaller ARC leaves more for guests. There is no universally correct value; start modest, watch the guests' memory pressure and the ARC hit rate in `arc_summary`, and adjust.
:::

## 36.5 Storage performance

### 36.5.1 IOPS, throughput and latency

Storage performance has three measures that beginners often mix up:

- **IOPS** (input/output operations per second) — how many separate reads or writes the device can handle. Random small operations, typical of databases and many VMs booting, are limited by IOPS.
- **Throughput** — how many megabytes per second can be moved in large sequential transfers, such as copying a backup file.
- **Latency** — how long a single operation takes. Users *feel* latency: a VM whose disk takes 20 ms to answer each request feels sluggish even if its throughput looks fine.

Table 36.2 gives orders of magnitude for each common device class. These are typical vendor-specification ranges for consumer and small-business drives, quoted to show the scale of the differences; they are not measurements from HT Lab, and individual drives vary widely.

| Device class | Typical random IOPS | Typical sequential throughput | Typical access latency |
|---|---|---|---|
| 7,200 rpm SATA HDD | ~100–200 | ~150–250 MB/s | several milliseconds |
| SATA SSD | tens of thousands | up to ~550 MB/s (interface limit) | ~0.1 ms |
| NVMe SSD (PCIe) | hundreds of thousands | several GB/s | tens of microseconds |

Table 36.2 — Typical storage characteristics by device class (orders of magnitude, not measured)

The lesson for HT Lab is clear. `local-lvm` on the NVMe drive is the right home for VM system disks and the database. The HDD mirror `tank` is excellent for capacity — file shares, bulk data, backups — but a handful of VMs booting from it at once will queue behind the disks' limited IOPS. If you have ever seen a Windows VM on HDD take minutes to log in, that is what you were seeing.

::: note
Consumer SSDs without power-loss protection can show much lower sustained write performance under ZFS's synchronous writes than their headline figures suggest. If you plan an SSD ZFS pool for production, prefer drives with power-loss protection and read the OpenZFS hardware guidance.
:::

### 36.5.2 Controller, cache mode and IO threads

Each VM disk has settings that affect performance and safety:

- **SCSI controller**: *VirtIO SCSI single* (the default for new Linux VMs) gives each disk its own controller, which makes IO threads effective.
- **IO thread**: with *VirtIO SCSI single*, ticking *IO thread* on a disk gives it a dedicated thread for handling requests, so a busy disk does not hold up the VM's main QEMU loop. It is generally worth enabling.
- **Cache mode**: controls whether the host's page cache sits between the guest and the storage.

| Cache mode | Host page cache | Data safety on power loss | When to use |
|---|---|---|---|
| No cache (default) | Bypassed | Safe if guest flushes | Normal choice; recommended default |
| Write through | Read cache only | Safe | Read-heavy guests on slow storage |
| Write back | Read and write | Safe if guest flushes | Some speed gain; more host RAM used |
| Write back (unsafe) | Read and write, ignores flushes | **Data loss likely** | Throwaway test VMs only |
| Direct sync | Bypassed, every write synchronous | Safest, slowest | Rarely needed |

Table 36.3 — VM disk cache modes

For HT Lab, leave *No cache* everywhere. ZFS already caches in the ARC; adding the host page cache on top double-caches and wastes memory.

Also enable **Discard** on thin-provisioned storage (`local-lvm`, `tank-zfs`) so deleted blocks inside the guest are returned to the pool, and **SSD emulation** for disks on SSDs so guests schedule TRIM. Chapter 40 shows why this matters when a thin pool fills.

### 36.5.3 Disk bandwidth limits

Under Hardware → Hard Disk → *Bandwidth*, you can cap a disk's read and write MB/s and operations per second. This is useful when one noisy guest — say, a test VM running a benchmark — would otherwise starve the database. Limits protect others; they never make the limited guest faster.

```bash
# Limit vm-debian01's disk to 200 write IOPS (illustrative values)
qm set 100 --scsi0 local-lvm:vm-100-disk-0,iops_wr=200,iothread=1
```

::: warning
**Re-specifying a disk with `qm set` replaces all its options.** If you omit an option that was set before (for example `discard=on` or `ssd=1`), it is removed. Check the current line first with `qm config 100 | grep scsi0`, copy it in full, and add the new option. If you make a mistake, run `qm set` again with the original options.
:::

## 36.6 Network throughput

HT Lab's guests all share `eno1`, a single 1 Gigabit Ethernet (GbE) port, which carries roughly 110–118 MB/s of real payload at most. Anything that moves large files — Samba transfers from `ct-files01`, backups to `pbs01`, NFS traffic to `nas01` — competes for that link.

Inside the host, VM-to-VM and container-to-container traffic on `vmbr0` never touches the physical NIC and can be much faster, limited mainly by CPU.

Two settings matter for VMs:

- **VirtIO network model** — always use *VirtIO (paravirtualized)* rather than emulated Intel E1000 or Realtek models, unless an old guest lacks drivers. Emulated cards cost far more CPU per packet.
- **Multiqueue** — in the network device's advanced options, *Multiqueue* lets a VM process network traffic on several vCPUs in parallel. Set it to the number of vCPUs (up to a sensible maximum) for VMs that handle lots of traffic, such as `vm-docker01` behind Traefik. Inside Linux guests, current kernels usually enable the extra queues automatically; check with `ethtool -l eth0` in the guest.

```bash
qm set 110 --net0 virtio=<MAC-ADDRESS>,bridge=vmbr0,queues=4
```

The same warning about re-specifying all options applies to `--net0`: copy the current line from `qm config 110` (including the existing MAC address and any `firewall=1` or `tag=` options) so the guest does not get a new MAC address. If backups and file transfers routinely saturate the 1 GbE link, the fix is a second NIC (`eno2`) or a faster link for backup traffic, as discussed for the BACKUP VLAN in Chapter 21.

## 36.7 Recognising contention

### 36.7.1 CPU: load, steal time and pressure

Host CPU usage of 90% is not necessarily a problem; what matters is whether work is *waiting*. Three indicators help:

- **Steal time** — inside a Linux VM, `top` shows a `st` value in the CPU line. It is the percentage of time a vCPU wanted to run but the host gave the physical CPU to something else. Occasional small values are normal; a sustained steal of more than a few percent on an important VM means the host is overcommitted.
- **Load average** — on the host, a load consistently higher than the number of logical CPUs means work is queuing.
- **Pressure stall information (PSI)** — the Linux kernel records how much of the time tasks were stalled waiting for CPU, memory or IO. Proxmox VE 9 introduced new RRD graphs that show CPU, IO and memory pressure for nodes and guests, built from these kernel metrics.

PSI is useful because it answers the question you actually care about — "is anything slowed down by a shortage?" — rather than "how busy is the hardware?". A value of zero means no stalls; a sustained non-zero value for "some" pressure means at least some tasks were regularly waiting. You can read the raw values on the host:

```bash
cat /proc/pressure/cpu
cat /proc/pressure/memory
cat /proc/pressure/io
```

Example output (illustrative — your values will differ):

```text
some avg10=0.00 avg60=0.12 avg300=0.08 total=18273645
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
```

The `avg10`, `avg60` and `avg300` figures are percentages of time stalled over the last 10, 60 and 300 seconds. `some` means at least one task was waiting; `full` means all non-idle tasks were waiting at once, which is more serious.

::: note
Pressure graphs were added in Proxmox VE 9. History for them begins when a node starts running 9.x, so a host upgraded from 8.x will show empty pressure graphs for earlier dates. Proxmox staff have noted that IO pressure for a guest can occasionally be over-reported due to a QEMU accounting issue fixed in later packages; keep your host updated before drawing conclusions from unusual IO pressure readings.
:::

::: {.screenshot id="fig-36-03"}
**Figure 36.3 —** Node Summary for pve01 showing CPU usage and CPU pressure graphs.
*Capture:* Datacenter → pve01 → Summary, timeframe "Day (average)", scrolled so the CPU usage and the pressure graphs are visible. No sensitive data.
:::

### 36.7.2 Memory pressure

On the host, signs of memory shortage are rising swap usage, KSM sharing becoming active, balloon devices reclaiming memory and non-zero memory pressure. Inside guests, look for swapping (`free -h`, `vmstat 5`) and, in containers, OOM kills recorded in the host journal (`journalctl -k | grep -i oom`).

### 36.7.3 IO pressure and IO delay

The node Summary shows **IO delay**, the percentage of CPU time spent waiting for storage. Brief spikes during backups are normal. A sustained IO delay of more than a few percent while guests are in normal use means the storage cannot keep up — very often an HDD pool hosting VM disks. The IO pressure graph gives a direct view of the same problem.

::: {.screenshot id="fig-36-04"}
**Figure 36.4 —** pve01 Summary during the nightly backup window showing an IO delay spike.
*Capture:* Datacenter → pve01 → Summary, timeframe "Day (maximum)", around 01:00 when the PBS backup job runs. Highlight the IO delay graph.
:::

### 36.7.4 NUMA

Larger servers with two processor sockets are **NUMA** (Non-Uniform Memory Access) systems: each socket has its own local memory, and reaching the other socket's memory is slower. If `pve01` is a single-socket workstation, as in the reference hardware, NUMA does not apply. On a dual-socket server, tick *Enable NUMA* in the VM's Processors settings for large VMs and avoid giving one VM more vCPUs or memory than a single socket provides, so the guest's processing and memory can stay local. `lscpu | grep -i numa` on the host shows how many NUMA nodes exist.

## 36.8 Practical walkthrough: auditing HT Lab's allocation

You will now compare what HT Lab has allocated with what `pve01` physically has.

### 36.8.1 GUI audit

1. Open **Datacenter → pve01 → Summary**. Note the CPU model, the number of logical CPUs and total memory.
2. Select **Datacenter**, then the **Search** view (or the resource tree's *Server View*) and sort guests by CPU and memory to see each guest's allocation and current usage.
3. For each guest, open **Summary** and change the timeframe selector (top right) to **Week (maximum)**. Record peak CPU and memory usage.
4. Return to the node Summary, switch to **Week (maximum)**, and note peak CPU usage, IO delay, memory usage and the pressure graphs.

::: {.screenshot id="fig-36-05"}
**Figure 36.5 —** Datacenter search view listing HT Lab guests with CPU and memory columns.
*Capture:* Datacenter → Search, all seven guests (100, 101, 110, 200–203) visible, sorted by memory. Template 9000 may appear; that is expected.
:::

### 36.8.2 CLI audit

On `pve01`, the following commands summarise the same information:

```bash
# Physical CPU layout
lscpu | grep -E 'Model name|Socket|Core|Thread|^CPU\(s\)'

# Physical memory
free -h

# Allocations per VM
for id in $(qm list | awk 'NR>1 {print $1}'); do
  echo "VM $id: $(qm config $id | grep -E '^(cores|sockets|memory|balloon):' \
    | tr '\n' ' ')"
done

# Allocations per container
for id in $(pct list | awk 'NR>1 {print $1}'); do
  echo "CT $id: $(pct config $id | grep -E '^(cores|memory|swap):' \
    | tr '\n' ' ')"
done
```

`pvesh` can also return everything in one call:

```bash
pvesh get /cluster/resources --type vm --output-format text
```

### 36.8.3 Interpreting the result

With the canonical HT Lab inventory, the totals look like this:

| Guest | Type | vCPU | Memory |
|---|---|---|---|
| 100 vm-debian01 | VM | 2 | 2 GB |
| 101 vm-win11 | VM | 4 | 8 GB |
| 110 vm-docker01 | VM | 4 | 6 GB |
| 200 ct-debian01 | CT | 1 | 0.5 GB |
| 201 ct-files01 | CT | 2 | 1 GB |
| 202 ct-db01 | CT | 2 | 2 GB |
| 203 ct-wg01 | CT | 1 | 0.5 GB |
| **Total** | | **16** | **20 GB** |

Table 36.4 — HT Lab allocations (template 9000 is not running and uses nothing)

On the reference hardware — an 8-core, 16-thread processor and 32 GB of RAM — 16 vCPUs is a 2:1 ratio against physical cores, comfortably inside the "general servers" band. Memory is the tighter resource: 20 GB for guests, plus a 4 GiB ARC limit, plus around 3 GB for the host itself, leaves roughly 5 GB of headroom. That is enough for normal running, but adding another 8 GB Windows VM would push the host into ballooning and swap. If your own `pve01` has a 6-core processor, the ratio rises to about 2.7:1, which is still reasonable for this mix.

## 36.9 Sizing a host from requirements

Planning a new host — or the next upgrade of `pve01` — works best from requirements rather than from a hardware catalogue. The method is:

1. **List workloads** and assign each a profile based on measured usage where you have it, or on the guest operating system's documented requirements where you do not.
2. **Total vCPUs, memory and disk.**
3. **Add headroom**: around 25% on memory and disk for growth and peaks, and choose a CPU overcommit ratio suited to the mix.
4. **Add host overheads**: memory for Proxmox VE itself and the ZFS ARC; disk space for snapshots, templates and ISO images.
5. **Round up to real hardware** — memory comes in module sizes, and processors in core counts.
6. **Decide on resilience** — mirrored storage at minimum; at larger scale, more than one host.

Table 36.5 defines the workload profiles used in the examples. They are planning assumptions for illustration, not measured figures.

| Profile | vCPU | Memory | Disk | Example |
|---|---|---|---|---|
| Small container | 1 | 0.5 GB | 8 GB | ct-wg01, DNS, monitoring |
| Medium container | 2 | 2 GB | 24 GB | ct-db01, ct-files01 (system disk) |
| Linux server VM | 4 | 6 GB | 64 GB | vm-docker01 |
| Windows desktop VM | 4 | 8 GB | 80 GB | vm-win11 |
| Windows Server VM | 4 | 8 GB | 100 GB | Directory or line-of-business server |

Table 36.5 — Workload profiles used for planning examples

### 36.9.1 Example A: 10 mixed workloads

| Workloads | Count | vCPU | Memory | Disk |
|---|---|---|---|---|
| Windows desktop VM | 1 | 4 | 8 GB | 80 GB |
| Linux server VM | 2 | 8 | 12 GB | 128 GB |
| Medium container | 3 | 6 | 6 GB | 72 GB |
| Small container | 4 | 4 | 2 GB | 32 GB |
| **Total** | **10** | **22** | **28 GB** | **312 GB** |

Table 36.6 — Example A requirements

- **Memory**: 28 GB × 1.25 headroom = 35 GB; add 4 GB for the host and 4 GB for ARC = 43 GB. Round up to **48 GB** as a minimum, **64 GB** preferred so future guests fit without a rebuild.
- **CPU**: 22 vCPUs at about 3:1 needs roughly 7–8 physical cores. An **8-core, 16-thread** processor fits; a 6-core part would run at 3.7:1, workable only if usage is light.
- **Storage**: 312 GB allocated plus 25% growth and room for snapshots ≈ 450 GB. A mirror of two **1 TB NVMe or SATA SSDs** for guests, with backups on separate storage (PBS).
- **Verdict**: very close to HT Lab's reference hardware with more memory.

### 36.9.2 Example B: 20 mixed workloads

| Workloads | Count | vCPU | Memory | Disk |
|---|---|---|---|---|
| Windows desktop VM | 2 | 8 | 16 GB | 160 GB |
| Windows Server VM | 1 | 4 | 8 GB | 100 GB |
| Linux server VM | 5 | 20 | 30 GB | 320 GB |
| Medium container | 6 | 12 | 12 GB | 144 GB |
| Small container | 6 | 6 | 3 GB | 48 GB |
| **Total** | **20** | **50** | **69 GB** | **772 GB** |

Table 36.7 — Example B requirements

- **Memory**: 69 × 1.25 ≈ 86 GB; plus 4 GB host and 8 GB ARC ≈ 98 GB. Round up to **128 GB**.
- **CPU**: 50 vCPUs at 3:1 ≈ 17 cores. Choose a **16-core** processor (3.1:1) as a minimum or **24 cores** for comfort, particularly if the Windows desktops are used interactively.
- **Storage**: 772 GB + 25% + snapshots ≈ 1.1 TB. A mirror of two **2 TB NVMe** drives leaves growth room; bulk file data belongs on a separate HDD pool like `tank`.
- **Network**: twenty guests and nightly backups will strain a single 1 GbE link. Plan a second NIC or 10 GbE for backup and storage traffic.
- **Verdict**: a single, well-specified server; the point at which planned maintenance downtime starts to hurt.

### 36.9.3 Example C: 30 mixed workloads

| Workloads | Count | vCPU | Memory | Disk |
|---|---|---|---|---|
| Windows desktop VM | 4 | 16 | 32 GB | 320 GB |
| Windows Server VM | 2 | 8 | 16 GB | 200 GB |
| Linux server VM | 8 | 32 | 48 GB | 512 GB |
| Medium container | 8 | 16 | 16 GB | 192 GB |
| Small container | 8 | 8 | 4 GB | 64 GB |
| **Total** | **30** | **80** | **116 GB** | **1,288 GB** |

Table 36.8 — Example C requirements

- **Memory**: 116 × 1.25 = 145 GB; plus 4 GB host and 16 GB ARC = 165 GB. Round up to **192 GB** (or 256 GB).
- **CPU**: 80 vCPUs at 3:1 ≈ 27 cores; a **32-core** processor.
- **Storage**: 1.3 TB + 25% + snapshots ≈ 1.8 TB; a mirror of two **3.84 TB** data-centre NVMe drives, or a RAID 10-style ZFS pool of four drives.
- **Resilience**: at this size, one host is a large single point of failure. Consider **two or three smaller hosts** in a cluster (Chapter 41), sized so that the remaining hosts can carry the load if one fails — so-called N+1 sizing. Three hosts of the Example B specification would run Example C with room to lose one.

::: production
**Lab versus production.** Requirements-based sizing is only as good as its inputs. Before buying hardware for a business, measure the existing servers over at least a busy month (CPU, memory, disk IOPS and network), and check software vendors' requirements. The profiles in Table 36.5 are deliberately simple starting points.
:::

## 36.10 Security and safety considerations

- **Resource exhaustion is a denial of service.** A compromised or runaway guest can starve the others. Container memory limits, CPU limits and disk bandwidth limits contain the damage.
- **Memory deduplication (KSM)** has known side-channel implications between guests. Consider disabling it when guests belong to mutually untrusted parties.
- **Unsafe cache modes** risk silent data loss on power failure. Never use *Write back (unsafe)* for guests whose data matters.
- **CPU type `host`** exposes the exact processor model to guests. This is rarely a concern in a lab but is worth knowing.
- **Keep firmware and microcode updated** (Chapter 39): processor vulnerability mitigations live in microcode and the kernel.

## 36.11 Common mistakes

- Giving every VM 8 vCPUs "to be safe", which increases scheduling delays for everyone.
- Treating hardware threads as full cores when calculating ratios.
- Forgetting the ZFS ARC and host overhead in memory plans.
- Running VM system disks on an HDD pool and blaming Proxmox for slow guests.
- Setting a container's memory limit too low, then puzzling over services that die silently (look for OOM messages).
- Setting `cache=unsafe` because a forum post promised faster disks.
- Re-specifying a disk or NIC with `qm set` and accidentally dropping options or changing the MAC address.
- Relying on ballooning as if it were extra memory.

## 36.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Guests slow, host CPU at 100%, high steal time inside VMs | CPU overcommitted | Reduce vCPUs on idle guests, set CPU units for priority, add cores |
| High IO delay, VMs freeze during backups | HDD storage saturated | Move VM disks to SSD/NVMe, schedule backups off-hours, set bandwidth limits |
| Host memory near 100%, little free | ARC plus guest allocations exceed RAM | Lower `zfs_arc_max`, reduce allocations, add RAM |
| Container services restart unexpectedly | Container OOM kills | Check `journalctl -k`, raise the container's memory limit |
| VM reports less memory than configured | Balloon reclaiming under host pressure | Reduce host memory pressure or raise minimum memory |
| Application refuses to run citing missing CPU instructions | Generic CPU type lacks feature | Change CPU type (for example to `host` or a higher `x86-64` level) |
| Live migration fails after changing CPU type | `host` type on dissimilar processors | Use a generic CPU type shared by all nodes |

Table 36.9 — Performance troubleshooting

## 36.13 Practical exercise: right-size HT Lab

1. Complete the audit in Section 36.8 and fill in Table 36.4 with your own hardware and peak usage over one week.
2. Calculate your vCPU:core ratio and your memory headroom (physical RAM minus guest allocations, ARC limit and 3 GB host reserve).
3. Check `zfs_arc_max`. If it is unset on a 32 GB host, set it to 4 GiB as in Section 36.4.5.
4. Enable *IO thread* and *Discard* on `vm-docker01`'s system disk if they are not already set (shut the VM down first).
5. Set `cpuunits` to 200 on `ct-db01` (202) so the database wins under contention.
6. Set a minimum memory of 4 GB on `vm-win11` (101) with ballooning enabled.
7. After a week, compare the CPU, memory and IO pressure graphs with your notes from step 1.
8. Write one paragraph in your HT Lab notes describing how much more workload `pve01` could take before needing an upgrade, and which resource would run out first.

## 36.14 Verification checklist

- [ ] I know `pve01`'s physical core count, thread count and RAM.
- [ ] I have a table of all guest allocations and the totals.
- [ ] My vCPU:core ratio is recorded and within the band I chose.
- [ ] `zfs_arc_max` is set deliberately and documented.
- [ ] Swappiness is set to a value I chose and documented.
- [ ] No VM system disk uses *Write back (unsafe)*.
- [ ] Important VM disks use IO threads and Discard where appropriate.
- [ ] `ct-db01` has a higher CPU weight than test guests.
- [ ] I can find the CPU, IO and memory pressure graphs for the node and a guest.
- [ ] I know which resource will run out first as HT Lab grows.

## 36.15 Chapter summary

Proxmox VE shares physical resources through the Linux kernel's scheduler and cgroups. CPU time shares well, so overcommitting vCPUs against physical cores is normal, guided by ratios such as 2:1 to 4:1 for general workloads, provided no single guest is oversized. Memory is less forgiving: plan for every VM to use its full allocation, keep room for the host and the ZFS ARC, and treat ballooning, KSM and swap as safety valves rather than capacity. Storage performance is dominated by device class — NVMe and SSDs for VM disks, HDDs for capacity — and settings such as IO threads, *No cache*, and Discard help. VirtIO network devices with multiqueue handle busy traffic efficiently. Proxmox VE 9's pressure graphs show directly whether guests are waiting for resources. Finally, sizing works best from requirements, with headroom and resilience added before rounding up to real hardware.

## 36.16 Review questions

1. Why is a vCPU not the same as a dedicated physical core?
2. HT Lab has 16 vCPUs allocated on an 8-core, 16-thread processor. What is the overcommit ratio, and which band of Table 36.1 does it fall into?
3. What is the trade-off between the `host` CPU type and a generic `x86-64-v2-AES` type?
4. What does automatic ballooning do when host memory usage rises, and what does it need inside the guest?
5. Why might the ZFS ARC make `pve01` appear to be short of memory, and how do you limit it?
6. Explain the difference between IOPS, throughput and latency, and which one users feel most directly.
7. Which disk cache mode is the Proxmox VE default, and why should *Write back (unsafe)* be avoided for important guests?
8. What do the `some` and `full` lines in `/proc/pressure/io` mean?
9. What is the difference between `cpulimit` and `cpuunits`?
10. In Example C, why does the chapter suggest several smaller hosts rather than one large one?
