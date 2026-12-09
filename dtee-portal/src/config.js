'use strict';
const path = require('node:path');
const fs = require('node:fs');

const root = path.resolve(__dirname, '..');

/**
 * Loads KEY=VALUE lines from <app root>/.env (or ENV_FILE) without overriding variables
 * already set. cPanel's Node.js screen makes many variables tedious to enter, so a
 * private .env file (mode 600) next to the app is the simplest way to configure it.
 */
function loadEnvFile(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return false; }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    else v = v.replace(/\s+#.*$/, '');
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
  return true;
}
const envFile = process.env.ENV_FILE || path.join(root, '.env');
const envFileLoaded = process.env.NODE_ENV === 'test' ? false : loadEnvFile(envFile);

const env = process.env;
const isProd = env.NODE_ENV === 'production';

/**
 * Which proxy hops to trust for the client IP:
 *  - "local" (production default): trust only the hop directly in front of the app when it is
 *    loopback or a Unix socket, i.e. cPanel's Passenger/Apache or an nginx on the same machine.
 *  - "false" / "true" / a number of hops / an Express trust string are also accepted.
 */
function parseTrustProxy(v) {
  if (v === undefined || v === '') return isProd ? localProxyOnly : false;
  if (v === 'local') return localProxyOnly;
  if (v === 'false') return false;
  if (v === 'true') return true;
  if (/^\d+$/.test(v)) return Number(v);
  return v;
}
function localProxyOnly(addr, i) {
  if (i > 0) return false;
  return !addr || addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

const site = loadJson(path.join(root, 'config', 'site.json'), {});

const config = {
  isProd,
  root,
  port: Number(env.PORT || 3000),
  // Address to listen on. Set HOST=127.0.0.1 when a reverse proxy or tunnel runs on the same machine.
  host: env.HOST || undefined,
  dbPath: env.DB_PATH || path.join(root, 'data', 'portal.db'),
  // In production the app must sit behind HTTPS (reverse proxy / cPanel SSL).
  cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProd,
  trustProxy: parseTrustProxy(env.TRUST_PROXY),
  trustProxySetting: env.TRUST_PROXY || (isProd ? 'local' : 'false'),
  envFile,
  envFileLoaded,
  backupDir: env.BACKUP_DIR || '',
  // Allowed origin for state-changing requests, e.g. https://portal.example.ng
  publicOrigin: env.PUBLIC_ORIGIN || '',
  // LAN test mode: plain HTTP on a private address, for trying the portal before it goes public.
  testMode: env.ALLOW_INSECURE_HTTP === 'true',
  session: {
    idleMinutes: Number(env.SESSION_IDLE_MINUTES || 30),
    absoluteHours: Number(env.SESSION_ABSOLUTE_HOURS || 12),
  },
  // Limits are stored in the database, so they hold across all app processes (Passenger may run several).
  rateLimits: {
    login: { windowSec: 15 * 60, max: Number(env.RATE_LOGIN_MAX || 20) },
    mfa: { windowSec: 15 * 60, max: Number(env.RATE_MFA_MAX || 10) },
    pinPerIp: { windowSec: 15 * 60, max: Number(env.RATE_PIN_IP_MAX || 10) },
    pinPerCard: { windowSec: 60 * 60, max: Number(env.RATE_PIN_CARD_MAX || 5) },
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
  // Score formats a teacher can choose for each class, subject and term.
  scoreSchemes: {
    '20-20-60': { label: 'CA 1 (20) + CA 2 (20) + Exam (60)', ca1: 20, ca2: 20, exam: 60 },
    '40-60': { label: 'CA (40) + Exam (60)', ca1: 40, ca2: 0, exam: 60 },
  },
  defaultScoreScheme: ['20-20-60', '40-60'].includes(site.defaultScoreScheme) ? site.defaultScoreScheme : '20-20-60',
};

module.exports = config;
