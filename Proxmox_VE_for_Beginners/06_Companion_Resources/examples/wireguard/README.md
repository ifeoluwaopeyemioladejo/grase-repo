# WireGuard examples (Chapter 23)

Fictional HT Lab values only. Every `<PLACEHOLDER>` must be replaced with
your own generated key material; never commit or publish real keys.

| File | Install where | Purpose |
|---|---|---|
| `wg0.conf.example` | ct-wg01 (CT 203): `/etc/wireguard/wg0.conf` | Server interface `wg0`, 10.10.10.1/24, UDP 51820, two peers |
| `client-laptop.conf.example` | Admin laptop (WireGuard app or `/etc/wireguard/htlab.conf`) | Peer 10.10.10.2, split tunnel |
| `client-phone.conf.example` | Phone (import via QR code) | Peer 10.10.10.3, split tunnel |

## Quick reference

On pve01 (host): load the kernel module once and at every boot

    modprobe wireguard
    echo wireguard > /etc/modules-load.d/wireguard.conf

On ct-wg01: generate keys with private permissions

    mkdir -p /etc/wireguard/clients && cd /etc/wireguard
    umask 077
    wg genkey | tee server.key | wg pubkey > server.pub
    wg genkey | tee clients/laptop.key | wg pubkey > clients/laptop.pub
    wg genkey | tee clients/phone.key | wg pubkey > clients/phone.pub

Enable forwarding, the firewall/NAT rules (see Chapter 23, Section 23.8)
and the tunnel:

    echo 'net.ipv4.ip_forward = 1' > /etc/sysctl.d/99-wireguard.conf
    sysctl --system
    systemctl enable --now nftables
    systemctl enable --now wg-quick@wg0
    wg show

Router: forward **UDP** 51820 from 203.0.113.10 to 192.168.10.203:51820.
Proxmox firewall: allow UDP 51820 to CT 203 and add 10.10.10.0/24 to the
`management` IP set. Never forward port 8006.

## Status

These files were written against the WireGuard and Proxmox VE
documentation. No live lab was available during drafting: they have not
been lab-tested. Check `man wg`, `man wg-quick` and the current
Proxmox VE documentation for your version.
