'use strict';
/**
 * Server-side sessions. The browser only holds a random 256-bit token; the DB
 * stores its SHA-256 hash, so a leaked database cannot be used to hijack sessions.
 */
const crypto = require('node:crypto');
const { clientIp } = require('./ratelimit');

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Math.floor(Date.now() / 1000);

function cookieName(config) {
  // __Host- prefix forces Secure, Path=/ and no Domain: blocks subdomain cookie injection.
  return config.cookieSecure ? '__Host-sid' : 'sid';
}

function cookieOptions(config) {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    path: '/',
    maxAge: config.session.absoluteHours * 3600 * 1000,
  };
}

function createSession(db, config, res, user, req, { mfaPassed }) {
  const token = crypto.randomBytes(32).toString('base64url');
  const t = now();
  db.prepare(
    'INSERT INTO sessions (id_hash, user_id, mfa_passed, created_at, last_seen_at, ip, user_agent) VALUES (?,?,?,?,?,?,?)'
  ).run(sha256(token), user.id, mfaPassed ? 1 : 0, t, t, clientIp(req), String(req.get('user-agent') || '').slice(0, 200));
  res.cookie(cookieName(config), token, cookieOptions(config));
  return token;
}

function destroySession(db, config, req, res) {
  const token = req.cookies?.[cookieName(config)];
  if (token) db.prepare('DELETE FROM sessions WHERE id_hash = ?').run(sha256(token));
  res.clearCookie(cookieName(config), { ...cookieOptions(config), maxAge: undefined });
}

function destroyAllForUser(db, userId) {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

/** Middleware: loads req.user / req.session if the cookie maps to a live session. */
function loadSession(db, config) {
  const idle = config.session.idleMinutes * 60;
  const absolute = config.session.absoluteHours * 3600;
  return (req, res, next) => {
    req.user = null;
    req.session = null;
    const token = req.cookies?.[cookieName(config)];
    if (!token || token.length > 100) return next();
    const idHash = sha256(token);
    const row = db.prepare(
      `SELECT s.*, u.username, u.full_name, u.role, u.is_active, u.must_change_password, u.totp_enabled
         FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id_hash = ?`
    ).get(idHash);
    const t = now();
    if (!row || !row.is_active || t - row.last_seen_at > idle || t - row.created_at > absolute) {
      if (row) db.prepare('DELETE FROM sessions WHERE id_hash = ?').run(idHash);
      res.clearCookie(cookieName(config), { ...cookieOptions(config), maxAge: undefined });
      return next();
    }
    if (t - row.last_seen_at > 60) db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id_hash = ?').run(t, idHash);
    req.session = { idHash, mfaPassed: !!row.mfa_passed };
    req.user = {
      id: row.user_id,
      username: row.username,
      fullName: row.full_name,
      role: row.role,
      mustChangePassword: !!row.must_change_password,
      totpEnabled: !!row.totp_enabled,
    };
    next();
  };
}

function purgeExpired(db, config) {
  const t = now();
  db.prepare('DELETE FROM sessions WHERE last_seen_at < ? OR created_at < ?').run(
    t - config.session.idleMinutes * 60,
    t - config.session.absoluteHours * 3600
  );
}

module.exports = { createSession, destroySession, destroyAllForUser, loadSession, purgeExpired, cookieName, sha256 };
