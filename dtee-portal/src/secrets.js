'use strict';
/**
 * Server secrets (CSRF HMAC key, scratch-card PIN pepper).
 * Taken from env vars when set, otherwise generated once into data/secrets.json (mode 0600).
 * BACK THIS FILE UP with the database: without the PIN pepper, issued PINs stop working.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function loadSecrets(config) {
  const file = process.env.SECRETS_PATH || path.join(path.dirname(config.dbPath === ':memory:' ? path.join(config.root, 'data', 'x') : config.dbPath), 'secrets.json');
  let stored = {};
  if (config.dbPath !== ':memory:') {
    try {
      stored = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      stored = {};
    }
  }
  const out = {
    csrfSecret: process.env.CSRF_SECRET || stored.csrfSecret || crypto.randomBytes(32).toString('hex'),
    pinPepper: process.env.PIN_PEPPER || stored.pinPepper || crypto.randomBytes(32).toString('hex'),
  };
  if (config.dbPath !== ':memory:' && (!stored.csrfSecret || !stored.pinPepper) && !(process.env.CSRF_SECRET && process.env.PIN_PEPPER)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ csrfSecret: out.csrfSecret, pinPepper: out.pinPepper }, null, 2), { mode: 0o600 });
  }
  return out;
}

module.exports = { loadSecrets };
