# Chapter 16 — Introduction to LXC Containers {#ch16}

So far every guest in HT Lab has been a virtual machine with its own kernel. Proxmox VE also offers a second, lighter kind of guest: the **Linux container**, managed with LXC. Containers are why a modest machine like pve01 can comfortably run a file server, a database server, a VPN gateway and several VMs at once.

This chapter is mostly concepts. Before you create ct-debian01 in Chapter 17, you need a clear mental model of what a container is, how it differs from a VM and from a Docker container, why HT Lab uses *unprivileged* containers, and which workloads belong in a container at all. Making the right choice here saves you rebuilding a guest later.

## 16.1 Learning objectives

By the end of this chapter you will be able to:

- Explain what a Linux container is and what it means that containers share the host kernel.
- Describe the kernel features — namespaces, control groups, AppArmor and seccomp — that isolate containers.
- Distinguish privileged from unprivileged containers and explain why HT Lab uses unprivileged containers.
- List the security and functional limits of containers compared with VMs.
- Explain how container templates work in Proxmox VE.
- Decide whether a workload belongs in a VM, an LXC container or a Docker container.

**Prerequisites**

- Chapter 13 (you know what a VM is and what QEMU/KVM do).
- Basic Linux command-line familiarity from earlier chapters.

## 16.2 What a container is

A **container** is a group of processes that the Linux kernel isolates so that they see their own private view of the system: their own file system, their own process list, their own network interfaces, their own hostname and their own users. To the software inside, a container looks very much like a separate Linux machine. You can log in, run `apt`, start services with systemd and connect over SSH.

The difference from a VM is underneath. A VM emulates hardware and runs a complete guest kernel. A container emulates nothing: its processes run directly on the **host's kernel** — the Proxmox VE kernel on pve01 — and the kernel simply keeps them separated from everything else.

![Figure 16.1 — VM stack (hardware, Proxmox kernel/KVM, QEMU, guest kernel, apps) versus LXC (hardware, shared host kernel, container userspace, apps)](../../05_Diagrams/svg/d03-vm-vs-lxc.svg){#fig-16-01}

**LXC** (Linux Containers) is the user-space toolset that sets up these isolated environments. Proxmox VE wraps LXC in its own tool, `pct` (Proxmox Container Toolkit), and in the web interface, so you manage containers in much the same way as VMs: they have IDs, appear in the resource tree, can be backed up, snapshotted, cloned and migrated.

Proxmox VE runs **system containers**: each container contains a complete Linux distribution user space — Debian, Ubuntu, Alpine and others — with its own init system (normally systemd) running many services. This is different from the **application containers** you will meet with Docker in Chapter 25, which normally run a single application process.

## 16.3 The shared kernel and what it means

Because containers share pve01's kernel, three consequences follow.

**Efficiency.** There is no second kernel to boot and no hardware to emulate. A container starts in a second or two, and a minimal Debian container uses only tens of megabytes of memory when idle. Disk, CPU and memory are used almost exactly as the processes inside need them. Memory not used by a container is immediately available to others.

**Linux only.** A container can only run software built for the Linux kernel on the host's architecture. You cannot run Windows or FreeBSD in an LXC container. Different Linux distributions are fine, because they all use the same kernel interface.

**Kernel coupling.** The container uses the host's kernel version and cannot load its own kernel modules. If a workload needs a specific kernel, a kernel module (for example, some VPN or storage drivers) or kernel settings that affect the whole host, it either needs the host to provide them or it belongs in a VM. WireGuard is a good example: it is built into the Linux kernel, so the container in Chapter 23 can use the host's WireGuard module.

## 16.4 How the kernel isolates containers

Several Linux kernel features work together:

| Feature | What it isolates or limits |
|---|---|
| Namespaces | What a process can *see*: process IDs, mount points, network interfaces, hostname, users, inter-process communication |
| Control groups (cgroups) | How much a process can *use*: CPU, memory, swap, disk I/O |
| AppArmor | Which files and capabilities a process may *access* (a mandatory access control profile) |
| Seccomp | Which kernel system calls a process may *make* |
| Capabilities | Which privileged operations root inside the container may perform |

Table 16.1 — Kernel features used to isolate containers

The **user namespace** is the most important for HT Lab. It lets a process be `root` (user ID 0) *inside* the container while being an ordinary, unprivileged user ID *outside* it. That is the basis of unprivileged containers.

## 16.5 Privileged and unprivileged containers

### 16.5.1 Privileged containers

In a **privileged** container, user ID 0 inside the container is user ID 0 on the host. AppArmor, seccomp and dropped capabilities still restrict it, but if a process escaped those restrictions through a kernel or configuration bug, it would be root on pve01. The Proxmox VE documentation treats privileged containers as suitable only for trusted environments.

### 16.5.2 Unprivileged containers

In an **unprivileged** container, the user namespace maps the container's user IDs to a high, otherwise unused range on the host. By default in Proxmox VE, user ID 0 in the container becomes user ID 100000 on the host, user ID 1000 becomes 101000, and so on for 65,536 IDs. Group IDs are mapped the same way.

If a process escaped an unprivileged container, it would be user 100000 on pve01 — an account with no special rights and no files of its own. This makes unprivileged containers substantially safer, and they are the default when you create a container in the Proxmox VE web interface. **Every HT Lab container is unprivileged.**

The trade-off is that some operations do not work, or need extra configuration:

- Files that the host shares into a container (bind mounts, Chapter 18) appear with "wrong" owners unless you account for the mapping.
- Mounting NFS or SMB shares *from inside* the container is not permitted by default; mount them on the host and pass them in instead.
- Some low-level operations, such as creating device nodes, are refused.

Chapter 18 explains the ID mapping in detail and shows how to handle shared directories.

### 16.5.3 The nesting feature

Modern distributions use systemd features that, inside an unprivileged container, need the **nesting** feature, which allows the container to create its own nested namespaces. Without it, some services in recent Debian and Ubuntu containers can fail to start, and logins can be slow. In current Proxmox VE versions the create wizard enables nesting by default for unprivileged containers. Nesting is also what allows Docker to run inside a container, although HT Lab deliberately runs Docker in a VM instead (Section 16.8).

## 16.6 Security limits of containers

Unprivileged containers are well isolated, but you should understand what they do not protect against:

- **Shared kernel vulnerability.** A bug in the host kernel can, in principle, affect every container. A VM has an additional hardware-virtualisation boundary. Keep pve01 updated (Chapter 39).
- **Resource contention.** Limits are enforced by cgroups, but containers still share the host's page cache and kernel resources.
- **Configuration weakening.** Each option you add to relax restrictions — privileged mode, extra capabilities, device access, AppArmor changes — reduces isolation. Add them only when needed and document why.

::: production
**Lab versus production.** For services exposed to the internet or run for untrusted users, many administrators prefer a VM because of the stronger isolation boundary. HT Lab follows this approach: the internet-facing Docker host (vm-docker01) is a VM, while internal services (file server, database, VPN gateway) are unprivileged containers.
:::

## 16.7 Container templates

You do not install a container from an ISO. Instead, Proxmox VE downloads **templates**: compressed archives containing a minimal installed root file system for a distribution, such as `debian-13-standard`. When you create a container, Proxmox VE unpacks the template into a new volume and applies your settings — hostname, network, root password, SSH keys.

Templates come from:

- **The Proxmox VE template repository**, browsable in the web interface under a storage's **CT Templates → Templates** button, and from the command line with `pveam` (Proxmox VE Appliance Manager). It includes the standard images for major distributions and a selection of pre-built application appliances.
- **Your own templates**, created by backing up a customised container and using the archive as a template, which Chapter 17 mentions.

Templates are stored on any storage with the *Container template* content type — `local` in HT Lab. Container templates are different from the VM templates of Chapter 15: a VM template is a stopped VM marked read-only; a container template is a file archive.

## 16.8 Choosing between a VM, LXC and Docker

![Figure 16.2 — LXC system container (full OS userspace, init, many services) versus Docker application container (single process, image layers, running inside a VM)](../../05_Diagrams/svg/d04-lxc-vs-docker.svg){#fig-16-02}

| Aspect | VM (KVM) | LXC system container | Docker application container |
|---|---|---|---|
| Kernel | Own guest kernel | Host kernel | Host's (or VM's) kernel |
| Operating systems | Any x86-64 OS | Linux only | Linux images (on Linux hosts) |
| Typical contents | Full OS, many services | Full Linux user space, many services | One application and its libraries |
| Isolation | Strongest (hardware virtualisation) | Good (namespaces, user mapping) | Good; depends on configuration |
| Overhead | Higher (memory per kernel, emulation) | Very low | Very low |
| Start time | Tens of seconds | A few seconds | Seconds |
| Managed by | Proxmox VE (`qm`) | Proxmox VE (`pct`) | Docker inside a guest |

Table 16.2 — VM versus LXC versus Docker

Use these rules of thumb:

**Choose a VM when** you need a non-Linux operating system (vm-win11); you need your own kernel, kernel modules or kernel settings; the service faces the internet or untrusted users; you need hardware passthrough; or you want to run Docker (vm-docker01).

**Choose an LXC container when** the workload is a Linux service on your internal network that benefits from low overhead and fast start — a file server (ct-files01), a database (ct-db01), a VPN gateway (ct-wg01), a DNS resolver or a small web application.

**Choose Docker when** the software is distributed as a Docker image and is designed to run that way, such as Uptime Kuma, Traefik and the sample application in Part Six. Proxmox VE does not manage Docker containers itself, and the Proxmox VE documentation recommends running Docker inside a VM rather than directly on the host. HT Lab follows that advice.

::: note
Proxmox VE 9 can also create LXC containers from Open Container Initiative (OCI) images, such as those on Docker Hub, as a technology preview. This is not the same as running Docker, and its behaviour may change between releases. This book uses the established approaches; check the current Proxmox VE documentation if you want to experiment.
:::

## 16.9 Appropriate workloads in HT Lab

| Guest | Type | Reason |
|---|---|---|
| ct-debian01 (200) | LXC | Learning container; minimal resources |
| ct-files01 (201) | LXC | Samba file server on the internal network; direct access to ZFS data |
| ct-db01 (202) | LXC | PostgreSQL; low overhead, internal only |
| ct-wg01 (203) | LXC | WireGuard uses the host kernel's module; very light |
| vm-docker01 (110) | VM | Runs Docker; internet-facing services |
| vm-win11 (101) | VM | Windows cannot run in a container |

Table 16.3 — HT Lab guest types and the reasoning

## 16.10 How Proxmox VE enforces container resources

When you create a container in Chapter 17 you will set cores, memory, swap and disk size. It helps to know what each setting really does, because containers behave differently from VMs here.

**Cores.** A VM's vCPUs are virtual processors that the guest kernel schedules. A container has no kernel of its own, so the cores setting instead limits how many of pve01's CPUs the container's processes may use at the same time. An optional **CPU limit** caps total CPU time (for example 1.5 cores' worth), and **CPU units** sets a relative weight when several guests compete. All three are applied through cgroups.

**Memory.** A container's memory value is a hard ceiling for all of its processes together. There is no balloon device; unused memory is simply not consumed. If processes need more than the limit, the kernel's out-of-memory (OOM) handler kills a process *inside that container*, leaving other guests unaffected. This is gentler on the host than a VM running out of memory, but it can surprise you if a service is quietly killed.

**Swap.** The swap value lets the container's processes be paged out to the host's swap space. If pve01 has no swap (common on ZFS installations), the setting has little effect.

**Disk.** The root disk and any extra volumes have a fixed size. Unlike memory, disk is not shared dynamically: when the container's root disk is full, writes fail even if the pool has free space. Chapter 18 shows how to grow it.

**Network.** Each container network interface is a virtual Ethernet (veth) pair: one end inside the container (`eth0`), the other attached to a bridge such as `vmbr0` on the host. You can set a rate limit per interface.

| Setting | VM effect | Container effect |
|---|---|---|
| Cores | Number of virtual CPUs the guest kernel sees | Maximum host CPUs used concurrently |
| Memory | RAM installed in the virtual machine | Hard cgroup limit on all processes |
| Ballooning | Host can reclaim RAM via guest driver | Not applicable |
| Disk | Virtual block device the guest partitions | Volume with a file system already created |
| IP address | Configured inside the guest | Configured by Proxmox VE |

Table 16.4 — How the same settings behave in VMs and containers

The last row is worth remembering: for containers, Proxmox VE writes the network configuration into the container each time it starts, so you set IP addresses in the Proxmox VE interface rather than inside the guest.

## 16.11 What happens when a container starts

Knowing the sequence helps you read error messages later:

1. Proxmox VE reads `/etc/pve/lxc/<ID>.conf`, activates the storage volumes, and mounts the root file system (and any mount points) on the host.
2. It applies distribution-specific setup: hostname, network configuration files, DNS settings and, on first start, SSH host keys.
3. LXC creates the namespaces and cgroups, applies the user ID mapping, AppArmor profile, seccomp filter and capability restrictions.
4. The container's init process (systemd) starts as process ID 1 inside the new process namespace and boots the container's services.

If step 1 fails, the error mentions storage or volumes; if step 3 fails, it usually mentions mapping, AppArmor or permissions; if step 4 fails, the container starts but a service inside misbehaves, and you troubleshoot it like any Linux system. Chapter 17 shows how to run a start in debug mode to see these steps.

## 16.12 Security and safety considerations

- **Default to unprivileged.** It is the default in the Create CT wizard and the HT Lab standard.
- **Keep the host kernel updated**, because every container depends on it.
- **Grant features sparingly.** Nesting is needed by modern systemd; other features (for example FUSE or NFS mounting) and device passthrough each weaken isolation slightly. Record why each is enabled.
- **Do not run untrusted, internet-facing workloads in containers** if you can reasonably use a VM.
- **Remember that `pct enter`** from the host gives root inside any container without a password; protect host access accordingly (Chapter 38).

## 16.13 Common mistakes

- **Assuming containers are "lightweight VMs".** They behave like small Linux machines but share the host kernel; kernel-level differences matter.
- **Choosing privileged containers to avoid permission problems.** The fix for permission problems is understanding ID mapping (Chapter 18), not abandoning isolation.
- **Running Docker directly on the Proxmox VE host.** It conflicts with Proxmox VE's own networking and firewall management and is not supported.
- **Trying to mount NFS or SMB inside an unprivileged container.** Mount on the host and use a mount point.
- **Expecting to load kernel modules** from inside a container.

## 16.14 Troubleshooting concepts

| Symptom | Likely cause | Fix |
|---|---|---|
| Service fails with namespace or permission errors in a new container | Nesting disabled | Enable **Options → Features → Nesting**, restart |
| Files shared from the host show owner `nobody` | Unmapped host IDs | Adjust ownership or ID mapping (Chapter 18) |
| `mount -t nfs` fails inside container | Unprivileged containers cannot mount network file systems by default | Mount on host; bind into container |
| Software needs a different kernel version | Containers use host kernel | Use a VM |

Table 16.5 — Concept-level container problems

## 16.15 Practical exercise — HT Lab task

1. For each HT Lab guest in Table 16.3, write one sentence in your lab notebook justifying its type in your own words.
2. In the web interface, select `local` and open **CT Templates → Templates**. Browse the list and find `debian-13-standard`. Do not download it yet.
3. On pve01, run `uname -r` and note the kernel version. In Chapter 17 you will compare it with `uname -r` inside a container.
4. Decide where you would put a hypothetical internet-facing forum application and explain why.

## 16.16 Verification checklist

- [ ] You can explain the shared-kernel model in one or two sentences.
- [ ] You can name the kernel features that isolate containers.
- [ ] You can explain the default 100000 user-ID offset of unprivileged containers.
- [ ] You know why HT Lab runs Docker in a VM.
- [ ] You located the Debian 13 template in the template list.

## 16.17 Chapter summary

A Linux container is a set of processes that the host kernel isolates with namespaces, cgroups, AppArmor and seccomp, giving them the appearance of a separate Linux system without emulating hardware. Containers are fast and efficient but run only Linux, share the host kernel and are less strongly isolated than VMs. Unprivileged containers use a user namespace to map container root to an unprivileged host user, and every HT Lab container uses them. You now have a decision framework: VMs for other operating systems, own kernels and internet-facing workloads; LXC for internal Linux services; Docker, inside a VM, for software packaged as images. Chapter 17 puts this into practice with ct-debian01.

## 16.18 Review questions

1. What is the fundamental difference between a VM and an LXC container?
2. Name three consequences of containers sharing the host kernel.
3. Which kernel feature lets root inside a container be an unprivileged user on the host?
4. By default, which host user ID corresponds to root in an unprivileged Proxmox VE container?
5. Why is a privileged container considered less secure?
6. What does the nesting feature allow, and why is it enabled by default for unprivileged containers in current versions?
7. How do LXC system containers differ from Docker application containers?
8. Why does HT Lab run Docker in vm-docker01 rather than on pve01 or in a container?
9. Where does Proxmox VE store container templates in HT Lab, and how do they differ from VM templates?
