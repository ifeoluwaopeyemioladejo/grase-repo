# Chapter 21 — VLANs and Network Segmentation {#ch21}

Right now every HT Lab device shares one flat network. pve01's management interface, the Windows test VM, the file server and, soon, an internet-facing reverse proxy all sit on 192.168.10.0/24. If any one of them is compromised, it can reach every other one directly, including the Proxmox web interface at 192.168.10.10:8006.

**Segmentation** fixes this by dividing the network into separate zones, so that traffic between zones has to pass through a router or firewall where you can control it. The standard tool for segmentation on Ethernet is the **Virtual Local Area Network (VLAN)**. In this chapter you will learn how VLANs work, what hardware they need, and how HT Lab's optional segmentation design maps onto Proxmox VE. You will configure `vmbr0` as a VLAN-aware bridge, place a guest in a VLAN by setting a single **VLAN Tag** field, and then look at the advanced layout: management on its own VLAN interface, dedicated storage and backup VLANs, and bonded NICs.

::: note
**This is the optional advanced path.** Parts Four to Six of this book keep all guests on the flat 192.168.10.0/24 network so that every reader can follow along with a basic home router. You can complete the rest of the book without VLANs. If you do not yet have a managed switch and a VLAN-capable router, read this chapter for the concepts and try Section 21.8, which needs only pve01. Come back to the rest when you have the hardware.
:::

## 21.1 Learning objectives

By the end of this chapter you will be able to:

- explain what a VLAN is and how 802.1Q tagging carries several VLANs over one cable;
- distinguish trunk (tagged) ports from access (untagged) ports, and explain the native VLAN/PVID;
- list the switch and router features that a VLAN design needs;
- describe the HT Lab segmentation design (VLANs 10, 20, 30, 40, 50 and 60);
- configure a VLAN-aware `vmbr0` and assign guests to VLANs with a tag;
- describe the advanced configuration: management on `vmbr0.10`, storage and backup VLANs, and LACP bonding;
- plan a VLAN change on pve01 without locking yourself out.

**Prerequisites**

- Chapters 19 and 20, including a tested console-access route and the network backup and revert procedure (Section 20.6).
- For the full design: a **managed switch** that supports 802.1Q VLANs (HT Lab's `switch01`, 192.168.10.2), and a **router or firewall** that supports VLAN sub-interfaces and inter-VLAN routing.

## 21.2 What a VLAN is

A switch normally forms one *broadcast domain*: every device plugged into it is on the same Layer 2 network and receives the others' broadcasts. A **VLAN** splits one physical switch into several logical switches. Devices in VLAN 20 can talk to each other directly, but they cannot reach devices in VLAN 30 unless a router passes the traffic between them, just as if they were plugged into two separate switches.

By convention, each VLAN carries one IP subnet. In HT Lab the VLAN number and the third octet match (VLAN 20 is 192.168.20.0/24), which makes addresses easy to read.

## 21.3 802.1Q tagging, trunks and access ports

How does one cable carry several VLANs? The IEEE **802.1Q** standard adds a 4-byte **tag** to each Ethernet frame. The tag contains a 12-bit **VLAN ID** (1–4094 are usable). A device that receives a tagged frame knows which VLAN it belongs to.

Switch ports work in one of two ways:

- **Access port (untagged).** The port belongs to a single VLAN. Frames leave it without a tag, so an ordinary device (a PC, a printer) never knows VLANs exist. The switch adds the tag internally when frames arrive. Some vendors call this "untagged member of VLAN *n*".
- **Trunk port (tagged).** The port carries several VLANs, each frame tagged with its VLAN ID. You use trunks between switches, to routers, and to hypervisors such as pve01, which need to place different guests in different VLANs. Some vendors call this "tagged member of VLANs *a, b, c*".

A trunk usually also has one **native VLAN**, also called the **Port VLAN ID (PVID)**: frames in that VLAN cross the trunk *untagged*, and untagged frames arriving on the port are assigned to it. Native VLAN mismatches are one of the most common VLAN faults. If the switch thinks the native VLAN is 1 and pve01 sends untagged management traffic expecting it to land in VLAN 10, management traffic ends up in the wrong network.

| Port type | Carries | Tagging on the wire | Typical device |
|---|---|---|---|
| Access | one VLAN | untagged | PC, printer, NAS without VLAN support |
| Trunk | many VLANs | tagged (plus optional untagged native VLAN) | hypervisor, router, another switch |

Table 21.1 — Access and trunk ports

## 21.4 What you need

### 21.4.1 A managed switch

An unmanaged home switch passes tagged frames unpredictably or strips them. For VLANs you need a **managed** (or "smart managed") switch with:

- 802.1Q VLAN support, with per-port tagged/untagged membership;
- configurable PVID / native VLAN per port;
- a management interface you can put in the management VLAN (switch01 at 192.168.10.2);
- optionally, Link Aggregation Control Protocol (LACP, IEEE 802.3ad/802.1AX) if you plan to bond NICs.

### 21.4.2 A router or firewall that can route between VLANs

Devices in different VLANs can only talk through a router. That router is also where you decide *what* may cross, for example "SERVERS may reach the internet, GUEST may not reach MGMT". Options include:

- a small-business router with VLAN sub-interfaces and per-VLAN firewall rules;
- a dedicated firewall appliance, or a firewall distribution such as **OPNsense** or **pfSense**, on its own hardware, connected to the switch by a trunk port. This is often called "router on a stick", because one link carries every VLAN to the router;
- a firewall VM on Proxmox itself. This is possible, but if pve01 goes down, the whole network's routing goes with it. That is not recommended for your first VLAN build.

Many consumer internet routers cannot do VLANs at all. Check yours before buying anything else.

::: production
**Lab versus production.** In a business, inter-VLAN routing and filtering should run on a dedicated, supported firewall with its configuration backed up, not on a guest of the hypervisor it protects. Document every VLAN, its subnet, gateway and allowed flows, and keep a diagram up to date.
:::

## 21.5 The HT Lab segmentation design

HT Lab's optional VLAN design is shown in Table 21.2 and Figure 21.1.

| VLAN | Name | Subnet | Gateway | Use |
|---|---|---|---|---|
| 10 | MGMT | 192.168.10.0/24 | 192.168.10.1 | Proxmox hosts, PBS, switch, admin |
| 20 | SERVERS | 192.168.20.0/24 | 192.168.20.1 | Production application guests |
| 30 | GUEST | 192.168.30.0/24 | 192.168.30.1 | Untrusted / test VMs |
| 40 | STORAGE | 192.168.40.0/24 | none | NFS/iSCSI storage traffic |
| 50 | BACKUP | 192.168.50.0/24 | none | PBS replication / backup traffic |
| 60 | DMZ | 192.168.60.0/24 | 192.168.60.1 | Internet-facing reverse proxy |

Table 21.2 — HT Lab VLAN design

![Figure 21.1 — HT Lab VLAN segmentation: VLAN-aware vmbr0 trunked to switch01 and the router/firewall](../../05_Diagrams/svg/d11-vlan-segmentation.svg){#fig-21-01}

The reasoning behind the design:

- **MGMT (10)** keeps the existing 192.168.10.0/24 addresses, so pve01, pbs01, nas01's management address and switch01 do not need renumbering. Only administrators, and the VPN in Chapter 23, should be able to reach it.
- **SERVERS (20)** would hold application guests such as ct-files01 and ct-db01. They reach the internet through 192.168.20.1, and you choose exactly which flows from other VLANs are allowed (for example, SMB 445 from admin devices to ct-files01).
- **GUEST (30)** is for untrusted or test machines. Its firewall rules permit internet access but nothing internal.
- **STORAGE (40)** and **BACKUP (50)** have **no gateway**: they are deliberately non-routed, Layer 2-only networks between hosts. Storage and backup traffic stays off the management network, and nothing on the internet can ever reach them. Each host that needs them gets an extra address, for example pve01 on 192.168.40.10 and nas01 on 192.168.40.20.
- **DMZ (60)**, the "demilitarised zone", is where an internet-facing reverse proxy such as vm-docker01 would live. If it is compromised, the attacker lands in a zone that is firewalled from everything else.

::: note
Throughout the rest of this book the HT Lab inventory keeps guests on the flat network, so that their addresses in Chapter 4 stay valid. If you adopt VLANs, keep your own table of new addresses. A simple rule is to keep the last octet: vm-docker01 becomes 192.168.60.110 in the DMZ, ct-db01 becomes 192.168.20.202.
:::

## 21.6 How Proxmox VE handles VLANs

Proxmox VE offers two styles.

1. **VLAN-aware bridge (recommended).** Tick **VLAN aware** on `vmbr0`. The bridge then behaves like a managed switch with a trunk uplink. Each guest NIC gets a **VLAN Tag**, and the bridge adds or removes tags for that guest automatically. The guest itself sees untagged traffic and needs no VLAN configuration. A NIC with no tag uses the bridge's untagged/native VLAN.
2. **Traditional VLAN bridges.** One bridge per VLAN, each attached to a VLAN sub-interface such as `eno1.20`. This works, but it needs a new bridge for every VLAN.

This book uses the VLAN-aware style. In `/etc/network/interfaces` it adds two lines to the bridge:

```ini
        bridge-vlan-aware yes
        # VLAN IDs the bridge may carry (Proxmox default range)
        bridge-vids 2-4094
```

## 21.7 Before you change vmbr0

::: warning
**Turning on VLAN awareness or moving the management IP can cut off pve01.** The setting changes how `vmbr0` treats frames, and the switch port that pve01 is plugged into must be reconfigured to match. If either side is wrong, the host disappears from the network. **Check first:** confirm console or IPMI access, back up `/etc/network/interfaces` (Section 20.6.1), and write down the current switch-port configuration for pve01. **Recover:** from the console, restore the backup and run `ifreload -a`. Separately, from the switch's own console or a device still in the management VLAN, put pve01's switch port back to its previous settings.
:::

Change one side at a time, and in an order where each step still works:

1. Configure the VLANs on the router/firewall and switch first, *without* touching pve01's port.
2. Make `vmbr0` VLAN-aware on pve01 *while the switch port is still untagged in VLAN 10*. Management keeps working, because untagged traffic still lands in VLAN 10.
3. Change pve01's switch port to a trunk: native/PVID VLAN 10 untagged, plus VLANs 20, 30, 40, 50 and 60 tagged.
4. Only then put guests in other VLANs.

## 21.8 Beginner configuration: one VLAN-aware bridge, a tag per guest

### 21.8.1 Make vmbr0 VLAN-aware

**GUI:** **pve01 → System → Network** → select `vmbr0` → **Edit** → tick **VLAN aware** → **OK**. Review the diff. It should add only `bridge-vlan-aware yes` and `bridge-vids 2-4094`, and must leave the address, gateway and bridge ports unchanged. Then click **Apply Configuration**.

::: {.screenshot id="fig-21-02"}
**Figure 21.2 —** Making vmbr0 VLAN aware.
*Capture:* Edit: Linux Bridge dialog for vmbr0 with VLAN aware ticked; IPv4/CIDR 192.168.10.10/24, Gateway 192.168.10.1, Bridge ports eno1 unchanged.
:::

The resulting stanza (the companion file `interfaces.vlan-aware.example` contains an annotated copy):

```ini
auto vmbr0
iface vmbr0 inet static
        address 192.168.10.10/24
        gateway 192.168.10.1
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094
```

**CLI:** add the two lines with an editor, then run `ifreload -a`. Check the bridge's VLAN table:

```bash
bridge vlan show
```

Example output (illustrative — your values will differ):

```text
port              vlan-id
eno1              1 PVID Egress Untagged
                  2-4094
vmbr0             1 PVID Egress Untagged
tap100i0          1 PVID Egress Untagged
```

Inside the bridge, untagged traffic uses the bridge's default VLAN 1. That is *Linux's* internal number, not your switch's VLAN 1. Untagged frames leave `eno1` without a tag, and the switch puts them into whatever VLAN its port's PVID says, which in HT Lab is VLAN 10.

### 21.8.2 Configure the switch port

In switch01's web interface (menu names vary by vendor), set the port that pve01's `eno1` uses to:

- **untagged / PVID: VLAN 10**, so management traffic and untagged guests stay in MGMT;
- **tagged: VLANs 20, 30, 40, 50, 60**.

Set the router/firewall's port as a trunk too, with sub-interfaces 192.168.20.1, 192.168.30.1 and 192.168.60.1, and DHCP for each VLAN if wanted. Add firewall rules between VLANs that follow the reasoning in Section 21.5.

### 21.8.3 Put a guest in a VLAN

**GUI:** select the guest → **Hardware → Network Device** (VM) or **Network → net0** (CT) → **Edit** → **VLAN Tag:** `30` → **OK**. The guest now sits in VLAN 30. Change its IP configuration to match the new subnet (192.168.30.x/24, gateway 192.168.30.1).

::: {.screenshot id="fig-21-03"}
**Figure 21.3 —** Setting a VLAN tag on a VM network device.
*Capture:* vm-debian01 (100) → Hardware → Network Device edit dialog: Bridge vmbr0, VLAN Tag 30, Model VirtIO, Firewall ticked, MAC address field visible.
:::

**CLI (VM):** keep the existing MAC address, as you learnt in Section 20.8.1:

```bash
qm config 100 | grep ^net0
qm set 100 --net0 virtio=BC:24:11:5E:7A:01,bridge=vmbr0,firewall=1,tag=30
```

Replace the MAC with the one from your own `qm config` output.

**CLI (container):** the IP settings live in the same option, so restate them all:

```bash
pct set 200 --net0 name=eth0,bridge=vmbr0,firewall=1,tag=30,\
ip=192.168.30.200/24,gw=192.168.30.1
```

(Type the `pct set` command on one line. It is wrapped here for print, and the value must not contain spaces.)

::: tip
A VLAN tag is just a field on a guest NIC. To move a guest back to the flat network, clear the **VLAN Tag** field and restore its 192.168.10.x address.
:::

## 21.9 Advanced configuration

The beginner configuration leaves pve01's management IP on the untagged bridge. Larger or stricter designs tag *everything*, including management, and add storage and backup interfaces. The examples below show the shape of such a configuration. Treat them as patterns to adapt, not files to paste.

### 21.9.1 Management IP on a VLAN interface (vmbr0.10)

When the switch port is a pure trunk (no untagged VLAN), the host's address moves from `vmbr0` to a VLAN interface on top of it:

```ini
auto vmbr0
iface vmbr0 inet manual
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094

# Host management address, tagged VLAN 10
auto vmbr0.10
iface vmbr0.10 inet static
        address 192.168.10.10/24
        gateway 192.168.10.1
```

::: warning
**This change and the switch-port change must happen together**, which is the classic way to lose a remote host. **Check first:** do it only from the physical console or IPMI, never over the network you are reconfiguring. **Recover:** restore the backup interfaces file and `ifreload -a`, then return the switch port to "untagged VLAN 10".
:::

### 21.9.2 A storage (or backup) VLAN interface

To give pve01 an address in the non-routed STORAGE VLAN for NFS traffic to nas01 (Chapter 12), add a VLAN interface **without a gateway**:

```ini
auto vmbr0.40
iface vmbr0.40 inet static
        address 192.168.40.10/24
```

Then point the storage at nas01's STORAGE address (for example 192.168.40.20) instead of 192.168.10.20. Storage traffic now stays in VLAN 40. A BACKUP interface, `vmbr0.50` with 192.168.50.10/24, follows the same pattern for PBS traffic. Do not add a gateway to either one.

### 21.9.3 Bonding two NICs with LACP (brief)

A **bond** combines several physical NICs into one logical interface, for redundancy (if a cable fails, traffic continues) and, with several simultaneous connections, more total throughput. With **LACP** (mode `802.3ad`), the switch must be configured with a matching link-aggregation group on the same ports.

```ini
auto bond0
iface bond0 inet manual
        bond-slaves eno1 eno2
        bond-miimon 100
        bond-mode 802.3ad
        bond-xmit-hash-policy layer2+3

auto vmbr0
iface vmbr0 inet manual
        bridge-ports bond0
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094
```

A single connection (one file copy) still uses only one physical link, so bonding does not double the speed of one transfer. In HT Lab, `eno2` is reserved for the cluster network in Part Nine (10.0.0.0/24), so a bond would need additional ports. The example only shows the syntax. Proxmox's documentation recommends keeping cluster (corosync) traffic on its own dedicated link rather than sharing it with busy storage or guest traffic.

::: {.screenshot id="fig-21-04"}
**Figure 21.4 —** The Linux Bond creation dialog.
*Capture:* pve01 → System → Network → Create → Linux Bond: Slaves field, Mode LACP (802.3ad), Hash policy layer2+3. Cancel without applying.
:::

## 21.10 Security and safety considerations

- **VLANs are only as strong as the router rules between them.** If inter-VLAN routing allows "any to any", you have gained organisation but no security. Start from "deny between VLANs" and open specific flows.
- **Protect MGMT.** Only administrators and the VPN subnet (10.10.10.0/24, Chapter 23) should reach 192.168.10.10:8006. Chapter 22 adds a host firewall as a second layer.
- **Do not trust untagged defaults.** Avoid using switch VLAN 1 for anything important, and set explicit PVIDs on every port.
- **Guests cannot hop VLANs on a VLAN-aware bridge**, as long as you set the tag on the Proxmox side. A guest that configures VLAN tagging inside its own OS on an *untagged* NIC can send tagged frames, though. Leave **VLAN Tag** set on untrusted guests, so the bridge controls their membership.
- **Keep management of the switch itself in MGMT** and change its default password.

## 21.11 Common mistakes

- Making `vmbr0` VLAN-aware and switching the port to a trunk in the wrong order, or both at once over the network.
- Native VLAN/PVID mismatch between switch and expectations, so management traffic lands in the wrong VLAN.
- Forgetting to make the router's port a trunk for the new VLANs, so guests in VLAN 20 have no gateway.
- Setting a VLAN tag but leaving the guest's old 192.168.10.x address in place.
- Adding a gateway to the storage or backup VLAN interfaces.
- Expecting an unmanaged switch to carry tagged traffic.
- Using `qm set --net0` without the existing MAC.

## 21.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| pve01 unreachable after making vmbr0 VLAN-aware | Switch port already a trunk with no untagged VLAN 10, or `bridge-vids` excludes needed VLAN | Console: restore backup, `ifreload -a`; align switch port |
| Guest in VLAN 30 gets no DHCP address / no gateway | VLAN 30 not tagged on pve01's port or router port | Add VLAN 30 as tagged on both ports; check router sub-interface |
| Guest in VLAN 20 reaches VLAN 30 freely | Router allows all inter-VLAN traffic | Add deny rules between VLANs on the router/firewall |
| `bridge vlan show` lacks the VLAN on `eno1` | `bridge-vids` too narrow | Use `2-4094` or include the ID; `ifreload -a` |
| NFS slow or failing after moving to VLAN 40 | nas01 has no address in VLAN 40, or storage still points to old IP | Add nas01 STORAGE IP; update storage server address |
| Bond shows only one active link | Switch LAG not configured for LACP | Configure matching LACP group; check `cat /proc/net/bonding/bond0` |

Table 21.3 — VLAN troubleshooting

## 21.13 Practical exercise

**Part A (pve01 only, no managed switch needed):**

1. Back up `/etc/network/interfaces` and confirm console access.
2. Make `vmbr0` VLAN-aware (Section 21.8.1). Check that the web interface still works and that guests on `vmbr0` are unaffected.
3. Run `bridge vlan show` and identify the PVID and the tagged range on `eno1`.

**Part B (requires a managed switch and VLAN-capable router):**

4. Create VLAN 30 (GUEST) on the router with gateway 192.168.30.1 and a rule allowing internet access but blocking 192.168.10.0/24.
5. Configure pve01's switch port as untagged VLAN 10 plus tagged VLAN 30, following the order in Section 21.7.
6. Set **VLAN Tag 30** on vm-debian01's net0 and give it 192.168.30.100/24, gateway 192.168.30.1.
7. From vm-debian01, check that `ping 1.1.1.1` works and that `ping 192.168.10.10` fails.
8. Return vm-debian01 to the flat network (clear the tag, restore 192.168.10.100/24) so that later chapters match the book.

## 21.14 Verification checklist

- [ ] I can explain tagged, untagged and native VLAN in my own words.
- [ ] `vmbr0` is VLAN-aware and pve01 remains reachable at 192.168.10.10.
- [ ] `bridge vlan show` shows the expected VLANs on `eno1`.
- [ ] (Part B) A guest with VLAN Tag 30 reaches the internet but not MGMT.
- [ ] My VLAN table (IDs, subnets, gateways, allowed flows) is in the HT Lab documentation.
- [ ] I know how to restore networking from the console if a VLAN change fails.

## 21.15 Chapter summary

VLANs split one physical network into separate logical networks, and 802.1Q tags let a single trunk link carry many of them. Access ports serve ordinary devices untagged, trunk ports carry tagged traffic to hypervisors, routers and other switches, and the native VLAN (PVID) decides where untagged frames belong. Real segmentation needs a managed switch and a router or firewall that routes and filters between VLANs. In Proxmox VE, the simplest approach is a VLAN-aware `vmbr0` with a tag on each guest NIC. Stricter designs move management to `vmbr0.10`, add gateway-less storage and backup VLAN interfaces, and may bond NICs with LACP. HT Lab's six-VLAN design separates management, servers, untrusted guests, storage, backup and DMZ. Because every one of these changes can disconnect the host, you make them in a planned order with console access and a backup.

## 21.16 Review questions

1. What problem does network segmentation solve in a flat network like the original HT Lab?
2. What is an 802.1Q tag, and what range of VLAN IDs can it carry?
3. Explain the difference between an access port and a trunk port.
4. What is a native VLAN (PVID), and what goes wrong when it is mismatched?
5. Why do the HT Lab STORAGE (40) and BACKUP (50) VLANs have no gateway?
6. What two lines make a Linux bridge VLAN-aware in `/etc/network/interfaces`?
7. In what order should you enable VLAN awareness on `vmbr0` and change pve01's switch port to a trunk, and why?
8. Why is the management address moved to `vmbr0.10` in the advanced configuration, and what must change on the switch at the same time?
9. Does an LACP bond of two 1 GbE links make a single file copy run at 2 Gbit/s? Explain.
10. Why is running the only inter-VLAN firewall as a VM on pve01 risky?
