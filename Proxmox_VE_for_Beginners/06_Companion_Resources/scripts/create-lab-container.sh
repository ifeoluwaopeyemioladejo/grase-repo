#!/usr/bin/env bash
# =============================================================================
# create-lab-container.sh — HT Lab companion script (Chapter 17)
# "Proxmox VE for Beginners", HTREASURE LTD, First Edition (Proxmox VE 9.x)
#
# Creates an UNPRIVILEGED Debian LXC container with `pct create`, after
# running safety checks. DRY-RUN BY DEFAULT: it only prints the command it
# would run. Add --apply to actually create the container.
#
# Run on the Proxmox VE host (pve01) as root. Read every line before use.
# Not lab-tested by the publisher: no live lab was available while drafting.
#
# Example (dry run):
#   bash create-lab-container.sh --id 250 --hostname ct-cli-test \
#     --ip 192.168.10.250/24 --cores 1 --memory 512 --disk 8
# Example (create it):
#   bash create-lab-container.sh --id 250 --hostname ct-cli-test \
#     --ip 192.168.10.250/24 --apply
# =============================================================================

# Stop on errors (-e), on unset variables (-u) and on failures inside pipes.
set -euo pipefail

# ----------------------------- Defaults (HT Lab) -----------------------------
CTID=""                                  # Container ID (HT Lab uses 200-299)
CT_HOSTNAME=""                           # Hostname, e.g. ct-debian01
IP_CIDR=""                               # Static address, e.g. 192.168.10.200/24
GATEWAY="192.168.10.1"                   # HT Lab router
DNS_SERVER="192.168.10.1"                # HT Lab DNS
SEARCH_DOMAIN="htlab.internal"           # HT Lab internal domain
BRIDGE="vmbr0"                           # Linux bridge on pve01
CORES=1                                  # CPU cores
MEMORY=512                               # Memory limit in MiB
SWAP=512                                 # Swap in MiB
DISK_GB=8                                # Root disk size in GiB
STORAGE="local-lvm"                      # Storage for the root disk
TEMPLATE_STORAGE="local"                 # Storage holding CT templates
TEMPLATE_PATTERN="debian-13-standard_"   # Template name prefix to search for
SSH_KEY_FILE="/root/htadmin_ed25519.pub" # PUBLIC key only (never a private key)
ONBOOT=0                                 # 1 = start at host boot
APPLY=0                                  # 0 = dry run (default), 1 = create

# Print usage help and exit with the status given as $1.
usage() {
  cat <<'EOF'
Usage: create-lab-container.sh --id <ID> --hostname <name> --ip <addr/prefix>
       [--cores N] [--memory MiB] [--swap MiB] [--disk GiB]
       [--storage ID] [--bridge vmbrX] [--gateway IP] [--dns IP]
       [--ssh-key /path/to/key.pub] [--onboot] [--apply]
Dry run is the default. Use --apply to create the container.
EOF
  exit "${1:-0}"
}

# Print an error message to standard error and exit.
die() { echo "ERROR: $*" >&2; exit 1; }

# ----------------------------- Parse arguments -------------------------------
while [[ $# -gt 0 ]]; do
  case "$1" in
    --id)        CTID="$2"; shift 2 ;;
    --hostname)  CT_HOSTNAME="$2"; shift 2 ;;
    --ip)        IP_CIDR="$2"; shift 2 ;;
    --cores)     CORES="$2"; shift 2 ;;
    --memory)    MEMORY="$2"; shift 2 ;;
    --swap)      SWAP="$2"; shift 2 ;;
    --disk)      DISK_GB="$2"; shift 2 ;;
    --storage)   STORAGE="$2"; shift 2 ;;
    --bridge)    BRIDGE="$2"; shift 2 ;;
    --gateway)   GATEWAY="$2"; shift 2 ;;
    --dns)       DNS_SERVER="$2"; shift 2 ;;
    --ssh-key)   SSH_KEY_FILE="$2"; shift 2 ;;
    --onboot)    ONBOOT=1; shift ;;
    --apply)     APPLY=1; shift ;;
    -h|--help)   usage 0 ;;
    *)           echo "Unknown option: $1" >&2; usage 1 ;;
  esac
done

# ----------------------------- Basic checks ----------------------------------
# Required values must be present.
[[ -n "$CTID" && -n "$CT_HOSTNAME" && -n "$IP_CIDR" ]] || usage 1

# Must run as root on a Proxmox VE host (pct and pvesm must exist).
[[ $EUID -eq 0 ]] || die "Run as root on the Proxmox VE host."
command -v pct  >/dev/null || die "pct not found: is this a Proxmox VE host?"
command -v pvesm >/dev/null || die "pvesm not found."

# The ID must be numeric; warn if outside the HT Lab container range.
[[ "$CTID" =~ ^[0-9]+$ ]] || die "ID must be a number."
if (( CTID < 200 || CTID > 299 )); then
  echo "WARNING: ID $CTID is outside the HT Lab container range 200-299."
fi

# Hostname: lower-case letters, digits and hyphens only.
[[ "$CT_HOSTNAME" =~ ^[a-z0-9][a-z0-9-]*$ ]] \
  || die "Hostname may contain only a-z, 0-9 and hyphens."

# Address must look like a.b.c.d/nn.
[[ "$IP_CIDR" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}/[0-9]{1,2}$ ]] \
  || die "IP must be in CIDR form, e.g. 192.168.10.200/24."

# The ID must not already be used by any VM or container in the cluster.
# /etc/pve/.vmlist lists every guest ID known to the cluster.
if grep -q "\"$CTID\":" /etc/pve/.vmlist 2>/dev/null; then
  die "ID $CTID is already in use."
fi

# The target storage must exist and be active.
pvesm status --storage "$STORAGE" >/dev/null 2>&1 \
  || die "Storage '$STORAGE' not found or not active."

# The bridge must exist on this host.
ip link show "$BRIDGE" >/dev/null 2>&1 || die "Bridge '$BRIDGE' not found."

# The address must not already answer on the network (a simple conflict test).
# A reply means something already uses this address; no reply is not proof
# that it is free (a firewall may block ping), so record it in your inventory.
IP_ONLY="${IP_CIDR%/*}"
if ping -c 2 -W 1 "$IP_ONLY" >/dev/null 2>&1; then
  die "Address $IP_ONLY already answers ping - choose another address."
fi

# Find the newest matching Debian 13 template on the template storage.
TEMPLATE="$(pveam list "$TEMPLATE_STORAGE" 2>/dev/null \
  | awk '{print $1}' | grep "vztmpl/${TEMPLATE_PATTERN}" | sort -V | tail -n 1 \
  || true)"
[[ -n "$TEMPLATE" ]] || die "No ${TEMPLATE_PATTERN}* template on \
'$TEMPLATE_STORAGE'. Run: pveam update && pveam available --section system"

# The SSH public key file must exist and must not be a private key.
[[ -f "$SSH_KEY_FILE" ]] || die "SSH public key '$SSH_KEY_FILE' not found."
grep -q "PRIVATE KEY" "$SSH_KEY_FILE" \
  && die "'$SSH_KEY_FILE' looks like a PRIVATE key. Use the .pub file."

# ----------------------------- Build the command -----------------------------
# The command is built as an array so that each argument is quoted safely.
CMD=(pct create "$CTID" "$TEMPLATE"
  --hostname "$CT_HOSTNAME"
  --unprivileged 1                 # Always unprivileged in HT Lab
  --features nesting=1             # Needed by modern systemd in containers
  --cores "$CORES"
  --memory "$MEMORY"
  --swap "$SWAP"
  --rootfs "${STORAGE}:${DISK_GB}" # New volume of DISK_GB GiB
  --net0 "name=eth0,bridge=${BRIDGE},firewall=1,ip=${IP_CIDR},gw=${GATEWAY}"
  --nameserver "$DNS_SERVER"
  --searchdomain "$SEARCH_DOMAIN"
  --ostype debian
  --ssh-public-keys "$SSH_KEY_FILE" # Key login for root; no password set
  --onboot "$ONBOOT"
)

echo "Template : $TEMPLATE"
echo "Command  :"
printf '  %q' "${CMD[@]}"; echo

# ----------------------------- Dry run or apply ------------------------------
if (( APPLY == 0 )); then
  echo
  echo "DRY RUN - nothing was created. Re-run with --apply to create CT $CTID."
  exit 0
fi

# Create the container, then show its configuration for checking.
"${CMD[@]}"
echo
echo "Created CT $CTID. Configuration:"
pct config "$CTID"
echo
echo "Next: pct start $CTID, then create the htadmin user (Chapter 17.5)."
