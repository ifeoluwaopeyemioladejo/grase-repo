'use strict';
// Fixed-window in-memory rate limiter keyed by IP (+ optional key). Suitable for a single
// process; put the app behind one Node process or use the reverse proxy's limiter as well.

function rateLimit({ windowMs, max, key = () => '', message = 'Too many attempts. Please wait and try again.' }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const t = Date.now();
    for (const [k, v] of hits) if (v.reset <= t) hits.delete(k);
  }, windowMs);
  timer.unref();

  const mw = (req, res, next) => {
    const k = `${req.ip}|${key(req)}`;
    const t = Date.now();
    let entry = hits.get(k);
    if (!entry || entry.reset <= t) {
      entry = { count: 0, reset: t + windowMs };
      hits.set(k, entry);
    }
    entry.count++;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - t) / 1000)));
      return res.status(429).render('error', { title: 'Slow down', message });
    }
    next();
  };
  mw.reset = () => hits.clear();
  return mw;
}

module.exports = { rateLimit };
