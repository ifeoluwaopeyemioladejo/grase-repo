'use strict';
const config = require('./config');
const { open } = require('./db');
const { loadSecrets } = require('./secrets');
const { createApp } = require('./app');

const db = open(config.dbPath);
const secrets = loadSecrets(config);
const app = createApp({ db, config, secrets });

if (config.isProd && !config.cookieSecure) {
  console.warn('WARNING: COOKIE_SECURE is off in production. Serve the portal over HTTPS only.');
}

const server = app.listen(config.port, () => {
  console.log(`${config.school.name} portal listening on http://localhost:${config.port}`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => server.close(() => { db.close(); process.exit(0); }));
}
