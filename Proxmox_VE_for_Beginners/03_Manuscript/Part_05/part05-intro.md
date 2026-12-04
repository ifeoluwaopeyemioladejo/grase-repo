# Part Five — Networking {#part5}

By the end of Part Four, HT Lab runs guests: vm-debian01 and vm-win11 are virtual machines, and ct-debian01 and ct-files01 are containers. They all sit on one flat network and reach the internet through the router at 192.168.10.1. That works, but you are probably relying on settings you have never examined. Which device hands out addresses? Why can every guest reach every other guest? What happens if you change a bridge setting while you are logged in over that same network?

Part Five answers those questions and then builds on the answers. Over five chapters you will:

- **Chapter 19 — Networking Fundamentals.** Learn the vocabulary you need for everything after it: IP addresses, subnets and Classless Inter-Domain Routing (CIDR) notation, gateways, the Domain Name System (DNS), the Dynamic Host Configuration Protocol (DHCP), ports and Network Address Translation (NAT). You will practise on the HT Lab network with ordinary Linux commands.
- **Chapter 20 — Proxmox Virtual Networking.** Look inside `vmbr0`, the Linux bridge that the installer created, read `/etc/network/interfaces` line by line, and add an isolated bridge, `vmbr1`, for lab and restore-test work. Before you touch anything you will set up a recovery plan.
- **Chapter 21 — VLANs and Network Segmentation.** See how Virtual Local Area Networks (VLANs) divide one physical network into several logical ones, and how HT Lab's optional segmentation design (management, servers, guest, storage, backup and DMZ networks) maps onto a VLAN-aware bridge and a managed switch.
- **Chapter 22 — Firewalls and Network Security.** Switch on the Proxmox VE firewall at datacenter, node and guest level without locking yourself out, and learn how to roll back if you do.
- **Chapter 23 — Secure Remote Access with WireGuard.** Build `ct-wg01` (container 203), a small WireGuard Virtual Private Network (VPN) gateway. It lets you reach the Proxmox web interface at `https://192.168.10.10:8006` from anywhere, and port 8006 is never exposed to the internet.

::: warning
**Networking changes can cut you off from your own server.** Several procedures in this part change the network configuration of pve01, or the firewall that protects it. Before you start Chapter 20, make sure you can reach pve01 *without* the network: a monitor and keyboard attached to the machine, or an out-of-band management interface such as IPMI, iDRAC or iLO if your hardware has one. Each chapter tells you what to check first and how to recover.
:::

You do not need a managed switch or a second network card for most of this part. Chapter 21 explains what extra hardware the advanced VLAN path needs. If you do not have it yet, you can read that chapter for the concepts, try the single-host exercises, and come back later.
