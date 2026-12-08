'use strict';
/*
 * Nightly backup. cPanel → Cron Jobs, once a day, e.g.:
 *   /home/USER/nodevenv/dtee-portal/22/bin/node /home/USER/dtee-portal/scripts/backup.js
 * Keeps 30 days in BACKUP_DIR (default: <database folder>/backups). Also download a copy
 * off the server regularly (cPanel → Backup, or File Manager).
 */
process.removeAllListeners('warning');
const config = require('../src/config');
const { open } = require('../src/db');
const { runBackup } = require('../src/backup');

const db = open(config.dbPath);
try {
  const files = runBackup(db, config, { keepDays: Number(process.env.BACKUP_KEEP_DAYS || 30) });
  db.prepare(`INSERT INTO audit_log (action, details) VALUES ('backup.created', ?)`).run(JSON.stringify({ files: files.map((f) => require('node:path').basename(f)) }));
  console.log(`Backup OK: ${files.join(', ')}`);
} catch (e) {
  console.error(`Backup FAILED: ${e.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
