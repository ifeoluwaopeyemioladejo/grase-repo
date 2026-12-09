# Hosting the portal in a container (CT) on your own server

This guide sets the portal up in a **Proxmox LXC container (CT)**. It also works on any Debian 12 or
Ubuntu 22.04/24.04 virtual machine or server. One script does the installation; it takes about 15 minutes.

What you get:

- The portal runs as its own locked-down user, with the code read-only and the data in `/var/lib/dtee-portal`.
- HTTPS with a free certificate that renews itself (Caddy), **or** a Cloudflare Tunnel if your internet
  connection has no public IP address (common with Nigerian ISPs that use CGNAT).
- Nightly database backups, automatic security updates, and a `dtee-portal` command for everyday tasks.

## 1. Choose how visitors will reach the server

| Your connection | Use | You need |
| --- | --- | --- |
| Fixed public IP, and you can forward ports on the router | `--https caddy` | DNS **A record** `portal.dteeschools.com.ng` → your public IP; ports **80 and 443** forwarded to the CT |
| No public IP, changing IP, or you can't forward ports | `--https tunnel` | The domain's DNS managed by **Cloudflare** (free plan is enough) |
| You already run a reverse proxy, e.g. **Traefik on a VPS connected to this server over WireGuard** | `--https proxy --proxy-ip <address>` | Your proxy reaches the CT on port 3000; see [Using Traefik over WireGuard](#using-traefik-on-a-vps-over-wireguard) |

Not sure whether you have a public IP? Compare the WAN IP on your router's status page with what
<https://ifconfig.me> shows. If they differ, or the router's WAN IP starts with `100.64`–`100.127`, `10.`,
`172.16`–`172.31` or `192.168.`, use the tunnel.

## 2. Create the container (Proxmox web UI)

1. Download a template: your storage (e.g. `local`) → **CT Templates** → **Templates** →
   `debian-12-standard`.
2. **Create CT**:

   | Tab | Setting |
   | --- | --- |
   | General | Hostname `dtee-portal`, a strong root password; leave **Unprivileged container** ticked; **Nesting** ticked |
   | Template | `debian-12-standard` |
   | Disks | 16 GB |
   | CPU | 1 core (2 if you have spare) |
   | Memory | 1024 MB, swap 512 MB |
   | Network | Bridge `vmbr0`; a **static IPv4**, e.g. `192.168.1.50/24` with your router as gateway |
   | DNS | Use host settings |

3. After it's created: CT → **Options** → **Start at boot** → Yes. Then **Start**.

Command-line alternative on the Proxmox host:

```bash
pveam update && pveam download local debian-12-standard_12.7-1_amd64.tar.zst
pct create 150 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst --hostname dtee-portal \
  --cores 1 --memory 1024 --swap 512 --rootfs local-lvm:16 --unprivileged 1 --features nesting=1 \
  --net0 name=eth0,bridge=vmbr0,ip=192.168.1.50/24,gw=192.168.1.1 --onboot 1 --password
pct start 150
```

(Use the template file name `pveam available` shows, and your own ID, storage and addresses.)

## 3. Copy the portal into the container and install it

On the **Proxmox host**, copy the zip in (replace `150` with your CT ID):

```bash
pct push 150 dtee-portal-cpanel.zip /root/dtee-portal.zip
pct enter 150
```

Inside the container:

```bash
apt-get update && apt-get install -y unzip
cd /root && unzip -o dtee-portal.zip
bash dtee-portal/deploy/ct/install.sh --domain portal.dteeschools.com.ng --email admin@dteeschools.com.ng --https caddy
```

Use `--https tunnel`, or `--https proxy --proxy-ip <address>` for Traefik (see below), if that's what you
chose in step 1. The script ends with a
summary of what to do next.

## 3b. Test on your local network first (recommended)

Try everything (sign-in, score entry, the data import, report cards) before the portal is reachable from
the internet:

```bash
bash dtee-portal/deploy/ct/install.sh --https local --lan-ip 192.168.1.50
```

(Use the CT's own LAN IP; `hostname -I` inside the CT shows it.) Then, on any computer or phone on the same
network, open `http://192.168.1.50:3000`.

- A red **Test mode** banner shows on every page, and Admin → System lists test mode as something to fix
  before going live.
- It runs over plain HTTP, so it only starts on a private address (`192.168.x.x`, `10.x.x.x`, `172.16–31.x.x`,
  `100.64–127.x.x`, `localhost`, `*.lan`/`*.local`). It refuses a public domain. Don't forward port 3000 on
  your router.
- Do the whole rehearsal here: `dtee-portal create-admin`, the import in step 6, entering scores,
  checking a report card on a phone.

**Going live** is the same command with the real mode. Data, accounts and imports are kept; only the
connection settings change:

```bash
bash dtee-portal/deploy/ct/install.sh --domain portal.dteeschools.com.ng --https proxy --proxy-ip 10.8.0.1
```

Afterwards, change any passwords typed during testing (they crossed the LAN unencrypted), and on cut-over
day run the import once more to pick up the latest changes from the old portal.

*Alternative:* to test the full Traefik path before switching the real address, point a spare name such as
`test-portal.dteeschools.com.ng` at the VPS, install with that as `--domain`, and re-run the installer with
the real `--domain` when you're ready.

## 4. Make it reachable

**Caddy (`--https caddy`):**

1. At your DNS provider, add an **A record**: `portal` → your public IP.
2. On your router, forward **TCP 80 and 443** to the CT's IP (e.g. `192.168.1.50`).
3. Open `https://portal.dteeschools.com.ng`. Caddy obtains the certificate on the first visit; if it fails,
   run `journalctl -u caddy -n 50` in the CT. It usually means port 80 isn't reaching the CT yet.

**Cloudflare Tunnel (`--https tunnel`):**

1. Cloudflare dashboard → **Zero Trust → Networks → Tunnels → Create a tunnel** → *Cloudflared* → name it
   `dtee-portal`.
2. It shows a command `cloudflared service install eyJ...`. Run that inside the CT.
3. **Public Hostname** → Subdomain `portal`, domain `dteeschools.com.ng`, Service **HTTP**,
   URL `127.0.0.1:3000` → Save.
4. Open `https://portal.dteeschools.com.ng`. No ports need opening on your router.

**Your own reverse proxy (`--https proxy`):** see the next section.

### Using Traefik on a VPS over WireGuard

Traefik on the VPS holds the certificate and the public address; it forwards requests through the
WireGuard tunnel to the portal on your server. The portal needs no HTTPS software of its own.

1. **Find the address Traefik's connections arrive from.** That's what the portal must trust:
   - If the WireGuard tunnel ends **inside the CT**, or your home WireGuard peer routes without NAT, it is
     the VPS's WireGuard IP (e.g. `10.8.0.1`).
   - If your home WireGuard peer (e.g. the Proxmox host or router) **masquerades/NATs** traffic onto the
     LAN, it is that peer's LAN IP (e.g. `192.168.1.10`).
   - Not sure? Install with your best guess. The portal's **Admin → System** page shows the address
     connections actually come from and tells you the exact value to use.
2. **Install** inside the CT:

   ```bash
   bash dtee-portal/deploy/ct/install.sh --domain portal.dteeschools.com.ng --https proxy --proxy-ip 10.8.0.1
   ```

   The portal listens on port 3000 on the CT's addresses and only believes the visitor IP that Traefik
   sends when the connection comes from `--proxy-ip`. (Several addresses or a range are allowed:
   `--proxy-ip 10.8.0.1,192.168.1.10` or `--proxy-ip 10.8.0.0/24`.)
3. **Make sure the VPS can reach the CT.** From the VPS: `curl -I http://192.168.1.50:3000/` (use the CT's
   LAN IP or WireGuard IP) should answer `HTTP/1.1 200`. If it times out, add the CT's subnet to the VPS
   peer's `AllowedIPs` and enable forwarding on the home peer.
4. **Add the router to Traefik.** Copy `deploy/traefik/dtee-portal.yml` into the folder your Traefik file
   provider watches, and edit the host name, entry point (`websecure`), certificate resolver
   (`letsencrypt`) and server URL to match your setup. Traefik picks it up without a restart. If your
   Traefik only uses Docker labels, enable the file provider alongside them (`--providers.file.directory=...`):
   labels describe containers on the VPS itself, while this service lives on another machine.
5. **DNS:** the A record `portal` → the **VPS's** public IP (not your home IP).
6. **Lock down port 3000:** Proxmox → CT → **Firewall** → enable, and add one rule: *IN*, *ACCEPT*,
   source = the address from step 1, dest. port 3000. Everything else to port 3000 is dropped.
7. Open `https://portal.dteeschools.com.ng`, sign in as admin and open **System**. "Visitor IP" must show
   your own public IP. If it says the proxy is not trusted, change `TRUST_PROXY` in `/etc/dtee-portal/env`
   to the address it names, then `dtee-portal restart`.

Traefik passes the visitor's address in `X-Forwarded-For` and `X-Forwarded-Proto: https` by default; leave
`forwardedHeaders.insecure` off on the public entry point so visitors can't fake those headers.

## 5. Create the first administrator

Inside the container:

```bash
dtee-portal create-admin admin "Head of ICT"
```

It prints a temporary password. Sign in at `/login`, choose a new password, and scan the QR code with an
authenticator app (Google Authenticator, Microsoft Authenticator, etc.).

Then open **Admin → System** and fix anything it marks. In particular, **Visitor IP** must show your real
public IP, not `127.0.0.1`.

## 6. Bring in the old portal's data

1. Export `dteescho_app` from the old cPanel's **phpMyAdmin** (Export → Quick → SQL).
2. Copy it into the container's import folder. From the Proxmox host:

   ```bash
   pct push 150 dteescho_app.sql /var/lib/dtee-portal/import/dteescho_app.sql --user 999 --group 999 --perms 600
   ```

   (`999` is a placeholder: inside the CT, `id dtee` shows the real numbers. Or copy it anywhere and run
   `install -o dtee -g dtee -m 600 <file> /var/lib/dtee-portal/import/` inside the CT.)
3. Inside the container:

   ```bash
   cd /opt/dtee-portal
   dtee-portal convert-legacy --dump /var/lib/dtee-portal/import/dteescho_app.sql
   dtee-portal migrate --source /var/lib/dtee-portal/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins
   # Read the report. When it says dry-run-ok, import for real:
   dtee-portal migrate --source /var/lib/dtee-portal/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins --live
   ```

4. Copy `/var/lib/dtee-portal/legacy-csv/needs-attention.csv` and
   `/var/lib/dtee-portal/credentials/initial-passwords-*.csv` off the container (`pct pull`), then delete
   them, the `.sql` file and the `legacy-csv` folder. They contain children's personal data.

See [MIGRATION.md](MIGRATION.md) for what is converted and how.

## 7. Backups (three layers)

1. **Nightly database backup** inside the CT (installed automatically, 2:15 am, 30 days kept) in
   `/var/lib/dtee-portal/backups`. Run one now with `dtee-portal backup`.
2. **Proxmox backup of the whole CT:** Datacenter → **Backup** → Add → select the CT, schedule daily,
   mode *Snapshot*, keep 7 or more. Store it on a different disk or a Proxmox Backup Server if you have one.
3. **Off-site copy** at least weekly (Google Drive, an external drive). A backup on the same server doesn't
   help if the server is stolen, flooded or fails. For example, from the Proxmox host:
   `pct pull 150 /var/lib/dtee-portal/backups/<latest>.db /mnt/usb/`.

To restore: stop the portal (`systemctl stop dtee-portal`), copy a backup over
`/var/lib/dtee-portal/portal.db` (owner `dtee`, mode 600), copy the matching `secrets-*.json` to
`/var/lib/dtee-portal/secrets.json`, then `systemctl start dtee-portal`.

## 8. Security checklist

- **Firewall** (Proxmox → CT → **Firewall**): enable it and allow only TCP 80 and 443 from anywhere (none
  with the tunnel), and SSH 22 from your LAN only. The portal itself listens on `127.0.0.1` only.
- **SSH:** you don't need SSH into the CT; use `pct enter` from the host. If you do enable it, use keys,
  not passwords.
- **Updates:** Debian security updates install automatically. Update the Proxmox host itself regularly too.
- **Power:** put the server on a UPS. Sudden power loss can corrupt any database.

## 9. Everyday commands (inside the CT)

| Task | Command |
| --- | --- |
| Is it running? | `dtee-portal status` |
| Recent log | `dtee-portal logs` |
| Restart | `dtee-portal restart` |
| Backup now | `dtee-portal backup` |
| Change settings | `nano /etc/dtee-portal/env`, then `dtee-portal restart` |
| School details (address, about text, score format) | `nano /opt/dtee-portal/config/site.json`, then `dtee-portal restart` (re-applied on update: keep a copy, or send changes to be built in) |

## 10. Updating to a new version

Copy the new zip into the CT as in step 3, unzip it, and run the same `install.sh` command again. The code
is replaced; `/etc/dtee-portal/env` and everything in `/var/lib/dtee-portal` are kept. Take a backup first
with `dtee-portal backup`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Installer stops with `226/NAMESPACE` | On the Proxmox host: `pct set <CTID> --features nesting=1`, reboot the CT, run the installer again. |
| Traefik shows "Bad Gateway" | From the VPS, `curl -I http://<CT IP>:3000/` must work; check WireGuard `AllowedIPs`, routing, and the CT firewall rule. |
| Site doesn't load with Caddy | Check the A record (`ping portal.dteeschools.com.ng` shows your public IP) and port forwarding of 80 and 443; then `journalctl -u caddy -n 50`. |
| "Origin not allowed" when signing in | `PUBLIC_ORIGIN` in `/etc/dtee-portal/env` must be exactly the address in the browser, with `https://`. |
| Admin → System shows the wrong visitor IP | It names the address connections come from; set `TRUST_PROXY` to it in `/etc/dtee-portal/env` and `dtee-portal restart`. |
| Portal won't start | `dtee-portal logs` explains in plain words what is missing. |
