'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const totp = require('../src/security/totp');
const { transaction } = require('../src/db');
const { generateBatch } = require('../src/services/pins');
const { startApp, Client, addUser, login } = require('./helpers');

let ctx;
test.before(async () => { ctx = await startApp(); });
test.after(() => ctx.close());

function seedSchool(db) {
  db.prepare(`INSERT INTO academic_sessions (id, name, is_current) VALUES (1,'2024/2025',1)`).run();
  db.prepare(`INSERT INTO terms (id, session_id, name, is_current) VALUES (1,1,'First Term',1)`).run();
  db.prepare(`INSERT INTO classes (id, name) VALUES (1,'JSS 1'),(2,'JSS 2')`).run();
  db.prepare(`INSERT INTO subjects (id, name) VALUES (1,'Mathematics')`).run();
  const parentA = addUser(db, { username: 'parentA', role: 'parent' });
  const parentB = addUser(db, { username: 'parentB', role: 'parent' });
  const teacher = addUser(db, { username: 'teacher1', role: 'staff' });
  db.prepare('INSERT INTO class_teachers (user_id, class_id) VALUES (?,1)').run(teacher);
  db.prepare(`INSERT INTO students (id, admission_no, first_name, last_name, class_id, parent_user_id) VALUES (1,'S1','Ada','One',1,?),(2,'S2','Bayo','Two',2,?)`).run(parentA, parentB);
}

test('public pages render with strict security headers', async () => {
  const c = new Client(ctx.origin);
  const r = await c.get('/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /script-src 'self'/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-powered-by'), null);
  for (const p of ['/about', '/gallery', '/admissions', '/contact', '/news', '/check-result', '/login']) assert.equal((await c.get(p)).status, 200, p);
  const gal = await c.get('/gallery');
  assert.equal((gal.text.match(/<figure>/g) || []).length, 13);
  const webp = await c.get('/static/img/gallery/01-sports-blue-house.webp');
  assert.equal(webp.status, 200);
  assert.match(webp.headers.get('content-type'), /image\/webp/);
  assert.equal((await c.get('/nope')).status, 404);
});

test('CSRF: POST without token or from foreign origin is rejected', async () => {
  seedSchool(ctx.db);
  const c = new Client(ctx.origin);
  await c.get('/login');
  assert.equal((await c.post('/login', { username: 'parentA', password: 'Correct-Horse-9' }, { csrf: false })).status, 403);
  assert.equal((await c.post('/login', { username: 'parentA', password: 'Correct-Horse-9' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await c.post('/login', { username: 'parentA', password: 'Correct-Horse-9' }, { origin: null })).status, 403);
});

test('login sets a hardened session cookie; logout ends it', async () => {
  const c = new Client(ctx.origin);
  await c.get('/login');
  const r = await c.post('/login', { username: 'parentA', password: 'Correct-Horse-9', next: '/portal' });
  assert.equal(r.status, 303);
  assert.equal(r.location, '/portal');
  const cookie = r.headers.getSetCookie().find((x) => x.startsWith('sid='));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  const dash = await c.get('/portal');
  assert.equal(dash.status, 200);
  assert.match(dash.text, /Ada/);
  assert.doesNotMatch(dash.text, /Bayo/);
  assert.equal(dash.headers.get('cache-control'), 'no-store');
  await c.post('/logout');
  assert.equal((await c.get('/portal')).status, 303);
});

test('open redirect via next= is blocked', async () => {
  const c = new Client(ctx.origin);
  await c.get('/login');
  const r = await c.post('/login', { username: 'parentB', password: 'Correct-Horse-9', next: '//evil.example/x' });
  assert.equal(r.location, '/portal');
});

test('object-level access control: a parent cannot open another family\'s child', async () => {
  const c = new Client(ctx.origin);
  await login(c, 'parentA');
  assert.equal((await c.get('/portal/students/1/results')).status, 200);
  assert.equal((await c.get('/portal/students/2/results')).status, 404);
  assert.equal((await c.get('/portal/students/2/fees')).status, 404);
  assert.equal((await c.get('/admin/users')).status, 403);
  assert.equal((await c.get('/portal/fees')).status, 403);
});

test('teachers can only enter scores for assigned classes; totals and grades computed server-side', async () => {
  const c = new Client(ctx.origin);
  await login(c, 'teacher1');
  assert.equal((await c.get('/portal/classes/2/scores')).status, 404);
  const page = await c.get('/portal/classes/1/scores?subject=1&term=1');
  assert.equal(page.status, 200);
  const bad = await c.post('/portal/classes/1/scores', { subject_id: 1, term_id: 1, ca1_1: 99, ca2_1: 0, exam_1: 0 });
  assert.equal(bad.status, 400);
  const ok = await c.post('/portal/classes/1/scores', { subject_id: 1, term_id: 1, scheme: '20-20-60', ca1_1: 18, ca2_1: 17, exam_1: 40, ca1_2: 20, exam_2: 60 });
  assert.equal(ok.status, 303);
  const rows = ctx.db.prepare('SELECT student_id, total, grade FROM results').all();
  assert.deepEqual(rows.map((r) => ({ ...r })), [{ student_id: 1, total: 75, grade: 'A1' }], 'student 2 (other class) must not be written');
});

test('teachers choose the score format: CA 40 + exam 60, or CA 20 + CA 20 + exam 60', async () => {
  ctx.db.prepare(`INSERT INTO subjects (id, name) VALUES (2,'English Language')`).run();
  const c = new Client(ctx.origin);
  await login(c, 'teacher1');
  const form = await c.get('/portal/classes/1/scores?subject=2&term=1&scheme=40-60');
  assert.match(form.text, /CA \(\/40\)/);
  assert.doesNotMatch(form.text, /name="ca2_1"/);
  assert.equal((await c.post('/portal/classes/1/scores', { subject_id: 2, term_id: 1, scheme: '40-60', ca1_1: 41, exam_1: 10 })).status, 400);
  assert.equal((await c.post('/portal/classes/1/scores', { subject_id: 2, term_id: 1, scheme: 'bogus', ca1_1: 1, exam_1: 1 })).status, 400);
  // A second CA sent with the single-CA format is ignored, not added to the total.
  const ok = await c.post('/portal/classes/1/scores', { subject_id: 2, term_id: 1, scheme: '40-60', ca1_1: 35, ca2_1: 20, exam_1: 50 });
  assert.equal(ok.status, 303);
  const row = ctx.db.prepare('SELECT ca1, ca2, exam, total, scheme FROM results WHERE subject_id = 2').get();
  assert.deepEqual({ ...row }, { ca1: 35, ca2: null, exam: 50, total: 85, scheme: '40-60' });
  // The saved format is remembered; switching shows converted values but changes nothing until saved.
  assert.match((await c.get('/portal/classes/1/scores?subject=2&term=1')).text, /option value="40-60" selected/);
  const sw = await c.get('/portal/classes/1/scores?subject=2&term=1&scheme=20-20-60');
  assert.match(sw.text, /You changed the score format/);
  assert.match(sw.text, /name="ca1_1"[^>]*value="20"/);
  assert.match(sw.text, /name="ca2_1"[^>]*value="15"/);
  assert.equal(ctx.db.prepare('SELECT scheme FROM results WHERE subject_id = 2').get().scheme, '40-60');
});

test('families only see published results', async () => {
  const c = new Client(ctx.origin);
  await login(c, 'parentA');
  assert.match((await c.get('/portal/students/1/results')).text, /No published results/);
  ctx.db.prepare('UPDATE terms SET results_published = 1').run();
  const r = await c.get('/portal/students/1/results');
  assert.match(r.text, /Mathematics/);
  assert.match(r.text, /1st of 1/);
  assert.match(r.text, /class="ca-single">CA 35</); // single-CA subject alongside a two-CA subject
  // Teachers are locked out of edits after publication.
  const t = new Client(ctx.origin);
  await login(t, 'teacher1');
  assert.equal((await t.post('/portal/classes/1/scores', { subject_id: 1, term_id: 1, ca1_1: 1, ca2_1: 1, exam_1: 1 })).status, 403);
});

test('scratch-card result check works and is rate limited', async () => {
  const { pins } = transaction(ctx.db, () => generateBatch(ctx.db, ctx.secrets.pinPepper, { count: 1, maxUses: 3 }));
  const c = new Client(ctx.origin);
  await c.get('/check-result');
  const ok = await c.post('/check-result', { admission_no: 'S1', term_id: 1, serial: pins[0].serial, pin: pins[0].pin });
  assert.equal(ok.status, 200);
  assert.match(ok.text, /Report card/);
  assert.match(ok.text, /Ada/);
  const wrong = await c.post('/check-result', { admission_no: 'S1', term_id: 1, serial: pins[0].serial, pin: '111111111111' });
  assert.equal(wrong.status, 400);
  let last;
  for (let i = 0; i < 10; i++) last = await c.post('/check-result', { admission_no: 'S1', term_id: 1, serial: 'SN0', pin: '1' });
  assert.equal(last.status, 429);
});

test('account lockout after repeated failures', async () => {
  addUser(ctx.db, { username: 'victim', role: 'parent' });
  for (let i = 0; i < 5; i++) {
    const c = new Client(ctx.origin);
    await c.get('/login');
    await c.post('/login', { username: 'victim', password: `wrong-${i}` });
  }
  const c = new Client(ctx.origin);
  await c.get('/login');
  const r = await c.post('/login', { username: 'victim', password: 'Correct-Horse-9' });
  assert.equal(r.status, 429, 'correct password refused while locked');
  assert.ok(ctx.db.prepare(`SELECT locked_until FROM users WHERE username='victim'`).get().locked_until > Date.now() / 1000);
});

test('admin must change temp password and enrol 2FA, then 2FA is enforced at login', async () => {
  addUser(ctx.db, { username: 'boss', role: 'admin', must: 1 });
  const c = new Client(ctx.origin);
  await login(c, 'boss');
  let r = await c.get('/admin/users');
  assert.equal(r.location, '/account/password');
  await c.get('/account/password');
  r = await c.post('/account/password', { current: 'Correct-Horse-9', password: 'weak', confirm: 'weak' });
  assert.equal(r.status, 400);
  r = await c.post('/account/password', { current: 'Correct-Horse-9', password: 'New-Strong-Pass-42', confirm: 'New-Strong-Pass-42' });
  assert.equal(r.status, 303);
  r = await c.get('/admin/users');
  assert.equal(r.location, '/account/2fa', '2FA enrolment is mandatory for admins');
  const setup = await c.get('/account/2fa');
  assert.match(setup.text, /data:image\/png;base64/);
  const secret = ctx.db.prepare(`SELECT totp_secret FROM users WHERE username='boss'`).get().totp_secret;
  r = await c.post('/account/2fa', { code: totp.hotp(secret, totp.step()) });
  assert.equal(r.location, '/portal?ok=mfa');
  assert.equal((await c.get('/admin/users')).status, 200);

  // Fresh login now requires the second factor.
  const c2 = new Client(ctx.origin);
  await c2.get('/login');
  r = await c2.post('/login', { username: 'boss', password: 'New-Strong-Pass-42', next: '/admin/users' });
  assert.match(r.location, /^\/login\/2fa/);
  assert.match((await c2.get('/admin/users')).location, /\/login\/2fa/);
  await c2.get('/login/2fa');
  assert.equal((await c2.post('/login/2fa', { code: '000000', next: '/admin/users' })).status, 401);
  // A code already used during enrolment is rejected (replay); use the next time step.
  const step = totp.step() + 1;
  r = await c2.post('/login/2fa', { code: totp.hotp(secret, step), next: '/admin/users' });
  assert.equal(r.location, '/admin/users');
  assert.equal((await c2.get('/admin/users')).status, 200);
  assert.ok(ctx.db.prepare(`SELECT COUNT(*) AS n FROM audit_log WHERE action = 'mfa.success'`).get().n >= 1);
});

test('legacy (migrated) password hash is upgraded on first successful login', async () => {
  const crypto = require('node:crypto');
  const { importLegacy } = require('../src/security/password');
  const md5 = crypto.createHash('md5').update('Legacy-Pass-1').digest('hex');
  ctx.db.prepare(`INSERT INTO users (username, full_name, role, password_hash) VALUES ('oldparent','Old Parent','parent',?)`).run(importLegacy(md5, 'md5'));
  const c = new Client(ctx.origin);
  const r = await login(c, 'oldparent', 'Legacy-Pass-1');
  assert.equal(r.status, 303);
  assert.match(ctx.db.prepare(`SELECT password_hash FROM users WHERE username='oldparent'`).get().password_hash, /^scrypt\$/);
});

test('flash messages cannot reflect attacker text', async () => {
  const c = new Client(ctx.origin);
  const r = await c.get('/?ok=<script>alert(1)</script>');
  assert.doesNotMatch(r.text, /alert\(1\)/);
});

test('admin pages render and core admin actions work', async () => {
  // Reuse the enrolled admin "boss" from the 2FA test.
  const secret = ctx.db.prepare(`SELECT totp_secret FROM users WHERE username='boss'`).get().totp_secret;
  ctx.db.prepare(`UPDATE users SET totp_last_step = NULL WHERE username='boss'`).run();
  const c = new Client(ctx.origin);
  await login(c, 'boss', 'New-Strong-Pass-42');
  await c.get('/login/2fa');
  await c.post('/login/2fa', { code: totp.hotp(secret, totp.step()), next: '/portal' });
  for (const p of ['/portal', '/admin/users', '/admin/students', '/admin/academics', '/admin/pins', '/admin/announcements', '/admin/audit', '/admin/system', '/admin/migrations', '/portal/fees', '/portal/fees?q=Ada', '/portal/students/1/fees', '/portal/classes/2/scores']) {
    const r = await c.get(p);
    assert.equal(r.status, 200, p);
  }
  let r = await c.post('/admin/users', { full_name: 'New Teacher', username: 'newteacher', role: 'staff' });
  assert.match(r.text, /Temporary password/);
  r = await c.post('/admin/users', { full_name: 'Dup', username: 'newteacher', role: 'staff' });
  assert.equal(r.status, 400);
  r = await c.post('/admin/students', { admission_no: 'S9', first_name: 'Nkem', last_name: 'Nine', class_id: 1, parent_username: 'parentA', create_login: '1' });
  assert.match(r.text, /Temporary password/);
  r = await c.post('/admin/pins', { count: 3, max_uses: 2, valid_days: 30, format: 'print' });
  assert.equal((r.text.match(/class="pin-card"/g) || []).length, 3);
  r = await c.post('/admin/pins', { count: 2, format: 'csv' });
  assert.match(r.headers.get('content-type'), /text\/csv/);
  r = await c.post('/admin/sessions', { name: '2025/2026' });
  assert.equal(r.status, 303);
  r = await c.post('/portal/students/1/invoices', { description: 'Tuition', amount: '85000', term_id: 1 });
  assert.equal(r.status, 303);
  const inv = ctx.db.prepare('SELECT id FROM invoices WHERE student_id = 1').get();
  r = await c.post(`/portal/invoices/${inv.id}/payments`, { amount: '50000', method: 'transfer', reference: 'TRF-1' });
  assert.equal(r.status, 303);
  r = await c.post(`/portal/invoices/${inv.id}/payments`, { amount: '50000', method: 'transfer', reference: 'TRF-1' });
  assert.equal(r.status, 400, 'duplicate payment reference rejected');
  assert.match((await c.get('/portal/students/1/fees')).text, /35,000\.00/);
  r = await c.post('/admin/announcements', { title: 'Hello', body: '<b>hi</b>', audience: 'public' });
  assert.equal(r.status, 303);
  assert.match((await c.get('/news')).text, /&lt;b&gt;hi&lt;\/b&gt;/, 'announcement text is escaped');
});
