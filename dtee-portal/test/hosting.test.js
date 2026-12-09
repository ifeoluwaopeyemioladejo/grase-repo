'use strict';
// Behaviour that matters on cPanel / shared hosting.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { open, transaction } = require('../src/db');
const { hit, isBlocked } = require('../src/security/ratelimit');
const { generateBatch } = require('../src/services/pins');
const { runBackup, latestBackup } = require('../src/backup');
const { startApp, Client } = require('./helpers');

const SERVER = path.join(__dirname, '..', 'src', 'server.js');

test('rate-limit counters are shared between app processes (same database file)', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rl-')), 'p.db');
  const a = open(file);
  const b = open(file); // a second Passenger worker
  const limit = { windowSec: 60, max: 3 };
  assert.equal(hit(a, 'k', limit).allowed, true);
  assert.equal(hit(b, 'k', limit).allowed, true);
  assert.equal(hit(a, 'k', limit).allowed, true);
  assert.equal(hit(b, 'k', limit).allowed, false);
  assert.equal(isBlocked(a, 'k', limit), true);
  assert.equal(isBlocked(a, 'other', limit), false);
});

test('wrong PINs block that card, even for later correct PINs or other IPs', async () => {
  const ctx = await startApp({ rateLimits: { ...require('../src/config').rateLimits, login: { windowSec: 900, max: 1000 }, pinPerIp: { windowSec: 900, max: 100 } } });
  try {
    ctx.db.exec(`INSERT INTO academic_sessions (id, name) VALUES (1,'2024/2025');
      INSERT INTO terms (id, session_id, name, results_published) VALUES (1,1,'First Term',1);
      INSERT INTO students (id, admission_no, first_name, last_name) VALUES (1,'S1','Ada','One');`);
    const { pins: [card] } = transaction(ctx.db, () => generateBatch(ctx.db, ctx.secrets.pinPepper, { count: 1 }));
    const c = new Client(ctx.origin);
    await c.get('/check-result');
    for (let i = 0; i < 5; i++) {
      const r = await c.post('/check-result', { admission_no: 'S1', term_id: 1, serial: card.serial, pin: `00000000000${i}` });
      assert.equal(r.status, 400, 'five wrong PINs are answered normally');
    }
    const r = await c.post('/check-result', { admission_no: 'S1', term_id: 1, serial: card.serial, pin: card.pin });
    assert.equal(r.status, 429, 'blocked card does not reveal whether the PIN was right');
    assert.equal(ctx.db.prepare('SELECT uses FROM result_pins').get().uses, 0);
  } finally {
    await ctx.close();
  }
});

test('production start refuses insecure settings with a clear message', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prod-'));
  const env = { PATH: process.env.PATH, NODE_ENV: 'production', DB_PATH: path.join(dir, 'p.db'), ENV_FILE: path.join(dir, 'none.env') };
  const r = spawnSync(process.execPath, [SERVER], { env, encoding: 'utf8', timeout: 10000 });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /PUBLIC_ORIGIN must be set/);
  assert.doesNotMatch(r.stderr, /ExperimentalWarning/);
});

test('.env file is loaded, and real environment variables win over it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'env-'));
  const envFile = path.join(dir, '.env');
  fs.writeFileSync(envFile, '# comment\nNODE_ENV=production\nPUBLIC_ORIGIN="https://portal.example.com.ng"\nCOOKIE_SECURE=true # inline\nDB_PATH=/should/be/overridden\n');
  const code = "const c=require(process.argv[1]);console.log(JSON.stringify({o:c.publicOrigin,s:c.cookieSecure,p:c.isProd,d:c.dbPath,t:c.trustProxySetting}))";
  const r = spawnSync(process.execPath, ['-e', code, path.join(__dirname, '..', 'src', 'config.js')], {
    env: { PATH: process.env.PATH, ENV_FILE: envFile, DB_PATH: '/from/real/env.db' }, encoding: 'utf8',
  });
  assert.deepEqual(JSON.parse(r.stdout), { o: 'https://portal.example.com.ng', s: true, p: true, d: '/from/real/env.db', t: 'local' });
});

test('backup writes a usable copy of the database and the secrets file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-'));
  const config = { dbPath: path.join(dir, 'portal.db'), backupDir: '' };
  const db = open(config.dbPath);
  db.prepare(`INSERT INTO classes (name) VALUES ('JSS 1')`).run();
  fs.writeFileSync(path.join(dir, 'secrets.json'), '{}', { mode: 0o600 });
  const files = runBackup(db, config);
  assert.equal(files.length, 2);
  assert.equal(fs.statSync(files[0]).mode & 0o777, 0o600);
  assert.equal(open(files[0]).prepare('SELECT name FROM classes').get().name, 'JSS 1');
  assert.ok(latestBackup(config) > Date.now() - 60000);
});

test('database and its journal files are created owner-only', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'perm-')), 'data');
  const db = open(path.join(dir, 'portal.db'));
  db.prepare(`INSERT INTO classes (name) VALUES ('X')`).run();
  for (const f of fs.readdirSync(dir)) assert.equal(fs.statSync(path.join(dir, f)).mode & 0o077, 0, `${f} must not be readable by others`);
  assert.equal(fs.statSync(dir).mode & 0o077, 0);
});

test('System check spots a reverse proxy (e.g. Traefik over WireGuard) that is not trusted', () => {
  const { systemCheck } = require('../src/services/syscheck');
  const { open } = require('../src/db');
  const config = require('../src/config');
  const db = open(':memory:');
  const fakeReq = (ip, peer, xff) => ({
    ip, socket: { remoteAddress: peer }, protocol: 'https', secure: true,
    get: (h) => ({ 'x-forwarded-for': xff, host: 'portal.example.test' })[h.toLowerCase()],
  });
  const visitor = (req) => systemCheck(db, config, req).find((c) => c.area === 'Visitor IP detection');
  const bad = visitor(fakeReq('10.8.0.1', '::ffff:10.8.0.1', '203.0.113.5'));
  assert.equal(bad.status, 'fail');
  assert.match(bad.advice, /TRUST_PROXY=10\.8\.0\.1/);
  const good = visitor(fakeReq('203.0.113.5', '10.8.0.1', '203.0.113.5'));
  assert.equal(good.status, 'warn'); // asks the admin to confirm it is their own public IP
  assert.match(good.value, /connection from 10\.8\.0\.1/);
});

test('LAN test mode runs over plain HTTP only on a private address, with a warning banner', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lan-'));
  const base = { PATH: process.env.PATH, NODE_ENV: 'production', DB_PATH: path.join(dir, 'p.db'), ENV_FILE: path.join(dir, 'none.env'),
    ALLOW_INSECURE_HTTP: 'true', COOKIE_SECURE: 'false', HOST: '127.0.0.1' };
  // Refused for a public domain, even over http.
  const pub = spawnSync(process.execPath, [SERVER], { env: { ...base, PUBLIC_ORIGIN: 'http://portal.dteeschools.com.ng' }, encoding: 'utf8', timeout: 10000 });
  assert.equal(pub.status, 1);
  assert.match(pub.stderr, /only for testing on a local network/);
  // Allowed on a private address; every page shows the banner and the session cookie works over http.
  const port = 39000 + Math.floor(Math.random() * 500);
  const { spawn } = require('node:child_process');
  const child = spawn(process.execPath, [SERVER], { env: { ...base, PORT: String(port), PUBLIC_ORIGIN: `http://127.0.0.1:${port}` }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    let res;
    for (let i = 0; i < 50 && !res; i++) {
      try { res = await fetch(`http://127.0.0.1:${port}/login`); } catch { await new Promise((r) => setTimeout(r, 100)); }
    }
    assert.ok(res, 'server did not start');
    const html = await res.text();
    assert.match(html, /class="test-banner"/);
    assert.match(res.headers.get('set-cookie') || '', /^csrf=/); // not __Host-, not Secure
    assert.equal(res.headers.get('strict-transport-security'), null);
  } finally {
    child.kill();
  }
});
