#!/usr/bin/env bash
# =============================================================================
# rsync-migrate.sh — careful, logged rsync wrapper for large data migrations
#
# Companion script for Chapter 34 of "Proxmox VE for Beginners" (HT Lab).
# Example (HT Lab, run on pve01, pulling from pve-old):
#
#   ./rsync-migrate.sh --ssh-key /root/.ssh/id_migrate \
#       root@192.168.10.9:/mnt/data/shared/  /tank/shared/
#
# SAFETY DESIGN
#   * DRY RUN BY DEFAULT. Nothing is copied unless you add --execute.
#   * --execute requires you to TYPE the destination path again to confirm.
#   * --delete is never used unless you ask for it, and then you must also
#     type DELETE; a --max-delete limit (default 100) stops mass deletion.
#   * Source and destination must end with "/" (copy CONTENTS, not the dir).
#   * The destination must already exist, and must not be on the root (/)
#     filesystem unless you pass --allow-rootfs (protects against copying
#     into /tank/shared while the ZFS pool is not mounted).
#   * Every run is logged to $LOG_DIR with a timestamp.
#
# This is a teaching aid. Read it, understand every line, and test it on
# small sample data before using it on anything that matters.
# No warranty. Not lab-tested on a live Proxmox VE system by the authors.
# =============================================================================

set -euo pipefail   # stop on errors, unset variables and failed pipelines

# ----------------------------- defaults --------------------------------------
LOG_DIR="/var/log/rsync-migrate"   # where run logs are written
EXECUTE=0                          # 0 = dry run (default), 1 = real copy
DO_DELETE=0                        # 1 = add --delete (dangerous)
MAX_DELETE=100                     # safety limit used with --delete
VERIFY=0                           # 1 = checksum comparison only (no changes)
SSH_KEY=""                         # optional SSH private key for remote side
BWLIMIT=""                         # optional bandwidth limit, e.g. 50M
ALLOW_ROOTFS=0                     # 1 = permit destination on the / filesystem

usage() {
  cat <<'EOF'
Usage: rsync-migrate.sh [options] SOURCE/ DEST/

  SOURCE/   local path or remote user@host:/path/  (must end with /)
  DEST/     local path, must already exist        (must end with /)

Options:
  --execute          perform the copy (default is a dry run)
  --delete           also delete files on DEST that are not on SOURCE
                     (only allowed together with --execute or for a dry run;
                     you must type DELETE to confirm a real run)
  --max-delete N     abort deleting after N files (default 100)
  --verify           checksum-compare SOURCE and DEST, change nothing
  --ssh-key FILE     SSH private key for a remote SOURCE
  --bwlimit RATE     limit bandwidth (e.g. 50M = about 50 MB/s)
  --log-dir DIR      log directory (default /var/log/rsync-migrate)
  --allow-rootfs     allow DEST on the root filesystem (normally refused)
  -h, --help         show this help
EOF
}

die() { echo "ERROR: $*" >&2; exit 1; }

# ----------------------------- parse arguments -------------------------------
POSITIONAL=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --execute)      EXECUTE=1; shift ;;
    --delete)       DO_DELETE=1; shift ;;
    --max-delete)   MAX_DELETE="${2:?missing value}"; shift 2 ;;
    --verify)       VERIFY=1; shift ;;
    --ssh-key)      SSH_KEY="${2:?missing value}"; shift 2 ;;
    --bwlimit)      BWLIMIT="${2:?missing value}"; shift 2 ;;
    --log-dir)      LOG_DIR="${2:?missing value}"; shift 2 ;;
    --allow-rootfs) ALLOW_ROOTFS=1; shift ;;
    -h|--help)      usage; exit 0 ;;
    --)             shift; POSITIONAL+=("$@"); break ;;
    -*)             usage; die "unknown option: $1" ;;
    *)              POSITIONAL+=("$1"); shift ;;
  esac
done

[[ ${#POSITIONAL[@]} -eq 2 ]] || { usage; die "need exactly SOURCE and DEST"; }
SRC="${POSITIONAL[0]}"
DST="${POSITIONAL[1]}"

[[ "$VERIFY" -eq 1 && "$EXECUTE" -eq 1 ]] && \
  die "--verify never changes anything; do not combine it with --execute"
[[ "$MAX_DELETE" =~ ^[0-9]+$ ]] || die "--max-delete must be a number"

# ----------------------------- pre-flight checks -----------------------------
command -v rsync   >/dev/null || die "rsync is not installed (apt install rsync)"
command -v findmnt >/dev/null || die "findmnt is not available (util-linux)"

# Trailing slashes: we always copy the CONTENTS of SOURCE into DEST.
[[ "$SRC" == */ ]] || die "SOURCE must end with '/': $SRC"
[[ "$DST" == */ ]] || die "DEST must end with '/': $DST"

# DEST must be a local absolute path (this script pulls to the local machine).
[[ "$DST" == /* ]] || die "DEST must be a local absolute path: $DST"
[[ "$DST" == *:* ]] && die "DEST must be local, not remote: $DST"

# Refuse obviously dangerous destinations.
case "$DST" in
  /|/bin/|/boot/|/dev/|/etc/|/lib/|/proc/|/root/|/sbin/|/sys/|/usr/|/var/|/etc/pve/)
    die "refusing system directory as DEST: $DST" ;;
esac

# Source and destination must differ.
[[ "$SRC" != "$DST" ]] || die "SOURCE and DEST are identical"

# DEST must already exist as a directory (we never create it, to catch typos).
[[ -d "$DST" ]] || die "DEST does not exist or is not a directory: $DST"

# Which filesystem holds DEST? Refuse the root filesystem unless allowed.
DST_MOUNT="$(findmnt -n -o TARGET -T "$DST")"
DST_SOURCE="$(findmnt -n -o SOURCE -T "$DST")"
DST_FSTYPE="$(findmnt -n -o FSTYPE -T "$DST")"
if [[ "$DST_MOUNT" == "/" && "$ALLOW_ROOTFS" -ne 1 ]]; then
  die "DEST is on the root filesystem ($DST_SOURCE). Is the pool/dataset \
mounted? Check 'findmnt $DST'. Use --allow-rootfs only if intended."
fi

# Local SOURCE must exist and must not be empty (an empty or unmounted
# source combined with --delete would wipe the destination).
if [[ "$SRC" != *:* ]]; then
  [[ -d "$SRC" ]] || die "SOURCE does not exist: $SRC"
  [[ -n "$(ls -A "$SRC")" ]] || die "SOURCE is empty — is it mounted? $SRC"
fi

# Build the remote shell command if an SSH key is given.
SSH_CMD="ssh"
if [[ -n "$SSH_KEY" ]]; then
  [[ -r "$SSH_KEY" ]] || die "cannot read SSH key: $SSH_KEY"
  SSH_CMD="ssh -i $SSH_KEY"
fi

# Remote SOURCE: check we can log in and that the path exists and has content.
if [[ "$SRC" == *:* ]]; then
  REMOTE_HOST="${SRC%%:*}"
  REMOTE_PATH="${SRC#*:}"
  echo "Checking remote source ${REMOTE_HOST}:${REMOTE_PATH} ..."
  # shellcheck disable=SC2086  # SSH_CMD is intentionally word-split
  $SSH_CMD -o BatchMode=yes "$REMOTE_HOST" \
    "test -d '$REMOTE_PATH' && test -n \"\$(ls -A '$REMOTE_PATH')\"" \
    || die "remote SOURCE missing, empty, or SSH login failed: $SRC"
fi

# ----------------------------- build rsync options ---------------------------
# -a  archive (-rlptgoD)       -H hard links   -A ACLs   -X extended attributes
# --numeric-ids keep numeric UID/GID (essential for unprivileged CT data)
RSYNC_OPTS=(-aHAX --numeric-ids --partial-dir=.rsync-partial)
RSYNC_OPTS+=(-e "$SSH_CMD")
[[ -n "$BWLIMIT" ]] && RSYNC_OPTS+=(--bwlimit="$BWLIMIT")

if [[ "$VERIFY" -eq 1 ]]; then
  MODE="verify"
  # Compare file contents by checksum; list differences; change nothing.
  RSYNC_OPTS+=(--dry-run --itemize-changes --checksum --delete)
elif [[ "$EXECUTE" -eq 1 ]]; then
  MODE="execute"
  RSYNC_OPTS+=(--info=progress2 --stats)
else
  MODE="dryrun"
  RSYNC_OPTS+=(--dry-run --itemize-changes --stats)
fi

if [[ "$DO_DELETE" -eq 1 && "$VERIFY" -ne 1 ]]; then
  RSYNC_OPTS+=(--delete --max-delete="$MAX_DELETE")
  MODE="${MODE}-delete"
fi

# ----------------------------- logging ---------------------------------------
mkdir -p "$LOG_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
LOG_FILE="${LOG_DIR}/${STAMP}-${MODE}.log"
RSYNC_OPTS+=(--log-file="$LOG_FILE")

# ----------------------------- summary and confirmation ----------------------
cat <<EOF

=================== rsync-migrate summary ===================
 Mode        : ${MODE}   (dry run unless 'execute' is shown)
 Source      : ${SRC}
 Destination : ${DST}
 Dest FS     : ${DST_SOURCE} (${DST_FSTYPE}) mounted at ${DST_MOUNT}
 Delete      : $([[ "$DO_DELETE" -eq 1 ]] && echo "YES, max ${MAX_DELETE}" || echo "no")
 Log file    : ${LOG_FILE}
 Command     : rsync ${RSYNC_OPTS[*]} ${SRC} ${DST}
=============================================================
EOF

if [[ "$EXECUTE" -eq 1 ]]; then
  echo
  echo "This will WRITE to ${DST}."
  read -r -p "Type the destination path exactly to continue: " CONFIRM
  [[ "$CONFIRM" == "$DST" ]] || die "confirmation did not match; nothing done"
  if [[ "$DO_DELETE" -eq 1 ]]; then
    echo "--delete will REMOVE files in ${DST} that are not in ${SRC}."
    echo "Have you run the same command as a dry run and read the"
    echo "'*deleting' lines? Have you taken a ZFS snapshot of the destination?"
    read -r -p "Type DELETE to allow deletions: " CONFIRM2
    [[ "$CONFIRM2" == "DELETE" ]] || die "deletion not confirmed; nothing done"
  fi
fi

# ----------------------------- run -------------------------------------------
echo "[$(date -Is)] start ${MODE}: ${SRC} -> ${DST}" | tee -a "$LOG_FILE"
set +e                                  # handle rsync's exit code ourselves
if [[ "$MODE" == verify* || "$MODE" == dryrun* ]]; then
  # Save the itemised list for later reading (it can be very long).
  rsync "${RSYNC_OPTS[@]}" "$SRC" "$DST" | tee "${LOG_FILE%.log}.list"
  RC=${PIPESTATUS[0]}
else
  rsync "${RSYNC_OPTS[@]}" "$SRC" "$DST"
  RC=$?
fi
set -e

# ----------------------------- report ----------------------------------------
case "$RC" in
  0)  echo "[$(date -Is)] rsync finished OK (exit 0)" | tee -a "$LOG_FILE" ;;
  24) echo "[$(date -Is)] WARNING exit 24: some source files vanished during \
the run (normal while users are still working)" | tee -a "$LOG_FILE" ;;
  23) echo "[$(date -Is)] ERROR exit 23: partial transfer — check ${LOG_FILE} \
for 'failed' or 'Permission denied'" | tee -a "$LOG_FILE" ;;
  25) echo "[$(date -Is)] STOPPED exit 25: --max-delete limit reached — \
investigate before continuing" | tee -a "$LOG_FILE" ;;
  *)  echo "[$(date -Is)] ERROR: rsync exit code ${RC} (see 'man rsync', \
EXIT VALUES)" | tee -a "$LOG_FILE" ;;
esac

if [[ "$MODE" == verify* ]]; then
  DIFFS=$(grep -cv '^\.d' "${LOG_FILE%.log}.list" || true)
  echo "Verify: ${DIFFS} line(s) of differences (directory-time-only lines \
excluded). 0 means the trees match." | tee -a "$LOG_FILE"
fi
if [[ "$MODE" == dryrun* ]]; then
  DELS=$(grep -c '^\*deleting' "${LOG_FILE%.log}.list" || true)
  echo "Dry run: ${DELS} file(s) would be deleted. Nothing was changed." \
    | tee -a "$LOG_FILE"
fi

exit "$RC"
