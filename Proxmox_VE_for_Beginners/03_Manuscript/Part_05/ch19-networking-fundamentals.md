# Chapter 19 — Networking Fundamentals {#ch19}

Every guest in HT Lab already has a network connection. In Chapter 13 you gave vm-debian01 the address 192.168.10.100, and in Chapter 17 you gave ct-debian01 the address 192.168.10.200. Both of them can reach the internet, the Proxmox web interface and each other. So far you have filled in boxes such as "IPv4/CIDR" and "Gateway" because the book told you what to type. This chapter explains what those boxes mean.

Networking has a lot of vocabulary, but you only need a small part of it to run a virtualisation server confidently. This chapter covers that part and uses the real HT Lab network as the worked example throughout. You will work out what `/24` means for 192.168.10.0/24, see which device hands out addresses and which device answers name lookups, list the ports that HT Lab services will use, and practise with the Linux commands you will rely on for diagnosis in the rest of this book.

There is nothing to configure in this chapter. You only observe and measure, so you cannot break anything. The commands are safe to run on pve01 and inside any Linux guest.

## 19.1 Learning objectives

By the end of this chapter you will be able to:

- explain what an IP address, a subnet mask and a CIDR prefix are, and calculate the usable range of a /24 network;
- describe the role of the default gateway, DNS and DHCP in HT Lab, and explain why servers use static addresses or DHCP reservations;
- distinguish Media Access Control (MAC) addresses from IP addresses, and TCP from UDP;
- name the ports used by the HT Lab services and say which ones must never be exposed to the internet;
- explain routing, Network Address Translation (NAT), port forwarding and firewalls at a conceptual level;
- use `ip a`, `ip r`, `ping`, `dig`, `ss -tulpn` and `traceroute` to check and troubleshoot connectivity.

**Prerequisites**

- pve01 installed and reachable at 192.168.10.10 (Chapters 6–8).
- At least one Linux guest running: vm-debian01 (Chapter 13) or ct-debian01 (Chapter 17).
- Shell access to pve01 through the web interface (**Node → Shell**) or SSH (Chapter 8).

## 19.2 How data finds its way: a mental model

Before you look at any details, it helps to picture what happens when your admin PC opens `https://192.168.10.10:8006`:

1. Your browser needs to know *which machine* to talk to. That is the IP address, 192.168.10.10.
2. It needs to know *which program* on that machine to talk to. That is the port, 8006, where the Proxmox web service `pveproxy` listens.
3. Your PC checks whether 192.168.10.10 is on its own local network. It is, so the PC sends the data directly across the switch. If the address were somewhere else, the PC would hand the data to its **default gateway**, the router, to pass on.
4. On the local network, frames are delivered using hardware addresses (MAC addresses). Your PC uses the Address Resolution Protocol (ARP) to find the MAC address that belongs to 192.168.10.10.
5. If you had typed a *name* instead of an address, for example `pve01.htlab.internal`, your PC would first have asked a **DNS** server to turn the name into an address.

The rest of the chapter takes each of these steps in turn. Figure 19.1 shows the physical layout you designed in Chapter 4, which is the network these steps run across.

![Figure 19.1 — HT Lab physical network: router, switch, hosts and admin PC](../../05_Diagrams/svg/d06-ht-lab-physical.svg){#fig-19-01}

## 19.3 IP addresses

An **Internet Protocol (IP) address** identifies a network interface. HT Lab uses **IPv4**, the version 4 protocol, for nearly everything. An IPv4 address is 32 bits long and is normally written as four decimal numbers from 0 to 255 separated by dots, for example `192.168.10.10`. Each number is called an *octet* because it represents 8 bits.

### 19.3.1 Private and public addresses

Some address ranges are reserved for private networks and are never routed on the public internet. RFC 1918 defines three of them:

| Range | CIDR | Used in HT Lab for |
|---|---|---|
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 | VPN 10.10.10.0/24, lab bridge 10.99.0.0/24, cluster 10.0.0.0/24 |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 | (not used) |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 | Management LAN 192.168.10.0/24 and VLANs 20–60 |

Table 19.1 — Private IPv4 ranges (RFC 1918) and their use in HT Lab

Your router has one **public** address on its internet side. In this book that address is `203.0.113.10`, which comes from a range reserved for documentation, so it can never clash with a real system. Inside your home or office, every device uses a private address. Section 19.9 explains how the router lets them all share the single public address.

::: note
**What about IPv6?** IPv6 uses 128-bit addresses written in hexadecimal, such as `2001:db8::10`. Proxmox VE fully supports it, and many internet providers now hand out IPv6 prefixes. This book uses IPv4 throughout to keep the examples readable, but the ideas in this chapter (prefixes, gateways, DNS, firewalls) carry over to IPv6 directly. If your router gives out IPv6 addresses, remember that firewall rules need to cover IPv6 too (see Chapter 22).
:::

## 19.4 Subnets and CIDR notation

An IP address has two parts: a **network** part, which says which network the device is on, and a **host** part, which identifies the device within that network. The **subnet mask** or **prefix length** says where the split falls.

**Classless Inter-Domain Routing (CIDR)** notation writes the prefix length after a slash. `192.168.10.10/24` means "the first 24 bits are the network part". The same information written as a dotted subnet mask is `255.255.255.0`. A 255 in the mask marks an octet that belongs entirely to the network.

### 19.4.1 Worked example: 192.168.10.0/24

Let us work through the HT Lab management network step by step.

| Item | Value | How it is derived |
|---|---|---|
| Prefix length | /24 | 24 network bits, 32 − 24 = 8 host bits |
| Subnet mask | 255.255.255.0 | first three octets all network bits |
| Network address | 192.168.10.0 | host bits all 0 — names the network itself |
| Broadcast address | 192.168.10.255 | host bits all 1 — "everyone on this network" |
| Usable host range | 192.168.10.1 – 192.168.10.254 | everything in between |
| Number of usable hosts | 254 | 2⁸ = 256 addresses, minus network and broadcast |

Table 19.2 — Anatomy of 192.168.10.0/24

The network and broadcast addresses cannot be given to a device. That leaves 254 usable addresses, which is plenty for HT Lab. Here is how the book divides them up (from the HT Lab specification you met in Chapter 4):

| Range | Purpose |
|---|---|
| .1 | router (default gateway, DNS, DHCP) |
| .2 | switch01 (managed switch, Chapter 21) |
| .9 – .20 | physical servers: pve-old .9, pve01 .10, pve02 .11, pbs01 .12, pve03 .13, nas01 .20 |
| .100 – .199 | virtual machines; VM ID matches the last octet (100, 101, 110) |
| .150 – .199 | router's DHCP pool for laptops, phones and the admin PC |
| .200 – .249 | containers; CT ID matches the last octet (200–203) |

Table 19.3 — HT Lab address plan for 192.168.10.0/24

You may notice that the VM band (.100–.199) overlaps the DHCP pool (.150–.199). HT Lab only uses VM addresses up to .110, so nothing clashes. If you add more VMs later, keep their addresses below .150 or shrink the router's DHCP pool. If a static address and a DHCP address collide, two devices end up claiming the same IP. That causes intermittent faults that are very hard to diagnose.

### 19.4.2 Is that address on my network?

A device decides whether to send a packet directly or through the gateway by comparing network parts. Take pve01 (192.168.10.10/24) talking to ct-files01 (192.168.10.201). Both addresses share the first 24 bits, `192.168.10`, so they are on the same network and pve01 delivers the packet directly. If pve01 talks to 1.1.1.1, the network parts differ, so the packet goes to the gateway.

This is why a wrong prefix length causes strange behaviour. Suppose you mistyped `/16` on a guest. It would believe that every address from 192.168.0.0 to 192.168.255.255 is local. It would then try to reach 192.168.20.x (a VLAN in Chapter 21) directly instead of through the router, and those connections would fail.

### 19.4.3 Other prefix lengths you will meet

| CIDR | Mask | Usable hosts | Example in this book |
|---|---|---|---|
| /32 | 255.255.255.255 | 1 (a single address) | WireGuard peer 10.10.10.2/32 (Chapter 23) |
| /30 | 255.255.255.252 | 2 | point-to-point links |
| /25 | 255.255.255.128 | 126 | half of a /24, e.g. 192.168.10.0/25 |
| /24 | 255.255.255.0 | 254 | every HT Lab network |
| /16 | 255.255.0.0 | 65,534 | 192.168.0.0/16, all of the private 192.168 range |

Table 19.4 — Common prefix lengths

Splitting a /24 into two /25s gives 192.168.10.0–127 and 192.168.10.128–255. Each half has its own network and broadcast address. You will not need to split networks in HT Lab, but you will see /32 used in Chapter 23 to mean "exactly this one address".

## 19.5 Gateways and routing

A **router** connects networks together. The **default gateway** is the router a device sends traffic to when the destination is not on its own network. Every HT Lab device uses 192.168.10.1 as its default gateway.

Each device keeps a **routing table**: a list of "to reach this network, send packets here" entries. A typical guest has only two entries:

- 192.168.10.0/24 is directly connected, so it sends packets out through its own interface;
- everything else, the **default route** (written `default` or `0.0.0.0/0`), goes via 192.168.10.1.

When a router receives a packet that is not addressed to itself, it looks up the destination in *its* routing table and forwards the packet on. Your home router has a default route pointing at your internet provider. In Chapter 21 the router (or a firewall such as OPNsense) also gains routes between VLANs. In Chapter 23 you will see two ways to make the VPN network 10.10.10.0/24 reachable from the LAN. One of them is a **static route** on the router: "10.10.10.0/24 via 192.168.10.203".

## 19.6 DNS: turning names into addresses

The **Domain Name System (DNS)** translates names such as `pve01.htlab.internal` or `deb.debian.org` into IP addresses. A device sends its questions to a **resolver**, a DNS server it has been told to use. In HT Lab that resolver is the router at 192.168.10.1, which forwards anything it cannot answer to upstream resolvers. The book uses 1.1.1.1 and 9.9.9.9 as examples.

Two points matter for administrators:

- **Internal names.** HT Lab uses the private domain `htlab.internal`. The `.internal` top-level domain is reserved for private use, so it will never clash with a real internet domain. To make `pve01.htlab.internal` resolve, you add a host or "static DNS" entry on the router (most home and small-office routers support this), or you run your own DNS server. If your router cannot do it, you can still use IP addresses everywhere. They always work.
- **DNS failures look like network failures.** If `ping 1.1.1.1` works but `ping deb.debian.org` fails, the network is fine and only name resolution is broken. Learning to tell these two apart saves a lot of time (see Section 19.13).

On pve01 the resolver is set in **Node → System → DNS** and stored in `/etc/resolv.conf`. Inside Debian guests it usually comes from DHCP or from the container's DNS settings in Proxmox.

## 19.7 DHCP and reservations

The **Dynamic Host Configuration Protocol (DHCP)** hands out network settings automatically. When a laptop joins the network, it broadcasts a request. The DHCP server, which is the router in HT Lab, replies with an address from its pool (192.168.10.150–199), the subnet mask, the gateway and the DNS server. The address is *leased* for a time and then renewed.

Clients such as laptops and phones should use DHCP. Servers should not get a *random* address, because other machines and your firewall rules need to find them at a fixed location. You have two options:

- **Static address.** Configure the address on the server itself. pve01 and the HT Lab guests do this; you typed the addresses in when you created them. Static addresses should sit *outside* the DHCP pool.
- **DHCP reservation** (sometimes called a static lease). Tell the DHCP server, "always give the device with this MAC address the address X". The device still uses DHCP, but always gets the same address. This is handy for the admin PC, a printer, or a guest whose operating system you would rather not edit.

::: tip
If you want the admin PC to have a predictable address, for example so a firewall rule in Chapter 22 can name it, create a DHCP reservation on the router rather than hard-coding the address on the PC. The PC keeps working if you take it to another network.
:::

## 19.8 MAC addresses, TCP, UDP and ports

### 19.8.1 MAC addresses

Every network interface, physical or virtual, has a **Media Access Control (MAC) address**. This is a 48-bit hardware address written as six pairs of hexadecimal digits, such as `bc:24:11:5e:7a:01`. Switches forward frames based on MAC addresses, and ARP links IP addresses to MAC addresses on the local network.

Proxmox VE generates a MAC address for every virtual NIC you create. If you remove and re-add a NIC, or recreate a guest, the MAC changes. A DHCP reservation tied to the old MAC then stops working, and the guest may see the new NIC as a different device. Chapter 20 and Chapter 21 point out where this matters.

### 19.8.2 TCP and UDP

Above IP sit two main transport protocols:

- **Transmission Control Protocol (TCP)** sets up a connection, numbers the data, retransmits anything lost and delivers it in order. Web traffic, SSH, SMB file sharing and PostgreSQL all use TCP.
- **User Datagram Protocol (UDP)** sends individual messages (*datagrams*) with no connection set-up and no built-in retransmission. It is lighter and faster. DNS queries and WireGuard use UDP.

The distinction matters for firewall rules and port forwards, because you must say which protocol a rule applies to. A rule for "TCP 51820" will not let WireGuard through.

### 19.8.3 Ports

A **port** is a 16-bit number (0–65535) that identifies a particular service on a host. The combination of IP address, protocol and port, for example TCP 192.168.10.10:8006, identifies one listening program. These are the ports HT Lab uses:

| Port | Protocol | Service | Where in HT Lab | Expose to internet? |
|---|---|---|---|---|
| 22 | TCP | SSH (Secure Shell) | pve01, all Linux guests | No |
| 53 | UDP/TCP | DNS | router 192.168.10.1 | No |
| 80 | TCP | HTTP (web) | Traefik on vm-docker01 | Yes (Ch 27, redirects to 443) |
| 443 | TCP | HTTPS (encrypted web) | Traefik on vm-docker01 | Yes (Ch 27) |
| 445 | TCP | SMB (Windows file sharing) | ct-files01 | No |
| 3128 | TCP | SPICE proxy (Proxmox remote console) | pve01 | No |
| 3389 | TCP | RDP (Remote Desktop Protocol) | vm-win11 | No |
| 5432 | TCP | PostgreSQL | ct-db01 | No |
| 8006 | TCP | Proxmox VE web interface and API | pve01 | **Never** |
| 8007 | TCP | Proxmox Backup Server web interface | pbs01 | **Never** |
| 51820 | UDP | WireGuard VPN | ct-wg01 | Yes (Ch 23) |

Table 19.5 — Ports used in HT Lab

Only three ports are ever forwarded from the internet in this book: 80 and 443 to the reverse proxy, and UDP 51820 to the WireGuard gateway. You reach everything else, including the Proxmox web interface, either from the LAN or through the VPN.

::: warning
**Do not forward port 8006 (or 8007, 22, 3389) from your router to the internet.** Automated scanners find exposed management interfaces within hours of them appearing. Chapter 23 shows how to reach them safely through WireGuard.
:::

## 19.9 NAT and port forwarding

Your internet provider gives your router one public IPv4 address (203.0.113.10 in this book). **Network Address Translation (NAT)** lets every private device share it. When vm-debian01 (192.168.10.100) connects to a web server on the internet, the router rewrites the packet's source address to 203.0.113.10 and records the connection. When the reply comes back, the router looks up its record and sends the reply to 192.168.10.100. This outbound form of NAT is often called **masquerading**. Chapter 20 shows Proxmox doing the same thing for an isolated bridge, and Chapter 23 uses it inside the WireGuard container.

NAT only lets connections *out*. If something on the internet sends an unsolicited packet to 203.0.113.10, the router does not know which inside device should get it, so it drops the packet. **Port forwarding** (sometimes called destination NAT) is a rule that tells the router where to send it. HT Lab uses these forwards:

- TCP 80 and 443 → 192.168.10.110 (Traefik, Chapter 27);
- UDP 51820 → 192.168.10.203 (WireGuard, Chapter 23).

Every port forward is a hole through the router's natural barrier, so create only the ones you need and point them only at services you keep updated.

## 19.10 Firewalls

A **firewall** decides which traffic is allowed, based on rules such as "allow TCP 8006 from 192.168.10.0/24, drop everything else". There are usually several firewalls between a client and a service:

- the **router's firewall**, which by default blocks unsolicited inbound traffic from the internet;
- the **Proxmox VE firewall**, which can filter traffic at datacenter, node and individual guest level (Chapter 22);
- a **firewall inside the guest**, such as nftables on Linux or Windows Defender Firewall.

Modern firewalls are **stateful**. They track connections, so once an allowed connection is established, its replies are let through automatically. That is why rules are usually written only for the direction in which a connection *starts*.

When something does not work, remember that any of these layers may be the one dropping the traffic. Testing layer by layer is covered in Chapter 22.

## 19.11 Practical: inspecting HT Lab's network

Open a shell on pve01 (**Node → Shell** in the web interface, or SSH as `root`). Then repeat the commands inside vm-debian01 or ct-debian01. The output below is illustrative: your interface names, MAC addresses and timings will differ.

::: {.screenshot id="fig-19-02"}
**Figure 19.2 —** pve01 network overview in the web interface.
*Capture:* Datacenter → pve01 → System → Network, showing eno1 and vmbr0 with CIDR 192.168.10.10/24 and gateway 192.168.10.1. Nothing sensitive to hide.
:::

### 19.11.1 Interfaces and addresses: `ip a`

`ip a` (short for `ip address show`) lists every interface with its MAC and IP addresses.

```bash
ip a
```

Example output (illustrative — your values will differ):

```text
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN
    inet 127.0.0.1/8 scope host lo
2: eno1: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc pfifo_fast
       master vmbr0 state UP
    link/ether 3c:ec:ef:12:34:56 brd ff:ff:ff:ff:ff:ff
3: vmbr0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue
       state UP
    link/ether 3c:ec:ef:12:34:56 brd ff:ff:ff:ff:ff:ff
    inet 192.168.10.10/24 scope global vmbr0
4: tap100i0: <BROADCAST,MULTICAST,PROMISC,UP,LOWER_UP> mtu 1500
       master vmbr0 state UNKNOWN
5: veth200i0@if2: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
       master vmbr0 state UP
```

Notice that the host's IP address sits on `vmbr0`, the bridge, and not on the physical NIC `eno1`. The guests' virtual interfaces (`tap100i0` for VM 100, `veth200i0` for container 200) are attached to the same bridge. Chapter 20 explains why.

### 19.11.2 Routes: `ip r`

```bash
ip r
```

Example output (illustrative — your values will differ):

```text
default via 192.168.10.1 dev vmbr0 proto kernel onlink
192.168.10.0/24 dev vmbr0 proto kernel scope link src 192.168.10.10
```

These are exactly the two routes described in Section 19.5: a default route through the router, and the directly connected management network.

### 19.11.3 Reachability: `ping`

`ping` sends ICMP echo requests. ICMP is the Internet Control Message Protocol, which carries diagnostic and error messages. `-c 4` stops after four requests.

```bash
ping -c 4 192.168.10.1
ping -c 4 1.1.1.1
ping -c 4 deb.debian.org
```

Work outwards: first the gateway, then an internet address, then a name. The first test that fails tells you where to look. Bear in mind that some devices deliberately ignore ping, so a failed ping is a clue, not proof.

### 19.11.4 Name resolution: `dig` and `resolvectl`

`dig` queries DNS directly and shows which server answered. On Debian 13 it is provided by the `bind9-dnsutils` package. Install it first if the command is missing:

```bash
apt install bind9-dnsutils
dig deb.debian.org
dig @192.168.10.1 pve01.htlab.internal +short
```

The second command asks the router specifically. If you created a host entry for pve01, it prints `192.168.10.10`.

On systems that use `systemd-resolved` (common on Ubuntu desktops, and optional on Debian), `resolvectl status` shows which DNS servers each interface is using, and `resolvectl query pve01.htlab.internal` performs a lookup. A standard Debian server or Proxmox host reads `/etc/resolv.conf` instead:

```bash
cat /etc/resolv.conf
```

### 19.11.5 Listening services: `ss -tulpn`

`ss` shows sockets. The flags mean: **t**CP, **u**DP, **l**istening only, show the **p**rocess, and keep addresses **n**umeric.

```bash
ss -tulpn
```

Example output (illustrative, abridged — your values will differ):

```text
Netid State  Local Address:Port  Process
tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=812,fd=3))
tcp   LISTEN *:8006              users:(("pveproxy",pid=1290,fd=6))
tcp   LISTEN *:3128              users:(("spiceproxy",pid=1301,fd=6))
tcp   LISTEN 127.0.0.1:85        users:(("pvedaemon",pid=1210,fd=6))
tcp   LISTEN 127.0.0.1:25        users:(("master",pid=1005,fd=13))
```

This is how you confirm that a service is actually listening, and on which address. `127.0.0.1` means "this machine only", while `0.0.0.0` or `*` means "every interface". Run the same command inside ct-files01 later (Chapter 24) and you should see port 445.

### 19.11.6 The path: `traceroute`

`traceroute` lists each router a packet passes through on the way to a destination. Install it with `apt install traceroute`.

```bash
traceroute -n 1.1.1.1
```

The first hop should be 192.168.10.1. If the trace stops at the first hop, the problem lies between your router and your provider. If there is no first hop at all, the problem is local: a gateway setting, a cable, or a bridge.

::: {.screenshot id="fig-19-03"}
**Figure 19.3 —** Running diagnostic commands in the node shell.
*Capture:* pve01 → Shell, after running `ip r` and `ping -c 4 192.168.10.1`. Crop to the terminal; nothing sensitive.
:::

::: {.screenshot id="fig-19-04"}
**Figure 19.4 —** A container's network settings in the web interface.
*Capture:* ct-debian01 (200) → Network, showing net0 on bridge vmbr0 with IPv4 192.168.10.200/24 and gateway 192.168.10.1.
:::

## 19.12 Security and safety considerations

- **Least exposure.** Only 80/443 (reverse proxy) and UDP 51820 (VPN) are ever forwarded to HT Lab. Management ports stay internal.
- **Router firmware.** Your router is the front door. Keep its firmware updated, change the default admin password, and turn off Universal Plug and Play (UPnP) port mapping unless you need it, because UPnP lets any device on your LAN open ports on the router without asking you.
- **Predictable addressing.** Static addresses and reservations are not only convenient: firewall rules in Chapter 22 depend on knowing which address belongs to which machine.
- **Diagnostics are read-only.** Every command in Section 19.11 only reads state. When you later edit networking (Chapter 20), keep console access ready.

## 19.13 Common mistakes

- **Wrong prefix length.** Typing 192.168.10.100/32 or /16 instead of /24. Guests then cannot reach neighbours or the gateway behaves oddly.
- **Missing or wrong gateway.** The guest can reach the LAN but not the internet.
- **Static address inside the DHCP pool.** This causes intermittent duplicate-address problems when the router later hands the same address to a phone.
- **Confusing DNS with connectivity.** "The internet is down" when only name resolution is broken.
- **TCP rule for a UDP service.** This is common with WireGuard (UDP 51820) and DNS.
- **Assuming ping proves everything.** A host can answer ping while its service is stopped, or block ping while its service works. Check the service with `ss` and a real connection test.

## 19.14 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Guest cannot ping 192.168.10.1 | Wrong bridge, wrong IP/prefix, NIC disconnected | Check the guest's **Hardware/Network** settings; run `ip a` in the guest |
| Can ping 192.168.10.1 but not 1.1.1.1 | Missing/incorrect default gateway | `ip r` in the guest; set gateway 192.168.10.1 |
| Can ping 1.1.1.1 but not names | DNS server wrong or unreachable | `cat /etc/resolv.conf`; `dig @192.168.10.1 deb.debian.org` |
| Two devices "fight" over an address | Static IP inside DHCP pool, or duplicate static IP | Move statics below .150; check the router's lease table |
| Service unreachable but host pings | Service not listening, or firewall | `ss -tulpn` on the server; check firewalls (Chapter 22) |
| `pve01.htlab.internal` does not resolve | No DNS entry for internal names | Add a host entry on the router, or use the IP |

Table 19.6 — Basic network troubleshooting

## 19.15 Practical exercise: document the HT Lab network

1. On pve01, run `ip a`, `ip r` and `cat /etc/resolv.conf`. Record the interface that holds 192.168.10.10, the gateway and the DNS server in your HT Lab notebook (Chapter 4).
2. Repeat inside vm-debian01 and ct-debian01. Check that each guest uses prefix /24, gateway 192.168.10.1 and an address outside the DHCP pool.
3. Log in to your router and find its DHCP settings. Confirm the pool is 192.168.10.150–192.168.10.199, or note what yours actually is and adjust your plan.
4. If your router supports local DNS entries, add `pve01.htlab.internal → 192.168.10.10`. Test from the admin PC with `ping pve01.htlab.internal`, or with `nslookup` on Windows.
5. Run `ss -tulpn` on pve01 and identify the processes listening on 22, 8006 and 3128.
6. Run `traceroute -n 1.1.1.1` from vm-debian01 and record the first two hops.

## 19.16 Verification checklist

- [ ] I can state the network address, broadcast address and usable range of 192.168.10.0/24.
- [ ] Every HT Lab server and guest has a static address (or reservation) outside the DHCP pool.
- [ ] Each guest's default gateway is 192.168.10.1 and its DNS server resolves `deb.debian.org`.
- [ ] I can find the process listening on port 8006 with `ss -tulpn`.
- [ ] No management port (22, 8006, 8007, 3389) is forwarded on my router.
- [ ] My router's UPnP setting is understood and, where possible, disabled.

## 19.17 Chapter summary

An IP address identifies an interface, and the CIDR prefix says which part of the address names the network. In HT Lab, 192.168.10.0/24 gives 254 usable addresses, which the address plan divides into infrastructure, VMs, DHCP clients and containers. Devices deliver traffic for their own subnet directly and send everything else to the default gateway, 192.168.10.1. DNS turns names into addresses. DHCP hands out settings to clients, while servers use static addresses or reservations. MAC addresses identify interfaces on the local network, and TCP and UDP carry data between ports. NAT lets the whole lab share one public address, port forwarding makes chosen services reachable from outside, and firewalls at several layers decide what is allowed. With `ip`, `ping`, `dig`, `ss` and `traceroute` you can now see all of this for yourself, which is the foundation for the configuration work in the next four chapters.

## 19.18 Review questions

1. What are the network address, broadcast address and number of usable host addresses in 192.168.10.0/24?
2. Write the subnet mask that corresponds to a /24 prefix, and explain what /32 means in a WireGuard configuration.
3. A guest can ping 1.1.1.1 but `apt update` fails with "Temporary failure resolving". What is the most likely cause, and which command would confirm it?
4. Why should servers such as pve01 use static addresses or DHCP reservations rather than ordinary DHCP leases?
5. Which transport protocol and port does WireGuard use, and why does that matter when creating a port forward?
6. Name three ports from Table 19.5 that must never be forwarded from the internet, and say why.
7. Explain the difference between NAT masquerading and port forwarding.
8. In the output of `ss -tulpn`, what is the difference between a service listening on `127.0.0.1:25` and one listening on `*:8006`?
9. You run `traceroute -n 1.1.1.1` from vm-debian01 and see no hops at all. Where should you look first?
