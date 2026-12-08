'use strict';
const path = require('node:path');
const fs = require('node:fs');

const env = process.env;
const isProd = env.NODE_ENV === 'production';
const root = path.resolve(__dirname, '..');

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

const site = loadJson(path.join(root, 'config', 'site.json'), {});

const config = {
  isProd,
  root,
  port: Number(env.PORT || 3000),
  dbPath: env.DB_PATH || path.join(root, 'data', 'portal.db'),
  // In production the app must sit behind HTTPS (reverse proxy / cPanel SSL).
  cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProd,
  trustProxy: env.TRUST_PROXY || (isProd ? 'loopback' : false),
  // Allowed origin for state-changing requests, e.g. https://portal.example.ng
  publicOrigin: env.PUBLIC_ORIGIN || '',
  session: {
    idleMinutes: Number(env.SESSION_IDLE_MINUTES || 30),
    absoluteHours: Number(env.SESSION_ABSOLUTE_HOURS || 12),
  },
  lockout: {
    maxFailures: Number(env.LOCKOUT_MAX_FAILURES || 5),
    baseMinutes: Number(env.LOCKOUT_BASE_MINUTES || 15),
  },
  // Roles that must enrol in two-factor authentication.
  mfaRequiredRoles: (env.MFA_REQUIRED_ROLES || 'admin,bursar').split(',').map((s) => s.trim()).filter(Boolean),
  school: {
    name: env.SCHOOL_NAME || site.name || 'DTEE Schools',
    shortName: env.SCHOOL_SHORT_NAME || site.shortName || 'DTEE',
    motto: site.motto || '',
    ...site,
  },
  // Default Nigerian secondary grading scale; edit to match school policy.
  grading: site.grading || [
    { min: 75, grade: 'A1', remark: 'Excellent' },
    { min: 70, grade: 'B2', remark: 'Very Good' },
    { min: 65, grade: 'B3', remark: 'Good' },
    { min: 60, grade: 'C4', remark: 'Credit' },
    { min: 55, grade: 'C5', remark: 'Credit' },
    { min: 50, grade: 'C6', remark: 'Credit' },
    { min: 45, grade: 'D7', remark: 'Pass' },
    { min: 40, grade: 'E8', remark: 'Pass' },
    { min: 0, grade: 'F9', remark: 'Fail' },
  ],
  scoreLimits: site.scoreLimits || { ca1: 20, ca2: 20, exam: 60 },
};

module.exports = config;
