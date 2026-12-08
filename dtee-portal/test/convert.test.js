'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { parseDump } = require('../src/migration/sqldump');
const { convert, toCsv, className, subjectName } = require('../src/migration/legacy-app');

const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex');
const strong = sha1('a-long-unique-passphrase');

// A tiny made-up export in the same shape as the old portal's MariaDB dump.
const DUMP = `
CREATE TABLE \`exam\` (
  \`exam_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`comment\` longtext NOT NULL,
  \`timestamp\` longtext NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`exam\` VALUES (9,'2025/2026 session','',''),(10,'2026/2027 Session','2026/2027 Session','2026-11-20');
CREATE TABLE \`class\` (
  \`class_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`name_numeric\` longtext NOT NULL,
  \`teacher_id\` int(11) NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`class\` VALUES (0,'GRADUATED STUDENTS','',0),(12,'S S 2A','',0),(54,'26/27JSS1A','',2),(60,'26/27 SSS1A','',0);
CREATE TABLE \`subject\` (
  \`subject_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`class_id\` int(11) NOT NULL,
  \`teacher_id\` int(11) NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`subject\` VALUES (1,'English language',54,3),(2,'English',54,3),(3,'Creative &amp; Cultural Arts',54,0),(4,'Agric Sci',12,0);
CREATE TABLE \`student\` (
  \`student_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`birthday\` longtext NOT NULL,
  \`sex\` longtext NOT NULL,
  \`password\` longtext NOT NULL,
  \`class_id\` longtext NOT NULL,
  \`roll\` longtext NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`student\` VALUES (1,'OKAFOR TOLU GRACE','2013-03-12','Female','NIL','54','100001'),(2,'Bello Ibrahim','Invalid date','Male','${sha1('1234')}','00','100002'),(3,'ADE O\\'NEIL','','male','${strong}','12','100003'),(4,'EZE CHIDI','','Male','NIL','12','100004');
CREATE TABLE \`teacher\` (
  \`teacher_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`email\` longtext NOT NULL,
  \`password\` longtext NOT NULL,
  \`status\` int(11) NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`teacher\` VALUES (2,'MR ADEYEMI','Adeyemi@Example.com','${sha1('password')}',1),(3,'Mrs Funke','funke@example.com','${strong}',1);
CREATE TABLE \`admin\` (
  \`admin_id\` int(11) NOT NULL,
  \`name\` longtext NOT NULL,
  \`email\` longtext NOT NULL,
  \`password\` longtext NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`admin\` VALUES (1,'Head Admin','head@example.com','${sha1('')}');
CREATE TABLE \`mark\` (
  \`mark_id\` int(11) NOT NULL,
  \`student_id\` int(11) NOT NULL,
  \`subject_id\` int(11) NOT NULL,
  \`exam_id\` int(11) NOT NULL,
  \`class_id\` int(11) NOT NULL,
  \`class_score3\` int(11) NOT NULL,
  \`exam_score\` int(11) NOT NULL,
  \`term_one_ca\` int(11) NOT NULL,
  \`term_one_exam\` int(11) NOT NULL,
  \`third_one_ca\` int(11) NOT NULL,
  \`third_one_exam\` int(11) NOT NULL
) ENGINE=MyISAM;
INSERT INTO \`mark\` VALUES (1,1,1,10,54,0,0,30,50,0,0),(2,1,2,10,54,0,0,35,50,0,0),(3,1,3,10,54,0,0,0,0,0,0),
(4,3,4,9,12,25,40,20,30,38,55),(5,3,4,9,12,0,0,0,0,570,10),(6,99,1,10,54,0,0,10,10,0,0),(7,1,77,10,54,0,0,10,10,0,0),(8,4,4,10,12,0,0,15,20,0,0);
`;

test('dump reader handles escapes, multi-row inserts and column order', () => {
  const t = parseDump(DUMP);
  assert.deepEqual(t.student.columns, ['student_id', 'name', 'birthday', 'sex', 'password', 'class_id', 'roll']);
  assert.equal(t.student.rows[2][1], "ADE O'NEIL");
  assert.equal(t.mark.rows.length, 8);
  const t2 = parseDump("CREATE TABLE `x` (\n  `a` int,\n  `b` text\n);\nINSERT INTO `x` (`b`, `a`) VALUES ('it''s\\n',NULL),('z',2);");
  assert.deepEqual(t2.x.rows, [[null, "it's\n"], ['2', 'z']]);
});

test('class and subject names are normalised', () => {
  assert.equal(className('26/27 SS1B').name, 'SSS 1B');
  assert.equal(className('S S 3 C').name, 'SSS 3C');
  assert.equal(className('25/26 JSS1A').name, 'JSS 1A');
  assert.equal(className('26/27 Nur 1').name, 'Nursery 1');
  assert.equal(className('ss3').name, 'SSS 3');
  assert.equal(className('GRADUATED STUDENTS').graduated, true);
  assert.equal(subjectName('Creative &amp; Cultural Arts'), 'Cultural and Creative Arts');
  assert.equal(subjectName('English'), 'English Language');
  assert.equal(subjectName('Further maths'), 'Further Mathematics');
  assert.equal(subjectName('home economics'), 'Home Economics');
});

test('legacy portal export converts into importer CSVs with safe passwords and flagged problems', () => {
  const { files, attention, summary } = convert(parseDump(DUMP));
  const st = Object.fromEntries(files['students.csv'].map((s) => [s.student_id, s]));
  assert.equal(summary.currentSession, '2026/2027');
  assert.equal(st[1].status, 'active');
  assert.equal(st[1].class, 'JSS 1A');
  assert.equal(st[1].full_name, 'Okafor Tolu Grace');
  assert.equal(st[2].status, 'graduated');           // class "00" = GRADUATED STUDENTS
  assert.equal(st[2].date_of_birth, '');               // "Invalid date" dropped
  assert.equal(st[2].password, '');                    // sha1("1234") is a common password
  assert.equal(st[3].status, 'withdrawn');             // no current class, no current marks
  assert.equal(st[3].password, strong);
  assert.equal(st[4].status, 'active');                // has current marks in an old class...
  assert.ok(attention.some((a) => a.student_legacy_id === '4' && /older class/.test(a.issue))); // ...and is flagged

  const staff = Object.fromEntries(files['staff.csv'].map((s) => [s.staff_id, s]));
  assert.equal(staff['teacher-2'].username, 'adeyemi@example.com');
  assert.equal(staff['teacher-2'].password, '');       // "password" is not carried over
  assert.equal(staff['teacher-2'].classes, 'JSS 1A');  // class teacher of 26/27 JSS1A
  assert.equal(staff['teacher-3'].classes, 'JSS 1A');  // subject teacher there
  assert.equal(staff['admin-1'].role, 'admin');
  assert.equal(staff['admin-1'].password, '');         // empty-password hash

  const res = files['results.csv'];
  const eng = res.filter((r) => r.student_legacy_id === '1' && r.subject === 'English Language');
  assert.equal(eng.length, 1);                          // "English" and "English language" merged
  assert.deepEqual([eng[0].ca1, eng[0].exam], [35, 50]); // latest entry kept
  assert.ok(attention.some((a) => /two different scores/.test(a.issue)));
  assert.ok(!res.some((r) => r.subject === 'Cultural and Creative Arts')); // 0 + 0 = never entered
  const agric = res.filter((r) => r.student_legacy_id === '3').map((r) => `${r.term}:${r.ca1}+${r.exam}`).sort();
  assert.deepEqual(agric, ['First Term:20+30', 'Second Term:25+40', 'Third Term:38+55']);
  assert.ok(attention.some((a) => /out of range/.test(a.issue) && a.ca === 570));
  assert.equal(summary.skipped['marks of deleted students'], 1);
  assert.equal(summary.skipped['marks for deleted subjects'], 1);
});

test('CSV output neutralises spreadsheet formulas', () => {
  const csv = toCsv([{ a: '=HYPERLINK("x")', b: '-5', c: 'x,y' }]);
  assert.equal(csv, 'a,b,c\n"\'=HYPERLINK(""x"")",-5,"x,y"\n');
});

test('converted files import cleanly with the shipped mapping', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { open } = require('../src/db');
  const { runImport } = require('../src/migration/importer');
  const { verifyPassword } = require('../src/security/password');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'legacy-'));
  const { files } = convert(parseDump(DUMP));
  for (const [name, rows] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), toCsv(rows));
  const mapping = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'migration', 'legacy-app.mapping.json'), 'utf8'));
  const db = open(':memory:');
  const report = runImport(db, { sourceDir: dir, mapping, dryRun: false, createStudentLogins: false });
  assert.equal(report.status, 'committed', JSON.stringify(report.errors));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM students').get().n, 4);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM results').get().n, files['results.csv'].length);
  assert.deepEqual(db.prepare('SELECT DISTINCT scheme FROM results').all().map((r) => r.scheme), ['40-60']);
  const s = db.prepare("SELECT last_name, first_name, other_names FROM students WHERE admission_no = '100001'").get();
  assert.deepEqual({ ...s }, { last_name: 'Okafor', first_name: 'Tolu', other_names: 'Grace' });
  const funke = db.prepare("SELECT password_hash, must_change_password FROM users WHERE username = 'funke@example.com'").get();
  assert.ok(verifyPassword('a-long-unique-passphrase', funke.password_hash));
  assert.equal(funke.must_change_password, 1);
  assert.equal(report.credentialsIssued, 2); // teacher with "password" and admin with empty password
  fs.rmSync(dir, { recursive: true });
});
