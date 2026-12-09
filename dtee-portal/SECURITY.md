# Security design

Each threat below is covered by an automated test in `test/`.

## Accounts and sign-in

| Threat | Control |
| --- | --- |
| Stolen database leading to cracked passwords | **scrypt** (N=2^15, memory-hard) with a per-user salt. Legacy MD5/SHA1 hashes are wrapped in scrypt on import and upgraded at the next sign-in. |
| Password guessing | Per-IP rate limit (20 per 15 min; counters are stored in the database, so they hold across all of cPanel's app processes) plus **account lockout** after 5 failures, with the lock time doubling on repeated failures. The same error message is shown whether or not the username exists, and timing is equalised. |
| Weak or reused passwords | Policy: at least 10 characters, three character classes, no username, no common words. Temporary passwords must be changed at first sign-in. |
| Stolen admin or bursar password | **Two-factor authentication (TOTP) is mandatory** for admin and bursar (configurable). Each code works only once, and 2FA attempts are rate limited. |
| Session hijacking | 256-bit random token in an `HttpOnly; Secure; SameSite=Strict; __Host-` cookie. Only its SHA-256 is stored. A new token is issued at sign-in and after 2FA. Idle timeout is 30 minutes; absolute limit is 12 hours. Changing a password or disabling an account ends all other sessions. |
| Shared or cyber-café computers | `Cache-Control: no-store` on every signed-in page; reminder to sign out. |

## Access control

- Every portal route checks the **role** and then **ownership** of the specific record:
  - Parents see only students linked to them.
  - Students see only themselves.
  - Teachers see only students in their assigned classes.
  - The bursar can't change results; teachers can't see fees.
- Guessing another record's ID returns "Not found", without revealing that the record exists.
- Once results are **published they are locked** for teachers; only admins can correct them, and every change
  is audited.

## Web attacks

| Attack | Control |
| --- | --- |
| CSRF | Origin check plus HMAC-bound double-submit token on every POST, and SameSite=Strict cookies |
| XSS | All templates escape output; strict **Content-Security-Policy** (`script-src 'self'`, no inline scripts); fixed list of flash messages |
| SQL injection | Every query uses bound parameters (`?`); no SQL is built from strings |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options` |
| Open redirect | The `next=` parameter only accepts local paths |
| Information leakage | No `X-Powered-By` header, generic error pages, HSTS, `Referrer-Policy`, `Permissions-Policy` |

## Scratch-card result checker

- PINs are 12 random digits from a cryptographically secure generator, stored as **HMAC-SHA256 with a
  server-side pepper**. A stolen database alone cannot be used to recover PINs.
- A card binds to the first student it is used for, has a limited number of uses and an optional expiry, and can be
  tied to a term.
- Strict per-IP rate limit (10 per 15 minutes). In addition, **each card allows only 5 wrong PINs per hour**, so
  guessing a card's PIN stays slow even if an attacker uses many IP addresses. Every failure is logged in the audit log.
- The visitor IP used for these limits is taken only from the proxy on the same server (Passenger, Apache or nginx).
  Visitor-supplied `X-Forwarded-For` values are ignored.

## Data protection

- The database file and secrets are created owner-only (mode 0600) and belong outside `public_html`. The System check
  page flags either problem. The systemd unit (VPS) runs sandboxed.
- Password hashing runs off the main thread, so one sign-in never stalls the site for others.
- The app refuses to start in production without HTTPS settings or on an unsupported Node.js version.
- An audit log records sign-ins, failures, lockouts, password and 2FA changes, score entry, payments, PIN
  generation, publishing and migrations.
- Money is stored in integer kobo, so there are no rounding errors. Duplicate payment references are refused.
- Nightly backups (`scripts/backup.js`, run by cron) are taken while the app keeps running.

## Operational checklist

- [ ] Admin → System shows everything OK
- [ ] HTTPS only (`COOKIE_SECURE=true`, `PUBLIC_ORIGIN=https://…`)
- [ ] `secrets.json` (next to the database) backed up with it and kept private
- [ ] Credential CSVs from migration deleted after distribution
- [ ] Review Admin → Audit weekly; deactivate staff who leave
- [ ] `npm audit` and Node.js security updates monthly
