#!/usr/bin/env bash
# =============================================================================
# backup-host-config.sh — Proxmox VE host configuration backup (HT Lab)
#
# Companion script for "Proxmox VE for Beginners", Chapter 8 (Section 8.13).
# Written for Proxmox VE 9.x (Debian 13 "Trixie"). Not lab-tested by the
# publisher: read it, understand it, and try it on a lab host first.
#
# WHAT IT DOES
#   * Reads host configuration files (see CONFIG_PATHS below) and /etc/pve.
#   * Takes a consistent copy of the pmxcfs database (config.db) using
#     sqlite3's online backup command if sqlite3 is installed; otherwise it
#     copies the file and warns you.
#   * Records `pveversion -v` and the installed package list for reference.
#   * Writes ONE dated tarball (mode 600) into the directory you give it.
#
# WHAT IT DOES NOT DO
#   * It changes nothing on the system except creating files inside the
#     destination directory (and a temporary working folder that is removed
#     automatically when the script ends).
#   * It does not back up virtual machines or containers — use vzdump / PBS
#     for those (Chapters 31-32).
#
# USAGE (as root on the Proxmox VE host)
#   bash backup-host-config.sh <destination-directory>
#   e.g.  bash backup-host-config.sh /root/config-backups
#         bash backup-host-config.sh /mnt/data-hdd/host-config   (after Ch 10)
#
# SECURITY
#   The archive contains private keys, password hashes and secrets from
#   /etc/pve/priv. Keep it readable by root only and store copies somewhere
#   protected (encrypted media or a restricted backup location).
# =============================================================================

# Stop on errors (-e), on use of unset variables (-u), and if any command in
# a pipeline fails (-o pipefail).
set -euo pipefail

# New files and folders are private to root (rw------- / rwx------).
umask 077

# --- Settings ----------------------------------------------------------------

# Files and folders to include. Missing paths are skipped with a note, so the
# same script works on hosts that do not have every file.
CONFIG_PATHS=(
  /etc/pve                     # Proxmox cluster file system (live view)
  /etc/network/interfaces      # Network and bridge configuration
  /etc/network/interfaces.d    # Extra network snippets, if any
  /etc/hosts                   # Host name to IP mapping
  /etc/hostname                # Short host name
  /etc/resolv.conf             # DNS servers and search domain
  /etc/apt/sources.list.d      # APT repository files (deb822 .sources)
  /etc/apt/sources.list        # Legacy repository file, if present
  /etc/ssh/sshd_config         # SSH server main configuration
  /etc/ssh/sshd_config.d       # SSH drop-in files (e.g. 10-htlab.conf)
  /etc/chrony                  # Time synchronisation settings
  /etc/vzdump.conf             # Default backup settings
  /etc/modprobe.d              # Kernel module options (e.g. ZFS ARC limit)
  /etc/kernel/cmdline          # Kernel command line (systemd-boot hosts)
  /etc/default/grub            # Kernel command line (GRUB hosts)
  /root/.ssh                   # root's SSH keys and authorized_keys link
)

# Location of the pmxcfs database that holds everything shown in /etc/pve.
PMXCFS_DB="/var/lib/pve-cluster/config.db"

# --- Helper functions ----------------------------------------------------------

# Print a message prefixed with the script name, to standard error.
log() { printf '%s: %s\n' "$(basename "$0")" "$*" >&2; }

# Print an error and exit with status 1.
die() { log "ERROR: $*"; exit 1; }

# --- Checks before doing anything --------------------------------------------

# Exactly one argument: the destination directory.
[[ $# -eq 1 ]] || die "usage: $0 <destination-directory>"
DEST_DIR="$1"

# Must run as root to read /etc/pve/priv and the database.
[[ ${EUID} -eq 0 ]] || die "run this script as root"

# Refuse to write the archive into a folder that is itself being archived,
# which would make the archive try to include itself.
case "$(realpath -m "${DEST_DIR}")" in
  /etc|/etc/*) die "choose a destination outside /etc" ;;
esac

# Create the destination if needed (only this folder is ever written to).
mkdir -p -- "${DEST_DIR}"
[[ -w "${DEST_DIR}" ]] || die "destination ${DEST_DIR} is not writable"

# --- Prepare a temporary working folder ----------------------------------------

# mktemp makes a uniquely named folder; the trap removes it however the
# script ends (success, error or Ctrl+C).
WORK_DIR="$(mktemp -d)"
trap 'rm -rf -- "${WORK_DIR}"' EXIT

HOST="$(hostname --short)"
STAMP="$(date +%Y-%m-%d_%H%M%S)"
ARCHIVE="${DEST_DIR%/}/${HOST}-config-${STAMP}.tar.gz"

# --- Collect reference information --------------------------------------------

mkdir -p "${WORK_DIR}/info"

# Proxmox component versions (useful when rebuilding the same version).
if command -v pveversion >/dev/null 2>&1; then
  pveversion -v > "${WORK_DIR}/info/pveversion.txt"
fi

# List of installed packages (dpkg-query only reads the package database).
dpkg-query -W -f='${Package}\t${Version}\n' > "${WORK_DIR}/info/packages.txt"

# Disk layout and network state, read-only.
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS > "${WORK_DIR}/info/lsblk.txt" \
  2>/dev/null || true
ip -brief address > "${WORK_DIR}/info/ip-address.txt" 2>/dev/null || true

# --- Consistent copy of the pmxcfs database ------------------------------------

if [[ -f "${PMXCFS_DB}" ]]; then
  if command -v sqlite3 >/dev/null 2>&1; then
    # ".backup" uses SQLite's online backup API: a consistent snapshot even
    # while pve-cluster is running. It only READS the source database.
    sqlite3 "${PMXCFS_DB}" ".backup '${WORK_DIR}/info/config.db'"
  else
    # Plain copy as a fallback; may be inconsistent if written mid-copy.
    cp -- "${PMXCFS_DB}" "${WORK_DIR}/info/config.db"
    log "WARNING: sqlite3 not installed; config.db copied without the"
    log "         online backup API (install with: apt install sqlite3)"
  fi
else
  log "note: ${PMXCFS_DB} not found; skipping database copy"
fi

# --- Build the list of paths that actually exist ----------------------------------

EXISTING=()
for path in "${CONFIG_PATHS[@]}"; do
  if [[ -e "${path}" ]]; then
    EXISTING+=("${path}")
  else
    log "note: ${path} not present; skipping"
  fi
done

# --- Write the archive ------------------------------------------------------------

# tar reads the configuration paths plus the "info" folder from WORK_DIR.
# Leading "/" is stripped from member names by tar, so extracting the archive
# elsewhere never overwrites live files by accident.
tar --create --gzip --file "${ARCHIVE}" \
  --warning=no-file-changed \
  "${EXISTING[@]}" \
  -C "${WORK_DIR}" info

# Make sure only root can read the archive.
chmod 600 -- "${ARCHIVE}"

# Prove the archive is readable by listing it (output discarded).
tar --list --gzip --file "${ARCHIVE}" > /dev/null

log "archive written: ${ARCHIVE}"
log "size: $(du -h -- "${ARCHIVE}" | cut -f1)"
log "copy it OFF this host (e.g. scp to admin-pc) — see Chapter 8.13."
