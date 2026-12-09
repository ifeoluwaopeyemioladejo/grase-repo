'use strict';

function gradeFor(total, scale) {
  for (const band of scale) if (total >= band.min) return band;
  return scale[scale.length - 1];
}

/** Validates and normalises a score row. Returns { row } or { error }. */
function computeScore({ ca1, ca2, exam, total }, config) {
  const lim = config.scoreLimits;
  const num = (v) => (v === '' || v == null ? null : Number(v));
  const c1 = num(ca1), c2 = num(ca2), ex = num(exam);
  let t = num(total);
  for (const [name, v, max] of [['CA1', c1, lim.ca1], ['CA2', c2, lim.ca2], ['Exam', ex, lim.exam]]) {
    if (v != null && (!Number.isFinite(v) || v < 0 || v > max)) return { error: `${name} must be between 0 and ${max}.` };
  }
  if (c1 == null && c2 == null && ex == null) {
    if (t == null) return { error: null, empty: true };
  } else {
    t = (c1 || 0) + (c2 || 0) + (ex || 0);
  }
  if (!Number.isFinite(t) || t < 0 || t > 100) return { error: 'Total must be between 0 and 100.' };
  t = Math.round(t * 10) / 10;
  const band = gradeFor(t, config.grading);
  return { row: { ca1: c1, ca2: c2, exam: ex, total: t, grade: band.grade, remark: band.remark } };
}

/** Builds a report card for one student in one term, including class position. */
function reportCard(db, studentId, termId) {
  const student = db.prepare(
    `SELECT s.*, c.name AS class_name FROM students s LEFT JOIN classes c ON c.id = s.class_id WHERE s.id = ?`
  ).get(studentId);
  if (!student) return null;
  const term = db.prepare(
    `SELECT t.*, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id = t.session_id WHERE t.id = ?`
  ).get(termId);
  if (!term) return null;
  const rows = db.prepare(
    `SELECT r.*, sub.name AS subject FROM results r JOIN subjects sub ON sub.id = r.subject_id
      WHERE r.student_id = ? AND r.term_id = ? ORDER BY sub.name`
  ).all(studentId, termId);

  const total = rows.reduce((a, r) => a + r.total, 0);
  const average = rows.length ? Math.round((total / rows.length) * 100) / 100 : null;

  let position = null, classSize = null;
  if (student.class_id && rows.length) {
    const ranks = db.prepare(
      `SELECT r.student_id, AVG(r.total) AS avg FROM results r JOIN students s ON s.id = r.student_id
        WHERE r.term_id = ? AND s.class_id = ? GROUP BY r.student_id ORDER BY avg DESC`
    ).all(termId, student.class_id);
    classSize = ranks.length;
    const mine = ranks.find((r) => r.student_id === studentId);
    if (mine) position = ranks.filter((r) => r.avg > mine.avg + 1e-9).length + 1;
  }
  return { student, term, rows, total: Math.round(total * 10) / 10, average, position, classSize };
}

function ordinal(n) {
  if (n == null) return '';
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Validates and scores one row in the given score format ('20-20-60' or '40-60'). */
function computeSchemeScore({ ca1, ca2, exam, total }, scheme, config) {
  const lim = config.scoreSchemes[scheme];
  if (!lim) return { error: 'Unknown score format.' };
  // In the single-CA format there is no second CA.
  return computeScore({ ca1, ca2: lim.ca2 ? ca2 : undefined, exam, total }, { ...config, scoreLimits: lim });
}

/** Re-expresses saved CA values in another format, keeping the total (nothing is saved until the teacher confirms). */
function convertCa({ ca1, ca2 }, to) {
  if (ca1 == null && ca2 == null) return { ca1: null, ca2: null };
  const ca = (ca1 || 0) + (ca2 || 0);
  if (to === '40-60') return { ca1: ca, ca2: null };
  const first = Math.min(ca, 20);
  return { ca1: first, ca2: Math.round((ca - first) * 10) / 10 };
}

module.exports = { gradeFor, computeScore, computeSchemeScore, convertCa, reportCard, ordinal };
