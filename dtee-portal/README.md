# DTEE Schools: website and portal

A replacement for the school website (dteeschools.com.ng) and student portal (app.dteeschools.com.ng).
It is built for strong security and a data migration that is safe to verify and repeat.

> **Content note:** the existing sites could not be reached from the build environment, so the
> public text (about us, admission steps) lives in `config/site.json`; review it before going live.
> Edit that file, or send the real content and it will be filled in.

## What it does

| Who | Features |
| --- | --- |
| Public | Home, About, Admissions, News, Contact, **result checker with scratch-card PIN** |
| Students | Sign in with admission number; view published report cards (position in class), view fees |
| Parents | One login for all their children; report cards and fee balances for **their own children only** |
| Teachers | Enter CA1 / CA2 / Exam scores for **assigned classes only**; totals and grades computed by the server |
| Bursar | Search students, raise bills, record payments (duplicate references blocked), list of outstanding balances |
| Admin | Users, students, classes, subjects, sessions and terms, class-teacher assignment, publish or lock results, PIN batches (print or CSV), announcements, audit log, migration history |

Nigerian conventions are built in: three terms per session (`2025/2026`), WAEC-style grades
A1–F9 (editable in `config/site.json`), amounts in naira stored as kobo, and dates in DD/MM/YYYY.

## Quick start (local)

```bash
cd dtee-portal
npm ci
npm run create-admin -- admin "School Administrator"   # prints a one-time password
npm run dev                                            # http://localhost:3000
npm test                                               # 32 automated tests
```

You need Node.js 22.13 or newer (22 or 24 on cPanel); older versions are past end of support and are refused at start-up.
The database is SQLite, built into Node: there is no database server to install or patch, and the whole school's
data is one file that is easy to back up.

At first sign-in the admin must change the temporary password and enrol in two-factor
authentication with an authenticator app (Google Authenticator, Microsoft Authenticator or Authy).

## Going live

**cPanel hosting:** follow [CPANEL.md](CPANEL.md), a step-by-step guide covering Setup Node.js App, HTTPS,
the settings file, the first admin, the System check page, nightly backups by cron, migration and switch-over.
It works without Terminal access.

After installing, sign in as admin and open **System** to confirm HTTPS, the address, visitor-IP detection,
file permissions and backups are all OK.

**Back up `secrets.json` with the database.** Without it, scratch-card PINs that have already been sold stop working.

On your own server, in a Proxmox container (CT), VM or VPS, follow [SELFHOST.md](SELFHOST.md): one script
(`deploy/ct/install.sh`) installs Node.js, the service, nightly backups and HTTPS (Caddy, Cloudflare Tunnel, or your own proxy
such as Traefik over WireGuard), plus a LAN test mode to try it before going public.

Then migrate the data: see [MIGRATION.md](MIGRATION.md).

## Layout

```
src/
  app.js, server.js, config.js, db.js (schema + migrations), secrets.js
  security/   password (scrypt + legacy hash upgrade), session, csrf, totp (2FA), ratelimit, audit
  services/   results (grading, report card, class position), pins (scratch cards)
  routes/     public, auth, portal (students/parents/teachers/bursar), admin
  migration/  importer.js (legacy CSV import)
views/        EJS templates (escaped by default, no inline scripts)
scripts/      create-admin, migrate-legacy, generate-pins, backup
migration/    mapping.example.json + sample legacy CSVs
deploy/       self-hosting: installer for a container/VPS (ct/), systemd units, nginx example
```

See [SECURITY.md](SECURITY.md) for the security design.
