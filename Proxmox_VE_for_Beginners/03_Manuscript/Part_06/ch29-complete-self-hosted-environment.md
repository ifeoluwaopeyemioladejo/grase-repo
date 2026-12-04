# Chapter 29 — Building a Complete Self-Hosted Environment {#ch29}

Over the last five chapters you have built HT Lab's services one at a time: a file server, a Docker host, a website, a reverse proxy and a database. Each works. But an *environment* is more than a collection of working parts: it needs clear paths between them, consistent security rules, monitoring that tells you when something breaks, a backup plan and documentation that lets you — or a colleague — understand and repair it at two o'clock in the morning.

In this chapter you step back and integrate everything. You review HT Lab's complete architecture, verify each network path, deploy **Uptime Kuma** at `status.example.com` to monitor every service, map out the backup schedule that Part Seven will implement, and write the runbook pages that turn a working lab into a maintainable one.

## 29.1 Learning objectives

After this chapter you will be able to:

- describe HT Lab's complete architecture and the purpose of each guest;
- explain the three access paths — public, VPN administration and internal service-to-service — and the controls on each;
- produce a port and firewall matrix and verify it;
- deploy Uptime Kuma behind Traefik with an IP allow list;
- configure monitors for websites, TCP services, hosts and certificates, with notifications;
- summarise the backup schedule for each guest and its data;
- write concise runbook pages for services and common tasks;
- run an end-to-end validation of the whole environment.

**Prerequisites**

- Chapters 23 to 28 completed: ct-wg01, ct-files01, vm-docker01 with Traefik and the website, ct-db01.
- The `lan-vpn-only` middleware and split DNS from Chapter 27.

## 29.2 The complete HT Lab architecture

Figure 29.1 shows the logical layout of HT Lab's guests on `vmbr0`, and Figure 29.2 shows the complete environment including the public path, VPN path, storage, backups and monitoring.

![Figure 29.1 — HT Lab logical layout: guests, addresses and services on vmbr0](../../05_Diagrams/svg/d07-ht-lab-logical.svg){#fig-29-01}

![Figure 29.2 — The complete HT Lab architecture](../../05_Diagrams/svg/d21-ht-lab-complete.svg){#fig-29-02}

Table 29.1 is the service inventory — the single most useful page of your documentation.

| ID | Guest | IP | Services | Reached by |
|---|---|---|---|---|
| — | pve01 | 192.168.10.10 | Proxmox VE (8006), SSH | LAN, VPN only |
| 110 | vm-docker01 | 192.168.10.110 | Traefik, website, app, Uptime Kuma | Internet (80/443 via Traefik); SSH from LAN/VPN |
| 201 | ct-files01 | 192.168.10.201 | Samba (445) | LAN, VPN |
| 202 | ct-db01 | 192.168.10.202 | PostgreSQL (5432) | vm-docker01 only |
| 203 | ct-wg01 | 192.168.10.203 | WireGuard (UDP 51820) | Internet (VPN peers) |
| — | pbs01 | 192.168.10.12 | Proxmox Backup Server (8007) | LAN, VPN only |
| — | nas01 | 192.168.10.20 | NFS/SMB storage for Proxmox | pve01 |

Table 29.1 — HT Lab service inventory

## 29.3 Three access paths

Every connection in HT Lab follows one of three paths. Thinking in paths makes it easy to check that each has the right controls.

### 29.3.1 The public path

Internet visitors reach **only** Traefik. The router forwards TCP 80 and 443 from 203.0.113.10 to 192.168.10.110, Traefik terminates HTTPS and routes by host name to `www`, `app` or `status`. The status route additionally passes through the `lan-vpn-only` allow list, so internet visitors receive 403. No other port is forwarded except WireGuard's UDP 51820 to ct-wg01.

Controls: router port forwarding (two TCP ports), Proxmox firewall on VM 110, Traefik `exposedByDefault: false`, TLS, security headers and the allow list.

### 29.3.2 The VPN administration path

Administrators outside the building connect with WireGuard to ct-wg01 (10.10.10.1) and then reach the LAN — including pve01's web interface on 8006, SSH to guests, Samba shares and the status page — exactly as if they were in the office. Figure 29.3 recaps the path from Chapter 23.

![Figure 29.3 — The WireGuard administration path](../../05_Diagrams/svg/d15-wireguard.svg){#fig-29-03}

Controls: WireGuard key-based authentication, split-tunnel AllowedIPs (10.10.10.0/24 and 192.168.10.0/24), Proxmox firewall rules that allow management ports only from the LAN and VPN subnets, and the Proxmox and Samba logins themselves.

### 29.3.3 The internal service path

Services talk to each other only where needed. The application on vm-docker01 connects to PostgreSQL on ct-db01; Uptime Kuma on vm-docker01 probes every service; pve01 sends backups to pbs01 and nas01. Nothing else is permitted between guests.

Controls: `pg_hba.conf` and the CT 202 firewall (5432 from 192.168.10.110 only); Samba `hosts allow`; Traefik's internal `proxy` Docker network, which backends use without publishing ports.

::: production
**Lab versus production.** HT Lab keeps every guest on the flat 192.168.10.0/24 network so that beginners can follow along. In production, the VLAN design from Chapter 21 would place vm-docker01's public-facing role in the DMZ (VLAN 60), servers in VLAN 20 and management in VLAN 10, with the firewall enforcing the paths above between them. The *paths* stay the same; segmentation makes them harder to bypass.
:::

## 29.4 The port and firewall matrix

Table 29.2 lists every allowed flow. Anything not in the table should be blocked. Keep a copy of this table in your documentation and update it whenever you add a service.

| From | To | Port | Purpose |
|---|---|---|---|
| Internet | vm-docker01 | TCP 80, 443 | Websites via Traefik |
| Internet | ct-wg01 | UDP 51820 | WireGuard |
| LAN, VPN | pve01 | TCP 8006, 22 | Proxmox administration |
| LAN, VPN | ct-files01 | TCP 445 | File shares |
| LAN, VPN | all guests | TCP 22 | SSH administration |
| vm-docker01 | ct-db01 | TCP 5432 | Application database |
| vm-docker01 | all monitored hosts | as monitored | Uptime Kuma probes |
| pve01 | pbs01 | TCP 8007 | Backups |
| pve01 | nas01 | NFS/SMB | Second backup copy |

Table 29.2 — HT Lab allowed flows

Verify the external view from outside your network. From a machine on another connection (a phone hotspot is fine), test that only the intended ports answer. If you have `nmap` on that machine:

```bash
nmap -Pn -p 22,80,443,445,5432,8006,8007 203.0.113.10
```

Replace 203.0.113.10 with your real public address. Ports 80 and 443 should be `open`; every other port in the list should be `filtered` or `closed`. (WireGuard is UDP and silent to unauthenticated probes, so it will not show as open.) Only scan addresses you own or administer.

::: {.screenshot id="fig-29-04"}
**Figure 29.4 —** Datacenter firewall overview listing guest firewall status for VMs and containers.
*Capture:* Proxmox web interface, each guest's Firewall › Options showing Firewall Yes and Input Policy DROP; composite or one representative guest (110). Hide nothing sensitive.
:::

## 29.5 Monitoring with Uptime Kuma

**Uptime Kuma** is a self-hosted monitoring tool with a friendly web interface. It checks services at regular intervals — HTTP(S) pages, TCP ports, ping, DNS, certificate expiry and more — records their response times, sends notifications when something goes down and can publish status pages. It runs as a single container and stores its data in a volume.

### 29.5.1 Deploying the stack

Create the stack directory on vm-docker01:

```bash
mkdir -p /opt/stacks/uptime-kuma
cd /opt/stacks/uptime-kuma
```

Create `compose.yaml`:

```yaml
services:
  uptime-kuma:
    image: louislam/uptime-kuma:2
    container_name: uptime-kuma
    restart: unless-stopped
    volumes:
      - uptime-kuma-data:/app/data
    environment:
      TZ: Europe/London
    networks:
      - proxy
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.status.rule=Host(`status.example.com`)"
      - "traefik.http.routers.status.entrypoints=websecure"
      - "traefik.http.routers.status.tls.certresolver=le"
      - "traefik.http.routers.status.middlewares=lan-vpn-only@file"
      - "traefik.http.services.status.loadbalancer.server.port=3001"

volumes:
  uptime-kuma-data:

networks:
  proxy:
    external: true
```

Points to note:

- **`louislam/uptime-kuma:2`** pins the major version 2 series. Version 2 was a major release with database changes; if you ever migrate from version 1, read the project's migration notes and back up the volume first.
- **No published ports.** The web interface on container port 3001 is reachable only through Traefik.
- **`lan-vpn-only@file`** applies the allow list from Chapter 27.
- **`uptime-kuma-data`** holds the monitors, history and settings. It must be backed up (Section 29.6).

The companion file `06_Companion_Resources/examples/docker/uptime-kuma/compose.yaml` has the same content with comments.

Start it:

```bash
docker compose up -d
docker compose logs -f uptime-kuma
```

From the LAN or over the VPN, browse to `https://status.example.com`. Uptime Kuma asks you to create an administrator account on first visit — do it immediately, with a strong password, because until then anyone who can reach the page could claim it. (The allow list limits "anyone" to your own networks, which is one reason it was in place first.)

::: {.screenshot id="fig-29-05"}
**Figure 29.5 —** Uptime Kuma first-run screen at https://status.example.com asking to create the admin account.
*Capture:* Browser on admin PC (LAN) at status.example.com; setup form with username field showing htadmin; password fields empty.
:::

Confirm the restriction: from a phone on mobile data, `https://status.example.com` must return **403 Forbidden**.

### 29.5.2 Notifications

Monitoring that nobody hears is decoration. In Uptime Kuma open **Settings › Notifications › Setup Notification** and choose a method. Uptime Kuma supports many — email via SMTP, chat services, push apps. For HT Lab, configure email (SMTP) to `alerts@example.com` using your mail provider's SMTP server details, send a test, and tick the option to apply the notification to all monitors by default.

::: {.screenshot id="fig-29-06"}
**Figure 29.6 —** Uptime Kuma notification setup for email (SMTP) to alerts@example.com.
*Capture:* Uptime Kuma Settings › Notifications › Setup Notification, type Email (SMTP), recipient alerts@example.com, "Default enabled" ticked. Blur SMTP host, user name and password fields.
:::

Store SMTP credentials only in Uptime Kuma's settings (which live in its volume), never in the runbook.

### 29.5.3 Monitors

Create monitors with **Add New Monitor**. Table 29.3 lists HT Lab's set.

| Monitor | Type | Target | Notes |
|---|---|---|---|
| Website | HTTP(s) | `https://www.example.com/healthz` | Expect status 200 |
| Sample app | HTTP(s) | `https://app.example.com` | Expect 200 |
| Website (internal) | HTTP(s) | `http://website/healthz` | Via `proxy` network, bypasses Traefik |
| Proxmox VE | HTTP(s) | `https://192.168.10.10:8006` | Ignore TLS errors (self-signed) |
| PBS | HTTP(s) | `https://192.168.10.12:8007` | Ignore TLS errors (self-signed) |
| File server | TCP Port | 192.168.10.201 : 445 | |
| Database | TCP Port | 192.168.10.202 : 5432 | Allowed from docker01 only |
| WireGuard gateway | Ping | 192.168.10.203 | Requires ICMP allowed on CT 203 |
| Router | Ping | 192.168.10.1 | Detects LAN/internet issues |
| nas01 | Ping | 192.168.10.20 | |

Table 29.3 — Uptime Kuma monitors for HT Lab

Some practical points:

- For the public HTTPS monitors, enable **certificate expiry notification** so you are warned if Traefik's renewal ever fails.
- The **internal website monitor** works because Uptime Kuma and the website container share the `proxy` network and resolve each other by container name. If the public monitor fails but the internal one succeeds, the problem is in Traefik, DNS or the router — a fast way to narrow down a fault.
- Monitoring Proxmox's web interface from inside the LAN is fine; this is a probe from a trusted host, not exposure. It still never passes through Traefik.
- The **ping** monitors need the guest firewalls to accept ICMP echo requests from 192.168.10.110. The `admin` security group from Chapter 22 already allows ping from `+management` (192.168.10.0/24), which includes vm-docker01; devices outside the Proxmox firewall, such as the router and nas01, have their own settings.
- Intervals of 60 seconds are plenty for HT Lab.

::: {.screenshot id="fig-29-07"}
**Figure 29.7 —** Uptime Kuma dashboard with all HT Lab monitors green.
*Capture:* status.example.com dashboard listing the ten monitors from Table 29.3 with uptime bars; blur any real notification addresses.
:::

You can also create a **status page** in Uptime Kuma that summarises service health for users. Because the whole site sits behind the allow list, it is visible only on the LAN and VPN; if you want a *public* status page, route only the status-page path publicly in Traefik and keep the dashboard restricted — an exercise for later.

### 29.5.4 Monitoring the monitor

If vm-docker01 fails, Uptime Kuma fails with it and cannot tell you. Two simple mitigations:

- Proxmox VE's own notification system (Chapter 37) emails you about failed backups and other host events, independently of Uptime Kuma.
- An external, free uptime checking service pointed at `https://www.example.com/healthz` gives an outside view. Point it only at public URLs.

## 29.6 Backup scheduling overview

Part Seven implements HT Lab's backups in detail. Here you record *what* must be protected and *when*, so that the design is complete before you build it. Table 29.4 combines guest-level backups with application-level copies.

| What | Method | When | Where |
|---|---|---|---|
| All guests (100–203) | vzdump, snapshot mode | Daily 01:00 | pbs01-store1 (keep 7 daily, 4 weekly, 6 monthly) |
| ct-files01, ct-db01 | vzdump, zstd | Sunday 03:00 | nas-nfs (keep last 4) |
| File-share data `/tank/shared` (bind mount, not in vzdump) | ZFS snapshots + `proxmox-backup-client` file-level backup (Section 32.13) | Hourly/daily snapshots; nightly backup | pve01 (snapshots); pbs01 |
| PostgreSQL `htapp` | `pg_dump -Fc` + globals | Daily 00:30 | ct-db01 `/var/backups/postgresql` (14 days) |
| Docker stacks | `/opt/stacks` (Compose files, config, `acme.json`) | With VM 110 daily; plus Git (no secrets) | pbs01; Git repository |
| Docker volumes | Uptime Kuma data | With VM 110 daily | pbs01 |
| Off-site copy | PBS sync job or encrypted copy | Daily/weekly | Off-site PBS or storage |
| Proxmox host config | `/etc/pve`, network config | After every change | Documentation + backup (Ch 31) |

Table 29.4 — HT Lab backup overview

Note the ordering: database dumps at 00:30 finish before the 01:00 guest backups, so each night's ct-db01 backup contains a fresh, application-consistent dump. ct-files01's share data is the important exception: it lives in the bind-mounted host dataset `/tank/shared`, which vzdump never includes, so it has its own row and its own host-side protection (Section 24.12, Chapters 31–32). Figure 29.8 previews the backup architecture you will build.

![Figure 29.8 — HT Lab backup architecture (built in Part Seven)](../../05_Diagrams/svg/d16-backup-architecture.svg){#fig-29-08}

A backup plan is complete only with **restore tests**. HT Lab tests monthly by restoring a guest to an ID in the 9100 range on the isolated bridge `vmbr1` (Chapter 31), plus the database restore test from Section 28.11.

## 29.7 Documentation and runbooks

A **runbook** is a short, practical page that tells someone how to operate or repair a specific part of the system. Good runbooks are brief, current and written for a tired person under pressure. Keep them in a place that does *not* depend on HT Lab being up — a notes app synchronised to your laptop, a printed binder, or a Git repository cloned on your admin PC.

HT Lab's documentation set:

1. **Overview** — Figure 29.2, Table 29.1 (inventory) and Table 29.2 (flows).
2. **Access** — how to connect the VPN, where the password manager entries are (names only, never passwords), emergency `root@pam` procedure.
3. **One page per service** — using the template below.
4. **Routine tasks** — updates (Chapter 39), adding a Samba user, adding a website, renewing a WireGuard peer.
5. **Incident procedures** — a service is down, the host will not boot, restoring a file, restoring a guest.
6. **Change log** — date, what changed, who, why.

A service runbook template, with ct-db01 as the example:

```text
SERVICE: PostgreSQL (ct-db01, CT 202, 192.168.10.202)
PURPOSE: Database 'htapp' for the application on vm-docker01
OWNER:   htadmin
DEPENDS ON: pve01, tank-zfs storage
USED BY: app stack on vm-docker01 (/opt/stacks/app)

ACCESS
  SSH: htadmin@192.168.10.202 (LAN/VPN only)
  DB admin: sudo -u postgres psql
  App login: htapp_user (password: password manager "HT Lab DB")

CONFIG
  /etc/postgresql/17/main/postgresql.conf  listen_addresses
  /etc/postgresql/17/main/pg_hba.conf      allow 192.168.10.110/32
  Proxmox firewall: /etc/pve/firewall/202.fw

BACKUPS
  Dumps 00:30 -> /var/backups/postgresql (14 days)
  Guest backup 01:00 -> pbs01-store1; Sun 03:00 -> nas-nfs
  Last restore test: 2026-12-__  (result: ____)

HEALTH CHECKS
  systemctl status postgresql ; pg_lsclusters
  Uptime Kuma monitor "Database" (TCP 5432)

COMMON FIXES
  App cannot connect -> check firewall 202, pg_hba, service status
  Disk full -> df -h ; prune old dumps ; resize rootfs (Ch 17)

RESTORE
  See Section 28.11 (test) and Chapter 31 (full)
```

Write similar pages for ct-files01, vm-docker01 (listing each stack in `/opt/stacks`), ct-wg01 and pve01. The companion resources' Compose files and configuration examples are a good start for the "CONFIG" sections.

::: tip
Record *why* as well as *what*. "Port 5432 allowed only from .110 because only the app needs the database" lets a future reader judge whether a change is safe; "allow 5432 from .110" does not.
:::

## 29.8 Security review of the whole environment

Walk through this list once the environment is complete, and again after any major change:

- **Exposure:** only TCP 80/443 (Traefik) and UDP 51820 (WireGuard) are forwarded. Port 8006 is neither forwarded nor proxied.
- **Authentication:** Proxmox uses `htadmin@pve` with two-factor authentication where configured (Chapter 38); Uptime Kuma, Samba and PostgreSQL all have unique strong passwords stored in a password manager.
- **Least privilege:** the `docker` group contains only `htadmin`; `htapp_user` is not a superuser; Samba groups match job needs.
- **Secrets:** `.env`, `acme.json`, `.pgpass` and Samba credential files are mode 600 and not in Git.
- **Updates:** a regular schedule exists for pve01, every guest, Docker images and Traefik (Chapter 39).
- **Logging:** you know where each service logs (Traefik access log, Samba logs, PostgreSQL log, `docker compose logs`, Proxmox task log).
- **Backups:** every row in Table 29.4 exists and has been restore-tested.

## 29.9 Common mistakes

- Treating monitoring as finished when monitors are green but no notification has ever been tested.
- Documenting passwords in runbooks.
- Forgetting to add new services to Tables 29.1, 29.2 and 29.3.
- Adding a "quick" port forward for troubleshooting and leaving it open.
- Storing documentation only on the server it describes.
- Assuming the guest backups include application data that is actually on a bind mount (such as `/tank/shared`) or a different host.

## 29.10 Troubleshooting with the whole picture

When something fails, follow the path:

| Symptom | Where to look first |
|---|---|
| Public site down, internal monitor up | Router forwarding, public DNS, Traefik logs, certificate |
| Public and internal monitors down | Website container (`docker compose ps`), vm-docker01 |
| Every monitor down | Uptime Kuma itself, vm-docker01, pve01, network |
| `status.example.com` 403 from LAN | Split DNS, client address seen by Traefik (`whoami`) |
| App errors, database monitor up | Credentials, `pg_hba.conf`, application logs |
| Database monitor down | ct-db01 status, firewall 202, PostgreSQL log |
| File share unreachable remotely, fine on LAN | WireGuard tunnel, AllowedIPs, Samba `hosts allow` |

Table 29.5 — Path-based troubleshooting

## 29.11 Practical exercise — end-to-end validation

1. Deploy Uptime Kuma, create the admin account, and confirm the 403 response from outside your network.
2. Configure email notification to `alerts@example.com` and send a test.
3. Create all monitors in Table 29.3 and wait until they are green.
4. Stop the website container (`docker compose stop web` in `/opt/stacks/website`). Confirm both website monitors go red and an email arrives. Start it again and confirm recovery.
5. From outside the network, verify that only ports 80 and 443 answer on your public address.
6. Connect the VPN from outside; open the Proxmox web interface, `\\192.168.10.201\shared` and `https://status.example.com`.
7. From vm-docker01, run `psql` against ct-db01; from vm-debian01, confirm it is blocked.
8. Fill in Table 29.4 for your own environment, noting anything not yet implemented.
9. Write runbook pages for ct-db01 and vm-docker01 using the template.
10. Store the documentation somewhere that survives pve01 being offline.

## 29.12 Verification checklist

- [ ] Service inventory (Table 29.1) and flow matrix (Table 29.2) are documented and accurate.
- [ ] Only TCP 80/443 and UDP 51820 are reachable from the internet.
- [ ] `status.example.com` works from LAN and VPN and returns 403 from the internet.
- [ ] All monitors are configured and green; certificate expiry warnings are enabled.
- [ ] A test notification and a real outage notification were received.
- [ ] Backup overview (Table 29.4) is complete, with gaps noted for Part Seven.
- [ ] Runbook pages exist for each service and are stored off the server.
- [ ] The security review in Section 29.8 has been completed.

## 29.13 Chapter summary

You brought HT Lab's services together into a coherent environment. You documented its architecture and inventory, analysed the three access paths — public through Traefik only, administration over WireGuard, and narrowly permitted internal service connections — and turned them into a port and firewall matrix you can verify from outside. You deployed Uptime Kuma behind Traefik with the `lan-vpn-only` allow list, configured notifications and monitors for every service, and considered how to notice when the monitor itself fails. You set out the backup schedule that Part Seven will build, and wrote runbook pages so that the environment can be operated and repaired by someone other than its builder. HT Lab is now a small but genuine self-hosted platform. Part Seven makes sure it can survive mistakes, failures and disasters.

## 29.14 Review questions

1. Name HT Lab's three access paths and one control on each.
2. Which ports are forwarded from the router, and to which guests?
3. Why does Uptime Kuma publish no ports in its Compose file?
4. What should you do immediately after first starting Uptime Kuma, and why?
5. If the public website monitor fails but the internal one succeeds, where is the fault likely to be?
6. Why are database dumps scheduled at 00:30 when guest backups run at 01:00?
7. What information belongs in a service runbook, and what must never be written in it?
8. How can you be alerted if vm-docker01 itself fails?
9. Why should documentation be stored somewhere other than HT Lab itself?
