'use strict';
/**
 * Fixed-window rate limiter backed by SQLite, so the count is shared by every app process
 * (cPanel's Passenger can run several). Each hit is one atomic UPSERT.
 */
const now = () => Math.floor(Date.now() / 1000);

/** Client address used for limits and audit; falls back when behind a Unix-socket proxy. */
function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

/** Counts one hit for key; returns { allowed, retryAfter }. */
function hit(db, key, { windowSec, max }) {
  const t = now();
  const row = db.prepare(
    `INSERT INTO rate_limits (key, reset_at, count) VALUES (?, ?, 1)
     ON CONFLICT (key) DO UPDATE SET
       count    = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
       reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
     RETURNING count, reset_at`
  ).get(key, t + windowSec, t, t, t + windowSec);
  return { allowed: row.count <= max, retryAfter: Math.max(1, row.reset_at - t) };
}

/** True when key has already used up its allowance (does not count a hit). */
function isBlocked(db, key, { max }) {
  const row = db.prepare('SELECT count FROM rate_limits WHERE key = ? AND reset_at > ?').get(key, now());
  return !!row && row.count >= max;
}

/** Express middleware limiting by client IP (plus optional extra key). */
function rateLimit(db, name, limit, { key = () => '', message = 'Too many attempts. Please wait and try again.' } = {}) {
  return (req, res, next) => {
    const r = hit(db, `${name}|${clientIp(req)}|${key(req)}`, limit);
    if (!r.allowed) {
      res.set('Retry-After', String(r.retryAfter));
      return res.status(429).render('error', { title: 'Slow down', message });
    }
    next();
  };
}

function purgeRateLimits(db) {
  db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now());
}

module.exports = { rateLimit, hit, isBlocked, clientIp, purgeRateLimits };
