# Chapter 38 — Securing Your Proxmox Environment {#ch38}

HT Lab already has several layers of protection. In Chapter 8 you created the administrator `htadmin@pve` so that `root@pam` could be kept for emergencies. In Chapter 22 you enabled the Proxmox VE firewall. In Chapter 23 you built a WireGuard gateway so that the management interface is reachable remotely only through a VPN, and in Chapter 27 you made sure port 8006 is never forwarded or routed through Traefik. In Part Seven you put backups on a separate Proxmox Backup Server (PBS).

This chapter pulls those layers together into a deliberate security design, fills in the gaps, and finishes with a checklist you can use to audit any Proxmox Virtual Environment (Proxmox VE) host. The guiding principle throughout is **least privilege**: every person, script and system gets exactly the access it needs, and nothing more.

## 38.1 Learning objectives

By the end of this chapter you will be able to:

- Explain Proxmox VE authentication realms and choose between them.
- Build role-based access control (RBAC) with users, groups, roles, paths and propagation.
- Enable two-factor authentication (TFA) with TOTP and WebAuthn, and store recovery keys safely.
- Harden SSH access to `pve01` without breaking Proxmox VE features.
- Create API tokens with privilege separation for automation.
- Decide how to provide a trusted TLS certificate for an internal host name such as `pve01.htlab.internal`.
- Protect backups so that a compromised host cannot destroy them.
- Use task and authentication logs to audit activity, and handle secrets sensibly.

Prerequisites:

- `htadmin@pve` from Chapter 8, firewall from Chapter 22, WireGuard from Chapter 23.
- PBS `pbs01` and storage `pbs01-store1` from Chapter 32.
- An authenticator app on your phone (any TOTP app) and, optionally, a hardware security key.

## 38.2 Threats to a small virtualisation host

Security work is easier when you know what you are defending against. For HT Lab and similar small deployments, the realistic threats are:

- **Credential theft or guessing** — a weak or reused password for `root@pam` or `htadmin@pve`.
- **Exposed management interfaces** — port 8006 or SSH reachable from the internet.
- **A compromised guest** — for example, an internet-facing container on `vm-docker01` — used to attack the host or other guests on the same network.
- **Ransomware or a malicious administrator** deleting or encrypting both the guests and their backups.
- **Unpatched software** with publicly known vulnerabilities.
- **Mistakes** — an administrator with too much access deleting the wrong VM.

Every section of this chapter addresses at least one of these.

## 38.3 Accounts and authentication realms

A Proxmox VE user name always has the form `user@realm`. The **realm** decides where the password is checked.

| Realm | Where passwords live | Typical use |
|---|---|---|
| `pam` | Linux system accounts on each node (`/etc/shadow`) | `root@pam`, emergency access |
| `pve` | Proxmox VE's own user database, shared across a cluster | Everyday administrators and operators (`htadmin@pve`) |
| LDAP | An LDAP directory server | Organisations with an existing directory |
| Active Directory (AD) | A Microsoft AD domain | Windows-centric businesses and schools |
| OpenID Connect | An external identity provider (single sign-on) | Organisations with SSO, e.g. Keycloak or Microsoft Entra ID |

Table 38.1 — Proxmox VE authentication realms

Realms are configured in **Datacenter → Permissions → Realms**. LDAP and AD realms can synchronise users and groups into Proxmox VE, so that you assign permissions to directory groups. OpenID Connect redirects users to the identity provider's login page, which can enforce its own multi-factor rules.

For HT Lab, the `pve` realm is the right choice: it works identically on every node of a future cluster, and `pve` users have no Linux shell account, so a stolen `htadmin@pve` password cannot be used for SSH.

::: note
`root@pam` is special: it is the Linux root account, it always has full rights, and some operations (certain host-level changes) are only possible as `root@pam`. Do not delete or disable it. Instead, give it a long unique password stored in a password manager, add TFA, and use it only when `htadmin@pve` cannot do the job.
:::

## 38.4 Role-based access control

Proxmox VE permissions are built from five ideas:

- **Users** — individual identities, such as `htadmin@pve`.
- **Groups** — collections of users. Assign permissions to groups, not individuals, so that adding a new person means adding them to a group.
- **Roles** — named sets of privileges. Built-in roles include `Administrator` (everything), `PVEAdmin` (most administration but not some system settings), `PVEVMAdmin` (full control of guests), `PVEVMUser` (use guests: console, start/stop, back up), `PVEAuditor` (read-only), `PVEDatastoreUser` (use storage) and `NoAccess`.
- **Paths** — where in the object tree a permission applies: `/` (everything), `/nodes/pve01`, `/vms/110`, `/storage/tank-zfs`, `/pool/<pool-name>`, and so on.
- **Propagate** — whether a permission at a path also applies to everything beneath it. Propagation is on by default.

A permission (an access control list entry) says: *this user or group has this role on this path, propagating or not*. More specific paths override less specific ones, and `NoAccess` can be used to carve out exceptions.

### 38.4.1 Walkthrough: an operators group for HT Lab

Suppose a colleague needs to start, stop and use the consoles of the Docker and file server guests, but must not change hardware or delete anything. You will create a **resource pool** containing those guests, a group, and an ACL.

**GUI:**

1. **Datacenter → Permissions → Pools → Create**: name `services`. Then open the pool and, under **Members → Add → Virtual Machine**, add 110 and 201.
2. **Datacenter → Permissions → Groups → Create**: name `operators`.
3. **Datacenter → Permissions → Users → Add**: user name `operator1`, realm *Proxmox VE authentication server*, group `operators`, set a strong password.
4. **Datacenter → Permissions → Add → Group Permission**: path `/pool/services`, group `operators`, role `PVEVMUser`, *Propagate* ticked.

::: {.screenshot id="fig-38-01"}
**Figure 38.1 —** Add Group Permission dialog granting PVEVMUser on /pool/services.
*Capture:* Datacenter → Permissions → Add → Group Permission, fields filled as described. Cancel or save in the lab.
:::

**CLI** (on `pve01` as root):

```bash
pveum pool add services --comment "Operator-managed guests"
pveum pool modify services --vms 110,201
pveum group add operators --comment "Can operate services pool"
pveum user add operator1@pve --groups operators
pveum passwd operator1@pve
pveum acl modify /pool/services --groups operators --roles PVEVMUser
```

Check the effective permissions:

```bash
pveum user permissions operator1@pve
```

Log in as `operator1@pve` in a private browser window. You should see only guests 110 and 201, with Start, Shutdown and Console available but no hardware editing or deletion.

::: tip
For your own daily work, consider giving `htadmin@pve` the `PVEAdmin` role rather than `Administrator`, and using `root@pam` for the occasional system-level task. If that proves inconvenient, `Administrator` on `/` for a single trusted person with TFA is a reasonable lab compromise — just make it a conscious choice.
:::

## 38.5 Two-factor authentication

Two-factor authentication requires something you know (the password) plus something you have (a phone app or a hardware key). It turns a stolen password into a much smaller problem. Proxmox VE supports several factor types per user, configured under **Datacenter → Permissions → Two Factor** or from the user menu (top right) → **TFA**:

- **TOTP** (Time-based One-Time Password) — a six-digit code from an authenticator app, changing every 30 seconds.
- **WebAuthn** — a hardware security key or platform passkey (for example a USB key, or the fingerprint reader on a laptop). Resistant to phishing. It must be configured at datacenter level first: **Datacenter → Options → WebAuthn Settings**, with the *ID* and *Origin* matching the host name you use to reach the interface (for example `pve01.htlab.internal` and `https://pve01.htlab.internal:8006`). Changing these later invalidates registered keys, so set them once and leave them.
- **Recovery keys** — a set of one-time codes for when your phone or key is lost.
- **Yubico OTP** — supported at realm level for organisations using YubiCloud or their own validation server.

### 38.5.1 Walkthrough: TOTP and recovery keys for htadmin@pve

1. Log in as `htadmin@pve`. Open the user menu → **TFA** → **Add → TOTP**.
2. Scan the QR code with your authenticator app, enter a description such as "Phone app", and type the current code to confirm.
3. Click **Add → Recovery Keys**. Proxmox VE displays a list of one-time codes. Print them or store them in your password manager, separate from the device that holds the TOTP app.
4. Log out and back in to confirm the second prompt appears.
5. Repeat for `root@pam`, storing its recovery keys with the root password in a sealed, offline location.

::: {.screenshot id="fig-38-02"}
**Figure 38.2 —** TFA dialog for htadmin@pve showing a TOTP entry and recovery keys.
*Capture:* User menu → TFA, list containing "Phone app" (TOTP) and Recovery Keys. Do not show the QR code or the key values.
:::

::: warning
**You can lock yourself out.** If you lose the TOTP device and have no recovery keys, you cannot log in to the web interface as that user. Before enabling TFA on `root@pam`, confirm you can still log in on the host's physical console or by SSH as root, because those paths do not use Proxmox VE's TFA. If locked out, a root shell can remove a user's TFA entries with `pveum user tfa delete <userid>` (all entries, or one with `--id`) and you can then re-enrol. After too many failed attempts, `pveum user tfa unlock <userid>` lifts the lock.
:::

Realms can also be configured to **require** TFA for all their users, using TOTP or YubiKey OTP. If a realm enforces YubiKey OTP, its users cannot use TOTP or WebAuthn instead, so test logins for every factor type before relying on realm enforcement.

## 38.6 SSH keys and hardening

SSH gives a root shell on `pve01`, so it deserves extra care. Proxmox VE itself also uses root SSH between cluster nodes for operations such as migration, which affects how far you can lock it down.

### 38.6.1 Use keys, not passwords

On your admin workstation (`admin-pc`), create a key pair if you do not have one:

```bash
ssh-keygen -t ed25519 -C "htadmin admin-pc"
ssh-copy-id root@192.168.10.10
```

Test that `ssh root@192.168.10.10` logs in without asking for the server password (your key's passphrase may be requested by your workstation, which is good).

### 38.6.2 Disable password logins

Create a drop-in configuration file rather than editing the main file, so package updates do not conflict:

```bash
cat > /etc/ssh/sshd_config.d/50-htlab.conf <<'EOF'
# Keys only; root may log in with a key but not a password
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
EOF
sshd -t && systemctl reload ssh
```

::: warning
**A wrong SSH change can lock you out.** Before reloading, keep your current SSH session open, and confirm key login works in a *second* terminal afterwards. `sshd -t` checks syntax but cannot check that your key works. If you are locked out, use the physical console or the web interface shell (**pve01 → Shell**) to delete `/etc/ssh/sshd_config.d/50-htlab.conf` and run `systemctl reload ssh`.
:::

::: note
Do **not** set `PermitRootLogin no` on a host that is, or will become, a cluster node. Proxmox VE relies on key-based root SSH between nodes. `prohibit-password` keeps key logins working while blocking password guessing. On a cluster, root's `authorized_keys` is shared through `/etc/pve/priv/authorized_keys`; do not delete entries you did not add.
:::

### 38.6.3 Restrict where SSH is reachable from

The firewall rules from Chapter 22 should already allow SSH and port 8006 only from the management network and the WireGuard subnet. Confirm with **Datacenter → Firewall** (and the node's firewall) that these sources are `192.168.10.0/24` and `10.10.10.0/24` and that the default input policy is `DROP`. Never forward port 22 or 8006 on the router.

## 38.7 API tokens

Scripts and tools — a monitoring system, a Terraform setup, the health-check script in this part — should not use your personal password. Proxmox VE offers **API tokens**: long random secrets tied to a user, which can be revoked individually and can carry an expiry date.

With **privilege separation** enabled (the default when creating a token), a token has no permissions of its own until you grant them, and its effective rights can never exceed those of its user. That lets you give a monitoring script read-only access even though the user who owns it is an administrator.

**GUI:**

1. **Datacenter → Permissions → API Tokens → Add**: user `htadmin@pve`, Token ID `monitoring`, *Privilege Separation* ticked, an expiry date if you wish.
2. Copy the displayed secret immediately into your password manager — it is shown only once.
3. **Datacenter → Permissions → Add → API Token Permission**: path `/`, token `htadmin@pve!monitoring`, role `PVEAuditor`.

**CLI:**

```bash
pveum user token add htadmin@pve monitoring --privsep 1 \
  --comment "Read-only monitoring"
pveum acl modify / --tokens 'htadmin@pve!monitoring' --roles PVEAuditor
```

A client then authenticates with an HTTP header:

```text
Authorization: PVEAPIToken=htadmin@pve!monitoring=<TOKEN-SECRET>
```

::: {.screenshot id="fig-38-03"}
**Figure 38.3 —** API Tokens list showing htadmin@pve!monitoring with privilege separation enabled.
*Capture:* Datacenter → Permissions → API Tokens, one token row visible. The secret is never shown in this list.
:::

Remove tokens you no longer need with **Remove** in the same panel, or `pveum user token remove htadmin@pve monitoring`.

## 38.8 Network isolation, firewall policy and VPN access

Network design is the strongest security control you have. HT Lab's policies, built across Part Five, are:

- **Management only from trusted networks.** Port 8006 and SSH accept connections only from `192.168.10.0/24` and the VPN subnet `10.10.10.0/24`.
- **Remote administration only through WireGuard.** Laptop `10.10.10.2` connects to `ct-wg01`, then to `pve01:8006`. Nothing else reaches the management interface from outside.
- **Internet-facing services in their own zone.** In the segmented design of Chapter 21, `vm-docker01` belongs in the DMZ VLAN 60, the untrusted test VMs in VLAN 30, and only the router's firewall decides what may cross between zones.
- **Default deny.** Datacenter and node firewalls have input policy `DROP`, with explicit allow rules; guest firewalls (enabled per NIC with `firewall=1`) restrict what each guest accepts.
- **An isolated bridge for experiments.** `vmbr1` (10.99.0.0/24) has no physical port, so restore tests and untrusted VMs there cannot reach the LAN.

::: production
**Lab versus production.** In the flat network of Parts Four to Six, a compromised `vm-docker01` sits on the same subnet as `pve01`'s management interface; only the host firewall protects it. For any system that hosts internet-facing services for real users, implement the VLAN segmentation from Chapter 21 so that the DMZ cannot reach the management VLAN at all.
:::

## 38.9 TLS certificates for an internal host name

By default, `pve01` presents a certificate signed by its own cluster certificate authority (CA), created at installation. Browsers do not trust that CA, so you see a warning — and if you train yourself to click through warnings, you will not notice a genuine interception.

Proxmox VE includes an **ACME** client (Automatic Certificate Management Environment, the protocol used by Let's Encrypt), configured under **Datacenter → ACME** and **pve01 → System → Certificates**. ACME offers two challenge types: HTTP-01 (the CA connects to port 80 on your host) and DNS-01 (you prove control of the domain by creating a DNS TXT record, which Proxmox VE can do automatically through a DNS provider's API using its built-in DNS plugins).

The difficulty for HT Lab is the host name. `pve01.htlab.internal` uses the `.internal` top-level domain, which is reserved for private networks: it is not publicly resolvable, nobody can own it, and public CAs such as Let's Encrypt will not issue certificates for it. There are three sound options.

### 38.9.1 Option 1: trust the Proxmox VE cluster CA

Download the cluster CA certificate from `/etc/pve/pve-root-ca.pem` (for example with `scp root@192.168.10.10:/etc/pve/pve-root-ca.pem .`) and import it into the trusted root store of `admin-pc` and any other administrator devices. Browsers will then trust `pve01`'s certificate. This is free and simple, and suitable for a lab with one or two administrators. Only import a CA you created yourself, and protect the private key on the host.

### 38.9.2 Option 2: an internal certificate authority

Organisations often run their own internal CA — for example Active Directory Certificate Services, or an open-source CA such as step-ca — already trusted by all managed devices. Issue a certificate for `pve01.htlab.internal` (with the host name in the Subject Alternative Name field) and upload it under **pve01 → System → Certificates → Upload Custom Certificate**, or place the certificate and key at `/etc/pve/local/pveproxy-ssl.pem` and `/etc/pve/local/pveproxy-ssl.key` and run `systemctl restart pveproxy`. Some internal CAs also speak ACME, in which case you can add them as a custom ACME directory.

### 38.9.3 Option 3: a public subdomain with DNS-01

If you own a public domain, you can name the host in a subdomain of it — for example `pve01.lab.example.com` (in your own setup, substitute a domain you control; `example.com` is reserved for documentation). Your internal DNS resolves that name to `192.168.10.10`, so it still works only inside your network and the VPN, but because the domain is public, Let's Encrypt can issue a certificate using the **DNS-01** challenge. No inbound ports are opened, and port 8006 stays private.

**GUI outline:**

1. **Datacenter → ACME → Accounts → Add**: register an account with `alerts@example.com` and the Let's Encrypt directory (use the staging directory while experimenting).
2. **Datacenter → ACME → Challenge Plugins → Add**: choose your DNS provider and paste its API credentials.
3. **pve01 → System → Certificates → ACME → Add**: challenge type *DNS*, plugin as above, domain `pve01.lab.example.com`.
4. Click **Order Certificates Now** and watch the task log.

::: {.screenshot id="fig-38-04"}
**Figure 38.4 —** pve01 Certificates panel with an ACME domain entry using a DNS challenge plugin.
*Capture:* pve01 → System → Certificates, ACME section showing domain pve01.lab.example.com and plugin name. Use a staging certificate; blur real domain names if you use your own.
:::

**CLI equivalent:**

```bash
pvenode acme account register default alerts@example.com
pvenode acme plugin add dns htlabdns --api <PROVIDER-PLUGIN> \
  --data /root/dns-api-credentials.txt
pvenode config set --acmedomain0 pve01.lab.example.com,plugin=htlabdns
pvenode acme cert order
```

The DNS API credentials can usually change any record in your zone. Create a token restricted to the narrowest scope your DNS provider allows, and delete the temporary credentials file after adding the plugin. Proxmox VE renews ACME certificates automatically before they expire.

::: note
WebAuthn's *ID* and *Origin* are tied to the host name in the browser address bar. Decide which name you will use (`pve01.htlab.internal` or `pve01.lab.example.com`) **before** registering security keys.
:::

## 38.10 Patching

Unpatched software is one of the most common ways in. Chapter 39 sets out the update routine in detail; from a security point of view:

- Keep `pve01`, `pbs01` and every guest on a supported release and apply updates at least weekly.
- Subscribe to the Proxmox announcement channels and the Debian security announcements so that you hear about urgent fixes.
- Reboot after kernel updates; a patched kernel that is not running protects nothing.
- Patch the *applications* too — Docker images, Traefik, Uptime Kuma — by pulling new images regularly (Chapter 25).

## 38.11 Protecting backups

Ransomware operators target backups first. If an attacker who controls `pve01` can also delete everything on `pbs01`, you do not really have backups. Design so that compromising the host does not compromise the backups:

- **Separate credentials.** The `pbs01-store1` storage entry on `pve01` should use a dedicated PBS user or API token, not `root@pam` on PBS. Give it only the role needed to create backups (on PBS, `DatastoreBackup` on the datastore), which can back up and restore its own backups but not prune or delete them. `DatastorePowerUser` (prunes its own backups), `DatastoreAdmin` and `Admin` can remove snapshots; keep those away from the credential stored on `pve01`. Let PBS's own prune and garbage-collection jobs, configured on `pbs01`, manage retention.
- **Client-side encryption.** Enabling encryption on the PBS storage means data is encrypted on `pve01` before it leaves. Keep a copy of the encryption key (and its paper backup) **off** the host; without it, encrypted backups cannot be restored.
- **A copy the host cannot reach.** The off-site PBS from Chapter 32 should *pull* from `pbs01` using its own credentials, so neither `pve01` nor `pbs01` holds credentials that can delete the off-site copy.
- **Protect important snapshots.** PBS can mark individual backup snapshots as *protected* so that prune jobs do not remove them.
- **Understand immutability limits.** None of these measures makes backups truly immutable against someone who gains root on the PBS server itself. Offline copies — removable disks or tape rotated out of the building — are the only protection against total compromise of both servers. Keep `pbs01`'s web interface and SSH as tightly restricted as `pve01`'s.

## 38.12 Audit logs

You cannot investigate what you did not record. Proxmox VE and Debian keep:

- **The task log** — who did what and when, for every GUI or API operation, including the user name (for example `htadmin@pve`). Review it in **Datacenter → pve01 → Task History**, or **Datacenter → Tasks** on a cluster.
- **Authentication events** — failed and successful web interface logins are logged by `pvedaemon`/`pveproxy`; SSH logins by the `ssh` service. Check them with:

```bash
journalctl -u pvedaemon --since today | grep -i "authentication"
journalctl -u ssh --since today | grep -E "Accepted|Failed"
```

- **Cluster log** — on the Datacenter Summary, recent cluster-wide events.

Review failed logins weekly. A burst of failures from an address you do not recognise is a reason to check your firewall rules and change passwords. For production, forward logs to a separate log server so that an attacker on the host cannot quietly erase them.

## 38.13 Secrets management

HT Lab now has many secrets: the `root@pam` password, `htadmin@pve`'s password and TFA recovery keys, API tokens, the PBS encryption key, WireGuard private keys, the PostgreSQL password for `htapp_user`, DNS API credentials and Samba passwords. Handle them consistently:

- Keep all of them in a **password manager**, not in text files, spreadsheets or chat messages.
- Never put secrets in documentation, scripts or Git repositories; use `<PLACEHOLDER>` values in anything you share, as this book does.
- Store "break-glass" secrets (root password, recovery keys, PBS encryption key) in a second, offline location as well.
- Rotate a secret immediately when someone with access leaves or a device is lost.
- Restrict file permissions on any secret that must live on disk (`chmod 600`).

## 38.14 Production security checklist

Use this list to audit `pve01`, `pbs01` and any future node. The companion `06_Companion_Resources/checklists/security_audit_checklist.md` contains an expanded version with evidence columns.

| Area | Control | HT Lab status |
|---|---|---|
| Accounts | `root@pam` has unique long password and TFA; used only for emergencies | Chapter 8 + 38 |
| Accounts | Named admin users in `pve` realm, no shared logins | `htadmin@pve` |
| RBAC | Permissions granted to groups, least-privilege roles | `operators` group |
| TFA | TFA for every administrator, recovery keys stored offline | Section 38.5 |
| SSH | Keys only, `prohibit-password`, reachable only from MGMT/VPN | Section 38.6 |
| API | Tokens with privilege separation, minimal roles, expiry | `htadmin@pve!monitoring` |
| Network | 8006/22 never exposed to the internet; firewall default DROP | Chapters 22, 27 |
| Network | Remote access only via VPN | `ct-wg01` |
| Network | Internet-facing guests segmented from management | Chapter 21 |
| TLS | Trusted certificate (internal CA, cluster CA import or DNS-01) | Section 38.9 |
| Patching | Weekly updates, kernel reboots, guest patching | Chapter 39 |
| Backups | Separate PBS credentials, encryption key offline, pull-based off-site copy | Section 38.11 |
| Logging | Weekly review of tasks and failed logins | Section 38.12 |
| Secrets | Password manager; no secrets in files or docs | Section 38.13 |

Table 38.2 — Proxmox VE production security checklist (summary)

## 38.15 Security and safety considerations

Security changes are themselves risky: the most common outcome of an over-eager hardening session is an administrator locked out of their own server. Make one change at a time, keep an existing session open while testing, and confirm you still have a physical or out-of-band console path. Record every change in your HT Lab notes so you can reverse it.

## 38.16 Common mistakes

- Using `root@pam` for everyday work, so every action in the log looks the same.
- Granting `Administrator` on `/` to everyone "to save time".
- Enabling TFA without generating and storing recovery keys.
- Setting `PermitRootLogin no` and breaking cluster operations.
- Creating an API token without privilege separation and with full rights.
- Forwarding port 8006 "just for a weekend".
- Trying to obtain a Let's Encrypt certificate for a `.internal` name.
- Storing the PBS encryption key only on the host it protects.
- Letting the PVE host's PBS credential prune and delete backups.

## 38.17 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| User logs in but sees no guests | No ACL, or ACL on wrong path | `pveum user permissions <user>`; add role on correct path |
| Operator can see guest but Console is greyed out | Role lacks `VM.Console` | Use `PVEVMUser` or a custom role with that privilege |
| WebAuthn registration fails | ID/Origin not set or do not match URL | Set Datacenter → Options → WebAuthn to the exact host name used |
| TOTP codes always rejected | Clock drift on host or phone | Check `timedatectl` on `pve01`; sync phone time |
| SSH "Permission denied (publickey)" after hardening | Key not installed for that user | Use console/web shell; install key; retest before closing sessions |
| API calls return 401 | Header format wrong or token expired | Check `PVEAPIToken=user@realm!id=secret` format and expiry |
| API calls return 403 | Token has no permission (privilege separation) | Add an ACL for the token, not only the user |
| ACME order fails with DNS error | Plugin credentials or propagation delay | Check task log; increase validation delay in plugin settings |

Table 38.3 — Security configuration troubleshooting

## 38.18 Practical exercise: harden HT Lab

1. Enrol TOTP and recovery keys for `htadmin@pve` and `root@pam`; store recovery keys offline.
2. Create the `services` pool, `operators` group and `operator1@pve` user from Section 38.4.1 and confirm what the operator can and cannot do.
3. Install your SSH key on `pve01`, add the `50-htlab.conf` drop-in, and confirm password logins are refused (`ssh -o PubkeyAuthentication=no root@192.168.10.10` should fail).
4. Create the read-only API token `htadmin@pve!monitoring` and test it from `admin-pc`:

```bash
curl -s -H 'Authorization: PVEAPIToken=htadmin@pve!monitoring=<TOKEN-SECRET>' \
  --cacert pve-root-ca.pem \
  https://192.168.10.10:8006/api2/json/version
```

   (If the certificate name does not match the IP address, use the host name `pve01.htlab.internal` with your internal DNS.)
5. Choose one of the certificate options in Section 38.9 and implement it.
6. On `pbs01`, confirm the credential used by `pve01` cannot delete backup snapshots.
7. Work through Table 38.2 and record the status of each control.

## 38.19 Verification checklist

- [ ] `root@pam` and `htadmin@pve` both require a second factor.
- [ ] Recovery keys are stored offline, away from the TFA device.
- [ ] At least one group-based ACL using a least-privilege role exists.
- [ ] SSH password authentication is disabled and key login works.
- [ ] `PermitRootLogin` is `prohibit-password`, not `no`.
- [ ] A privilege-separated API token is in use for automation.
- [ ] Ports 8006 and 22 are not forwarded on the router.
- [ ] My browser trusts `pve01`'s certificate without a warning.
- [ ] The PBS credential on `pve01` cannot delete backups.
- [ ] The PBS encryption key is stored off-host.
- [ ] I reviewed failed logins in the journal this week.

## 38.20 Chapter summary

Securing Proxmox VE is a matter of layers. Realms decide where users authenticate; the `pve` realm suits HT Lab's named administrators while `root@pam` is kept for emergencies. RBAC combines users, groups, roles, paths and propagation so that each person gets only what they need. TFA with TOTP or WebAuthn, backed by offline recovery keys, makes stolen passwords far less useful. SSH should accept keys only, with root restricted to key logins rather than disabled, because clusters need it. API tokens with privilege separation give automation narrow, revocable access. Network isolation, default-deny firewalls and VPN-only remote access keep the management interface out of attackers' reach. A `.internal` host name cannot receive a public certificate, so use the cluster CA, an internal CA, or a public subdomain with DNS-01. Finally, patch regularly, protect backups with separate credentials, encryption and an unreachable copy, review logs, and keep every secret in a password manager.

## 38.21 Review questions

1. What is the difference between the `pam` and `pve` realms, and which does HT Lab use for daily administration?
2. Name the five elements of a Proxmox VE permission and explain what *Propagate* does.
3. Why should permissions be assigned to groups rather than individual users?
4. What are recovery keys for, and where should they be stored?
5. Why does the chapter recommend `PermitRootLogin prohibit-password` rather than `no`?
6. What does privilege separation mean for an API token?
7. Why cannot Let's Encrypt issue a certificate for `pve01.htlab.internal`? Give two alternatives.
8. How does a DNS-01 challenge avoid opening any inbound ports?
9. List three measures that stop a compromised `pve01` from destroying its backups.
10. Which logs would you check to find out who deleted a VM yesterday?
