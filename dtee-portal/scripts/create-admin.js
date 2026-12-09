'use strict';
process.removeAllListeners('warning'); // hide Node's expected 'SQLite is experimental' notice
// Usage: npm run create-admin -- <username> "<Full Name>"
// Without Terminal (cPanel "Run JS script"): set ADMIN_USERNAME and ADMIN_NAME, run, then remove them.
// Prints a one-time temporary password; the admin must change it and enrol 2FA at first login.
const config = require('../src/config');
const { open } = require('../src/db');
const { hashPassword, generateTempPassword } = require('../src/security/password');

const [username = process.env.ADMIN_USERNAME, fullName = process.env.ADMIN_NAME] = process.argv.slice(2);
if (!username || !fullName || !/^[A-Za-z0-9._@-]{3,60}$/.test(username)) {
  console.error('Usage: npm run create-admin -- <username> "<Full Name>"');
  process.exit(1);
}
const db = open(config.dbPath);
const temp = generateTempPassword(14);
const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
if (existing) {
  db.prepare(`UPDATE users SET role='admin', password_hash=?, must_change_password=1, is_active=1, failed_attempts=0, locked_until=NULL WHERE id=?`)
    .run(hashPassword(temp), existing.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id);
} else {
  db.prepare(`INSERT INTO users (username, full_name, role, password_hash, must_change_password) VALUES (?,?,'admin',?,1)`)
    .run(username, fullName, hashPassword(temp));
}
db.prepare(`INSERT INTO audit_log (action, entity, entity_id, details) VALUES ('admin.cli_created','user',?,NULL)`).run(username);
console.log(`Admin "${username}" ready. Temporary password (shown once): ${temp}`);
console.log('Sign in, change the password, and enrol two-factor authentication.');
