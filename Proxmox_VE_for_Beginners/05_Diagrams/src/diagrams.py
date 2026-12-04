"""Source for all book diagrams. Run: python3 diagrams.py  (writes ../svg/*.svg)
Edit coordinates/labels here; re-run tools/render_diagrams.sh to refresh PNGs.
All values follow 02_Book_Planning/HT_LAB_SPEC.md.
"""
import os
from svglib import Diagram, NAVY, TEAL, AMBER, RED

OUT = os.path.join(os.path.dirname(__file__), "..", "svg")
D = {}


def reg(fn):
    D[fn.__name__.replace("_", "-")] = fn
    return fn


@reg
def d01_hypervisor_types():
    d = Diagram(1000, 520, "Type 1 (bare-metal) versus Type 2 (hosted) hypervisors")
    for ox, t, e in ((40, "Type 1 — bare-metal", "e.g. Proxmox VE (KVM), ESXi, Hyper-V"),
                     (520, "Type 2 — hosted", "e.g. VirtualBox, VMware Workstation")):
        d.text(ox + 218, 62, t, size=16, weight="bold", fill=NAVY)
        d.text(ox + 218, 84, e, size=13, style="italic")
    # Type 1
    for i, n in enumerate(["VM 1\nGuest OS + apps", "VM 2\nGuest OS + apps", "VM 3\nGuest OS + apps"]):
        d.box(40 + i * 148, 100, 140, 110, n, fill="guest")
    d.box(40, 225, 436, 70, "Hypervisor (runs directly on hardware)", fill="hyp", weight="bold")
    d.box(40, 310, 436, 70, "Physical hardware\nCPU · RAM · disks · network", fill="hw")
    # Type 2
    for i, n in enumerate(["VM 1", "VM 2"]):
        d.box(520 + i * 110, 100, 102, 110, n + "\nGuest OS", fill="guest")
    d.box(745, 100, 211, 110, "Ordinary desktop\napplications", fill="guest", dash="5 4")
    d.box(520, 225, 216, 70, "Hypervisor application", fill="hyp", weight="bold")
    d.box(520, 310, 436, 70, "Host operating system\n(Windows, macOS, Linux desktop)", fill="host")
    d.box(520, 395, 436, 70, "Physical hardware", fill="hw")
    d.text(258, 420, "Fewer layers → less overhead,", size=14, fill=TEAL)
    d.text(258, 440, "designed for always-on servers", size=14, fill=TEAL)
    d.text(500, 505, "Proxmox VE is a Type 1 platform: the Linux kernel with KVM is the hypervisor.", size=14, style="italic")
    return d


@reg
def d02_physical_vs_virtual():
    d = Diagram(1000, 470, "Server consolidation: three under-used servers become three VMs on one host")
    labels = [("File server", "~10% CPU"), ("Web server", "~15% CPU"), ("Database", "~20% CPU")]
    for i, (n, u) in enumerate(labels):
        x = 40 + i * 135
        d.box(x, 90, 120, 200, n, fill="hw", sub=u + "\nown PSU,\nOS, disks")
    d.text(232, 320, "Before: 3 physical machines", size=15, weight="bold", fill=NAVY)
    d.text(232, 342, "3× power, space, maintenance", size=14)
    d.line(450, 190, 540, 190, label="virtualise", lsize=14)
    d.zone(560, 70, 400, 320, "pve01 — one physical host")
    for i, (n, _) in enumerate(labels):
        d.box(580 + i * 125, 110, 115, 100, f"VM / CT\n{n}", fill="guest")
    d.box(580, 225, 365, 55, "Proxmox VE (KVM + LXC)", fill="hyp", weight="bold")
    d.box(580, 295, 365, 55, "Shared CPU · RAM · storage · NIC", fill="hw")
    d.text(760, 420, "After: 1 host, combined load, easier backup and migration", size=15, weight="bold", fill=NAVY)
    d.text(760, 445, "Trade-off: the host becomes a single point of failure → plan backups (Part 7)", size=13, fill=RED)
    return d


@reg
def d03_vm_vs_lxc():
    d = Diagram(1000, 500, "Virtual machine versus LXC system container")
    d.text(250, 65, "Virtual machine (KVM/QEMU)", size=16, weight="bold", fill=NAVY)
    d.text(750, 65, "LXC container", size=16, weight="bold", fill=NAVY)
    for i in range(2):
        x = 40 + i * 215
        d.box(x, 85, 200, 60, "Applications", fill="guest")
        d.box(x, 150, 200, 55, "Guest libraries + userspace", fill="guest")
        d.box(x, 210, 200, 55, "Guest kernel (own)", fill="host", weight="bold")
        d.box(x, 270, 200, 55, "Virtual hardware (QEMU)", fill="host", dash="5 3")
    d.box(40, 335, 415, 55, "Proxmox host kernel + KVM", fill="hyp", weight="bold")
    d.box(40, 395, 415, 55, "Physical hardware", fill="hw")
    for i in range(2):
        x = 545 + i * 215
        d.box(x, 150, 200, 60, "Applications", fill="ct")
        d.box(x, 215, 200, 55, "Container userspace\n(e.g. Debian 13)", fill="ct")
        d.box(x, 275, 200, 55, "Namespaces + cgroups", fill="ct", dash="5 3")
    d.box(545, 335, 415, 55, "SHARED Proxmox host kernel", fill="hyp", weight="bold")
    d.box(545, 395, 415, 55, "Physical hardware", fill="hw")
    d.text(250, 478, "Any OS (Linux, Windows, BSD) · strongest isolation · more overhead", size=13, style="italic")
    d.text(750, 478, "Linux only · near-native speed · kernel shared with host", size=13, style="italic")
    return d


@reg
def d04_lxc_vs_docker():
    d = Diagram(1000, 480, "LXC system container versus Docker application container")
    d.zone(30, 55, 450, 380, "LXC system container (ct-files01)")
    d.box(50, 90, 410, 40, "systemd (init) — PID 1", fill="ct", weight="bold")
    for i, s in enumerate(["smbd", "sshd", "cron", "rsyslog", "apt updates"]):
        d.box(50 + (i % 3) * 140, 145 + (i // 3) * 55, 130, 45, s, fill="guest")
    d.box(50, 265, 410, 45, "Full Debian userspace (managed like a small server)", fill="ct")
    d.box(50, 325, 410, 45, "Runs directly on the Proxmox host kernel", fill="hyp")
    d.text(255, 400, "Long-lived, you log in and administer it", size=13, style="italic")
    d.zone(520, 55, 450, 380, "Docker inside vm-docker01 (VM)")
    for i, (s, img) in enumerate([("nginx", "nginx:stable"), ("traefik", "traefik:v3"), ("uptime-kuma", "louislam/uptime-kuma")]):
        d.box(540 + i * 140, 90, 130, 70, s, fill="guest", sub=img, size=14)
    d.box(540, 175, 410, 40, "One main process per container", fill="ct", dash="5 3")
    d.box(540, 225, 410, 40, "Image layers (read-only) + volume (data)", fill="store")
    d.box(540, 275, 410, 40, "Docker Engine + Compose", fill="host")
    d.box(540, 325, 410, 45, "VM guest kernel (isolated from host)", fill="hyp")
    d.text(745, 400, "Disposable, rebuilt from images; data lives in volumes", size=13, style="italic")
    d.text(500, 462, "Rule of thumb in this book: system services → LXC; Docker stacks → a VM (Chapter 25).", size=14, weight="bold", fill=NAVY)
    return d


@reg
def d05_proxmox_architecture():
    d = Diagram(1000, 560, "Proxmox VE node architecture (simplified)")
    d.box(40, 60, 280, 60, "Web browser\nhttps://pve01:8006", fill="net")
    d.box(360, 60, 280, 60, "CLI tools\nqm · pct · pvesm · pvesh", fill="net")
    d.box(680, 60, 280, 60, "Automation\nREST API · Terraform · Ansible", fill="net")
    for x in (180, 500, 820):
        d.line(x, 122, x if x == 500 else 500, 160 if x == 500 else 160, arrow=True)
    d.box(160, 165, 680, 50, "pveproxy (HTTPS :8006) → pvedaemon → Proxmox API", fill="host", weight="bold")
    d.box(40, 235, 300, 85, "Management services\npve-cluster (pmxcfs /etc/pve)\npvestatd · pve-ha · firewall", fill="host", size=14)
    d.box(360, 235, 280, 85, "Guests", fill="guest", valign="top", weight="bold")
    d.box(375, 270, 120, 40, "VMs (QEMU)", fill="guest", size=13)
    d.box(505, 270, 120, 40, "CTs (LXC)", fill="ct", size=13)
    d.box(660, 235, 300, 85, "Storage plugins\ndir · LVM-thin · ZFS · NFS\nSMB · iSCSI · Ceph · PBS", fill="store", size=14)
    d.box(40, 340, 920, 55, "Linux kernel (Proxmox build) with KVM, cgroups, namespaces, ZFS, bridges, nftables", fill="hyp", weight="bold")
    d.box(40, 410, 920, 50, "Debian GNU/Linux 13 \"Trixie\" base system (apt, systemd)", fill="host")
    d.box(40, 475, 920, 50, "Physical hardware: CPU (VT-x/AMD-V) · RAM · disks · NICs", fill="hw")
    return d


@reg
def d06_ht_lab_physical():
    d = Diagram(1000, 520, "HT Lab — physical network (192.168.10.0/24)")
    d.box(400, 50, 200, 50, "Internet", fill="zone", dash="4 3", weight="bold")
    d.box(370, 130, 260, 60, "router  192.168.10.1", fill="net", sub="public 203.0.113.10 · DHCP .150–.199")
    d.line(500, 100, 500, 128)
    d.box(370, 230, 260, 50, "switch01  192.168.10.2", fill="net")
    d.line(500, 190, 500, 228)
    hosts = [("pve01", ".10", "main Proxmox VE host", "hyp"),
             ("pve02", ".11", "optional 2nd host", "host"),
             ("pbs01", ".12", "Proxmox Backup Server", "store"),
             ("nas01", ".20", "NFS + SMB storage", "store"),
             ("admin-pc", "DHCP", "your workstation", "guest")]
    for i, (n, ip, role, f) in enumerate(hosts):
        x = 30 + i * 192
        d.box(x, 340, 175, 90, n, fill=f, weight="bold", sub=f"192.168.10{ip}\n{role}" if ip != "DHCP" else f"DHCP\n{role}", size=15)
        d.line(500, 280, x + 87, 338, arrow=False)
    d.text(500, 470, "Dashed outlines in later diagrams mark optional components.", size=13, style="italic")
    d.text(500, 495, "pve03 (192.168.10.13) joins only in the clustering chapters.", size=13, style="italic")
    return d


@reg
def d07_ht_lab_logical():
    d = Diagram(1000, 600, "HT Lab — logical view on pve01 (vmbr0, 192.168.10.0/24)")
    d.box(40, 60, 920, 46, "vmbr0 — Linux bridge on eno1 · host IP 192.168.10.10 · gateway 192.168.10.1", fill="net", weight="bold")
    guests = [
        ("100 vm-debian01", "VM · .100", "first Debian VM", "guest"),
        ("101 vm-win11", "VM · .101", "Windows 11", "guest"),
        ("110 vm-docker01", "VM · .110", "Traefik · nginx\nUptime Kuma", "guest"),
        ("200 ct-debian01", "LXC · .200", "first container", "ct"),
        ("201 ct-files01", "LXC · .201", "Samba shares", "ct"),
        ("202 ct-db01", "LXC · .202", "PostgreSQL", "ct"),
        ("203 ct-wg01", "LXC · .203", "WireGuard wg0\n10.10.10.1", "ct"),
    ]
    for i in range(4):
        d.line(40 + i * 232 + 107, 106, 40 + i * 232 + 107, 150, arrow=False, dash="3 3")
    d.path([(20, 83), (20, 380), (40, 380)], arrow=False, dash="3 3")
    d.text(30, 135, "", size=1)
    for i, (n, t, r, f) in enumerate(guests):
        x = 40 + (i % 4) * 232
        y = 150 + (i // 4) * 165
        d.box(x, y, 215, 130, n, fill=f, weight="bold", sub=f"{t}\n{r}", size=15)
    d.box(736, 315, 215, 130, "9000 tpl-debian13", fill="guest", dash="6 4", sub="VM template\n(cloud-init)", size=15)
    d.box(40, 480, 440, 90, "Storage on pve01", fill="store", valign="top", weight="bold",
          sub="local · local-lvm · data-hdd · tank-zfs\nnas-nfs · nas-smb · pbs01-store1")
    d.box(520, 480, 440, 90, "Isolated bridge vmbr1 (10.99.0.0/24)", fill="zone", dash="6 4", valign="top", weight="bold",
          sub="no physical port — restore tests\nand experiments only")
    d.legend(40, 0, [])
    return d


@reg
def d08_cpu_memory_allocation():
    d = Diagram(1000, 560, "How vCPUs and memory map onto a physical host (example: 8 cores/16 threads, 32 GB)")
    d.text(250, 65, "CPU", size=17, weight="bold", fill=NAVY)
    for i in range(16):
        d.box(40 + (i % 8) * 52, 80 + (i // 8) * 45, 46, 38, f"T{i}", fill="hw", size=13)
    d.text(250, 190, "16 hardware threads (8 cores × 2)", size=13)
    d.box(40, 205, 410, 46, "Linux scheduler time-shares threads among all vCPUs", fill="hyp", size=14)
    vc = [("vm-win11", 4), ("vm-docker01", 4), ("vm-debian01", 2), ("CTs 200–203", 6)]
    y = 270
    for n, c in vc:
        d.box(40, y, 160, 34, n, fill="guest", size=13)
        for j in range(c):
            d.box(210 + j * 38, y + 3, 32, 28, "v", fill="ct", size=12)
        y += 42
    d.text(250, 455, "16 vCPUs allocated on 16 threads ≈ 1:1 here,", size=13)
    d.text(250, 473, "but vCPUs are time slices, not reserved cores.", size=13, fill=RED)
    d.text(750, 65, "Memory (32 GB)", size=17, weight="bold", fill=NAVY)
    parts = [("Host OS + services", 3, "host"), ("ZFS ARC (capped)", 4, "store"),
             ("vm-win11", 8, "guest"), ("vm-docker01", 6, "guest"), ("vm-debian01", 2, "guest"),
             ("Containers", 4, "ct"), ("Free headroom", 5, "zone")]
    y = 80
    for n, gb, f in parts:
        h = gb * 11.5
        d.box(560, y, 380, h, f"{n} — {gb} GB", fill=f, size=13, dash="5 3" if f == "zone" else None)
        y += h + 2
    d.text(750, 480, "Ballooning can reclaim unused VM RAM; never plan for 100%.", size=13)
    return d


@reg
def d09_storage_architecture():
    d = Diagram(1000, 560, "Proxmox storage model: storage IDs, backends and content types")
    d.box(300, 55, 400, 50, "Proxmox storage layer (/etc/pve/storage.cfg)", fill="hyp", weight="bold")
    st = [("local", "Directory\n/var/lib/vz", "iso · vztmpl\nbackup", "hw"),
          ("local-lvm", "LVM-thin\npve/data", "VM disks\nCT volumes", "hw"),
          ("data-hdd", "Directory\n/mnt/data-hdd", "backup · iso", "hw"),
          ("tank-zfs", "ZFS pool\ntank (mirror)", "VM disks\nCT volumes", "store"),
          ("nas-nfs", "NFS\nnas01", "backup · iso", "net"),
          ("nas-smb", "SMB/CIFS\nnas01", "backup · iso", "net"),
          ("pbs01-store1", "PBS\npbs01", "backup\n(dedup)", "store")]
    for i, (n, b, c, f) in enumerate(st):
        x = 20 + i * 140
        d.line(500, 105, x + 64, 150, arrow=True)
        d.box(x, 150, 128, 50, n, fill="dark", weight="bold", size=14)
        d.box(x, 210, 128, 70, b, fill=f, size=13)
        d.box(x, 290, 128, 70, c, fill="guest", size=13, dash="4 3")
    d.text(20, 395, "Row 1: storage ID you select in the GUI.  Row 2: backend.  Row 3: allowed content.", size=14, anchor="start")
    d.zone(20, 420, 450, 115, "Local storage (this node only)")
    d.text(40, 470, "local · local-lvm · data-hdd · tank-zfs", size=14, anchor="start")
    d.text(40, 495, "Fast; guests cannot live-migrate without copying disks", size=13, anchor="start", style="italic")
    d.zone(520, 420, 460, 115, "Network / shared storage")
    d.text(540, 470, "nas-nfs · nas-smb · pbs01-store1 (· Ceph, iSCSI)", size=14, anchor="start")
    d.text(540, 495, "Reachable from several nodes; depends on the network", size=13, anchor="start", style="italic")
    return d


@reg
def d10_linux_bridge():
    d = Diagram(1000, 520, "Linux bridge networking on pve01")
    d.box(380, 40, 240, 44, "LAN switch / router", fill="net")
    d.box(400, 120, 200, 44, "eno1 (physical NIC)", fill="hw", weight="bold")
    d.line(500, 84, 500, 118, arrow=False, sw=3)
    d.box(120, 200, 760, 60, "vmbr0 — software switch · host IP 192.168.10.10/24 · gw 192.168.10.1", fill="hyp", weight="bold")
    d.line(500, 164, 500, 198, arrow=False, sw=3)
    ports = [("tap100i0", "vm-debian01"), ("tap110i0", "vm-docker01"), ("veth201i0", "ct-files01"), ("veth203i0", "ct-wg01")]
    for i, (p, g) in enumerate(ports):
        x = 140 + i * 185
        d.line(x + 80, 260, x + 80, 300, arrow=False)
        d.box(x, 300, 160, 36, p, fill="net", size=13)
        d.box(x, 345, 160, 50, g, fill="ct" if p.startswith("veth") else "guest", size=14)
    d.box(120, 430, 360, 60, "vmbr1 — isolated, no physical port\n10.99.0.0/24 (lab/restore tests)", fill="zone", dash="6 4", size=13)
    d.text(700, 450, "tap = VM interface · veth = container interface", size=13, style="italic")
    d.text(700, 472, "(fwbr/fwpr appear when guest firewall is on)", size=13, style="italic")
    return d


@reg
def d11_vlan_segmentation():
    d = Diagram(1000, 560, "VLAN segmentation with a VLAN-aware bridge")
    d.box(370, 50, 260, 60, "Router / firewall", fill="net", weight="bold", sub="routes between VLANs")
    d.box(370, 160, 260, 50, "Managed switch", fill="net", weight="bold")
    d.line(500, 110, 500, 158, label="trunk (all VLAN tags)", lsize=13, loff=(110, 0), arrow=False, sw=3)
    d.box(250, 260, 500, 55, "pve01 · vmbr0 (VLAN aware) on eno1 — trunk", fill="hyp", weight="bold")
    d.line(500, 210, 500, 258, arrow=False, sw=3, label="trunk", loff=(30, 0))
    vl = [("VLAN 10 MGMT", "192.168.10.0/24", "pve01, pbs01"),
          ("VLAN 20 SERVERS", "192.168.20.0/24", "db, files"),
          ("VLAN 30 GUEST", "192.168.30.0/24", "test VMs"),
          ("VLAN 40 STORAGE", "192.168.40.0/24", "NFS/iSCSI"),
          ("VLAN 50 BACKUP", "192.168.50.0/24", "PBS sync"),
          ("VLAN 60 DMZ", "192.168.60.0/24", "reverse proxy")]
    for i, (n, s, u) in enumerate(vl):
        x = 20 + i * 163
        d.line(500, 315, x + 75, 370, arrow=False, dash="4 3")
        d.box(x, 370, 150, 95, n, fill=["host", "guest", "zone", "store", "store", "warn"][i], weight="bold", size=13, sub=f"{s}\n{u}")
    d.text(500, 500, "Each guest NIC gets a VLAN tag (e.g. tag=20); the switch port to pve01 carries all tags.", size=14)
    d.text(500, 525, "Inter-VLAN traffic must pass the firewall — that is where segmentation is enforced.", size=14, fill=RED)
    return d


@reg
def d12_zfs_architecture():
    d = Diagram(1000, 540, "ZFS on pve01: pool, vdev, datasets and zvols")
    d.box(330, 50, 340, 50, "Proxmox storage ID: tank-zfs", fill="dark", weight="bold")
    d.line(500, 100, 500, 130)
    d.box(200, 130, 600, 60, "Pool: tank   (ashift=12 · compression=lz4 · checksums on every block)", fill="hyp", weight="bold", size=14)
    d.line(500, 190, 500, 220)
    d.box(300, 220, 400, 50, "vdev: mirror-0", fill="store", weight="bold")
    for i, n in enumerate(["HDD 1 (by-id …WD_A)", "HDD 2 (by-id …WD_B)"]):
        x = 260 + i * 260
        d.line(500, 270, x + 110, 300, arrow=False)
        d.box(x, 300, 220, 50, n, fill="hw", size=14)
    d.zone(40, 380, 920, 140, "What lives in the pool")
    items = [("tank/vm-100-disk-0", "zvol (block device)\nfor a VM disk"),
             ("tank/subvol-201-disk-0", "dataset (filesystem)\nfor a container"),
             ("tank/shared", "dataset for bulk data\n(bind-mounted, Ch 18)"),
             ("@snapshots", "instant, copy-on-write\nNOT a backup")]
    for i, (n, s) in enumerate(items):
        d.box(60 + i * 225, 415, 210, 90, n, fill="guest", size=13, sub=s, weight="bold")
    return d


@reg
def d13_network_storage():
    d = Diagram(1000, 440, "Network storage: pve01 using nas01 over the LAN")
    d.box(40, 120, 300, 200, "pve01 · 192.168.10.10", fill="hyp", valign="top", weight="bold")
    d.box(60, 170, 260, 50, "storage nas-nfs\n/mnt/pve/nas-nfs", fill="net", size=13)
    d.box(60, 235, 260, 50, "storage nas-smb\n/mnt/pve/nas-smb", fill="net", size=13)
    d.box(660, 120, 300, 200, "nas01 · 192.168.10.20", fill="store", valign="top", weight="bold")
    d.box(680, 170, 260, 50, "NFS export\n/srv/nfs/proxmox", fill="guest", size=13)
    d.box(680, 235, 260, 50, "SMB share //nas01/proxmox\nuser pvebackup", fill="guest", size=13)
    d.line(322, 195, 678, 195, both=True, label="NFS (TCP 2049) — exports limited to .10–.12")
    d.line(322, 260, 678, 260, both=True, label="SMB 3 (TCP 445) — credentials in /etc/pve/priv")
    d.text(500, 370, "Typical content: backups and ISO images. If nas01 is offline the storage shows a '?' status", size=14)
    d.text(500, 395, "and jobs that need it fail — Chapter 12 shows how to diagnose this.", size=14)
    return d


@reg
def d14_reverse_proxy():
    d = Diagram(1000, 560, "Reverse proxy: one public entry point, several internal services")
    d.box(40, 60, 200, 60, "Visitors\n(internet)", fill="zone", dash="4 3")
    d.box(300, 60, 240, 60, "router 203.0.113.10", fill="net", sub="forwards TCP 80, 443 only")
    d.line(240, 90, 298, 90)
    d.box(600, 50, 360, 80, "Let's Encrypt (ACME)", fill="zone", dash="4 3", sub="issues & renews certificates\nHTTP-01 or DNS-01 challenge")
    d.zone(40, 170, 920, 280, "vm-docker01 · 192.168.10.110")
    d.box(320, 200, 300, 70, "Traefik v3 :80 → :443", fill="hyp", weight="bold", sub="TLS termination · routing by Host")
    d.line(420, 120, 420, 198)
    d.line(780, 130, 600, 200, dash="5 4", label="certificates", loff=(40, 0))
    be = [("www.example.com", "nginx static site"), ("app.example.com", "sample web app"),
          ("status.example.com", "Uptime Kuma\n(LAN/VPN only)")]
    for i, (h, s) in enumerate(be):
        x = 80 + i * 290
        d.line(470, 270, x + 120, 330)
        d.box(x, 330, 240, 90, h, fill="guest", weight="bold", size=14, sub=s)
    d.box(40, 475, 920, 60, "NOT routed: Proxmox web UI https://192.168.10.10:8006 — reachable only on LAN or via WireGuard",
          fill="warn", weight="bold", size=14)
    return d


@reg
def d15_wireguard():
    d = Diagram(1000, 500, "Remote administration through WireGuard (no public port 8006)")
    d.box(30, 70, 210, 90, "Admin laptop", fill="guest", weight="bold", sub="wg 10.10.10.2\n(anywhere)")
    d.box(30, 190, 210, 70, "Phone", fill="guest", sub="wg 10.10.10.3")
    d.box(300, 100, 150, 70, "Internet", fill="zone", dash="4 3")
    d.line(240, 115, 298, 130)
    d.line(240, 225, 300, 160)
    d.box(500, 95, 200, 80, "router", fill="net", sub="203.0.113.10\nUDP 51820 → .203")
    d.line(450, 135, 498, 135, label="encrypted UDP", loff=(0, -10))
    d.box(760, 85, 210, 100, "ct-wg01", fill="ct", weight="bold", sub="LAN 192.168.10.203\nwg0 10.10.10.1/24")
    d.line(700, 135, 758, 135)
    d.box(500, 280, 470, 60, "HT Lab LAN 192.168.10.0/24", fill="net", weight="bold")
    d.line(865, 185, 865, 278)
    d.box(500, 380, 220, 70, "pve01:8006", fill="hyp", weight="bold", sub="web UI via tunnel")
    d.box(750, 380, 220, 70, "SSH, SMB, status", fill="guest", sub="other admin services")
    d.line(610, 340, 610, 378)
    d.line(860, 340, 860, 378)
    d.box(30, 300, 420, 150, "Client AllowedIPs (split tunnel):\n10.10.10.0/24, 192.168.10.0/24\n\nOnly lab traffic uses the tunnel;\nnormal browsing stays local.", fill="zone", size=14)
    return d


@reg
def d16_backup_architecture():
    d = Diagram(1000, 560, "HT Lab backup architecture (3-2-1)")
    d.box(40, 70, 260, 200, "pve01 guests", fill="hyp", valign="top", weight="bold")
    for i, g in enumerate(["100 · 101 · 110", "200 · 201", "202 (+ pg_dump)", "203"]):
        d.box(60, 110 + i * 38, 220, 32, g, fill="guest", size=13)
    d.box(380, 60, 260, 110, "pbs01 · datastore store1", fill="store", weight="bold", sub="daily 01:00 · dedup\nverify · prune · GC")
    d.line(300, 120, 378, 115, label="copy 1", loff=(0, -8))
    d.box(380, 210, 260, 90, "nas01 · nas-nfs", fill="net", weight="bold", sub="weekly vzdump (zstd)\ncritical guests 201, 202")
    d.line(300, 220, 378, 250, label="copy 2", loff=(0, 16))
    d.box(720, 60, 250, 110, "Off-site PBS / encrypted copy", fill="zone", dash="6 4", weight="bold", sub="sync job\n(different building)")
    d.line(640, 115, 718, 115, label="copy 3", loff=(0, -8))
    d.zone(40, 330, 930, 200, "3-2-1 rule applied")
    rows = ["3 copies: live data on pve01 + pbs01 + off-site/nas01",
            "2 different media/devices: pve01 disks, pbs01 disks, NAS",
            "1 off-site: remote PBS sync or encrypted external copy",
            "Plus: monthly restore test to ID 9xxx on isolated vmbr1 — a backup is only proven by a restore"]
    for i, r in enumerate(rows):
        d.text(60, 375 + i * 36, "• " + r, size=15, anchor="start")
    return d


@reg
def d17_migration():
    d = Diagram(1000, 540, "Migrating ct-files01 from pve-old to pve01")
    d.box(40, 70, 300, 200, "pve-old · 192.168.10.9", fill="host", valign="top", weight="bold", sub="Proxmox VE 8.4")
    d.box(60, 140, 260, 45, "CT 201 config + rootfs", fill="ct", size=14)
    d.box(60, 200, 260, 50, "/mnt/data/shared\n1.2 TB bind mount", fill="store", size=13)
    d.box(660, 70, 300, 200, "pve01 · 192.168.10.10", fill="hyp", valign="top", weight="bold", sub="Proxmox VE 9.3")
    d.box(680, 140, 260, 45, "CT 201 restored", fill="ct", size=14)
    d.box(680, 200, 260, 50, "/tank/shared\n(ZFS dataset)", fill="store", size=13)
    d.line(322, 162, 678, 162, label="① vzdump → copy → pct restore (container only)")
    d.line(322, 225, 678, 225, label="② rsync -aHAX --numeric-ids over SSH (data)", loff=(0, 18))
    steps = ["1  Plan: space, IDs, bridges, UID mapping, downtime window",
             "2  Initial rsync while service runs (repeat incrementally)",
             "3  Maintenance window: stop Samba, final rsync, back up CT",
             "4  Restore CT on pve01, point mount to /tank/shared, start",
             "5  Verify: counts, checksums, permissions, client access",
             "Rollback: start the untouched original on pve-old"]
    for i, s in enumerate(steps):
        d.text(60, 320 + i * 33, s, size=15, anchor="start", fill=RED if s.startswith("Rollback") else "#111")
    return d


@reg
def d18_cluster_quorum():
    d = Diagram(1000, 560, "Cluster quorum: majority of votes keeps the cluster writable")
    d.text(250, 65, "Three-node cluster", size=16, weight="bold", fill=NAVY)
    pts = [(250, 110), (110, 300), (390, 300)]
    names = ["pve01 · 1 vote", "pve02 · 1 vote", "pve03 · 1 vote"]
    for (x, y), n in zip(pts, names):
        d.box(x - 85, y - 30, 170, 60, n, fill="hyp", weight="bold", size=14)
    d.line(250, 140, 130, 270, arrow=False, dash="5 3")
    d.line(250, 140, 370, 270, arrow=False, dash="5 3")
    d.line(195, 300, 305, 300, arrow=False, dash="5 3")
    d.text(250, 375, "Total 3 votes → quorum = 2", size=15, weight="bold")
    d.text(250, 400, "One node can fail; the other two stay quorate.", size=14)
    d.text(750, 65, "Two nodes + QDevice", size=16, weight="bold", fill=NAVY)
    d.box(580, 160, 160, 60, "pve01 · 1", fill="hyp", weight="bold")
    d.box(760, 160, 160, 60, "pve02 · 1", fill="hyp", weight="bold")
    d.box(660, 300, 180, 70, "QDevice (qnetd)", fill="store", weight="bold", sub="external host · 1 vote")
    d.line(660, 220, 720, 298, arrow=False, dash="5 3")
    d.line(840, 220, 780, 298, arrow=False, dash="5 3")
    d.line(740, 190, 758, 190, arrow=False, dash="5 3")
    d.text(750, 400, "Without QDevice: 2 votes, quorum 2 →", size=14)
    d.text(750, 422, "losing either node blocks changes.", size=14, fill=RED)
    d.text(500, 500, "Corosync traffic needs a low-latency, reliable network — ideally a dedicated link (10.0.0.0/24 on eno2).", size=14)
    return d


@reg
def d19_high_availability():
    d = Diagram(1000, 520, "High availability: a failed node's guests restart elsewhere")
    d.box(40, 70, 260, 170, "pve01", fill="warn", valign="top", weight="bold", sub="FAILED (power lost)")
    d.box(60, 150, 220, 40, "ct-db01 (HA)", fill="ct", size=14, dash="5 3")
    d.box(370, 70, 260, 170, "pve02", fill="hyp", valign="top", weight="bold")
    d.box(390, 150, 220, 40, "ct-db01 restarted", fill="ct", size=14)
    d.box(700, 70, 260, 170, "pve03", fill="hyp", valign="top", weight="bold")
    d.line(282, 170, 388, 170, label="recovery", loff=(0, -10))
    steps = ["1  Corosync loses contact with pve01; pve02 + pve03 still quorate",
             "2  pve01's watchdog fences it (self-reset) — prevents two copies running",
             "3  After the fencing delay the HA manager starts ct-db01 on pve02",
             "4  Data must already be there: shared storage (Ceph/NFS) or ZFS replication",
             "    (replication ⇒ you may lose changes since the last sync)"]
    for i, s in enumerate(steps):
        d.text(60, 300 + i * 32, s, size=15, anchor="start")
    d.text(500, 480, "HA restarts services; it is not a backup and does not survive a site-wide outage.", size=14, fill=RED, weight="bold")
    return d


@reg
def d20_disaster_recovery():
    d = Diagram(1000, 520, "Disaster scenarios and how HT Lab recovers")
    hdr = ["Scenario", "Protection / recovery", "Typical RPO", "Typical RTO"]
    xs = [40, 290, 650, 810]
    ws = [240, 350, 150, 150]
    for x, w, h in zip(xs, ws, hdr):
        d.box(x, 60, w, 44, h, fill="dark", weight="bold", size=14)
    rows = [("Single disk fails", "ZFS mirror keeps running; replace disk", "0", "minutes"),
            ("Guest deleted by mistake", "Restore last PBS backup to new ID", "≤ 24 h", "< 1 h"),
            ("Bad update inside a guest", "Roll back pre-update snapshot", "snapshot time", "minutes"),
            ("Ransomware in file share", "Restore from PBS/off-site (separate creds)", "≤ 24 h", "hours"),
            ("Whole host lost", "Reinstall PVE, restore all from pbs01", "≤ 24 h", "hours–1 day"),
            ("Building lost (fire/flood)", "Off-site copy + new hardware", "≤ 24 h–1 wk", "days")]
    for i, r in enumerate(rows):
        for x, w, c in zip(xs, ws, r):
            d.box(x, 112 + i * 56, w, 50, c, fill="warn" if i in (3, 5) else ("zone" if i % 2 else "guest"), size=13, rx=4)
    d.text(500, 480, "Values are HT Lab planning targets, not guarantees. Set your own RPO/RTO with the people who depend on the service.", size=13, style="italic")
    return d


@reg
def d21_ht_lab_complete():
    d = Diagram(1100, 700, "The finished HT Lab")
    d.box(30, 50, 200, 60, "Internet users", fill="zone", dash="4 3")
    d.box(30, 130, 200, 60, "Admin (remote)", fill="zone", dash="4 3", sub="WireGuard client")
    d.box(300, 80, 230, 80, "router 203.0.113.10", fill="net", weight="bold", sub="TCP 80/443 → .110\nUDP 51820 → .203")
    d.line(230, 80, 298, 105)
    d.line(230, 160, 298, 135, dash="6 4")
    d.zone(20, 220, 1060, 330, "pve01 · Proxmox VE 9.3 · vmbr0 192.168.10.0/24 · firewall enabled")
    d.box(40, 260, 250, 120, "110 vm-docker01", fill="guest", weight="bold", valign="top", sub="Traefik (TLS)\nnginx www · app\nUptime Kuma status")
    d.box(310, 260, 220, 120, "203 ct-wg01", fill="ct", weight="bold", valign="top", sub="WireGuard\n10.10.10.1/24")
    d.box(550, 260, 220, 120, "202 ct-db01", fill="ct", weight="bold", valign="top", sub="PostgreSQL :5432\nonly from .110")
    d.box(790, 260, 270, 120, "201 ct-files01", fill="ct", weight="bold", valign="top", sub="Samba \\\\.201\\shared\nLAN + VPN only")
    d.box(40, 400, 200, 60, "100 vm-debian01", fill="guest", size=13)
    d.box(260, 400, 200, 60, "101 vm-win11", fill="guest", size=13)
    d.box(480, 400, 200, 60, "200 ct-debian01", fill="ct", size=13)
    d.box(700, 400, 360, 60, "Web UI :8006 — LAN/VPN only", fill="warn", size=13, weight="bold")
    d.box(40, 475, 1020, 55, "Storage: local-lvm (NVMe) · tank-zfs mirror (HDD) · data-hdd · nas-nfs · pbs01-store1", fill="store", size=14)
    d.line(415, 160, 165, 258)
    d.line(415, 160, 420, 258, dash="6 4")
    d.path([(165, 380), (165, 392), (660, 392), (660, 382)], dash="3 3")
    d.text(420, 388, "SQL 5432", size=12)
    d.box(40, 580, 320, 90, "pbs01 · 192.168.10.12", fill="store", weight="bold", sub="daily backups · verify · prune\nsync → off-site")
    d.box(390, 580, 320, 90, "nas01 · 192.168.10.20", fill="net", weight="bold", sub="NFS/SMB · weekly 2nd copy")
    d.box(740, 580, 320, 90, "pve02 (optional)", fill="host", dash="6 4", weight="bold", sub="migration / cluster / HA")
    d.line(200, 530, 200, 578)
    d.line(550, 530, 550, 578)
    return d


@reg
def d22_ceph_overview():
    d = Diagram(1000, 560, "Ceph on a three-node Proxmox cluster (overview)")
    for i, n in enumerate(["pve01", "pve02", "pve03"]):
        x = 40 + i * 320
        d.box(x, 60, 290, 290, n, fill="hyp", valign="top", weight="bold")
        d.box(x + 20, 100, 120, 40, "MON", fill="store", size=14, weight="bold")
        d.box(x + 150, 100, 120, 40, "MGR" if i < 2 else "MGR (standby)", fill="store", size=13)
        for j in range(2):
            d.box(x + 20 + j * 130, 160, 120, 50, f"OSD.{i*2+j}", fill="guest", size=14, sub="SSD (PLP)")
        d.box(x + 20, 230, 250, 40, "VM / CT disks (RBD)", fill="ct", size=13)
        d.box(x + 20, 285, 250, 45, "public 10.1.0.x · cluster 10.2.0.x", fill="net", size=12)
    d.box(40, 380, 930, 60, "Pool 'vm-pool': size 3 / min_size 2 → each object stored on three different nodes",
          fill="store", weight="bold", size=14)
    d.text(500, 475, "Needs ≥ 3 nodes, ≥ 10 GbE dedicated networking and enterprise SSDs.", size=15, fill=RED)
    d.text(500, 502, "Optional, advanced topic — not required for a beginner HT Lab.", size=14, style="italic")
    return d


@reg
def d23_snapshot_vs_backup():
    d = Diagram(1000, 480, "Snapshot versus backup")
    d.zone(30, 60, 450, 330, "Snapshot")
    d.box(60, 100, 390, 70, "VM disk on tank-zfs (live data)", fill="guest")
    d.box(60, 190, 390, 60, "@pre-upgrade (same pool, same disks)", fill="store", dash="5 3")
    d.line(255, 170, 255, 188)
    d.text(255, 285, "✓ instant, ideal before risky changes", size=14)
    d.text(255, 310, "✗ lost if the pool or host is lost", size=14, fill=RED)
    d.text(255, 335, "✗ slows/occupies space if kept long", size=14, fill=RED)
    d.zone(520, 60, 450, 330, "Backup")
    d.box(550, 100, 180, 70, "pve01 guest", fill="guest")
    d.box(770, 100, 180, 70, "pbs01 datastore", fill="store", weight="bold")
    d.line(730, 135, 768, 135)
    d.box(770, 190, 180, 60, "off-site copy", fill="zone", dash="5 3")
    d.line(860, 170, 860, 188)
    d.text(745, 285, "✓ independent copy on other hardware", size=14)
    d.text(745, 310, "✓ survives host failure, deletion, ransomware*", size=14)
    d.text(745, 335, "✗ takes longer to create and restore", size=14, fill=RED)
    d.text(500, 430, "Use snapshots for short-term rollback; use backups for recovery. *if credentials are separated.", size=14, weight="bold", fill=NAVY)
    return d


@reg
def d24_lxc_uid_mapping():
    d = Diagram(1000, 480, "Unprivileged container UID/GID mapping")
    d.box(40, 70, 400, 260, "Inside ct-files01", fill="ct", valign="top", weight="bold")
    d.box(560, 70, 400, 260, "On the pve01 host", fill="hyp", valign="top", weight="bold")
    rows = [("root  UID 0", "UID 100000"), ("htadmin  UID 1000", "UID 101000"), ("group htstaff  GID 3001", "GID 103001"), ("nobody  UID 65534", "UID 165534")]
    for i, (a, b) in enumerate(rows):
        y = 120 + i * 50
        d.box(70, y, 340, 38, a, fill="guest", size=14)
        d.box(590, y, 340, 38, b, fill="guest", size=14)
        d.line(412, y + 19, 588, y + 19, label="+100000" if i == 0 else None)
    d.text(500, 375, "A bind-mounted host folder owned by 0:0 looks like nobody:nogroup inside the container.", size=14)
    d.text(500, 402, "Fix: chown on the host to the mapped IDs, e.g. chown 100000:103001 /tank/shared (mode 2770)", size=14, weight="bold", fill=NAVY)
    d.text(500, 429, "(or configure a custom lxc.idmap — Chapter 18).", size=14)
    return d


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, fn in D.items():
        with open(os.path.join(OUT, name + ".svg"), "w") as fh:
            fh.write(fn().svg())
    print(f"wrote {len(D)} diagrams")
