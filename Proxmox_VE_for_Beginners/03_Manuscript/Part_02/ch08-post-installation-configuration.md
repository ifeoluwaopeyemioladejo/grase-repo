# Chapter 8 — Essential Post-Installation Configuration {#ch8}

A freshly installed Proxmox Virtual Environment (Proxmox VE) host works, but it is not yet ready to be trusted with anything you care about. Out of the box, **pve01** points at an update repository it cannot use without a subscription, has never been updated, sends notification emails that may never arrive, and is administered only through the all-powerful `root` account.

In this chapter you work through the essential post-installation jobs in a sensible order: configure the package repositories in the Debian 13 *deb822* format, install all updates the correct way, confirm the hostname, name resolution and time synchronisation, set up notifications to `alerts@example.com`, create a personal administrator account `htadmin@pve`, harden Secure Shell (SSH) access, and take the first backup of the host's own configuration. Each task is shown in the web interface first and then at the command line.

## 8.1 Learning objectives

By the end of this chapter you will be able to:

- Describe the Proxmox VE 9 package repositories and their deb822 `.sources` files.
- Disable the enterprise repositories and enable the no-subscription repositories, in the GUI and at the command line.
- Update the host with `apt update` and `apt full-upgrade`, and explain why `apt upgrade` must not be used.
- Explain the subscription options without hiding the subscription notice.
- Verify hostname, `/etc/hosts`, DNS and time synchronisation (chrony).
- Configure the notification system with an SMTP target and a matcher.
- Create `htadmin@pve` with the Administrator role and preview two-factor authentication.
- Set up SSH key authentication and restrict root password logins safely.
- Back up the host configuration to a tarball.

**Prerequisites**

- Chapters 6 and 7 completed: pve01 installed, certificate verified, able to log in as `root@pam` and open the node shell.
- pve01 can reach the internet (Section 6.11.1).
- An SSH client on admin-pc (built in to Windows 10/11, macOS and Linux).
- Optional: the details of an outgoing mail server (SMTP relay) for notifications.

## 8.2 The order of work

Table 8.1 shows the plan. The order matters: repositories must be right before you can update, and updates should be installed before you build anything on top.

| Step | Section | Why now |
|---|---|---|
| Repositories | 8.3 | Updates fail until this is right |
| Updates | 8.4 | Security fixes before anything else |
| Hostname, DNS, time | 8.6–8.8 | Clusters, certificates and logs depend on them |
| Notifications | 8.9 | So that failures reach you |
| Administrator account | 8.10 | Stop using `root@pam` daily |
| SSH hardening | 8.11 | Safe command-line access |
| Configuration backup | 8.13 | A known-good copy of all the above |

Table 8.1 — Post-installation tasks for pve01

## 8.3 Package repositories in Proxmox VE 9

### 8.3.1 What a repository is

Proxmox VE is a set of Debian packages installed on Debian 13 "Trixie". Packages are installed and updated by APT (the Advanced Package Tool) from **repositories** — servers that publish signed collections of packages. Proxmox VE needs two kinds:

- **Debian repositories** for the base operating system, including the Debian security repository.
- **Proxmox repositories** for the Proxmox VE packages, and separately for Ceph (the distributed storage system).

Proxmox offers three Proxmox VE repository *channels*:

| Repository | Component | Subscription | Intended use |
|---|---|---|---|
| Enterprise | `pve-enterprise` | Required | Production — most tested |
| No-Subscription | `pve-no-subscription` | Not required | Testing, labs, non-production |
| Test | `pve-test` | Not required | Developers testing new features |

Table 8.2 — Proxmox VE 9 repositories

HT Lab has no subscription, so it uses **No-Subscription**. Proxmox describes that repository as suitable for testing and non-production use: packages arrive there first and move to Enterprise after further validation. That trade-off is fine for a learning lab; Section 8.5 discusses production.

### 8.3.2 The deb822 format

Proxmox VE 9 follows Debian 13 in using the **deb822** format: each repository is a block of `Key: value` lines in a file ending in `.sources` under `/etc/apt/sources.list.d/`. (The name comes from RFC 822, the old email standard whose header style it copies.) After installation from the ISO, that directory contains three files:

- `debian.sources` — the Debian base and security repositories;
- `pve-enterprise.sources` — the Proxmox VE enterprise repository, enabled;
- `ceph.sources` — the Proxmox Ceph enterprise repository, enabled.

View the enterprise file in the node shell:

```bash
cat /etc/apt/sources.list.d/pve-enterprise.sources
```

According to the Proxmox documentation it contains:

```ini
Types: deb
URIs: https://enterprise.proxmox.com/debian/pve
Suites: trixie
Components: pve-enterprise
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
```

Each line has a job. `Types: deb` means binary packages; `URIs` is the server address; `Suites` is the Debian release name; `Components` selects the channel; and `Signed-By` names the key that APT uses to check that the packages really come from Proxmox. Without a subscription key, `apt update` against this repository fails with an authorisation error (HTTP 401), which is why the node Summary shows a repository warning.

::: version
**Proxmox VE 8.x difference.** Proxmox VE 8 (Debian 12 "Bookworm") used one-line `.list` files, for example `/etc/apt/sources.list.d/pve-enterprise.list` containing `deb https://enterprise.proxmox.com/debian/pve bookworm pve-enterprise`, and the test channel was called `pvetest`. Hosts upgraded from 8.x may still have `.list` files; `apt modernize-sources` converts most of them to deb822. Do not mix `bookworm` and `trixie` entries on one host.
:::

### 8.3.3 Configure repositories in the GUI

1. Select **pve01 → Updates → Repositories** (Figure 8.1). The panel lists every configured repository with its file, type, URIs, suites and components, and shows status messages at the top — currently a warning that the enterprise repository is enabled without a subscription.
2. Select the row whose component is **pve-enterprise** and click **Disable**.
3. Select the **Ceph** enterprise row (component `enterprise`) and click **Disable**.
4. Click **Add**. In the dialog, choose **No-Subscription** from the repository list and click **Add**. Acknowledge the notice that this repository is not recommended for production.
5. Click **Add** again and choose the **Ceph No-Subscription** entry for the Ceph release offered (for example *Ceph Tentacle No-Subscription*). pve01 does not run Ceph, but Proxmox VE installs the Ceph client packages that connect to Ceph storage, and they need an enabled repository to receive updates. Chapter 43 covers Ceph itself.
6. Check the status messages. You should now see that the No-Subscription repository is enabled and that it is not recommended for production use — that is expected.

::: {.screenshot id="fig-08-01"}
**Figure 8.1 —** pve01 → Updates → Repositories after disabling the enterprise repositories and adding the No-Subscription repositories.
*Capture:* Repositories panel showing debian.sources, pve-enterprise.sources (disabled), ceph.sources and proxmox.sources entries; status messages at the top.
:::

::: {.screenshot id="fig-08-02"}
**Figure 8.2 —** The Add Repository dialog with "No-Subscription" selected.
*Capture:* Add dialog from the Repositories panel with the repository drop-down expanded.
:::

### 8.3.4 Configure repositories at the command line

The GUI edits the same files you can edit by hand. Use **one** method, not both. In the node shell (or over SSH as root):

**Step 1 — disable the enterprise repository.** Proxmox documents adding an `Enabled: no` line to the entry. Open the file with the `nano` editor:

```bash
nano /etc/apt/sources.list.d/pve-enterprise.sources
```

Add `Enabled: no` as a new line inside the block, so that it reads:

```ini
Types: deb
URIs: https://enterprise.proxmox.com/debian/pve
Suites: trixie
Components: pve-enterprise
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
Enabled: no
```

Save with **Ctrl+O**, **Enter**, and exit with **Ctrl+X**.

**Step 2 — add the No-Subscription repository.** Proxmox recommends the file name `/etc/apt/sources.list.d/proxmox.sources`:

```bash
cat > /etc/apt/sources.list.d/proxmox.sources <<'EOF'
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: trixie
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
EOF
```

The URI uses plain `http://`. That is not a security weakness here: APT checks every package against the signed repository metadata using the key named in `Signed-By`, so tampering in transit is detected.

**Step 3 — switch Ceph to No-Subscription.** First see which Ceph release your file names:

```bash
grep URIs /etc/apt/sources.list.d/ceph.sources
```

Example output (illustrative — your values will differ):

```text
URIs: https://enterprise.proxmox.com/debian/ceph-tentacle
```

Replace the file's contents with the no-subscription equivalent, keeping the **same release name** (`ceph-tentacle` in this example; substitute yours):

```bash
cat > /etc/apt/sources.list.d/ceph.sources <<'EOF'
Types: deb
URIs: http://download.proxmox.com/debian/ceph-tentacle
Suites: trixie
Components: no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
EOF
```

**Step 4 — check the Debian file.** It should already match the documented default:

```bash
cat /etc/apt/sources.list.d/debian.sources
```

```ini
Types: deb deb-src
URIs: http://deb.debian.org/debian/
Suites: trixie trixie-updates
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb deb-src
URIs: http://security.debian.org/debian-security/
Suites: trixie-security
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
```

The `non-free-firmware` component is enabled by default on Proxmox VE 9 so that the host can receive CPU microcode updates.

**Step 5 — refresh the package lists:**

```bash
apt update
```

There should be no `401 Unauthorized` errors and no warnings about the legacy format. Return to **Updates → Repositories** and press **Reload** to see the GUI reflect your changes.

::: warning
**Repository changes affect what software the host installs.**
**Check first:** keep a copy of the original files — `cp -a /etc/apt/sources.list.d /root/sources.list.d.orig` — and make sure every entry uses `trixie`.
**Recovery:** copy the original files back, run `apt update`, and correct the entries. Never add repositories from unofficial sources or for other Debian releases.
:::

## 8.4 Updating pve01

### 8.4.1 Why `apt full-upgrade` and never `apt upgrade`

Proxmox VE is a *rolling* set of packages on top of Debian: a new version of one package sometimes needs another package to be added or removed. `apt full-upgrade` is allowed to install new dependencies and remove obsolete packages to complete an upgrade. Plain `apt upgrade` is not, so it may hold back some packages while upgrading others. The Proxmox documentation warns that this can leave the system partially upgraded or broken. **Always use `apt full-upgrade`** (or its older synonym `apt-get dist-upgrade`) on Proxmox VE hosts.

### 8.4.2 Update in the GUI

1. Select **pve01 → Updates** (Figure 8.3).
2. Click **Refresh**. A task window runs the equivalent of `apt update`. Close it when it reports `TASK OK`.
3. The list shows each upgradable package with its current and new version. Select one and click **Changelog** to see what changed.
4. Click **Upgrade**. A console window opens and runs the full upgrade. Read the summary of what will be installed, upgraded or **removed**, then answer **Y** to continue.
5. When it finishes, close the window and click **Refresh** again; the list should be empty.

::: {.screenshot id="fig-08-03"}
**Figure 8.3 —** pve01 → Updates listing available packages, with the Refresh, Upgrade and Changelog buttons.
*Capture:* Updates panel after Refresh, several packages listed.
:::

### 8.4.3 Update at the command line

```bash
apt update
apt full-upgrade
```

::: warning
**Updates change the running system.** An update can replace the kernel, the web interface or QEMU (the emulator that runs VMs).
**Check first:** read the list of packages to be **removed** — if `proxmox-ve` or `pve-manager` appears there, answer **n** and check your repositories (a wrong Debian release or a third-party repository is the usual cause). On a host with running guests, take backups first (Chapter 31).
**Recovery:** if a new kernel misbehaves, choose the previous kernel from the boot menu; `proxmox-boot-tool kernel pin` can keep it as the default until fixed (Chapter 39). Report regressions on the Proxmox forum.
:::

### 8.4.4 Reboot after kernel updates

A new kernel only takes effect after a reboot. Compare the running kernel with the installed ones:

```bash
uname -r
proxmox-boot-tool kernel list
```

If a newer kernel is installed than the one running, reboot: **pve01 → Reboot** in the GUI or `reboot` at the shell. pve01 has no guests yet, so this is the perfect moment. After rebooting, check `pveversion` again.

### 8.4.5 Update notifications

Proxmox VE checks for package updates daily and notifies `root@pam` by email when new packages are available. Section 8.9 makes sure that email can reach you.

## 8.5 Subscriptions

A Proxmox VE **subscription** is purchased per physical CPU socket for each server. It gives access to the enterprise repository and, depending on level, technical support from Proxmox. Levels are published on the Proxmox website (at the time of writing, Community, Basic, Standard and Premium). Subscription keys are tied to the host architecture: an x86 key is not valid on an arm64 host, and vice versa.

To apply a key, go to **pve01 → Subscription → Upload Subscription Key**, then disable the No-Subscription repository and re-enable the enterprise ones.

::: production
**Lab versus production.** For a learning lab or home server, the No-Subscription repository is a reasonable choice. For business systems, Proxmox recommends the enterprise repository, and a subscription also gives you a support channel when something goes wrong. Chapter 44 discusses costs and choices for small organisations. Whatever you decide, do not modify Proxmox files to suppress the subscription notice: such modifications are overwritten by updates, can break the web interface, and remove a funding reminder for software you are using for free.
:::

## 8.6 Hostname and `/etc/hosts`

A Proxmox VE node's hostname must resolve to its management IP address — never to `127.0.0.1` or `127.0.1.1`. Clustering (Chapter 41), certificates and the web interface rely on this. The installer sets it correctly, but verify it now, because renaming a node later is awkward.

**GUI:** open **pve01 → System → Hosts**. It shows the contents of `/etc/hosts`. You should see a line similar to:

```text
192.168.10.10 pve01.htlab.internal pve01
```

**CLI:**

```bash
hostnamectl
hostname --fqdn
getent hosts pve01
```

Expect the static hostname `pve01`, the FQDN `pve01.htlab.internal`, and `192.168.10.10` from `getent`. If anything is wrong, the most likely cause is a typing error in the installer; correct `/etc/hosts` in the Hosts panel. Do not rename the node on a whim: the node's name is also a folder in `/etc/pve/nodes/`, and changing it is a procedure in itself.

## 8.7 DNS settings

DNS (the Domain Name System) translates names into IP addresses. **GUI:** open **pve01 → System → DNS** and click **Edit**:

- **Search domain:** `htlab.internal`
- **DNS server 1:** `192.168.10.1` (the HT Lab router)
- **DNS server 2:** optionally `9.9.9.9` as an external fallback.

::: {.screenshot id="fig-08-04"}
**Figure 8.4 —** pve01 → System → DNS with search domain htlab.internal and DNS server 192.168.10.1.
*Capture:* DNS edit dialog with HT Lab values.
:::

**CLI:** the settings live in `/etc/resolv.conf`. Check them and test resolution:

```bash
cat /etc/resolv.conf
getent hosts deb.debian.org
getent hosts download.proxmox.com
```

Each `getent` command should print an IP address. If you edit `/etc/resolv.conf` by hand, keep the same structure (`search htlab.internal` then `nameserver` lines).

## 8.8 Time synchronisation with chrony

Accurate time matters more on a virtualisation host than on a desktop: cluster communication, Ceph, certificate validity, two-factor codes and log correlation all depend on it. Since Proxmox VE 7, the default time service is **chrony**, an implementation of the Network Time Protocol (NTP), pre-configured with public time servers.

**GUI:** open **pve01 → System → Time**. Confirm the time zone is **Europe/London** and the time is correct. Click **Edit** to change the time zone if needed.

**CLI:**

```bash
timedatectl
chronyc tracking
chronyc sources -v
```

`timedatectl` should report the time zone `Europe/London` and `System clock synchronized: yes`. `chronyc sources` lists the time servers; the one marked `^*` is currently selected.

Example output (illustrative — your values will differ; abridged):

```text
MS Name/IP address         Stratum Poll Reach LastRx Last sample
==============================================================
^* ntp-a.example.net             2   6   377    35   +120us[ +140us]
^- ntp-b.example.net             2   6   377    34   -1.2ms[ -1.2ms]
```

If your router or another device on the LAN provides NTP, you can point chrony at it. Following the Proxmox documentation, add `server` lines to `/etc/chrony/chrony.conf` (for example `server 192.168.10.1 iburst`), then run `systemctl restart chronyd` and check `chronyc sources` again. HT Lab keeps the default public servers.

::: {.screenshot id="fig-08-05"}
**Figure 8.5 —** pve01 → System → Time showing time zone Europe/London.
*Capture:* Time panel on pve01.
:::

## 8.9 Notifications

### 8.9.1 How the notification system works

Proxmox VE raises **notification events** for things such as finished or failed backups, available package updates, storage replication failures and node fencing. Three concepts decide where they go:

- **Targets** are destinations: **Sendmail** (hands mail to the local mail system, Postfix), **SMTP** (sends directly to a mail relay), **Gotify** (a self-hosted push service) and **Webhook** (an HTTP request to any URL, useful for chat or push services).
- **Matchers** route events to targets. A matcher can match everything, or only certain severities (`info`, `notice`, `warning`, `error`, `unknown`), event types or times of day.
- **Notification templates** control the wording (advanced, not needed here).

A default installation already has a Sendmail target that mails `root@pam` — usually named `mail-to-root` — and a default matcher that sends everything to it. The difficulty is that the local Postfix mail system cannot deliver to most modern mailboxes without a relay, so these emails often vanish or land in spam. Configuring an **SMTP target** that authenticates to a proper mail service is the most reliable fix for a home lab.

Configuration is stored in `/etc/pve/notifications.cfg`, with secrets such as passwords in `/etc/pve/priv/notifications.cfg`, readable only by root.

::: version
**Proxmox VE 8.x / 9.x difference.** The target-and-matcher notification system arrived in Proxmox VE 8.1. In Proxmox VE 9.3, match rules created in the GUI are shown as a tree (for example "All sub-rules match" with "Match Severity" beneath it) and stored as a single `expression` option; the older `match-severity`, `match-field`, `match-calendar` and `mode` options are still supported. Editing an older matcher in the 9.3 GUI converts it to the new format.
:::

### 8.9.2 Add an SMTP target (GUI)

You need an SMTP relay: your email provider's submission server, or a transactional email service. HT Lab uses fictional values; replace them with your provider's.

1. Go to **Datacenter → Notifications**. The upper part lists **Notification Targets**, the lower part **Notification Matchers**.
2. Under Notification Targets, click **Add → SMTP** (Figure 8.6).
3. Fill in:
   - **Endpoint Name:** `smtp-htlab`
   - **Server:** `smtp.example.com`
   - **Encryption:** STARTTLS (port 587 is used automatically; TLS uses 465)
   - **Authenticate:** ticked; **Username:** `pve01@example.com`; **Password:** `<SMTP-PASSWORD>`
   - **From Address:** `pve01@example.com` (many relays require the from address to belong to the authenticated account)
   - **Recipient(s):** `root@pam` (whose email is `alerts@example.com`), or type the address directly in the additional recipients field
   - **Comment:** `HT Lab alerts via SMTP relay`
4. Click **Add**.
5. Select the new target and click **Test**. A test message is sent immediately; check `alerts@example.com`.

::: {.screenshot id="fig-08-06"}
**Figure 8.6 —** Datacenter → Notifications → Add SMTP target dialog completed for smtp-htlab.
*Capture:* SMTP target dialog with fictional values; password field masked.
:::

### 8.9.3 Route events with a matcher

1. Under **Notification Matchers**, select the default matcher and click **Modify**.
2. On the **Targets to Notify** tab, tick `smtp-htlab`. You can untick `mail-to-root` if its emails do not arrive, to avoid a backlog in the local mail queue.
3. Leave the **Match Rules** as "always match" for now, so every event is sent. In Chapter 37 you will add a second matcher that sends only `warning` and `error` events to a phone.
4. Click **OK**.

::: {.screenshot id="fig-08-07"}
**Figure 8.7 —** Editing the default notification matcher to notify the smtp-htlab target.
*Capture:* Matcher edit dialog on the "Targets to Notify" tab.
:::

**What the configuration looks like.** You can inspect the result (do not hand-edit while learning):

```bash
cat /etc/pve/notifications.cfg
```

Example output (illustrative — your values will differ):

```text
smtp: smtp-htlab
        comment HT Lab alerts via SMTP relay
        from-address pve01@example.com
        mailto-user root@pam
        mode starttls
        server smtp.example.com
        username pve01@example.com
```

The password is not in this file; it is in `/etc/pve/priv/notifications.cfg`.

**Troubleshooting delivery.** Notifications are queued and sent by a background service, so errors appear in that service's log rather than in the task that raised the event (test notifications are the exception and report errors directly):

```bash
journalctl -u pve-notify-worker --since "1 hour ago" --no-pager
```

Also make sure the email of `root@pam` is correct under **Datacenter → Permissions → Users** (it is the address you entered in the installer).

## 8.10 A personal administrator account

`root@pam` is the Linux superuser. It cannot be restricted, it can always log in through the Linux PAM realm, and every action looks the same in the logs whoever performed it. Good practice is to create a named administrator for day-to-day use and keep `root@pam` for emergencies.

### 8.10.1 Create `htadmin@pve` (GUI)

1. Go to **Datacenter → Permissions → Users** and click **Add** (Figure 8.8).
2. Enter:
   - **User name:** `htadmin`
   - **Realm:** Proxmox VE authentication server (`pve`)
   - **Password / Confirm password:** `<STRONG-PASSWORD>` (different from root's)
   - **First Name / Last Name:** HT Lab / Administrator
   - **E-Mail:** `alerts@example.com`
   - **Enabled:** ticked; **Expire:** never
3. Click **Add**.

A user with no permissions can log in but sees nothing. Grant the role:

4. Go to **Datacenter → Permissions** (the top-level entry) and click **Add → User Permission** (Figure 8.9).
5. **Path:** `/`; **User:** `htadmin@pve`; **Role:** `Administrator`; **Propagate:** ticked.
6. Click **Add**.

The path `/` means "everything"; *Propagate* passes the permission down to every node, guest and storage beneath it.

::: {.screenshot id="fig-08-08"}
**Figure 8.8 —** Adding the user htadmin in the Proxmox VE authentication server realm.
*Capture:* Add User dialog with HT Lab values; password fields masked.
:::

::: {.screenshot id="fig-08-09"}
**Figure 8.9 —** Granting htadmin@pve the Administrator role on path / with Propagate ticked.
*Capture:* Add User Permission dialog.
:::

### 8.10.2 The same at the command line

The `pveum` (Proxmox VE user manager) tool does the same:

```bash
pveum user add htadmin@pve --email alerts@example.com \
  --firstname "HT Lab" --lastname Administrator
pveum passwd htadmin@pve
pveum acl modify / --users htadmin@pve --roles Administrator
pveum user list
pveum acl list
```

`pveum passwd` prompts for the new password twice, so it never appears in your shell history.

### 8.10.3 Test the new account

Open a private/incognito browser window, go to `https://192.168.10.10:8006`, and log in as `htadmin` with realm **Proxmox VE authentication server**. You should see the full tree. From now on, use this account for everyday work.

Two points to note:

- `htadmin@pve` exists only inside Proxmox VE; it is not a Linux account. When it opens a node **Shell**, Proxmox presents a Linux login prompt rather than a root shell, so host-level command-line work is still done as `root` (through SSH or by logging in at that prompt).
- Keep the `root@pam` password safe and tested. It is your way back in if `htadmin@pve` is ever locked out.

### 8.10.4 Preview: two-factor authentication

Two-factor authentication (TFA) adds a second proof of identity to the password. Proxmox VE supports TOTP (Time-based One-Time Password — the six-digit codes from an authenticator app), WebAuthn (security keys and platform authenticators) and single-use recovery keys.

To try it for `htadmin@pve`: log in as htadmin, open the user menu → **TFA**, click **Add → TOTP**, scan the QR code with an authenticator app, and enter the current code to confirm. Then **Add → Recovery Keys** and store the printed keys somewhere safe and offline.

::: {.screenshot id="fig-08-10"}
**Figure 8.10 —** Adding a TOTP second factor for htadmin@pve.
*Capture:* TFA → Add TOTP dialog; blur the QR code and secret before publication.
:::

::: warning
**TFA can lock you out.** If you lose the phone and the recovery keys, you cannot log in as that user.
**Check first:** generate recovery keys and store them offline; keep `root@pam` without enforced realm-wide TFA until Chapter 38.
**Recovery:** log in as `root@pam` and remove the user's second factor under **Datacenter → Permissions → Two Factor**.
:::

Chapter 38 covers enforcing TFA, password policies and API tokens properly.

## 8.11 SSH access

SSH (Secure Shell) gives you an encrypted command-line session from admin-pc, which is more comfortable than the browser shell for long work and is needed for tools such as `scp` and `rsync`. Proxmox VE enables the SSH server by default and, unlike plain Debian, allows `root` to log in with a password. In this section you switch root to **key-based** login.

### 8.11.1 First connection and host key verification

On pve01's console (or web shell), display the SSH server's key fingerprint:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

On admin-pc (Windows PowerShell, macOS Terminal or Linux):

```bash
ssh root@192.168.10.10
```

The client shows the server's fingerprint and asks whether to continue. Compare it with the console output; type `yes` only if they match. Log in with the root password and type `exit`.

### 8.11.2 Create and install a key

On admin-pc, create an Ed25519 key pair (accept the default file location and set a passphrase):

```bash
ssh-keygen -t ed25519 -C "admin-pc htlab"
```

Copy the **public** key to pve01. On macOS and Linux:

```bash
ssh-copy-id root@192.168.10.10
```

Windows does not include `ssh-copy-id`; in PowerShell use:

```powershell
Get-Content $HOME\.ssh\id_ed25519.pub | `
  ssh root@192.168.10.10 "cat >> /root/.ssh/authorized_keys"
```

On Proxmox VE, `/root/.ssh/authorized_keys` is a link to `/etc/pve/priv/authorized_keys`, which is shared across a cluster; appending to it is correct. Now test: `ssh root@192.168.10.10` should log in using your key (you may be asked for the key's passphrase, not the root password).

### 8.11.3 Disable password logins for root — carefully

Proxmox VE nodes in a cluster use **key-based root SSH** between themselves for migrations, replication and proxying consoles. So you must *not* forbid root SSH entirely (`PermitRootLogin no`). The safe setting is `prohibit-password`, which allows root only with keys. Since Proxmox VE's API-based cluster join does not need SSH password authentication, this does not prevent you building a cluster in Chapter 41.

::: warning
**SSH configuration changes can lock you out of remote access.**
**Check first:** confirm key login works (Section 8.11.2) and **keep your current SSH session open** while you test a new one; make sure you can still reach the web interface and the physical console.
**Recovery:** use the web interface shell or physical console to delete the file created below and run `systemctl reload ssh`.
:::

Debian reads extra settings from `/etc/ssh/sshd_config.d/*.conf` *before* the main file, and for each setting the first value found wins — so a drop-in file overrides the defaults cleanly and survives package updates. Create one:

```bash
cat > /etc/ssh/sshd_config.d/10-htlab.conf <<'EOF'
# HT Lab: root may log in with SSH keys only (needed by clusters)
PermitRootLogin prohibit-password
# No password logins for any account over SSH
PasswordAuthentication no
EOF
```

Check the syntax and the effective values before applying:

```bash
sshd -t
sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication)'
```

`sshd -t` prints nothing if the configuration is valid. `sshd -T` should show `permitrootlogin without-password` (OpenSSH's internal name for `prohibit-password`) and `passwordauthentication no`. Then apply:

```bash
systemctl reload ssh
```

In a **new** terminal on admin-pc, confirm that key login still works. To prove passwords are refused, try `ssh -o PubkeyAuthentication=no root@192.168.10.10`; it should fail with "Permission denied (publickey)".

## 8.12 Basic security baseline

The tasks so far have already improved pve01's security considerably. Add these habits:

- **Keep the host lean.** Do not install extra services (web servers, Docker, file sharing) on the Proxmox VE host itself. Run them in guests — that is what Parts 4 and 6 are for.
- **Never expose port 8006 or 22 to the internet.** Remote access uses WireGuard (Chapter 23).
- **Update regularly** — at least weekly in HT Lab — using `apt full-upgrade`.
- **Use `htadmin@pve` day to day** and reserve `root@pam` for emergencies and host-level shell work.
- **Firewall:** the Proxmox VE firewall is installed but disabled at Datacenter level by default. Enabling it without the right rules can lock you out, so it is covered carefully in Chapter 22.
- **Record changes** in pve01's Notes panel with the date.

## 8.13 Backing up the host configuration

Guest backups (Part 7) protect your VMs and containers. The host's *own* configuration — storage definitions, users, network, repository files — also deserves a copy, so that rebuilding pve01 after a disk failure takes minutes rather than an afternoon.

### 8.13.1 What to save

| Path | Contents |
|---|---|
| `/etc/pve/` | Proxmox cluster file system: storage, users, permissions, guest configs, notifications, certificates |
| `/var/lib/pve-cluster/config.db` | The database behind `/etc/pve` |
| `/etc/network/interfaces` | Network and bridge configuration |
| `/etc/hosts`, `/etc/hostname`, `/etc/resolv.conf` | Name and DNS settings |
| `/etc/apt/sources.list.d/` | Repository files |
| `/etc/ssh/sshd_config.d/`, `/etc/chrony/` | SSH hardening and time settings |

Table 8.3 — Host configuration worth backing up

`/etc/pve` is a live view of a database, not an ordinary folder. Archiving its files with `tar` gives you readable copies to consult or selectively restore. Proxmox's documentation also describes moving `config.db` to a rebuilt host in a disaster; a database file should be copied consistently, which the companion script does with SQLite's backup command when the `sqlite3` tool is installed.

### 8.13.2 A manual backup with `tar`

Until Chapter 10 creates the `data-hdd` storage, keep the archive in `/root/config-backups` and copy it off the host. Create the folder with permissions that only root can read — the archive contains private keys and password hashes:

```bash
install -d -m 700 /root/config-backups
tar -czf /root/config-backups/pve01-config-$(date +%F).tar.gz \
  /etc/pve /etc/network/interfaces /etc/hosts /etc/hostname \
  /etc/resolv.conf /etc/apt/sources.list.d /etc/ssh/sshd_config.d \
  /etc/chrony
chmod 600 /root/config-backups/*.tar.gz
tar -tzf /root/config-backups/pve01-config-$(date +%F).tar.gz | head
```

`tar` prints "Removing leading '/' from member names" — that is normal and makes restoring into a scratch folder safe. The last command lists the first entries to prove the archive is readable.

Copy it to admin-pc so it does not live only on the machine it protects:

```bash
scp root@192.168.10.10:/root/config-backups/*.tar.gz .
```

(Run that on admin-pc.) Once Chapter 10 has created `/mnt/data-hdd`, change the destination to `/mnt/data-hdd/host-config`, and in Part 7 these archives will also be covered by your off-host backup routine.

### 8.13.3 The companion script

The book's companion resources include `backup-host-config.sh` (in `06_Companion_Resources/scripts/`). It archives the files in Table 8.3, takes a consistent copy of `config.db`, records `pveversion -v` and the package list alongside, and writes a single dated tarball to a directory you name. It reads the system and writes only to that directory:

```bash
bash backup-host-config.sh /root/config-backups
```

Read the script before running it — a good habit for any script from any source.

::: warning
**Restoring is not simply un-tarring over `/etc/pve`.** Extracting an old archive on top of a running host can overwrite current users, storage and guest configurations, and in a cluster those changes replicate to every node.
**Check first:** always extract to a scratch directory (`mkdir /root/restore && tar -xzf <archive> -C /root/restore`) and compare files with `diff`.
**Recovery:** copy back only the individual files you need. Full disaster recovery of a host is covered in Chapters 30 and 40.
:::

## 8.14 Common mistakes

- **Using `apt upgrade` instead of `apt full-upgrade`,** leaving a partially upgraded host.
- **Leaving the enterprise repository enabled without a subscription,** so every `apt update` reports 401 errors and nothing updates.
- **Adding the no-subscription repository twice** (once in the GUI and once by hand), causing "configured multiple times" warnings. Use one method.
- **Mixing release names** — a `bookworm` line copied from an old tutorial into a `trixie` host.
- **Forgetting to grant a role** to `htadmin@pve`, then finding the tree empty after login.
- **Setting `PermitRootLogin no`,** which breaks cluster features later.
- **Closing the only SSH session** before testing a new SSH configuration.
- **Storing configuration backups only on pve01 itself.**
- **Following internet guides that patch out the subscription notice;** they break after updates.

## 8.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `apt update`: 401 Unauthorized from enterprise.proxmox.com | Enterprise repo enabled, no subscription | Disable it (Section 8.3) |
| `apt update`: "configured multiple times" | Same repository in two files | Remove the duplicate entry |
| Upgrade wants to remove `proxmox-ve` | Wrong or third-party repository | Answer **n**; check all `.sources`/`.list` files use `trixie` and official URIs |
| Test notification fails | Wrong server, port, mode or credentials | Check the SMTP target; read `journalctl -u pve-notify-worker` |
| Emails never arrive from default target | Postfix cannot deliver without a relay | Use the SMTP target (Section 8.9.2) |
| htadmin sees an empty tree | No permission assigned | Add Administrator on `/` with Propagate |
| SSH "Permission denied (publickey)" | Key not installed or wrong key | Re-run Section 8.11.2 from the web shell |
| `chronyc tracking` shows not synchronised | NTP blocked or no DNS | Check DNS (8.7) and firewall on router; add a local NTP server |

Table 8.4 — Post-installation troubleshooting

## 8.16 Practical exercise — make pve01 production-shaped

1. Configure the No-Subscription and Ceph No-Subscription repositories and disable the enterprise ones — in the GUI *or* the CLI.
2. Run `apt update` and `apt full-upgrade`; reboot if a new kernel was installed, and record the new `pveversion` output.
3. Verify hostname and `/etc/hosts`; set the DNS search domain `htlab.internal`; confirm chrony is synchronised.
4. Add the SMTP target `smtp-htlab`, add it to the default matcher, and send a test notification.
5. Create `htadmin@pve` with the Administrator role on `/`; log in with it in a private window.
6. Set up SSH key login from admin-pc and apply the `10-htlab.conf` drop-in; prove that password login is refused.
7. Create a configuration archive with `tar` or the companion script and copy it to admin-pc.
8. Add a dated entry to **pve01 → Notes** summarising everything you changed.

Work through the companion checklist `06_Companion_Resources/checklists/post_install_checklist.md` as you go.

## 8.17 Verification checklist

- [ ] `pve-enterprise.sources` disabled (`Enabled: no`), Ceph enterprise disabled.
- [ ] `proxmox.sources` contains `pve-no-subscription` for `trixie`; Ceph uses `no-subscription`.
- [ ] `apt update` completes with no errors; `apt full-upgrade` reports nothing to do.
- [ ] Running kernel is the newest installed (`uname -r` vs `proxmox-boot-tool kernel list`).
- [ ] `hostname --fqdn` = `pve01.htlab.internal`; `getent hosts pve01` = `192.168.10.10`.
- [ ] DNS search domain `htlab.internal`; names resolve.
- [ ] `timedatectl`: Europe/London, clock synchronised.
- [ ] SMTP target `smtp-htlab` test email received at `alerts@example.com`.
- [ ] `htadmin@pve` logs in and has Administrator on `/`.
- [ ] SSH key login works; `sshd -T` shows `permitrootlogin without-password` and `passwordauthentication no`.
- [ ] Configuration tarball created, permission `600`, and a copy stored off pve01.

## 8.18 Chapter summary

pve01 is now properly configured. You learned how Proxmox VE 9 uses deb822 `.sources` files, disabled the enterprise repositories that need a subscription, and enabled the No-Subscription repositories for Proxmox VE and Ceph. You updated the host with `apt full-upgrade` — never `apt upgrade` — and rebooted into the latest kernel. You confirmed the hostname, `/etc/hosts`, DNS and chrony time synchronisation; set up notifications with an SMTP target and matcher; created the named administrator `htadmin@pve` and previewed two-factor authentication; switched root SSH to key-only login without breaking future clustering; and took the first backup of the host's own configuration. Part Three builds on this solid base by adding storage: the `data-hdd` directory, a ZFS mirror and network shares.

## 8.19 Review questions

1. Name the three `.sources` files present in `/etc/apt/sources.list.d/` after a fresh Proxmox VE 9 installation, and say which one causes errors without a subscription.
2. What line does Proxmox document for disabling a repository entry in deb822 format?
3. Write the full deb822 entry for the Proxmox VE No-Subscription repository on Proxmox VE 9.
4. Why must you use `apt full-upgrade` rather than `apt upgrade` on Proxmox VE?
5. What is the difference between a notification target and a notification matcher? Give two target types.
6. Why is an SMTP target often more reliable than the default Sendmail target in a home lab?
7. Write the `pveum` commands to create `htadmin@pve` and give it the Administrator role on `/`.
8. Why does HT Lab use `PermitRootLogin prohibit-password` rather than `PermitRootLogin no`?
9. Which two commands let you check an SSH configuration before reloading the service?
10. Name four paths you should include in a host configuration backup, and explain why the archive must be protected.
