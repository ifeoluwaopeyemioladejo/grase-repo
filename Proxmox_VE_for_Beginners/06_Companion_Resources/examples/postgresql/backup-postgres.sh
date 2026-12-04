#!/usr/bin/env bash
# =====================================================================
# HT Lab — nightly PostgreSQL dumps for ct-db01 (CT 202)
# Book: Proxmox VE for Beginners, Chapter 28
#
# Install:
#   install -d -o postgres -g postgres -m 700 /var/backups/postgresql
#   install -m 755 backup-postgres.sh /usr/local/sbin/backup-postgres.sh
# Run as the postgres user (systemd service User=postgres, or
#   sudo -u postgres /usr/local/sbin/backup-postgres.sh).
# Scheduled at 00:30 by postgres-backup.timer, before the 01:00
# Proxmox guest backup, so each guest backup contains fresh dumps.
#
# Produces:
#   <db>_<YYYY-MM-DD_HHMM>.dump    custom format, for pg_restore
#   globals_<YYYY-MM-DD_HHMM>.sql  roles etc. (pg_dumpall -g)
# Restore test (Section 28.11):
#   createdb --owner=htapp_user htapp_restoretest
#   pg_restore --dbname=htapp_restoretest --no-owner \
#     --role=htapp_user <file>.dump
# =====================================================================

# Stop on errors, unset variables and failures inside pipelines
set -euo pipefail

# Where dumps are written (owned by postgres, mode 700)
BACKUP_DIR="/var/backups/postgresql"
# Keep dumps for this many days; older ones are deleted
RETENTION_DAYS=14
# Timestamp used in file names
STAMP="$(date +%Y-%m-%d_%H%M)"
# New files readable only by the owner (postgres)
umask 077

log() { echo "$(date '+%F %T') backup-postgres: $*"; }

# Refuse to run as anyone but postgres (peer authentication)
if [[ "$(id -un)" != "postgres" ]]; then
  echo "Run as the postgres user" >&2
  exit 1
fi

# Sanity check: the target directory must exist
if [[ ! -d "${BACKUP_DIR}" ]]; then
  echo "Missing ${BACKUP_DIR}" >&2
  exit 1
fi

# List every non-template database except the maintenance DB
DATABASES=$(psql -Atc "SELECT datname FROM pg_database \
  WHERE NOT datistemplate AND datname <> 'postgres' ORDER BY 1")

for DB in ${DATABASES}; do
  OUT="${BACKUP_DIR}/${DB}_${STAMP}.dump"
  TMP="${OUT}.partial"
  log "dumping ${DB}"
  # -Fc = custom format (compressed, selective restore)
  pg_dump -Fc -d "${DB}" -f "${TMP}"
  # Rename only after success, so partial files never look valid
  mv "${TMP}" "${OUT}"
done

# Roles and other cluster-wide objects are not in pg_dump output
log "dumping globals"
pg_dumpall --globals-only > "${BACKUP_DIR}/globals_${STAMP}.sql"

# Retention: delete dumps older than RETENTION_DAYS.
# Test first by running this find WITHOUT -delete.
log "pruning files older than ${RETENTION_DAYS} days"
find "${BACKUP_DIR}" -maxdepth 1 -type f \
  \( -name '*.dump' -o -name 'globals_*.sql' \) \
  -mtime +"${RETENTION_DAYS}" -delete

# Remove leftovers from failed runs older than one day
find "${BACKUP_DIR}" -maxdepth 1 -type f -name '*.partial' \
  -mtime +1 -delete

log "finished"
