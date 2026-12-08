#!/bin/sh
# Nightly consistent backup (cron: 15 2 * * * /opt/dtee-portal/deploy/backup.sh)
set -eu
DATA=/var/lib/dtee-portal
DEST=$DATA/backups
mkdir -p "$DEST"
STAMP=$(date +%Y%m%d-%H%M)
node --disable-warning=ExperimentalWarning -e "const {DatabaseSync}=require('node:sqlite');new DatabaseSync(process.argv[1]).exec(\"VACUUM INTO '\"+process.argv[2]+\"'\")" "$DATA/portal.db" "$DEST/portal-$STAMP.db"
cp "$DATA/secrets.json" "$DEST/secrets-$STAMP.json"
chmod 600 "$DEST"/*
find "$DEST" -name 'portal-*.db' -mtime +30 -delete
find "$DEST" -name 'secrets-*.json' -mtime +30 -delete
# Copy $DEST off the server too (e.g. rclone to Google Drive / S3).
