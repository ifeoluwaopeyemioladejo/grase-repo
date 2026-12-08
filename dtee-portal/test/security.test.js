'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const pw = require('../src/security/password');
const totp = require('../src/security/totp');
const { open, transaction } = require('../src/db');
const pins = require('../src/services/pins');
const { computeScore } = require('../src/services/results');
const config = require('../src/config');

test('scrypt hashes verify and are salted', () => {
  const a = pw.hashPassword('Secret-Pass-1');
  const b = pw.hashPassword('Secret-Pass-1');
  assert.notEqual(a, b);
  assert.match(a, /^scrypt\$32768\$8\$1\$/);
  assert.deepEqual(pw.verifyPassword('Secret-Pass-1', a), { ok: true, needsRehash: false });
  assert.equal(pw.verifyPassword('wrong', a).ok, false);
  assert.equal(pw.verifyPassword('x', null).ok, false);
  assert.equal(pw.verifyPassword('x', 'garbage$$').ok, false);
});

test('legacy md5/sha1/plain/bcrypt imports verify and request rehash', () => {
  const md5 = crypto.createHash('md5').update('oldpass').digest('hex');
  const wrapped = pw.importLegacy(md5, 'md5');
  assert.match(wrapped, /^wrap-md5\$scrypt\$/);
  assert.ok(!wrapped.includes(md5), 'weak hash must not be stored');
  assert.deepEqual(pw.verifyPassword('oldpass', wrapped), { ok: true, needsRehash: true });
  assert.equal(pw.verifyPassword('nope', wrapped).ok, false);

  const sha1 = crypto.createHash('sha1').update('abc').digest('hex');
  assert.equal(pw.verifyPassword('abc', pw.importLegacy(sha1, 'sha1')).ok, true);

  assert.equal(pw.verifyPassword('plain1', pw.importLegacy('plain1', 'plain')).ok, true);

  const php = bcrypt.hashSync('phppass', 4).replace(/^\$2b\$/, '$2y$');
  const kept = pw.importLegacy(php, 'bcrypt');
  assert.deepEqual(pw.verifyPassword('phppass', kept), { ok: true, needsRehash: true });

  assert.throws(() => pw.importLegacy('zz', 'md5'));
  assert.throws(() => pw.importLegacy('x', 'rot13'));
});

test('password policy', () => {
  assert.ok(pw.checkPolicy('short'));
  assert.ok(pw.checkPolicy('alllowercaseletters'));
  assert.ok(pw.checkPolicy('Password123!'));
  assert.ok(pw.checkPolicy('Tolu-Okafor-99', { username: 'okafor' }));
  assert.equal(pw.checkPolicy('Blue-Mango-Tree7'), null);
  assert.equal(pw.checkPolicy(pw.generateTempPassword()), null);
});

test('TOTP matches RFC 6238 vector and blocks replay', () => {
  const secret = totp.base32Encode(Buffer.from('12345678901234567890'));
  assert.equal(totp.hotp(secret, totp.step(59000)), '287082');
  const now = 1_700_000_000_000;
  const code = totp.hotp(secret, totp.step(now));
  const matched = totp.verify(secret, code, { now });
  assert.equal(matched, totp.step(now));
  assert.equal(totp.verify(secret, code, { now, lastStep: matched }), null, 'replay rejected');
  assert.equal(totp.verify(secret, '000000x', { now }), null);
});

test('scratch-card PINs: hashed, bound to first student, limited uses', () => {
  const db = open(':memory:');
  db.prepare(`INSERT INTO academic_sessions (id, name) VALUES (1,'2024/2025')`).run();
  db.prepare(`INSERT INTO terms (id, session_id, name) VALUES (1,1,'First Term'),(2,1,'Second Term')`).run();
  db.prepare(`INSERT INTO students (id, admission_no, first_name, last_name) VALUES (1,'A1','A','B'),(2,'A2','C','D')`).run();
  const { pins: [card] } = transaction(db, () => pins.generateBatch(db, 'pep', { count: 1, maxUses: 2, termId: 1 }));
  const stored = db.prepare('SELECT pin_hash FROM result_pins').get().pin_hash;
  assert.ok(!stored.includes(card.pin));

  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: '000000000000', admissionNo: 'A1', termId: 1 }).ok, false);
  assert.equal(pins.redeem(db, 'wrong-pepper', { serial: card.serial, pin: card.pin, admissionNo: 'A1', termId: 1 }).ok, false);
  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: card.pin, admissionNo: 'A1', termId: 2 }).reason, 'term');
  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: card.pin, admissionNo: 'A1', termId: 1 }).ok, true);
  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: card.pin, admissionNo: 'A2', termId: 1 }).reason, 'bound');
  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: card.pin, admissionNo: 'A1', termId: 1 }).ok, true);
  assert.equal(pins.redeem(db, 'pep', { serial: card.serial, pin: card.pin, admissionNo: 'A1', termId: 1 }).reason, 'exhausted');
});

test('score computation and grading', () => {
  assert.deepEqual(computeScore({ ca1: 18, ca2: 15, exam: 50 }, config).row, { ca1: 18, ca2: 15, exam: 50, total: 83, grade: 'A1', remark: 'Excellent' });
  assert.equal(computeScore({ ca1: 25, ca2: 0, exam: 0 }, config).error, 'CA1 must be between 0 and 20.');
  assert.equal(computeScore({ total: 39 }, config).row.grade, 'F9');
  assert.ok(computeScore({}, config).empty);
});

test('transactions roll back fully on error', () => {
  const db = open(':memory:');
  assert.throws(() => transaction(db, () => {
    db.prepare(`INSERT INTO classes (name) VALUES ('X')`).run();
    transaction(db, () => db.prepare(`INSERT INTO classes (name) VALUES ('Y')`).run());
    throw new Error('boom');
  }));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM classes').get().n, 0);
});

test('async password functions agree with the sync ones', async () => {
  const h = await pw.hashPasswordAsync('Async-Pass-77');
  assert.equal(pw.verifyPassword('Async-Pass-77', h).ok, true);
  assert.deepEqual(await pw.verifyPasswordAsync('Async-Pass-77', pw.hashPassword('Async-Pass-77')), { ok: true, needsRehash: false });
  assert.equal((await pw.verifyPasswordAsync('nope', h)).ok, false);
  const md5 = crypto.createHash('md5').update('old').digest('hex');
  assert.deepEqual(await pw.verifyPasswordAsync('old', pw.importLegacy(md5, 'md5')), { ok: true, needsRehash: true });
  const php = bcrypt.hashSync('phppass', 4).replace(/^\$2b\$/, '$2y$');
  assert.equal((await pw.verifyPasswordAsync('phppass', php)).ok, true);
  assert.equal((await pw.verifyPasswordAsync('x', null)).ok, false);
});
