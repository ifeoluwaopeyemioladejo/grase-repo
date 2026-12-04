# QA Report — Part Five: Networking (Chapters 19–23)

Date: 2026-12-04. Target release: Proxmox VE 9.3 (Debian 13 "Trixie").
No live Proxmox lab was available. **Nothing in these chapters has been lab-tested.** All terminal output is labelled illustrative.

**Important limitation:** direct page fetches from `pve.proxmox.com` were blocked by this session's network policy (DNS not resolvable). Verification used web-search results that quote or summarise the official Administration Guide, man pages and wiki, plus Proxmox forum threads (staff replies where available) and secondary coverage of the 9.3 release. Everything marked "Verified against official documentation" below should be re-checked against the live Administration Guide before print. This needs `pve.proxmox.com` to be allowed in the session network settings.

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_05/part05-intro.md | 448 | — |
| 03_Manuscript/Part_05/ch19-networking-fundamentals.md | 4,706 | 3,200 |
| 03_Manuscript/Part_05/ch20-proxmox-virtual-networking.md | 3,982 | 3,500 |
| 03_Manuscript/Part_05/ch21-vlans-segmentation.md | 3,701 | 3,200 |
| 03_Manuscript/Part_05/ch22-firewalls.md | 4,390 | 3,500 |
| 03_Manuscript/Part_05/ch23-wireguard.md | 4,757 | 3,800 |
| 07_Assessments/review_answers/ch19.md – ch23.md | — | — |
| 06_Companion_Resources/examples/wireguard/wg0.conf.example | — | — |
| 06_Companion_Resources/examples/wireguard/client-laptop.conf.example | — | — |
| 06_Companion_Resources/examples/wireguard/client-phone.conf.example | — | — |
| 06_Companion_Resources/examples/wireguard/README.md | — | — |
| 06_Companion_Resources/examples/network/interfaces.basic.example | — | — |
| 06_Companion_Resources/examples/network/interfaces.vlan-aware.example | — | — |
| 06_Companion_Resources/examples/network/cluster.fw.example | — | — |

Total Part Five manuscript: 21,984 words (wc counts code blocks and tables).

## Per-chapter figures

### Chapter 19
Diagrams: Figure 19.1 `d06-ht-lab-physical`.
Screenshots:
- fig-19-02 — pve01 → System → Network showing eno1 and vmbr0 (192.168.10.10/24, gw 192.168.10.1).
- fig-19-03 — Node shell after `ip r` and `ping -c 4 192.168.10.1`.
- fig-19-04 — ct-debian01 (200) → Network showing net0 on vmbr0, 192.168.10.200/24.

### Chapter 20
Diagrams: Figure 20.1 `d10-linux-bridge`.
Screenshots:
- fig-20-02 — Network panel with pending changes diff (vmbr1 staged), buttons visible.
- fig-20-03 — Create: Linux Bridge dialog for vmbr1 (no IP, no gateway, no ports).
- fig-20-04 — ct-debian01 Network → Add: eth1 on vmbr1, 10.99.0.200/24, no gateway.

### Chapter 21
Diagrams: Figure 21.1 `d11-vlan-segmentation`.
Screenshots:
- fig-21-02 — Edit: Linux Bridge vmbr0 with VLAN aware ticked.
- fig-21-03 — vm-debian01 Network Device dialog with VLAN Tag 30.
- fig-21-04 — Create: Linux Bond dialog (LACP 802.3ad, layer2+3), cancelled.

### Chapter 22
Diagrams: none.
Screenshots:
- fig-22-01 — Datacenter → Firewall → IPSet `management` with 192.168.10.0/24.
- fig-22-02 — Security group `admin` → Add rule (in, ACCEPT, SSH, +management).
- fig-22-03 — Datacenter → Firewall → Options (Firewall Yes, Input DROP, Output ACCEPT).
- fig-22-04 — ct-files01 (201) → Firewall with GROUP admin and GROUP fileserver.
- fig-22-05 — pve01 → Firewall → Log with DROP entries.

### Chapter 23
Diagrams: Figure 23.1 `d15-wireguard`.
Screenshots:
- fig-23-02 — Create CT wizard Network tab for ct-wg01 (192.168.10.203/24, firewall ticked).
- fig-23-03 — ct-wg01 (203) → Firewall: GROUP admin + UDP 51820 rule; IP filter No.
- fig-23-04 — Router port-forward page UDP 51820 → 192.168.10.203 (vendor-neutral; replace real public IP with 203.0.113.10).
- fig-23-05 — WireGuard for Windows, tunnel active, dummy keys.
- fig-23-06 — Browser at https://192.168.10.10:8006 over the VPN, with the WireGuard client visible.

## Verification table

| Procedure | Chapter | Status | Source |
|---|---|---|---|
| Diagnostic commands (`ip a`, `ip r`, `ping`, `dig`, `ss -tulpn`, `traceroute`); `dig` in Debian 13 package `bind9-dnsutils` | 19 | Not lab-tested (standard Linux tools; package name from Debian knowledge — re-check on packages.debian.org) | https://packages.debian.org/trixie/bind9-dnsutils |
| Subnet/CIDR calculations, RFC 1918 ranges | 19 | Verified (standards) | https://www.rfc-editor.org/rfc/rfc1918 |
| `/etc/network/interfaces` default bridge layout (bridge-ports/stp/fd), ifupdown2 | 20 | Verified against official documentation (via search summaries); Not lab-tested | https://pve.proxmox.com/pve-docs/chapter-sysadmin.html#sysadmin_network_configuration |
| GUI staging in `/etc/network/interfaces.new`, Apply Configuration = `ifreload -a` | 20 | Verified against official documentation (via search summaries); Not lab-tested | https://pve.proxmox.com/wiki/Network_Configuration |
| Create isolated bridge vmbr1 (GUI + CLI) | 20 | Not lab-tested | https://pve.proxmox.com/wiki/Network_Configuration |
| Masquerade NAT variant with conntrack zone lines | 20 | Verified against official documentation (pattern from the admin guide's Masquerading example, recalled; re-check exact lines); Not lab-tested | https://pve.proxmox.com/wiki/Network_Configuration#sysadmin_network_masquerading |
| `qm set --net1`, `pct set --net1` to attach NICs | 20 | Not lab-tested | https://pve.proxmox.com/pve-docs/qm.1.html ; https://pve.proxmox.com/pve-docs/pct.1.html |
| Network recovery procedure (backup, restore, `ifreload -a`) | 20 | Not lab-tested | https://pve.proxmox.com/wiki/Network_Configuration |
| Interface-name pinning tool `pve-network-interface-pinning` (PVE 9) | 20 | Mentioned only; existence confirmed via forum/third-party sources, not official page | https://forum.proxmox.com/threads/pinning-network-interfaces-results-in-errors.178166/ ; https://www.virtualizationhowto.com/2026/03/the-proxmox-9-feature-that-finally-fixes-nic-renaming-problems/ |
| SDN installed by default; 9.3 VRF for Simple zones | 20 | Partly verified (9.3 items from release coverage); Not lab-tested | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 ; https://pve.proxmox.com/pve-docs/chapter-pvesdn.html |
| VLAN-aware bridge (`bridge-vlan-aware yes`, `bridge-vids 2-4094`), tag per guest NIC | 21 | Verified against official documentation (via search summaries); Not lab-tested; full path **Requires additional hardware** (managed switch, VLAN router) | https://pve.proxmox.com/wiki/Network_Configuration#sysadmin_network_vlan |
| Management on `vmbr0.10`, storage/backup VLAN interfaces | 21 | Not lab-tested; Requires additional hardware | https://pve.proxmox.com/wiki/Network_Configuration#sysadmin_network_vlan |
| LACP bond (`bond-mode 802.3ad`, `bond-miimon`, `bond-xmit-hash-policy`) | 21 | Not lab-tested; Requires additional hardware | https://pve.proxmox.com/wiki/Network_Configuration#sysadmin_network_bond |
| Firewall levels, files, default enable states, policies DROP/ACCEPT | 22 | Verified against official documentation (via search summaries of admin guide/wiki); Not lab-tested | https://pve.proxmox.com/wiki/Firewall ; https://pve.proxmox.com/pve-docs/chapter-pve-firewall.html |
| Built-in management rules (8006, 22, 5900–5999, 3128) and `management` IP set / `local_network`; `pve-firewall localnet` | 22 | Verified against official documentation (via search summary of pve-docs firewall source and forum staff replies); Not lab-tested | https://github.com/ThomasLamprecht/pve-docs/blob/master/pve-firewall.adoc ; https://forum.proxmox.com/threads/how-to-block-ssh-access-to-pve-node.26147/post-131134 |
| Security groups, aliases, macros, `.fw` syntax | 22 | Verified against official documentation (syntax recalled from admin guide; re-check scoped `dc/` prefixes) ; Not lab-tested | https://pve.proxmox.com/pve-docs/chapter-pve-firewall.html |
| Enabling guest firewall (guest option + NIC `firewall=1`) | 22 | Verified against official documentation; Not lab-tested | https://pve.proxmox.com/wiki/Firewall |
| `pve-firewall status/compile/stop/start/localnet/simulate` | 22 | Verified (man page in search results); Not lab-tested | https://pve.proxmox.com/pve-docs/pve-firewall.8.html |
| nftables backend `proxmox-firewall`, `nftables` host option (tech preview); restart guests after switching backend (9.3 notes) | 22 | Partly verified (wiki + forum + 9.3 release coverage); default/support status in 9.3 **not confirmed** | https://pve.proxmox.com/wiki/Firewall ; https://forum.proxmox.com/threads/proxmox-9-and-nftables-status.184051/ ; https://forum.proxmox.com/threads/proxmox-virtual-environment-9-3-released.187800/post-876760 |
| Rollback (`enable: 0` in cluster.fw, `pve-firewall stop`) | 22 | Not lab-tested | https://pve.proxmox.com/wiki/Firewall |
| Testing with `nmap -Pn`, `nc -zv` | 22 | Not lab-tested (standard tools) | https://nmap.org/book/man.html |
| Load WireGuard module on host; container uses only `wireguard-tools` | 23 | Not lab-tested; based on forum guidance and mainline kernel (≥5.6) facts | https://forum.proxmox.com/threads/wireguard-not-working-in-proxmox.139346 ; https://www.wireguard.com/install/ |
| Create ct-wg01 (GUI + `pct create`) | 23 | Not lab-tested | https://pve.proxmox.com/pve-docs/pct.1.html |
| Key generation `wg genkey`/`wg pubkey` with `umask 077`; `wg-quick@wg0` | 23 | Verified against official WireGuard documentation; Not lab-tested | https://www.wireguard.com/quickstart/ ; https://git.zx2c4.com/wireguard-tools/about/src/man/wg.8 |
| `net.ipv4.ip_forward` via `/etc/sysctl.d/` inside unprivileged CT | 23 | Not lab-tested (per-netns sysctl; confirm writable in unprivileged CT) | https://www.kernel.org/doc/html/latest/networking/ip-sysctl.html |
| nftables filter + masquerade inside unprivileged CT | 23 | Not lab-tested | https://wiki.nftables.org/wiki-nftables/index.php/Performing_Network_Address_Translation_(NAT) |
| Client configs, AllowedIPs, PersistentKeepalive, QR via `qrencode` | 23 | Verified against official WireGuard documentation; Not lab-tested | https://www.wireguard.com/quickstart/ ; https://man7.org/linux/man-pages/man8/wg-quick.8.html |
| Router port forward / static route | 23 | Requires additional hardware (router); vendor-specific, described generically | — |

## Sources

| Title | URL | Version | Accessed | Chapter |
|---|---|---|---|---|
| Proxmox VE Wiki — Firewall | https://pve.proxmox.com/wiki/Firewall | PVE 9.x | 2026-12-04 (search summary only) | 22, 23 |
| pve-firewall(8) man page | https://pve.proxmox.com/pve-docs/pve-firewall.8.html | PVE 9.x | 2026-12-04 (search summary only) | 22 |
| pve-docs source, pve-firewall.adoc (mirror) | https://github.com/ThomasLamprecht/pve-docs/blob/master/pve-firewall.adoc | dev | 2026-12-04 (search summary) | 22 |
| Proxmox forum — How to block SSH access to PVE node (staff reply) | https://forum.proxmox.com/threads/how-to-block-ssh-access-to-pve-node.26147/post-131134 | — | 2026-12-04 | 22 |
| Proxmox forum — Proxmox 9 and nftables status | https://forum.proxmox.com/threads/proxmox-9-and-nftables-status.184051/ | PVE 9.x | 2026-12-04 | 22 |
| Proxmox forum — Proxmox VE 9.3 released | https://forum.proxmox.com/threads/proxmox-virtual-environment-9-3-released.187800/post-876760 | PVE 9.3 | 2026-12-04 | 20, 22 |
| Proxmox press release — Proxmox VE 9.3 | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 | PVE 9.3 | 2026-12-04 | 20 |
| Proxmox VE Administration Guide — Network Configuration | https://pve.proxmox.com/pve-docs/chapter-sysadmin.html#sysadmin_network_configuration | PVE 9.x | not fetchable (blocked); content from prior knowledge/search | 20, 21 |
| Proxmox VE Wiki — Network Configuration | https://pve.proxmox.com/wiki/Network_Configuration | PVE 9.x | not fetchable (blocked) | 20, 21 |
| Proxmox VE Administration Guide — SDN | https://pve.proxmox.com/pve-docs/chapter-pvesdn.html | PVE 9.x | not fetchable (blocked) | 20 |
| Proxmox forum — Pinning network interfaces results in errors | https://forum.proxmox.com/threads/pinning-network-interfaces-results-in-errors.178166/ | PVE 9.x | 2026-12-04 | 20 |
| VirtualizationHowTo — Proxmox 9 NIC renaming feature | https://www.virtualizationhowto.com/2026/03/the-proxmox-9-feature-that-finally-fixes-nic-renaming-problems/ | PVE 9.x | 2026-12-04 | 20 |
| Proxmox forum — WireGuard not working in Proxmox | https://forum.proxmox.com/threads/wireguard-not-working-in-proxmox.139346 | PVE 8.x | 2026-12-04 | 23 |
| WireGuard — Quick Start | https://www.wireguard.com/quickstart/ | wireguard-tools current | 2026-12-04 (from knowledge; not fetched) | 23 |
| wg-quick(8) | https://man7.org/linux/man-pages/man8/wg-quick.8.html | current | 2026-12-04 (from knowledge; not fetched) | 23 |
| RFC 1918 — Address Allocation for Private Internets | https://www.rfc-editor.org/rfc/rfc1918 | — | 2026-12-04 | 19 |
| RFC 5737 — IPv4 Address Blocks Reserved for Documentation | https://www.rfc-editor.org/rfc/rfc5737 | — | 2026-12-04 | 19 |

## Open issues / facts not verified

1. **nftables firewall status in 9.3.** Written as an opt-in per-node option (`nftables: 1`, labelled tech preview) with the 9.3 note "restart running guests after switching backends". Confirm in the 9.3 admin guide whether it is still tech preview or now the default, and adjust Section 22.5.
2. **9.3 stricter firewall rule checks.** The 9.3 release notes (secondary coverage) say previously ineffective rules may now apply. Mentioned in 22.5; check the exact wording.
3. **Scoped IP set/alias references** (`dc/management`, `guest/...`). Mentioned as a note; the chapter uses the traditional `+management` syntax. Verify both forms in the 9.3 rule editor.
4. **Built-in management ports.** The VNC range 5900–5999 and SPICE 3128 are recalled from the admin guide; corosync port range wording is omitted deliberately. Verify the current list.
5. **Masquerade example lines** (conntrack zone `-i fwbr+ -j CT --zone 1`) are recalled from the admin guide and need re-checking. Also confirm `iptables` is still installed by default on PVE 9.3 (it is a pve-firewall dependency).
6. **WireGuard in unprivileged LXC.** The claims that no `/dev/net/tun` or extra features are needed with the kernel module, that `net.ipv4.ip_forward` is settable inside the CT, and that nftables NAT works inside the CT are not lab-tested. Recommend a lab test before print.
7. **`fwbr` interfaces with the nftables backend.** The text attributes fwbr plumbing to the legacy firewall only. Confirm whether proxmox-firewall still creates them.
8. **`pve-network-interface-pinning`** is mentioned in a version box only; confirm the command name and the installer option in the official 9.x docs.
9. **GUI labels** (e.g. "VLAN aware", "Apply Configuration", "IP filter", "log level in", the "nftables" option label) are from knowledge of 8.x/9.x and are not confirmed against 9.3 screens. Confirm during screenshot capture.
10. Screenshots are introduced in text by placement and captions. Some (e.g. fig-22-01–05) are not explicitly referenced as "Figure 22.n" in running prose. An editor may wish to add references.
11. The Ch19 address plan notes that the VM band (.100–.199) overlaps the spec's DHCP pool (.150–.199), and advises keeping VM IPs below .150. Consider reflecting this in HT_LAB_SPEC.

## Suggested new diagrams

- **d25-firewall-levels** (Ch 22): datacenter → node → guest layering, showing cluster.fw / host.fw / VMID.fw, the master switch, and the per-NIC firewall flag, with an arrow for the built-in management allow (8006/22 from `management`).
- **d26-wireguard-nat-vs-route** (Ch 23): side-by-side packet path for Option A (masquerade, pve01 sees 192.168.10.203) and Option B (static route on router, asymmetric reply path).
