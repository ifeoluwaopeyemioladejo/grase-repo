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
if (config.isProd) {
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
