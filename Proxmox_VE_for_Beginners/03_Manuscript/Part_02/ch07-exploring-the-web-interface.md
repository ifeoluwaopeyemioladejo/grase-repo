# Chapter 7 — Exploring the Proxmox Web Interface {#ch7}

At the end of Chapter 6 you stopped at a browser warning. In this chapter you deal with that warning properly — by checking pve01's certificate fingerprint rather than blindly clicking through — and then log in to the Proxmox Virtual Environment (Proxmox VE) web interface for the first time.

The rest of the chapter is a guided tour. You will learn the four regions of the screen, the difference between the **Datacenter** and the **node** levels, where storage, networking, permissions, tasks and logs live, and how to open a shell or a console. You will not change anything important yet: the goal is to know your way around **pve01** so that the configuration work in Chapter 8, and every guest you build from Part 4 onward, feels familiar.

## 7.1 Learning objectives

By the end of this chapter you will be able to:

- Explain why the browser warns about pve01's certificate and verify the certificate's SHA-256 fingerprint before accepting it.
- Log in with the `root` account using the Linux PAM realm, and explain what a realm is.
- Name the four regions of the interface and switch between resource tree views.
- Find the main panels at Datacenter level and node level, including Summary, Shell, System, Updates, Disks and Task History.
- Open a node shell and describe the three console types: noVNC, xterm.js and SPICE.
- Find task logs and the system log in the GUI and with command-line equivalents.

**Prerequisites**

- Chapter 6 completed: pve01 installed at `192.168.10.10`, the web service reached from admin-pc.
- A current version of Firefox, Chrome, Edge or Safari on admin-pc.
- Physical console access to pve01 (for the fingerprint check).

## 7.2 How the web interface works

Proxmox VE has no separate management program to install. Every node runs a service called **pveproxy**, which listens on TCP (Transmission Control Protocol) port **8006** and serves two things over HTTPS (HTTP Secure):

- the **web interface** — a JavaScript application that runs in your browser; and
- the **REST API** (Representational State Transfer Application Programming Interface) that the web interface, the command-line tools and any automation all use.

Because everything goes through the same API, anything you can click you can also script — the command-line equivalents in this chapter make that point. Figure 7.1 places pveproxy in the overall Proxmox VE architecture you met in Chapter 2.

![Figure 7.1 — Proxmox VE node architecture: pveproxy on port 8006 serves the web UI and API](../../05_Diagrams/svg/d05-proxmox-architecture.svg){#fig-07-01}

Proxmox stores its configuration in the **Proxmox cluster file system** (pmxcfs), mounted at `/etc/pve`. In a cluster this file system is replicated to every node, which is why you can manage a whole cluster from any node's web interface. pve01 is a single node for now, but the interface is already laid out with clusters in mind — hence the **Datacenter** object at the top of the tree.

## 7.3 The certificate warning — and how to handle it safely

### 7.3.1 Why the browser complains

HTTPS uses a **certificate** to prove a server's identity. Browsers trust certificates signed by well-known public certificate authorities (CAs). When Proxmox VE is installed, it creates its own small CA (the *cluster CA*) and uses it to sign a certificate for the node, stored at `/etc/pve/nodes/pve01/pve-ssl.pem`. Your browser has never heard of that CA, so it warns you. The connection is still encrypted; what the browser cannot confirm is *who* is on the other end.

On a home network the risk is low, but the habit of clicking "Accept the risk" without looking is a bad one. If someone ever intercepted your connection, the warning would look exactly the same. So we check the certificate's **fingerprint** — a SHA-256 hash of the certificate — on the server itself and compare it with what the browser received.

### 7.3.2 Read the fingerprint on pve01

On pve01's physical console, log in as `root` and run:

```bash
pvenode cert info
```

This lists the certificates the web service uses, including each certificate's subject, issuer, validity dates and fingerprint. Look for the entry for `pve-ssl.pem` and note its fingerprint. Alternatively, ask OpenSSL directly:

```bash
openssl x509 -in /etc/pve/local/pve-ssl.pem -noout \
  -fingerprint -sha256
```

Example output (illustrative — your values will differ):

```text
sha256 Fingerprint=3A:7F:0C:...:9B:E2
```

(`/etc/pve/local` is a shortcut that always points to the current node's own folder, `/etc/pve/nodes/pve01`.) Write down the first and last eight pairs of characters — enough to compare reliably.

### 7.3.3 Compare it in the browser

On admin-pc, on the warning page for `https://192.168.10.10:8006`:

- **Firefox:** click **Advanced**, then **View Certificate**, and find the **SHA-256** fingerprint.
- **Chrome / Edge:** click the "Not secure" indicator in the address bar, then the certificate details, and find the SHA-256 fingerprint.
- **Safari:** click **Show Details**, then **view the certificate**, and expand **Details**.

If the fingerprints match, the certificate really belongs to pve01. Proceed — in Firefox with **Accept the Risk and Continue**, in Chrome/Edge with **Advanced → Proceed to 192.168.10.10 (unsafe)**. Firefox remembers the exception; Chromium-based browsers may ask again in a later session.

::: {.screenshot id="fig-07-02"}
**Figure 7.2 —** Firefox certificate viewer showing pve01's SHA-256 fingerprint next to the console output of `pvenode cert info`.
*Capture:* Side-by-side composite: browser certificate details for 192.168.10.10 and the pve01 console showing the same fingerprint. Fingerprint values may be shown (they are not secret).
:::

::: warning
**If the fingerprints do not match, do not log in.** Something between admin-pc and pve01 is presenting a different certificate.
**Check first:** confirm you typed `192.168.10.10` (not a similar address), that the console you read belongs to pve01, and that nothing else uses that IP (Section 5.8.2).
**Recovery:** disconnect pve01 from the network, investigate the devices on the network segment, and only reconnect once the address is confirmed as pve01's.
:::

### 7.3.4 Better long-term options

Accepting an exception is fine for the first login. Later in the book you will replace it with something cleaner:

- **Trust the cluster CA on admin-pc.** You can import pve01's CA certificate (`/etc/pve/pve-root-ca.pem`) into your workstation's trust store, so the browser trusts the node certificate. Be aware that your workstation would then trust *anything* signed by that CA, so protect pve01's `root` account accordingly.
- **Use ACME.** Proxmox VE has built-in support for the Automatic Certificate Management Environment (ACME) protocol, used by Let's Encrypt, under **Datacenter → ACME** and the node's **System → Certificates** panel. Because pve01's web interface must never be exposed to the internet, the *DNS challenge* method (proving domain ownership through DNS records rather than an inbound connection) is the appropriate one. Chapter 38 covers this.
- **Upload a certificate from your own CA** if your organisation runs one.

Never replace or hand-edit the automatically generated `pve-ssl.pem`, `pve-ssl.key` or the cluster CA files; custom certificates go into separate files managed by Proxmox.

## 7.4 First login

After accepting the certificate you see the login dialog (Figure 7.3).

::: {.screenshot id="fig-07-03"}
**Figure 7.3 —** Proxmox VE login dialog with User name root and Realm "Linux PAM standard authentication".
*Capture:* Login window at https://192.168.10.10:8006 with root entered, password masked, realm drop-down showing Linux PAM, language English.
:::

Fill in:

- **User name:** `root`
- **Password:** the root password from Chapter 6.
- **Realm:** **Linux PAM standard authentication**.
- **Language:** English (or your preference — the interface is translated into more than twenty languages).

A **realm** is an authentication source. Proxmox VE always has at least two:

- **Linux PAM** (`pam`) — Pluggable Authentication Modules, which check the operating system's own user accounts. `root` is a Linux user, so it logs in here and its full Proxmox name is `root@pam`.
- **Proxmox VE authentication server** (`pve`) — a user database stored by Proxmox itself. In Chapter 8 you create `htadmin@pve` in this realm.

Other realms (LDAP, Microsoft Active Directory, OpenID Connect) can be added later. The tick-box beneath the fields saves the user name in this browser — convenient on your own workstation, but leave it unticked on shared computers.

Click **Login**.

### 7.4.1 The subscription notice

On first login, a dialog says that you do not have a valid subscription for this server (Figure 7.4). Proxmox VE is free and fully functional without a subscription; the notice reminds you that the *enterprise* update repository and official support are paid services. Click **OK**. Chapter 8 explains the repository and subscription options. This book does not show how to hide the notice: subscriptions fund the project, and the notice is a small price for free software.

::: {.screenshot id="fig-07-04"}
**Figure 7.4 —** The "No valid subscription" notice shown at login.
*Capture:* The subscription dialog immediately after first login on pve01.
:::

## 7.5 The four regions of the screen

Figure 7.5 shows the interface after login. It has four regions:

1. **Header** (top) — Proxmox logo and version, a search box, and buttons for **Documentation**, **Create VM**, **Create CT** and the **user menu** (shown as `root@pam`).
2. **Resource tree** (left) — every object you can manage: the Datacenter, nodes, guests, storage and pools.
3. **Content panel** (centre) — configuration and status for whatever is selected in the tree, with its own menu down the left edge.
4. **Log panel** (bottom) — recent tasks and the cluster log.

You can resize or collapse the resource tree and log panel, which helps on small screens. On a phone or tablet, Proxmox VE detects the device and offers a simplified touch interface instead.

::: {.screenshot id="fig-07-05"}
**Figure 7.5 —** The Proxmox VE web interface with the four regions labelled: header, resource tree, content panel, log panel.
*Capture:* Full browser window after login with Datacenter selected; add numbered callouts 1–4 in post-production.
:::

### 7.5.1 The user menu

Click `root@pam` at the top right. The menu offers **My Settings** (local preferences such as which storages count towards dashboard totals and the font for the xterm.js console), **TFA** (two-factor authentication set-up), **Password**, **Language**, **Color Theme** (light, dark or automatic) and **Logout**. Settings in **My Settings** are stored in your browser, not on the server.

## 7.6 Resource tree views

At the top of the resource tree is a drop-down that changes how objects are grouped:

| View | Groups objects by |
|---|---|
| Server View (default) | Node — everything under the node it runs on |
| Folder View | Type — all VMs together, all storage together, and so on |
| Pool View | Resource pool |
| Tag View | Tags you assign to guests |

Table 7.1 — Resource tree views

In **Server View**, pve01's tree currently shows **Datacenter**, then the node **pve01**, under which sit two storage entries, **local (pve01)** and **local-lvm (pve01)**. There are no guests yet. Icons change colour or gain a small symbol to indicate status — for example a running guest, a stopped guest or an offline node.

::: {.screenshot id="fig-07-06"}
**Figure 7.6 —** The resource tree view selector with Server View chosen, showing Datacenter, pve01, local and local-lvm.
*Capture:* Resource tree with the view drop-down open.
:::

## 7.7 The Datacenter level

Select **Datacenter**. Settings here apply to the whole cluster — which, for now, is just pve01. Table 7.2 lists the panels you will use in this book.

| Panel | Purpose | Used in |
|---|---|---|
| Summary | Health and resource overview of all nodes | Ch 37 |
| Cluster | Create or join a cluster | Ch 41 |
| Options | Cluster-wide defaults (keyboard, console, email from address) | Ch 8 |
| Storage | Add and edit storage definitions | Ch 9–12 |
| Backup | Scheduled backup jobs | Ch 31 |
| Replication | ZFS storage replication jobs | Ch 42 |
| Permissions | Users, groups, API tokens, two-factor, roles, realms | Ch 8, 38 |
| HA | High availability | Ch 42 |
| ACME | Certificate accounts and plugins | Ch 38 |
| Firewall | Cluster-wide firewall rules | Ch 22 |
| Metric Server | Send statistics to external monitoring | Ch 37 |
| Notifications | Notification targets and matchers | Ch 8 |
| Support | Subscription and support information | Ch 8 |

Table 7.2 — Main Datacenter panels

Depending on the version and installed features you may also see panels such as **SDN** (software-defined networking), **Resource Mappings** or **SAN**; they are beyond what HT Lab needs until later parts.

Open **Datacenter → Summary**. It shows the health of the cluster (a single node here), counts of guests by state, and overall CPU, memory and storage use.

::: {.screenshot id="fig-07-07"}
**Figure 7.7 —** Datacenter → Summary for HT Lab with one node online and no guests.
*Capture:* Datacenter Summary panel on pve01 immediately after installation.
:::

## 7.8 The node level

Click **pve01** in the tree. The content panel's header now has buttons for **Reboot**, **Shutdown**, **Shell** and **Bulk Actions** (start, shut down or migrate many guests at once).

### 7.8.1 The Summary dashboard

**pve01 → Summary** (Figure 7.8) is the page you will glance at most often. It shows:

- **CPU usage** and **load average** (how many processes are waiting to run);
- **RAM usage**, **swap usage** and **KSM sharing** (Kernel Samepage Merging, which de-duplicates identical memory pages between guests);
- **root file system** usage — the `root` volume from Chapter 6;
- **CPU model**, socket and core count, **kernel version**, **boot mode** (EFI, with Secure Boot shown if active) and **manager version**;
- **repository status** — a quick warning if the update repositories are not set up correctly (you will fix this in Chapter 8);
- graphs of CPU, memory, network and disk input/output over a selectable period (hour, day, week, month, year), as a maximum or average.

::: {.screenshot id="fig-07-08"}
**Figure 7.8 —** pve01 → Summary showing CPU, memory, storage graphs, kernel version, boot mode and repository status.
*Capture:* Node Summary page with the time range set to "Hour (average)"; repository status warning visible.
:::

### 7.8.2 Other node panels

| Panel | What it does |
|---|---|
| Notes | Markdown notes about the node (record HT Lab facts here) |
| Shell | Root shell on the node in the browser |
| System | Network, Certificates, DNS, Hosts, Options, Time, System Log |
| Updates | Available package updates; **Repositories** sub-panel |
| Firewall | Node-level firewall rules |
| Disks | Physical disks, plus LVM, LVM-Thin, Directory and ZFS creation |
| Ceph | Ceph management (when installed) |
| Replication | Replication jobs involving this node |
| Task History | All past tasks on this node |
| Subscription | Upload a subscription key; generate a system report |

Table 7.3 — Node panels

Open **System → Network**. You will see `eno1` (type *Network Device*) and `vmbr0` (type *Linux Bridge*) with the address `192.168.10.10/24`, the gateway, and `eno1` listed as its bridge port. Changes made here are only *staged*: they are written to a pending file and applied when you click **Apply Configuration**. Do not change anything now — a mistake on the management bridge can cut you off from pve01. Chapter 20 covers networking in detail.

::: {.screenshot id="fig-07-09"}
**Figure 7.9 —** pve01 → System → Network showing eno1 and vmbr0 (192.168.10.10/24, bridge port eno1).
*Capture:* Network panel, no pending changes, Apply Configuration button visible but greyed.
:::

Open **Disks**. The NVMe drive is listed with its model, size, wear level (for SSDs) and S.M.A.R.T. (Self-Monitoring, Analysis and Reporting Technology) status. Once you reconnect the hard disks before Chapter 10, they will appear here too.

## 7.9 Storage in the tree

Click **local (pve01)**. The storage panel shows a **Summary** (type, usage, which content types it holds) and one **Content** entry per type: **Backups**, **ISO Images** and **CT Templates** for `local`. **local-lvm (pve01)** offers **VM Disks** and **CT Volumes**. In Chapter 13 you will upload a Debian ISO to `local` through **ISO Images → Upload**. Chapter 9 explains why the two storages hold different content.

## 7.10 Shells and consoles

### 7.10.1 The node shell

Select **pve01** and click **Shell** (either the menu entry or the header button). A terminal opens in the browser, logged in as `root` on pve01. It is the same as sitting at the physical console, which makes it convenient — and dangerous: every command runs with full privileges. Type `exit` or close the tab when finished.

The **Shell** header button has a drop-down offering three console technologies:

- **noVNC** — a browser-based client for VNC (Virtual Network Computing). It shows a graphical screen; for virtual machines it is the default console and works in any browser.
- **xterm.js** — a browser-based text terminal. It supports copy and paste and resizing naturally, so it is the better choice for text shells. It needs a serial console in VMs, and works out of the box for the node shell and containers.
- **SPICE** — the Simple Protocol for Independent Computing Environments. Clicking it downloads a small connection file that opens in a separate viewer program (such as `virt-viewer` / Remote Viewer) installed on admin-pc. SPICE gives smoother graphics, multi-monitor support and USB redirection for desktop VMs. Chapter 14 uses it with the Windows VM.

::: {.screenshot id="fig-07-10"}
**Figure 7.10 —** The node shell open in the browser using xterm.js, with the Shell drop-down showing noVNC, SPICE and xterm.js.
*Capture:* pve01 → Shell with `pveversion` run once; Shell header drop-down expanded.
:::

### 7.10.2 Guest consoles

Every VM and container has its own **Console** panel and a **Console** drop-down in its header offering the same three types. You will use them from Chapter 13 onwards.

## 7.11 Tasks and logs

Long-running actions — creating a guest, taking a backup, applying updates — run in the background as **tasks**. The **log panel** at the bottom has two tabs:

- **Tasks** — the most recent tasks from all nodes, with start and end time, node, user, description and status. Double-click a task to open its full log; a running task can be stopped from there.
- **Cluster log** — short messages broadcast between cluster nodes.

Older tasks drop out of the log panel but remain in **pve01 → Task History**, where you can filter by type, user or status.

For system-level events, use **pve01 → System → System Log**, a browser view of the systemd journal. In the shell, the equivalents are:

```bash
journalctl -b -p warning --no-pager | tail -n 30
journalctl -u pveproxy --since "1 hour ago" --no-pager
```

The first shows the last 30 messages of warning priority or worse since boot; the second shows messages from the web proxy service in the past hour. Task logs themselves are stored as files under `/var/log/pve/tasks/`.

## 7.12 Permissions at a glance

Open **Datacenter → Permissions**. Its sub-panels are:

- **Users** — currently only `root@pam`;
- **API Tokens** — credentials for scripts and tools;
- **Two Factor** — second-factor methods per user;
- **Groups**, **Pools**, **Roles** and **Realms**.

The **Roles** list shows the built-in sets of privileges, such as `Administrator`, `PVEAdmin`, `PVEVMUser` and `PVEAuditor`. A permission in Proxmox VE is always *who* (user, group or token) + *what role* + *where* (a path such as `/` for everything or `/vms/100` for one VM). Chapter 8 uses this to give `htadmin@pve` the Administrator role on `/`.

## 7.13 Virtual machines and containers

The **Create VM** and **Create CT** buttons in the header open the creation wizards. Click **Create VM** now, look at the first tab (**General**: node, VM ID, name), then click **Cancel** — HT Lab's first VM, `vm-debian01` (ID 100), is built in Chapter 13, and its first container, `ct-debian01` (ID 200), in Chapter 17. Once guests exist, each has a panel with **Summary**, **Console**, **Hardware** (VMs) or **Resources** and **Network** (containers), **Options**, **Task History**, **Backup**, **Replication**, **Snapshots**, **Firewall** and **Permissions**.

## 7.14 Command-line equivalents

Every view you have opened is backed by an API call. The `pvesh` tool lets you call the same API from the shell, which is useful for checking things quickly or in scripts:

```bash
pvesh get /version
pvesh get /nodes
pvesh get /cluster/resources --type storage
pvesm status
qm list
pct list
```

`qm list` (virtual machines) and `pct list` (containers) return nothing yet. `pvesh get /cluster/resources` is the API behind the resource tree.

## 7.15 Security and safety considerations

- **Verify before trusting.** Accept a certificate exception only after comparing fingerprints, and investigate any unexpected warning in future — for example, after a certificate change you did not make.
- **The web shell is root.** Anyone with your browser session can run anything on pve01. Log out when you step away and do not save the user name on shared machines.
- **Port 8006 stays internal.** Do not forward it on your router or route it through a reverse proxy. HT Lab reaches it remotely only through WireGuard (Chapter 23).
- **Staged network changes can lock you out.** Review pending changes carefully before clicking **Apply Configuration**, and have physical console access available.
- **Use `root@pam` sparingly.** From Chapter 8 onward, log in as `htadmin@pve` for day-to-day work.

## 7.16 Common mistakes

- **Clicking through the certificate warning without checking,** then doing the same months later when the warning is genuinely suspicious.
- **Choosing the wrong realm,** for example `root` with "Proxmox VE authentication server" — the login fails because `root` lives in Linux PAM.
- **Typing `http://`** — pveproxy only speaks HTTPS on 8006.
- **Changing `vmbr0` "to see what happens"** and applying it, losing access to the web interface.
- **Looking for old tasks in the log panel** rather than in Task History.
- **Expecting xterm.js to work for a VM with no serial console** — use noVNC for VMs unless a serial port is configured.

## 7.17 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "Login failed. Please try again" | Wrong realm, wrong keyboard layout, or wrong password | Select Linux PAM; test the password at the console |
| Page loads but is blank or shows errors | Browser cache after an update, or unsupported browser | Force-reload (Ctrl+Shift+R / Cmd+Shift+R); use a current browser |
| "Connection refused" on :8006 | pveproxy not running | `systemctl status pveproxy`; `systemctl restart pveproxy` |
| Repeated certificate warnings in Chrome | Chromium does not store exceptions permanently | Expected until you trust the CA or use ACME (Section 7.3.4) |
| SPICE file does nothing | No SPICE client installed on admin-pc | Install virt-viewer / Remote Viewer |
| Shell shows "connection closed" | Session expired or network blip | Re-open the shell; log in again if needed |

Table 7.4 — Web interface troubleshooting

## 7.18 Practical exercise — get to know pve01

1. Read pve01's certificate fingerprint at the console with `pvenode cert info`, compare it in your browser, and accept the certificate only if it matches.
2. Log in as `root` in the Linux PAM realm and acknowledge the subscription notice.
3. Switch the resource tree to **Folder View** and back to **Server View**.
4. Open **pve01 → Notes** and record: "pve01 — HT Lab main host — 192.168.10.10 — installed <date> — Proxmox VE 9.3 — ext4 on NVMe."
5. On **pve01 → Summary**, note the kernel version, boot mode and repository status.
6. Open **System → Network** and confirm `vmbr0` holds `192.168.10.10/24` with bridge port `eno1` (or your interface name). Change nothing.
7. Open the node **Shell** and run `pvesh get /nodes` and `pvesm status`.
8. Double-click a task in the log panel (for example the shell session you just opened) and read its log.
9. Set your preferred colour theme from the user menu, then log out and back in.

## 7.19 Verification checklist

- [ ] Certificate fingerprint compared and matched before accepting.
- [ ] Logged in as `root@pam` successfully.
- [ ] Can identify header, resource tree, content panel and log panel.
- [ ] Switched between Server View and Folder View.
- [ ] Found Datacenter → Permissions, Storage and Notifications.
- [ ] Recorded kernel version, boot mode and repository status from pve01 → Summary.
- [ ] Confirmed `vmbr0` configuration in System → Network without changing it.
- [ ] Opened the node shell and ran `pvesh get /nodes`.
- [ ] Opened a task log and found Task History.
- [ ] Notes added to pve01.

## 7.20 Chapter summary

You now know your way around the Proxmox VE web interface. pveproxy serves both the interface and the API on port 8006 over HTTPS, using a certificate signed by pve01's own cluster CA — which is why the browser warned you, and why you compared the SHA-256 fingerprint before accepting it. You logged in as `root` through the Linux PAM realm, met the four screen regions and the resource tree views, and toured the Datacenter and node levels. You learned where storage, networking, permissions, tasks and logs live, how to open the node shell, and the differences between noVNC, xterm.js and SPICE. In Chapter 8 you will use this knowledge to configure repositories, updates, time, notifications and a personal administrator account.

## 7.21 Review questions

1. Which service provides the Proxmox VE web interface, and on which port and protocol does it listen?
2. Why does the browser display a certificate warning on first connection to pve01, and how do you check that the certificate really belongs to pve01?
3. What is a realm? Which realm must you choose to log in as `root`, and what is that user's full Proxmox name?
4. Name the four regions of the web interface.
5. What is the difference between Server View and Folder View in the resource tree?
6. Give three panels found at the Datacenter level and three found at the node level.
7. Compare noVNC, xterm.js and SPICE. Which needs software installed on the workstation?
8. Where can you find a task that no longer appears in the log panel?
9. Changes in **System → Network** are staged. What does that mean, and why should you be careful with **Apply Configuration**?
10. Which command-line tool lets you call the same API that the web interface uses? Give one example command.
