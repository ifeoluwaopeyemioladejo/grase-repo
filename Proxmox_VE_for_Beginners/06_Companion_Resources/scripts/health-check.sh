#!/usr/bin/env bash
# =============================================================================
# health-check.sh — read-only health check for a Proxmox VE 9 host (HT Lab)
#
# Companion to "Proxmox VE for Beginners", Chapters 37, 39 and 40.
#
# WHAT IT DOES
#   Runs a series of diagnostic commands and prints OK / WARN / INFO lines.
#   It NEVER changes configuration, starts/stops services or deletes anything.
#   It only reads system state. SMART self-tests are deliberately NOT started
#   (start them yourself with 'smartctl -t short /dev/sdX' if you want one).
#
# USAGE (as root on the Proxmox VE host, e.g. pve01):
#   bash health-check.sh            # run all checks
#   bash health-check.sh | tee /root/health-$(date +%F).txt   # keep a copy
#
# EXIT CODE
#   0 = no warnings, 1 = at least one WARN line was printed.
#
# NOTE: Not lab-tested by the authors (no live lab during drafting). Read it
# before running it, as you should with any script from a book or website.
# =============================================================================

set -u                      # treat unset variables as errors (not -e: we
                            # want to continue past individual failed checks)

# ---- Thresholds you may adjust ------------------------------------------------
DISK_WARN_PCT=85            # warn when a filesystem / storage exceeds this %
THIN_WARN_PCT=85            # warn when the LVM-thin pool Data% / Meta% exceeds this
MEM_AVAIL_WARN_PCT=10       # warn when available memory is below this % of total

WARNINGS=0                  # counter for the exit code
TMP=$(mktemp)               # scratch file for loop output (removed on exit)
trap 'rm -f "${TMP}"' EXIT

# ---- Output helpers ---------------------------------------------------------
ok()   { printf '  [ OK ] %s\n' "$*"; }
warn() { printf '  [WARN] %s\n' "$*"; WARNINGS=$((WARNINGS + 1)); }
info() { printf '  [INFO] %s\n' "$*"; }
section() { printf '\n== %s ==\n' "$*"; }
have() { command -v "$1" >/dev/null 2>&1; }   # is a command installed?

# ---- Must run as root to read SMART data, journals and LVM ---------------------
if [ "$(id -u)" -ne 0 ]; then
    echo "Please run as root (some checks need root to read system data)." >&2
    exit 2
fi

echo "Proxmox VE health check — $(hostname -f 2>/dev/null || hostname)"
echo "Run at: $(date '+%Y-%m-%d %H:%M:%S %Z')"

# ---- 1. Versions and kernel ---------------------------------------------------
section "Versions and kernel"
if have pveversion; then
    info "$(pveversion)"                         # e.g. pve-manager/9.3.x/...
else
    warn "pveversion not found — is this a Proxmox VE host?"
fi
RUNNING_KERNEL=$(uname -r)
info "Running kernel: ${RUNNING_KERNEL}"
if have proxmox-boot-tool; then
    # Newest installed kernel version, as listed by proxmox-boot-tool.
    NEWEST=$(proxmox-boot-tool kernel list 2>/dev/null \
             | grep -Eo '[0-9]+\.[0-9]+\.[0-9]+-[0-9]+-pve' | sort -V | tail -1)
    if [ -n "${NEWEST}" ] && [ "${NEWEST}" != "${RUNNING_KERNEL}" ]; then
        warn "Newer kernel installed (${NEWEST}); reboot in your maintenance window."
    else
        ok "Running kernel is the newest listed by proxmox-boot-tool."
    fi
fi
info "Uptime: $(uptime -p)"

# ---- 2. Services --------------------------------------------------------------
section "Services"
FAILED=$(systemctl --failed --no-legend --plain 2>/dev/null | awk '{print $1}')
if [ -z "${FAILED}" ]; then
    ok "No failed systemd units."
else
    for u in ${FAILED}; do warn "Failed unit: ${u}"; done
fi
# Core Proxmox VE services that should always be active.
for svc in pve-cluster pvedaemon pveproxy pvestatd pve-firewall pvescheduler; do
    if systemctl is-active --quiet "${svc}"; then
        ok "${svc} is active"
    else
        warn "${svc} is NOT active (see: systemctl status ${svc})"
    fi
done

# ---- 3. Network ---------------------------------------------------------------
section "Network"
ip -br addr show 2>/dev/null | sed 's/^/  /'          # brief address list
GW=$(ip route show default 2>/dev/null | awk '/default/ {print $3; exit}')
if [ -n "${GW}" ]; then
    if ping -c 2 -W 2 "${GW}" >/dev/null 2>&1; then
        ok "Default gateway ${GW} answers ping."
    else
        warn "Default gateway ${GW} does not answer ping."
    fi
else
    warn "No default route configured."
fi
if getent hosts deb.debian.org >/dev/null 2>&1; then
    ok "DNS resolution works (deb.debian.org)."
else
    warn "DNS resolution failed for deb.debian.org (check /etc/resolv.conf)."
fi
if ss -tln 2>/dev/null | grep -q ':8006 '; then
    ok "Web interface (pveproxy) is listening on port 8006."
else
    warn "Nothing listening on port 8006."
fi

# ---- 4. Memory and pressure ---------------------------------------------------
section "Memory"
free -h | sed 's/^/  /'
MEM_TOTAL=$(awk '/MemTotal/ {print $2}' /proc/meminfo)
MEM_AVAIL=$(awk '/MemAvailable/ {print $2}' /proc/meminfo)
AVAIL_PCT=$(( MEM_AVAIL * 100 / MEM_TOTAL ))
if [ "${AVAIL_PCT}" -lt "${MEM_AVAIL_WARN_PCT}" ]; then
    warn "Available memory is ${AVAIL_PCT}% of total (check guests, ZFS ARC)."
else
    ok "Available memory is ${AVAIL_PCT}% of total."
fi
if [ -r /sys/module/zfs/parameters/zfs_arc_max ]; then
    ARC_MAX=$(cat /sys/module/zfs/parameters/zfs_arc_max)
    if [ "${ARC_MAX}" = "0" ]; then
        info "zfs_arc_max = 0 (OpenZFS default applies; consider setting a limit)."
    else
        info "zfs_arc_max = $(( ARC_MAX / 1024 / 1024 )) MiB"
    fi
fi
# Pressure stall information (PSI): 'some avg60' for CPU, memory and IO.
for r in cpu memory io; do
    if [ -r "/proc/pressure/${r}" ]; then
        AVG60=$(awk '/^some/ {split($3,a,"="); print a[2]}' "/proc/pressure/${r}")
        info "Pressure ${r}: some avg60=${AVG60}%"
    fi
done

# ---- 5. Filesystems and storage ----------------------------------------------
section "Filesystems"
df -hT -x tmpfs -x devtmpfs 2>/dev/null | sed 's/^/  /'
# Warn on any local filesystem above the threshold.
df -P -x tmpfs -x devtmpfs 2>/dev/null | awk 'NR>1 {gsub("%","",$5); print $5, $6}' |
while read -r pct mnt; do
    if [ "${pct}" -ge "${DISK_WARN_PCT}" ]; then
        echo "  [WARN] Filesystem ${mnt} is ${pct}% full."
    fi
done > "${TMP}"
cat "${TMP}"; grep -q WARN "${TMP}" && WARNINGS=$((WARNINGS + 1))

section "Proxmox storages"
if have pvesm; then
    pvesm status 2>/dev/null | sed 's/^/  /'
    # Columns: Name Type Status Total Used Available %
    pvesm status 2>/dev/null | awk 'NR>1 {print $1, $3, $7}' |
    while read -r name status pct; do
        if [ "${status}" != "active" ]; then
            echo "  [WARN] Storage ${name} is ${status}."
        fi
        p=${pct%%.*}; p=${p%\%}
        if [ -n "${p}" ] && [ "${p}" -eq "${p}" ] 2>/dev/null \
           && [ "${p}" -ge "${DISK_WARN_PCT}" ]; then
            echo "  [WARN] Storage ${name} is ${pct} used."
        fi
    done > "${TMP}"
    cat "${TMP}"; grep -q WARN "${TMP}" && WARNINGS=$((WARNINGS + 1))
fi

section "LVM-thin pools"
if have lvs; then
    # Only thin pools (attribute starting with 't'); print Data% and Meta%.
    lvs --noheadings -o vg_name,lv_name,lv_attr,data_percent,metadata_percent \
        2>/dev/null | awk '$3 ~ /^t/' |
    while read -r vg lv attr data meta; do
        echo "  [INFO] Thin pool ${vg}/${lv}: Data ${data}% Meta ${meta}%"
        d=${data%%.*}; m=${meta%%.*}
        if [ "${d:-0}" -ge "${THIN_WARN_PCT}" ] || [ "${m:-0}" -ge "${THIN_WARN_PCT}" ]; then
            echo "  [WARN] Thin pool ${vg}/${lv} above ${THIN_WARN_PCT}% — see Chapter 40."
        fi
    done > "${TMP}"
    cat "${TMP}"; grep -q WARN "${TMP}" && WARNINGS=$((WARNINGS + 1))
fi

section "ZFS pools"
if have zpool; then
    ZSTAT=$(zpool status -x 2>/dev/null)
    if echo "${ZSTAT}" | grep -q "all pools are healthy\|no pools available"; then
        ok "${ZSTAT}"
    else
        warn "ZFS reports a problem:"; echo "${ZSTAT}" | sed 's/^/        /'
    fi
    zpool list 2>/dev/null | sed 's/^/  /'
fi

# ---- 6. Disk health (SMART) ---------------------------------------------------
section "SMART health"
if have smartctl; then
    # List physical disks only (no partitions, loop or zvol devices).
    for dev in $(lsblk -dno NAME,TYPE | awk '$2=="disk" {print "/dev/"$1}' \
                 | grep -Ev '/dev/(zd|loop|rbd)'); do
        RES=$(smartctl -H "${dev}" 2>/dev/null \
              | grep -Ei 'overall-health|SMART Health Status' | awk -F: '{print $2}' \
              | xargs)
        if [ -z "${RES}" ]; then
            info "${dev}: SMART status unavailable (USB bridge or unsupported)."
        elif echo "${RES}" | grep -Eq 'PASSED|OK'; then
            ok "${dev}: ${RES}"
        else
            warn "${dev}: ${RES} — investigate with smartctl -a ${dev}"
        fi
    done
    systemctl is-active --quiet smartd && ok "smartd is active" \
        || warn "smartd is not active (no background disk monitoring)."
else
    warn "smartctl not installed (package smartmontools)."
fi

# ---- 7. Guests ----------------------------------------------------------------
section "Guests"
if have qm;  then qm list  2>/dev/null | sed 's/^/  /'; fi
if have pct; then pct list 2>/dev/null | sed 's/^/  /'; fi
# Report any guest configuration containing a 'lock:' line.
for f in /etc/pve/qemu-server/*.conf /etc/pve/lxc/*.conf; do
    [ -e "${f}" ] || continue
    if grep -q '^lock:' "${f}"; then
        warn "Guest $(basename "${f}" .conf) has a lock: $(grep '^lock:' "${f}") \
(only clear it after confirming no task is running — Chapter 40)."
    fi
done

# ---- 8. Recent errors -----------------------------------------------------------
section "Journal errors since boot (last 15)"
journalctl -p err -b --no-pager 2>/dev/null | tail -15 | sed 's/^/  /'
BOOTS=$(journalctl --list-boots --no-pager 2>/dev/null | wc -l)
if [ "${BOOTS}" -le 1 ]; then
    info "Journal shows only the current boot (journal may not be persistent)."
else
    ok "Journal holds ${BOOTS} boots."
fi

# ---- 9. Updates -----------------------------------------------------------------
section "Updates (from cached package lists; run 'apt update' first for fresh data)"
UPG=$(apt list --upgradable 2>/dev/null | grep -vc '^Listing')
if [ "${UPG}" -gt 0 ]; then
    warn "${UPG} package(s) can be upgraded — use 'apt full-upgrade' (Chapter 39)."
else
    ok "No upgradable packages in the cached lists."
fi

# ---- Summary ----------------------------------------------------------------------
section "Summary"
if [ "${WARNINGS}" -eq 0 ]; then
    echo "  No warnings."
    exit 0
else
    echo "  ${WARNINGS} warning group(s) — review the [WARN] lines above."
    exit 1
fi
