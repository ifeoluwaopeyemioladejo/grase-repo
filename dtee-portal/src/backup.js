'use strict';
const fs = require('node:fs');
const path = require('node:path');

function backupDir(config) {
  return config.backupDir || path.join(path.dirname(config.dbPath), 'backups');
}

/** Consistent online backup of the database plus the secrets file. Returns the files written. */
function runBackup(db, config, { keepDays = 30 } = {}) {
  const dir = backupDir(config);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dbFile = path.join(dir, `portal-${stamp}.db`);
  db.exec(`VACUUM INTO '${dbFile.replace(/'/g, "''")}'`);
  fs.chmodSync(dbFile, 0o600);
  const written = [dbFile];
  const secrets = path.join(path.dirname(config.dbPath), 'secrets.json');
  if (fs.existsSync(secrets)) {
    const out = path.join(dir, `secrets-${stamp}.json`);
    fs.copyFileSync(secrets, out);
    fs.chmodSync(out, 0o600);
    written.push(out);
  }
  const cutoff = Date.now() - keepDays * 86400 * 1000;
  for (const f of fs.readdirSync(dir)) {
    if (!/^(portal|secrets|pre-migration)-.*\.(db|json)$/.test(f)) continue;
    const full = path.join(dir, f);
    if (fs.statSync(full).mtimeMs < cutoff) fs.unlinkSync(full);
  }
  return written;
}

function latestBackup(config) {
  const dir = backupDir(config);
  try {
    const files = fs.readdirSync(dir).filter((f) => /^portal-.*\.db$/.test(f)).map((f) => fs.statSync(path.join(dir, f)).mtimeMs);
    return files.length ? Math.max(...files) : null;
  } catch {
    return null;
  }
}

module.exports = { runBackup, latestBackup, backupDir };
