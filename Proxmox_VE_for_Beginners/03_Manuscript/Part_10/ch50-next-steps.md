# Chapter 50 — Your Next Steps {#ch50}

You started this book with an unused computer. You now have HT Lab: a documented Proxmox VE 9.3 host with ZFS storage, Linux and Windows virtual machines, unprivileged containers, segmented networking, a firewall, a WireGuard virtual private network (VPN), a file server, Docker services behind a reverse proxy, a database, monitoring, and backups that you have actually restored. That is a genuine foundation. This final chapter maps out where you can take it next, whether your goal is a more capable homelab, a better-run small-business server or a career in systems administration.

Each section below describes one direction, explains why it matters, suggests a first project that builds on HT Lab and lists official resources. You do not need to follow them in order, and you certainly do not need to do them all. Pick the one that matches your goals and go deep.

## 50.1 Learning objectives

By the end of this chapter you will be able to:

- choose a next learning path that fits your goals;
- describe what infrastructure as code (IaC) is and how Ansible, Terraform and OpenTofu work with Proxmox VE;
- outline how software-defined networking (SDN), Kubernetes, external monitoring platforms and enterprise storage extend HT Lab;
- identify official Proxmox training and documentation and other reputable learning resources;
- plan a realistic first project for your chosen path.

**Prerequisites:** a working HT Lab (Chapters 4–45) and, ideally, a completed final assessment (Chapter 49) so that you know your strengths and gaps.

## 50.2 Deepen your Linux skills

Everything in Proxmox VE sits on Debian GNU/Linux, and the faster you become at the Linux command line, the faster you will diagnose and fix problems. Useful next topics are: systemd units and timers (you met them for `pg_dump` in Chapter 28), the journal, permissions and access control lists, Logical Volume Manager (LVM) in depth, networking tools such as `ip`, `ss`, `tcpdump` and `nft`, shell scripting with Bash, and text processing with `grep`, `awk` and `sed`.

**First project:** write a Bash script, run by a systemd timer on `pve01`, that produces the monthly health report from Task C20 of Chapter 49 automatically and emails it to `alerts@example.com`. Keep it in a Git repository.

**Resources:** *The Debian Administrator's Handbook* (debian-handbook.info) is free and written by Debian developers; the Debian documentation portal (www.debian.org/doc/) covers the release notes for Debian 13. If you want a recognised credential, vendor-neutral Linux certifications such as the Linux Foundation Certified System Administrator (LFCS) and CompTIA Linux+, or distribution-specific ones such as Red Hat Certified System Administrator (RHCSA), give structure to your study. Check each provider's current syllabus and price before booking.

## 50.3 Automation and infrastructure as code

Throughout the book you built HT Lab by hand, which is the right way to learn. Once you understand what each setting does, doing it by hand again becomes slow and error-prone. Infrastructure as code (IaC) means describing your infrastructure in text files that a tool applies for you: the files can be reviewed, versioned in Git, and re-applied to rebuild an environment identically. Two kinds of tool work together:

- **Provisioning tools** such as Terraform and OpenTofu create and delete the infrastructure itself: VMs, containers, disks and networks.
- **Configuration management tools** such as Ansible configure what runs inside those machines: packages, files, users and services.

Both talk to Proxmox VE through its REST application programming interface (API), so you will use the API tokens introduced in Chapter 38. Create a dedicated user, for example `automation@pve`, with a token that is privilege-separated and holds only the roles it needs.

::: warning
**Automation multiplies mistakes as well as effort.** A provisioning tool can delete or recreate a guest in seconds if its configuration says so. Always review the plan output before applying, start against a test pool of guests (for example IDs 190–199 on `vmbr1`), keep backups current, and never give an automation token permissions on `/` unless you understand the consequences. If a run goes wrong, restore affected guests from Proxmox Backup Server as in Chapter 31.
:::

### 50.3.1 Cloud-init: the foundation

Both Terraform and Ansible build on the cloud-init template technique from Chapter 15. A template such as `tpl-debian13` (ID 9000) with a cloud-init drive lets a tool clone a VM and inject its hostname, user, SSH key and IP address in one step. Before automating, make sure you can clone the template by hand and reach the new VM by SSH key. Cloud-init's own documentation (cloudinit.readthedocs.io) explains the user-data format if you want to go beyond what the Proxmox VE Cloud-Init tab offers, for example to install packages on first boot through a custom snippet.

### 50.3.2 Ansible

Ansible connects to machines over SSH and applies "playbooks" written in YAML. It needs no agent on the managed machines, which makes it a natural next step from the manual commands in this book. You can use it in two ways with Proxmox VE: to configure guests (for example installing Samba on `ct-files01` exactly as Chapter 24 did) and to manage Proxmox VE resources through the API.

The Proxmox modules were moved in 2025 from the large `community.general` collection into a dedicated collection, **`community.proxmox`**. The old `community.general.proxmox_*` names now only redirect to the new collection and are deprecated, so new playbooks should use names such as `community.proxmox.proxmox_kvm` (virtual machines) and `community.proxmox.proxmox` (containers). The modules use the Python `proxmoxer` library on the machine running Ansible.

The following playbook is illustrative: it shows the shape of a task that clones the HT Lab template into a test VM. Check every parameter against the current module documentation before running it, because module options change between collection versions.

```yaml
# clone-test-vm.yml - illustrative example, check module docs first
- name: Clone a test VM from the HT Lab template
  hosts: localhost            # runs on your admin workstation
  gather_facts: false
  tasks:
    - name: Full clone of tpl-debian13 to ID 190
      community.proxmox.proxmox_kvm:
        api_host: 192.168.10.10          # pve01, reached over LAN/VPN
        api_user: automation@pve         # dedicated automation user
        api_token_id: ansible            # token name only
        api_token_secret: "{{ vault_pve_token }}"  # from Ansible Vault
        node: pve01
        clone: tpl-debian13              # source template name
        newid: 190                       # test range, never production
        name: vm-ansible-test
        full: true                       # independent full clone
        storage: local-lvm
```

**First project:** install the collection with `ansible-galaxy collection install community.proxmox`, store the token secret in Ansible Vault (never in plain text), and write one playbook that rebuilds `ct-db01`'s PostgreSQL configuration from scratch. Compare the result with your manual build from Chapter 28.

**Resources:** Ansible documentation (docs.ansible.com); the `community.proxmox` collection documentation (docs.ansible.com/ansible/latest/collections/community/proxmox/) and repository (github.com/ansible-collections/community.proxmox).

### 50.3.3 Terraform and OpenTofu

Terraform, from HashiCorp, describes infrastructure in its own configuration language and keeps a "state" file recording what it has created. OpenTofu is a community-governed, open-source fork of Terraform maintained under the Linux Foundation, created after HashiCorp changed Terraform's licence in 2023; for everyday use the two are very similar and use the same providers. A provider is the plug-in that teaches the tool how to talk to a particular platform. For Proxmox VE there are two widely used community providers:

- **`bpg/proxmox`** — actively developed, with broad coverage of VMs, containers, storage, networking, users and more. It is the provider most often recommended in current community discussions.
- **`Telmate/proxmox`** — the original provider, still used in many existing configurations and tutorials. Its resource names differ (for example `proxmox_vm_qemu`), so do not mix examples from the two.

Neither provider is made by Proxmox Server Solutions; both are community projects. Check the Terraform Registry page for the current version and changelog before adopting one, and pin the provider version in your configuration so that upgrades happen deliberately.

The fragment below is illustrative and shows the general shape of a `bpg/proxmox` configuration that clones the HT Lab template. Resource and argument names must be checked against the provider's documentation for the version you install.

```hcl
# main.tf - illustrative only; verify against provider docs
terraform {
  required_providers {
    proxmox = {
      source = "bpg/proxmox"
      # version = "<PIN-A-TESTED-VERSION>"
    }
  }
}

provider "proxmox" {
  endpoint  = "https://192.168.10.10:8006/"
  api_token = var.pve_api_token   # automation@pve!tofu=<SECRET>
  insecure  = true                # lab self-signed cert only
}

resource "proxmox_virtual_environment_vm" "test" {
  name      = "vm-tofu-test"
  node_name = "pve01"
  vm_id     = 191
  clone {
    vm_id = 9000                   # tpl-debian13
  }
}
```

The workflow is always the same: `tofu init` (or `terraform init`) downloads the provider, `tofu plan` shows exactly what will change, and `tofu apply` makes the change after you confirm. Treat the plan output like a warning box: read it fully, especially any line saying a resource will be destroyed. Keep the state file safe and out of public repositories, because it can contain sensitive values.

**First project:** describe the test VMs 190–199 in OpenTofu, create them, destroy them and create them again, and observe that the result is identical each time.

**Resources:** OpenTofu documentation (opentofu.org/docs/); Terraform documentation (developer.hashicorp.com/terraform); `bpg/proxmox` provider (registry.terraform.io/providers/bpg/proxmox); `Telmate/proxmox` provider (registry.terraform.io/providers/Telmate/proxmox).

### 50.3.4 Version control and documentation as code

Whatever tool you choose, put your configuration in Git. Commit your HT Lab documentation (Chapter 4 and Chapter 45), Compose files from `vm-docker01`, Traefik configuration, Ansible playbooks and OpenTofu files to a private repository, excluding secrets. Over time this repository becomes the most valuable artefact of your lab: the complete, reviewable recipe for rebuilding it.

## 50.4 Advanced networking: SDN, EVPN and routing

Chapter 21 used VLAN-aware bridges configured on one node. Proxmox VE's software-defined networking (SDN) moves network definitions to the datacentre level, so every node in a cluster gets the same virtual networks automatically. SDN is organised as zones (Simple, VLAN, QinQ, VXLAN and EVPN), virtual networks (VNets) within zones, and subnets with optional gateway, source network address translation (SNAT) and DHCP settings, plus IP address management (IPAM).

- **VXLAN** (Virtual Extensible LAN) tunnels layer-2 networks over a routed layer-3 network, so a VNet can span nodes that are not on the same switch.
- **EVPN** (Ethernet VPN) uses the Border Gateway Protocol (BGP) to distribute MAC and IP reachability between nodes, enabling routed overlay networks with distributed gateways.
- **Fabrics**, introduced in Proxmox VE 9.0, simplify building routed underlay networks between nodes using OpenFabric or OSPF (Open Shortest Path First); later 9.x releases have extended them. They can serve as an EVPN underlay or as a full-mesh network for Ceph.

**First project:** with `pve01`, `pve02` and `pve03` clustered (Chapter 41), create a Simple zone with a VNet and SNAT for an isolated test network, then a VXLAN zone spanning the three nodes. Migrate a test VM between nodes and confirm it keeps its network. Read the SDN chapter of the administration guide first; SDN changes are staged and only take effect when you apply them, much like the network changes in Chapter 20.

Beyond Proxmox VE itself, learning a dedicated firewall and router platform (for example OPNsense or pfSense running in a VM, or on dedicated hardware) deepens your understanding of routing, VLANs, VPNs and intrusion detection, and lets you replace the consumer router in HT Lab's design.

## 50.5 Kubernetes on Proxmox VE

Docker and Compose (Chapter 25) run containers on one machine. Kubernetes orchestrates containers across many machines, rescheduling them when a node fails, scaling them and managing configuration and networking declaratively. It is the dominant platform for running containerised applications at scale, and skills in it are in demand.

Proxmox VE is an excellent place to learn Kubernetes because you can create and destroy the nodes freely. The recommended pattern is to run Kubernetes nodes as VMs, not LXC containers, for the same isolation reasons as Docker (Chapter 25). **k3s**, a lightweight, certified Kubernetes distribution, is a good starting point: it installs as a single binary and runs comfortably on small VMs.

**First project:** clone three VMs from `tpl-debian13` (for example IDs 120–122, 2 vCPUs and 4 GB RAM each), install k3s with one server and two agents following the official quick-start guide, and deploy the HT Lab static website as a Kubernetes Deployment with a Service and Ingress. Then shut down one agent VM and watch Kubernetes reschedule the pods. Back up the VMs with PBS like any other guests.

**Resources:** k3s documentation (docs.k3s.io); Kubernetes documentation (kubernetes.io/docs/). The Cloud Native Computing Foundation and Linux Foundation offer certifications such as Certified Kubernetes Administrator (CKA) once you have practical experience.

## 50.6 Monitoring platforms

HT Lab monitors itself with Proxmox VE's built-in graphs and notifications, Uptime Kuma and optionally the Prometheus node exporter (Chapters 29 and 37). As your environment grows you will want long-term metrics, dashboards and alerting across many hosts. Three well-established open-source options integrate with Proxmox VE:

| Platform | Approach | Proxmox VE integration |
|---|---|---|
| Prometheus + Grafana | Pull-based time-series metrics with flexible queries and dashboards | Community `prometheus-pve-exporter` reads the Proxmox VE API with a read-only token; node exporter on hosts and guests |
| Zabbix | All-in-one monitoring server with agents, templates and alerting | Official "Proxmox VE by HTTP" template using an API token |
| Checkmk | Monitoring with auto-discovery and rule-based configuration | Built-in Proxmox VE special agent using a dedicated Proxmox user |

Table 50.1 — Monitoring platforms that integrate with Proxmox VE

Proxmox VE can also push its own metrics to an external metric server (InfluxDB or Graphite), configured under Datacenter → Metric Server, which pairs naturally with Grafana dashboards.

**First project:** create a read-only user `monitor@pve` with the `PVEAuditor` role and a privilege-separated token, deploy Prometheus, the PVE exporter and Grafana with Docker Compose on `vm-docker01`, and build a dashboard showing CPU, memory, storage usage and backup age for HT Lab. Keep Grafana behind Traefik with the same IP allow list as `status.example.com`.

**Resources:** Prometheus (prometheus.io/docs/), Grafana (grafana.com/docs/), `prometheus-pve-exporter` (github.com/prometheus-pve/prometheus-pve-exporter), Zabbix Proxmox integration (www.zabbix.com/integrations/proxmox), Checkmk Proxmox monitoring guide (docs.checkmk.com/latest/en/monitoring_proxmox.html).

## 50.7 Enterprise storage

HT Lab uses local LVM-thin, a ZFS mirror, NFS and SMB, and Chapter 43 introduced Ceph. Next steps in storage include:

- **Ceph in depth:** build a three-node Ceph cluster (nested VMs are fine for learning), then study placement groups, CRUSH rules, erasure-coded pools, CephFS and recovery behaviour when an object storage daemon (OSD) fails.
- **iSCSI and shared LVM:** learn how storage area network (SAN) storage is presented to a Proxmox VE cluster over iSCSI or Fibre Channel, and how shared thick LVM is used on it. Proxmox VE 9 added snapshot support for such shared LVM storage as a technology preview; check its current status in the release notes.
- **ZFS beyond the basics:** send/receive replication to another host, dataset properties and tuning, special vdevs and the trade-offs in Chapter 11.
- **Proxmox Backup Server at scale:** remote sync, namespaces, tape backup and removable datastores.

A dedicated storage operating system such as TrueNAS, used as `nas01`, is a practical way to learn NAS features, NFS and SMB permissions and snapshot replication outside Proxmox VE.

## 50.8 Cybersecurity

Chapters 22, 23 and 38 hardened HT Lab. Security is a career path in its own right, and a homelab is an excellent training ground. Directions to explore:

- **Hardening benchmarks:** compare HT Lab against the Center for Internet Security (CIS) Benchmark for Debian Linux, and document what you apply and why you skip anything.
- **Centralised logging:** send logs from `pve01`, `pbs01` and guests to a central log server and learn to search them; this is the basis of security monitoring.
- **Intrusion detection and vulnerability scanning:** run an open-source scanner against your own guests on the isolated network `vmbr1` and remediate what it finds. Scan only systems you own.
- **Identity:** connect Proxmox VE to a directory (LDAP or Active Directory) or an OpenID Connect identity provider, so that accounts and two-factor policies are managed centrally.
- **Incident response:** write and rehearse a ransomware playbook using your offline and off-site backups (Chapter 30).

Recognised entry-level credentials include CompTIA Security+. Free, high-quality guidance is published by national cyber-security agencies; in the United Kingdom, the National Cyber Security Centre (www.ncsc.gov.uk) offers practical advice for small organisations.

## 50.9 Managed hosting and running services for others

Some readers will want to host services for clients, a school or a community group. The technical skills are in this book, but running services for others adds responsibilities: written service levels, change management, data protection obligations (such as the UK GDPR when you process personal data), contracts, monitoring with on-call responsibility, and documentation that someone else can follow. Chapter 44 discussed small businesses and schools, and Chapter 45's production checklist is your starting point.

Proxmox Datacenter Manager, which reached version 1.0 in December 2025, provides a central view of many independent Proxmox VE nodes, clusters and Backup Servers, including cross-cluster migration and update overviews. It is well worth exploring once you manage more than one site. For production systems, budget for Proxmox subscriptions so that you have the enterprise repository and access to vendor support.

## 50.10 Career paths in systems administration

The skills you have practised map directly onto real job roles:

| Role | What you already have from HT Lab | What to add next |
|---|---|---|
| IT support / junior system administrator | Installation, guests, users, backups, troubleshooting | Windows Server and Active Directory, ticketing discipline, scripting |
| Linux system administrator | Debian administration, services, storage, firewall | Automation (Ansible), deeper networking, a Linux certification |
| Virtualisation / infrastructure engineer | Proxmox VE, ZFS, clustering, HA, migration | Ceph, SAN storage, SDN, IaC, other hypervisors for comparison |
| DevOps / platform engineer | Docker, reverse proxy, monitoring | Git workflows, CI/CD pipelines, Kubernetes, Terraform/OpenTofu |
| Security analyst | Hardening, VPN, firewall, least privilege | Logging and detection, vulnerability management, Security+ |

Table 50.2 — Career paths and next skills

Your HT Lab documentation is a portfolio. Employers value candidates who can show a working environment, explain their design decisions, and describe a failure they recovered from. Write short, factual articles about what you built and learned (without publishing real addresses or secrets), and keep your configuration repository tidy.

## 50.11 Proxmox official training

Proxmox Server Solutions offers official, instructor-led training courses, delivered live (often online) either by Proxmox itself or by authorised training partners in several languages. At the time of writing, the course catalogue centres on two courses, which can also be booked together as a bundle:

- **Proxmox VE Deployment and Management** — single-node installation, configuration, networking, storage and guest management.
- **Proxmox VE Clustering and Shared Storage** — clusters, high availability and Ceph.

Participants receive a certificate of completion from Proxmox. This is a record of attendance and training rather than a proctored certification examination; no Proxmox certification exam was identified during research for this edition. Course content, dates, prices and formats change, so check the official training pages before booking: www.proxmox.com/en/services/training-courses/training.

## 50.12 Official documentation and further resources

Bookmark these resources. Official sources always take precedence over blog posts and videos, including this book, when versions change.

| Resource | URL | Use it for |
|---|---|---|
| Proxmox VE Administration Guide | https://pve.proxmox.com/pve-docs/ | The authoritative reference for every feature |
| Proxmox VE wiki | https://pve.proxmox.com/wiki/Main_Page | How-to articles, upgrade guides, roadmap and release notes |
| Proxmox VE API viewer | https://pve.proxmox.com/pve-docs/api-viewer/ | API endpoints for automation |
| Proxmox Backup Server documentation | https://pbs.proxmox.com/docs/ | PBS installation, datastores, sync, tape |
| Proxmox Datacenter Manager documentation | https://pdm.proxmox.com/docs/ | Multi-cluster management |
| Proxmox Support Forum | https://forum.proxmox.com/ | Community and staff help; announcements |
| Proxmox bug tracker | https://bugzilla.proxmox.com/ | Searching and reporting bugs |
| Proxmox mailing lists | https://lists.proxmox.com/ | Development and user discussion |
| Proxmox training | https://www.proxmox.com/en/services/training-courses/training | Official courses and catalogue |
| Debian documentation | https://www.debian.org/doc/ | Debian 13 release notes and manuals |
| The Debian Administrator's Handbook | https://debian-handbook.info/ | Free Debian administration book |
| OpenZFS documentation | https://openzfs.github.io/openzfs-docs/ | ZFS concepts and administration |
| Ceph documentation | https://docs.ceph.com/ | Ceph architecture and operations |
| Docker documentation | https://docs.docker.com/ | Docker Engine and Compose |
| Traefik documentation | https://doc.traefik.io/traefik/ | Reverse proxy configuration |
| WireGuard | https://www.wireguard.com/ | Protocol and quick start |
| PostgreSQL documentation | https://www.postgresql.org/docs/ | Database administration |
| Ansible `community.proxmox` | https://docs.ansible.com/ansible/latest/collections/community/proxmox/ | Proxmox Ansible modules |
| OpenTofu | https://opentofu.org/docs/ | Infrastructure as code |
| `bpg/proxmox` provider | https://registry.terraform.io/providers/bpg/proxmox/latest/docs | Terraform/OpenTofu provider |
| k3s | https://docs.k3s.io/ | Lightweight Kubernetes |
| Prometheus PVE exporter | https://github.com/prometheus-pve/prometheus-pve-exporter | Proxmox metrics for Prometheus |

Table 50.3 — Official documentation and further learning resources

Community spaces such as the r/Proxmox and r/homelab communities on Reddit are useful for ideas and real-world experience. Treat advice there, and scripts shared there, with the same caution you learned in Chapter 48: understand before you run.

## 50.13 Practical exercise: write your learning plan

Write a one-page learning plan in your HT Lab documentation:

1. Choose one path from Sections 50.2–50.10 that fits your goal.
2. Define one first project, its success criteria and a target date within the next eight weeks.
3. List the resources you will use from Table 50.3.
4. Identify any extra hardware or guest IDs you will need, using the HT Lab ID ranges.
5. Decide how you will back up and, if necessary, roll back the experiment.

## 50.14 Verification checklist

- [ ] I have chosen a next learning path and written down why.
- [ ] My first project has measurable success criteria and a date.
- [ ] I have created (or planned) a dedicated, least-privilege automation or monitoring account with an API token, if my path needs one.
- [ ] My HT Lab configuration and documentation are in a private Git repository without secrets.
- [ ] I have bookmarked the official documentation in Table 50.3.

## 50.15 Chapter summary

HT Lab is a starting point, not an end. From here you can deepen your Linux skills; automate your environment with cloud-init, Ansible (`community.proxmox`) and Terraform or OpenTofu (`bpg/proxmox` or `Telmate/proxmox`); extend your networks with SDN, VXLAN, EVPN and fabrics; learn Kubernetes with k3s on VMs; adopt Prometheus and Grafana, Zabbix or Checkmk for monitoring; study Ceph and SAN storage; specialise in security; or run services for others with Proxmox Datacenter Manager and proper subscriptions. Proxmox's official instructor-led courses provide structured training with a certificate of completion, and the official documentation remains your most reliable reference. Whatever you choose, keep the habits this book has built: plan before you change, read every warning, take a backup first, document what you did and test that you can recover.

Thank you for building HT Lab with us. Good luck with whatever you build next.

## 50.16 Review questions

1. What is the difference between a provisioning tool such as OpenTofu and a configuration management tool such as Ansible?
2. Which Ansible collection now contains the Proxmox modules, and what should you do with playbooks that still use the `community.general.proxmox_*` names?
3. Why should automation tools authenticate with a dedicated, privilege-separated API token rather than `root@pam`?
4. Name two Terraform/OpenTofu providers for Proxmox VE and one precaution to take when adopting either.
5. Why does this chapter recommend running Kubernetes nodes as VMs rather than LXC containers?
6. What does an EVPN zone in Proxmox VE SDN provide that a simple VLAN-aware bridge on one node does not?
7. Name the three monitoring platforms described in Section 50.6 and how each obtains data from Proxmox VE.
8. What does completing an official Proxmox training course give you, and how does it differ from a certification exam?
