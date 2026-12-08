'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { open } = require('../src/db');
const { runImport, normDate, money } = require('../src/migration/importer');
const { verifyPassword } = require('../src/security/password');
const { SAMPLE, MAPPING } = require('./helpers');

const mapping = () => JSON.parse(fs.readFileSync(MAPPING, 'utf8'));
const counts = (db) => db.prepare(
  `SELECT (SELECT COUNT(*) FROM students) AS students, (SELECT COUNT(*) FROM users) AS users,
          (SELECT COUNT(*) FROM results) AS results, (SELECT COUNT(*) FROM invoices) AS invoices, (SELECT COUNT(*) FROM payments) AS payments`
).get();

test('helpers parse Nigerian date and money formats', () => {
  assert.equal(normDate('12/03/2011'), '2011-03-12');
  assert.equal(normDate('2010-7-1'), '2010-07-01');
  assert.equal(normDate('31-12-2009'), '2009-12-31');
  assert.equal(normDate('soon'), undefined);
  assert.equal(money('₦85,000.50'), 8500050);
  assert.equal(money('NGN 1,000'), 100000);
  assert.ok(Number.isNaN(money('abc')));
});

test('dry run writes nothing but reports a full, verified import', () => {
  const db = open(':memory:');
  const r = runImport(db, { sourceDir: SAMPLE, mapping: mapping(), dryRun: true });
  assert.equal(r.status, 'dry-run-ok');
  assert.equal(r.inserted.students, 3);
  assert.equal(r.inserted.results, 5);
  assert.ok(r.verification.length >= 5 && r.verification.every((v) => v.ok));
  assert.deepEqual({ ...counts(db) }, { students: 0, users: 0, results: 0, invoices: 0, payments: 0 });
  assert.equal(db.prepare('SELECT status FROM migration_runs').get().status, 'dry-run-ok');
});

test('live import is complete, correct and idempotent', () => {
  const db = open(':memory:');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mig-'));
  const credentialsFile = path.join(tmp, 'creds.csv');
  const r1 = runImport(db, { sourceDir: SAMPLE, mapping: mapping(), dryRun: false, credentialsFile });
  assert.equal(r1.status, 'committed');
  const after1 = { ...counts(db) };
  assert.deepEqual(after1, { students: 3, users: 7, results: 5, invoices: 3, payments: 2 });

  // Data mapped correctly.
  const tolu = db.prepare(`SELECT s.*, c.name AS cls, u.username AS parent FROM students s JOIN classes c ON c.id=s.class_id JOIN users u ON u.id=s.parent_user_id WHERE admission_no='DTEE/2023/001'`).get();
  assert.equal(tolu.cls, 'JSS 2');
  assert.equal(tolu.gender, 'F');
  assert.equal(tolu.date_of_birth, '2011-03-12');
  assert.equal(tolu.parent, '08030000001');
  const maths = db.prepare(`SELECT r.* FROM results r JOIN subjects s ON s.id=r.subject_id WHERE r.student_id=? AND s.name='Mathematics'`).get(tolu.id);
  assert.equal(maths.total, 83);
  assert.equal(maths.grade, 'A1');
  const teacher = db.prepare(`SELECT id FROM users WHERE username='t.eze'`).get();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM class_teachers WHERE user_id=?').get(teacher.id).n, 2);
  assert.equal(db.prepare(`SELECT role FROM users WHERE username='bursar1'`).get().role, 'bursar');

  // Legacy md5 password still works (seamless), but is stored wrapped and must be changed.
  const parent = db.prepare(`SELECT * FROM users WHERE username='08030000001'`).get();
  assert.ok(verifyPassword('password', parent.password_hash).ok);
  assert.ok(!parent.password_hash.includes(crypto.createHash('md5').update('password').digest('hex')));
  assert.equal(parent.must_change_password, 1);

  // Accounts without a legacy password got temp passwords in a private file.
  const creds = fs.readFileSync(credentialsFile, 'utf8').trim().split('\n');
  assert.equal(creds.length - 1, r1.credentialsIssued);
  assert.equal(fs.statSync(credentialsFile).mode & 0o777, 0o600);

  // Re-running (e.g. a final delta at cut-over) updates in place, never duplicates.
  db.prepare(`UPDATE users SET password_hash = 'changed-by-user' WHERE username='mrs.bello'`).run();
  const r2 = runImport(db, { sourceDir: SAMPLE, mapping: mapping(), dryRun: false });
  assert.equal(r2.status, 'committed');
  assert.equal(r2.inserted.students, 0);
  assert.equal(r2.updated.students, 3);
  assert.deepEqual({ ...counts(db) }, after1);
  assert.equal(db.prepare(`SELECT password_hash FROM users WHERE username='mrs.bello'`).get().password_hash, 'changed-by-user', 'passwords users changed are never overwritten');
});

test('invalid source rows reject the whole run unless --allow-partial', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mig-bad-'));
  for (const f of fs.readdirSync(SAMPLE)) fs.copyFileSync(path.join(SAMPLE, f), path.join(dir, f));
  fs.appendFileSync(path.join(dir, 'results.csv'), 'DTEE/2023/001,Mathematics,2024/2025,9th,10,10,10,\n');
  fs.appendFileSync(path.join(dir, 'fees.csv'), 'F4,DTEE/2023/001,2024/2025,1st,Bus,abc,0,,\n');
  fs.appendFileSync(path.join(dir, 'results.csv'), 'NOPE/1,Mathematics,2024/2025,1st,10,10,10,\n');

  const db = open(':memory:');
  const r = runImport(db, { sourceDir: dir, mapping: mapping(), dryRun: false });
  assert.equal(r.status, 'rejected');
  assert.equal(r.errors.length, 2);
  assert.equal(counts(db).students, 0);

  const r2 = runImport(db, { sourceDir: dir, mapping: mapping(), dryRun: false, allowPartial: true });
  assert.equal(r2.status, 'committed');
  assert.equal(counts(db).students, 3);
  assert.ok(r2.errors.some((e) => /student "NOPE\/1" not found/.test(e.message)), 'unknown student reported, not imported');
  assert.equal(counts(db).results, 5);
});

test('source files outside the source directory are refused', () => {
  const db = open(':memory:');
  const m = mapping();
  m.files = { classes: { file: '../../package.json', columns: { name: 'name' } } };
  assert.throws(() => runImport(db, { sourceDir: SAMPLE, mapping: m }), /inside the source directory/);
});
