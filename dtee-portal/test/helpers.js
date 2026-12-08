'use strict';
const path = require('node:path');
const { open } = require('../src/db');
const { createApp } = require('../src/app');
const baseConfig = require('../src/config');
const { hashPassword } = require('../src/security/password');

async function startApp(overrides = {}) {
  const db = open(':memory:');
  const config = {
    ...baseConfig,
    cookieSecure: false,
    trustProxy: false,
    publicOrigin: '',
    // Tests sign in many times from 127.0.0.1; keep the login limit out of the way.
    rateLimits: { ...baseConfig.rateLimits, login: { windowSec: 900, max: 1000 } },
    ...overrides,
  };
  const secrets = { csrfSecret: 'test-csrf-secret', pinPepper: 'test-pepper' };
  const app = createApp({ db, config, secrets });
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  return { db, config, secrets, server, origin, close: () => new Promise((r) => server.close(r)) };
}

/** Minimal browser: cookie jar, CSRF token scraping, no automatic redirects. */
class Client {
  constructor(origin) { this.origin = origin; this.jar = new Map(); }
  cookieHeader() { return [...this.jar].map(([k, v]) => `${k}=${v}`).join('; '); }
  store(res) {
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      const k = pair.slice(0, i), v = pair.slice(i + 1);
      if (!v || /Expires=Thu, 01 Jan 1970/i.test(c)) this.jar.delete(k); else this.jar.set(k, v);
    }
  }
  async get(p) {
    const res = await fetch(this.origin + p, { headers: { cookie: this.cookieHeader() }, redirect: 'manual' });
    this.store(res);
    const text = await res.text();
    const m = /name="_csrf" value="([^"]+)"/.exec(text);
    if (m) this.csrf = m[1];
    return { status: res.status, text, headers: res.headers, location: res.headers.get('location') };
  }
  async post(p, body = {}, { csrf = true, origin = this.origin } = {}) {
    if (csrf && !this.csrf) await this.get('/login');
    const form = new URLSearchParams({ ...(csrf ? { _csrf: this.csrf } : {}), ...body });
    const headers = { cookie: this.cookieHeader(), 'content-type': 'application/x-www-form-urlencoded' };
    if (origin) headers.origin = origin;
    const res = await fetch(this.origin + p, { method: 'POST', headers, body: form, redirect: 'manual' });
    this.store(res);
    const text = await res.text();
    return { status: res.status, text, headers: res.headers, location: res.headers.get('location') };
  }
}

function addUser(db, { username, role, password = 'Correct-Horse-9', fullName = username, must = 0, totpSecret = null }) {
  return db.prepare('INSERT INTO users (username, full_name, role, password_hash, must_change_password, totp_secret, totp_enabled) VALUES (?,?,?,?,?,?,?)')
    .run(username, fullName, role, hashPassword(password), must, totpSecret, totpSecret ? 1 : 0).lastInsertRowid;
}

async function login(client, username, password = 'Correct-Horse-9') {
  await client.get('/login');
  return client.post('/login', { username, password, next: '/portal' });
}

const SAMPLE = path.join(__dirname, '..', 'migration', 'sample');
const MAPPING = path.join(__dirname, '..', 'migration', 'mapping.example.json');

module.exports = { startApp, Client, addUser, login, SAMPLE, MAPPING };
