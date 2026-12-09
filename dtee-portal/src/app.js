'use strict';
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');

const { loadSession, purgeExpired } = require('./security/session');
const { purgeRateLimits } = require('./security/ratelimit');
const { csrf } = require('./security/csrf');
const { ordinal } = require('./services/results');

const FLASH = {
  saved: 'Changes saved.',
  created: 'Record created.',
  deleted: 'Record removed.',
  password: 'Your password has been changed.',
  mfa: 'Two-factor authentication is now enabled.',
  payment: 'Payment recorded.',
  logout: 'You have been signed out.',
  unlocked: 'Account unlocked.',
};

function parseCookies(header) {
  const out = Object.create(null);
  if (!header) return out;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k || k in out) continue;
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* ignore malformed */ }
  }
  return out;
}

function createApp({ db, config, secrets }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('view engine', 'ejs');
  app.set('views', path.join(config.root, 'views'));

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'"],
          'style-src': ["'self'"],
          'img-src': ["'self'", 'data:'],
          'form-action': ["'self'"],
          'frame-ancestors': ["'none'"],
          'object-src': ["'none'"],
          'base-uri': ["'none'"],
          'upgrade-insecure-requests': config.cookieSecure ? [] : null,
        },
      },
      strictTransportSecurity: config.cookieSecure ? { maxAge: 31536000, includeSubDomains: true } : false,
      referrerPolicy: { policy: 'same-origin' },
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use((req, res, next) => {
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    next();
  });

  app.use('/static', express.static(path.join(config.root, 'public'), { maxAge: config.isProd ? '7d' : 0, index: false }));
  app.use(express.urlencoded({ extended: false, limit: '200kb', parameterLimit: 5000 }));
  app.use((req, res, next) => {
    req.cookies = parseCookies(req.headers.cookie);
    next();
  });

  app.use(loadSession(db, config));
  app.use((req, res, next) => {
    // Never cache authenticated pages (shared/cyber-café computers are common).
    if (req.user) res.set('Cache-Control', 'no-store');
    res.locals.user = req.user;
    res.locals.school = config.school;
    res.locals.testMode = config.testMode;
    res.locals.path = req.path;
    // Only fixed, server-defined messages can be shown via ?ok= (no reflected text).
    res.locals.flash = Object.hasOwn(FLASH, String(req.query.ok)) ? FLASH[req.query.ok] : null;
    res.locals.ordinal = ordinal;
    res.locals.naira = (kobo) => `₦${(Number(kobo || 0) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    next();
  });

  app.use(csrf(config, secrets.csrfSecret));

  const ctx = { db, config, secrets };
  app.use(require('./routes/public')(ctx));
  app.use(require('./routes/auth')(ctx));
  app.use('/portal', require('./routes/portal')(ctx));
  app.use('/admin', require('./routes/admin')(ctx));

  app.use((req, res) => res.status(404).render('error', { title: 'Not found', message: 'The page you requested does not exist.' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // Errors thrown before the locals middleware ran still need a renderable layout.
    Object.assign(res.locals, { testMode: config.testMode, school: config.school, path: req.path, flash: null, csrfToken: res.locals.csrfToken || '' }, { user: res.locals.user || null });
    if (err.type === 'entity.too.large') return res.status(413).render('error', { title: 'Too large', message: 'The submitted form is too large.' });
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Something went wrong. The error has been logged.' });
  });

  const purge = setInterval(() => { purgeExpired(db, config); purgeRateLimits(db); }, 10 * 60 * 1000);
  purge.unref();
  return app;
}

module.exports = { createApp };
