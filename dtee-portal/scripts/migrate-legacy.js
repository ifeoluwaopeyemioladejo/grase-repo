'use strict';
process.removeAllListeners('warning'); // hide Node's expected 'SQLite is experimental' notice
/*
 * Legacy data migration CLI.
 *
 *   npm run migrate -- --source <dir> --mapping <mapping.json> [--live] [--allow-partial] [--no-student-logins]
 *
 * Default is a DRY RUN: everything is imported inside a transaction, verified, then rolled back.
 * With --live the database is first backed up (data/backups/), then the import is committed.
 * A JSON report is written to data/migration-reports/.
 */
const fs = require('node:fs');
const path = require('node:path');
const config = require('../src/config');
const { open } = require('../src/db');
const { runImport } = require('../src/migration/importer');

function args(argv) {
  // Environment fallbacks allow running from cPanel's "Run JS script" button without Terminal:
  // MIGRATE_SOURCE, MIGRATE_MAPPING, MIGRATE_LIVE=true, MIGRATE_ALLOW_PARTIAL=true.
  const e = process.env;
  const out = {
    source: e.MIGRATE_SOURCE,
    mapping: e.MIGRATE_MAPPING,
    live: e.MIGRATE_LIVE === 'true',
    allowPartial: e.MIGRATE_ALLOW_PARTIAL === 'true',
    studentLogins: e.MIGRATE_STUDENT_LOGINS !== 'false',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--source') out.source = argv[++i];
    else if (a === '--mapping') out.mapping = argv[++i];
    else if (a === '--live') out.live = true;
    else if (a === '--allow-partial') out.allowPartial = true;
    else if (a === '--no-student-logins') out.studentLogins = false;
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return out;
}

function main() {
  const opts = args(process.argv.slice(2));
  if (opts.help || !opts.source || !opts.mapping) {
    console.log('Usage: npm run migrate -- --source <dir> --mapping <mapping.json> [--live] [--allow-partial] [--no-student-logins]');
    process.exit(opts.help ? 0 : 1);
  }
  const mapping = JSON.parse(fs.readFileSync(opts.mapping, 'utf8'));
  const db = open(config.dbPath);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dataDir = path.dirname(config.dbPath);

  if (opts.live) {
    const backupDir = path.join(dataDir, 'backups');
    fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
    const backup = path.join(backupDir, `pre-migration-${stamp}.db`);
    db.exec(`VACUUM INTO '${backup.replace(/'/g, "''")}'`);
    fs.chmodSync(backup, 0o600);
    console.log(`Backup written: ${backup}`);
  }

  const report = runImport(db, {
    sourceDir: opts.source,
    mapping,
    dryRun: !opts.live,
    allowPartial: opts.allowPartial,
    createStudentLogins: opts.studentLogins,
    credentialsFile: path.join(dataDir, 'credentials', `initial-passwords-${stamp}.csv`),
  });

  const reportDir = path.join(dataDir, 'migration-reports');
  fs.mkdirSync(reportDir, { recursive: true, mode: 0o700 });
  const reportFile = path.join(reportDir, `${opts.live ? 'live' : 'dry-run'}-${stamp}.json`);
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), { mode: 0o600 });

  const pad = (s, n) => String(s).padEnd(n);
  console.log(`\nSource checksum: ${report.checksum}`);
  console.log(`${pad('entity', 16)}${pad('read', 8)}${pad('inserted', 10)}${pad('updated', 9)}skipped`);
  for (const e of Object.keys(report.read)) {
    if (!report.read[e] && !report.inserted[e]) continue;
    console.log(`${pad(e, 16)}${pad(report.read[e], 8)}${pad(report.inserted[e], 10)}${pad(report.updated[e], 9)}${report.skipped[e]}`);
  }
  for (const k of ['classes', 'subjects', 'sessions']) if (report.created[k].length) console.log(`Auto-created ${k}: ${report.created[k].join(', ')}`);
  for (const v of report.verification) console.log(`${v.ok ? 'OK  ' : 'FAIL'} ${v.check}: expected ${v.expected}, got ${v.actual}`);
  if (report.errors.length) {
    console.log(`\n${report.errors.length} row error(s):`);
    for (const e of report.errors.slice(0, 30)) console.log(`  ${e.entity} line ${e.line}: ${e.message}`);
    if (report.errors.length > 30) console.log(`  … see ${reportFile}`);
  }
  console.log(`\nStatus: ${report.status}${report.failure ? ` (${report.failure})` : ''}`);
  if (report.credentialsFile) console.log(`Temporary passwords for ${report.credentialsIssued} account(s): ${report.credentialsFile}\n  Distribute privately, then DELETE this file.`);
  else if (report.credentialsIssued) console.log(`${report.credentialsIssued} account(s) would receive temporary passwords.`);
  console.log(`Report: ${reportFile}`);
  if (report.status === 'rejected') console.log('Nothing was written. Fix the rows above (or pass --allow-partial to skip them) and run again.');
  db.close();
  process.exit(['committed', 'dry-run-ok'].includes(report.status) ? 0 : 2);
}

try { main(); } catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
