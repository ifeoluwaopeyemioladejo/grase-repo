'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// Schema migrations are applied in order and recorded in schema_version.
const MIGRATIONS = [
  `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT COLLATE NOCASE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin','staff','bursar','student','parent')),
    password_hash TEXT,
    must_change_password INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    totp_secret TEXT,
    totp_enabled INTEGER NOT NULL DEFAULT 0,
    totp_last_step INTEGER,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER,
    legacy_id TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    last_login_at INTEGER,
    UNIQUE (role, legacy_id)
  );

  CREATE TABLE sessions (
    id_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mfa_passed INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,
    ip TEXT,
    user_agent TEXT
  );
  CREATE INDEX idx_sessions_user ON sessions(user_id);

  CREATE TABLE academic_sessions (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    is_current INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE terms (
    id INTEGER PRIMARY KEY,
    session_id INTEGER NOT NULL REFERENCES academic_sessions(id),
    name TEXT NOT NULL CHECK (name IN ('First Term','Second Term','Third Term')),
    is_current INTEGER NOT NULL DEFAULT 0,
    results_published INTEGER NOT NULL DEFAULT 0,
    UNIQUE (session_id, name)
  );

  CREATE TABLE classes (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    section TEXT
  );

  CREATE TABLE subjects (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    code TEXT
  );

  CREATE TABLE class_teachers (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, class_id)
  );

  CREATE TABLE students (
    id INTEGER PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    admission_no TEXT NOT NULL UNIQUE COLLATE NOCASE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    other_names TEXT,
    gender TEXT CHECK (gender IN ('M','F') OR gender IS NULL),
    date_of_birth TEXT,
    class_id INTEGER REFERENCES classes(id),
    parent_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','graduated','withdrawn')),
    legacy_id TEXT UNIQUE
  );
  CREATE INDEX idx_students_class ON students(class_id);
  CREATE INDEX idx_students_parent ON students(parent_user_id);

  CREATE TABLE results (
    id INTEGER PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    term_id INTEGER NOT NULL REFERENCES terms(id),
    ca1 REAL, ca2 REAL, exam REAL,
    total REAL NOT NULL,
    grade TEXT NOT NULL,
    remark TEXT,
    entered_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    UNIQUE (student_id, subject_id, term_id)
  );

  CREATE TABLE result_pins (
    id INTEGER PRIMARY KEY,
    serial TEXT NOT NULL UNIQUE,
    pin_hash TEXT NOT NULL,
    max_uses INTEGER NOT NULL DEFAULT 5,
    uses INTEGER NOT NULL DEFAULT 0,
    student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
    term_id INTEGER REFERENCES terms(id),
    batch TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    expires_at INTEGER
  );

  CREATE TABLE invoices (
    id INTEGER PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    term_id INTEGER REFERENCES terms(id),
    description TEXT NOT NULL,
    amount_kobo INTEGER NOT NULL CHECK (amount_kobo >= 0),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    legacy_id TEXT UNIQUE
  );

  CREATE TABLE payments (
    id INTEGER PRIMARY KEY,
    invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
    method TEXT NOT NULL,
    reference TEXT NOT NULL UNIQUE,
    recorded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    paid_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE announcements (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    audience TEXT NOT NULL DEFAULT 'public' CHECK (audience IN ('public','portal')),
    published_at INTEGER NOT NULL DEFAULT (unixepoch()),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE audit_log (
    id INTEGER PRIMARY KEY,
    at INTEGER NOT NULL DEFAULT (unixepoch()),
    user_id INTEGER,
    action TEXT NOT NULL,
    entity TEXT,
    entity_id TEXT,
    ip TEXT,
    details TEXT
  );
  CREATE INDEX idx_audit_at ON audit_log(at);

  CREATE TABLE migration_runs (
    id INTEGER PRIMARY KEY,
    started_at INTEGER NOT NULL,
    finished_at INTEGER,
    source TEXT NOT NULL,
    source_checksum TEXT NOT NULL,
    dry_run INTEGER NOT NULL,
    status TEXT NOT NULL,
    stats TEXT
  );
  `,
  // 2: shared rate-limit counters (correct even when the host runs several app processes).
  `
  CREATE TABLE rate_limits (
    key TEXT PRIMARY KEY,
    reset_at INTEGER NOT NULL,
    count INTEGER NOT NULL
  );
  `,
  // 3: score format chosen by the teacher per class/subject/term ('20-20-60' or '40-60').
  `
  ALTER TABLE results ADD COLUMN scheme TEXT NOT NULL DEFAULT '20-20-60';
  `,
];

function open(dbPath) {
  // Every file SQLite creates (database, -wal, -shm journals, backups) holds school data:
  // make them owner-only, which matters on shared hosting.
  process.umask(0o077);
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA secure_delete = ON;');
  db.exec('CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)');
  const row = db.prepare('SELECT MAX(version) AS v FROM schema_version').get();
  const current = row.v ?? 0;
  for (let i = current; i < MIGRATIONS.length; i++) {
    transaction(db, () => {
      db.exec(MIGRATIONS[i]);
      db.prepare('INSERT INTO schema_version (version) VALUES (?)').run(i + 1);
    });
  }
  if (dbPath !== ':memory:') {
    try { fs.chmodSync(dbPath, 0o600); } catch { /* best effort */ }
  }
  return db;
}

// Runs fn inside a transaction; rolls back on any error. Supports nesting via savepoints.
let depth = 0;
function transaction(db, fn) {
  const sp = `sp_${depth}`;
  db.exec(depth === 0 ? 'BEGIN IMMEDIATE' : `SAVEPOINT ${sp}`);
  depth++;
  try {
    const out = fn();
    depth--;
    db.exec(depth === 0 ? 'COMMIT' : `RELEASE ${sp}`);
    return out;
  } catch (err) {
    depth--;
    db.exec(depth === 0 ? 'ROLLBACK' : `ROLLBACK TO ${sp}; RELEASE ${sp}`);
    throw err;
  }
}

module.exports = { open, transaction };
