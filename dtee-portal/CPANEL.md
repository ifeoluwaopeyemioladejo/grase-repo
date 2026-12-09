# Installing the portal on cPanel

This guide assumes a cPanel account with **Setup Node.js App** (CloudLinux Node.js Selector). Most Nigerian
and international cPanel hosts include it. It takes about 30 minutes.

> Throughout, replace `USER` with your cPanel username and `portal.dteeschools.com.ng` with the address you
> choose. Install on a **new subdomain** first. Point `app.dteeschools.com.ng` at the new portal only after
> testing and migrating (step 12).

## 0. Check the host supports it

cPanel → **Software → Setup Node.js App** → **Create Application** → open the *Node.js version* list.
You need **22.x or 24.x** (22.13 or newer). If the page or the version is missing, ask your host:
*"Please enable the CloudLinux Node.js Selector with Node.js 22 or 24 on my account."*
If they can't, the portal needs a different host, or a small VPS (see `deploy/` for nginx and systemd).

## 1. Create the subdomain and turn on HTTPS

1. cPanel → **Domains → Create A New Domain** → `portal.dteeschools.com.ng`. Untick "Share document root".
2. cPanel → **SSL/TLS Status** → tick the new domain → **Run AutoSSL**. Wait until it shows a valid certificate.
3. cPanel → **Domains** → turn **Force HTTPS Redirect** on for the new domain.

## 2. Upload the files (outside `public_html`)

1. cPanel → **File Manager** → open your **home folder** (`/home/USER`). Do **not** use `public_html`.
2. **Upload** `dtee-portal-cpanel.zip`, then right-click it → **Extract**. You should now have
   `/home/USER/dtee-portal/` containing `package.json`, `src/` and so on.
3. **+ Folder** → create `/home/USER/dtee-data`. The database, backups and secrets live here, away from
   the code, so updates never touch them.

   *Alternative:* cPanel → **Git™ Version Control** can clone the repository and pull updates. Set
   *Application root* in step 4 to the `dtee-portal` folder inside the clone.

## 3. Create the settings file

In File Manager, open `/home/USER/dtee-portal`. Tick **Settings → Show Hidden Files**. Copy `.env.example` to
`.env`, then **Edit** `.env`:

```ini
NODE_ENV=production
PUBLIC_ORIGIN=https://portal.dteeschools.com.ng
DB_PATH=/home/USER/dtee-data/portal.db
TRUST_PROXY=local
COOKIE_SECURE=true
MFA_REQUIRED_ROLES=admin,bursar
```

Right-click `.env` → **Change Permissions** → **600** (only you can read it).

## 4. Create the Node.js application

cPanel → **Setup Node.js App** → **Create Application**:

| Field | Value |
| --- | --- |
| Node.js version | 22.x or 24.x (the newest offered) |
| Application mode | Production |
| Application root | `dtee-portal` |
| Application URL | `portal.dteeschools.com.ng` |
| Application startup file | `src/server.js` |

Click **Create**. Then, on the same page:

1. Click **Run NPM Install** and wait for it to finish.
2. Click **Restart**.
3. Open `https://portal.dteeschools.com.ng`. You should see the school home page.

If you see an error page instead, open `/home/USER/dtee-portal/stderr.log` in File Manager. The portal
explains in plain words what it needs, for example `PUBLIC_ORIGIN must be set…`. See *Troubleshooting* below.

## 5. Create the first administrator

**With Terminal** (cPanel → Advanced → **Terminal**). Copy the *"Enter to the virtual environment"* command
shown at the top of your app's page in Setup Node.js App, paste it into Terminal, then run:

```bash
npm run create-admin -- admin "Head of ICT"
```

**Without Terminal.** In Setup Node.js App, add the environment variables `ADMIN_USERNAME=admin` and
`ADMIN_NAME=Head of ICT`. Click **Save**, then **Run JS script** → `create-admin`. The output shows the temporary password.
**Remove both variables afterwards** and click Save.

Sign in at `/login`. You'll be asked to set a new password and scan a QR code with an authenticator app.

## 6. Run the System check

Sign in as admin → **System** in the top menu. Fix anything marked **Fix** or **Check**:

- **HTTPS / PUBLIC_ORIGIN.** The address must match exactly, starting with `https://`.
- **Visitor IP detection** must show *your* public IP, not `127.0.0.1`. If it shows `127.0.0.1`, change
  `TRUST_PROXY` in `.env` to `1`, restart and check again. This matters because the brute-force limits work
  per visitor.
- **Database location** must be outside `public_html`.

## 7. Nightly backups

cPanel → **Advanced → Cron Jobs** → *Once Per Day* (e.g. 2:15 am). Use this command, adjusting
`USER` and the Node version number to match the path shown on your app's page:

```
/home/USER/nodevenv/dtee-portal/22/bin/node /home/USER/dtee-portal/scripts/backup.js >> /home/USER/dtee-data/backup.log 2>&1
```

Backups go to `/home/USER/dtee-data/backups/` and are kept for 30 days. **Download a copy to another place**
(Google Drive or a flash drive) at least weekly. A backup that only lives on the same server does not
protect you if the account is lost. The System check shows when the last backup ran.

## 8. Fill in the school details

Edit `/home/USER/dtee-portal/config/site.json` (name, motto, address, phone, email, about text,
admission steps, grading scale, and `defaultScoreScheme`: the score format a new score sheet starts with,
`"40-60"` for CA 40 + Exam 60 or `"20-20-60"` for CA 1 20 + CA 2 20 + Exam 60), then **Restart** the app.
Teachers can switch any sheet to the other format on the score-entry page.

## 9. Academic setup

Admin → **Academics**: add the session (e.g. `2025/2026`), classes and subjects, mark the current term, and
assign class teachers. *Skip this if you are migrating: the import creates them.*

## 10. Migrate the old portal's data

**a. Export the old database.** cPanel → **Databases → phpMyAdmin** → click `dteescho_app` on the left →
**Export** → *Quick*, format **SQL** → **Export**. A file like `dteescho_app.sql` downloads.

**b. Upload it outside `public_html`.** File Manager → `/home/USER` → **+ Folder** `dtee-migration` →
upload the `.sql` file into it.

**c. Convert it** into import files (they are written to `/home/USER/dtee-data/legacy-csv/`):

- *Terminal* (after the *"Enter to the virtual environment"* command):
  `npm run convert-legacy -- --dump /home/USER/dtee-migration/dteescho_app.sql`
- *No Terminal:* Setup Node.js App → your app → **Add Variable** `CONVERT_DUMP` =
  `/home/USER/dtee-migration/dteescho_app.sql` → **Save** → **Run JS script** → `convert-legacy`.

The output shows how many students, staff and results were found. Download
`dtee-data/legacy-csv/needs-attention.csv` and give it to whoever manages results (scores that need fixing,
students not yet moved to a 2026/2027 class).

**d. Rehearse** (writes nothing):

- *Terminal:*
  `npm run migrate -- --source /home/USER/dtee-data/legacy-csv --mapping migration/legacy-app.mapping.json --no-student-logins`
- *No Terminal:* add variables `MIGRATE_SOURCE` = `/home/USER/dtee-data/legacy-csv`,
  `MIGRATE_MAPPING` = `/home/USER/dtee-portal/migration/legacy-app.mapping.json`,
  `MIGRATE_STUDENT_LOGINS` = `false` → **Save** → **Run JS script** → `migrate`.

It must end with `Status: dry-run-ok`.

**e. Import for real:** run the same command with `--live` added (or add the variable `MIGRATE_LIVE` = `true`,
Save, **Run JS script** → `migrate`). The database is backed up first, automatically. It must end with
`Status: committed`.

**f. Clean up straight away.** Remove the `CONVERT_*` and `MIGRATE_*` variables and Save. Download
`dtee-data/credentials/initial-passwords-*.csv` (temporary passwords for staff whose old password was weak),
hand them out privately, then **delete** that CSV, the `dtee-migration` folder and `dtee-data/legacy-csv`.
They contain children's personal data.

**g. After the import:** Admin → **Academics** → assign each teacher to their classes, and check the classes
of the students listed in `needs-attention.csv`.

For other systems (CSV exports and your own mapping file), see [MIGRATION.md](MIGRATION.md).

## 11. Result PINs

Admin → **PINs** → generate a batch → print the cards immediately. They are not shown again.

## 12. Switch over

1. Announce a short freeze on the old portal. Export again and run the live import once more. It only
   updates what changed.
2. Point `app.dteeschools.com.ng` at the new portal:
   - If the old portal is on this same cPanel account, add `app.dteeschools.com.ng` as a domain whose
     traffic goes to the Node.js app.
   - Or edit the app in Setup Node.js App and change *Application URL*.
   - If the old portal is run by an outside vendor or another host, change the DNS **A record** for `app`
     to this server's IP (cPanel → **Zone Editor**, or at your domain registrar), then add the domain here.
   - Then run AutoSSL for it, update `PUBLIC_ORIGIN` in `.env`, and restart.
3. Keep the old portal read-only (or offline with a backup kept) for a few weeks.

## Updating to a new version

Upload and extract the new zip over `/home/USER/dtee-portal`. Your `.env` file and `dtee-data` folder are not
inside the zip, so they are kept. Then **Run NPM Install** → **Restart** → open **System** to confirm.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Incomplete response" / 503 | Open `stderr.log` in the app folder; it states the problem. Restart after fixing. |
| `needs Node.js 22.13 or newer` | Edit the app, choose Node 22 or 24, Run NPM Install, Restart. |
| `Refusing to start: PUBLIC_ORIGIN…` | Set `PUBLIC_ORIGIN=https://your.address` in `.env` (no trailing slash). |
| Forms say "Request origin not allowed" | `PUBLIC_ORIGIN` doesn't match the address in the browser (www, http or a typo). |
| Everyone gets "Too many attempts" | Visitor IP detection is wrong. See step 6 and set `TRUST_PROXY`. |
| Slow at result release time | cPanel → **Resource Usage**. If CPU or memory limits are hit, ask the host for a higher plan. Result checking itself is lightweight. |
| Changes to `.env` or `site.json` not showing | **Restart** the app. |
