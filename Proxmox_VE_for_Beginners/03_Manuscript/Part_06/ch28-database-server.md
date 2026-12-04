# Chapter 28 — Building a Database Server {#ch28}

Most real applications — content management systems, wikis, ticketing tools, accounting packages — store their data in a database. You *could* run a database as one more container inside vm-docker01, but databases have different needs from web front ends: they hold the most valuable data, benefit from steady resources and need their own backup method. In this chapter you build **ct-db01** (container ID 202, 192.168.10.202), an unprivileged LXC container running **PostgreSQL**, a powerful open-source relational database.

You will create the HT Lab application database `htapp` and its login role `htapp_user`, configure PostgreSQL to accept network connections **only from vm-docker01** (192.168.10.110), enforce the same restriction with the Proxmox firewall, schedule nightly dumps with retention, practise a restore into a test database, and learn the basics of monitoring. Finally, you will see why database dumps are needed even though Proxmox backs up the whole container.

## 28.1 Learning objectives

After this chapter you will be able to:

- explain why HT Lab runs its database in a separate container;
- create ct-db01 and install PostgreSQL from Debian 13's repository;
- create a database and a login role with a password stored as a SCRAM hash;
- configure `listen_addresses` and `pg_hba.conf` to allow only the Docker host;
- add a Proxmox firewall rule limiting TCP 5432 to vm-docker01;
- test connectivity from vm-docker01 with the `psql` client;
- schedule nightly `pg_dump` backups with a systemd timer and retention;
- restore a dump into a test database with `pg_restore`;
- monitor connections and database size with `pg_stat_activity` and related views;
- explain why application-consistent dumps complement VM and container backups;
- outline the MariaDB alternative.

**Prerequisites**

- Creating unprivileged containers from the `debian-13-standard` template (Chapter 17).
- Proxmox firewall configuration (Chapter 22).
- vm-docker01 (Chapter 25) for client testing.
- SSH access as `htadmin` with sudo in your containers.

## 28.2 PostgreSQL concepts for beginners

A **relational database** stores data in tables of rows and columns and is queried with SQL (Structured Query Language). PostgreSQL runs as a server process that clients connect to over the network (TCP port 5432 by default) or through a local socket file.

Key terms:

- **Cluster** — in PostgreSQL, one server instance with its own data directory, which can hold many databases. Debian names its default cluster `17 main` (version 17, cluster name `main`) on Debian 13.
- **Database** — a named collection of tables, such as `htapp`.
- **Role** — a user or group. A role with the `LOGIN` attribute can connect; ownership and privileges are granted to roles.
- **`postgres`** — both the operating-system user that runs the server and the database superuser role. Use it only for administration.
- **`pg_hba.conf`** — the host-based authentication file that decides which roles may connect to which databases, from which addresses, using which authentication method.
- **SCRAM-SHA-256** — the Salted Challenge Response Authentication Mechanism, PostgreSQL's modern password method. The password never crosses the network, and the server stores only a salted hash.

Debian 13 ships PostgreSQL 17. Configuration files live in `/etc/postgresql/17/main/` and data in `/var/lib/postgresql/17/main/`. If your system has a different version, substitute its number in the paths below.

## 28.3 Why a separate database container

HT Lab could run PostgreSQL in Docker. Placing it in its own LXC container instead has advantages that matter for a beginner's first production-style setup:

- **Independent lifecycle.** You can update, restart or restore vm-docker01 without touching the database, and vice versa.
- **Clear security boundary.** The database has one network address and one firewall policy: only the Docker host may connect.
- **Native packages and tools.** Debian's packaging provides tidy cluster management (`pg_lsclusters`, `pg_ctlcluster`), security updates via `apt` and the standard logs.
- **Efficient resources.** A container uses little overhead, and PostgreSQL benefits from near-native disk performance.
- **Separate backups.** ct-db01 is one of HT Lab's two "critical" guests in the backup plan (Chapter 30).

## 28.4 Creating ct-db01

### 28.4.1 In the web interface

1. Click **Create CT**.
2. **General:** Node `pve01`, CT ID `202`, Hostname `ct-db01`, tick **Unprivileged container**, set a root password or (better) paste your SSH public key.
3. **Template:** storage `local`, template `debian-13-standard`.
4. **Disks:** storage `tank-zfs`, size `16` GiB.
5. **CPU:** 2 cores. **Memory:** 2048 MiB, swap 512 MiB.
6. **Network:** bridge `vmbr0`, IPv4 static `192.168.10.202/24`, gateway `192.168.10.1`, tick **Firewall**.
7. **DNS:** domain `htlab.internal`, server `192.168.10.1`.
8. **Confirm**, tick **Start after created**, and finish.

Then under **202 › Options**, set **Start at boot** to Yes.

::: {.screenshot id="fig-28-01"}
**Figure 28.1 —** Create CT wizard, Network tab for ct-db01 with static IP 192.168.10.202/24 and Firewall ticked.
*Capture:* Create CT dialog, Network step: Bridge vmbr0, IPv4 Static, 192.168.10.202/24, Gateway 192.168.10.1, Firewall checkbox ticked.
:::

### 28.4.2 On the command line

Find the exact template file name with `pveam list local`, then:

```bash
pct create 202 local:vztmpl/<debian-13-standard-template>.tar.zst \
  --hostname ct-db01 --unprivileged 1 \
  --cores 2 --memory 2048 --swap 512 \
  --rootfs tank-zfs:16 \
  --net0 name=eth0,bridge=vmbr0,ip=192.168.10.202/24,gw=192.168.10.1,firewall=1 \
  --nameserver 192.168.10.1 --searchdomain htlab.internal \
  --features nesting=1 --onboot 1 \
  --ssh-public-keys /root/.ssh/htadmin.pub
pct start 202
```

Replace `<debian-13-standard-template>` with the name `pveam` shows and the key path with your own. Then enter the container with `pct enter 202`, update it (`apt update && apt full-upgrade`), and create the `htadmin` user with sudo as you did in Chapter 17.

## 28.5 Installing PostgreSQL

Inside ct-db01, as root:

```bash
apt update
apt install postgresql
```

The `postgresql` package is a small "meta-package" that depends on the default server version for Debian 13. Debian creates and starts the `17 main` cluster automatically. Check it:

```bash
pg_lsclusters
systemctl status postgresql --no-pager
```

```text
Example output (illustrative — your values will differ)
Ver Cluster Port Status Owner    Data directory              Log file
17  main    5432 online postgres /var/lib/postgresql/17/main /var/log/postgresql/postgresql-17-main.log
```

At this point PostgreSQL listens only on `localhost`, so nothing on the network can reach it yet. That is a safe default; you will open it deliberately and narrowly.

## 28.6 Creating the database and role

Administrative commands run as the `postgres` operating-system user. Create the login role first, without a password on the command line:

```bash
sudo -u postgres createuser --login htapp_user
```

Now set the password interactively with `psql`'s `\password` command. It prompts twice, hashes the password with SCRAM-SHA-256 on the client side and sends only the hash, so the clear-text password never appears in shell history or server logs:

```bash
sudo -u postgres psql
```

```text
postgres=# \password htapp_user
Enter new password for user "htapp_user":
Enter it again:
postgres=# \q
```

(The prompts above show the interaction, not captured output.) Store the password in your password manager; the application on vm-docker01 will need it.

Create the database owned by the application role:

```bash
sudo -u postgres createdb --owner=htapp_user htapp
```

Making `htapp_user` the owner means it can create tables in the database's `public` schema (in PostgreSQL 15 and later, ordinary roles cannot create objects in `public` unless they own the database or are granted the privilege). By default every role may *connect* to every database; tighten that so only the application role can reach `htapp`:

```bash
sudo -u postgres psql -c \
  "REVOKE CONNECT ON DATABASE htapp FROM PUBLIC;"
sudo -u postgres psql -c \
  "GRANT CONNECT ON DATABASE htapp TO htapp_user;"
```

Confirm the password is stored as a SCRAM hash (the output should begin with `SCRAM-SHA-256$`):

```bash
sudo -u postgres psql -Atc \
  "SELECT left(rolpassword, 14) FROM pg_authid \
   WHERE rolname = 'htapp_user';"
```

## 28.7 Allowing network access — narrowly

Two files control network access: `postgresql.conf` decides *which addresses the server listens on*, and `pg_hba.conf` decides *who may authenticate*.

### 28.7.1 listen_addresses

Edit `/etc/postgresql/17/main/postgresql.conf` and find the commented `listen_addresses` line. Set it to the loopback interface and the container's own LAN address only:

```ini
listen_addresses = 'localhost,192.168.10.202'
```

Also confirm (or set) the password method used for newly set passwords. SCRAM is the default in current PostgreSQL versions, but making it explicit documents your intent:

```ini
password_encryption = scram-sha-256
```

### 28.7.2 pg_hba.conf

Open `/etc/postgresql/17/main/pg_hba.conf`. Rules are read top to bottom and the **first match wins**. Leave Debian's existing local rules in place and add one line near the end of the file, after the existing `host` entries for 127.0.0.1 and ::1:

```text
# TYPE  DATABASE  USER        ADDRESS            METHOD
host    htapp     htapp_user  192.168.10.110/32  scram-sha-256
```

This line says: a TCP connection *from exactly 192.168.10.110* (the `/32` means a single address), to database `htapp`, as role `htapp_user`, must authenticate with SCRAM-SHA-256. Any other combination — another address, another database, another role — matches no rule and is rejected. The companion file `06_Companion_Resources/examples/postgresql/pg_hba.conf.snippet` contains this line with comments.

::: note
**Why vm-docker01's address works for containers.** Docker containers on a bridge network reach the outside world through network address translation on vm-docker01. When an application container connects to ct-db01, PostgreSQL sees the VM's address, 192.168.10.110, not the container's internal address. That is why one `/32` rule covers every container on the host.
:::

::: tip
Debian enables TLS in PostgreSQL by default with a self-signed certificate, and `psql` will use it when available. To *require* encryption from the Docker host, change `host` to `hostssl` in the line above. For a single trusted LAN this is optional; on a shared or routed network it is strongly recommended.
:::

### 28.7.3 Applying and checking

`listen_addresses` needs a restart; `pg_hba.conf` changes need only a reload, but a restart covers both:

```bash
systemctl restart postgresql
ss -tlnp | grep 5432
```

```text
Example output (illustrative — your values will differ)
LISTEN 0 200 127.0.0.1:5432      0.0.0.0:* users:(("postgres",...))
LISTEN 0 200 192.168.10.202:5432 0.0.0.0:* users:(("postgres",...))
```

If PostgreSQL fails to start, read `/var/log/postgresql/postgresql-17-main.log`; a typing mistake in either file is the usual cause.

## 28.8 Enforcing it with the Proxmox firewall

`pg_hba.conf` is the database's own defence. The Proxmox firewall adds a second, independent layer: packets from anywhere other than vm-docker01 never reach PostgreSQL at all.

::: warning
**Firewall change.** Enabling the firewall on ct-db01 with an input policy of DROP blocks *everything* you have not explicitly allowed, including SSH. *Check first:* add the `admin` group below before enabling the firewall or changing the policy. *Recover:* the **Console** tab for CT 202 in the Proxmox web interface does not depend on the guest firewall; alternatively, untick **Enable** under **202 › Firewall › Options**.
:::

Chapter 22 (Section 22.7.2) planned this rule set and asked you to apply it once ct-db01 existed. In the web interface, select **202 (ct-db01) › Firewall**, use **Insert: Security Group** to add the `admin` group (SSH and ping from `+management`), then **Add** one incoming rule for PostgreSQL:

| Direction | Action | Protocol / macro | Dest. port | Source |
|---|---|---|---|---|
| in | (group) | `GROUP admin` | 22, ping | `+management` |
| in | ACCEPT | tcp | 5432 | 192.168.10.110 |

Table 28.1 — Firewall rules for ct-db01

Then open **Firewall › Options**, set **Input Policy** to `DROP` and set **Firewall** to `Yes`. Confirm the container's `net0` has its firewall option enabled (you ticked it at creation).

::: {.screenshot id="fig-28-02"}
**Figure 28.2 —** ct-db01 firewall rules allowing PostgreSQL from vm-docker01 only and SSH from the LAN.
*Capture:* 202 (ct-db01) › Firewall: security-group entry admin plus IN ACCEPT tcp 5432 from 192.168.10.110 with comment; Options panel shows Input Policy DROP.
:::

The same configuration as a file on pve01, `/etc/pve/firewall/202.fw`:

```ini
[OPTIONS]
enable: 1
policy_in: DROP

[RULES]
GROUP admin
IN ACCEPT -source 192.168.10.110 -p tcp -dport 5432 -log nolog # docker01 -> PostgreSQL
```

With the masquerade option recommended in Chapter 23, VPN administrators arrive from 192.168.10.203 and are covered by `+management`; if you chose routing without masquerade, make sure 10.10.10.0/24 is in the `management` IP set, as Chapter 23 described. Never forward port 5432 from the router.

## 28.9 Testing from vm-docker01

On vm-docker01, install the PostgreSQL command-line client:

```bash
sudo apt install postgresql-client
```

To avoid typing the password each time — and to keep it out of shell history — store it in `~/.pgpass`, which `psql` reads automatically and which must be readable only by you:

```bash
install -m 600 /dev/null ~/.pgpass
echo "192.168.10.202:5432:htapp:htapp_user:<STRONG-PASSWORD>" >> ~/.pgpass
```

::: tip
The `echo` line above writes the password into your shell history. Either edit `~/.pgpass` with `nano` instead, or prefix the command with a space if your shell is configured to ignore such lines.
:::

Connect and run a test:

```bash
psql "host=192.168.10.202 dbname=htapp user=htapp_user" \
  -c "SELECT current_user, inet_server_addr(), version();"
```

Now create a small table so there is something to back up:

```bash
psql "host=192.168.10.202 dbname=htapp user=htapp_user" <<'SQL'
CREATE TABLE IF NOT EXISTS notes (
  id         serial PRIMARY KEY,
  body       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO notes (body) VALUES ('HT Lab database is working');
SELECT * FROM notes;
SQL
```

::: {.screenshot id="fig-28-03"}
**Figure 28.3 —** psql session from vm-docker01 connected to htapp on 192.168.10.202, showing the notes table.
*Capture:* SSH session on vm-docker01 running the heredoc above; output shows one row.
:::

Applications in containers connect the same way. A Compose service would receive settings such as `DB_HOST=192.168.10.202`, `DB_NAME=htapp`, `DB_USER=htapp_user` and a password from the stack's `.env` file or a Compose secret (Section 25.8). You can test from inside Docker with the official client image:

```bash
docker run --rm -it postgres:17-alpine \
  psql "host=192.168.10.202 dbname=htapp user=htapp_user"
```

Finally, prove the restrictions work. From vm-debian01 (192.168.10.100), the same `psql` command should time out — the Proxmox firewall drops the packets. If you temporarily allowed 5432 from that address in the firewall, PostgreSQL itself would then reject the connection with a message such as `no pg_hba.conf entry for host "192.168.10.100"`. Two locks, each sufficient on its own.

## 28.10 Nightly dumps with retention

**`pg_dump`** produces a consistent snapshot of one database while it is in use, without blocking normal reads and writes. Its **custom format** (`-Fc`) is compressed and lets `pg_restore` restore all or part of the dump, in parallel if needed. Roles and their passwords are *global* objects that `pg_dump` does not include; `pg_dumpall --globals-only` captures them.

HT Lab's plan (HT Lab specification, Section 7) runs dumps at **00:30** each night into `/var/backups/postgresql` — half an hour before the 01:00 Proxmox backup, so each night's container backup contains a fresh dump as well.

### 28.10.1 The backup script

Create the backup directory, owned by `postgres` and private:

```bash
install -d -o postgres -g postgres -m 700 /var/backups/postgresql
```

Copy the companion script `06_Companion_Resources/examples/postgresql/backup-postgres.sh` to `/usr/local/sbin/backup-postgres.sh` (or type it from the listing below) and make it executable with `chmod 755`. Its core is:

```bash
#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/postgresql"
RETENTION_DAYS=14
STAMP="$(date +%Y-%m-%d_%H%M)"
umask 077

# Dump each non-template database in custom format
for DB in $(psql -Atc "SELECT datname FROM pg_database \
    WHERE NOT datistemplate AND datname <> 'postgres'"); do
  TMP="${BACKUP_DIR}/${DB}_${STAMP}.dump.partial"
  pg_dump -Fc -d "${DB}" -f "${TMP}"
  mv "${TMP}" "${BACKUP_DIR}/${DB}_${STAMP}.dump"
done

# Roles and other global objects
pg_dumpall --globals-only > "${BACKUP_DIR}/globals_${STAMP}.sql"

# Retention
find "${BACKUP_DIR}" -type f \
  \( -name '*.dump' -o -name 'globals_*.sql' \) \
  -mtime +"${RETENTION_DAYS}" -delete
```

The script writes each dump to a `.partial` file and renames it only when `pg_dump` succeeds, so a failed run never leaves a truncated file that looks valid. `set -euo pipefail` makes it stop at the first error, and `umask 077` keeps the dumps private. The `find ... -delete` line removes dumps older than 14 days.

::: warning
**The retention step deletes files.** A mistake in `BACKUP_DIR` or the name patterns could delete the wrong files. *Check first:* run the `find` command without `-delete` and read the list. *Recover:* deleted dumps can be recovered only from the Proxmox or PBS backups of ct-db01 (Part Seven).
:::

Run it once by hand as `postgres` and check the result:

```bash
sudo -u postgres /usr/local/sbin/backup-postgres.sh
ls -lh /var/backups/postgresql
```

### 28.10.2 A systemd timer

A **systemd timer** is the modern equivalent of a cron job, with logging in the journal and the ability to catch up on missed runs. Create `/etc/systemd/system/postgres-backup.service`:

```ini
[Unit]
Description=Nightly PostgreSQL dumps (pg_dump)
After=postgresql.service

[Service]
Type=oneshot
User=postgres
ExecStart=/usr/local/sbin/backup-postgres.sh
```

and `/etc/systemd/system/postgres-backup.timer`:

```ini
[Unit]
Description=Run PostgreSQL dumps nightly at 00:30

[Timer]
OnCalendar=*-*-* 00:30:00
Persistent=true

[Install]
WantedBy=timers.target
```

Enable and check:

```bash
systemctl daemon-reload
systemctl enable --now postgres-backup.timer
systemctl list-timers postgres-backup.timer
```

`Persistent=true` means that if ct-db01 was off at 00:30, the dump runs soon after it next starts. View the results of each run with `journalctl -u postgres-backup.service`.

If you prefer cron, the equivalent entry in `/etc/cron.d/postgres-backup` would be `30 0 * * * postgres /usr/local/sbin/backup-postgres.sh`.

### 28.10.3 Getting dumps off the container

Dumps on ct-db01's own disk protect against mistakes inside the database, but not against losing the container. They leave the host in three ways: inside each night's container backup to PBS; inside the weekly backup to nas01 (ct-db01 is a critical guest); and, optionally, by copying them elsewhere (Part Seven).

## 28.11 Restoring into a test database

A backup you have never restored is a hope, not a backup. Practise restoring the latest dump into a *separate* database so production is untouched:

```bash
LATEST=$(ls -1t /var/backups/postgresql/htapp_*.dump | head -n 1)
sudo -u postgres createdb --owner=htapp_user htapp_restoretest
sudo -u postgres pg_restore --dbname=htapp_restoretest \
  --no-owner --role=htapp_user "$LATEST"
```

`--no-owner` with `--role=htapp_user` makes the restored objects belong to `htapp_user`. Check the data:

```bash
sudo -u postgres psql -d htapp_restoretest \
  -c "SELECT count(*) FROM notes;"
```

The count should match production. `pg_restore --list "$LATEST"` shows the dump's table of contents, which is useful when you only need one table.

When you have finished, remove the test database.

::: warning
**`dropdb` permanently deletes a database.** *Check first:* read the name twice — it must be `htapp_restoretest`, never `htapp`. *Recover:* only from a dump or container backup.
:::

```bash
sudo -u postgres dropdb htapp_restoretest
```

To restore *production* after a real incident, you would stop the application on vm-docker01, rename or drop `htapp`, recreate it and restore — Chapter 31 walks through a full recovery.

## 28.12 Resources and basic tuning

ct-db01 has 2 vCPUs and 2 GB of RAM, which comfortably runs a small application database. PostgreSQL's defaults are conservative and safe; for HT Lab, two adjustments in `postgresql.conf` are reasonable:

```ini
shared_buffers = 512MB          # about 25% of the container's RAM
effective_cache_size = 1GB      # planner hint: memory available for caching
```

Restart PostgreSQL after changing `shared_buffers`. Do not tune further without a measured reason; Chapter 36 discusses performance methodically. Watch the container's memory graph in **202 › Summary** after changes: if the container approaches its memory limit, the kernel's out-of-memory killer may stop PostgreSQL.

## 28.13 Monitoring the database

Three queries cover most day-to-day questions. Run them as `postgres` with `sudo -u postgres psql`.

Who is connected and what are they doing?

```sql
SELECT pid, usename, datname, client_addr, state,
       now() - query_start AS running_for
FROM pg_stat_activity
WHERE datname IS NOT NULL;
```

How big are the databases?

```sql
SELECT datname, pg_size_pretty(pg_database_size(datname))
FROM pg_database ORDER BY pg_database_size(datname) DESC;
```

Are there long-running or stuck queries? Look in the `pg_stat_activity` output for rows with `state = 'active'` and a large `running_for`, or `idle in transaction` sessions that hold locks.

The server log `/var/log/postgresql/postgresql-17-main.log` records start-ups, errors and failed authentication attempts. In Chapter 29, Uptime Kuma checks that port 5432 answers from vm-docker01 — the only place it is allowed from.

::: {.screenshot id="fig-28-04"}
**Figure 28.4 —** pg_stat_activity showing a connection from 192.168.10.110 to htapp.
*Capture:* ct-db01 console; keep a psql session open on vm-docker01, then run the pg_stat_activity query as postgres. Output shows client_addr 192.168.10.110.
:::

## 28.14 Why dumps as well as container backups?

Proxmox backs up ct-db01 nightly in *snapshot* mode. Such a backup captures the disk at one instant while PostgreSQL is running — comparable to the state after a sudden power cut. PostgreSQL is designed to recover from that state using its write-ahead log, so restoring the whole container normally works. But a dump gives you things a container backup cannot:

- **Application consistency by design.** `pg_dump` asks PostgreSQL itself for a transactionally consistent copy, rather than relying on crash recovery.
- **Granular restores.** Restore one database, or one table, without rolling back the entire container and every other database on it.
- **Portability.** A dump can be restored into a newer PostgreSQL version or another server — essential for major upgrades and migrations.
- **Verification.** Restoring a dump into a test database proves the data is readable, as you did in Section 28.11.

The two methods together give you fast whole-guest recovery *and* precise, portable data recovery. Chapter 30 places both in HT Lab's overall backup strategy.

## 28.15 Alternative: MariaDB

Some applications require MySQL-compatible databases. **MariaDB**, a community-developed fork of MySQL, is packaged in Debian 13 and follows the same pattern:

- install with `apt install mariadb-server`, then run `mariadb-secure-installation` to review default settings;
- restrict listening with `bind-address` in `/etc/mysql/mariadb.conf.d/50-server.cnf`;
- create the database and a user restricted to the Docker host, for example `'htapp_user'@'192.168.10.110'`;
- open TCP 3306 in the Proxmox firewall only from 192.168.10.110;
- back up with `mariadb-dump --single-transaction` on the same timer pattern.

Use whichever database your application supports; if it supports both, PostgreSQL is a robust default.

## 28.16 Security and safety considerations

- **Two independent controls** — `pg_hba.conf` and the Proxmox firewall — both restrict access to 192.168.10.110.
- **No superuser for applications.** `htapp_user` owns only its own database.
- **SCRAM-SHA-256** password storage and authentication; passwords set with `\password`, never on the command line.
- **Never expose 5432** to the internet or to the whole LAN.
- **Protect dumps.** They contain all your data; the backup directory is mode 700 and owned by `postgres`.
- **Patch regularly** with `apt`; PostgreSQL minor updates are security and bug fixes and are safe to apply within the same major version.

## 28.17 Common mistakes

- Editing `pg_hba.conf` but forgetting to reload or restart.
- Placing the new `pg_hba.conf` rule after a broader `reject` rule, or above a broader rule that matches first.
- Using `listen_addresses = '*'` and relying on `pg_hba.conf` alone.
- Allowing the Docker containers' internal addresses (for example 172.17.0.0/16) instead of the VM's address.
- Writing the password in a `psql -c "ALTER ROLE ... PASSWORD '...'"` command, leaving it in shell history and possibly in server logs.
- Never testing a restore.

## 28.18 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Connection times out from docker01 | Proxmox firewall blocks, or not listening on .202 | Check 202 firewall rules; `ss -tlnp` on ct-db01 |
| `Connection refused` | PostgreSQL stopped or listening only on localhost | `pg_lsclusters`; check `listen_addresses`; restart |
| `no pg_hba.conf entry for host` | Rule missing, wrong address, database or role | Correct the line; `systemctl reload postgresql` |
| `password authentication failed` | Wrong password, or `.pgpass` entry mismatched | Reset with `\password`; check `.pgpass` fields and mode 600 |
| `permission denied for schema public` | Role does not own the database | `ALTER DATABASE htapp OWNER TO htapp_user;` |
| Timer never runs | Not enabled, or script not executable | `systemctl list-timers`; `journalctl -u postgres-backup` |

Table 28.2 — PostgreSQL troubleshooting

## 28.19 Practical exercise — HT Lab's database

1. Create ct-db01 (ID 202) with the resources in the HT Lab specification.
2. Install PostgreSQL, create `htapp_user` with `\password` and the database `htapp` owned by it.
3. Configure `listen_addresses` and add the `pg_hba.conf` rule for 192.168.10.110/32.
4. Add the Proxmox firewall rules and set the input policy to DROP.
5. From vm-docker01, connect with `psql` and create the `notes` table with a row.
6. From vm-debian01, confirm a connection attempt fails.
7. Install the backup script and timer; run it once manually.
8. Restore the dump into `htapp_restoretest`, compare row counts, then drop the test database.
9. Run the `pg_stat_activity` query while a client is connected.
10. Record the database name, role, allowed client, dump location and restore procedure in your HT Lab documentation (but not the password).

## 28.20 Verification checklist

- [ ] ct-db01 runs at 192.168.10.202 with 2 vCPU, 2 GB RAM, 16 GB disk and starts at boot.
- [ ] `pg_lsclusters` shows `17 main` online.
- [ ] PostgreSQL listens on 127.0.0.1 and 192.168.10.202 only.
- [ ] `pg_hba.conf` allows `htapp`/`htapp_user` only from 192.168.10.110/32 with `scram-sha-256`.
- [ ] Proxmox firewall on CT 202 allows 5432 only from 192.168.10.110; input policy DROP.
- [ ] `psql` from vm-docker01 succeeds; from any other host it fails.
- [ ] `postgres-backup.timer` is active and scheduled for 00:30.
- [ ] Dumps appear in `/var/backups/postgresql` with mode 600 and old ones are pruned.
- [ ] A test restore has been completed and documented.

## 28.21 Chapter summary

You built ct-db01, an unprivileged container running PostgreSQL 17 from Debian 13, and created the `htapp` database owned by `htapp_user` with a SCRAM-hashed password set via `\password`. You opened the server to the network only on its own address and allowed only vm-docker01 in `pg_hba.conf`, then enforced the same rule with the Proxmox firewall. You connected from the Docker host, scheduled nightly custom-format dumps with retention using a systemd timer, and restored a dump into a test database to prove it works. You learned to monitor connections and sizes, why dumps complement whole-container backups, and how MariaDB fits the same pattern. In Chapter 29 you bring all of HT Lab's services together into one documented, monitored environment.

## 28.22 Review questions

1. Give three reasons for running PostgreSQL in its own container rather than inside vm-docker01.
2. What does each field in `host htapp htapp_user 192.168.10.110/32 scram-sha-256` mean?
3. Why does one `/32` rule for 192.168.10.110 cover applications running in Docker containers?
4. What is the difference between `listen_addresses` and `pg_hba.conf`?
5. Why is `\password` preferred to `ALTER ROLE ... PASSWORD '...'`?
6. What does `pg_dump -Fc` produce, and why does the script also run `pg_dumpall --globals-only`?
7. What does `Persistent=true` do in a systemd timer?
8. Why should you restore into `htapp_restoretest` rather than over `htapp` when testing?
9. Which view shows current connections, and which column shows the client's address?
10. Give two benefits of database dumps that a snapshot-mode container backup does not provide.
