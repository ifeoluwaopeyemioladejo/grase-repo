# QA Report — Part Six: Hosting Real Services (Chapters 24–29)

Date: 2026-12-04. Target release: Proxmox VE 9.3 (Debian 13 "Trixie").
No live Proxmox lab was available. **Nothing in these chapters has been lab-tested.** All terminal output is labelled illustrative.

**Important limitation:** direct page fetches from `docs.docker.com`, `doc.traefik.io` and `pve.proxmox.com` were blocked by this session's network policy (DNS not resolvable). Verification used web-search results that summarise those official pages, Debian package pages (packages.debian.org / tracker.debian.org) and the author's knowledge of current official instructions. Items marked "Verified against official documentation (via search summary)" must be re-checked against the live pages before print; this needs those hosts allowed in the session network settings.

## Files written

| File | Words (`wc -w`) | Target |
|---|---|---|
| 03_Manuscript/Part_06/part06-intro.md | 414 | — |
| 03_Manuscript/Part_06/ch24-samba-file-server.md | 5,471 | 3,800 |
| 03_Manuscript/Part_06/ch25-docker.md | 4,419 | 3,800 |
| 03_Manuscript/Part_06/ch26-first-website.md | 3,430 | 3,000 |
| 03_Manuscript/Part_06/ch27-reverse-proxy-ssl.md | 4,415 | 3,800 |
| 03_Manuscript/Part_06/ch28-database-server.md | 4,313 | 3,500 |
| 03_Manuscript/Part_06/ch29-complete-self-hosted-environment.md | 3,576 | 3,000 |
| 07_Assessments/review_answers/ch24.md – ch29.md | — | — |
| 06_Companion_Resources/examples/samba/smb.conf.example | — | — |
| 06_Companion_Resources/examples/docker/.env.example | — | — |
| 06_Companion_Resources/examples/docker/website/compose.yaml | — | — |
| 06_Companion_Resources/examples/docker/traefik/compose.yaml | — | — |
| 06_Companion_Resources/examples/docker/traefik/traefik.yml | — | — |
| 06_Companion_Resources/examples/docker/traefik/dynamic/middlewares.yml | — | — |
| 06_Companion_Resources/examples/docker/uptime-kuma/compose.yaml | — | — |
| 06_Companion_Resources/examples/postgresql/pg_hba.conf.snippet | — | — |
| 06_Companion_Resources/examples/postgresql/backup-postgres.sh | — | — |

Total Part Six manuscript: 26,038 words (wc counts code blocks and tables). Prose-only counts (code blocks removed) also exceed every target (Ch 24 ≈ 4,900; Ch 25 ≈ 4,150; Ch 26 ≈ 3,100; Ch 27 ≈ 4,100; Ch 28 ≈ 3,800; Ch 29 ≈ 3,400).

### Validation performed
- All five companion YAML files parse with Python `yaml.safe_load` (PyYAML). Every ```yaml block inside Chapters 25–29 also parses. `docker compose config` was not available (no Docker in the drafting environment).
- `backup-postgres.sh` passes `bash -n` (syntax). shellcheck was not installed.
- `smb.conf.example` was **not** run through `testparm` (no Samba available).

## Per-chapter figures

### Chapter 24
Diagrams: Figure 24.4 `d24-lxc-uid-mapping`.
Screenshots:
- fig-24-01 — CT 201 Resources: root disk local-lvm 8G and mp0 bind mount /tank/shared → /srv/samba/shared.
- fig-24-02 — Windows 11 "Enter network credentials" prompt for \\192.168.10.201\shared.
- fig-24-03 — Map Network Drive dialog (S:, \\192.168.10.201\shared).
- fig-24-05 — CT 201 Firewall with security groups admin and fileserver.
- fig-24-06 — `smbstatus` in ct-files01 console.

### Chapter 25
Diagrams: Figure 25.1 `d04-lxc-vs-docker`.
Screenshots:
- fig-25-02 — Clone dialog: 9000 → 110 vm-docker01, full clone, tank-zfs.
- fig-25-03 — Cloud-Init panel for VM 110 (192.168.10.110/24).
- fig-25-04 — `docker version`, `docker compose version`, hello-world.
- fig-25-05 — VM 110 Firewall with groups admin and webserver, policy DROP.

### Chapter 26
Diagrams: none.
Screenshots:
- fig-26-01 — HT Lab welcome page at http://192.168.10.110:8080/.
- fig-26-02 — Router local DNS record www.htlab.internal → 192.168.10.110.
- fig-26-03 — DNS provider records for example.com/www/app/status → 203.0.113.10.
- fig-26-04 — `docker compose logs -f web` following access log.
- fig-26-05 — VM 110 Summary graphs.

### Chapter 27
Diagrams: Figure 27.1 `d14-reverse-proxy`.
Screenshots:
- fig-27-02 — `docker ps` showing only traefik publishes 80/443.
- fig-27-03 — Router port forwarding 80/443 → 192.168.10.110 (no 8006 rule).
- fig-27-04 — Browser certificate viewer: Let's Encrypt staging certificate.
- fig-27-05 — https://www.example.com with trusted padlock.

### Chapter 28
Diagrams: none.
Screenshots:
- fig-28-01 — Create CT wizard, Network step for ct-db01 (192.168.10.202/24, firewall ticked).
- fig-28-02 — CT 202 Firewall: GROUP admin + tcp 5432 from 192.168.10.110, policy DROP.
- fig-28-03 — psql from vm-docker01 showing the notes table.
- fig-28-04 — pg_stat_activity with client_addr 192.168.10.110.

### Chapter 29
Diagrams: Figure 29.1 `d07-ht-lab-logical`, Figure 29.2 `d21-ht-lab-complete`, Figure 29.3 `d15-wireguard`, Figure 29.8 `d16-backup-architecture`.
Screenshots:
- fig-29-04 — Guest firewall options (Firewall Yes, policy DROP), representative guest 110.
- fig-29-05 — Uptime Kuma first-run admin account form.
- fig-29-06 — Uptime Kuma email (SMTP) notification setup to alerts@example.com.
- fig-29-07 — Uptime Kuma dashboard with all monitors green.

## Verification table

| Procedure | Status | Source |
|---|---|---|
| Samba install, `[global]` hardening (`server min protocol`, `disable netbios`, `smb ports`, `hosts allow`, `map to guest = never`) | Not lab-tested; parameters from Samba smb.conf(5) knowledge — fetch not possible | https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html |
| Samba users/groups (`smbpasswd -a`, `pdbedit -L`), setgid, `force group`, masks | Not lab-tested | smb.conf(5), smbpasswd(8) |
| Windows 11 blocks insecure guest logons by default | Not lab-tested; stated from Microsoft guidance (not re-fetched) | https://learn.microsoft.com/troubleshoot/windows-server/networking/guest-access-in-smb2-is-disabled-by-default |
| Unprivileged UID/GID offset 100000; bind mounts excluded from vzdump | Consistent with Ch 18 / Ch 31 and Proxmox docs (via search) | https://pve.proxmox.com/wiki/Linux_Container |
| VM 110 clone/resize/cloud-init (`qm clone`, `qm set --ipconfig0`, `qm disk resize`) | Not lab-tested; syntax per qm(1) | https://pve.proxmox.com/pve-docs/qm.1.html |
| Docker Engine install on Debian 13 via deb822 `docker.sources`, key at /etc/apt/keyrings/docker.asc, packages docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin | Verified against official documentation (via search summary); page fetch blocked | https://docs.docker.com/engine/install/debian/ |
| Docker post-install (docker group = root-equivalent), rootless mode, published ports vs UFW | Not lab-tested; per Docker docs (not re-fetched) | https://docs.docker.com/engine/install/linux-postinstall/ ; https://docs.docker.com/engine/network/packet-filtering-firewalls/ |
| daemon.json `log-driver: local` with max-size/max-file | Not lab-tested | https://docs.docker.com/engine/logging/drivers/local/ |
| Docker in LXC (nesting, keyctl), Proxmox recommends VM for app containers | Not lab-tested; Proxmox docs (via search) | https://pve.proxmox.com/pve-docs/chapter-pct.html |
| PVE 9.1 OCI images for LXC — technology preview | Verified via Proxmox press release and secondary coverage (search); status in 9.3 not confirmed | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-1 ; https://heise.de/-11086586 |
| nginx static site, healthcheck with BusyBox wget, `nginx -t`/`-s reload` | Not lab-tested | https://hub.docker.com/_/nginx |
| Traefik v3 static config (entrypoint redirection, entrypoint-level TLS/middlewares, docker/file providers, ACME HTTP-01/DNS-01, staging caServer) | Not lab-tested; from Traefik v3 docs knowledge — fetch blocked | https://doc.traefik.io/traefik/ |
| Traefik v3 `ipAllowList` middleware with `sourceRange` (v2 `ipWhiteList`) | Verified against official documentation (via search summary of v3.0–v3.8 reference pages) | https://doc.traefik.io/traefik/reference/routing-configuration/http/middlewares/ipallowlist/ |
| Let's Encrypt staging endpoint, rate limits, challenge types | Not lab-tested; standard values | https://letsencrypt.org/docs/staging-environment/ ; https://letsencrypt.org/docs/challenge-types/ |
| PostgreSQL 17 in Debian 13 (paths /etc/postgresql/17/main) | Verified (Debian package tracker via search: postgresql-17 17.x in trixie). Default meta-package version not directly confirmed. | https://packages.debian.org/trixie/postgresql-17 |
| `createuser`, `\password`, `createdb --owner`, pg_hba scram-sha-256, `listen_addresses` | Not lab-tested; per PostgreSQL 17 docs (not re-fetched) | https://www.postgresql.org/docs/17/auth-pg-hba-conf.html |
| PG15+ public schema privilege change | Not lab-tested | https://www.postgresql.org/docs/release/15.0/ |
| `pg_dump -Fc`, `pg_dumpall --globals-only`, `pg_restore --no-owner --role` | Not lab-tested | https://www.postgresql.org/docs/17/app-pgdump.html ; https://www.postgresql.org/docs/17/app-pgrestore.html |
| systemd timer (`OnCalendar`, `Persistent=true`) | Not lab-tested | systemd.timer(5) |
| Proxmox firewall `.fw` syntax (GROUP, IN ACCEPT -source -p -dport) | Consistent with Ch 22 | https://pve.proxmox.com/pve-docs/chapter-pve-firewall.html |
| Uptime Kuma 2.x image `louislam/uptime-kuma:2`, data in /app/data, port 3001 | Partly verified (2.0 release coverage via search); `:2` tag mapping not confirmed | https://github.com/louislam/uptime-kuma ; https://hub.docker.com/r/louislam/uptime-kuma |
| MariaDB alternative (`mariadb-secure-installation`, `bind-address`, `mariadb-dump`) | Not lab-tested | https://mariadb.com/kb/en/ |
| Router port forwarding / split DNS | Requires additional hardware (router); generic description only | — |
| Let's Encrypt issuance end-to-end | Requires additional hardware/resources (real public IP and domain) | — |

## Sources

| Title | URL | Version | Accessed | Chapter |
|---|---|---|---|---|
| Install Docker Engine on Debian (via search summary) | https://docs.docker.com/engine/install/debian/ | Docker Engine current, Debian 13 | 2026-12-04 | 25 |
| Traefik ipAllowList middleware reference (via search) | https://doc.traefik.io/traefik/reference/routing-configuration/http/middlewares/ipallowlist/ | Traefik v3.0–v3.8 | 2026-12-04 | 27, 29 |
| Proxmox VE 9.1 press release (OCI images) (via search) | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-1 | PVE 9.1 | 2026-12-04 | 25 |
| heise: Proxmox VE 9.1 uses OCI images for LXC containers | https://heise.de/-11086586 | PVE 9.1 | 2026-12-04 | 25 |
| Debian package postgresql-17 (trixie) | https://packages.debian.org/trixie/postgresql-17 | 17.x | 2026-12-04 | 28 |
| Debian security tracker postgresql-17 | https://security-tracker.debian.org/tracker/postgresql-17 | 17.11/17.12 deb13 | 2026-12-04 | 28 |
| Uptime Kuma 2.0 coverage (heise / alternativeto) | https://heise.de/-10793657 | 2.0 | 2026-12-04 | 29 |
| Samba smb.conf manual | https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html | Samba 4.x | 2026-12-04 (not fetched) | 24 |
| PostgreSQL 17 documentation | https://www.postgresql.org/docs/17/ | 17 | 2026-12-04 (not fetched) | 28 |
| Let's Encrypt staging / challenge types | https://letsencrypt.org/docs/ | — | 2026-12-04 (not fetched) | 27 |

## Consistency changes made outside Part Six (at orchestrator's request)

- **03_Manuscript/Part_04/ch18-lxc-storage-mount-points.md**: share group renamed `htshare` (GID 10000 / host 110000) → `htstaff` (GID 3001 / host 103001) in all 16 places (Table 18.3 row, §18.8.3 commands and prose, `chown 100000:103001 /tank/shared`, example output, Notes block, troubleshooting row, exercise steps 4–6, checklist).
- **07_Assessments/review_answers/ch18.md**: answer 10 now refers to `htstaff`.
- **06_Companion_Resources/examples/lxc/201.conf.example**: comment updated to `100000:103001 … group htstaff (GID 3001)` (found by repository-wide grep; it was the only other `htshare` reference).

## Other alignment decisions in Part Six
- Ch 24 treats mp0 as the **bind mount** /tank/shared → /srv/samba/shared (per Ch 18/31/32/34). Section 24.12, the checklist, review question 10 and its answer state that vzdump does not include the share data and point to Section 32.13 (ZFS snapshots + `proxmox-backup-client`). Ch 29 Table 29.4 has a separate row for `/tank/shared`.
- Ch 24 reuses `htstaff` from Ch 18 (no second `groupadd`); creates `htfinance` GID 3002, users amira 2001 and ben 2002. A note explains why Debian's existing `staff` group (GID 50) is not used (the brief said `groupadd staff`, which would fail on Debian).
- Firewall sections in Ch 24/25/28 now reuse Ch 22's security groups (`admin`, `fileserver`, `webserver`) and Ch 22 §22.7.2's 202.fw rule, rather than ad-hoc rules.
- Ch 29 VPN notes assume Ch 23's recommended masquerade (VPN clients appear as 192.168.10.203).
- `server min protocol = SMB2_10` (refuses SMB1 and SMB 2.0.2); text offers SMB3 for modern-only networks.
- No anonymous guest share: `public` is read-only for authenticated users because Windows 11 blocks insecure guest logons.

## Open issues / unverified facts
1. Re-check docs.docker.com Debian page before print (deb822 block, package list; Docker may change the conflicting-packages list).
2. Traefik image pinned to `traefik:v3.6`; confirm the current v3 minor series and Docker Engine API compatibility (newer Docker Engine releases raised the minimum API version; older Traefik releases reportedly failed against them). Text gives a generic tip only.
3. `louislam/uptime-kuma:2` tag — confirm on Docker Hub.
4. Status of PVE OCI-image LXC containers in 9.3 (still technology preview?) — check 9.2/9.3 release notes.
5. Whether the PVE 9 GUI enables `nesting` by default for new unprivileged containers was not stated (avoided).
6. Let's Encrypt certificate-lifetime reductions mentioned only generically ("has announced plans to shorten").
7. `smb.conf.example` not validated with `testparm`; compose files not validated with `docker compose config`.
8. Ch 28 creates ct-db01 rootfs on `tank-zfs`; the spec does not name the storage — confirm it matches Part Seven's backup/restore chapters.
9. The `whoami` sample app uses `traefik/whoami:latest` (placeholder app); text advises pinning when replaced.

## Suggested diagrams
- None required. Optional new diagram **d25-samba-permission-gates**: request → Samba gate (hosts allow, valid users, read only/write list) → Linux gate (owner/group/mode, setgid) → effective access, with the three HT Lab shares as examples (Ch 24 §24.3).
- Optional **d26-traefik-request-flow**: entrypoint web → redirect → websecure → router (Host rule) → middlewares (security-headers, lan-vpn-only) → service → container on `proxy` network; ACME resolver and acme.json side box (Ch 27 §27.4).
