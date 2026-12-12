# Chapter 17 – Browsing, Email and Online Services

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Install Firefox, Google Chrome or Microsoft Edge on Linux Mint
> - Set up Thunderbird for Gmail, Outlook.com and other email accounts
> - Use Microsoft 365 and Google Workspace in a browser, and know what the free web versions cannot do
> - Connect cloud storage such as Google Drive, Dropbox, OneDrive and Nextcloud
> - Join video calls and manage webcam and microphone permissions
> - Use a password manager and synchronise your browser between computers

Email, banking, shopping, streaming and office documents mostly live on the web, and the web does not care which operating system you run. This is the main reason a move to Linux is easier now than it was ten years ago. A few services still assume Windows or macOS, though, and this chapter shows you where.

## 17.1 Choosing a web browser

Linux Mint comes with **Firefox**, made by the non-profit Mozilla Foundation. It updates through Update Manager like the rest of your system. The other main browsers are available too.

*Table 17.1 – Web browsers on Linux Mint*

| Browser | Where to get it | How it updates |
|---|---|---|
| Firefox | Pre-installed | Update Manager |
| Google Chrome | `.deb` from google.com/chrome | Update Manager (adds Google's repository) |
| Microsoft Edge | `.deb` from microsoft.com/edge | Update Manager (adds Microsoft's repository) |
| Chromium | Software Manager (Flatpak) | Software Manager |

[SCREENSHOT SS-17-01: Linux Mint desktop with Firefox open. Annotate: (1) Firefox icon on the panel, (2) address bar, (3) menu button.]
*Figure 17.1 – Firefox is ready to use as soon as Linux Mint is installed.*

### Installing Google Chrome or Microsoft Edge

Neither is in Software Manager; each vendor supplies a `.deb` package (see Chapter 15, *Installing and Removing Software*).

1. In Firefox, go to `google.com/chrome` (or `microsoft.com/edge`).
2. Download the Linux **.deb** version for Debian/Ubuntu. [VERIFY: download page wording, December 2026]
3. Open **Downloads** and double-click the `.deb` file. *A package installer window opens.*
4. Click **Install Package** and enter your administrator password.
5. Open the browser from **Menu ▸ Internet**.

**Check that it worked:** open **Menu ▸ Administration ▸ Software Sources ▸ Additional repositories**. You should see the vendor's repository, which is how the browser receives updates.

> **🔒 SECURITY WARNING** — Adding a vendor's repository means trusting that vendor to install software with administrator rights. Only download from the vendor's own website. To withdraw that trust, uninstall the browser and remove its entry in **Software Sources ▸ Additional repositories**.

[SCREENSHOT SS-17-02: Package installer window for the google-chrome-stable .deb. Annotate: (1) package name, (2) Install Package button.]
*Figure 17.2 – Installing Chrome from Google's package.*

Edge is a sensible choice if you rely on Microsoft 365 and want your Windows favourites and passwords to follow you.

> **✔ BEGINNER TIP** — Pick one main browser and, at most, one backup for awkward sites. Every extra browser is another program to update and another place storing passwords.

## 17.2 Email with Thunderbird

Linux Mint includes **Thunderbird**, Mozilla's email program. It does the job of the Outlook desktop app: mail, calendar and contacts in one place.

You may see two methods offered:

- **IMAP** keeps mail on the provider's server and synchronises every device.
- **POP** downloads mail to one computer and usually removes it from the server.

Choose IMAP unless you have a specific reason not to. Nothing then lives only on one machine.

[DIAGRAM DG-17-01: IMAP vs POP – left: server with phone, laptop and webmail showing the same folders; right: server sending messages to one laptop, phone inbox empty.]
*Figure 17.3 – IMAP keeps every device in step; POP moves mail to one computer.*

### Adding a Gmail or Outlook.com account

Prerequisites: your email address, password and phone (for two-step verification).

1. Open **Menu ▸ Internet ▸ Thunderbird Mail**. *The account setup screen appears.*
2. Enter your name, email address and password, then click **Continue**.
3. Thunderbird detects the settings. For Gmail and Outlook.com it selects IMAP and **OAuth2** sign-in. [VERIFY: Thunderbird version in Mint 27 and current Outlook.com behaviour]
4. Click **Done**. *A Google or Microsoft sign-in window appears.*
5. Sign in, approve any two-step prompt and allow access.

**Check that it worked:** your folders appear on the left and recent mail loads. Send yourself a test message.

**OAuth2** means you sign in on the provider's own page and Thunderbird receives a limited access token rather than storing your password. Older advice about "app passwords" is often out of date.

[SCREENSHOT SS-17-03: Thunderbird account setup for a Gmail address. Annotate: (1) IMAP selected, (2) OAuth2 authentication, (3) Done button.]
*Figure 17.4 – Thunderbird detects the right settings for large providers.*

For other providers, click **Configure manually** if detection fails and enter the server details from your provider's help pages.

> **ℹ IMPORTANT** — Thunderbird does not read Outlook `.pst` files directly. If old mail exists only in a `.pst` file, connect Outlook on Windows to an IMAP account and let it upload the mail before you switch (see Chapter 6, *Backing Up Everything Before You Begin*).

### Webmail and web apps

Gmail and Outlook on the web work fully in any modern browser. Mint's **Web Apps** tool (**Menu ▸ Internet ▸ Web Apps**) gives a website its own window and menu entry, which suits webmail well.

[SCREENSHOT SS-17-04: Web Apps creating an entry for Outlook on the web. Annotate: (1) name, (2) address, (3) browser choice.]
*Figure 17.5 – A web app gives a website its own menu entry.*

## 17.3 Microsoft 365 and Google Workspace

There is no desktop Microsoft Office for Linux. Besides LibreOffice (Chapter 18, *Office Work, Education and Productivity*), you can use **Microsoft 365 for the web**: Word, Excel, PowerPoint, Outlook and OneDrive in a browser. A free version comes with a Microsoft account, and paid plans include it. Sign in at `microsoft365.com`. [VERIFY: current Microsoft 365 web address]

The web apps are the most faithful way to edit Word and Excel files on Linux, but they are not the desktop programs:

- Excel VBA macros do not run.
- Some advanced features (complex mail merge, some add-ins, detailed layout) are missing or simplified.
- You need an internet connection.
- The free tier has limited OneDrive storage.

**Google Workspace** (Docs, Sheets, Slides, Drive) is web-based, so it works on Linux exactly as on Windows.

> **✔ BEGINNER TIP** — If you have a work Microsoft 365 account, check that your organisation allows browser sign-in from personal devices before you switch.

## 17.4 Cloud storage

Cloud storage is the weakest area for Linux.

*Table 17.2 – Cloud storage on Linux Mint (December 2026)*

| Service | Official Linux app? | Practical option |
|---|---|---|
| Google Drive | No | Browser, or Online Accounts in the file manager [VERIFY: see below] |
| Dropbox | Yes | Dropbox client from dropbox.com |
| OneDrive | No | Browser at onedrive.com |
| Nextcloud | Yes | Nextcloud desktop client (Software Manager or Flatpak) |

Mint's **Online Accounts** tool can connect a Google account so that, where supported, Google Drive appears in the Nemo file manager. [VERIFY: Google Drive support in Online Accounts and Nemo on Mint 27 – upstream support has been in doubt] This is a live connection, not an offline copy: files need internet access and large folders are slow.

[SCREENSHOT SS-17-05: Online Accounts with Google selected, and Nemo showing Google Drive in the side bar. Annotate: (1) Google account, (2) Files option, (3) Drive in Nemo.]
*Figure 17.6 – Connecting Google Drive through Online Accounts.*

Microsoft offers no OneDrive client for Linux. Third-party tools such as `rclone` and the open-source `onedrive` client can synchronise files, but Microsoft does not support them.

> **⚠ DATA LOSS WARNING** — A misconfigured sync tool can delete files both locally and in the cloud. Back up your files first (see Chapter 26, *Backups and Disaster Recovery*) and test on a small, unimportant folder.

## 17.5 Video calls

- **Zoom** has a native Linux app (`.deb` from zoom.us, or Flatpak).
- **Microsoft Teams** has no native Linux app; use Edge or Chrome at `teams.microsoft.com`.
- **Google Meet** runs in any modern browser.

The first time a site wants your camera or microphone, the browser asks. Click **Allow**. If you blocked it by mistake, click the camera or padlock icon in the address bar.

[SCREENSHOT SS-17-06: Browser camera and microphone permission prompt. Annotate: (1) device chosen, (2) Allow button, (3) icon to change it later.]
*Figure 17.7 – The browser asks before a site can use your camera.*

Screen sharing can fail in the optional Wayland session. If it does, log out and choose the standard (X11) session.

> **[TESTING PLACEHOLDER HT-17-1]** Video-call test on Mint 27 Cinnamon (X11 and Wayland): Zoom app, Teams in Edge and Firefox, Meet in Firefox — camera, microphone, screen sharing, background blur. *Author: record results on the reference laptop. Do not publish this box.*

## 17.6 Password managers and browser sync

A **password manager** keeps your passwords in an encrypted vault behind one master password. All of these work on Linux:

- **Bitwarden** – free and paid; desktop app (Flathub) and browser extensions.
- **1Password** – paid; official Linux app and extensions.
- **KeePassXC** – free, open-source, stores the vault as a local file; in Software Manager.

Browser sign-in copies bookmarks, history and saved passwords between computers: a Mozilla account in Firefox, a Google account in Chrome, a Microsoft account in Edge. Sign in on Windows first, let it sync, then sign in on Linux.

> **🔒 SECURITY WARNING** — Browser sync stores your passwords with that company. Turn on two-step verification for the account first, or untick passwords in the sync settings and use a separate password manager.

## 17.7 Streaming

Netflix, Disney+, Prime Video and similar services protect content with **DRM** (Digital Rights Management). Firefox and Chrome include **Widevine**, the DRM component these services use, so they generally play on Linux. In Firefox, make sure **Settings ▸ General ▸ Play DRM-controlled content** is ticked.

Some services limit picture quality in Linux browsers, often to HD rather than Full HD or 4K. [VERIFY: current Netflix and Prime Video resolution limits on Linux]

> **[TESTING PLACEHOLDER HT-17-2]** Streaming test on Mint 27: Netflix, Prime Video, Disney+ and BBC iPlayer in Firefox and Chrome — record playback and maximum resolution shown in each service's statistics overlay. *Author: insert results. Do not publish this box.*

## 17.8 Common mistakes

- Downloading Chrome or Edge from anywhere but the vendor's site.
- Choosing POP for an account you also read on your phone.
- Waiting for an official OneDrive app that does not exist.
- Clicking **Block** on the camera prompt, then assuming the webcam is faulty.
- Syncing passwords without two-step verification.

## 17.9 Troubleshooting

*Table 17.3 – Quick fixes for online services*

| Problem | What to try |
|---|---|
| Thunderbird keeps asking for a password | **Account Settings ▸ Server Settings ▸ Authentication method**: choose **OAuth2** |
| Site says browser unsupported | Try Chrome or Edge |
| Streaming site shows a DRM error | Enable **Play DRM-controlled content** |
| No camera in a call | Allow the camera via the address-bar icon |
| Screen share is black | Use the X11 session |

For webcam and microphone hardware faults, see Chapter 29, *Solving Common Linux Problems*.

## 17.10 Chapter summary

The web is where Linux compatibility is strongest. Firefox is ready from day one; Chrome and Edge install from vendor packages and update automatically. Thunderbird handles Gmail and Outlook.com with OAuth2, and webmail works anywhere. Microsoft 365 and Google Workspace run in the browser, though the free Office web apps lack some desktop features and macros. Cloud storage is weakest: Dropbox and Nextcloud have Linux apps, Google Drive and OneDrive rely on the browser or third-party tools. Zoom is native; Teams and Meet run in a browser. Password managers and browser sync carry your logins across.

## 17.11 Practical exercises

1. **Bookmarks.** Sign in to browser sync on Windows, then on Linux, and confirm three bookmarks appear.
2. **Email.** Add your main account to Thunderbird using IMAP and send yourself a test message.
3. **Web office.** Open a Word file from OneDrive in Word for the web, edit it and download a copy.
4. **Video call.** Join Zoom's test meeting at `zoom.us/test` and check your camera and microphone.
5. **Web app.** Create a Web Apps entry for a site you use daily.

## 17.12 Key terminology

- **DRM** – technology restricting how protected content can be played or copied.
- **IMAP** – email method that keeps messages on the server, synchronised across devices.
- **OAuth2** – sign-in method where the app receives a limited token instead of your password.
- **POP** – older email method that downloads messages to one device.
- **Password manager** – application storing passwords in an encrypted vault.
- **Repository** – online source of software packages your system checks for updates.
- **Web app** – a website given its own window and menu entry.
- **Widevine** – DRM component used by most streaming services in Firefox and Chrome.
