'use strict';
// Entry point. On cPanel set "Application startup file" to: src/server.js

// 1. Node.js version guard (before anything loads node:sqlite).
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(
    `DTEE portal needs Node.js 22.13 or newer (found ${process.versions.node}).\n` +
      'In cPanel → Setup Node.js App, edit the application and choose Node.js 22 or 24, then restart.'
  );
  process.exit(1);
}

// 2. Keep the log clean: Node marks its built-in SQLite as "experimental"; that notice is expected.
//    (Passenger cannot pass --disable-warning flags, so filter it here.)
process.removeAllListeners('warning');
process.on('warning', (w) => {
  if (w.name === 'ExperimentalWarning' && /SQLite/i.test(w.message)) return;
  console.warn(`${w.name}: ${w.message}`);
});

const config = require('./config');
const { open } = require('./db');
const { loadSecrets } = require('./secrets');
const { createApp } = require('./app');

// 3. Refuse unsafe production settings rather than run insecurely.
// Private addresses where plain HTTP is acceptable for a LAN test (never a public domain).
const PRIVATE_HOST = /^(localhost|127(\.\d+){3}|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2}|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])(\.\d+){2}|[a-z0-9-]+\.(lan|local|home\.arpa|internal))$/i;
if (config.isProd && config.testMode) {
  const m = /^http:\/\/([^/:]+)(:\d+)?$/.exec(config.publicOrigin);
  if (!m || !PRIVATE_HOST.test(m[1])) {
    console.error('Refusing to start: ALLOW_INSECURE_HTTP=true is only for testing on a local network.\n' +
      ` - PUBLIC_ORIGIN must be http://<private IP or .lan/.local name>[:port], e.g. http://192.168.1.50:3000 (got "${config.publicOrigin}")\n` +
      'To go live, remove ALLOW_INSECURE_HTTP and set PUBLIC_ORIGIN to the https:// address.');
    process.exit(1);
  }
  console.warn(`*** TEST MODE: plain HTTP at ${config.publicOrigin}. Use on your local network only; do not expose it to the internet. ***`);
} else if (config.isProd) {
  const problems = [];
  if (!/^https:\/\/[^/]+$/.test(config.publicOrigin)) problems.push('PUBLIC_ORIGIN must be set to the site URL, e.g. https://portal.example.com.ng (no trailing slash)');
  if (!config.cookieSecure) problems.push('COOKIE_SECURE must not be false in production (the site must use HTTPS)');
  if (problems.length) {
    console.error(`Refusing to start:\n - ${problems.join('\n - ')}\nSet these in ${config.envFile} or in cPanel → Setup Node.js App → Environment variables.`);
    process.exit(1);
  }
}

const db = open(config.dbPath);
const secrets = loadSecrets(config);
const app = createApp({ db, config, secrets });

// Under cPanel, Passenger intercepts listen() and supplies its own socket; PORT is for VPS/local use.
const onListen = () => {
  console.log(`${config.school.name} portal started (Node ${process.versions.node}, database ${config.dbPath})`);
};
const server = config.host ? app.listen(config.port, config.host, onListen) : app.listen(config.port, onListen);

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => server.close(() => { db.close(); process.exit(0); }));
}
