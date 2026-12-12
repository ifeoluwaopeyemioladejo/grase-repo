# Chapter 24 – Networking and File Sharing

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Connect to wired, wireless, hidden and enterprise (eduroam-style) networks.
> - Explain IP addresses, DHCP and DNS, and check them with four commands.
> - Open Windows and NAS shared folders from Nemo, and share a folder from Mint.
> - Use SSH to work on another computer securely.
> - Set up a VPN and understand the limits of work VPNs on a personal device.
> - Send files between nearby computers and phones with Warpinator.

## 24.1 Connecting to a network

Linux Mint manages connections with **NetworkManager**. Its icon sits at the right of the panel.

- **Ethernet:** plug in the cable. Mint connects automatically.
- **Wi-Fi:** click the network icon, choose your network, and type the password. Tick the option to connect automatically.

[SCREENSHOT SS-24-01: Network applet menu open, listing nearby Wi-Fi networks. Annotate: (1) connected network, (2) signal and padlock icons, (3) Network Settings link, (4) hidden network option.]
*Figure 24.1 – The network menu in the panel.*

### Hidden networks

A hidden network does not broadcast its name. Click the network icon and choose **Connect to Hidden Network…** [VERIFY: Mint 27 stable label], then type the exact network name (SSID), security type and password. Hiding a network is not a security measure; a good WPA2 or WPA3 password is.

### Enterprise Wi-Fi and eduroam

Universities, hospitals and many workplaces use **WPA2-Enterprise** or **WPA3-Enterprise**, where you sign in with your own username and password rather than a shared key. **eduroam**, the academic roaming network, is the best-known example.

You will be asked for:

- **Authentication method** — often **Protected EAP (PEAP)** or **Tunneled TLS**, with **MSCHAPv2** or **PAP** inside.
- **CA certificate** — the certificate that proves you are talking to your institution's genuine server.
- **Domain** — your institution's server name, for example `radius.example.ac.uk`.
- **Username and password** — your institutional login, often in the form `name@institution.ac.uk`.

Your IT department publishes the correct values. Many eduroam institutions offer a configuration tool (geteduroam or the eduroam CAT installer) with a Linux version that sets this up for you [VERIFY: current Linux availability].

> **🔒 SECURITY WARNING** — Do not tick **No CA certificate is required** to make an enterprise network connect. Without the certificate check, a fake access point can capture your password. Ask IT for the certificate instead.

[SCREENSHOT SS-24-02: Wi-Fi security dialog for an enterprise network. Annotate: (1) Security: WPA & WPA2 Enterprise, (2) Authentication: Protected EAP, (3) CA certificate field, (4) Domain field, (5) username/password fields.]
*Figure 24.2 – Enterprise Wi-Fi settings. Your IT department provides the values.*

## 24.2 IP addresses, DHCP and DNS in plain English

Every device on a network has an **IP address**, like a house number. At home these are **private** addresses, usable only inside your network:

*Table 24.1 – Private IPv4 address ranges.*

| Range | Typically seen |
|---|---|
| 192.168.0.0 – 192.168.255.255 | Most home routers |
| 10.0.0.0 – 10.255.255.255 | Some ISPs' routers, businesses |
| 172.16.0.0 – 172.31.255.255 | Businesses |

Your router hands out these addresses automatically using **DHCP** (Dynamic Host Configuration Protocol). The router is also your **gateway** to the internet.

**DNS** (Domain Name System) is the internet's phone book: it turns names such as `linuxmint.com` into IP addresses. If DNS fails, websites will not load even though the connection is up.

Four commands show what is happening:

```bash
ip a
ip route
ping -c 4 linuxmint.com
resolvectl status
```

*Example output from `ip route` (yours will differ):*

```text
default via 192.168.1.1 dev wlp2s0 proto dhcp src 192.168.1.23 metric 600
192.168.1.0/24 dev wlp2s0 proto kernel scope link src 192.168.1.23 metric 600
```

- `ip a` lists network adapters and their addresses. Look for `inet 192.168…` under your Wi-Fi (`wl…`) or Ethernet (`en…`) adapter.
- `ip route` shows the gateway (`default via`).
- `ping -c 4` sends four test messages and reports replies. Replies by name prove both connection and DNS work.
- `resolvectl status` shows which DNS servers are in use.

> **✔ BEGINNER TIP** — If `ping -c 4 1.1.1.1` works but `ping -c 4 linuxmint.com` does not, the connection is fine and DNS is the problem. Chapter 29, *Solving Common Linux Problems*, covers the fix.

## 24.3 Opening Windows and NAS shared folders (SMB)

Windows shares files using **SMB** (Server Message Block), and Linux speaks it through **Samba**.

[DIAGRAM DG-24-01: Home network file sharing – router in centre; Mint laptop, Windows PC (shared folder), NAS (SMB/NFS shares), Android phone (Warpinator) around it; labelled arrows: Mint ↔ Windows "SMB", Mint ↔ NAS "SMB/NFS", Mint ↔ phone "Warpinator", Mint → other Linux "SSH".]
*Figure 24.3 – How devices on a home network share files with Linux Mint.*

To open a share:

1. Open **Nemo** (the file manager).
2. Press **Ctrl**+**L** to show the location bar.
3. Type `smb://server/share` — for example `smb://office-pc/Documents` or `smb://192.168.1.50/Documents` — and press **Enter**.
4. Enter the **username** and **password** of an account on that computer (for a Microsoft-account PC, usually the email address and its password). Leave **Domain** as `WORKGROUP` unless told otherwise.
5. Choose whether to remember the password, then click **Connect**.

[SCREENSHOT SS-24-03: Nemo with smb://office-pc/Documents in the location bar and the credentials dialog. Annotate: (1) location bar, (2) username, (3) domain, (4) password and remember options.]
*Figure 24.4 – Connecting to a Windows shared folder in Nemo.*

**Check that it worked:** the share's files appear and a drive icon appears in Nemo's sidebar. Bookmark it with **Ctrl**+**D**.

Browsing via **Network** in the sidebar may not show Windows PCs, because modern Windows no longer advertises shares the old way. Typing the address always works.

### SMB1 and old NAS boxes

**SMB1**, the original 1980s version, is disabled by default in modern Samba and in Windows because of serious security flaws (it was used by the WannaCry ransomware). Some older NAS boxes and routers with USB ports only support SMB1.

> **🔒 SECURITY WARNING** — Do not re-enable SMB1 on your Linux computer to reach an old device. Update the device's firmware to enable SMB2 or SMB3; if no update exists, the device is past its safe life. Copy your data off it (using a USB connection if necessary) and replace it.

### NAS devices

A **NAS** (Network Attached Storage) from Synology, QNAP or a self-built TrueNAS system usually offers SMB shares, which you open exactly as above. Many also offer **NFS**, the native Unix file-sharing protocol, which can be faster between Linux machines. Install the client with `sudo apt install nfs-common` and connect in Nemo with `nfs://nas/volume1/share` [VERIFY: Nemo NFS support in Mint 27]. If unsure, use SMB.

> **[TESTING PLACEHOLDER HT-24-1]** SMB access from Mint 27 to (a) a Windows 11 shared folder with a Microsoft account and (b) a NAS. *Author: record steps that worked, credential format, and whether Network browsing showed the devices. Do not publish this box.*

## 24.4 Sharing a folder from Linux Mint

1. In Nemo, right-click the folder and choose **Sharing Options** [VERIFY: Mint 27 stable].
2. If prompted, install the sharing service (the `samba` and `nemo-share` packages) and log out and back in.
3. Tick **Share this folder**. Tick **Allow others to create and delete files** only if needed.
4. Set a Samba password for your account (separate from your login password):

```bash
sudo smbpasswd -a $USER
```

5. On the Windows PC, open File Explorer and type `\\mint-laptop\foldername` in the address bar, using your Mint computer's name.

[SCREENSHOT SS-24-04: Nemo Folder Sharing dialog. Annotate: (1) Share this folder, (2) share name, (3) allow others to create and delete files, (4) guest access option.]
*Figure 24.5 – Sharing a folder from Nemo.*

> **🔒 SECURITY WARNING** — Avoid **Guest access** except on a fully trusted home network. If you have enabled Mint's firewall (Chapter 25, *Security, Privacy and System Updates*), allow Samba with `sudo ufw allow samba`, and remove the rule with `sudo ufw delete allow samba` when you stop sharing.

## 24.5 SSH: secure remote access

**SSH** (Secure Shell) gives you an encrypted terminal on another computer. It is how technicians manage Linux servers, Raspberry Pis and NAS boxes.

The SSH **client** is already installed:

```bash
ssh alex@192.168.1.60
```

The first time, you are asked to confirm the other computer's **fingerprint**; type `yes`. Then enter that account's password. Type `exit` to disconnect.

Only install the SSH **server** on a Mint computer if you need to reach *it* from elsewhere:

```bash
sudo apt install openssh-server
```

**Key-based authentication** is safer than passwords. You create a key pair; the public half goes on the remote computer.

```bash
ssh-keygen -t ed25519
ssh-copy-id alex@192.168.1.60
```

Protect the private key with a passphrase when `ssh-keygen` asks.

> **🔒 SECURITY WARNING** — Never forward port 22 on your router to expose SSH to the internet without key-only authentication and updates in place. For remote access from outside, use a VPN instead. Remove the server with `sudo apt remove openssh-server` when you no longer need it.

## 24.6 VPNs

A **VPN** (Virtual Private Network) creates an encrypted tunnel from your computer to another network. Uses include privacy on public Wi-Fi, reaching your home or office network, and commercial privacy services.

**WireGuard and OpenVPN** are supported in NetworkManager. Open **Network Settings**, click **+** beside **VPN**, and choose **Import from file…** to load the `.conf` (WireGuard) or `.ovpn` (OpenVPN) file provided by your VPN service or router [VERIFY: Mint 27 stable labels; OpenVPN plug-in installed by default].

[SCREENSHOT SS-24-05: Network Settings – Add VPN dialog showing OpenVPN, WireGuard and Import from file options. Annotate: (1) Import from file, (2) WireGuard, (3) OpenVPN.]
*Figure 24.6 – Importing a VPN configuration file.*

**Commercial VPN services** such as Proton VPN and Mullvad offer Linux apps or configuration files; check before subscribing.

**Work VPNs:** Cisco Secure Client (formerly AnyConnect), Palo Alto GlobalProtect and FortiClient all have Linux versions [VERIFY: current Linux support]. However, many organisations allow only company-managed devices on their VPN, and may check for specific security software. Ask IT before connecting a personal Linux computer.

> **ℹ IMPORTANT** — Using an open-source client such as OpenConnect to reach a work VPN may be technically possible but against company policy. Get permission first.

## 24.7 Warpinator: quick local file transfer

**Warpinator**, a Linux Mint tool, sends files between computers on the same network without cloud services or USB sticks.

1. Open **Warpinator** on both Linux computers.
2. Each appears in the other's list. Select the recipient, click **Send Files**, and choose the files.
3. The recipient accepts the transfer.

[SCREENSHOT SS-24-06: Warpinator window showing two nearby devices, one selected, with Send Files button. Annotate: (1) device list, (2) Send Files, (3) transfer progress.]
*Figure 24.7 – Sending files to another computer with Warpinator.*

Compatible apps for Android and Windows exist but are made by independent developers, not the Mint project [VERIFY: current Android and Windows clients]. All devices must use the same **group code**, set in Warpinator's preferences. If transfers fail with the firewall enabled, allow Warpinator's ports as shown in its preferences.

> **[TESTING PLACEHOLDER HT-24-2]** Warpinator transfers Mint 27 ↔ Mint 27, Mint ↔ Android, Mint ↔ Windows 11. *Author: record client names and versions, success, and firewall changes needed. Do not publish this box.*

## 24.8 Home and office networks

At home you control the router, so sharing, SSH and Warpinator are all yours to set up. In an office, the network belongs to someone else: shared drives may require a domain username (`OFFICE\alex`), printers may be centrally managed, and personal devices may be confined to a guest network. Linux works on most office networks, but **Active Directory** domain sign-in, Group Policy and device management tools aimed at Windows will not apply. Small businesses should plan this with their IT provider before switching staff machines.

## 24.9 Common mistakes

- **Typing `\\server\share` in Nemo.** Linux uses `smb://server/share`.
- **Disabling the CA certificate check** to make eduroam connect.
- **Enabling SMB1** for an old NAS.
- **Exposing SSH or Remote Desktop** directly to the internet.
- **Connecting a personal device to a work VPN** without permission.

## 24.10 Troubleshooting

*Table 24.2 – Quick fixes. See Chapter 29 for more.*

| Symptom | Likely cause and fix |
|---|---|
| Connected but no websites | DNS problem; test with `ping -c 4 1.1.1.1` and check `resolvectl status`. |
| Windows share "not found" | Use the IP address; check the PC's sharing and network profile is **Private**. |
| Share asks for password repeatedly | Wrong credential format; try the Microsoft account email or `PCNAME\user`. |
| Old NAS refuses connection | SMB1-only device; update firmware or replace. |
| Warpinator cannot see the other device | Different networks, mismatched group code, or firewall. |

## 24.11 Chapter summary

NetworkManager handles wired, wireless, hidden and enterprise networks; keep certificate checks on. IP addresses, DHCP and DNS can be checked with `ip a`, `ip route`, `ping` and `resolvectl status`. Open Windows and NAS shares with `smb://` in Nemo, never re-enable SMB1, and share folders through Nemo's Sharing Options. SSH gives secure remote terminals; VPNs import into NetworkManager, but work VPNs need IT's permission. Warpinator moves files locally.

## 24.12 Practical exercises

1. Run `ip a` and `ip route`, and write down your IP address and gateway.
2. Run `ping -c 4 linuxmint.com`. Did you get four replies?
3. Open a shared folder on another computer or NAS with `smb://` and bookmark it.
4. Share a test folder from Mint and open it from another computer. Then stop sharing it.
5. Send a file to another device with Warpinator.

## 24.13 Key terminology

- **IP address** — a device's number on a network.
- **DHCP** — automatic assignment of IP addresses by the router.
- **DNS** — converts names into IP addresses.
- **Gateway** — the router that connects your network to the internet.
- **SMB / Samba** — the Windows file-sharing protocol / its Linux implementation.
- **NAS / NFS** — network storage device / Unix file-sharing protocol.
- **SSH** — encrypted remote terminal access.
- **VPN** — an encrypted tunnel to another network.
- **WPA2/WPA3-Enterprise** — Wi-Fi security with individual logins and server certificates.
