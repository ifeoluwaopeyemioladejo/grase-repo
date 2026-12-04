# Chapter 22 — Firewalls and Network Security {#ch22}

HT Lab's router already blocks unsolicited traffic from the internet. Inside your network, though, every device can reach every port on every other device. A compromised laptop could try passwords against pve01's SSH. A test VM could probe ct-db01's PostgreSQL port. A misconfigured guest could reach the Proxmox web interface. In this chapter you will switch on the **Proxmox VE firewall** to close those gaps.

The Proxmox VE firewall is built into the platform and managed through the same web interface and cluster file system as everything else. You will learn its three levels (datacenter, node and guest), its building blocks (rules, macros, IP sets, aliases and security groups), and the one order of steps that lets you enable it without locking yourself out. You will apply a sensible rule set to HT Lab, test it from the admin PC with `nmap` and `nc`, read the firewall log, and practise rolling back from the console. You will also see the difference between the legacy iptables-based firewall and the newer nftables-based `proxmox-firewall`.

## 22.1 Learning objectives

By the end of this chapter you will be able to:

- explain the datacenter, node (host) and guest (VM/CT) firewall levels and how they interact;
- describe the default input and output policies and the traffic Proxmox VE always allows for management;
- create IP sets (including the special `management` set), aliases and security groups;
- write inbound and outbound rules using macros, in the GUI and in `/etc/pve/firewall/*.fw` files;
- enable the firewall in a safe order and test it with `nmap` and `nc`;
- enable a guest firewall, including the per-NIC **Firewall** option;
- use `pve-firewall status`, `compile` and `localnet`, and read the firewall log;
- roll back a firewall change from the console;
- describe the nftables-based `proxmox-firewall` and how to check which backend is active.

**Prerequisites**

- Chapters 19–20. You need to understand ports, TCP versus UDP and stateful filtering, and you need tested console access to pve01.
- HT Lab guests from Part Four (100, 101, 200, 201). Guests 110 and 202 are added in Part Six. The rules in this chapter are written for them, so you can apply those later.
- An admin PC on 192.168.10.0/24 with `nmap` installed (optional but recommended).

## 22.2 Where the Proxmox VE firewall fits

As you saw in Section 19.10, several firewalls may stand between a client and a service: the router, the Proxmox firewall and the guest's own firewall. The Proxmox firewall has two advantages over guest firewalls. First, it is enforced *outside* the guest, so a compromised guest cannot simply switch it off. Second, all rules live in one place, `/etc/pve/firewall/` and the node directories in the cluster file system, and are shared across a cluster.

The firewall has three levels:

| Level | GUI location | File | Protects |
|---|---|---|---|
| Datacenter (cluster) | Datacenter → Firewall | `/etc/pve/firewall/cluster.fw` | Master on/off switch, global options, IP sets, aliases, security groups, rules for all hosts |
| Node (host) | pve01 → Firewall | `/etc/pve/nodes/pve01/host.fw` | Traffic to and from the Proxmox host itself |
| Guest (VM/CT) | guest → Firewall | `/etc/pve/firewall/<VMID>.fw` | Traffic to and from one guest's NICs |

Table 22.1 — Proxmox VE firewall levels

Key rules of interaction:

- **The datacenter switch is the master.** Nothing is filtered until the firewall is enabled at datacenter level. It is **disabled by default**.
- **The node firewall is enabled by default**, so it starts working the moment you enable the datacenter firewall. Datacenter-level rules apply to every node's host traffic.
- **Guest firewalls are disabled by default** and need *two* switches: the guest's own **Firewall** option (guest → Firewall → Options) and the **Firewall** checkbox on each network device (`firewall=1`). The GUI ticks that checkbox by default when you create a NIC, but the guest-level option stays off until you enable it.

## 22.3 Default policies and the built-in management rules

Each level has a **default policy** for traffic that no rule matches. At datacenter level the defaults are:

- **Input policy: DROP.** Unmatched inbound traffic to the hosts is silently discarded.
- **Output policy: ACCEPT.** The hosts may initiate any outbound connection.

A DROP input policy sounds as if enabling the firewall would block the web interface immediately. It does not, because Proxmox VE adds a set of **built-in rules for host traffic** that apply even when the input policy is DROP or REJECT. According to the Administration Guide, these always allow:

- loopback traffic and already-established connections;
- **TCP 8006 (web interface/API), TCP 22 (SSH), TCP 5900–5999 (VNC console) and TCP 3128 (SPICE proxy) from *management* hosts**;
- corosync cluster traffic within the cluster network;
- certain essential ICMP messages.

Who counts as a "management host"?

- If you define an IP set called **`management`** at datacenter level, its members are the management hosts. The Administration Guide notes that the local cluster network is automatically added to this set, so cluster nodes can always reach each other.
- If you have not defined one, Proxmox uses the **`local_network`** alias. This is detected automatically from the node's own address, so for pve01 it is 192.168.10.0/24. You can see the detected value with `pve-firewall localnet`, and you can override it by defining an alias called `local_network` yourself.

::: warning
**Verify the built-in management rules on your own system before relying on them.** Exactly which networks they cover depends on your `management` IP set and the detected `local_network`. Run `pve-firewall localnet` (Section 22.8) and confirm that it lists 192.168.10.0/24 *before* enabling the firewall. If you manage pve01 from a network that is not in that list, for example the VPN subnet 10.10.10.0/24 in Chapter 23, you must add it to the `management` IP set first, or you will be locked out. HT Lab also adds explicit allow rules (Section 22.6.4), so access never depends on a single mechanism.
:::

The flip side matters too. Because of the built-in rules, the input policy alone does **not** stop other LAN devices from reaching 8006 and 22 on pve01. If you want to restrict management to specific devices, you narrow the `management` IP set and, where needed, add explicit DROP rules.

## 22.4 Building blocks

### 22.4.1 Rules and macros

A rule has a direction (**IN** or **OUT**), an action (**ACCEPT**, **DROP** or **REJECT**), and optional matches: source, destination, protocol, destination port, source port and interface. **DROP** silently discards a packet. **REJECT** answers with an error, so the sender gives up at once. REJECT is friendlier on a LAN, and DROP gives less away to scanners. Rules are evaluated top to bottom, and the first match wins.

**Macros** are named shortcuts for common services: `SSH` (TCP 22), `HTTP` (TCP 80), `HTTPS` (TCP 443), `DNS`, `SMB`, `Ping` and many more. In the GUI you choose a macro from a drop-down. In files, a macro is written as `MACRO(ACTION)`, for example `SSH(ACCEPT)`.

### 22.4.2 IP sets

An **IP set** is a named list of addresses and networks. Rules refer to it with a `+` prefix, for example `-source +management`. Besides `management`, Proxmox VE reserves the name **`blacklist`**: traffic from its members is dropped at datacenter (host) level. Guest firewalls also understand special per-NIC sets named `ipfilter-net0` and so on, used by the **IP filter** option to stop a guest from spoofing addresses.

### 22.4.3 Aliases

An **alias** gives a name to one address or network, for example `router` = 192.168.10.1 or `vpn_net` = 10.10.10.0/24. Rules can then say `-source vpn_net` instead of a raw number. When an address changes, you edit the alias, not every rule.

::: note
Recent Proxmox VE versions can show IP sets and aliases with a scope prefix in the GUI, such as `dc/management` for datacenter-level objects and `guest/…` for guest-level ones, to tell objects with the same name apart. The unprefixed forms used in this chapter are the traditional syntax. Check how your version displays them in the rule editor's drop-downs.
:::

### 22.4.4 Security groups

A **security group** is a named, reusable bundle of rules defined at datacenter level. A guest's rule list can then include the whole group in one line. HT Lab defines three:

| Group | Rules | Used by |
|---|---|---|
| `admin` | IN SSH(ACCEPT) from `+management`; IN Ping(ACCEPT) from `+management` | every Linux guest |
| `webserver` | IN HTTP(ACCEPT); IN HTTPS(ACCEPT) | vm-docker01 (110) |
| `fileserver` | IN SMB(ACCEPT) from `lan_net` and `vpn_net` | ct-files01 (201) |

Table 22.2 — HT Lab security groups

## 22.5 Choosing the firewall backend: iptables or nftables

Proxmox VE has two implementations of the same rule model:

- **`pve-firewall`**, the long-standing backend. It generates **iptables** rules (on Debian 13, iptables uses the kernel's nftables engine underneath). For each firewalled guest NIC it creates the `fwbr`/`fwpr`/`fwln` interfaces you met in Section 20.3.
- **`proxmox-firewall`**, a newer backend written in Rust that generates native **nftables** rules. It is needed for some newer features, such as rules on *forwarded* traffic (the datacenter forward policy) and firewalling SDN VNets.

You select the nftables backend per node with the **nftables** option in the node's firewall options (pve01 → Firewall → Options), which writes `nftables: 1` to `host.fw`. At the time of writing, the documentation and the GUI labelled it as a *technology preview*. The Proxmox VE 9.3 release notes say that running guests must be restarted after you switch backends, and that 9.3 checks rules more strictly than before, so rules that previously had no effect may now apply. Read the current Administration Guide and release notes before changing backend. HT Lab uses the default backend, and every rule in this chapter works with both.

To check which backend is active:

```bash
pve-firewall status
systemctl status proxmox-firewall --no-pager
```

With the nftables backend enabled, `nft list ruleset` shows the generated rules. With the legacy backend, `iptables-save` does.

## 22.6 Walkthrough: enabling the firewall safely

::: warning
**Enabling or changing firewall rules can block your access to pve01 and to guests.** A wrong IP set, a rule in the wrong order, or a change of input policy can stop the web interface and SSH. **Check first:** (1) confirm console or IPMI access, (2) back up the firewall configuration (Section 22.6.1), (3) check `pve-firewall localnet`, and (4) keep your current browser session open while you test from a *new* one. **Recover:** follow Section 22.9 from the console.
:::

### 22.6.1 Back up the current configuration

```bash
mkdir -p /root/fw-backup-$(date +%Y%m%d)
cp -a /etc/pve/firewall/. /root/fw-backup-$(date +%Y%m%d)/
cp -a /etc/pve/nodes/pve01/host.fw \
      /root/fw-backup-$(date +%Y%m%d)/ 2>/dev/null
ls -l /root/fw-backup-$(date +%Y%m%d)/
```

On a fresh system some of these files may not exist yet. That is fine.

### 22.6.2 Check the detected local network

```bash
pve-firewall localnet
```

Example output (illustrative — your values will differ):

```text
local hostname: pve01
local IP address: 192.168.10.10
network auto detect: 192.168.10.0/24
using detected local_network: 192.168.10.0/24

accepting corosync traffic from/to:
...
```

If the detected network is not the one your admin PC is on, stop and define the `management` IP set (next step) before enabling anything.

### 22.6.3 Create the IP set, aliases and groups

**IP set (GUI):** **Datacenter → Firewall → IPSet → Create**, **Name:** `management`, **Comment:** `Hosts allowed to manage Proxmox`. Select it and **Add** the CIDR `192.168.10.0/24`. In Chapter 23 you will add `10.10.10.0/24`.

**Aliases (GUI):** **Datacenter → Firewall → Alias → Add**, three times:

- `lan_net` → `192.168.10.0/24`
- `vpn_net` → `10.10.10.0/24`
- `router` → `192.168.10.1`

**Security groups (GUI):** **Datacenter → Firewall → Security Group → Create** `admin`. Select it, then **Add** rules: direction **in**, action **ACCEPT**, macro **SSH**, source `+management`. Add a second rule with macro **Ping**. Create `webserver` and `fileserver` the same way, following Table 22.2.

::: {.screenshot id="fig-22-01"}
**Figure 22.1 —** The management IP set at datacenter level.
*Capture:* Datacenter → Firewall → IPSet, with set "management" selected and member 192.168.10.0/24 listed in the right-hand panel.
:::

::: {.screenshot id="fig-22-02"}
**Figure 22.2 —** Adding a rule to the "admin" security group.
*Capture:* Datacenter → Firewall → Security Group → admin → Add rule dialog: Direction in, Action ACCEPT, Macro SSH, Source +management, Enable ticked.
:::

### 22.6.4 Add explicit datacenter rules for management

Although the built-in rules already cover management hosts, add explicit rules at the top of **Datacenter → Firewall** (**Add**). They document your intent and keep access working if the built-in behaviour or the detected network ever changes:

1. **in / ACCEPT / protocol tcp / dest. port 8006 / source `+management`**, comment `Proxmox GUI`.
2. **in / ACCEPT / macro SSH / source `+management`**, comment `SSH admin`.
3. **in / ACCEPT / macro Ping / source `+management`**.

### 22.6.5 Review the options, then enable

Open **Datacenter → Firewall → Options**. Check that **Input Policy** is `DROP` and **Output Policy** is `ACCEPT`. Then edit **Firewall** and set it to **Yes**.

::: {.screenshot id="fig-22-03"}
**Figure 22.3 —** Datacenter firewall options.
*Capture:* Datacenter → Firewall → Options showing Firewall Yes, Input Policy DROP, Output Policy ACCEPT, plus the other default options. Do not capture any public IP addresses.
:::

Leave your current browser tab open. Open a **new private browser window** and log in to `https://192.168.10.10:8006`, and open a **new** SSH session from the admin PC. If both work, the firewall is active and management access is intact. If they fail, use the still-open tab or session to set **Firewall** back to **No**. That is why you kept it.

### 22.6.6 The resulting cluster.fw

The GUI writes your settings to `/etc/pve/firewall/cluster.fw`. Yours should look broadly like this (the companion file `cluster.fw.example` contains a fully commented version):

```ini
[OPTIONS]
enable: 1
policy_in: DROP
policy_out: ACCEPT

[ALIASES]
lan_net 192.168.10.0/24 # HT Lab management LAN
vpn_net 10.10.10.0/24 # WireGuard clients (Ch 23)
router 192.168.10.1 # Router / gateway

[IPSET management] # Hosts allowed to manage Proxmox
192.168.10.0/24

[RULES]
IN ACCEPT -source +management -p tcp -dport 8006 -log nolog # GUI
IN SSH(ACCEPT) -source +management -log nolog # SSH admin
IN Ping(ACCEPT) -source +management -log nolog

[group admin] # SSH and ping from management hosts
IN SSH(ACCEPT) -source +management -log nolog
IN Ping(ACCEPT) -source +management -log nolog

[group fileserver] # SMB from LAN and VPN
IN SMB(ACCEPT) -source lan_net -log nolog
IN SMB(ACCEPT) -source vpn_net -log nolog

[group webserver] # Public web through the router
IN HTTP(ACCEPT) -log nolog
IN HTTPS(ACCEPT) -log nolog
```

### 22.6.7 Node-level options

**pve01 → Firewall → Options** holds settings for the host itself: **Firewall** (enabled by default), log levels for incoming and outgoing traffic, protection options such as the SMURFS and TCP-flags filters, and the **nftables** backend switch (Section 22.5). HT Lab leaves these at their defaults for now, except for the log level, which you change in Section 22.8.

## 22.7 Guest firewalls

A guest firewall protects one VM or container. In HT Lab, each Linux guest gets the `admin` group plus its service rules:

| Guest | Rules (IN) |
|---|---|
| ct-files01 (201) | GROUP admin; GROUP fileserver |
| vm-docker01 (110) | GROUP admin; GROUP webserver |
| ct-db01 (202) | GROUP admin; ACCEPT tcp 5432 from 192.168.10.110 only |
| ct-wg01 (203) | GROUP admin; ACCEPT udp 51820 (Chapter 23) |
| vm-win11 (101) | ACCEPT tcp 3389 from `+management` |

Table 22.3 — HT Lab guest firewall plan

### 22.7.1 Enable a guest firewall (example: ct-files01)

::: warning
**A guest's input policy is DROP once its firewall is enabled.** Any service you have not allowed (Samba, a database, a guest that gets its address by DHCP) stops being reachable. **Check first:** list the guest's services with `ss -tulpn` inside it and add rules for each one *before* enabling. **Recover:** set the guest's **Firewall** option back to **No**, or untick **Firewall** on its NIC.
:::

1. Select **ct-files01 (201) → Firewall → Add**, then **Insert: Security Group** → `admin`. Repeat for `fileserver`.
2. Check **Network → net0**: the **Firewall** checkbox must be ticked (`firewall=1`). If it is not, edit the NIC and tick it.
3. Open **Firewall → Options** and check **Input Policy** `DROP` and **Output Policy** `ACCEPT`. If the guest uses DHCP, make sure the **DHCP** option is enabled. Then set **Firewall** to **Yes**.

::: {.screenshot id="fig-22-04"}
**Figure 22.4 —** Guest firewall rules for ct-files01.
*Capture:* ct-files01 (201) → Firewall, rule list showing two security-group entries (admin, fileserver), Firewall option enabled in the Options tab header.
:::

The resulting `/etc/pve/firewall/201.fw`:

```ini
[OPTIONS]
enable: 1
policy_in: DROP

[RULES]
GROUP admin
GROUP fileserver
```

**CLI equivalent for the NIC flag:** `pct config 201 | grep ^net0` shows the current settings. If `firewall=1` is missing, re-issue the full net0 line with `firewall=1` added, as shown in Chapter 20.

### 22.7.2 Limiting the database to one client

ct-db01 should accept PostgreSQL connections only from the Docker host. Add the rule in **ct-db01 (202) → Firewall → Add**: direction **in**, action **ACCEPT**, protocol **tcp**, dest. port **5432**, source **192.168.10.110**. In `202.fw` it reads:

```ini
[RULES]
GROUP admin
IN ACCEPT -source 192.168.10.110 -p tcp -dport 5432 -log nolog
```

You build ct-db01 in Chapter 28. Come back and apply this rule then.

## 22.8 Logging and testing

### 22.8.1 Logging

Every rule has a **log level** (`nolog`, `info`, `warning` and so on), and each level's options include log levels for traffic that hits the default policy. To see what the input policy drops, set **pve01 → Firewall → Options → log level in** to `info`. Then view **pve01 → Firewall → Log**, or read `/var/log/pve-firewall.log` from the shell:

```bash
tail -f /var/log/pve-firewall.log
```

Logging every dropped packet on a busy network is noisy, so switch the level back to `nolog` when you have finished.

::: {.screenshot id="fig-22-05"}
**Figure 22.5 —** The node firewall log.
*Capture:* pve01 → Firewall → Log showing a few DROP entries from a test scan. Blur any non-HT Lab addresses.
:::

### 22.8.2 Status and compiled rules

```bash
pve-firewall status
pve-firewall compile | less
```

`status` reports whether the firewall is enabled and running. `compile` prints the rules Proxmox *would* generate from your configuration, without applying them. It is useful for checking a change, and it also prints warnings about rules it cannot parse. Other subcommands include `start`, `stop`, `restart`, `localnet` and `simulate`. `man pve-firewall` lists them all.

### 22.8.3 Testing from the admin PC

Firewall rules are only as good as your tests. From the admin PC (on 192.168.10.0/24), with `nmap` installed:

```bash
nmap -Pn -p 22,8006,3128,445 192.168.10.10
nmap -Pn -p 22,445,5432 192.168.10.201
```

`-Pn` skips nmap's "is the host up?" check, which a firewall that drops ping would otherwise fail. Ports reported as **open** are reachable. **filtered** usually means a firewall dropped the probe, and **closed** means the host answered but nothing is listening. Expect 22 and 8006 open on pve01 and 445 open on ct-files01. 5432 on ct-files01 should be filtered by the guest's DROP policy.

For a quick single-port test, `nc` (netcat) works too:

```bash
nc -zv 192.168.10.10 8006
nc -zv -w 3 192.168.10.201 5432
```

To test the *negative* case properly, run the same commands from a device that is **not** in `+management`, for example a VM in VLAN 30 (Chapter 21) or a phone on the guest Wi-Fi. Remember that the built-in rules allow management only from management hosts.

::: note
UDP is hard to test with port scanners, because a service that receives a packet often sends nothing back. To test WireGuard's UDP 51820 (Chapter 23), the reliable check is a successful handshake, not a scan.
:::

## 22.9 Safe rollback procedure

If you lose access to pve01 after a firewall change:

1. Go to the **physical console** (or IPMI) and log in as `root`.
2. Turn the firewall off at datacenter level by editing the cluster file:

    ```bash
    nano /etc/pve/firewall/cluster.fw
    ```

    In the `[OPTIONS]` section, change `enable: 1` to `enable: 0` and save. The firewall service notices the change within a few seconds and removes its rules.

3. With the legacy backend, you can also remove the rules immediately:

    ```bash
    pve-firewall stop
    ```

    ::: warning
    **`pve-firewall stop` removes all Proxmox firewall rules, leaving the host and every guest unprotected** until it is started again. Use it only as an emergency measure from the console, fix the configuration, then run `pve-firewall start` (or set `enable: 1` again) and re-test.
    :::

4. Check with `pve-firewall status`, and with `iptables-save | head` or `nft list ruleset | head` depending on the backend.
5. Fix the faulty rule or IP set (compare with your backup in `/root/fw-backup-*`), re-enable, and test from a new session.

If only a *guest* is unreachable, set `enable: 0` in `/etc/pve/firewall/<VMID>.fw`, or switch the guest's firewall off in the GUI.

::: note
`/etc/pve` is the Proxmox cluster file system. On a single node it is always writable. In a cluster that has lost quorum (Chapter 41) it becomes read-only, and you would need to restore quorum first. Keep that in mind when HT Lab grows.
:::

## 22.10 Security and safety considerations

- **Defence in depth.** The Proxmox firewall complements the router and guest firewalls. It does not replace them.
- **Narrow `management` over time.** Starting with 192.168.10.0/24 is safe. Once you use DHCP reservations or the VPN, you can narrow it to the admin PC's reserved address plus 10.10.10.0/24.
- **Use IP filter for untrusted guests.** The **IP filter** option stops a guest from sending traffic from addresses it was not given, which prevents spoofing.
- **Mind IPv6.** If your LAN has IPv6, write rules for both families. Do not assume an IPv4 DROP covers IPv6 traffic.
- **Document every rule** with a comment. Six months from now, "why is 5432 open to .110?" should be answered in the rule itself.
- **Never** solve an access problem by forwarding 8006 on the router. Use the VPN (Chapter 23).

## 22.11 Common mistakes

- Enabling the datacenter firewall without first checking `pve-firewall localnet` or defining `management`.
- Expecting a guest rule to work when the guest's NIC has **Firewall** unticked, or when the guest-level **Firewall** option is still **No**.
- Enabling a guest firewall before adding rules for its services, which silently breaks Samba or PostgreSQL.
- Creating a TCP rule for UDP services (DNS, WireGuard).
- Putting a broad DROP rule above specific ACCEPT rules. The first match wins.
- Assuming DROP input policy alone blocks LAN access to 8006 and 22. The built-in management rules still allow management hosts.
- Switching to the nftables backend on a production host without reading the release notes and restarting guests.

## 22.12 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| GUI unreachable right after enabling | Admin PC not in `management`/`local_network` | Console → `enable: 0` in cluster.fw → fix IP set |
| Guest rule has no effect | NIC `firewall=1` missing, or guest firewall off | Tick NIC Firewall; set guest Firewall Yes |
| Samba stopped working after enabling guest firewall | No SMB rule / group | Add GROUP fileserver to 201 |
| Guest using DHCP loses address | DHCP option disabled on guest firewall | Enable DHCP in guest Firewall → Options |
| `pve-firewall compile` prints warnings | Syntax error or unknown alias/IP set | Correct the named rule; check spelling of `+management` |
| Rule works on one node, not another | Node-level rule or option differs | Compare `host.fw` files |
| Forward rules ignored | Legacy backend does not support them | Use the nftables backend (read release notes first) |

Table 22.4 — Firewall troubleshooting

## 22.13 Practical exercise

1. Back up the firewall configuration (Section 22.6.1) and run `pve-firewall localnet`.
2. Create the `management` IP set, the aliases `lan_net`, `vpn_net` and `router`, and the security groups `admin`, `webserver` and `fileserver`.
3. Add the three explicit datacenter rules and enable the datacenter firewall. Test from a new browser window and a new SSH session.
4. Enable the firewall on ct-files01 (201) with groups `admin` and `fileserver`. From the admin PC, check that `nmap -Pn -p 22,445,5432 192.168.10.201` shows 22 and 445 open and 5432 filtered.
5. Set the node's incoming log level to `info`, run a scan, and find the DROP entries in the log. Set it back to `nolog`.
6. **Rollback drill:** at the console, set `enable: 0` in `cluster.fw`, confirm with `pve-firewall status`, then set it back to `enable: 1`.

## 22.14 Verification checklist

- [ ] Datacenter firewall enabled; input policy DROP, output policy ACCEPT.
- [ ] `management` IP set contains my admin network; `pve-firewall localnet` checked.
- [ ] Explicit rules allow 8006, SSH and ping from `+management`.
- [ ] ct-files01's firewall enabled with `admin` and `fileserver` groups; NIC `firewall=1`.
- [ ] `nmap` results match the intended policy, from both a management and a non-management host.
- [ ] I have practised the console rollback and have a dated backup of the firewall files.
- [ ] I know which backend (iptables or nftables) pve01 uses.

## 22.15 Chapter summary

The Proxmox VE firewall works at three levels. The datacenter level is the master switch and holds shared objects. The node level protects the host. The guest level protects individual VMs and containers, and needs both the guest option and the per-NIC **Firewall** flag. The default datacenter policies are DROP for input and ACCEPT for output, while built-in rules keep 8006, SSH, the consoles and cluster traffic open to management hosts, defined by the `management` IP set or the detected `local_network`. IP sets, aliases, macros and security groups keep rules readable and reusable. You enabled the firewall in a safe order, tested it with `nmap` and `nc`, and practised rolling back from the console. Finally, you saw that Proxmox VE offers both a legacy iptables backend and the nftables-based `proxmox-firewall`, and that switching between them needs care.

## 22.16 Review questions

1. Name the three firewall levels and the file that stores each level's configuration.
2. Which switches must be on for a rule in `/etc/pve/firewall/201.fw` to take effect?
3. What are the default datacenter input and output policies?
4. With input policy DROP, why can you still reach 8006 from the admin PC, and which command shows the network Proxmox treats as local?
5. What is special about the IP sets named `management` and `blacklist`?
6. Explain the difference between an alias and an IP set, and how each is referred to in a rule.
7. What does a security group allow you to do? Give an HT Lab example.
8. In `nmap` output, what is the difference between "closed" and "filtered"?
9. Describe the console rollback procedure if the datacenter firewall locks you out.
10. Name two differences between `pve-firewall` and `proxmox-firewall`, and one precaution when switching between them.
