# Moving data from the old portal

The importer is built so that cut-over is **safe and repeatable**:

- **Dry run by default.** It imports everything inside a transaction, checks it, then rolls back and reports
  exactly what *would* happen.
- **All or nothing.** A live run is one database transaction. If anything fails, nothing is written.
- **Automatic backup** of the new database before every live run (`data/backups/`).
- **Re-runnable.** Records are matched on the old system's IDs, admission numbers and
  (student, subject, term). Running it again updates records instead of duplicating them, so you can do a trial
  import early and a final "delta" import on cut-over day.
- **Checked.** After import, every record written is read back and compared with the source.
  Fee **billed and paid totals** are reconciled to the kobo. Any mismatch aborts the run.
- **Strict validation.** Bad rows (unknown term, impossible score, bad date, duplicate admission number,
  orphan result) are listed with their CSV line numbers, and the run stops unless you pass `--allow-partial`.
- **Audit trail.** Each run is logged with a SHA-256 checksum of the source files
  (Admin → Audit → Data migration runs), and a full JSON report is saved.

## From the current D-TEE portal (dteescho_app) — ready-made

The old portal's database can be converted directly, with no CSV exporting or column mapping by hand.

1. In the old cPanel, open **phpMyAdmin → `dteescho_app` → Export → Quick → SQL** and download the `.sql`
   file. (A cPanel **Backup → MySQL database** download works too, after un-gzipping it.)
2. Upload it **outside `public_html`**, e.g. `/home/USER/dtee-migration/dteescho_app.sql`.
3. Convert it (writes CSVs into `dtee-data/legacy-csv/`, readable by your account only):

   ```bash
   npm run convert-legacy -- --dump /home/USER/dtee-migration/dteescho_app.sql
   ```

   No Terminal: set `CONVERT_DUMP` to the file path → Save → **Run JS script** → `convert-legacy`.
4. Open `dtee-data/legacy-csv/needs-attention.csv`. It lists rows a person should check:
   impossible scores (e.g. a CA of 570) that were **not** imported, subjects entered twice for the same
   term with different scores (the latest entry is kept), and students who have current-session marks but
   were never moved into a current-session class.
5. Rehearse, then import, exactly as in Step 3 below, using the ready-made mapping and no student logins:

   ```bash
   npm run migrate -- --source ../dtee-data/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins
   npm run migrate -- --source ../dtee-data/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins --live
   ```

How the old data is read:

| Old portal | New portal |
|---|---|
| One "exam" per session (e.g. "2025/2026 session") | Academic session 2025/2026 with three terms |
| `term_one_ca` + `term_one_exam` | First Term: CA + Exam, in the "CA (40) + Exam (60)" format |
| `class_score3` + `exam_score` | Second Term: CA + Exam |
| `third_one_ca` + `third_one_exam` | Third Term: CA + Exam |
| CA 0 and exam 0 | Never entered: skipped |
| Class "26/27 SS1B", "S S 2A", "25/26 Nur 1" | "SSS 1B", "SSS 2A", "Nursery 1" |
| Subject spellings ("Agric Sci", "Chemisrty", "English", "P.H.E") | One name each ("Agricultural Science", "Chemistry", "English Language", "Physical and Health Education") |
| `roll` | Admission number |
| Student in a current-session class, or with current-session marks | Active |
| Class "GRADUATED STUDENTS", or last seen in SSS 3 | Graduated |
| Everyone else | Withdrawn (kept, with all their results, for transcripts) |
| Teacher / admin email | Username |

Passwords: the old portal stored SHA-1 hashes. Those are wrapped in scrypt on import and upgraded at first
sign-in. Hashes of **common passwords** ("password", "1234", empty, …) or shared by three or more accounts are
**not** carried over: those people get a temporary password from the credentials file instead. Student
accounts are not created (the old portal had none in use); students and parents check results with a
scratch-card PIN, or you can create parent accounts later.

Not carried over: marks whose student or subject was deleted in the old portal (they cannot be attributed),
attendance, psychomotor/affective ratings, term comments, library, hostel and transport records.
The older `dteescho_main` database (an earlier system, last used in 2023) is not imported: it holds only
2022/2023 second-term scores in a different format, while `dteescho_app` has the full 2022/2023 session.

## Step 1: export from the old portal

Most hosted Nigerian school portals run on PHP and MySQL. In phpMyAdmin (cPanel), open each table and use
**Export → CSV**, ticking "Put columns names in the first row". You need some or all of:

| File | One row per | Must contain |
| --- | --- | --- |
| `classes.csv` | class | class name |
| `subjects.csv` | subject | subject name |
| `parents.csv` | parent/guardian | old ID, name, and username or phone or email |
| `staff.csv` | staff member | old ID, username, name; optional role and form classes (`JS1;JS2`) |
| `students.csv` | student | admission number, names; optional class, gender, date of birth, parent |
| `results.csv` | student × subject × term | admission number (or old student ID), subject, session, term, CA1/CA2/Exam **or** total |
| `fees.csv` | bill | old fee ID, admission number, amount, amount paid |

If parents are stored on the student row (`parent_name`, `parent_phone`), that works too: one parent
account is created per phone number and all of that parent's children are linked to it.

**Passwords.** If the old table has a password column, also map its scheme in `password_scheme`
(`md5`, `sha1`, `sha256`, `bcrypt` for PHP `password_hash`, or `plain`).

- Users keep their old password, so nobody is locked out on launch day.
- Weak MD5/SHA1 hashes are *wrapped* in scrypt and never stored as they were. They are replaced by a strong
  hash at the user's next sign-in.
- After signing in, every migrated user is asked to choose a new password. Set
  `"force_password_change": false` to turn this off.
- Accounts without a password get a random temporary one. These are listed in
  `data/credentials/initial-passwords-*.csv` (owner-only file permissions) for printing slips.
  **Delete that file once the slips are handed out.**

## Step 2: map the columns

Copy `migration/mapping.example.json` and edit the right-hand side to match **your** CSV headers.
`valueMaps` turns old codes into clean values. Examples: `"JS1": "JSS 1"`, `"Accountant": "bursar"`, and terms
such as `1st` / `First` / `1` become `First Term`. Classes, subjects and sessions referenced in the data
are created automatically and listed in the report.

## Step 3: rehearse, then go live

On cPanel without Terminal, use environment variables and **Run JS script** instead. See CPANEL.md step 10.

```bash
# 1. Rehearse as often as needed (writes nothing):
npm run migrate -- --source /path/to/export --mapping my-mapping.json

# 2. Fix the reported rows, re-export, repeat until "Status: dry-run-ok" with no errors.

# 3. Live import (backs up first):
npm run migrate -- --source /path/to/export --mapping my-mapping.json --live

# 4. On cut-over day: freeze the old portal, export again, run the live import once more (delta).
```

Example output on the bundled sample (`migration/sample/`):

```
entity          read    inserted  updated  skipped
students        3       3         0        0
results         5       5         0        0
fees            3       3         0        0
OK   students read back: expected 3, got 3
OK   results read back with same totals: expected 5, got 5
OK   fees billed total (kobo): expected 24500000, got 24500000
OK   fees paid total (kobo): expected 13500000, got 13500000
Status: dry-run-ok
```

## Step 4: after cut-over

- Spot-check a few report cards and fee balances against the old portal.
- Publish the terms whose results families should see (Admin → Academics → Publish).
- Point the domain at the new server and keep the old portal read-only for a few weeks.
- To undo a live run, stop the app and copy `data/backups/pre-migration-<time>.db` back over `portal.db`.

### Not migrated

- **Old scratch-card PINs.** If the old system stored them in plain text, they could be imported, but it is
  safer to issue new cards (Admin → PINs).
- Photos and uploaded documents.
- Old payment-gateway transaction logs. Each migrated bill gets one consolidated "paid" amount.
