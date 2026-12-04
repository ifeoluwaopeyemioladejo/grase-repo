# Chapter 20 — Proxmox Virtual Networking {#ch20}

In Chapter 19 you saw that pve01's IP address lives on something called `vmbr0` rather than on the physical network card, and that every guest's virtual NIC is attached to `vmbr0` too. In this chapter you open that box. You will learn how a **Linux bridge** works as a software network switch inside pve01, which virtual interfaces Proxmox VE creates for VMs and containers, and how the network configuration file `/etc/network/interfaces` describes all of it.

Then you will make your first network change to HT Lab. You will add a second bridge, `vmbr1`: an isolated, private network with no physical port. It is used for experiments and, in Part Seven, for restore tests that must not collide with live guests. You will also see how to give such a network outbound internet access with NAT, and why HT Lab normally leaves that turned off.

Network changes on a remote server have one special danger: you can cut off the very connection you are using to make the change. So before you edit anything, this chapter builds a recovery plan.

## 20.1 Learning objectives

By the end of this chapter you will be able to:

- explain what a Linux bridge is and how `vmbr0` connects pve01, its guests and the physical network;
- identify physical and virtual interfaces on a Proxmox VE host (`eno1`, `vmbr0`, `tap`, `veth`, `fwbr`);
- read and annotate `/etc/network/interfaces` as managed by ifupdown2;
- stage network changes in the web interface and apply them safely with **Apply Configuration**;
- create an isolated bridge `vmbr1` and, optionally, a NAT (masquerade) configuration for it;
- connect VMs and containers to a chosen bridge, in the GUI and with `qm set` and `pct set`;
- prepare and use a recovery procedure if a network change locks you out.

**Prerequisites**

- Chapter 19 (IP addressing, gateways, NAT).
- pve01 at 192.168.10.10 with the default `vmbr0` created by the installer (Chapter 6).
- **Console access to pve01 that does not depend on the network**: a monitor and keyboard, or an out-of-band interface (IPMI, iDRAC, iLO). This is mandatory for the practical sections.
- At least one guest you can move between bridges, such as vm-debian01 (100).

## 20.2 The Linux bridge: a switch inside your server

A physical network switch has several ports. It learns which MAC address sits behind which port and forwards Ethernet frames only where they need to go. A **Linux bridge** does the same job in software, inside the Linux kernel. Proxmox VE names its bridges `vmbr0`, `vmbr1` and so on ("virtual machine bridge").

When you installed pve01, the installer did three things:

1. created `vmbr0`;
2. attached the physical NIC `eno1` to it as a *bridge port*, which acts like the uplink cable from your virtual switch to your real switch;
3. put the host's own address, 192.168.10.10/24, on `vmbr0` itself.

Every guest you created afterwards got a virtual NIC, and Proxmox plugged that NIC into `vmbr0` as another bridge port. So vm-debian01, ct-files01, pve01's own management address and the outside world all share one Layer 2 network, which is why they can all reach each other at 192.168.10.x. Figure 20.1 shows this arrangement.

![Figure 20.1 — Linux bridges in HT Lab: eno1 uplink to vmbr0, guest tap/veth interfaces, isolated vmbr1](../../05_Diagrams/svg/d10-linux-bridge.svg){#fig-20-01}

Why is the host's IP on the bridge and not on `eno1`? Once `eno1` becomes a bridge port, it behaves like a cable. It carries frames but no longer has an address of its own. The host takes part in the network like any other device plugged into the virtual switch, through the bridge.

::: note
**Linux bridge or Open vSwitch?** Proxmox VE also supports Open vSwitch (OVS), a more programmable virtual switch. The default Linux bridge is simpler, well documented and fully sufficient for HT Lab, including VLANs (Chapter 21). This book uses Linux bridges only.
:::

## 20.3 Physical and virtual interfaces

Run `ip -br link` on pve01 and you will see several kinds of interface. The `-br` flag gives brief output, one line per interface.

| Name pattern | Type | What it is |
|---|---|---|
| `eno1`, `enp1s0`, `nic0` | physical | A real network port. The name depends on your hardware and on whether interface-name pinning is used (see the note below) |
| `vmbr0`, `vmbr1` | bridge | Software switch. May carry the host's IP |
| `tap100i0` | tap | VM 100's virtual NIC, interface index 0 (net0), created by QEMU when the VM starts |
| `veth200i0` | veth | Host end of a virtual Ethernet pair for container 200's net0. The other end appears as `eth0` inside the container |
| `fwbr100i0`, `fwpr100p0`, `fwln100i0` | firewall bridge/veth | Extra plumbing created when a guest NIC has the firewall option enabled, so that the legacy (iptables-based) firewall can filter that NIC's traffic |
| `bond0` | bond | Two or more physical ports combined (Chapter 21) |
| `vmbr0.10` | VLAN interface | A VLAN sub-interface of a bridge (Chapter 21) |

Table 20.1 — Interface types on a Proxmox VE host

Guest interfaces appear only while the guest is running. If you see `fwbr` interfaces, a guest NIC has its **Firewall** checkbox ticked. That is normal, and Chapter 22 explains when it takes effect.

::: version
**Interface names and pinning in Proxmox VE 9.** Physical NIC names come from the kernel's predictable naming scheme and can change after a kernel or firmware update, or after you add a PCIe card. A changed name breaks `bridge-ports eno1` and leaves the host offline. Proxmox VE 9 includes a tool, `pve-network-interface-pinning`, that pins names to MAC addresses (for example as `nic0`, `nic1`), and the 9.x installer can apply pinning during installation. This book keeps using `eno1` and `eno2` in examples. Check the current Administration Guide (*Network Configuration* section) before using the tool, and have console access ready, because it rewrites `/etc/network/interfaces` and needs a reboot.
:::

## 20.4 Reading /etc/network/interfaces

Proxmox VE uses **ifupdown2**, a modern implementation of Debian's classic network configuration tools. The configuration lives in `/etc/network/interfaces`. On a freshly installed pve01 it looks like this. The comments are added here for explanation and are not in the installer's file.

```ini
# Loopback interface: the host talking to itself (127.0.0.1)
auto lo
iface lo inet loopback

# Physical NIC. "manual" = bring it up, but give it no address:
# it is only a port of vmbr0.
iface eno1 inet manual

# The bridge. "auto" = start at boot.
auto vmbr0
iface vmbr0 inet static
        # Host management address and prefix length
        address 192.168.10.10/24
        # Default gateway (the router)
        gateway 192.168.10.1
        # Physical port(s) plugged into this virtual switch
        bridge-ports eno1
        # Spanning Tree Protocol off (no loops in a simple lab)
        bridge-stp off
        # Forwarding delay 0: ports forward immediately
        bridge-fd 0

# Include extra files, e.g. generated by SDN
source /etc/network/interfaces.d/*
```

The keywords you need to know:

- **`auto <iface>`** brings the interface up at boot and on reload.
- **`iface <name> inet static | manual | dhcp`**: `static` means you specify the address, `manual` means bring the interface up with no address, and `dhcp` means ask a DHCP server (rare on a hypervisor).
- **`address` / `gateway`** set the host's IP in CIDR form and its default route. Only *one* interface should carry the default gateway.
- **`bridge-ports`** lists the physical (or bond/VLAN) interfaces attached to the bridge. Write `none` for a bridge with no uplink.
- **`bridge-stp` / `bridge-fd`** control Spanning Tree Protocol (STP), which prevents switching loops, and the forwarding delay. Proxmox defaults of `off` and `0` suit a host with a single uplink.
- **`source`** reads additional files. Leave this line in place. Proxmox VE's Software-Defined Networking (SDN) feature writes its generated configuration to `/etc/network/interfaces.d/`.

::: note
Your file may differ slightly. It may contain your own NIC names, extra unused NICs listed as `iface eno2 inet manual`, or an IPv6 address. That is expected. Do not "tidy up" the file to match the book exactly.
:::

## 20.5 How network changes are applied

The web interface does not edit `/etc/network/interfaces` directly. When you create or edit an interface under **Node → System → Network**, Proxmox VE writes your changes to a staging file, **`/etc/network/interfaces.new`**, and shows a pending-changes view (a *diff*) at the bottom of the panel. Nothing happens to the running network until you click **Apply Configuration**. Proxmox then moves the new file into place and runs **`ifreload -a`**, which compares the desired configuration with the current state and changes only what differs. The **Revert** button discards the staged changes.

There are two important consequences:

1. You can prepare several changes, review the diff, and apply them together.
2. If you edit `/etc/network/interfaces` by hand while a `.new` file exists, the GUI may later overwrite your hand edits with its staged version. Choose one method per change: either apply or revert pending GUI changes before hand-editing.

From the shell, the equivalent of **Apply Configuration** after a manual edit is:

```bash
ifreload -a
```

::: {.screenshot id="fig-20-02"}
**Figure 20.2 —** The node network panel with pending changes.
*Capture:* pve01 → System → Network after creating vmbr1 but before applying: list shows vmbr1, and the "Pending changes" diff at the bottom shows the added lines. Buttons Create, Revert, Edit, Remove, Apply Configuration visible.
:::

## 20.6 Before you change anything: the recovery plan

::: warning
**Network changes can disconnect pve01.** A typo in an address, a gateway on the wrong interface, or removing `eno1` from `vmbr0` takes the host off the network, along with your browser session and SSH, and every guest on that bridge with it. **Check first:** make sure you can log in at pve01's physical console (monitor and keyboard) or through IPMI/iDRAC/iLO, and do the back-up step below. **Recover:** restore the backup file from the console and run `ifreload -a` (Section 20.6.2).
:::

### 20.6.1 Take a backup

From the pve01 shell:

```bash
cp /etc/network/interfaces \
   /root/interfaces.backup-$(date +%Y%m%d-%H%M)
ls -l /root/interfaces.backup-*
```

Also write down the current address, gateway and bridge ports on paper. If the host is offline, you cannot look them up in the web interface.

Confirm that you can log in at the console *now*, as `root` with your password, before you need it. Do not wait until something has broken.

### 20.6.2 The revert procedure

If you lose access after applying a change:

1. Go to the physical console (or IPMI) and log in as `root`.
2. Check what is wrong. `ip -br a` shows whether `vmbr0` has its address, and `ip r` shows whether there is a default route.
3. Remove any staged GUI file and restore the backup:

    ```bash
    rm -f /etc/network/interfaces.new
    cp /root/interfaces.backup-YYYYMMDD-HHMM \
       /etc/network/interfaces
    ifreload -a
    ```

4. Test with `ping -c 3 192.168.10.1`, then reload the web interface from the admin PC.
5. If `ifreload -a` reports errors, read them carefully: ifupdown2 names the line or interface it does not like. As a last resort, `systemctl restart networking` or a reboot applies the restored file.

::: tip
Always keep at least one working path into the host. When you change something risky over SSH, open a *second* SSH session before you apply. Established sessions sometimes survive a change that blocks new ones, which gives you a way back.
:::

## 20.7 Walkthrough: create the isolated bridge vmbr1

HT Lab's `vmbr1` is a private switch with no physical port. Guests attached to it can talk to each other, but they cannot reach the LAN, the internet, or pve01's management address. That makes it the right place for:

- restore tests in Part Seven, where a restored copy of ct-files01 (as ID 9201) must not appear on the live network with a duplicate IP;
- experiments with untrusted software;
- practising network configuration without risk to `vmbr0`.

HT Lab uses the subnet 10.99.0.0/24 on `vmbr1`. In the fully isolated version, the host itself gets **no** address on `vmbr1`, so guests on it cannot reach the Proxmox web interface either.

Adding a new bridge with no ports is a low-risk change, because it does not touch `vmbr0`. Take the backup in Section 20.6.1 anyway, so the habit sticks.

### 20.7.1 In the web interface

1. Select **Datacenter → pve01 → System → Network**.
2. Click **Create → Linux Bridge**.
3. Fill in the dialog:
    - **Name:** `vmbr1`
    - **IPv4/CIDR:** leave empty (isolated)
    - **Gateway (IPv4):** leave empty. Never add a second default gateway
    - **Autostart:** ticked
    - **VLAN aware:** unticked
    - **Bridge ports:** leave empty
    - **Comment:** `Isolated lab / restore-test network 10.99.0.0/24`
4. Click **Create**. The bridge appears in the list, and the pending-changes diff shows the new lines.
5. Review the diff. It should only *add* a `vmbr1` stanza. If it shows changes to `vmbr0`, click **Revert** and start again.
6. Click **Apply Configuration**.

::: {.screenshot id="fig-20-03"}
**Figure 20.3 —** Creating the isolated bridge vmbr1.
*Capture:* Create: Linux Bridge dialog with Name vmbr1, IPv4/CIDR empty, Gateway empty, Autostart ticked, VLAN aware unticked, Bridge ports empty, Comment filled in.
:::

### 20.7.2 The resulting configuration (and the CLI equivalent)

After applying, `/etc/network/interfaces` contains a new stanza similar to:

```ini
auto vmbr1
iface vmbr1 inet manual
        bridge-ports none
        bridge-stp off
        bridge-fd 0
#Isolated lab / restore-test network 10.99.0.0/24
```

To make the same change from the shell, append that stanza with a text editor (`nano /etc/network/interfaces`), save, and run `ifreload -a`. Confirm the result:

```bash
ip -br link show vmbr1
bridge link show
```

`bridge link show` lists which interfaces are attached to which bridge. At this point nothing is attached to `vmbr1` yet.

### 20.7.3 Optional: give vmbr1 outbound internet with NAT

Sometimes a lab network needs to download packages while staying invisible to the LAN. You can do that by giving the *host* an address on `vmbr1` (10.99.0.1) and letting it **masquerade** outbound traffic, just as your router does for the whole LAN (Section 19.9). The Proxmox VE Administration Guide documents this pattern. An adapted version for HT Lab looks like this:

```ini
auto vmbr1
iface vmbr1 inet static
        address 10.99.0.1/24
        bridge-ports none
        bridge-stp off
        bridge-fd 0
        # Let the kernel route between vmbr1 and vmbr0
        post-up   echo 1 > /proc/sys/net/ipv4/ip_forward
        # Rewrite 10.99.0.x source addresses to 192.168.10.10
        post-up   iptables -t nat -A POSTROUTING \
                  -s '10.99.0.0/24' -o vmbr0 -j MASQUERADE
        post-down iptables -t nat -D POSTROUTING \
                  -s '10.99.0.0/24' -o vmbr0 -j MASQUERADE
        # Needed when the Proxmox firewall is active on guests
        post-up   iptables -t raw -I PREROUTING -i fwbr+ -j CT --zone 1
        post-down iptables -t raw -D PREROUTING -i fwbr+ -j CT --zone 1
```

In the real file, keep each `post-up`/`post-down` command on one line. They are wrapped here only to fit the page. Guests on `vmbr1` then use address 10.99.0.x/24, gateway 10.99.0.1, and a DNS server such as 192.168.10.1.

::: warning
**NAT removes the isolation.** With masquerading enabled, guests on `vmbr1` can reach the LAN 192.168.10.0/24, including pve01's web interface and ct-files01, as well as the internet. **Do not use the NAT variant for restore tests**, where a restored guest might start jobs that write to production systems. **Check first:** confirm what is on vmbr1 with `bridge link show vmbr1`. **Recover:** restore the isolated stanza from Section 20.7.2 and run `ifreload -a`. Setting `ip_forward` this way also turns routing on for the whole host until reboot. The conntrack-zone lines come from the official example, and you should re-check them against the current Administration Guide for your version.
:::

## 20.8 Connecting VMs and containers to a bridge

Each guest NIC belongs to exactly one bridge.

### 20.8.1 Virtual machines

**GUI:** select the VM (for example **vm-debian01 (100)**) → **Hardware** → select **Network Device (net0)** → **Edit**. The **Bridge** drop-down lists `vmbr0` and `vmbr1`. The same dialog contains **VLAN Tag** (Chapter 21), **Firewall** (Chapter 22), **Model** (keep **VirtIO (paravirtualized)** for Linux guests) and **MAC address**.

**CLI:** first look at the current NIC so that you keep its MAC address. If you omit the MAC, Proxmox generates a new one, and the guest may treat it as a brand-new NIC.

```bash
qm config 100 | grep ^net
```

Example output (illustrative — your values will differ):

```text
net0: virtio=BC:24:11:5E:7A:01,bridge=vmbr0,firewall=1
```

To *add* a second NIC on the isolated bridge, which is safer than moving net0:

```bash
qm set 100 --net1 virtio,bridge=vmbr1
```

Inside the VM, the new NIC appears as an extra interface (for example `ens19`), which you configure with an address such as 10.99.0.100/24 and **no gateway**.

### 20.8.2 Containers

**GUI:** select the container → **Network** → **Add** (or **Edit** net0). Container NICs carry their IP configuration in Proxmox itself: **Name** (`eth0`, `eth1`), **Bridge**, **IPv4** Static/DHCP, **IPv4/CIDR**, **Gateway**.

**CLI:** this example adds a second NIC to ct-debian01 (200) on `vmbr1`, without a gateway:

```bash
pct set 200 --net1 name=eth1,bridge=vmbr1,ip=10.99.0.200/24
```

::: {.screenshot id="fig-20-04"}
**Figure 20.4 —** Adding a container NIC on the isolated bridge.
*Capture:* ct-debian01 (200) → Network → Add dialog: Name eth1, Bridge vmbr1, IPv4 Static, IPv4/CIDR 10.99.0.200/24, Gateway empty, Firewall ticked.
:::

::: warning
**Changing a running guest's only NIC to another bridge disconnects it.** If you edit net0 of vm-debian01 from `vmbr0` to `vmbr1`, the VM instantly loses its LAN address and SSH sessions to it. **Check first:** use the guest's console (**Console** in the web interface), not SSH. **Recover:** edit net0 back to `vmbr0`.
:::

## 20.9 VLAN-aware bridges (preview)

A bridge can be made **VLAN aware** with the checkbox of that name, or with `bridge-vlan-aware yes` in the file. A VLAN-aware bridge understands 802.1Q VLAN tags, so you can place each guest NIC in a specific VLAN simply by filling in its **VLAN Tag** field. Chapter 21 covers this in depth, including its prerequisites (a managed switch and a VLAN-capable router) and its own lock-out risks.

## 20.10 Software-Defined Networking (SDN), briefly

Under **Datacenter → SDN**, Proxmox VE offers **Software-Defined Networking**: you define *zones* (Simple, VLAN, QinQ, VXLAN, EVPN), *VNets* (virtual networks that appear to guests as bridges) and *subnets* once at datacenter level, and Proxmox generates the matching configuration on every node. The SDN packages are installed by default on current releases, and the 9.x series keeps extending SDN. Examples include routing *fabrics* and, according to the 9.3 announcements, per-zone routing tables (VRFs) for Simple zones. SDN is most valuable in clusters. For a single host like pve01, plain bridges are easier to understand and troubleshoot, so this book uses them. If you explore SDN later, keep the `source /etc/network/interfaces.d/*` line in your interfaces file, and check the current SDN chapter of the Administration Guide, because features and their support status change between releases.

## 20.11 Security and safety considerations

- **Console first.** Never apply a change to `vmbr0` (address, gateway, ports, VLAN awareness) without tested console access.
- **One default gateway.** Adding a gateway to `vmbr1` (or any second interface) creates competing default routes and can drop management traffic.
- **Isolation is a property of configuration, not names.** `vmbr1` is isolated only while it has no bridge ports, no host IP and no NAT. Re-check these before every restore test.
- **Guests on vmbr0 share the management network.** Any compromised guest on `vmbr0` can reach pve01:8006 directly. Chapters 21 and 22 reduce this exposure with VLANs and firewall rules.
- **Keep backups of the interfaces file** before every change, and keep the last known-good copy with your HT Lab documentation.

## 20.12 Common mistakes

- Removing `eno1` from `vmbr0`'s **Bridge ports** while "tidying up". The host disappears from the network.
- Putting the host IP on `eno1` *and* on `vmbr0`.
- Adding a gateway to `vmbr1`.
- Hand-editing `/etc/network/interfaces` while GUI changes are pending, then clicking **Apply Configuration**, which overwrites the hand edits.
- Changing a guest NIC with `qm set ... --net0` without the existing MAC address, so the guest sees a new NIC and loses its network configuration.
- Forgetting that the NAT variant of `vmbr1` exposes the LAN to lab guests.
- Assuming NIC names never change. After adding a card or updating firmware, check `ip -br link` before rebooting a remote host.

## 20.13 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Host unreachable after **Apply Configuration** | Wrong address/gateway, or `eno1` removed from bridge | Console → restore backup → `ifreload -a` (Section 20.6.2) |
| Host unreachable after reboot only | NIC renamed; `bridge-ports` names a missing interface | Console → `ip -br link` → correct `bridge-ports` |
| `ifreload -a` prints an error | Syntax error or unknown interface | Read the reported line; compare with backup; `ifquery -a` shows the parsed configuration |
| Guest on vmbr1 cannot reach other vmbr1 guests | Different subnets, or guest firewall blocking | Same 10.99.0.0/24 subnet; check guest firewall |
| Guest on NAT vmbr1 has no internet | Forwarding off, or MASQUERADE rule missing | `cat /proc/sys/net/ipv4/ip_forward` should be 1; `iptables -t nat -S POSTROUTING` |
| GUI shows pending changes you did not make | Old `/etc/network/interfaces.new` left over | Review the diff; **Revert** if unwanted |

Table 20.2 — Virtual networking troubleshooting

## 20.14 Practical exercise: build and test vmbr1

1. Confirm console access to pve01 and back up `/etc/network/interfaces` (Section 20.6.1).
2. Create `vmbr1` in the GUI as in Section 20.7.1, review the diff, and apply.
3. Add a second NIC to ct-debian01 (200) on `vmbr1` with 10.99.0.200/24 and no gateway.
4. Add a second NIC to vm-debian01 (100) on `vmbr1`. Inside the VM, configure 10.99.0.100/24 with no gateway.
5. From vm-debian01, `ping -c 3 10.99.0.200`. This should succeed.
6. From ct-debian01, check that it can *not* reach anything else through eth1: `ping -c 3 -I eth1 192.168.10.10` should fail, because the bridge is isolated.
7. Run `bridge link show` on pve01 and identify `tap100i1` and `veth200i1` on `vmbr1`.
8. Remove the extra NICs when you have finished, or keep them for Chapter 22.

## 20.15 Verification checklist

- [ ] I have a dated backup of `/etc/network/interfaces` in `/root`.
- [ ] I have logged in at pve01's console (or IPMI) and know the revert procedure.
- [ ] `vmbr1` exists, has no bridge ports, no IP address and no gateway.
- [ ] Two guests on `vmbr1` can reach each other but not the LAN.
- [ ] `vmbr0` still holds 192.168.10.10/24 with gateway 192.168.10.1 and port `eno1`.
- [ ] I can explain what `tap100i0` and `veth200i0` are.

## 20.16 Chapter summary

A Linux bridge is a software switch. On pve01, `vmbr0` joins the physical NIC `eno1`, the host's management address and every guest NIC into one network. VMs connect through `tap` interfaces and containers through `veth` pairs, and firewall-enabled NICs gain extra `fwbr` plumbing. The configuration lives in `/etc/network/interfaces`, managed by ifupdown2. The web interface stages edits in `interfaces.new` and applies them with `ifreload -a` when you click **Apply Configuration**. You created an isolated bridge, `vmbr1`, for lab and restore-test work, and saw how masquerading NAT can give it internet access at the cost of isolation. Above all, you now follow a routine for every network change: console access, a backup, a reviewed diff, and a known way back.

## 20.17 Review questions

1. Why does pve01's IP address live on `vmbr0` rather than on `eno1`?
2. What do the interface names `tap100i0` and `veth200i0` tell you?
3. What does `iface eno1 inet manual` mean in `/etc/network/interfaces`?
4. Where does the web interface store network changes before you click **Apply Configuration**, and what command applies them?
5. List three things you must do before applying a change to `vmbr0` on a remote server.
6. Why does HT Lab's `vmbr1` have no IP address and no bridge ports?
7. What does the MASQUERADE rule in the NAT variant of `vmbr1` do, and why is that variant unsuitable for restore tests?
8. Why should you include the existing MAC address when changing a VM's net0 with `qm set`?
9. After a reboot, pve01 is unreachable and `ip -br link` shows `enp3s0` but no `eno1`. What happened, and how do you fix it?
