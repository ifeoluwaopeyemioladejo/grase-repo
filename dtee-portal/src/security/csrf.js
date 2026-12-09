'use strict';
/**
 * CSRF protection, two independent layers:
 *  1. Origin/Referer check on every state-changing request.
 *  2. Double-submit token: random value in an HttpOnly cookie, HMAC-bound copy in each form.
 * Session cookies are also SameSite=Strict.
 */
const crypto = require('node:crypto');

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

function csrf(config, secret) {
  const cookie = config.cookieSecure ? '__Host-csrf' : 'csrf';
  const sign = (v) => crypto.createHmac('sha256', secret).update(v).digest('base64url');

  return (req, res, next) => {
    let raw = req.cookies?.[cookie];
    if (!raw || !/^[A-Za-z0-9_-]{43}$/.test(raw)) {
      raw = crypto.randomBytes(32).toString('base64url');
      res.cookie(cookie, raw, { httpOnly: true, secure: config.cookieSecure, sameSite: 'strict', path: '/' });
    }
    const expected = sign(raw);
    res.locals.csrfToken = expected;

    if (SAFE.has(req.method)) return next();

    const origin = req.get('origin') || (req.get('referer') ? safeOrigin(req.get('referer')) : null);
    const allowed = config.publicOrigin || `${req.protocol}://${req.get('host')}`;
    if (!origin || origin !== allowed) return reject(res, 'Request origin not allowed.');

    const sent = String(req.body?._csrf || req.get('x-csrf-token') || '');
    const a = Buffer.from(sent);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return reject(res, 'Invalid or expired form. Please reload and try again.');
    next();
  };
}

function safeOrigin(url) {
  try { return new URL(url).origin; } catch { return null; }
}

function reject(res, message) {
  res.status(403).render('error', { title: 'Forbidden', message });
}

module.exports = { csrf };
