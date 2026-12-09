'use strict';
const crypto = require('node:crypto');
const express = require('express');
const { requireAuth, requireRole, intId, str } = require('./guards');
const { audit } = require('../security/audit');
const { transaction } = require('../db');
const { computeSchemeScore, convertCa, reportCard } = require('../services/results');

module.exports = ({ db, config }) => {
  const r = express.Router();
  r.use(requireAuth(config));

  const currentTerm = () =>
    db.prepare(
      `SELECT t.*, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id = t.session_id
        ORDER BY t.is_current DESC, a.name DESC, t.id DESC LIMIT 1`
    ).get();
  const allTerms = () =>
    db.prepare(
      `SELECT t.*, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id = t.session_id ORDER BY a.name DESC, t.id DESC`
    ).all();

  /** Object-level access control: which students may this user see? */
  function canSeeStudent(user, student) {
    if (!student) return false;
    switch (user.role) {
      case 'admin':
      case 'bursar':
        return true;
      case 'student':
        return student.user_id === user.id;
      case 'parent':
        return student.parent_user_id === user.id;
      case 'staff':
        return !!db.prepare('SELECT 1 FROM class_teachers WHERE user_id = ? AND class_id = ?').get(user.id, student.class_id);
      default:
        return false;
    }
  }
  const forbidden = (res) => res.status(404).render('error', { title: 'Not found', message: 'Record not found.' });

  function feeSummary(studentId) {
    const invoices = db.prepare(
      `SELECT i.*, COALESCE((SELECT SUM(amount_kobo) FROM payments p WHERE p.invoice_id = i.id),0) AS paid_kobo
         FROM invoices i WHERE i.student_id = ? ORDER BY i.created_at DESC`
    ).all(studentId);
    const billed = invoices.reduce((a, i) => a + i.amount_kobo, 0);
    const paid = invoices.reduce((a, i) => a + i.paid_kobo, 0);
    return { invoices, billed, paid, balance: billed - paid };
  }

  // ---------- dashboard ----------
  r.get('/', (req, res) => {
    const u = req.user;
    const news = db.prepare('SELECT * FROM announcements ORDER BY published_at DESC LIMIT 5').all();
    const data = { title: 'Dashboard', news, term: currentTerm() };
    if (u.role === 'student') {
      data.students = db.prepare('SELECT s.*, c.name AS class_name FROM students s LEFT JOIN classes c ON c.id=s.class_id WHERE s.user_id = ?').all(u.id);
    } else if (u.role === 'parent') {
      data.students = db.prepare('SELECT s.*, c.name AS class_name FROM students s LEFT JOIN classes c ON c.id=s.class_id WHERE s.parent_user_id = ? ORDER BY s.first_name').all(u.id);
    } else if (u.role === 'staff') {
      data.classes = db.prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM students s WHERE s.class_id=c.id AND s.status='active') AS n
           FROM classes c JOIN class_teachers ct ON ct.class_id=c.id WHERE ct.user_id = ? ORDER BY c.name`
      ).all(u.id);
    } else {
      data.stats = db.prepare(
        `SELECT (SELECT COUNT(*) FROM students WHERE status='active') AS students,
                (SELECT COUNT(*) FROM users WHERE role='staff' AND is_active=1) AS staff,
                (SELECT COUNT(*) FROM classes) AS classes,
                (SELECT COALESCE(SUM(amount_kobo),0) FROM invoices) AS billed,
                (SELECT COALESCE(SUM(amount_kobo),0) FROM payments) AS paid`
      ).get();
      if (u.role === 'admin') data.allClasses = db.prepare('SELECT * FROM classes ORDER BY name').all();
    }
    res.render('portal/dashboard', data);
  });

  // ---------- student / parent / staff: view a student's report card ----------
  r.get('/students/:id/results', (req, res) => {
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(intId(req.params.id));
    if (!canSeeStudent(req.user, student) || req.user.role === 'bursar') return forbidden(res);
    const family = ['student', 'parent'].includes(req.user.role);
    const terms = allTerms().filter((t) => !family || t.results_published);
    const termId = intId(req.query.term) || terms[0]?.id;
    const term = terms.find((t) => t.id === termId);
    const card = term ? reportCard(db, student.id, term.id) : null;
    res.render('portal/report-card', { title: 'Report card', card, terms, termId, studentId: student.id, backHref: '/portal' });
  });

  r.get('/students/:id/fees', (req, res) => {
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(intId(req.params.id));
    if (!canSeeStudent(req.user, student) || req.user.role === 'staff') return forbidden(res);
    res.render('portal/fees', { title: 'Fees', student, ...feeSummary(student.id), canEdit: ['admin', 'bursar'].includes(req.user.role), terms: allTerms(), error: null });
  });

  // ---------- staff: enter scores ----------
  r.get('/classes/:id/scores', requireRole('staff', 'admin'), (req, res) => {
    const classId = intId(req.params.id);
    const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(classId);
    if (!cls) return forbidden(res);
    if (req.user.role === 'staff' && !db.prepare('SELECT 1 FROM class_teachers WHERE user_id=? AND class_id=?').get(req.user.id, classId)) return forbidden(res);
    const subjects = db.prepare('SELECT * FROM subjects ORDER BY name').all();
    const terms = allTerms();
    const subjectId = intId(req.query.subject) || subjects[0]?.id;
    const termId = intId(req.query.term) || currentTerm()?.id;
    const term = terms.find((t) => t.id === termId);
    const students = db.prepare(
      `SELECT s.id, s.admission_no, s.first_name, s.last_name, r.ca1, r.ca2, r.exam, r.total, r.grade, r.scheme
         FROM students s LEFT JOIN results r ON r.student_id = s.id AND r.subject_id = ? AND r.term_id = ?
        WHERE s.class_id = ? AND s.status = 'active' ORDER BY s.last_name, s.first_name`
    ).all(subjectId, termId, classId);
    const locked = term && term.results_published && req.user.role !== 'admin';
    // The sheet's format is the one its saved scores use; a teacher may pick another before saving.
    const counts = {};
    for (const s of students) if (s.scheme && s.total != null) counts[s.scheme] = (counts[s.scheme] || 0) + 1;
    const savedScheme = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || null;
    const asked = Object.hasOwn(config.scoreSchemes, req.query.scheme || '') && !locked ? req.query.scheme : null;
    const scheme = asked || savedScheme || config.defaultScoreScheme;
    const converting = Boolean(savedScheme && scheme !== savedScheme);
    for (const s of students) if (s.total != null && s.scheme !== scheme) Object.assign(s, convertCa(s, scheme));
    res.render('portal/scores', {
      title: `Scores: ${cls.name}`, cls, subjects, terms, subjectId, termId, students, locked, errors: [],
      scheme, schemes: config.scoreSchemes, limits: config.scoreSchemes[scheme], converting,
    });
  });

  r.post('/classes/:id/scores', requireRole('staff', 'admin'), (req, res) => {
    const classId = intId(req.params.id);
    const subjectId = intId(req.body.subject_id);
    const termId = intId(req.body.term_id);
    if (req.user.role === 'staff' && !db.prepare('SELECT 1 FROM class_teachers WHERE user_id=? AND class_id=?').get(req.user.id, classId)) return forbidden(res);
    const term = db.prepare('SELECT * FROM terms WHERE id = ?').get(termId);
    if (!term || !db.prepare('SELECT 1 FROM subjects WHERE id=?').get(subjectId)) return forbidden(res);
    if (term.results_published && req.user.role !== 'admin') {
      return res.status(403).render('error', { title: 'Locked', message: 'Results for this term are published. Ask an administrator to make corrections.' });
    }
    const scheme = String(req.body.scheme || config.defaultScoreScheme);
    if (!Object.hasOwn(config.scoreSchemes, scheme)) return res.status(400).render('error', { title: 'Choose a score format', message: 'Pick a score format and try again.' });
    const roster = new Set(db.prepare(`SELECT id FROM students WHERE class_id = ? AND status='active'`).all(classId).map((s) => s.id));
    const errors = [];
    const upsert = db.prepare(
      `INSERT INTO results (student_id, subject_id, term_id, ca1, ca2, exam, total, grade, remark, scheme, entered_by, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,unixepoch())
       ON CONFLICT (student_id, subject_id, term_id) DO UPDATE SET ca1=excluded.ca1, ca2=excluded.ca2, exam=excluded.exam,
         total=excluded.total, grade=excluded.grade, remark=excluded.remark, scheme=excluded.scheme, entered_by=excluded.entered_by, updated_at=unixepoch()`
    );
    let saved = 0;
    transaction(db, () => {
      for (const sid of roster) {
        const get = (k) => req.body[`${k}_${sid}`];
        if (get('ca1') === undefined && get('exam') === undefined) continue;
        const out = computeSchemeScore({ ca1: get('ca1'), ca2: get('ca2'), exam: get('exam') }, scheme, config);
        if (out.empty) continue;
        if (out.error) { errors.push(`Student #${sid}: ${out.error}`); continue; }
        const x = out.row;
        upsert.run(sid, subjectId, termId, x.ca1, x.ca2, x.exam, x.total, x.grade, x.remark, scheme, req.user.id);
        saved++;
      }
    });
    audit(db, req, 'scores.saved', { entity: 'class', entityId: classId, details: { subjectId, termId, scheme, saved, rejected: errors.length } });
    if (errors.length) {
      return res.status(400).render('error', { title: 'Some scores were not saved', message: `${saved} saved. Fix these and resubmit: ${errors.join(' ')}` });
    }
    res.redirect(303, `/portal/classes/${classId}/scores?subject=${subjectId}&term=${termId}&scheme=${scheme}&ok=saved`);
  });

  // ---------- bursar: billing and payments ----------
  r.get('/fees', requireRole('bursar', 'admin'), (req, res) => {
    const q = str(req.query.q, 60);
    const students = q
      ? db.prepare(
          `SELECT s.*, c.name AS class_name FROM students s LEFT JOIN classes c ON c.id=s.class_id
            WHERE s.admission_no LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? ORDER BY s.last_name LIMIT 50`
        ).all(`%${q}%`, `%${q}%`, `%${q}%`)
      : [];
    const owing = db.prepare(
      `SELECT s.id, s.admission_no, s.first_name, s.last_name, c.name AS class_name,
              SUM(i.amount_kobo) - COALESCE((SELECT SUM(p.amount_kobo) FROM payments p JOIN invoices i2 ON i2.id=p.invoice_id WHERE i2.student_id=s.id),0) AS balance
         FROM students s JOIN invoices i ON i.student_id = s.id LEFT JOIN classes c ON c.id=s.class_id
        GROUP BY s.id HAVING balance > 0 ORDER BY balance DESC LIMIT 100`
    ).all();
    res.render('portal/fees-search', { title: 'Fees', q, students, owing });
  });

  r.post('/students/:id/invoices', requireRole('bursar', 'admin'), (req, res) => {
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(intId(req.params.id));
    if (!student) return forbidden(res);
    const amount = Math.round(Number(req.body.amount) * 100);
    const description = str(req.body.description, 200);
    if (!description || !Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).render('portal/fees', { title: 'Fees', student, ...feeSummary(student.id), canEdit: true, terms: allTerms(), error: 'Enter a description and a positive amount.' });
    }
    const info = db.prepare('INSERT INTO invoices (student_id, term_id, description, amount_kobo, created_by) VALUES (?,?,?,?,?)')
      .run(student.id, intId(req.body.term_id), description, amount, req.user.id);
    audit(db, req, 'invoice.created', { entity: 'invoice', entityId: info.lastInsertRowid, details: { student: student.id, amount } });
    res.redirect(303, `/portal/students/${student.id}/fees?ok=created`);
  });

  r.post('/invoices/:id/payments', requireRole('bursar', 'admin'), (req, res) => {
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(intId(req.params.id));
    if (!invoice) return forbidden(res);
    const student = db.prepare('SELECT * FROM students WHERE id = ?').get(invoice.student_id);
    const amount = Math.round(Number(req.body.amount) * 100);
    const method = ['cash', 'transfer', 'pos', 'online', 'cheque'].includes(req.body.method) ? req.body.method : null;
    const reference = str(req.body.reference, 80) || `MAN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    const fail = (error) => res.status(400).render('portal/fees', { title: 'Fees', student, ...feeSummary(student.id), canEdit: true, terms: allTerms(), error });
    if (!method || !Number.isSafeInteger(amount) || amount <= 0) return fail('Enter a positive amount and a payment method.');
    if (db.prepare('SELECT 1 FROM payments WHERE reference = ?').get(reference)) return fail('A payment with that reference already exists (possible duplicate).');
    const info = db.prepare('INSERT INTO payments (invoice_id, amount_kobo, method, reference, recorded_by) VALUES (?,?,?,?,?)')
      .run(invoice.id, amount, method, reference, req.user.id);
    audit(db, req, 'payment.recorded', { entity: 'payment', entityId: info.lastInsertRowid, details: { invoice: invoice.id, amount, method, reference } });
    res.redirect(303, `/portal/students/${student.id}/fees?ok=payment`);
  });

  return r;
};
