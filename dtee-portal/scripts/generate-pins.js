'use strict';
process.removeAllListeners('warning'); // hide Node's expected 'SQLite is experimental' notice
// Usage: npm run pins -- <count> [maxUses] > pins.csv   (prints serial,pin CSV once; store it securely)
const config = require('../src/config');
const { open, transaction } = require('../src/db');
const { loadSecrets } = require('../src/secrets');
const { generateBatch } = require('../src/services/pins');

const count = Number(process.argv[2]);
const maxUses = Number(process.argv[3] || 5);
if (!Number.isInteger(count) || count < 1) { console.error('Usage: npm run pins -- <count> [maxUses]'); process.exit(1); }
const db = open(config.dbPath);
const { batch, pins } = transaction(db, () => generateBatch(db, loadSecrets(config).pinPepper, { count, maxUses }));
db.prepare(`INSERT INTO audit_log (action, details) VALUES ('pins.generated_cli', ?)`).run(JSON.stringify({ batch, count }));
process.stdout.write(`serial,pin\n${pins.map((p) => `${p.serial},${p.pin}`).join('\n')}\n`);
console.error(`Batch ${batch}: ${count} PINs generated.`);
