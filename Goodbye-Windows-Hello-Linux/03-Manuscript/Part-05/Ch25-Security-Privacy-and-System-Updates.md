# Chapter 25 – Security, Privacy and System Updates

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain the principle of least privilege and why you use a standard account with `sudo` rather than working as root.
> - Create a standard user account for another member of your household.
> - Recognise when an administrator password prompt is legitimate and when to be suspicious.
> - Keep Linux Mint up to date, including kernel updates, and configure automatic updates.
> - Turn on and check the firewall, and choose sensible disk-encryption options.
> - Judge realistic threats on Linux — phishing, malicious software and risky install sources — and apply a security checklist.

## 25.1 Security fundamentals: what actually protects you

Linux has a good security reputation, and much of it is earned. But most of your protection comes from a few habits and design choices, not from the name of the operating system.

The key design choice is **least privilege**: each program and person gets only the access they need. On Linux Mint, the account you created during installation is an administrator account, but it does not *act* with administrator power until you ask it to.

That request is made through `sudo` ("superuser do"). When a task needs system-wide changes — installing software, editing files outside your home folder — Mint asks for your password. Everything else runs with ordinary permissions, so a malicious document can damage your own files but cannot quietly rewrite the system.

The all-powerful **root** account is locked for direct login by default; leave it that way.

### Open source is not a guarantee

You will often read that open-source software is safe because "anyone can read the code". Anyone *can*; that does not mean anyone *has*. Open source makes auditing possible, not automatic.

The clearest example is the **xz-utils backdoor** (CVE-2024-3094), discovered in March 2024. A contributor spent a long period earning a project's trust, then hid malicious code in a compression library used by many Linux systems. It was caught before reaching most stable distributions, largely because a developer investigated an unexplained slowdown. [VERIFY: confirm that Ubuntu LTS and Linux Mint stable releases were not shipped the affected versions, per Ubuntu security notice.]

The open model let the problem be found and fixed in public within days; it also showed that a patient attacker can get very close. Your defences are updates, trusted sources and scepticism.

[DIAGRAM DG-25-01: Layers of protection – user habits (outer) → browser and software sources → firewall and updates → standard account and sudo → disk encryption (inner, protects data if the device is stolen).]
*Figure 25.1 – Security comes in layers. No single layer stops everything.*

## 25.2 User accounts and permissions

Every person who uses the computer should have their own account, so that files and settings stay separate and one person's mistake cannot damage another's documents.

Mint has two account types:

- **Standard** – can use the computer, install Flatpak apps for themselves where allowed, and change their own settings, but cannot make system-wide changes.
- **Administrator** – belongs to the `sudo` group and can authorise system changes with their own password.

### Adding a standard account for a family member

Prerequisites: you are signed in with an administrator account.

1. Open **Menu ▸ Administration ▸ Users and Groups**. *You are asked for your password.*
2. Click **Add** (the **+** button).
3. Set **Account Type** to **Standard**.
4. Enter the person's full name and a short username (lower case, no spaces).
5. Click **Add**. *The new account appears in the list.*
6. With the account selected, click the **Password** field and set an initial password. Tell the person to change it at first sign-in.

[SCREENSHOT SS-25-01: Users and Groups – Add user dialogue. Annotate: (1) Account Type set to Standard, (2) full name, (3) username, (4) Add button.]
*Figure 25.2 – Creating a standard account. Only give administrator rights to people who maintain the computer.*

**Check that it worked:** sign out, sign in as the new user and try to install updates in **Update Manager** — you should be refused or asked for an administrator's password.

You can see which groups your own account belongs to with:

```bash
groups
```

*Example output (yours will differ):*

```text
alex adm cdrom sudo dip plugdev lpadmin sambashare
```

If `sudo` appears, the account is an administrator. In **Users and Groups**, changing **Account Type** between **Standard** and **Administrator** adds or removes this membership for you.

> **✔ BEGINNER TIP** — On a household computer, one administrator account (yours) and standard accounts for everyone else is the safest arrangement.

## 25.3 The password prompt – when to be suspicious

Mint asks for your password in two ways: a graphical **authentication** dialogue (for example when you open Update Manager or Driver Manager) and the `[sudo] password for…` line in the terminal. Your typed password may show as asterisks or not at all [VERIFY: Mint 27 stable sudo password feedback]; both are normal.

A prompt is legitimate when **you** have just started an action that obviously needs system access. Be suspicious when:

- a prompt appears without you doing anything;
- a web page, email attachment or downloaded script asks you to run a command beginning with `sudo`;
- a "helper" in a forum post or video tells you to paste a long one-line command, especially one containing `curl … | sudo bash`;
- an application that should not need system access (a game, a PDF reader) asks for it.

If in doubt, click **Cancel**.

> **🔒 SECURITY WARNING** — Typing your password into a prompt gives that program full control of the system. Never enter it for a command you do not understand. If you already have, disconnect from the network, change your password (**Menu ▸ Preferences ▸ Account Details**, or `passwd` in the terminal) and seek help before continuing.

## 25.4 Security updates

Updates fix security holes; unpatched software is the commonest way computers on any operating system are compromised.

### Using Update Manager

**Update Manager** (the shield icon in the system tray) checks Mint's and Ubuntu's repositories and changes its icon when updates are available.

1. Click the **Update Manager** icon, or open **Menu ▸ Administration ▸ Update Manager**.
2. Review the list. Security updates are marked; kernel updates are listed separately.
3. Click **Install Updates** and enter your password.
4. If prompted, restart the computer.

[SCREENSHOT SS-25-02: Update Manager main window with several updates listed. Annotate: (1) security update marker, (2) kernel update entry, (3) Install Updates button, (4) tray icon.]
*Figure 25.3 – Update Manager. Install security updates promptly.*

### Automatic updates

Mint can install updates for you. Open **Update Manager ▸ Edit ▸ Preferences** and look on the **Automation** tab for the option to apply updates automatically, and for automatic removal of obsolete kernels. [VERIFY: Mint 27 stable – Preferences tab name and option wording.]

[SCREENSHOT SS-25-03: Update Manager Preferences – Automation tab. Annotate: (1) automatic package updates switch, (2) automatic maintenance / remove obsolete kernels switch.]
*Figure 25.4 – Automatic updates suit computers used by people who will not install updates themselves.*

> **✔ BEGINNER TIP** — Turn on automatic updates on a family member's computer. On your own, installing by hand weekly is equally good — if you actually do it.

### Kernel updates and livepatch

The **kernel** is the core of the operating system. Kernel updates arrive through Update Manager like any other update, but they only take effect after a restart. Mint keeps older kernels installed so that, if a new kernel causes problems, you can choose the previous one from the boot menu (see Chapter 29, *Solving Common Linux Problems*).

Ubuntu's **Livepatch** (part of Ubuntu Pro) applies some kernel fixes without a restart; it is not part of Mint. In practice: restart within a day or two of a kernel update.

## 25.5 The firewall

A **firewall** decides which network connections are allowed in and out. Mint uses **ufw** ("uncomplicated firewall") with a graphical front end called **Firewall Configuration** (`gufw`).

At home, your router already blocks most unsolicited incoming connections. A local firewall adds a second layer that matters most on public Wi-Fi.

The firewall is not switched on automatically in a new Mint installation; the **Welcome Screen** offers it as a first step. [VERIFY: Mint 27 stable – firewall default state and Welcome Screen entry.]

### Turning the firewall on

1. Open **Menu ▸ Preferences ▸ Firewall Configuration** [VERIFY: Mint 27 stable menu location] and enter your password.
2. Leave **Profile** on **Home**.
3. Switch **Status** on. *The shield graphic turns coloured.*
4. Confirm that **Incoming** is **Deny** and **Outgoing** is **Allow**. These are the defaults when ufw is enabled.

[SCREENSHOT SS-25-04: Firewall Configuration window with Status on. Annotate: (1) Status switch, (2) Profile, (3) Incoming Deny, (4) Outgoing Allow, (5) Rules tab.]
*Figure 25.5 – With incoming connections denied, programs on your computer can still reach the internet normally.*

**Check that it worked:** open a terminal and run:

```bash
sudo ufw status verbose
```

*Example output (yours will differ):*

```text
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), disabled (routed)
New profiles: skip
```

If you share files (Chapter 24, *Networking and File Sharing*), add the preconfigured **Samba** rule on the **Rules** tab.

> **🔒 SECURITY WARNING** — If you switch the firewall off to diagnose a network problem, your computer accepts incoming connections from the local network. Switch it back on in **Firewall Configuration** (or `sudo ufw enable`) as soon as the test is finished, and add a specific rule instead of leaving it disabled.

## 25.6 Disk encryption

An account password does not protect files on a drive removed and read elsewhere. **Full-disk encryption** does.

- **LUKS** (Linux Unified Key Setup) is the standard Linux disk-encryption system. You choose it during installation, and you then type a passphrase at every start-up before Mint loads. [VERIFY: Mint 27 stable – encryption option and label in the new live-installer.]
- **Home-folder encryption** (encrypting only `/home`) was offered by older Mint installers. It relied on software that is no longer maintained and is not recommended for new installations. [VERIFY: confirm removal in Mint 27 installer.]

Encryption is strongly worth having on laptops; on a desktop that never leaves the house it is optional.

> **⚠ DATA LOSS WARNING** — If you forget a LUKS passphrase, nobody can recover your data — not Mint, not a repair shop. Write the passphrase down and store it somewhere safe and separate from the computer, and keep backups (Chapter 26, *Backups and Disaster Recovery*).

### Encrypting a USB drive

Use the **Disks** utility for USB sticks that carry personal documents.

> **⚠ DATA LOSS WARNING** — Formatting erases everything on the selected drive. Copy any files you need off it first, and check the drive name and size twice before clicking **Format**.

1. Insert the USB drive and open **Menu ▸ Accessories ▸ Disks**.
2. Select the USB drive in the left-hand list. Check its size matches.
3. Select the partition, click the gear icon and choose **Format Partition**.
4. Choose an **Ext4** type with password protection (LUKS). [VERIFY: Mint 27 stable – exact option label in Disks.]
5. Enter a strong passphrase twice and click **Format**.

[SCREENSHOT SS-25-05: Disks – Format Volume dialogue with password-protected (LUKS) option selected. Annotate: (1) selected USB drive, (2) LUKS option, (3) passphrase fields.]
*Figure 25.6 – An encrypted USB drive. Windows cannot open this format without extra software.*

**Check that it worked:** remove and reinsert the drive. Mint should ask for the passphrase before showing its contents.

## 25.7 Passwords, phishing and malware

### Password management

Use a different strong password for each account, stored in a **password manager**. KeePassXC (in Software Manager) keeps an encrypted database on your computer; Bitwarden and similar services offer Linux apps and browser extensions [VERIFY: current Linux client availability]. Turn on two-factor authentication for email and banking.

### Phishing

**Phishing** — fake emails, messages and websites that trick you into handing over passwords or money — works identically on every operating system. Check the address bar, distrust urgency, and contact companies through their known website or phone number.

### Malware on Linux

Linux malware exists: ransomware aimed at Linux servers, cryptocurrency miners on poorly secured machines, malicious packages in programming-language repositories, and malicious browser extensions. Desktop Linux is a smaller target than Windows; that reduces risk, not removes it.

Most home users do not need commercial antivirus on Linux; updates, trusted sources and care protect you. **ClamAV** (with the **ClamTk** graphical front end, in Software Manager) is mainly useful for scanning files you will pass on to Windows users, or checking a suspicious download.

```bash
sudo apt install clamav clamtk
```

[SCREENSHOT SS-25-06: ClamTk main window ready to scan a folder. Annotate: (1) Scan a directory, (2) update signatures status.]
*Figure 25.7 – ClamTk is a simple scanner, most useful for files you will share with Windows users.*

## 25.8 Browser security and safe software installation

- Keep it updated — Firefox in Mint updates through Update Manager.
- Install few extensions, only from the official add-on store; they can read everything you do on web pages.
- A content blocker such as **uBlock Origin** for Firefox reduces exposure to malicious adverts.

For software, follow the rules from Chapter 15, *Installing and Removing Software*:

1. Use **Software Manager** and the Mint/Ubuntu repositories first.
2. For Flatpaks, prefer apps marked as **verified** on Flathub, which means the publisher has confirmed they are the genuine developer.
3. Avoid random PPAs (personal package archives) and "install scripts" from websites. A PPA can replace core system packages; a script run with `sudo` can do anything.
4. Download `.deb` files only from the vendor's official site.

## 25.9 Privacy

Linux Mint does not include advertising or usage telemetry, and it does not require an online account to use the computer. [VERIFY: confirm "no telemetry" against Linux Mint official documentation or blog statement.] Update Manager and Software Manager do contact servers to download package lists and software, as any update system must.

Your privacy depends far more on your browser, email provider and online accounts than on the operating system. Review Firefox's **Settings ▸ Privacy & Security** (try **Strict** tracking protection), and the privacy settings of your Google, Microsoft or Apple accounts — they follow you to Linux.

*Table 25.1 – Security checklist for a Linux Mint home computer*

| Task | How | How often | Done? |
|---|---|---|---|
| Install updates | Update Manager (or enable automation) | Weekly | ☐ |
| Restart after kernel updates | Menu ▸ Quit ▸ Restart | Within 1–2 days | ☐ |
| Firewall on | `sudo ufw status verbose` shows *active* | Check monthly | ☐ |
| Separate standard accounts for others | Users and Groups | Once, then as needed | ☐ |
| Laptop disk encrypted (LUKS) | Chosen at installation | Once | ☐ |
| Password manager and 2FA | KeePassXC or similar | Ongoing | ☐ |
| Browser extensions reviewed | Firefox ▸ Add-ons and themes | Every three months | ☐ |
| Backups tested | Chapter 26 | Monthly | ☐ |

## 25.10 Common mistakes

- **Running everything with `sudo`.** It can leave root-owned files in your home folder.
- **Giving every family member administrator rights.** Use standard accounts.
- **Postponing restarts indefinitely.** Kernel fixes are not active until you restart.
- **Pasting commands you do not understand**, especially anything piping a download into `sudo bash`.
- **Assuming Linux means "no viruses".**
- **Forgetting the encryption passphrase.** There is no recovery.

## 25.11 Troubleshooting

*Table 25.2 – Quick troubleshooting*

| Symptom | Likely cause | What to do |
|---|---|---|
| Update Manager reports a mirror error | Mirror temporarily unavailable | Edit ▸ Software Sources, choose another mirror (see Chapter 29) |
| File sharing stopped working after enabling the firewall | No rule for Samba | Add the Samba rule in Firewall Configuration |
| Standard user cannot install an app | Expected behaviour | An administrator installs it, or use a per-user Flatpak where allowed |
| Encrypted USB not readable on Windows | LUKS is a Linux format | Use an exFAT drive for sharing, and encrypt sensitive files separately |
| Unexpected password prompt | Unknown program requesting access | Cancel, then investigate before re-trying |

## 25.12 Chapter summary

Mint's security rests on least privilege: you authorise system changes with your password through `sudo`. Give others standard accounts and distrust password prompts you did not cause. Install updates promptly and restart after kernel updates. Turn on the firewall and choose LUKS encryption on laptops. Open source enables auditing but, as xz-utils showed, does not guarantee it. Phishing, malicious extensions and untrusted install sources are the realistic threats.

## 25.13 Practical exercises

1. Run `groups` and note whether your account is in the `sudo` group.
2. Create a standard test account in **Users and Groups**, sign in to it, and confirm it cannot install system updates. Delete the account afterwards.
3. Open **Update Manager ▸ Edit ▸ Preferences** and decide whether automatic updates suit you. Record your decision.
4. Turn on the firewall and confirm the result with `sudo ufw status verbose`.
5. Print Table 25.1 and complete it for your computer.

## 25.14 Key terminology

- **Least privilege** – giving each user and program only the access it needs.
- **sudo** – the command (and permission) that lets an administrator run a task with system-wide rights after entering their password.
- **root** – the all-powerful system account; locked for login in Mint by default.
- **Livepatch** – an Ubuntu Pro service that applies some kernel fixes without a restart; not included in Mint.
- **Firewall / ufw / gufw** – software that filters network connections; ufw is Mint's firewall and gufw (Firewall Configuration) its graphical tool.
- **LUKS** – the standard Linux full-disk encryption system.
- **PPA** – personal package archive; a third-party software repository for Ubuntu-based systems.
- **Supply-chain attack** – compromising software at its source so that it reaches users through normal updates.
