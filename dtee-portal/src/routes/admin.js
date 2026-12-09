'use strict';
const express = require('express');
const { requireAuth, requireRole, intId, str } = require('./guards');
const { audit } = require('../security/audit');
const { transaction } = require('../db');
const { hashPassword, generateTempPassword } = require('../security/password');
const { destroyAllForUser } = require('../security/session');
const { generateBatch } = require('../services/pins');
const { systemCheck } = require('../services/syscheck');

const ROLES = ['admin', 'staff', 'bursar', 'student', 'parent'];
const USERNAME_RE = /^[A-Za-z0-9._@-]{3,60}$/;

module.exports = ({ db, config, secrets }) => {
  const r = express.Router();
  r.use(requireAuth(config), requireRole('admin'));

  const back = (res, url, ok = 'saved') => res.redirect(303, `${url}${url.includes('?') ? '&' : '?'}ok=${ok}`);
  const bad = (res, message) => res.status(400).render('error', { title: 'Not saved', message });
  const sqlError = (res, e) => {
    if (/UNIQUE/.test(e.message)) return bad(res, 'That value is already in use (duplicate).');
    if (/CHECK|FOREIGN KEY/.test(e.message)) return bad(res, 'Invalid value or related record in use.');
    throw e;
  };

  r.get('/', (req, res) => res.redirect(303, '/portal'));

  // ---------- users ----------
  r.get('/users', (req, res) => {
    const q = str(req.query.q, 60);
    const role = ROLES.includes(req.query.role) ? req.query.role : null;
    const users = db.prepare(
      `SELECT id, username, full_name, email, role, is_active, totp_enabled, failed_attempts, locked_until, last_login_at
         FROM users WHERE (? IS NULL OR role = ?) AND (? = '' OR username LIKE ? OR full_name LIKE ?)
        ORDER BY role, full_name LIMIT 300`
    ).all(role, role, q, `%${q}%`, `%${q}%`);
    res.render('admin/users', { title: 'Users', users, q, role, roles: ROLES, now: Math.floor(Date.now() / 1000), temp: null });
  });

  r.post('/users', (req, res) => {
    const username = str(req.body.username, 60);
    const fullName = str(req.body.full_name, 120);
    const role = req.body.role;
    if (!USERNAME_RE.test(username) || !fullName || !ROLES.includes(role)) return bad(res, 'Provide a valid username (3-60 letters, digits, . _ @ -), full name and role.');
    const temp = generateTempPassword();
    try {
      const info = db.prepare('INSERT INTO users (username, full_name, email, role, password_hash, must_change_password) VALUES (?,?,?,?,?,1)')
        .run(username, fullName, str(req.body.email, 120) || null, role, hashPassword(temp));
      audit(db, req, 'user.created', { entity: 'user', entityId: info.lastInsertRowid, details: { username, role } });
    } catch (e) { return sqlError(res, e); }
    res.set('Cache-Control', 'no-store');
    res.render('admin/temp-password', { title: 'User created', username, temp });
  });

  r.post('/users/:id/reset-password', (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(intId(req.params.id));
    if (!u) return bad(res, 'No such user.');
    const temp = generateTempPassword();
    db.prepare('UPDATE users SET password_hash = ?, must_change_password = 1, failed_attempts = 0, locked_until = NULL WHERE id = ?').run(hashPassword(temp), u.id);
    destroyAllForUser(db, u.id);
    audit(db, req, 'user.password_reset', { entity: 'user', entityId: u.id });
    res.set('Cache-Control', 'no-store');
    res.render('admin/temp-password', { title: 'Password reset', username: u.username, temp });
  });

  r.post('/users/:id/reset-2fa', (req, res) => {
    const id = intId(req.params.id);
    db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL, totp_last_step = NULL WHERE id = ?').run(id);
    destroyAllForUser(db, id);
    audit(db, req, 'user.mfa_reset', { entity: 'user', entityId: id });
    back(res, '/admin/users');
  });

  r.post('/users/:id/unlock', (req, res) => {
    const id = intId(req.params.id);
    db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(id);
    audit(db, req, 'user.unlocked', { entity: 'user', entityId: id });
    back(res, '/admin/users', 'unlocked');
  });

  r.post('/users/:id/active', (req, res) => {
    const id = intId(req.params.id);
    if (id === req.user.id) return bad(res, 'You cannot deactivate your own account.');
    const active = req.body.active === '1' ? 1 : 0;
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(active, id);
    if (!active) destroyAllForUser(db, id);
    audit(db, req, active ? 'user.activated' : 'user.deactivated', { entity: 'user', entityId: id });
    back(res, '/admin/users');
  });

  // ---------- students ----------
  r.get('/students', (req, res) => {
    const q = str(req.query.q, 60);
    const classId = intId(req.query.class);
    const students = db.prepare(
      `SELECT s.*, c.name AS class_name, p.full_name AS parent_name, u.username AS login
         FROM students s LEFT JOIN classes c ON c.id=s.class_id LEFT JOIN users p ON p.id=s.parent_user_id LEFT JOIN users u ON u.id=s.user_id
        WHERE (? IS NULL OR s.class_id = ?) AND (? = '' OR s.admission_no LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ?)
        ORDER BY c.name, s.last_name LIMIT 500`
    ).all(classId, classId, q, `%${q}%`, `%${q}%`, `%${q}%`);
    const classes = db.prepare('SELECT * FROM classes ORDER BY name').all();
    res.render('admin/students', { title: 'Students', students, classes, q, classId });
  });

  r.post('/students', (req, res) => {
    const f = {
      admission: str(req.body.admission_no, 40),
      first: str(req.body.first_name, 60),
      last: str(req.body.last_name, 60),
      gender: ['M', 'F'].includes(req.body.gender) ? req.body.gender : null,
      classId: intId(req.body.class_id),
      parent: str(req.body.parent_username, 60),
      createLogin: req.body.create_login === '1',
    };
    if (!f.admission || !f.first || !f.last) return bad(res, 'Admission number, first and last name are required.');
    let temp = null;
    try {
      transaction(db, () => {
        let parentId = null;
        if (f.parent) {
          const p = db.prepare(`SELECT id FROM users WHERE username = ? AND role = 'parent'`).get(f.parent);
          if (!p) throw new Error('PARENT');
          parentId = p.id;
        }
        let userId = null;
        if (f.createLogin) {
          temp = generateTempPassword();
          userId = db.prepare(`INSERT INTO users (username, full_name, role, password_hash, must_change_password) VALUES (?,?,'student',?,1)`)
            .run(f.admission, `${f.first} ${f.last}`, hashPassword(temp)).lastInsertRowid;
        }
        const info = db.prepare('INSERT INTO students (user_id, admission_no, first_name, last_name, gender, class_id, parent_user_id) VALUES (?,?,?,?,?,?,?)')
          .run(userId, f.admission, f.first, f.last, f.gender, f.classId, parentId);
        audit(db, req, 'student.created', { entity: 'student', entityId: info.lastInsertRowid });
      });
    } catch (e) {
      if (e.message === 'PARENT') return bad(res, 'No parent account with that username.');
      return sqlError(res, e);
    }
    if (temp) {
      res.set('Cache-Control', 'no-store');
      return res.render('admin/temp-password', { title: 'Student created', username: f.admission, temp });
    }
    back(res, '/admin/students', 'created');
  });

  r.post('/students/:id', (req, res) => {
    const id = intId(req.params.id);
    const classId = intId(req.body.class_id);
    const status = ['active', 'graduated', 'withdrawn'].includes(req.body.status) ? req.body.status : 'active';
    const parent = str(req.body.parent_username, 60);
    let parentId = null;
    if (parent) {
      const p = db.prepare(`SELECT id FROM users WHERE username = ? AND role = 'parent'`).get(parent);
      if (!p) return bad(res, 'No parent account with that username.');
      parentId = p.id;
    }
    try {
      db.prepare('UPDATE students SET class_id = ?, status = ?, parent_user_id = COALESCE(?, parent_user_id) WHERE id = ?').run(classId, status, parentId, id);
    } catch (e) { return sqlError(res, e); }
    audit(db, req, 'student.updated', { entity: 'student', entityId: id, details: { classId, status, parentId } });
    back(res, '/admin/students');
  });

  // ---------- academics: sessions, terms, classes, subjects, class teachers ----------
  r.get('/academics', (req, res) => {
    res.render('admin/academics', {
      title: 'Academic setup',
      sessions: db.prepare('SELECT * FROM academic_sessions ORDER BY name DESC').all(),
      terms: db.prepare('SELECT t.*, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id=t.session_id ORDER BY a.name DESC, t.id').all(),
      classes: db.prepare('SELECT * FROM classes ORDER BY name').all(),
      subjects: db.prepare('SELECT * FROM subjects ORDER BY name').all(),
      teachers: db.prepare(`SELECT id, full_name, username FROM users WHERE role='staff' AND is_active=1 ORDER BY full_name`).all(),
      assignments: db.prepare('SELECT ct.*, u.full_name, c.name AS class_name FROM class_teachers ct JOIN users u ON u.id=ct.user_id JOIN classes c ON c.id=ct.class_id ORDER BY c.name').all(),
    });
  });

  r.post('/sessions', (req, res) => {
    const name = str(req.body.name, 20);
    if (!/^\d{4}\/\d{4}$/.test(name)) return bad(res, 'Session must look like 2025/2026.');
    try {
      transaction(db, () => {
        const sid = db.prepare('INSERT INTO academic_sessions (name) VALUES (?)').run(name).lastInsertRowid;
        for (const t of ['First Term', 'Second Term', 'Third Term']) db.prepare('INSERT INTO terms (session_id, name) VALUES (?,?)').run(sid, t);
      });
    } catch (e) { return sqlError(res, e); }
    audit(db, req, 'session.created', { details: { name } });
    back(res, '/admin/academics', 'created');
  });

  r.post('/terms/:id/current', (req, res) => {
    const id = intId(req.params.id);
    const term = db.prepare('SELECT * FROM terms WHERE id = ?').get(id);
    if (!term) return bad(res, 'No such term.');
    transaction(db, () => {
      db.prepare('UPDATE terms SET is_current = (id = ?)').run(id);
      db.prepare('UPDATE academic_sessions SET is_current = (id = ?)').run(term.session_id);
    });
    audit(db, req, 'term.current', { entity: 'term', entityId: id });
    back(res, '/admin/academics');
  });

  r.post('/terms/:id/publish', (req, res) => {
    const id = intId(req.params.id);
    const v = req.body.published === '1' ? 1 : 0;
    db.prepare('UPDATE terms SET results_published = ? WHERE id = ?').run(v, id);
    audit(db, req, v ? 'results.published' : 'results.unpublished', { entity: 'term', entityId: id });
    back(res, '/admin/academics');
  });

  for (const [table, field] of [['classes', 'section'], ['subjects', 'code']]) {
    r.post(`/${table}`, (req, res) => {
      const name = str(req.body.name, 60);
      if (!name) return bad(res, 'Name is required.');
      try {
        db.prepare(`INSERT INTO ${table} (name, ${field}) VALUES (?,?)`).run(name, str(req.body[field], 40) || null);
      } catch (e) { return sqlError(res, e); }
      audit(db, req, `${table}.created`, { details: { name } });
      back(res, '/admin/academics', 'created');
    });
  }

  r.post('/class-teachers', (req, res) => {
    const userId = intId(req.body.user_id), classId = intId(req.body.class_id);
    const t = db.prepare(`SELECT 1 FROM users WHERE id = ? AND role = 'staff'`).get(userId);
    if (!t || !classId) return bad(res, 'Choose a staff member and a class.');
    try {
      db.prepare('INSERT OR IGNORE INTO class_teachers (user_id, class_id) VALUES (?,?)').run(userId, classId);
    } catch (e) { return sqlError(res, e); }
    audit(db, req, 'class_teacher.assigned', { details: { userId, classId } });
    back(res, '/admin/academics');
  });

  r.post('/class-teachers/remove', (req, res) => {
    db.prepare('DELETE FROM class_teachers WHERE user_id = ? AND class_id = ?').run(intId(req.body.user_id), intId(req.body.class_id));
    audit(db, req, 'class_teacher.removed', { details: { userId: req.body.user_id, classId: req.body.class_id } });
    back(res, '/admin/academics', 'deleted');
  });

  // ---------- scratch-card PINs ----------
  r.get('/pins', (req, res) => {
    const batches = db.prepare(
      `SELECT batch, COUNT(*) AS n, SUM(uses > 0) AS used, MIN(created_at) AS created_at, MAX(max_uses) AS max_uses
         FROM result_pins GROUP BY batch ORDER BY created_at DESC LIMIT 100`
    ).all();
    const terms = db.prepare('SELECT t.id, t.name, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id=t.session_id ORDER BY a.name DESC, t.id DESC').all();
    res.render('admin/pins', { title: 'Result PINs', batches, terms });
  });

  r.post('/pins', (req, res) => {
    const count = Number(req.body.count);
    const maxUses = Math.min(Math.max(Number(req.body.max_uses) || 5, 1), 20);
    const days = Number(req.body.valid_days) || 0;
    if (!Number.isInteger(count) || count < 1 || count > 2000) return bad(res, 'Generate between 1 and 2000 PINs at a time.');
    const result = transaction(db, () =>
      generateBatch(db, secrets.pinPepper, {
        count,
        maxUses,
        termId: intId(req.body.term_id),
        expiresAt: days > 0 ? Math.floor(Date.now() / 1000) + days * 86400 : null,
      })
    );
    audit(db, req, 'pins.generated', { details: { batch: result.batch, count } });
    res.set('Cache-Control', 'no-store');
    if (req.body.format === 'csv') {
      res.type('text/csv').attachment(`${result.batch}.csv`);
      return res.send(`serial,pin\n${result.pins.map((p) => `${p.serial},${p.pin}`).join('\n')}\n`);
    }
    res.render('admin/pins-print', { title: `PIN batch ${result.batch}`, ...result, layout: false });
  });

  // ---------- announcements ----------
  r.get('/announcements', (req, res) => {
    res.render('admin/announcements', { title: 'Announcements', items: db.prepare('SELECT * FROM announcements ORDER BY published_at DESC LIMIT 100').all() });
  });
  r.post('/announcements', (req, res) => {
    const title = str(req.body.title, 150), body = str(req.body.body, 5000);
    const audience = req.body.audience === 'portal' ? 'portal' : 'public';
    if (!title || !body) return bad(res, 'Title and text are required.');
    const info = db.prepare('INSERT INTO announcements (title, body, audience, created_by) VALUES (?,?,?,?)').run(title, body, audience, req.user.id);
    audit(db, req, 'announcement.created', { entity: 'announcement', entityId: info.lastInsertRowid });
    back(res, '/admin/announcements', 'created');
  });
  r.post('/announcements/:id/delete', (req, res) => {
    db.prepare('DELETE FROM announcements WHERE id = ?').run(intId(req.params.id));
    audit(db, req, 'announcement.deleted', { entity: 'announcement', entityId: req.params.id });
    back(res, '/admin/announcements', 'deleted');
  });

  // ---------- audit & migrations ----------
  r.get('/audit', (req, res) => {
    const rows = db.prepare(
      `SELECT a.*, u.username FROM audit_log a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 500`
    ).all();
    res.render('admin/audit', { title: 'Audit log', rows });
  });

  r.get('/system', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.render('admin/system', { title: 'System check', checks: systemCheck(db, config, req) });
  });

  r.get('/migrations', (req, res) => {
    res.render('admin/migrations', { title: 'Data migration runs', runs: db.prepare('SELECT * FROM migration_runs ORDER BY id DESC LIMIT 100').all() });
  });

  return r;
};
