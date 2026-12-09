'use strict';
/**
 * Result-checker scratch cards.
 * PINs are 12 random digits, stored only as HMAC-SHA256(pepper, pin): a leaked database
 * cannot be brute-forced offline without the server pepper. The plain PIN is shown once,
 * at generation time, for printing.
 * A card binds to the first student it is used for and has a limited number of uses.
 */
const crypto = require('node:crypto');

const hashPin = (pepper, pin) => crypto.createHmac('sha256', pepper).update(String(pin)).digest('hex');

function randomDigits(n) {
  let s = '';
  while (s.length < n) s += crypto.randomInt(0, 10);
  return s;
}

function generateBatch(db, pepper, { count, maxUses = 5, termId = null, expiresAt = null, batch }) {
  if (!Number.isInteger(count) || count < 1 || count > 5000) throw new Error('Count must be 1-5000');
  const insert = db.prepare(
    'INSERT INTO result_pins (serial, pin_hash, max_uses, term_id, batch, expires_at) VALUES (?,?,?,?,?,?)'
  );
  const label = batch || `B${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomDigits(4)}`;
  const out = [];
  for (let i = 0; i < count; i++) {
    let serial;
    for (;;) {
      serial = `SN${randomDigits(10)}`;
      if (!db.prepare('SELECT 1 FROM result_pins WHERE serial = ?').get(serial)) break;
    }
    const pin = randomDigits(12);
    insert.run(serial, hashPin(pepper, pin), maxUses, termId, label, expiresAt);
    out.push({ serial, pin });
  }
  return { batch: label, pins: out };
}

/**
 * Validates a scratch card for a student+term. Returns { ok, reason, student } and,
 * when ok, consumes one use. Always generic about *why* it failed to the caller UI.
 */
function redeem(db, pepper, { serial, pin, admissionNo, termId }) {
  const card = db.prepare('SELECT * FROM result_pins WHERE serial = ?').get(String(serial || '').trim().toUpperCase());
  const expected = card ? card.pin_hash : hashPin(pepper, 'no-such-card');
  const got = hashPin(pepper, String(pin || '').replace(/\D/g, ''));
  const pinOk = crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(got, 'hex'));
  if (!card || !pinOk) return { ok: false, reason: 'invalid' };
  if (card.expires_at && card.expires_at < Math.floor(Date.now() / 1000)) return { ok: false, reason: 'expired' };
  if (card.uses >= card.max_uses) return { ok: false, reason: 'exhausted' };
  if (card.term_id && card.term_id !== termId) return { ok: false, reason: 'term' };
  const student = db.prepare('SELECT * FROM students WHERE admission_no = ?').get(String(admissionNo || '').trim());
  if (!student) return { ok: false, reason: 'invalid' };
  if (card.student_id && card.student_id !== student.id) return { ok: false, reason: 'bound' };
  db.prepare('UPDATE result_pins SET uses = uses + 1, student_id = COALESCE(student_id, ?) WHERE id = ?').run(student.id, card.id);
  return { ok: true, student, usesLeft: card.max_uses - card.uses - 1 };
}

module.exports = { generateBatch, redeem, hashPin };
