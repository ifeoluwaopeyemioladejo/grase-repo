'use strict';
const express = require('express');
const QRCode = require('qrcode');
const { verifyPasswordAsync, hashPasswordAsync, checkPolicy } = require('../security/password');
const { createSession, destroySession } = require('../security/session');
const { rateLimit } = require('../security/ratelimit');
const { audit } = require('../security/audit');
const totp = require('../security/totp');
const { requireAuth, str } = require('./guards');

const now = () => Math.floor(Date.now() / 1000);

function safeNext(v) {
  const s = String(v || '');
  return /^\/(?![/\\])[\w\-./?=&%]*$/.test(s) ? s : '/portal';
}

module.exports = ({ db, config }) => {
  const r = express.Router();
  const loginLimiter = rateLimit(db, 'login', config.rateLimits.login);
  const mfaLimiter = rateLimit(db, 'mfa', config.rateLimits.mfa);
  const auth = requireAuth(config);

  r.get('/login', (req, res) => {
    if (req.user && (!req.user.totpEnabled || req.session.mfaPassed)) return res.redirect(303, '/portal');
    res.render('auth/login', { title: 'Sign in', error: null, username: '', next: safeNext(req.query.next) });
  });

  r.post('/login', loginLimiter, async (req, res) => {
    const username = str(req.body.username, 100);
    const password = String(req.body.password || '').slice(0, 256);
    const next = safeNext(req.body.next);
    const fail = (status = 401, msg = 'Incorrect username or password.') =>
      res.status(status).render('auth/login', { title: 'Sign in', error: msg, username, next });

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const t = now();
    if (user && user.locked_until && user.locked_until > t) {
      await verifyPasswordAsync(password, null); // equalise timing
      audit(db, req, 'login.locked', { userId: user.id });
      return fail(429, 'Too many failed attempts. This account is temporarily locked; try again later or contact the school office.');
    }
    const { ok, needsRehash } = await verifyPasswordAsync(password, user?.password_hash);
    if (!user || !ok || !user.is_active) {
      if (user) {
        const failures = user.failed_attempts + 1;
        let lockedUntil = null;
        if (failures >= config.lockout.maxFailures) {
          const factor = 2 ** Math.min(failures - config.lockout.maxFailures, 6);
          lockedUntil = t + config.lockout.baseMinutes * 60 * factor;
        }
        db.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?').run(failures, lockedUntil, user.id);
        audit(db, req, 'login.failed', { userId: user.id, details: { failures, locked: !!lockedUntil } });
      } else {
        audit(db, req, 'login.failed', { userId: null, details: { username } });
      }
      return fail();
    }

    if (needsRehash) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPasswordAsync(password), user.id);
      audit(db, req, 'password.upgraded', { userId: user.id });
    }
    db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?').run(t, user.id);
    // Fresh session ID on every login (prevents session fixation).
    destroySession(db, config, req, res);
    createSession(db, config, res, user, req, { mfaPassed: !user.totp_enabled });
    audit(db, req, 'login.success', { userId: user.id });
    if (user.totp_enabled) return res.redirect(303, `/login/2fa?next=${encodeURIComponent(next)}`);
    res.redirect(303, next);
  });

  r.get('/login/2fa', (req, res) => {
    if (!req.user) return res.redirect(303, '/login');
    if (!req.user.totpEnabled || req.session.mfaPassed) return res.redirect(303, '/portal');
    res.render('auth/2fa', { title: 'Two-factor verification', error: null, next: safeNext(req.query.next) });
  });

  r.post('/login/2fa', mfaLimiter, (req, res) => {
    if (!req.user || !req.user.totpEnabled) return res.redirect(303, '/login');
    const next = safeNext(req.body.next);
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const matched = totp.verify(u.totp_secret, str(req.body.code, 10).replace(/\s/g, ''), { lastStep: u.totp_last_step });
    if (matched == null) {
      audit(db, req, 'mfa.failed');
      return res.status(401).render('auth/2fa', { title: 'Two-factor verification', error: 'That code is not valid.', next });
    }
    db.prepare('UPDATE users SET totp_last_step = ? WHERE id = ?').run(matched, u.id);
    // Rotate the session after the privilege change.
    db.prepare('DELETE FROM sessions WHERE id_hash = ?').run(req.session.idHash);
    createSession(db, config, res, u, req, { mfaPassed: true });
    audit(db, req, 'mfa.success');
    res.redirect(303, next);
  });

  r.post('/logout', (req, res) => {
    if (req.user) audit(db, req, 'logout');
    destroySession(db, config, req, res);
    res.redirect(303, '/login?ok=logout');
  });

  // ---- account: change password ----
  r.get('/account/password', auth, (req, res) =>
    res.render('auth/password', { title: 'Change password', error: null, forced: req.user.mustChangePassword })
  );

  r.post('/account/password', auth, async (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const current = String(req.body.current || '');
    const next = String(req.body.password || '');
    const fail = (error) => res.status(400).render('auth/password', { title: 'Change password', error, forced: req.user.mustChangePassword });
    if (!(await verifyPasswordAsync(current, u.password_hash)).ok) return fail('Your current password is incorrect.');
    if (next !== String(req.body.confirm || '')) return fail('The new passwords do not match.');
    if (next === current) return fail('Choose a password different from your current one.');
    const policy = checkPolicy(next, { username: u.username });
    if (policy) return fail(policy);
    db.prepare('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?').run(await hashPasswordAsync(next), u.id);
    // Sign out every other device.
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND id_hash != ?').run(u.id, req.session.idHash);
    audit(db, req, 'password.changed');
    res.redirect(303, '/portal?ok=password');
  });

  // ---- account: two-factor enrolment ----
  r.get('/account/2fa', auth, async (req, res, nextFn) => {
    try {
      const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
      if (u.totp_enabled) return res.render('auth/2fa-setup', { title: 'Two-factor authentication', enabled: true, error: null });
      let secret = u.totp_secret;
      if (!secret) {
        secret = totp.generateSecret();
        db.prepare('UPDATE users SET totp_secret = ? WHERE id = ?').run(secret, u.id);
      }
      const uri = totp.otpauthUri(secret, u.username, config.school.shortName || config.school.name);
      const qr = await QRCode.toDataURL(uri, { margin: 1, width: 220 });
      res.render('auth/2fa-setup', {
        title: 'Two-factor authentication',
        enabled: false,
        secret: secret.replace(/(.{4})/g, '$1 ').trim(),
        qr,
        required: config.mfaRequiredRoles.includes(u.role),
        error: req.query.err ? 'That code was not accepted. Check your phone clock and try again.' : null,
      });
    } catch (e) {
      nextFn(e);
    }
  });

  r.post('/account/2fa', auth, (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (u.totp_enabled || !u.totp_secret) return res.redirect(303, '/account/2fa');
    const matched = totp.verify(u.totp_secret, str(req.body.code, 10).replace(/\s/g, ''));
    if (matched == null) return res.redirect(303, '/account/2fa?err=1');
    db.prepare('UPDATE users SET totp_enabled = 1, totp_last_step = ? WHERE id = ?').run(matched, u.id);
    db.prepare('UPDATE sessions SET mfa_passed = 1 WHERE id_hash = ?').run(req.session.idHash);
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND id_hash != ?').run(u.id, req.session.idHash);
    audit(db, req, 'mfa.enabled');
    res.redirect(303, '/portal?ok=mfa');
  });

  r.post('/account/2fa/disable', auth, async (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (config.mfaRequiredRoles.includes(u.role)) {
      return res.status(403).render('error', { title: 'Not allowed', message: 'Two-factor authentication is mandatory for your role.' });
    }
    if (!(await verifyPasswordAsync(String(req.body.password || ''), u.password_hash)).ok) {
      return res.status(400).render('error', { title: 'Not changed', message: 'Password incorrect; two-factor authentication was not disabled.' });
    }
    db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL, totp_last_step = NULL WHERE id = ?').run(u.id);
    audit(db, req, 'mfa.disabled');
    res.redirect(303, '/portal?ok=saved');
  });

  return r;
};
