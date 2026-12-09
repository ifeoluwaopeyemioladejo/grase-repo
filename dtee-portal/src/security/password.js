'use strict';
/**
 * Password hashing.
 *
 * New passwords: scrypt (memory-hard), format  scrypt$N$r$p$saltB64$hashB64
 *
 * Migrated passwords from the legacy portal are never stored in a weak form:
 *  - plaintext  -> hashed with scrypt at import time
 *  - md5 / sha1 -> "wrapped": scrypt(md5hex(password)), format  wrap-md5$<scrypt...>
 *                  so the weak hash is no longer usable if the DB leaks.
 *  - bcrypt ($2y$/$2a$/$2b$, e.g. PHP password_hash) -> kept, it is already strong.
 * On the next successful login any non-scrypt hash is transparently upgraded.
 */
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');

const PARAMS = { N: 2 ** 15, r: 8, p: 1, keylen: 32 };
const MAXMEM = 128 * PARAMS.N * PARAMS.r * 2;

function scrypt(password, salt, N, r, p, keylen) {
  return crypto.scryptSync(String(password).normalize('NFKC'), salt, keylen, { N, r, p, maxmem: MAXMEM });
}

function hashScrypt(password) {
  const salt = crypto.randomBytes(16);
  const { N, r, p, keylen } = PARAMS;
  const dk = scrypt(password, salt, N, r, p, keylen);
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64')}$${dk.toString('base64')}`;
}

function verifyScrypt(password, stored) {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64');
  const dk = scrypt(password, Buffer.from(saltB64, 'base64'), Number(N), Number(r), Number(p), expected.length);
  return crypto.timingSafeEqual(dk, expected);
}

const digest = (alg, s) => crypto.createHash(alg).update(String(s), 'utf8').digest('hex');

function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) throw new Error('Password required');
  return hashScrypt(password);
}

/** Converts a legacy credential into a safe stored form (used by the migration tool). */
function importLegacy(value, scheme) {
  if (value == null || value === '') return null;
  switch (String(scheme || '').toLowerCase()) {
    case 'plain':
    case 'plaintext':
      return hashScrypt(value);
    case 'md5':
    case 'sha1':
    case 'sha256': {
      const hex = String(value).trim().toLowerCase();
      if (!/^[0-9a-f]+$/.test(hex)) throw new Error(`Invalid ${scheme} hash`);
      return `wrap-${scheme.toLowerCase()}$${hashScrypt(hex)}`;
    }
    case 'bcrypt': {
      const v = String(value).trim();
      if (!/^\$2[abxy]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(v)) throw new Error('Invalid bcrypt hash');
      return v;
    }
    default:
      throw new Error(`Unsupported password scheme: ${scheme}`);
  }
}

/** Returns { ok, needsRehash }. Constant-ish time; never throws on malformed input. */
function verifyPassword(password, stored) {
  if (!stored || typeof password !== 'string') {
    // Burn comparable time to blunt user-enumeration via timing.
    hashScrypt('timing-equaliser');
    return { ok: false, needsRehash: false };
  }
  try {
    if (stored.startsWith('scrypt$')) {
      const ok = verifyScrypt(password, stored);
      const [, N, r, p] = stored.split('$').map(Number);
      return { ok, needsRehash: ok && (N < PARAMS.N || r !== PARAMS.r || p !== PARAMS.p) };
    }
    const wrap = /^wrap-(md5|sha1|sha256)\$(.+)$/.exec(stored);
    if (wrap) return { ok: verifyScrypt(digest(wrap[1], password), wrap[2]), needsRehash: true };
    if (/^\$2[abxy]\$/.test(stored)) {
      const ok = bcrypt.compareSync(password, stored.replace(/^\$2y\$/, '$2b$'));
      return { ok, needsRehash: ok };
    }
  } catch {
    /* fall through */
  }
  return { ok: false, needsRehash: false };
}

// ---------- async variants (used on request paths) ----------
// scrypt is deliberately slow; running it on libuv's thread pool keeps the server responsive
// for everyone else while one user signs in (important on shared/cPanel hosting).

function scryptAsync(password, salt, N, r, p, keylen) {
  return new Promise((resolve, reject) =>
    crypto.scrypt(String(password).normalize('NFKC'), salt, keylen, { N, r, p, maxmem: MAXMEM }, (err, dk) => (err ? reject(err) : resolve(dk)))
  );
}

async function hashPasswordAsync(password) {
  if (typeof password !== 'string' || password.length === 0) throw new Error('Password required');
  const salt = crypto.randomBytes(16);
  const { N, r, p, keylen } = PARAMS;
  const dk = await scryptAsync(password, salt, N, r, p, keylen);
  return `scrypt$${N}$${r}$${p}$${salt.toString('base64')}$${dk.toString('base64')}`;
}

async function verifyScryptAsync(password, stored) {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64');
  const dk = await scryptAsync(password, Buffer.from(saltB64, 'base64'), Number(N), Number(r), Number(p), expected.length);
  return crypto.timingSafeEqual(dk, expected);
}

/** Async equivalent of verifyPassword. */
async function verifyPasswordAsync(password, stored) {
  if (!stored || typeof password !== 'string') {
    await hashPasswordAsync('timing-equaliser');
    return { ok: false, needsRehash: false };
  }
  try {
    if (stored.startsWith('scrypt$')) {
      const ok = await verifyScryptAsync(password, stored);
      const [, N, r, p] = stored.split('$').map(Number);
      return { ok, needsRehash: ok && (N < PARAMS.N || r !== PARAMS.r || p !== PARAMS.p) };
    }
    const wrap = /^wrap-(md5|sha1|sha256)\$(.+)$/.exec(stored);
    if (wrap) return { ok: await verifyScryptAsync(digest(wrap[1], password), wrap[2]), needsRehash: true };
    if (/^\$2[abxy]\$/.test(stored)) {
      const ok = await bcrypt.compare(password, stored.replace(/^\$2y\$/, '$2b$'));
      return { ok, needsRehash: ok };
    }
  } catch {
    /* fall through */
  }
  return { ok: false, needsRehash: false };
}

/** Basic password policy; returns an error message or null. */
function checkPolicy(password, { username } = {}) {
  if (typeof password !== 'string' || password.length < 10) return 'Password must be at least 10 characters.';
  if (password.length > 128) return 'Password must be at most 128 characters.';
  if (username && password.toLowerCase().includes(String(username).toLowerCase())) return 'Password must not contain your username.';
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (classes < 3) return 'Use at least three of: lowercase, uppercase, digits, symbols.';
  const common = ['password', '1234567890', 'qwerty', 'school', 'welcome', 'admin'];
  if (common.some((c) => password.toLowerCase().includes(c))) return 'Password is too easy to guess.';
  return null;
}

/** Readable random password for printed credential slips (no ambiguous chars). */
function generateTempPassword(len = 12) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  // Guarantee policy classes.
  return `${out}-${crypto.randomInt(10, 99)}`;
}

module.exports = { hashPassword, verifyPassword, hashPasswordAsync, verifyPasswordAsync, importLegacy, checkPolicy, generateTempPassword };
