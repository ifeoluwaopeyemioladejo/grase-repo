# Post-Installation Checklist — pve01 (Proxmox VE 9.3)

Companion to *Proxmox VE for Beginners*, Chapters 6–8. Tick each item as you complete it and write the date and any notes. All values are the fictional HT Lab values; substitute your own where your hardware differs (for example the interface name).

Host: **pve01.htlab.internal** — **192.168.10.10/24** — gateway/DNS **192.168.10.1**

## A. Installation verified (Chapter 6)

- [ ] `pveversion -v` shows Proxmox VE 9.3 — kernel: ______________________
- [ ] Management interface name recorded (book: `eno1`): ______________
- [ ] `ip -brief address` shows `192.168.10.10/24` on `vmbr0`
- [ ] `hostname --fqdn` returns `pve01.htlab.internal`
- [ ] Ping OK: gateway `192.168.10.1` / `1.1.1.1` / `deb.debian.org`
- [ ] `pvesm status` lists `local` (dir) and `local-lvm` (lvmthin), both active
- [ ] `grep -E -c '(vmx|svm)' /proc/cpuinfo` returns more than 0
- [ ] USB installer removed, labelled and stored

## B. Web interface (Chapter 7)

- [ ] Certificate SHA-256 fingerprint compared (`pvenode cert info`) before accepting
- [ ] Logged in as `root` with realm *Linux PAM standard authentication*
- [ ] `vmbr0` checked in *System → Network* (no changes made)
- [ ] Node Notes filled in (purpose, IP, install date, version)

## C. Repositories and updates (Chapter 8.3–8.5)

- [ ] Original repository files copied: `cp -a /etc/apt/sources.list.d /root/sources.list.d.orig`
- [ ] `pve-enterprise.sources` disabled (`Enabled: no` or *Disable* in GUI)
- [ ] Ceph enterprise repository disabled
- [ ] `proxmox.sources` contains `pve-no-subscription`, suite `trixie`
- [ ] Ceph no-subscription repository added for the same Ceph release
- [ ] `apt update` — no 401 errors, no duplicate warnings
- [ ] `apt full-upgrade` completed (never `apt upgrade`)
- [ ] Rebooted if a new kernel was installed; running kernel = newest
- [ ] Subscription notice left in place (not patched out)

## D. Name, DNS and time (Chapter 8.6–8.8)

- [ ] `/etc/hosts` maps `192.168.10.10` to `pve01.htlab.internal pve01`
- [ ] `getent hosts pve01` returns `192.168.10.10`
- [ ] DNS: search `htlab.internal`, server `192.168.10.1` (optional second: ________)
- [ ] `getent hosts download.proxmox.com` resolves
- [ ] `timedatectl`: time zone `Europe/London`, clock synchronised
- [ ] `chronyc sources` shows a selected source (`^*`)

## E. Notifications (Chapter 8.9)

- [ ] `root@pam` email correct (`alerts@example.com` in the book)
- [ ] SMTP target `smtp-htlab` created (server, mode, from address, credentials)
- [ ] *Test* sent and received
- [ ] Default matcher notifies `smtp-htlab`
- [ ] `journalctl -u pve-notify-worker` shows no errors

## F. Accounts (Chapter 8.10)

- [ ] `htadmin@pve` created (realm *Proxmox VE authentication server*)
- [ ] Administrator role on `/` with Propagate
- [ ] Logged in successfully as `htadmin@pve` in a private window
- [ ] (Optional) TOTP added for `htadmin@pve`; recovery keys stored offline
- [ ] `root@pam` password stored safely and tested

## G. SSH (Chapter 8.11)

- [ ] SSH host key fingerprint compared on first connection
- [ ] Ed25519 key created on admin-pc (with passphrase)
- [ ] Key login as root works
- [ ] `/etc/ssh/sshd_config.d/10-htlab.conf` created
- [ ] `sshd -t` silent; `sshd -T` shows `permitrootlogin without-password` and `passwordauthentication no`
- [ ] Tested in a NEW session before closing the old one
- [ ] Password login refused (`ssh -o PubkeyAuthentication=no ...`)

## H. Security baseline and configuration backup (Chapter 8.12–8.13)

- [ ] No ports (8006, 22) forwarded from the router to pve01
- [ ] No extra services installed on the host itself
- [ ] Configuration archive created (`tar` or `backup-host-config.sh`)
- [ ] Archive permission `600`; listed successfully with `tar -tzf`
- [ ] Copy stored off pve01 (admin-pc / later `data-hdd` and backups)
- [ ] Changes summarised with the date in *pve01 → Notes*

Signed off by: ______________________ Date: ______________
