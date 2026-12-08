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
