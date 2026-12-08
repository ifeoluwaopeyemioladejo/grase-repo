'use strict';
process.removeAllListeners('warning');
/*
 * Converts a database export (.sql) of the old D-TEE portal into CSV files for the importer.
 *
 *   npm run convert-legacy -- --dump <dteescho_app.sql> [--out data/legacy-csv] [--session 2026/2027]
 *
 * Then: npm run migrate -- --source data/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins
 *
 * The output contains personal data: it is written with owner-only permissions inside data/.
 * Environment fallbacks for cPanel's "Run JS script": CONVERT_DUMP, CONVERT_OUT, CONVERT_SESSION.
 */
const fs = require('node:fs');
const path = require('node:path');
const config = require('../src/config');
const { parseDump } = require('../src/migration/sqldump');
const { convert, toCsv } = require('../src/migration/legacy-app');

const a = { dump: process.env.CONVERT_DUMP, out: process.env.CONVERT_OUT, session: process.env.CONVERT_SESSION };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--dump') a.dump = argv[++i];
  else if (argv[i] === '--out') a.out = argv[++i];
  else if (argv[i] === '--session') a.session = argv[++i];
  else { console.error(`Unknown argument: ${argv[i]}`); process.exit(1); }
}
if (!a.dump) {
  console.log('Usage: npm run convert-legacy -- --dump <dteescho_app.sql> [--out <dir>] [--session 2026/2027]');
  process.exit(1);
}
const out = path.resolve(a.out || path.join(path.dirname(config.dbPath), 'legacy-csv'));
process.umask(0o077);
fs.mkdirSync(out, { recursive: true, mode: 0o700 });

const tables = parseDump(fs.readFileSync(a.dump, 'utf8'), { only: ['student', 'teacher', 'admin', 'class', 'section', 'subject', 'mark', 'exam'] });
for (const t of ['student', 'class', 'subject', 'mark', 'exam']) {
  if (!tables[t]) { console.error(`This export has no "${t}" table. Export the dteescho_app database.`); process.exit(1); }
}
const { files, attention, summary } = convert(tables, { currentSession: a.session });

for (const [name, rows] of Object.entries(files)) fs.writeFileSync(path.join(out, name), toCsv(rows), { mode: 0o600 });
// Make the attention list readable by people: add admission number and name.
const byId = new Map(files['students.csv'].map((s) => [s.student_id, s]));
const att = attention.map((x) => ({ issue: x.issue, admission_no: byId.get(x.student_legacy_id)?.admission_no || '', student: byId.get(x.student_legacy_id)?.full_name || '',
  subject: x.subject || '', session: x.session || '', term: x.term || '', ca: x.ca ?? '', exam: x.exam ?? '' }));
fs.writeFileSync(path.join(out, 'needs-attention.csv'), att.length ? toCsv(att) : 'issue\n', { mode: 0o600 });
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2), { mode: 0o600 });

console.log(`Converted into ${out}`);
console.log(`  sessions: ${summary.sessions.join(', ')} (current: ${summary.currentSession})`);
console.log(`  students: ${Object.entries(summary.students).map(([k, v]) => `${v} ${k}`).join(', ')}`);
console.log(`  staff:    ${Object.entries(summary.staff).map(([k, v]) => `${v} ${k}`).join(', ')}`);
console.log(`  results:  ${Object.entries(summary.results).map(([k, v]) => `${k}: ${v}`).join(', ')}`);
console.log(`  skipped:  ${Object.entries(summary.skipped).map(([k, v]) => `${k}: ${v}`).join(', ') || 'none'}`);
console.log(`  weak or shared passwords replaced by temporary ones: ${summary.passwordsReset}`);
console.log(`  rows needing a person to check: ${att.length} (see needs-attention.csv)`);
