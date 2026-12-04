# Chapter 23 — Secure Remote Access with WireGuard {#ch23}

You can now manage HT Lab confidently from inside your home or office. Sooner or later, though, you will want to check a backup, restart a guest or read an alert while you are away. The tempting shortcut is to forward port 8006 on the router, and you already know why the book forbids it (Section 19.8.3). Instead, in this chapter you build a **Virtual Private Network (VPN)**: an encrypted tunnel from your laptop or phone into the HT Lab network. Once the tunnel is up, `https://192.168.10.10:8006` works from a café exactly as it does at your desk. The only thing the internet can see is a single UDP port that ignores anyone without a valid key.

You will use **WireGuard**, a modern VPN that is built into the Linux kernel, has a small and readable configuration, and uses public-key cryptography much as SSH does. The VPN gateway is a new unprivileged container, **ct-wg01 (ID 203)**, at 192.168.10.203. It serves the VPN subnet 10.10.10.0/24, and you will connect two clients to it: the admin laptop (10.10.10.2) and a phone (10.10.10.3). Figure 23.1 shows the complete path.

![Figure 23.1 — WireGuard remote access: laptop 10.10.10.2 → internet → router UDP 51820 → ct-wg01 (wg0 10.10.10.1) → LAN 192.168.10.0/24 → pve01:8006](../../05_Diagrams/svg/d15-wireguard.svg){#fig-23-01}

## 23.1 Learning objectives

By the end of this chapter you will be able to:

- explain how WireGuard uses key pairs, peers and `AllowedIPs`;
- prepare pve01 so that an unprivileged container can create WireGuard interfaces;
- build ct-wg01 (203), generate keys safely and write `wg0.conf`;
- enable IP forwarding and choose between masquerading (NAT) and a static route on the router;
- create client configurations for a laptop and a phone (including a QR code), with a split tunnel;
- open UDP 51820 on the router and write matching firewall rules in the container and in the Proxmox firewall;
- reach the Proxmox web interface over the VPN without exposing it to the internet;
- troubleshoot with `wg show`, handshakes, `tcpdump` and MTU adjustments.

**Prerequisites**

- Chapter 17 (creating unprivileged LXC containers from the `debian-13-standard` template).
- Chapters 19–20 (ports, NAT, routing, bridges).
- Chapter 22 (Proxmox firewall enabled, `management` IP set, `admin` security group).
- Administrative access to your router, to create a port forward and, optionally, a static route.
- A client device: Windows, macOS or Linux laptop, and/or an Android or iOS phone.
- For testing: a network *outside* HT Lab, such as the phone's mobile data connection.

::: note
**Before you start, check that inbound connections can reach you at all.** Some internet providers put customers behind *carrier-grade NAT* (CGNAT), which shares one public address among many households. Inbound port forwards then cannot work. Compare the WAN address shown on your router's status page with the address a "what is my IP" website reports. If they differ, or the router's WAN address is in 100.64.0.0/10, ask your provider for a public IPv4 address. Otherwise, a relay-based alternative is needed, which is outside the scope of this book.
:::

## 23.2 How WireGuard works

### 23.2.1 Keys and peers

Every WireGuard device has a **private key**, which never leaves the device, and a **public key** derived from it, which you share. There is no username or password. A device accepts packets only from **peers** whose public keys are listed in its configuration. Without a listed key, a packet is silently ignored. That is why an open WireGuard port does not show up as an obvious service to scanners.

WireGuard has no fixed "server" and "client" roles. In practice, though, one peer (ct-wg01) has a fixed address and listens on a known port, 51820. The others (laptop, phone) connect to it. This chapter uses "server" and "client" in that informal sense.

### 23.2.2 The interface and its address

On Linux, WireGuard appears as a network interface, here `wg0`, with its own address in the VPN subnet:

| Peer | VPN address | Notes |
|---|---|---|
| ct-wg01 (server) | 10.10.10.1/24 | listens on UDP 51820, LAN address 192.168.10.203 |
| admin laptop | 10.10.10.2 | roaming client |
| phone | 10.10.10.3 | roaming client |

Table 23.1 — HT Lab WireGuard addressing

### 23.2.3 AllowedIPs: routing and access control in one setting

`AllowedIPs` is the setting that confuses most newcomers, because it does two jobs depending on direction:

- **Outgoing.** When the device sends a packet, WireGuard picks the peer whose `AllowedIPs` contains the destination address. On the laptop, `AllowedIPs = 10.10.10.0/24, 192.168.10.0/24` means "send anything for the VPN subnet or the HT Lab LAN through the tunnel". This is a **split tunnel**: other traffic, such as web browsing, still goes out through the local internet connection. If you used `0.0.0.0/0` instead, *all* traffic would go through HT Lab (a **full tunnel**).
- **Incoming.** When a packet arrives from a peer, WireGuard accepts it only if its *source* address lies in that peer's `AllowedIPs`. On the server, the laptop's peer entry has `AllowedIPs = 10.10.10.2/32`. A packet from the laptop's key claiming to come from 10.10.10.3 is dropped.

So on the server each peer gets exactly its own /32, and on clients the server peer gets the networks that client should reach.

### 23.2.4 Keepalive

Home routers and mobile networks forget idle UDP "connections" after a short time. A client behind such NAT sets `PersistentKeepalive = 25`, which sends a tiny packet every 25 seconds so the path stays open and the server can reach the client at any time. The server itself does not need it.

## 23.3 Prepare pve01: the kernel module

A container shares the host's kernel (Chapter 16), so the WireGuard *kernel module* must be available on pve01. The Linux kernel has included WireGuard since version 5.6, so the Proxmox VE kernel ships it and there is nothing to compile. However, an unprivileged container cannot load kernel modules itself, so load it on the host and make it persistent across reboots.

On **pve01**:

```bash
modprobe wireguard
echo wireguard > /etc/modules-load.d/wireguard.conf
lsmod | grep wireguard
```

The last command should print a line beginning with `wireguard`. The container needs only the userspace tools (`wireguard-tools`).

::: note
Community guides for older systems sometimes add `/dev/net/tun` device permissions to the container configuration. That is needed only for the *userspace* implementation (`wireguard-go`), not for the kernel module used here. Because no live lab was available while this chapter was written, the procedure has been checked against documentation, not run. If `ip link add wg0 type wireguard` fails inside the container with "Operation not supported", first confirm that the module is loaded on the host (Section 23.13).
:::

## 23.4 Build ct-wg01 (203)

### 23.4.1 Create the container in the web interface

Click **Create CT** and fill in the wizard as in Chapter 17:

- **General:** Node `pve01`, CT ID `203`, Hostname `ct-wg01`, **Unprivileged container** ticked, **Nesting** ticked (the default for new containers), a strong root password `<STRONG-PASSWORD>` or your SSH public key.
- **Template:** `local` → `debian-13-standard_…_amd64.tar.zst`.
- **Disks:** storage `local-lvm`, size `4` GiB.
- **CPU:** 1 core. **Memory:** 512 MiB, Swap 512 MiB.
- **Network:** Name `eth0`, Bridge `vmbr0`, **Firewall** ticked, IPv4 **Static**, IPv4/CIDR `192.168.10.203/24`, Gateway `192.168.10.1`.
- **DNS:** use host settings.
- **Confirm:** tick **Start after created**.

::: {.screenshot id="fig-23-02"}
**Figure 23.2 —** Network settings for ct-wg01 in the Create CT wizard.
*Capture:* Create: LXC Container → Network tab: Name eth0, Bridge vmbr0, Firewall ticked, IPv4 Static 192.168.10.203/24, Gateway 192.168.10.1.
:::

Afterwards, open **ct-wg01 → Options → Start at boot** and set it to **Yes**. A VPN that does not come back after a host reboot is no use when you are away.

### 23.4.2 CLI equivalent

Find the exact template file name first, then create the container (type each command on one line, or keep the `\` line continuations):

```bash
pveam list local
pct create 203 local:vztmpl/debian-13-standard_<VERSION>_amd64.tar.zst \
  --hostname ct-wg01 --unprivileged 1 --features nesting=1 \
  --cores 1 --memory 512 --swap 512 --rootfs local-lvm:4 \
  --net0 name=eth0,bridge=vmbr0,firewall=1,ip=192.168.10.203/24,\
gw=192.168.10.1 \
  --onboot 1 --password
pct start 203
```

Replace `<VERSION>` with the version shown by `pveam list local`. `--password` with no value prompts for the root password.

### 23.4.3 Install the tools

Open the container's console (**ct-wg01 → Console**) or run `pct enter 203` on pve01, then:

```bash
apt update && apt full-upgrade -y
apt install -y wireguard-tools nftables qrencode tcpdump
```

- `wireguard-tools` provides `wg` and `wg-quick`.
- `nftables` provides the container's own firewall and NAT.
- `qrencode` turns a client configuration into a QR code for the phone.
- `tcpdump` captures packets for troubleshooting.

## 23.5 Generate keys

Private keys must be readable by root only. Setting `umask 077` first makes every file you create in this shell private.

```bash
mkdir -p /etc/wireguard/clients
cd /etc/wireguard
umask 077
wg genkey | tee server.key | wg pubkey > server.pub
wg genkey | tee clients/laptop.key | wg pubkey > clients/laptop.pub
wg genkey | tee clients/phone.key | wg pubkey > clients/phone.pub
ls -l /etc/wireguard /etc/wireguard/clients
```

How the pipeline works: `wg genkey` prints a new private key. `tee` writes it to a file *and* passes it on. `wg pubkey` reads the private key and prints the matching public key, which is saved to `.pub`. The `ls` output should show `-rw-------` permissions on every key file.

::: production
**Lab versus production.** Generating client keys on the server is convenient for learning, but a stricter practice is to generate each client's key pair *on the client* (the desktop and mobile apps can do this) and send only the public key to the server. If you generate them here, delete each client's `.key` file and `.conf` file from ct-wg01 once the client is set up. Treat backups of ct-wg01 as sensitive, because they contain the server's private key.
:::

You can display a key with `cat server.pub`. In the configuration files below, **`<SERVER-PRIVATE-KEY>`** and similar placeholders stand for the contents of those files. Never paste real keys into documentation, tickets or chat.

## 23.6 The server configuration: wg0.conf

Create `/etc/wireguard/wg0.conf` (still with `umask 077`):

```bash
nano /etc/wireguard/wg0.conf
```

```ini
[Interface]
# VPN address of ct-wg01 and the size of the VPN subnet
Address = 10.10.10.1/24
# UDP port forwarded from the router (203.0.113.10:51820)
ListenPort = 51820
# Contents of /etc/wireguard/server.key
PrivateKey = <SERVER-PRIVATE-KEY>

[Peer]
# Admin laptop
PublicKey = <LAPTOP-PUBLIC-KEY>
# Only this source address is accepted from the laptop
AllowedIPs = 10.10.10.2/32

[Peer]
# Phone
PublicKey = <PHONE-PUBLIC-KEY>
AllowedIPs = 10.10.10.3/32
```

The companion file `06_Companion_Resources/examples/wireguard/wg0.conf.example` contains a fully commented copy.

## 23.7 Forwarding and the routing choice

ct-wg01 must pass packets between `wg0` (the VPN) and `eth0` (the LAN). That makes it a router, so turn on IPv4 forwarding inside the container. A network-namespaced container has its own copy of this setting, so it does not affect pve01.

```bash
echo 'net.ipv4.ip_forward = 1' > /etc/sysctl.d/99-wireguard.conf
sysctl --system
sysctl net.ipv4.ip_forward
```

The last command should print `net.ipv4.ip_forward = 1`.

Next you must decide how LAN devices send *replies* back to 10.10.10.x addresses. pve01 knows nothing about 10.10.10.0/24, so it would normally send replies to its default gateway, the router. There are two solutions.

### 23.7.1 Option A: masquerade on ct-wg01 (recommended for HT Lab)

ct-wg01 rewrites the source address of VPN traffic to its own LAN address, 192.168.10.203, just as your router does for the internet (Section 19.9). To pve01 the laptop looks like 192.168.10.203, and replies go straight back to the container, which translates them back.

- **Pros:** works with any router; nothing to configure outside the container; VPN clients automatically fall within the `management` IP set (192.168.10.0/24).
- **Cons:** logs on pve01 and other guests show 192.168.10.203 rather than the individual client; LAN devices cannot start connections *to* VPN clients (rarely needed).

### 23.7.2 Option B: a static route on the router

Leave addresses unchanged, and add a **static route** on the router: *destination 10.10.10.0/24, gateway 192.168.10.203*. Replies from pve01 go to the router, which forwards them to ct-wg01.

- **Pros:** real client addresses (10.10.10.2, 10.10.10.3) are visible in logs and usable in firewall rules.
- **Cons:** needs a router that supports static routes; creates *asymmetric* paths (the request goes ct-wg01 → pve01 directly, the reply goes pve01 → router → ct-wg01), which some firewalling routers drop; you must add 10.10.10.0/24 to the Proxmox `management` IP set and ensure the **IP filter** option stays off on ct-wg01's firewall, because packets leave its NIC with 10.10.10.x source addresses; the router's DNS service may refuse queries from 10.10.10.x.

HT Lab uses **Option A**. Option B is shown so you understand the trade-off. Whichever you choose, add 10.10.10.0/24 to the `management` IP set (Section 23.9.2): with Option B it is essential, and with Option A it costs nothing and documents intent.

## 23.8 The container's own firewall (nftables)

ct-wg01 is reachable from the internet through the port forward, so it gets its own firewall in addition to the Proxmox one. Replace `/etc/nftables.conf` with the following. It implements Option A. For Option B, delete the `table ip wgnat` block.

::: warning
**This file replaces the container's entire nftables rule set** (`flush ruleset`). It affects only ct-wg01, not pve01. **Check first:** apply it from the container console (`pct enter 203` or **Console**), not from an SSH session into ct-wg01. **Recover:** `nft flush ruleset` removes all rules immediately; then correct the file.
:::

```conf
#!/usr/sbin/nft -f
flush ruleset

table inet wgfilter {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    ct state invalid drop
    iifname "lo" accept
    ip protocol icmp accept
    # WireGuard from anywhere (unknown keys are ignored)
    udp dport 51820 accept
    # SSH from the LAN and from VPN clients only
    tcp dport 22 ip saddr { 192.168.10.0/24, 10.10.10.0/24 } accept
  }
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    # VPN clients may reach the HT Lab LAN only
    iifname "wg0" oifname "eth0" ip daddr 192.168.10.0/24 accept
  }
  chain output {
    type filter hook output priority filter; policy accept;
  }
}

# Option A: masquerade VPN clients behind 192.168.10.203
table ip wgnat {
  chain postrouting {
    type nat hook postrouting priority srcnat; policy accept;
    oifname "eth0" ip saddr 10.10.10.0/24 masquerade
  }
}
```

Check the syntax, then load the rules and enable them at boot:

```bash
nft -c -f /etc/nftables.conf
systemctl enable --now nftables
nft list ruleset
```

`nft -c` checks the file without applying it. Notice that the forward chain lets VPN clients reach only 192.168.10.0/24. Because the default forward policy is drop, a client cannot use ct-wg01 to browse the internet, which matches the split-tunnel design.

## 23.9 Start the tunnel and set up the Proxmox firewall

### 23.9.1 Start wg0

```bash
systemctl enable --now wg-quick@wg0
wg show
```

Example output (illustrative — your values will differ):

```text
interface: wg0
  public key: <SERVER-PUBLIC-KEY>
  private key: (hidden)
  listening port: 51820

peer: <LAPTOP-PUBLIC-KEY>
  allowed ips: 10.10.10.2/32

peer: <PHONE-PUBLIC-KEY>
  allowed ips: 10.10.10.3/32
```

No peer shows a "latest handshake" yet, because no client has connected.

### 23.9.2 Proxmox firewall rules

**Datacenter:** select **Datacenter → Firewall → IPSet → management → Add**, CIDR `10.10.10.0/24`, comment `WireGuard clients`.

**ct-wg01 (203) → Firewall:**

1. **Insert: Security Group** → `admin` (SSH and ping from `+management`).
2. **Add:** direction **in**, action **ACCEPT**, protocol **udp**, dest. port **51820**, comment `WireGuard`.
3. **Options:** confirm **IP filter** is **No**, then set **Firewall** to **Yes**.

The resulting `/etc/pve/firewall/203.fw`:

```ini
[OPTIONS]
enable: 1
policy_in: DROP

[RULES]
GROUP admin
IN ACCEPT -p udp -dport 51820 -log nolog # WireGuard
```

::: {.screenshot id="fig-23-03"}
**Figure 23.3 —** Proxmox firewall rules for ct-wg01.
*Capture:* ct-wg01 (203) → Firewall: GROUP admin and IN ACCEPT udp 51820 rule listed; Options tab shows Firewall Yes, IP filter No.
:::

## 23.10 Open the router: port forward UDP 51820

In your router's administration page, find **Port Forwarding** (it may be called *Virtual Servers*, *NAT rules* or *Applications*) and create:

| Setting | Value |
|---|---|
| Protocol | **UDP** (not TCP) |
| External (WAN) port | 51820 |
| Internal IP address | 192.168.10.203 |
| Internal port | 51820 |
| Description | WireGuard ct-wg01 |

Table 23.2 — Router port forward for WireGuard

If you chose Option B, also add the static route *10.10.10.0/24 via 192.168.10.203* (often under *Routing* or *Static Routes*).

::: {.screenshot id="fig-23-04"}
**Figure 23.4 —** Port forward for WireGuard on the router (layout varies by vendor).
*Capture:* Router port-forwarding page with a single UDP 51820 → 192.168.10.203:51820 rule. Use a lab router; replace any real public IP with 203.0.113.10 before publication.
:::

::: tip
**Dynamic DNS.** Many home connections get a public address that changes from time to time. If yours does, configure a dynamic DNS (DDNS) hostname, often supported directly in the router's settings, and use it in client configurations as `Endpoint = vpn.example.com:51820` instead of `203.0.113.10:51820`. WireGuard resolves the name when the tunnel starts. After an address change, deactivate and reactivate the tunnel on the client.
:::

## 23.11 Client configurations

### 23.11.1 The laptop

On ct-wg01, create `/etc/wireguard/clients/laptop.conf`:

```ini
[Interface]
# Contents of clients/laptop.key
PrivateKey = <LAPTOP-PRIVATE-KEY>
# The laptop's VPN address (a single address: /32)
Address = 10.10.10.2/32
# Use the HT Lab router for DNS while connected
DNS = 192.168.10.1

[Peer]
# Contents of /etc/wireguard/server.pub
PublicKey = <SERVER-PUBLIC-KEY>
# Public address (or DDNS name) and forwarded port
Endpoint = 203.0.113.10:51820
# Split tunnel: only the VPN subnet and the HT Lab LAN
AllowedIPs = 10.10.10.0/24, 192.168.10.0/24
# Keep NAT mappings alive while idle
PersistentKeepalive = 25
```

The phone's file, `clients/phone.conf`, is identical except for its own private key and `Address = 10.10.10.3/32`. Annotated copies are provided as `client-laptop.conf.example` and `client-phone.conf.example`.

::: note
**Split-tunnel address clash.** If the network you are visiting *also* uses 192.168.10.0/24, as some routers do by default, your laptop cannot tell the local network from HT Lab, and connections to 192.168.10.x behave unpredictably. In that situation, reach HT Lab only through VPN addresses, or use a less common LAN subnet at home. It is also a good reason to avoid the very common 192.168.0.0/24 and 192.168.1.0/24 ranges for a lab.
:::

### 23.11.2 Installing on each platform

Copy the laptop file to the laptop securely, for example with `scp` over the LAN, then delete it from ct-wg01.

- **Windows:** install the official WireGuard client from wireguard.com. Choose **Import tunnel(s) from file**, select `laptop.conf`, then **Activate**.
- **macOS:** install WireGuard from the Mac App Store, choose **Import Tunnel(s) from File**, then activate the tunnel and allow the VPN configuration when macOS asks.
- **Linux:** install `wireguard-tools`, copy the file to `/etc/wireguard/htlab.conf` with `chmod 600`, then run `sudo wg-quick up htlab` to connect and `sudo wg-quick down htlab` to disconnect. If the client uses `systemd-resolved`, the `DNS =` line is handled by `resolvconf`; install a resolvconf provider if `wg-quick` complains.

::: {.screenshot id="fig-23-05"}
**Figure 23.5 —** The WireGuard client on Windows after importing laptop.conf.
*Capture:* WireGuard for Windows, tunnel "laptop" selected, status Active, showing address 10.10.10.2/32, allowed IPs 10.10.10.0/24, 192.168.10.0/24, and a recent handshake. Use dummy keys for the capture.
:::

### 23.11.3 The phone: QR code

The mobile apps can import a configuration by scanning a QR code. On ct-wg01:

```bash
qrencode -t ansiutf8 < /etc/wireguard/clients/phone.conf
```

The QR code appears in the terminal. In the WireGuard app on the phone, tap **+** and choose the option to scan a QR code, name the tunnel `htlab`, and allow the VPN profile.

::: warning
**The QR code contains the phone's private key.** Anyone who photographs it can join your VPN as the phone. **Check first:** display it only on a screen nobody else can see, and never in a screen recording or a published screenshot. **Recover:** if it may have leaked, generate a new phone key pair, replace the peer's public key in `wg0.conf`, and restart `wg-quick@wg0`. Afterwards, delete `phone.conf` and `phone.key` from ct-wg01.
:::

## 23.12 Test: the web interface over the VPN

Test from *outside* your network. Testing from inside the LAN often fails because many routers do not support "hairpin" NAT, so the tunnel cannot reach the public address from inside.

1. Put the phone on mobile data (Wi-Fi off), or tether the laptop to it.
2. Activate the tunnel on the client.
3. On ct-wg01, run `wg show`. The peer should now show **latest handshake: a few seconds ago** and non-zero **transfer** counters.
4. On the laptop, open `https://192.168.10.10:8006`. You get the same certificate warning as on the LAN (Chapter 7), then the familiar login page. You are now managing pve01 through an encrypted tunnel, and port 8006 remains closed to the internet.
5. Also try `ssh root@192.168.10.10` and `ping 192.168.10.1`.

::: {.screenshot id="fig-23-06"}
**Figure 23.6 —** Proxmox VE web interface reached over the VPN.
*Capture:* Browser on the laptop (VPN active, connected via mobile hotspot) showing https://192.168.10.10:8006 dashboard; WireGuard client window visible beside it showing Active.
:::

## 23.13 Troubleshooting

Work through the problem in order: handshake first, then routing, then the service.

**Step 1: is there a handshake?** Run `wg show` on ct-wg01. If no handshake appears, packets are not arriving or keys do not match. Capture packets on the container's LAN interface while the client tries to connect:

```bash
tcpdump -ni eth0 udp port 51820
```

- **Nothing arrives:** the port forward is missing or set to TCP, the router's public address has changed (DDNS), you are behind CGNAT, or the Proxmox firewall rule for UDP 51820 is missing. Check with **ct-wg01 → Firewall** and the node log.
- **Packets arrive but no handshake:** keys are wrong. The server's peer entry must contain the *client's public* key, and the client must contain the *server's public* key. A private key pasted in place of a public one is a classic mistake.

**Step 2: handshake but no traffic.** Check:

- `sysctl net.ipv4.ip_forward` in ct-wg01 returns 1;
- `nft list ruleset` shows the forward rule and, for Option A, the masquerade rule;
- the client's `AllowedIPs` includes 192.168.10.0/24;
- for Option B, the router's static route exists and the `management` IP set includes 10.10.10.0/24.

Run `tcpdump -ni wg0` and `tcpdump -ni eth0 host 192.168.10.10` in the container to see where packets stop.

**Step 3: small things work, large things stall.** If ping and SSH work but web pages hang half-loaded, the cause is usually the **MTU** (Maximum Transmission Unit), the largest packet size a link carries. WireGuard adds overhead, and its default MTU of 1420 assumes an underlying link of 1500 bytes. Connections over PPPoE, mobile networks or other tunnels may have less room. Add `MTU = 1380` to the client's `[Interface]` section (and, if needed, to the server's), reconnect, and test again.

| Symptom | Likely cause | Fix |
|---|---|---|
| `wg-quick up` fails: "Operation not supported" | Module not loaded on pve01 | `modprobe wireguard` on host; check `/etc/modules-load.d/` |
| No handshake, nothing in tcpdump | Port forward missing/TCP, CGNAT, Proxmox firewall | UDP 51820 → .203; check WAN IP; add CT firewall rule |
| Packets arrive, no handshake | Wrong or swapped keys | Compare `.pub` files with configs |
| Handshake, cannot reach LAN | Forwarding off, NAT/forward rules missing | `sysctl`, `nft list ruleset` |
| Works only by IP, not by name | DNS not reachable over tunnel | Check `DNS =`; Option B: router may refuse 10.10.10.x |
| Pages stall, ping works | MTU too large | `MTU = 1380` on client |
| Tunnel dies when idle | Missing keepalive behind NAT | `PersistentKeepalive = 25` on client |
| nftables masquerade rule fails to load | Required NAT support not loaded in host kernel | Check `dmesg` on pve01; load the reported module on the host |

Table 23.3 — WireGuard troubleshooting

## 23.14 Security and safety considerations

- **Only UDP 51820 is exposed**, and only to ct-wg01. Port 8006 is never forwarded and is never routed through Traefik (Chapter 27).
- **Keys are credentials.** Keep `umask 077`, delete client private keys from the server after distribution, and revoke a lost device by removing its `[Peer]` block and restarting `wg-quick@wg0`.
- **Least privilege for clients.** The forward chain allows VPN clients to reach 192.168.10.0/24 only. If you adopt VLANs (Chapter 21), restrict it further, for example to the MGMT addresses you actually manage.
- **Keep ct-wg01 small and updated.** It is internet-facing. Install nothing else on it, and include it in your update routine (Chapter 39) and backups (Chapter 31). Protect those backups, because they contain the server key.
- **Watch the logs.** `wg show` lists every peer's last handshake. A handshake from a device you know is switched off means a key has leaked.

## 23.15 Common mistakes

- Forwarding TCP 51820 instead of UDP.
- Testing from inside the LAN and concluding that the VPN is broken.
- Swapping private and public keys between files.
- Giving server-side peers `AllowedIPs = 10.10.10.0/24` instead of each peer's own /32, so peers overlap and traffic goes to the wrong one.
- Forgetting `ip_forward` or the masquerade rule, which gives a handshake but no access.
- Forgetting **Start at boot** on ct-wg01, or the module persistence file on pve01, so the VPN disappears after a host reboot.
- Leaving `phone.conf` with its private key on the server.
- Using a full tunnel (`0.0.0.0/0`) with a forward chain that blocks internet traffic, so the client loses internet access.

## 23.16 Practical exercise

1. Load and persist the WireGuard module on pve01.
2. Create ct-wg01 (203) with the settings in Section 23.4, and set **Start at boot**.
3. Generate server, laptop and phone keys with `umask 077`.
4. Write `wg0.conf`, enable forwarding, install the nftables rules (Option A), and start `wg-quick@wg0`.
5. Add `10.10.10.0/24` to the `management` IP set, and configure ct-wg01's Proxmox firewall.
6. Create the router port forward UDP 51820 → 192.168.10.203.
7. Configure the laptop (file import) and the phone (QR code). Delete the client private keys from ct-wg01.
8. From mobile data, open `https://192.168.10.10:8006` over the VPN and confirm the handshake with `wg show`.
9. Reboot pve01, and once it is back, confirm that the tunnel reconnects without any manual steps.

## 23.17 Verification checklist

- [ ] `lsmod | grep wireguard` on pve01 shows the module, and it loads at boot.
- [ ] ct-wg01 (203) is unprivileged, starts at boot, and has address 192.168.10.203/24.
- [ ] Key files in `/etc/wireguard` have `-rw-------` permissions; client private keys are removed after distribution.
- [ ] `wg show` lists both peers with recent handshakes when they are connected.
- [ ] Only UDP 51820 → 192.168.10.203 is forwarded on the router; 8006 is not.
- [ ] The Proxmox firewall on ct-wg01 allows UDP 51820 and the `admin` group; `management` includes 10.10.10.0/24.
- [ ] The web interface at `https://192.168.10.10:8006` works over the VPN from outside the LAN.
- [ ] The tunnel survives a reboot of pve01.

## 23.18 Chapter summary

WireGuard builds encrypted tunnels between peers identified only by their public keys. `AllowedIPs` controls both where outgoing packets go and which source addresses are accepted. You loaded the WireGuard module on pve01 and built the unprivileged container ct-wg01 (203) as a VPN gateway on 10.10.10.1/24, listening on UDP 51820. You generated keys with a strict umask, enabled forwarding, and chose masquerading so that LAN devices see VPN clients as 192.168.10.203 (a static route on the router is the alternative). The container's nftables rules and the Proxmox firewall admit only WireGuard and administrative SSH, and the router forwards just one UDP port. The laptop and phone use a split tunnel that covers 10.10.10.0/24 and 192.168.10.0/24. With the tunnel up, you can manage pve01 at `https://192.168.10.10:8006` from anywhere, with the web interface still invisible to the internet. That completes HT Lab's network foundation, and Part Six builds real services on top of it.

## 23.19 Review questions

1. Why must the WireGuard kernel module be loaded on pve01 rather than inside ct-wg01?
2. What does `umask 077` do, and why is it set before generating keys?
3. Explain the two roles of `AllowedIPs`, using the laptop's client file and the server's peer entry as examples.
4. What is the difference between a split tunnel and a full tunnel? Which does HT Lab use?
5. Compare masquerading on ct-wg01 with a static route on the router. Give one advantage of each.
6. Why must 10.10.10.0/24 be in the Proxmox `management` IP set when using a static route?
7. What does `PersistentKeepalive = 25` do, and which side needs it?
8. `wg show` reports a recent handshake, but the laptop cannot reach 192.168.10.10. List three things to check.
9. Why should you test the VPN from mobile data rather than from inside the LAN?
10. How do you revoke access for a lost phone?
