'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { latestBackup, backupDir } = require('../backup');
const { clientIp } = require('../security/ratelimit');

const mode = (f) => { try { return fs.statSync(f).mode & 0o777; } catch { return null; } };

/** Installation health checks shown to admins at /admin/system. */
function systemCheck(db, config, req) {
  const checks = [];
  const add = (area, ok, value, advice) => checks.push({ area, status: ok === true ? 'ok' : ok === false ? 'fail' : 'warn', value: String(value ?? ''), advice: ok === true ? '' : advice });

  const [maj, min] = process.versions.node.split('.').map(Number);
  add('Node.js version', maj > 22 || (maj === 22 && min >= 13), process.versions.node, 'Select Node.js 22 or 24 in cPanel → Setup Node.js App.');
  add('Mode', config.isProd ? true : null, process.env.NODE_ENV || 'development', 'Set NODE_ENV=production on the live site.');

  const seen = `${req.protocol}://${req.get('host')}`;
  add('HTTPS', req.secure ? true : false, req.secure ? 'This request arrived over HTTPS' : `This request arrived as ${seen}`,
    'Install SSL (cPanel → SSL/TLS Status → Run AutoSSL), turn on Domains → Force HTTPS Redirect, and check TRUST_PROXY.');
  add('PUBLIC_ORIGIN', config.publicOrigin && config.publicOrigin === seen ? true : config.publicOrigin ? null : false,
    config.publicOrigin || '(not set)', `Set PUBLIC_ORIGIN to exactly ${seen.replace(/^http:/, 'https:')} (forms are refused from any other address).`);
  if (config.testMode) {
    add('Test mode', false, 'ALLOW_INSECURE_HTTP=true (plain HTTP, local network only)',
      'Before going live: remove ALLOW_INSECURE_HTTP, set PUBLIC_ORIGIN to the https:// address and COOKIE_SECURE=true (on your own server: re-run the installer with --https proxy). Change any passwords typed while testing.');
  }
  add('Secure cookies', config.cookieSecure, config.cookieSecure ? 'on' : 'off', 'Set COOKIE_SECURE=true (the default in production).');

  const ip = clientIp(req);
  const peer = String(req.socket?.remoteAddress || '').replace(/^::ffff:/, '');
  const xff = req.get('x-forwarded-for');
  const loopbackish = !ip || ip === 'unknown' || /^(127\.|::1$|::ffff:127\.)/.test(ip);
  // A forwarded header arrived but was ignored: the proxy's own address is being used as the visitor's.
  const proxyNotTrusted = Boolean(xff) && ip.replace(/^::ffff:/, '') === peer;
  add('Visitor IP detection', loopbackish || proxyNotTrusted ? false : null,
    `${ip}  (connection from ${peer || 'unknown'}; X-Forwarded-For: ${xff || 'none'}; TRUST_PROXY=${config.trustProxySetting})`,
    proxyNotTrusted
      ? `Requests come through a proxy at ${peer}, but it is not trusted, so every visitor appears as the proxy. Set TRUST_PROXY=${peer} and restart.`
      : loopbackish
        ? 'Every visitor appears to come from the server itself, so per-IP limits would treat all users as one. Set TRUST_PROXY=local (default) or 1 and restart.'
        : 'Confirm this is your own public IP (search "what is my IP" on this device). If it is not, adjust TRUST_PROXY.');

  const dbReal = path.resolve(config.dbPath);
  add('Database location', !/public_html|www\//.test(dbReal), dbReal, 'Move the database outside public_html (set DB_PATH, e.g. /home/USER/dtee-data/portal.db).');
  add('Database file permissions', mode(dbReal) === 0o600 ? true : null, mode(dbReal) == null ? 'n/a' : (mode(dbReal)).toString(8), 'Set permissions to 600 in File Manager.');
  const secretsFile = path.join(path.dirname(dbReal), 'secrets.json');
  add('Secrets file', fs.existsSync(secretsFile) && mode(secretsFile) === 0o600 ? true : (process.env.CSRF_SECRET && process.env.PIN_PEPPER ? true : null),
    fs.existsSync(secretsFile) ? `${secretsFile} (${mode(secretsFile).toString(8)})` : 'provided by environment', 'secrets.json must exist with permissions 600, and be included in backups.');
  if (config.envFileLoaded) add('.env file permissions', mode(config.envFile) === 0o600 ? true : null, `${config.envFile} (${(mode(config.envFile) || 0).toString(8)})`, 'Set permissions on .env to 600.');

  const last = latestBackup(config);
  const ageH = last ? (Date.now() - last) / 3600000 : null;
  add('Backups', ageH != null && ageH < 30 ? true : false, last ? `latest ${new Date(last).toLocaleString('en-GB')} in ${backupDir(config)}` : `none found in ${backupDir(config)}`,
    'Add the daily cron job from CPANEL.md (cPanel → Cron Jobs) and download a copy off the server regularly.');

  const noMfa = db.prepare(`SELECT COUNT(*) AS n FROM users WHERE role IN ('admin','bursar') AND is_active = 1 AND totp_enabled = 0`).get().n;
  add('2FA on privileged accounts', noMfa === 0 ? true : null, `${noMfa} admin/bursar account(s) without 2FA`, 'These users will be required to enrol at next sign-in.');
  const placeholder = /edit config\/site\.json|example\.com|000 0000/i.test(JSON.stringify(config.school));
  add('School details', placeholder ? null : true, placeholder ? 'placeholder text in config/site.json' : 'set', 'Edit config/site.json with the real motto, address, phone and email, then restart.');
  return checks;
}

module.exports = { systemCheck };
