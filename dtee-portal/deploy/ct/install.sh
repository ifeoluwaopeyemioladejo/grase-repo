#!/usr/bin/env bash
# Installs (or updates) the D-TEE portal inside a Debian 12 / Ubuntu 22.04+ container or server.
#
#   bash deploy/ct/install.sh --domain portal.dteeschools.com.ng --email admin@dteeschools.com.ng [--https caddy|tunnel]
#   bash deploy/ct/install.sh --domain portal.dteeschools.com.ng --https proxy --proxy-ip 10.8.0.1
#   bash deploy/ct/install.sh --https local [--lan-ip 192.168.1.50]     (test on your LAN first)
#
#   --https caddy   (default) Caddy serves HTTPS with a free, auto-renewed certificate.
#                   Needs ports 80 and 443 forwarded to this container and a DNS A record for the domain.
#   --https tunnel  Cloudflare Tunnel: no open ports or public IP needed (works behind CGNAT).
#                   The domain's DNS must be managed by Cloudflare.
#   --https proxy   Your own reverse proxy elsewhere (e.g. Traefik on a VPS, reaching this server over
#                   WireGuard) handles HTTPS. The app listens on port 3000 on this machine's network
#                   addresses and trusts X-Forwarded-For only from --proxy-ip: the address connections
#                   from the proxy arrive from (IP, CIDR, or comma-separated list). --listen sets the
#                   address to listen on (default 0.0.0.0 = all). "--https none" is the same as proxy.
#   --https local   LAN test mode: plain http://<this machine's IP>:3000, no domain, a red "Test mode"
#                   banner on every page. Refuses to run on a public address. Switch to the real mode
#                   later by running the script again with --domain and --https proxy|caddy|tunnel;
#                   data is kept.
#
# Re-running it with a newer version of the files updates the code and keeps settings and data.
set -euo pipefail

DOMAIN=""; EMAIL=""; HTTPS="caddy"; PROXY_IP=""; LISTEN="0.0.0.0"; LAN_IP=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="${2:-}"; shift 2 ;;
    --email)  EMAIL="${2:-}"; shift 2 ;;
    --https)  HTTPS="${2:-}"; shift 2 ;;
    --proxy-ip) PROXY_IP="${2:-}"; shift 2 ;;
    --listen) LISTEN="${2:-}"; shift 2 ;;
    --lan-ip) LAN_IP="${2:-}"; shift 2 ;;
    -h|--help) sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

die() { echo "ERROR: $*" >&2; exit 1; }
step() { printf '\n==> %s\n' "$*"; }
[[ $EUID -eq 0 ]] || die "run as root (inside the container: just log in as root)."
[[ "$HTTPS" == none ]] && HTTPS=proxy
[[ "$HTTPS" =~ ^(caddy|tunnel|proxy|local)$ ]] || die "--https must be caddy, tunnel, proxy or local"
if [[ "$HTTPS" == local ]]; then
  [[ -n "$LAN_IP" ]] || LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
  [[ "$LAN_IP" =~ ^(10|127|192\.168|172\.(1[6-9]|2[0-9]|3[01])|100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7]))(\.[0-9]{1,3}){1,3}$ ]] \
    || die "--https local needs this machine's private LAN IP (e.g. --lan-ip 192.168.1.50); found '${LAN_IP:-none}'."
else
  [[ "$DOMAIN" =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$ ]] || die "--domain must be a host name such as portal.dteeschools.com.ng"
fi
IPRE='[0-9a-fA-F:.]+(/[0-9]{1,3})?'
if [[ "$HTTPS" == proxy ]]; then
  [[ "$PROXY_IP" =~ ^$IPRE(,$IPRE)*$ ]] || die "--https proxy needs --proxy-ip: the address your reverse proxy connects from (e.g. its WireGuard IP 10.8.0.1)"
  [[ "$LISTEN" =~ ^$IPRE$ ]] || die "--listen must be an IP address"
fi
[[ "$HTTPS" != caddy || "$EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+$ ]] || die "--email is required with --https caddy (certificate expiry notices)"
. /etc/os-release
[[ "$ID" == debian || "$ID" == ubuntu || "${ID_LIKE:-}" == *debian* ]] || die "this installer supports Debian and Ubuntu only."

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
[[ -f "$SRC/package.json" && -f "$SRC/src/server.js" ]] || die "run this from the extracted dtee-portal folder."
APP=/opt/dtee-portal
DATA=/var/lib/dtee-portal
ETC=/etc/dtee-portal
export DEBIAN_FRONTEND=noninteractive

step "Installing system packages and automatic security updates"
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg rsync unattended-upgrades >/dev/null
dpkg-reconfigure -f noninteractive unattended-upgrades >/dev/null 2>&1 || true

node_ok() { command -v node >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)'; }
if ! node_ok; then
  step "Installing Node.js 22 (NodeSource)"
  install -d -m 0755 /etc/apt/keyrings
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
  echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update -qq && apt-get install -y -qq nodejs >/dev/null
fi
node_ok || die "Node.js 22.13 or newer is required; found $(node -v 2>/dev/null || echo none)."
[[ -x /usr/bin/node ]] || die "expected Node.js at /usr/bin/node"
echo "Node.js $(node -v)"

step "Creating the service user and folders"
id dtee >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin dtee
install -d -o dtee -g dtee -m 0700 "$DATA" "$DATA/import"
install -d -o root -g root -m 0700 "$ETC"
install -d -o root -g root -m 0755 "$APP"

step "Copying the application to $APP"
if [[ "$SRC" != "$APP" ]]; then
  rsync -a --delete --exclude node_modules --exclude .env --exclude data --exclude '*.sql' --exclude '*.db' "$SRC"/ "$APP"/
fi
cd "$APP"
npm ci --omit=dev --no-audit --no-fund --loglevel=error
# The code belongs to root and is read-only for the app; only $DATA is writable.
chown -R root:root "$APP"
chmod -R u=rwX,go=rX "$APP"

# Connection settings follow the chosen mode on every run; anything else in the file is left alone.
APP_HOST=127.0.0.1; APP_TRUST=local; ORIGIN="https://$DOMAIN"; SECURE=true; INSECURE=""
case "$HTTPS" in
  proxy) APP_HOST="$LISTEN"; APP_TRUST="${PROXY_IP// /}" ;;
  local) APP_HOST=0.0.0.0; APP_TRUST=false; ORIGIN="http://$LAN_IP:3000"; SECURE=false; INSECURE=true ;;
esac
if [[ ! -f "$ETC/env" ]]; then
  step "Writing settings to $ETC/env"
  ( umask 077; printf '%s\n' NODE_ENV=production "DB_PATH=$DATA/portal.db" PORT=3000 MFA_REQUIRED_ROLES=admin,bursar \
      SESSION_IDLE_MINUTES=30 SESSION_ABSOLUTE_HOURS=12 > "$ETC/env" )
else
  step "Updating connection settings in $ETC/env (other settings kept)"
fi
set_env() { # set_env KEY VALUE  (empty VALUE removes the line)
  local tmp; tmp="$(mktemp "$ETC/.env.XXXXXX")"
  grep -v "^$1=" "$ETC/env" > "$tmp" || true
  [[ -n "$2" ]] && printf '%s=%s\n' "$1" "$2" >> "$tmp"
  mv "$tmp" "$ETC/env"
}
set_env PUBLIC_ORIGIN "$ORIGIN"
set_env HOST "$APP_HOST"
set_env TRUST_PROXY "$APP_TRUST"
set_env COOKIE_SECURE "$SECURE"
set_env ALLOW_INSECURE_HTTP "$INSECURE"
chmod 600 "$ETC/env"

step "Installing the service, nightly backup and admin helper"
install -m 0644 "$APP/deploy/dtee-portal.service" /etc/systemd/system/dtee-portal.service
install -m 0644 "$APP/deploy/dtee-portal-backup.service" /etc/systemd/system/dtee-portal-backup.service
install -m 0644 "$APP/deploy/dtee-portal-backup.timer" /etc/systemd/system/dtee-portal-backup.timer
install -m 0755 "$APP/deploy/ct/dtee-portal" /usr/local/bin/dtee-portal
systemctl daemon-reload
systemctl enable --now dtee-portal-backup.timer >/dev/null
systemctl enable dtee-portal >/dev/null
systemctl restart dtee-portal

for _ in $(seq 1 20); do
  curl -fsS -o /dev/null "http://127.0.0.1:3000/" 2>/dev/null && break
  sleep 1
done
if ! curl -fsS -o /dev/null "http://127.0.0.1:3000/"; then
  journalctl -u dtee-portal -n 30 --no-pager || true
  if systemctl status dtee-portal 2>/dev/null | grep -q '226/NAMESPACE'; then
    die "the container blocks systemd sandboxing. On the Proxmox host run: pct set <CTID> --features nesting=1, then reboot the container and re-run this script."
  fi
  die "the portal did not start; see the log above."
fi
echo "Portal is running (port 3000)"

case "$HTTPS" in
  caddy)
    step "Installing Caddy for HTTPS"
    if ! command -v caddy >/dev/null; then
      apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https >/dev/null 2>&1 || true
      curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
      curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
      apt-get update -qq && apt-get install -y -qq caddy >/dev/null
    fi
    install -d -o caddy -g caddy -m 0755 /var/log/caddy
    sed -e "s/__DOMAIN__/$DOMAIN/" -e "s/__EMAIL__/$EMAIL/" "$APP/deploy/ct/Caddyfile" > /etc/caddy/Caddyfile
    caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
    systemctl enable caddy >/dev/null
    systemctl reload caddy 2>/dev/null || systemctl restart caddy
    NEXT="Make sure the DNS A record for $DOMAIN points to your public IP and that ports 80 and 443 are forwarded
   to this container. Caddy fetches the certificate within a minute of the first visit."
    ;;
  tunnel)
    step "Installing cloudflared for Cloudflare Tunnel"
    if ! command -v cloudflared >/dev/null; then
      install -d -m 0755 /usr/share/keyrings
      curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg -o /usr/share/keyrings/cloudflare-main.gpg
      echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main" > /etc/apt/sources.list.d/cloudflared.list
      apt-get update -qq && apt-get install -y -qq cloudflared >/dev/null
    fi
    NEXT="In the Cloudflare dashboard: Zero Trust → Networks → Tunnels → Create a tunnel (cloudflared).
   Copy the 'cloudflared service install <TOKEN>' command it shows and run it here.
   Then add a Public Hostname: $DOMAIN → Service HTTP → 127.0.0.1:3000."
    ;;
  local)
    NEXT="TEST MODE. On a computer or phone on the same network, open http://$LAN_IP:3000
   (a red banner shows on every page). Don't forward port 3000 on your router. When you're happy, go live:
     bash $SRC/deploy/ct/install.sh --domain portal.dteeschools.com.ng --https proxy --proxy-ip <Traefik's IP>
   Your data, admin accounts and imports are kept; then change any passwords typed during testing."
    ;;
  proxy)
    IPS="$(hostname -I 2>/dev/null | xargs || true)"
    NEXT="Point your reverse proxy at http://<this machine's IP>:3000 (addresses here: ${IPS:-see 'ip a'}).
   For Traefik, see deploy/traefik/dtee-portal.yml and SELFHOST.md. Allow port 3000 only from the proxy
   (Proxmox CT firewall). Then open Admin → System: 'Visitor IP' must show your real public IP; if it
   says the proxy is not trusted, put the address it names in TRUST_PROXY in $ETC/env and restart."
    ;;
esac

cat <<DONE

============================================================
 D-TEE portal installed.
============================================================
 Next:
 1. $NEXT
 2. Create the first administrator:
      dtee-portal create-admin admin "Head of ICT"
    then sign in at ${ORIGIN}/login and set up two-step verification.
 3. Open Admin → System and fix anything it flags.

 Useful commands:  dtee-portal status | logs | restart | backup
 Settings: $ETC/env    Data and backups: $DATA
 To update later: extract the new zip and run this script again (settings and data are kept).
DONE
