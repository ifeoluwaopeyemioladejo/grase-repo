'use strict';
/**
 * Converts the old D-TEE portal database (the "dteescho_app" school-management system:
 * tables student, teacher, admin, class, subject, mark, exam) into the CSV files
 * that the importer reads (see migration/legacy-app.mapping.json).
 *
 * Rules (documented in MIGRATION.md):
 *  - One old "exam" row is one academic session ("2025/2026 session").
 *  - Each mark row holds all three terms of that session:
 *      First Term  = term_one_ca   + term_one_exam
 *      Second Term = class_score3  + exam_score
 *      Third Term  = third_one_ca  + third_one_exam
 *    A term where both CA and exam are 0 was never entered and is skipped.
 *  - Class names carry a session prefix ("26/27 JSS1A"); they are normalised to "JSS 1A".
 *  - Students in a current-session class, or with marks in the current session, are active.
 *    The rest are graduated (class "GRADUATED STUDENTS" or last seen in SSS 3) or withdrawn.
 *  - Passwords are SHA-1. Hashes of common passwords, of an empty password, or shared by
 *    3+ accounts are dropped, so those users receive a fresh temporary password instead.
 */
const crypto = require('node:crypto');
const { objects } = require('./sqldump');

const COMMON_PASSWORDS = ['', 'password', 'Password', 'password1', '1234', '12345', '123456', '1234567', '12345678', '123456789',
  '0000', '1111', 'admin', 'admin123', 'school', 'dtee', 'student', 'teacher', 'qwerty', 'abc123', 'pass', '111111', '000000'];
const WEAK = new Set(COMMON_PASSWORDS.flatMap((p) => ['sha1', 'md5'].map((a) => crypto.createHash(a).update(p).digest('hex'))));

const decode = (s) => String(s ?? '').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/�/g, ' ').replace(/\s+/g, ' ').trim();

const SUBJECTS = {
  'agric': 'Agricultural Science', 'agric sci': 'Agricultural Science', 'agric science': 'Agricultural Science',
  'agric.science': 'Agricultural Science', 'agricultural science': 'Agricultural Science',
  'basic tech': 'Basic Technology', 'basic technology': 'Basic Technology',
  'c r k': 'Christian Religious Knowledge', 'c.r.k': 'Christian Religious Knowledge', 'crk': 'Christian Religious Knowledge',
  'c.r.s': 'Christian Religious Studies', 'crs': 'Christian Religious Studies',
  'c.r.s / i.r.s': 'CRS / IRS', 'c.r.s /i.r.s': 'CRS / IRS', 'crs / irs': 'CRS / IRS', 'crs/ irs': 'CRS / IRS', 'crs/irs': 'CRS / IRS',
  'i.r.s': 'Islamic Religious Studies', 'irs': 'Islamic Religious Studies',
  'c.c.a': 'Cultural and Creative Arts', 'cca': 'Cultural and Creative Arts', 'creative & cultural arts': 'Cultural and Creative Arts',
  'creative art': 'Cultural and Creative Arts', 'creative�art': 'Cultural and Creative Arts',
  'chemisrty': 'Chemistry', 'chemsitry': 'Chemistry',
  'citizenship/heritage studies': 'Citizenship and Heritage Studies', 'heritage/ citizenship studies': 'Citizenship and Heritage Studies',
  'computer': 'Computer Studies', 'computer studies': 'Computer Studies', 'crech': 'Creche',
  'english': 'English Language', 'english language': 'English Language',
  'fin-acounting': 'Financial Accounting', 'fin. account': 'Financial Accounting', 'fin. accounting': 'Financial Accounting',
  'fin/accounting': 'Financial Accounting', 'financial account': 'Financial Accounting', 'financial accounting': 'Financial Accounting',
  'further mathematics': 'Further Mathematics', 'further maths': 'Further Mathematics', 'further/mathematics': 'Further Mathematics',
  'furthermaths': 'Further Mathematics',
  'goverment': 'Government', 'governments': 'Government',
  'health habit': 'Health Habits', 'i.c.t': 'ICT',
  'lit-in-english': 'Literature in English', 'lit. in english': 'Literature in English', 'literature': 'Literature in English',
  'literature in eng': 'Literature in English', 'literature in eng.': 'Literature in English', 'literature-in-eng': 'Literature in English',
  'literature-in-english': 'Literature in English',
  'livestock': 'Livestock Management', 'math': 'Mathematics', 'national value': 'National Values',
  'p.h.e': 'Physical and Health Education', 'phe': 'Physical and Health Education',
  'quantitative': 'Quantitative Reasoning', 'social': 'Social Studies',
  'social & citizenship studies': 'Social and Citizenship Studies', 'social &citizenship studies': 'Social and Citizenship Studies',
  'social habit': 'Social Habits', 'spellings': 'Spelling', 'verbal': 'Verbal Reasoning', 'visual art': 'Visual Arts',
  'vocational': 'Vocational Education', 'writting': 'Writing', 'yoruba lanaguage': 'Yoruba Language', 'yoruba': 'Yoruba Language',
};
const SMALL = new Set(['and', 'in', 'of', 'the']);
const titleCase = (s) => s.toLowerCase().replace(/[a-z][^\s/-]*/g, (w, i) => (i > 0 && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)));

function subjectName(raw) {
  const s = decode(raw);
  if (!s) return null;
  const k = s.toLowerCase();
  if (SUBJECTS[k]) return SUBJECTS[k];
  return /^[A-Z.\s/&]+$/.test(s) && s.length <= 5 ? s : titleCase(s);
}

/** "26/27 SS1B" -> { name: "SSS 1B", section: "Senior Secondary", prefix: "26/27" } */
function className(raw) {
  let s = decode(raw);
  const pm = /^(\d{2}\/\d{2})\s*/.exec(s);
  const prefix = pm ? pm[1] : null;
  if (pm) s = s.slice(pm[0].length);
  const arm = (x) => (x ? x.toUpperCase() : '');
  let m;
  if (/^graduated/i.test(s)) return { name: null, graduated: true, prefix };
  if ((m = /^nur(?:sery)?\.?\s*(\d)$/i.exec(s))) return { name: `Nursery ${m[1]}`, section: 'Nursery', prefix };
  if ((m = /^(?:basic|primary|pry)\s*(\d)$/i.exec(s))) return { name: `Basic ${m[1]}`, section: 'Primary', prefix };
  if (/^prep$/i.test(s)) return { name: 'Prep', section: 'Nursery', prefix };
  if ((m = /^j\s*s\s*s?\s*(\d)\s*([a-c])?$/i.exec(s))) return { name: `JSS ${m[1]}${arm(m[2])}`, section: 'Junior Secondary', prefix };
  if ((m = /^s\s*s\s*s?\s*(\d)\s*([a-c])?$/i.exec(s))) return { name: `SSS ${m[1]}${arm(m[2])}`, section: 'Senior Secondary', prefix };
  return { name: s || null, section: null, prefix };
}

function normDob(v) {
  const s = String(v || '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m && m[1] > '1990' && m[2] >= '01' && m[2] <= '12' && m[3] >= '01' && m[3] <= '31') return s;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  if (m && +m[2] <= 12 && +m[1] <= 31) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
}

const personName = (raw) => {
  const s = decode(raw);
  return s === s.toUpperCase() ? titleCase(s) : s;
};

/**
 * @param tables parsed dump (parseDump)
 * @param opts.currentSession e.g. "2026/2027"; defaults to the newest session in the dump
 * @param opts.limits { ca, exam } upper bounds used to flag impossible scores
 */
function convert(tables, opts = {}) {
  const limits = { ca: 40, exam: 60, ...(opts.limits || {}) };
  const summary = { students: {}, staff: {}, results: {}, skipped: {}, passwordsReset: 0 };
  const attention = [];
  const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

  // ---- sessions (old "exam" table) ----
  const sessionOf = new Map();
  for (const e of objects(tables.exam)) {
    const m = /(\d{4})\s*[/-]\s*(\d{4})/.exec(decode(e.name) + ' ' + decode(e.comment));
    if (m) sessionOf.set(String(e.exam_id), `${m[1]}/${m[2]}`);
  }
  const sessions = [...new Set(sessionOf.values())].sort();
  const current = opts.currentSession || sessions[sessions.length - 1];
  const currentExamIds = new Set([...sessionOf].filter(([, s]) => s === current).map(([id]) => id));
  const currentPrefix = current ? `${current.slice(2, 4)}/${current.slice(7, 9)}` : null;

  // ---- classes ----
  const classById = new Map();
  const cid = (v) => String(Number(v)); // class_id is text in the old schema ("00", "5")
  for (const c of objects(tables.class)) classById.set(cid(c.class_id), { ...className(c.name), teacherId: c.teacher_id });
  const classRows = new Map();
  for (const c of classById.values()) if (c.name && !classRows.has(c.name)) classRows.set(c.name, { name: c.name, section: c.section || '' });

  // ---- subjects ----
  const subjectById = new Map();
  for (const s of objects(tables.subject)) subjectById.set(String(s.subject_id), { name: subjectName(s.name), classId: String(s.class_id), teacherId: String(s.teacher_id) });

  // ---- marks -> results ----
  const studentsRaw = objects(tables.student);
  const studentIds = new Set(studentsRaw.map((s) => String(s.student_id)));
  const hasCurrentMarks = new Set();
  const results = new Map(); // key student|subject|session|term -> {row, markId}
  const TERMS = [['First Term', 'term_one_ca', 'term_one_exam'], ['Second Term', 'class_score3', 'exam_score'], ['Third Term', 'third_one_ca', 'third_one_exam']];
  const mark = tables.mark;
  const col = Object.fromEntries((mark?.columns || []).map((c, i) => [c, i]));
  for (const r of mark?.rows || []) {
    const sid = String(r[col.student_id]);
    const session = sessionOf.get(String(r[col.exam_id]));
    if (!session) { bump(summary.skipped, 'marks for an unknown session'); continue; }
    if (!studentIds.has(sid)) { bump(summary.skipped, 'marks of deleted students'); continue; }
    const subj = subjectById.get(String(r[col.subject_id]));
    if (!subj?.name) { bump(summary.skipped, 'marks for deleted subjects'); continue; }
    if (currentExamIds.has(String(r[col.exam_id]))) hasCurrentMarks.add(sid);
    for (const [term, caCol, exCol] of TERMS) {
      const ca = Number(r[col[caCol]]) || 0;
      const ex = Number(r[col[exCol]]) || 0;
      if (ca === 0 && ex === 0) continue;
      const key = `${sid}|${subj.name.toLowerCase()}|${session}|${term}`;
      if (ca < 0 || ex < 0 || ca > limits.ca || ex > limits.exam || ca + ex > 100) {
        attention.push({ issue: `score out of range (CA max ${limits.ca}, exam max ${limits.exam})`, student_legacy_id: sid, subject: subj.name, session, term, ca, exam: ex });
        bump(summary.results, 'out of range (not imported)');
        continue;
      }
      const markId = Number(r[col.mark_id]);
      const prev = results.get(key);
      if (prev) {
        bump(summary.results, 'duplicates merged');
        if (prev.row.ca1 !== ca || prev.row.exam !== ex) {
          const keep = markId > prev.markId ? { ca, ex } : { ca: prev.row.ca1, ex: prev.row.exam };
          attention.push({ issue: 'two different scores for the same subject and term; the most recently entered one was kept', student_legacy_id: sid, subject: subj.name, session, term, ca: keep.ca, exam: keep.ex });
        }
        if (markId < prev.markId) continue;
      }
      results.set(key, { markId, row: { student_legacy_id: sid, subject: subj.name, session, term, ca1: ca, exam: ex } });
    }
  }

  // ---- students ----
  const hashCount = new Map();
  const hashes = [...studentsRaw, ...objects(tables.teacher), ...objects(tables.admin)].map((u) => String(u.password || '').toLowerCase());
  for (const h of hashes) hashCount.set(h, (hashCount.get(h) || 0) + 1);
  const safeHash = (h) => {
    const v = String(h || '').trim().toLowerCase();
    if (!/^[0-9a-f]{40}$/.test(v)) return '';
    if (WEAK.has(v) || hashCount.get(v) >= 3) { summary.passwordsReset++; return ''; }
    return v;
  };

  const students = [];
  const admSeen = new Set();
  for (const s of studentsRaw) {
    const sid = String(s.student_id);
    const cls = classById.get(cid(s.class_id)) || { name: null };
    let status;
    if ((currentPrefix && cls.prefix === currentPrefix) || hasCurrentMarks.has(sid)) status = 'active';
    else if (cls.graduated || /^SSS 3/.test(cls.name || '')) status = 'graduated';
    else status = 'withdrawn';
    bump(summary.students, status);
    if (status === 'active' && cls.prefix !== currentPrefix) {
      attention.push({ issue: `has ${current} marks but is still in an older class (${cls.name || 'none'}); check the class after import`, student_legacy_id: sid });
    }
    let adm = decode(s.roll) || `OLD-${sid}`;
    if (admSeen.has(adm.toLowerCase())) { attention.push({ issue: `admission number ${adm} used twice; this student was given OLD-${sid}`, student_legacy_id: sid }); adm = `OLD-${sid}`; }
    admSeen.add(adm.toLowerCase());
    const dob = normDob(s.birthday);
    const sex = /^f/i.test(s.sex || '') ? 'Female' : /^m/i.test(s.sex || '') ? 'Male' : '';
    students.push({
      student_id: sid, admission_no: adm, full_name: personName(s.name), gender: sex, date_of_birth: dob,
      class: status === 'active' ? cls.name || '' : '', status, password: safeHash(s.password),
    });
  }

  // ---- staff: teachers and admins ----
  const currentClassNamesByTeacher = new Map();
  const addClass = (tid, name) => {
    if (!tid || !name) return;
    if (!currentClassNamesByTeacher.has(tid)) currentClassNamesByTeacher.set(tid, new Set());
    currentClassNamesByTeacher.get(tid).add(name);
  };
  for (const [id, c] of classById) if (c.prefix === currentPrefix) {
    addClass(String(c.teacherId), c.name);
    for (const sub of subjectById.values()) if (cid(sub.classId) === id) addClass(sub.teacherId, c.name);
  }
  for (const sec of objects(tables.section)) {
    const c = classById.get(cid(sec.class_id));
    if (c?.prefix === currentPrefix) addClass(String(sec.teacher_id), c.name);
  }
  const staff = [];
  const userSeen = new Set();
  const username = (email, fallback) => {
    let u = decode(email).toLowerCase();
    if (!/^[a-z0-9._@+-]{3,60}$/.test(u) || userSeen.has(u)) u = fallback;
    userSeen.add(u);
    return u;
  };
  for (const a of objects(tables.admin)) {
    staff.push({ staff_id: `admin-${a.admin_id}`, username: username(a.email, `admin${a.admin_id}`), full_name: personName(a.name) || `Administrator ${a.admin_id}`,
      email: decode(a.email), role: 'admin', password: safeHash(a.password), classes: '' });
    bump(summary.staff, 'admin');
  }
  for (const t of objects(tables.teacher)) {
    const active = String(t.status ?? '1') === '1';
    if (!active) { bump(summary.skipped, 'inactive teachers'); continue; }
    staff.push({ staff_id: `teacher-${t.teacher_id}`, username: username(t.email, `teacher${t.teacher_id}`), full_name: personName(t.name),
      email: decode(t.email), role: 'staff', password: safeHash(t.password), classes: [...(currentClassNamesByTeacher.get(String(t.teacher_id)) || [])].sort().join(';') });
    bump(summary.staff, 'teacher');
  }

  const resultRows = [...results.values()].map((x) => x.row);
  summary.results.imported = resultRows.length;
  summary.currentSession = current;
  summary.sessions = sessions;
  const subjects = [...new Set(resultRows.map((r) => r.subject).concat([...subjectById.values()].map((s) => s.name).filter(Boolean)))].sort();

  return {
    files: {
      'classes.csv': [...classRows.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })),
      'subjects.csv': subjects.map((name) => ({ name })),
      'staff.csv': staff,
      'students.csv': students,
      'results.csv': resultRows,
    },
    attention,
    summary,
  };
}

function toCsv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    // Prefix cells that a spreadsheet would treat as a formula.
    const safe = /^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return `${[cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')}\n`;
}

module.exports = { convert, toCsv, className, subjectName, normDob };
