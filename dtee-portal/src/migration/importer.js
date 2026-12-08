'use strict';
/**
 * Legacy portal → new portal importer.
 *
 * Reads CSV exports of the old system, maps their columns via a mapping file,
 * validates everything up front, then imports in ONE transaction (all-or-nothing).
 *
 *   - Idempotent: rows are matched by legacy IDs / natural keys, so re-running
 *     updates instead of duplicating (safe to run a final "delta" at cut-over).
 *   - Dry run: performs the full import inside a transaction and rolls it back,
 *     reporting exactly what would happen.
 *   - Verification: after import, counts and money totals are compared against
 *     the source; any mismatch aborts and rolls back.
 *   - Passwords: legacy hashes are converted to safe forms (see security/password.js);
 *     users without one get a random temporary password and must change it.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { parse } = require('csv-parse/sync');
const { transaction } = require('../db');
const { importLegacy, hashPassword, generateTempPassword } = require('../security/password');
const { computeScore, computeSchemeScore } = require('../services/results');
const appConfig = require('../config');

const ENTITIES = ['classes', 'subjects', 'parents', 'staff', 'students', 'results', 'fees'];

const DEFAULT_VALUE_MAPS = {
  term: {
    '1': 'First Term', first: 'First Term', '1st': 'First Term', 'first term': 'First Term', 'term 1': 'First Term',
    '2': 'Second Term', second: 'Second Term', '2nd': 'Second Term', 'second term': 'Second Term', 'term 2': 'Second Term',
    '3': 'Third Term', third: 'Third Term', '3rd': 'Third Term', 'third term': 'Third Term', 'term 3': 'Third Term',
  },
  gender: { m: 'M', male: 'M', boy: 'M', f: 'F', female: 'F', girl: 'F' },
  status: { active: 'active', current: 'active', graduated: 'graduated', alumni: 'graduated', withdrawn: 'withdrawn', left: 'withdrawn', inactive: 'withdrawn' },
  role: { teacher: 'staff', staff: 'staff', bursar: 'bursar', accountant: 'bursar', admin: 'admin', administrator: 'admin' },
};

class DryRunRollback extends Error {}

function readSource(dir, mapping) {
  const data = {};
  const hash = crypto.createHash('sha256');
  for (const entity of ENTITIES) {
    const spec = mapping.files?.[entity];
    if (!spec) continue;
    const file = path.resolve(dir, spec.file);
    if (!file.startsWith(path.resolve(dir) + path.sep)) throw new Error(`${entity}: file must be inside the source directory`);
    if (!fs.existsSync(file)) throw new Error(`${entity}: file not found: ${spec.file}`);
    const raw = fs.readFileSync(file);
    hash.update(entity).update(raw);
    const rows = parse(raw, {
      columns: (header) => header.map((h) => String(h).replace(/^﻿/, '').trim()),
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_column_count: true,
      delimiter: spec.delimiter || ',',
    });
    data[entity] = rows.map((row, i) => ({ line: i + 2, row: mapRow(row, spec.columns || {}) }));
  }
  return { data, checksum: hash.digest('hex') };
}

/** Picks canonical fields from a raw CSV row using the column map (canonical -> legacy column). */
function mapRow(row, columns) {
  const out = Object.create(null);
  for (const [canonical, legacy] of Object.entries(columns)) {
    const names = Array.isArray(legacy) ? legacy : [legacy];
    for (const n of names) {
      if (Object.hasOwn(row, n) && row[n] !== '') { out[canonical] = row[n]; break; }
    }
  }
  return out;
}

function makeNormaliser(mapping) {
  const maps = {};
  for (const k of new Set([...Object.keys(DEFAULT_VALUE_MAPS), ...Object.keys(mapping.valueMaps || {})])) {
    maps[k] = Object.create(null);
    for (const [a, b] of Object.entries(DEFAULT_VALUE_MAPS[k] || {})) maps[k][a.toLowerCase()] = b;
    for (const [a, b] of Object.entries(mapping.valueMaps?.[k] || {})) maps[k][String(a).toLowerCase()] = b;
  }
  return (kind, v) => {
    if (v == null || v === '') return v;
    const s = String(v).trim();
    const m = maps[kind];
    return m && Object.hasOwn(m, s.toLowerCase()) ? m[s.toLowerCase()] : s;
  };
}

const money = (v) => {
  if (v == null || v === '') return null;
  const n = Number(String(v).replace(/[₦,\s]/g, '').replace(/^NGN/i, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
};

function normDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s); // Nigerian format: DD/MM/YYYY
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return undefined; // unparseable
}

/** Full import. Returns a report; throws only on configuration errors. */
function runImport(db, { sourceDir, mapping, dryRun = true, allowPartial = false, createStudentLogins = true, credentialsFile = null }) {
  const norm = makeNormaliser(mapping);
  const defaultScheme = mapping.defaults?.password_scheme || 'plain';
  // Users who keep their legacy password are still asked to choose a new one after signing in.
  const forceChange = mapping.defaults?.force_password_change !== false;
  const { data, checksum } = readSource(sourceDir, mapping);
  const report = {
    source: path.resolve(sourceDir),
    checksum,
    dryRun,
    startedAt: new Date().toISOString(),
    read: {},
    inserted: {},
    updated: {},
    skipped: {},
    created: { classes: [], subjects: [], sessions: [] },
    errors: [],
    warnings: [],
    verification: [],
    credentialsIssued: 0,
  };
  for (const e of [...ENTITIES, 'inline_parents', 'student_logins']) {
    report.read[e] = data[e]?.length || 0;
    report.inserted[e] = 0;
    report.updated[e] = 0;
    report.skipped[e] = 0;
  }
  const err = (entity, line, msg) => report.errors.push({ entity, line, message: msg });
  const credentials = [];
  // Records actually written, for post-import reconciliation.
  const written = { students: [], parents: [], staff: [], results: [] };

  // ---------- validation pass (no writes) ----------
  const valid = {};
  const seen = (entity, key, line) => {
    valid[`_seen_${entity}`] ??= new Map();
    const m = valid[`_seen_${entity}`];
    if (m.has(key)) { err(entity, line, `duplicate of line ${m.get(key)} (${key})`); return true; }
    m.set(key, line);
    return false;
  };

  valid.classes = (data.classes || []).filter(({ line, row }) => {
    row.name = norm('class', row.name);
    if (!row.name) return err('classes', line, 'missing class name'), false;
    return !seen('classes', row.name.toLowerCase(), line);
  });
  valid.subjects = (data.subjects || []).filter(({ line, row }) => {
    row.name = norm('subject', row.name);
    if (!row.name) return err('subjects', line, 'missing subject name'), false;
    return !seen('subjects', row.name.toLowerCase(), line);
  });
  const userRow = (entity) => ({ line, row }) => {
    row.username = row.username || row.email || row.phone;
    if (!row.legacy_id) return err(entity, line, 'missing legacy_id'), false;
    if (!row.username || !/^[A-Za-z0-9._@+-]{3,60}$/.test(row.username)) return err(entity, line, `invalid or missing username "${row.username || ''}"`), false;
    if (!row.full_name) return err(entity, line, 'missing full_name'), false;
    if (entity === 'staff') {
      row.role = norm('role', row.role || 'staff');
      if (!['staff', 'bursar', 'admin'].includes(row.role)) return err(entity, line, `unknown role "${row.role}"`), false;
    }
    if (row.password) {
      try { row._hash = importLegacy(row.password, row.password_scheme || defaultScheme); } catch (e) { return err(entity, line, e.message), false; }
    }
    if (seen(entity, row.legacy_id, line)) return false;
    return !seen('username', row.username.toLowerCase(), line);
  };
  valid.parents = (data.parents || []).filter(userRow('parents'));
  valid.staff = (data.staff || []).filter(userRow('staff'));

  valid.students = (data.students || []).filter(({ line, row }) => {
    if (!row.admission_no) return err('students', line, 'missing admission_no'), false;
    row.legacy_id = row.legacy_id || row.admission_no;
    if (!row.first_name || !row.last_name) {
      if (row.full_name) {
        const parts = row.full_name.trim().split(/\s+/);
        row.last_name = row.last_name || parts.shift();
        row.first_name = row.first_name || parts.shift() || '';
        row.other_names = row.other_names || parts.join(' ') || null;
      }
      if (!row.first_name || !row.last_name) return err('students', line, 'missing first_name/last_name'), false;
    }
    row.gender = norm('gender', row.gender) || null;
    if (row.gender && !['M', 'F'].includes(row.gender)) return err('students', line, `unknown gender "${row.gender}"`), false;
    row.status = norm('status', row.status || 'active');
    if (!['active', 'graduated', 'withdrawn'].includes(row.status)) return err('students', line, `unknown status "${row.status}"`), false;
    row.class = norm('class', row.class) || null;
    const d = normDate(row.date_of_birth);
    if (d === undefined) return err('students', line, `unrecognised date_of_birth "${row.date_of_birth}"`), false;
    row.date_of_birth = d;
    if (row.password) {
      try { row._hash = importLegacy(row.password, row.password_scheme || defaultScheme); } catch (e) { return err('students', line, e.message), false; }
    }
    if (seen('students_adm', row.admission_no.toLowerCase(), line)) return false;
    return !seen('students', row.legacy_id, line);
  });

  const termOf = (row) => ({ session: String(row.session || '').trim().replace(/\s*-\s*/, '/'), term: norm('term', row.term) });
  valid.results = (data.results || []).filter(({ line, row }) => {
    const studentKey = row.student_legacy_id || row.admission_no;
    if (!studentKey) return err('results', line, 'missing student reference'), false;
    row.subject = norm('subject', row.subject);
    if (!row.subject) return err('results', line, 'missing subject'), false;
    const t = termOf(row);
    if (!/^\d{4}\/\d{4}$/.test(t.session)) return err('results', line, `invalid session "${row.session}" (expected 2024/2025)`), false;
    if (!['First Term', 'Second Term', 'Third Term'].includes(t.term)) return err('results', line, `invalid term "${row.term}"`), false;
    row._term = t;
    // Score format: per row, else the mapping's default; a mapping with custom scoreLimits keeps those limits.
    row._scheme = row.score_scheme || mapping.defaults?.score_scheme || appConfig.defaultScoreScheme;
    if (!Object.hasOwn(appConfig.scoreSchemes, row._scheme)) return err('results', line, `unknown score format "${row._scheme}" (use 20-20-60 or 40-60)`), false;
    const sc = mapping.scoreLimits
      ? computeScore(row, { grading: mapping.grading || appConfig.grading, scoreLimits: mapping.scoreLimits })
      : computeSchemeScore(row, row._scheme, { ...appConfig, grading: mapping.grading || appConfig.grading });
    if (sc.error) return err('results', line, sc.error), false;
    if (sc.empty) return err('results', line, 'no scores on row'), false;
    row._score = sc.row;
    return !seen('results', `${studentKey}|${row.subject.toLowerCase()}|${t.session}|${t.term}`, line);
  });

  valid.fees = (data.fees || []).filter(({ line, row }) => {
    if (!row.legacy_id) return err('fees', line, 'missing legacy_id'), false;
    if (!(row.student_legacy_id || row.admission_no)) return err('fees', line, 'missing student reference'), false;
    row._amount = money(row.amount);
    row._paid = money(row.paid) || 0;
    if (!Number.isSafeInteger(row._amount) || row._amount < 0) return err('fees', line, `invalid amount "${row.amount}"`), false;
    if (!Number.isSafeInteger(row._paid) || row._paid < 0) return err('fees', line, `invalid paid "${row.paid}"`), false;
    if (row.session || row.term) {
      const t = termOf(row);
      if (!/^\d{4}\/\d{4}$/.test(t.session) || !['First Term', 'Second Term', 'Third Term'].includes(t.term)) return err('fees', line, 'invalid session/term'), false;
      row._term = t;
    }
    return !seen('fees', row.legacy_id, line);
  });

  for (const e of ENTITIES) report.skipped[e] = (data[e]?.length || 0) - (valid[e]?.length || 0);

  if (report.errors.length && !allowPartial) {
    report.status = 'rejected';
    report.finishedAt = new Date().toISOString();
    return report;
  }

  // ---------- write pass (single transaction) ----------
  const q = {
    classByName: db.prepare('SELECT id FROM classes WHERE name = ?'),
    subjectByName: db.prepare('SELECT id FROM subjects WHERE name = ?'),
    userByLegacy: db.prepare('SELECT * FROM users WHERE role = ? AND legacy_id = ?'),
    userByUsername: db.prepare('SELECT * FROM users WHERE username = ?'),
    studentByLegacy: db.prepare('SELECT * FROM students WHERE legacy_id = ?'),
    studentByAdm: db.prepare('SELECT * FROM students WHERE admission_no = ?'),
  };

  const ensure = (kind, name) => {
    if (!name) return null;
    if (kind === 'class') {
      const r = q.classByName.get(name);
      if (r) return r.id;
      report.created.classes.push(name);
      return db.prepare('INSERT INTO classes (name) VALUES (?)').run(name).lastInsertRowid;
    }
    const r = q.subjectByName.get(name);
    if (r) return r.id;
    report.created.subjects.push(name);
    return db.prepare('INSERT INTO subjects (name) VALUES (?)').run(name).lastInsertRowid;
  };
  const termCache = new Map();
  const ensureTerm = ({ session, term }) => {
    const key = `${session}|${term}`;
    if (termCache.has(key)) return termCache.get(key);
    let s = db.prepare('SELECT id FROM academic_sessions WHERE name = ?').get(session);
    if (!s) {
      const id = db.prepare('INSERT INTO academic_sessions (name) VALUES (?)').run(session).lastInsertRowid;
      for (const t of ['First Term', 'Second Term', 'Third Term']) db.prepare('INSERT INTO terms (session_id, name) VALUES (?,?)').run(id, t);
      report.created.sessions.push(session);
      s = { id };
    }
    const id = db.prepare('SELECT id FROM terms WHERE session_id = ? AND name = ?').get(s.id, term).id;
    termCache.set(key, id);
    return id;
  };

  /** Upserts a user by (role, legacy_id). Existing passwords are never overwritten (users may have changed them). */
  const upsertUser = (entity, role, row) => {
    const existing = q.userByLegacy.get(role, row.legacy_id);
    if (existing) {
      const clash = q.userByUsername.get(row.username);
      if (clash && clash.id !== existing.id) throw new RowError(entity, row, `username "${row.username}" already used by another account`);
      db.prepare('UPDATE users SET username = ?, full_name = ?, email = COALESCE(?, email) WHERE id = ?')
        .run(row.username, row.full_name, row.email || null, existing.id);
      report.updated[entity]++;
      return existing.id;
    }
    if (q.userByUsername.get(row.username)) throw new RowError(entity, row, `username "${row.username}" already exists`);
    let hash = row._hash || null;
    let must = forceChange ? 1 : 0;
    if (!hash) {
      const temp = generateTempPassword();
      hash = hashPassword(temp);
      must = 1;
      credentials.push({ role, username: row.username, name: row.full_name, temp });
    }
    const id = db.prepare('INSERT INTO users (username, full_name, email, role, password_hash, must_change_password, legacy_id) VALUES (?,?,?,?,?,?,?)')
      .run(row.username, row.full_name, row.email || null, role, hash, must, row.legacy_id).lastInsertRowid;
    report.inserted[entity]++;
    return id;
  };

  const guarded = (entity, items, fn) => {
    for (const item of items) {
      try {
        transaction(db, () => fn(item.row, item.line));
      } catch (e) {
        if (!(e instanceof RowError)) throw e;
        err(entity, item.line, e.message);
        report.skipped[entity]++;
      }
    }
  };

  try {
    transaction(db, () => {
      guarded('classes', valid.classes, (row) => {
        const ex = q.classByName.get(row.name);
        if (ex) { db.prepare('UPDATE classes SET section = COALESCE(?, section) WHERE id = ?').run(row.section || null, ex.id); report.updated.classes++; }
        else { db.prepare('INSERT INTO classes (name, section) VALUES (?,?)').run(row.name, row.section || null); report.inserted.classes++; }
      });
      guarded('subjects', valid.subjects, (row) => {
        const ex = q.subjectByName.get(row.name);
        if (ex) { db.prepare('UPDATE subjects SET code = COALESCE(?, code) WHERE id = ?').run(row.code || null, ex.id); report.updated.subjects++; }
        else { db.prepare('INSERT INTO subjects (name, code) VALUES (?,?)').run(row.name, row.code || null); report.inserted.subjects++; }
      });
      guarded('parents', valid.parents, (row) => written.parents.push({ legacyId: row.legacy_id, id: upsertUser('parents', 'parent', row) }));
      guarded('staff', valid.staff, (row) => {
        const id = upsertUser('staff', row.role, row);
        written.staff.push({ legacyId: row.legacy_id, id, role: row.role });
        for (const c of String(row.classes || '').split(/[;|]/).map((s) => norm('class', s.trim())).filter(Boolean)) {
          db.prepare('INSERT OR IGNORE INTO class_teachers (user_id, class_id) VALUES (?,?)').run(id, ensure('class', c));
        }
      });

      guarded('students', valid.students, (row) => {
        let parentId = null;
        if (row.parent_legacy_id) {
          const p = q.userByLegacy.get('parent', row.parent_legacy_id);
          if (!p) throw new RowError('students', row, `parent_legacy_id "${row.parent_legacy_id}" not found`);
          parentId = p.id;
        } else if (row.parent_phone || row.parent_email) {
          // Flat exports: parent details inline on the student row; one parent account per phone/email.
          const uname = String(row.parent_phone || row.parent_email).replace(/\s+/g, '');
          const p = q.userByUsername.get(uname);
          if (p && p.role !== 'parent') throw new RowError('students', row, `parent username "${uname}" belongs to a ${p.role} account`);
          parentId = p ? p.id : upsertUser('inline_parents', 'parent', { legacy_id: `inline:${uname}`, username: uname, full_name: row.parent_name || `Parent of ${row.first_name} ${row.last_name}`, email: row.parent_email });
        }
        const classId = ensure('class', row.class);
        const ex = q.studentByLegacy.get(row.legacy_id);
        const admClash = q.studentByAdm.get(row.admission_no);
        if (admClash && (!ex || admClash.id !== ex.id)) throw new RowError('students', row, `admission_no "${row.admission_no}" already used by another student`);
        if (ex) {
          db.prepare(`UPDATE students SET admission_no=?, first_name=?, last_name=?, other_names=?, gender=?, date_of_birth=?, class_id=?,
                      parent_user_id=COALESCE(?, parent_user_id), status=? WHERE id=?`)
            .run(row.admission_no, row.first_name, row.last_name, row.other_names || null, row.gender, row.date_of_birth, classId, parentId, row.status, ex.id);
          report.updated.students++;
          written.students.push(row.legacy_id);
          return;
        }
        let userId = null;
        if (createStudentLogins || row._hash) {
          userId = upsertUser('student_logins', 'student', { legacy_id: row.legacy_id, username: row.admission_no, full_name: `${row.first_name} ${row.last_name}`, _hash: row._hash });
        }
        db.prepare(`INSERT INTO students (user_id, admission_no, first_name, last_name, other_names, gender, date_of_birth, class_id, parent_user_id, status, legacy_id)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
          .run(userId, row.admission_no, row.first_name, row.last_name, row.other_names || null, row.gender, row.date_of_birth, classId, parentId, row.status, row.legacy_id);
        report.inserted.students++;
        written.students.push(row.legacy_id);
      });

      const findStudent = (row) => (row.student_legacy_id ? q.studentByLegacy.get(row.student_legacy_id) : q.studentByAdm.get(row.admission_no));

      const upsertResult = db.prepare(
        `INSERT INTO results (student_id, subject_id, term_id, ca1, ca2, exam, total, grade, remark, scheme)
         VALUES (?,?,?,?,?,?,?,?,?,?)
         ON CONFLICT (student_id, subject_id, term_id) DO UPDATE SET ca1=excluded.ca1, ca2=excluded.ca2, exam=excluded.exam,
           total=excluded.total, grade=excluded.grade, remark=excluded.remark, scheme=excluded.scheme, updated_at=unixepoch()`
      );
      guarded('results', valid.results, (row) => {
        const st = findStudent(row);
        if (!st) throw new RowError('results', row, `student "${row.student_legacy_id || row.admission_no}" not found`);
        const subjectId = ensure('subject', row.subject);
        const termId = ensureTerm(row._term);
        const existed = db.prepare('SELECT 1 FROM results WHERE student_id=? AND subject_id=? AND term_id=?').get(st.id, subjectId, termId);
        const s = row._score;
        upsertResult.run(st.id, subjectId, termId, s.ca1, s.ca2, s.exam, s.total, s.grade, s.remark, row._scheme);
        report[existed ? 'updated' : 'inserted'].results++;
        written.results.push({ studentId: st.id, subjectId, termId, total: s.total });
      });

      guarded('fees', valid.fees, (row) => {
        const st = findStudent(row);
        if (!st) throw new RowError('fees', row, `student "${row.student_legacy_id || row.admission_no}" not found`);
        const termId = row._term ? ensureTerm(row._term) : null;
        const description = row.description || 'School fees (migrated)';
        const ex = db.prepare('SELECT id FROM invoices WHERE legacy_id = ?').get(row.legacy_id);
        let invoiceId;
        if (ex) {
          db.prepare('UPDATE invoices SET student_id=?, term_id=?, description=?, amount_kobo=? WHERE id=?').run(st.id, termId, description, row._amount, ex.id);
          invoiceId = ex.id;
          report.updated.fees++;
        } else {
          invoiceId = db.prepare('INSERT INTO invoices (student_id, term_id, description, amount_kobo, legacy_id) VALUES (?,?,?,?,?)')
            .run(st.id, termId, description, row._amount, row.legacy_id).lastInsertRowid;
          report.inserted.fees++;
        }
        // One consolidated migrated payment per legacy fee row, keyed for idempotency.
        const ref = `LEGACY-${row.legacy_id}`;
        db.prepare('DELETE FROM payments WHERE reference = ?').run(ref);
        if (row._paid > 0) {
          const paidAt = normDate(row.paid_at);
          db.prepare('INSERT INTO payments (invoice_id, amount_kobo, method, reference, paid_at) VALUES (?,?,?,?,?)')
            .run(invoiceId, row._paid, String(row.payment_method || 'legacy').slice(0, 20), ref,
              paidAt ? Math.floor(Date.parse(`${paidAt}T12:00:00Z`) / 1000) : Math.floor(Date.now() / 1000));
        }
      });

      verify(db, valid, report, written);
      const failed = report.verification.filter((v) => !v.ok);
      if (failed.length) throw new Error(`Verification failed: ${failed.map((f) => f.check).join(', ')}`);
      if (dryRun) throw new DryRunRollback();
    });
    report.status = 'committed';
  } catch (e) {
    if (e instanceof DryRunRollback) report.status = 'dry-run-ok';
    else { report.status = 'failed'; report.failure = e.message; }
  }

  report.credentialsIssued = credentials.length;
  if (credentials.length && report.status === 'committed' && credentialsFile) {
    writeCredentials(credentialsFile, credentials);
    report.credentialsFile = credentialsFile;
  }
  report.finishedAt = new Date().toISOString();
  db.prepare('INSERT INTO migration_runs (started_at, finished_at, source, source_checksum, dry_run, status, stats) VALUES (?,?,?,?,?,?,?)').run(
    Math.floor(Date.parse(report.startedAt) / 1000), Math.floor(Date.now() / 1000), report.source, checksum, dryRun ? 1 : 0, report.status,
    JSON.stringify({ read: report.read, inserted: report.inserted, updated: report.updated, skipped: report.skipped, errors: report.errors.length })
  );
  return report;
}

class RowError extends Error {
  constructor(entity, row, message) { super(message); this.entity = entity; }
}

/**
 * Post-import reconciliation, run inside the transaction: every record reported as
 * written is read back from the database and compared with the source values.
 */
function verify(db, valid, report, written) {
  const check = (name, expected, actual) => report.verification.push({ check: name, expected, actual, ok: expected === actual });
  const done = (entity) => report.inserted[entity] + report.updated[entity];

  if (valid.students.length) {
    const found = written.students.filter((id) => db.prepare('SELECT 1 FROM students WHERE legacy_id = ?').get(id)).length;
    check('students read back', done('students'), found);
  }
  for (const [entity, role] of [['parents', 'parent']]) {
    if (!valid[entity].length) continue;
    const found = written[entity].filter((w) => db.prepare('SELECT 1 FROM users WHERE id = ? AND role = ? AND legacy_id = ?').get(w.id, role, w.legacyId)).length;
    check(`${entity} read back`, done(entity), found);
  }
  if (valid.staff.length) {
    const found = written.staff.filter((w) => db.prepare('SELECT 1 FROM users WHERE id = ? AND role = ? AND legacy_id = ?').get(w.id, w.role, w.legacyId)).length;
    check('staff read back', done('staff'), found);
  }
  if (valid.results.length) {
    const stmt = db.prepare('SELECT total FROM results WHERE student_id = ? AND subject_id = ? AND term_id = ?');
    const matching = written.results.filter((w) => stmt.get(w.studentId, w.subjectId, w.termId)?.total === w.total).length;
    check('results read back with same totals', done('results'), matching);
  }
  if (valid.fees.length) {
    const ok = valid.fees.filter((f) => db.prepare('SELECT 1 FROM invoices WHERE legacy_id = ?').get(f.row.legacy_id));
    check('fee rows read back', done('fees'), ok.length);
    let dbBilled = 0, dbPaid = 0;
    for (const f of ok) {
      dbBilled += db.prepare('SELECT amount_kobo FROM invoices WHERE legacy_id = ?').get(f.row.legacy_id).amount_kobo;
      dbPaid += db.prepare('SELECT COALESCE(SUM(amount_kobo),0) AS s FROM payments WHERE reference = ?').get(`LEGACY-${f.row.legacy_id}`).s;
    }
    check('fees billed total (kobo)', ok.reduce((a, f) => a + f.row._amount, 0), dbBilled);
    check('fees paid total (kobo)', ok.reduce((a, f) => a + f.row._paid, 0), dbPaid);
  }
}

function writeCredentials(file, rows) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const body = ['role,username,name,temporary_password', ...rows.map((r) => [r.role, r.username, r.name, r.temp].map(esc).join(','))].join('\n');
  fs.writeFileSync(file, `${body}\n`, { mode: 0o600 });
}

module.exports = { runImport, readSource, mapRow, normDate, money, ENTITIES };
