# Chapter 15 – Installing and Removing Software

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what repositories and package managers are, and why Linux uses them.
> - Install and remove programs with Software Manager.
> - Use the basic APT and Flatpak commands in the terminal.
> - Run an AppImage and install a vendor's `.deb` package safely.
> - Judge the risks of third-party repositories, PPAs and install scripts.
> - Choose the right package format for a given program.

On Windows, you usually install software by searching the web, downloading an installer and clicking **Next** several times. Each program then updates itself – or doesn't. Linux works differently, and once the idea clicks, most people find it safer and tidier.

## 15.1 Repositories and package managers

A **package** is a program bundled in a standard format, along with information about what else it needs. A **repository** is an online library of packages, checked and digitally signed by the people who maintain it. A **package manager** is the tool that downloads packages from repositories, installs them and keeps them updated.

[DIAGRAM DG-15-01: Repository model – online repositories (Ubuntu, Linux Mint, Flathub) → signed packages → package manager (APT / Flatpak) on your PC → front ends: Software Manager, Update Manager, terminal. Contrast panel: Windows model with many separate websites and installers, each updating itself.]
*Figure 15.1 – Linux installs software from signed repositories, not scattered websites.*

The advantages:

- **One trusted source.** You are not hunting for the genuine download among look-alike sites.
- **One update tool.** Update Manager updates the system *and* your programs together.
- **Clean removal.** Uninstalling removes the program's files properly.

The limitation: if a program is not in a repository, you have to fetch it some other way – and that is where most problems start.

Linux Mint uses two main package systems:

- **APT** with `.deb` packages, from the Ubuntu and Linux Mint repositories. These are "system packages", shared with the operating system.
- **Flatpak**, with packages mainly from **Flathub**, a large repository of desktop apps that run in a **sandbox** (a fenced-off area with limited access to the rest of the system).

### Dependencies, simply put

Most programs rely on shared building blocks called **libraries** – code for drawing windows, playing sound or reading images. A program's **dependencies** are the libraries it needs. When you install a program with APT, the package manager works out its dependencies and installs those too. When you remove the program, the libraries nothing else needs can be cleared away later (Section 15.4).

Flatpak takes a different approach: apps bring a shared "runtime" of libraries with them. This uses more disk space but makes apps less dependent on your exact Mint version.

## 15.2 Software Manager

**Software Manager** is the easiest way to install programs – the equivalent of the Microsoft Store, without the account.

### Install a program

Prerequisite: an internet connection.

1. Open **Menu ▸ Administration ▸ Software Manager**.
2. Type the program's name, such as `gimp`, in the search box at the top.
3. Click the result you want. *A page opens with a description, screenshots and reviews.*
4. Check which version is offered (see below).
5. Click **Install** and enter your password.

**Check that it worked:** the button changes to **Launch** and **Remove**, and the program appears in the Menu.

[SCREENSHOT SS-15-01: Software Manager home page. Annotate: (1) search box, (2) categories, (3) featured apps.]
*Figure 15.2 – Software Manager's home page.*

[SCREENSHOT SS-15-02: Software Manager app page for GIMP showing the package-source selector with "System Package" and "Flathub" options. Annotate: (1) Install button, (2) source drop-down, (3) version number, (4) size.]
*Figure 15.3 – Choosing between the system package and the Flatpak version of a program.*

### System package or Flatpak?

Many programs are offered in both forms. Software Manager shows which is which and lets you choose [VERIFY: Mint 27 stable – exact labels on the source selector].

- **System package** – from the Mint/Ubuntu repositories. Integrates closely with the system, but may be an older version, as these are frozen for stability.
- **Flatpak (Flathub)** – often newer, sandboxed, and updated by the developer. Takes more disk space the first time.

As a rule of thumb, choose the system package for small utilities and the Flatpak for apps where you want the latest features, such as photo editors or video tools.

> **🔒 SECURITY WARNING** — On Flathub, look for the **verified** badge, which means the app is published by its original developer or an approved representative. Unverified apps are packaged by volunteers; most are fine, but you are trusting the packager as well as the developer. Mint may hide unverified Flatpaks by default [VERIFY: Mint 27 stable – unverified Flatpak setting]; showing them is a deliberate choice you can reverse in Software Manager's preferences.

### Remove a program

1. Search for the program in Software Manager (installed programs show a tick).
2. Click **Remove** and enter your password.

Alternatively, right-click the program in the Menu and choose **Uninstall**.

## 15.3 Update Manager

Update Manager (Chapter 13) updates both the system and APT-installed programs. Recent Mint versions also update Flatpak apps from Update Manager [VERIFY: Mint 27 stable]. One tool, one click – compare with Windows, where every program has its own updater.

[SCREENSHOT SS-15-03: Update Manager listing both system package updates and Flatpak updates. Annotate: (1) package updates, (2) Flatpak updates, (3) Install Updates.]
*Figure 15.4 – Update Manager handles system packages and Flatpaks together.*

Programs installed from AppImages, or from a vendor's `.deb` that did not add a repository, are *not* updated this way. Keep a note of them.

## 15.4 APT in the terminal

APT (Advanced Package Tool) is the command-line package manager underneath Software Manager. You do not need it, but many online guides use it, and it is quick. Open a terminal with **Ctrl**+**Alt**+**T**.

`sudo` runs a command with administrator rights; it asks for your password. Nothing appears as you type the password – that is normal.

*Table 15.1 – Essential APT commands*

| Task | Command | Needs password? |
|---|---|---|
| Refresh the list of available packages | `sudo apt update` | Yes |
| Install all available updates | `sudo apt upgrade` | Yes |
| Search for a package | `apt search keyword` | No |
| Show details of a package | `apt show package` | No |
| Install a package | `sudo apt install package` | Yes |
| Remove a package | `sudo apt remove package` | Yes |
| Remove no-longer-needed dependencies | `sudo apt autoremove` | Yes |

For example, to install the text editor Geany:

```bash
sudo apt update
sudo apt install geany
```

APT lists what it will install and asks `Do you want to continue? [Y/n]`. Press **Y** then **Enter**.

> **⚠ DATA LOSS WARNING** — Read the list APT shows before pressing **Y**, especially for `remove` and `autoremove`. If it proposes removing many packages, or anything with `mint-meta`, `cinnamon` or `desktop` in its name, press **N**. Removing core packages can leave you without a desktop.

`apt update` only refreshes the catalogue; it installs nothing. `apt upgrade` installs the updates. Day to day, Update Manager does both for you.

## 15.5 Flatpak in the terminal

Flatpak apps are identified by a reverse-domain ID, such as `org.gimp.GIMP` or `org.videolan.VLC`. You can find the ID on the app's Flathub page or with `flatpak search`.

```bash
flatpak search vlc
flatpak install flathub org.videolan.VLC
flatpak list
flatpak update
flatpak uninstall org.videolan.VLC
flatpak uninstall --unused
```

In order, these: search Flathub; install VLC from Flathub; list installed Flatpaks; update all Flatpaks; uninstall VLC; and remove runtimes no app uses any more, which can free a lot of space.

### Sandboxing and Flatseal

Flatpak apps run in a sandbox. Each app declares what it needs – your Home folder, the network, the microphone – when it is packaged. Occasionally a sandbox causes a puzzle, for example an app that cannot see files on a second drive.

**Flatseal** (Flathub ID `com.github.tchx84.Flatseal`) is a graphical tool for viewing and changing each app's permissions.

[SCREENSHOT SS-15-04: Flatseal showing permissions for an app, with Filesystem section highlighted. Annotate: (1) app list, (2) filesystem permissions, (3) reset button.]
*Figure 15.5 – Flatseal displays and adjusts each Flatpak app's permissions.*

> **🔒 SECURITY WARNING** — Granting an app access to "All system files" or "All user files" removes much of the sandbox's protection. Give the narrowest access that solves the problem – one folder rather than everything – and use Flatseal's reset button to restore the defaults if you change your mind.

## 15.6 AppImages

An **AppImage** is a whole program in a single file. There is nothing to install: download it, make it executable and run it. Some developers offer only this format.

1. Download the `.AppImage` file from the developer's official website.
2. In Nemo, right-click it, choose **Properties ▸ Permissions** and tick **Allow executing file as program** (see Chapter 14, *Understanding Files and Folders*).
3. Double-click it to run.

Or in the terminal:

```bash
chmod +x ~/Downloads/Example-1.0-x86_64.AppImage
~/Downloads/Example-1.0-x86_64.AppImage
```

Keep AppImages in a folder such as `~/Applications` so you can find them. To remove one, delete the file.

Some older AppImages need the FUSE 2 library, which may not be installed by default [VERIFY: Mint 27 stable – FUSE 2 package name and default].

Limitations to understand:

- **No automatic updates** in most cases. You must check the developer's site yourself.
- **No repository checking.** You are trusting the website you downloaded from.
- **No Menu entry** unless you create one.

## 15.7 Vendor .deb packages

Some companies – Google Chrome, Zoom, Steam, Spotify and others – offer a `.deb` package on their website. To install one:

1. Download the `.deb` from the vendor's official site.
2. Double-click it in Nemo. *Mint's package installer opens and lists the package details* [VERIFY: Mint 27 stable – name of the default .deb installer; GDebi was used in older releases].
3. Click **Install Package** and enter your password.

Or in the terminal (the `./` tells APT this is a local file, and it will fetch any dependencies):

```bash
sudo apt install ./google-chrome-stable_current_amd64.deb
```

[SCREENSHOT SS-15-05: Mint package installer window for a downloaded .deb, showing package name, version and install button. Annotate: (1) package name and publisher, (2) Install button, (3) details/dependencies.]
*Figure 15.6 – Installing a vendor's `.deb` file.*

Some vendor packages, including Chrome, quietly add the vendor's own repository so the program updates through Update Manager. That is convenient, but it means you now trust that vendor to supply updates to your system. You can see and remove such repositories in Software Sources (Section 15.8).

> **🔒 SECURITY WARNING** — A `.deb` package runs installation scripts with full administrator rights. Install only from the vendor's official website, never from a download mirror or file-sharing site.

## 15.8 Official and third-party repositories

Your system trusts a small set of official repositories: Linux Mint's and Ubuntu's. You can add others, such as a vendor's repository or a **PPA** (Personal Package Archive) – a repository hosted on Ubuntu's Launchpad service, often run by a single developer.

Open **Menu ▸ Administration ▸ Software Sources** to see them. The **PPAs** and **Additional repositories** tabs list anything you or a vendor has added.

[SCREENSHOT SS-15-06: Software Sources window with the Additional repositories tab showing a vendor repository. Annotate: (1) Official repositories tab, (2) PPAs tab, (3) Additional repositories tab, (4) remove/disable button.]
*Figure 15.7 – Software Sources lists every repository your system trusts.*

The risks of third-party repositories:

- **Trust.** Packages are not reviewed by Mint or Ubuntu.
- **Breakage.** A PPA can replace core system libraries and cause conflicts, especially at upgrade time.
- **Abandonment.** Many PPAs stop being maintained, then produce errors in Update Manager.

Prefer, in order: the official repositories, Flathub (verified), the vendor's official repository or `.deb`, and only then a PPA – and only one recommended by the project itself. Remove PPAs you no longer need; Software Sources can also tidy up leftover packages from removed PPAs ("foreign packages") [VERIFY: Mint 27 stable – Maintenance tab].

## 15.9 What about Snap?

**Snap** is another sandboxed format, developed by Canonical, the company behind Ubuntu. Linux Mint disables it by default, because the Snap Store is controlled by a single company and Snap installed itself in the background on Ubuntu. Flatpak covers most of the same ground.

> **⛭ ADVANCED PROCEDURE** — If a program you need is available only as a Snap, Mint allows Snap to be enabled by removing a blocking file (`/etc/apt/preferences.d/nosnap.pref`) and installing the `snapd` package. Prerequisite: comfort with the terminal. Risk: you are adding a second sandbox system with its own background service and updates. Check Mint's current documentation first [VERIFY: Mint 27 stable – Snap still disabled and same method].

## 15.10 Untrusted sources and install scripts

Some websites tell you to install software by pasting a command like this:

```text
curl -sSL https://example.com/install.sh | sudo bash
```

This downloads a script and runs it immediately with full administrator rights, without you seeing it. If the website is compromised, or you have copied a command from a lookalike page, it can do anything to your system.

> **🔒 SECURITY WARNING** — Do not paste `curl … | sudo bash` (or `wget … | sudo sh`) commands from forums, videos or random websites. If an official vendor genuinely requires an install script, download it, read it, and run it only if you understand what it does. Linux is not immune to malware (Chapter 25, *Security, Privacy and System Updates*).

## 15.11 Comparing the formats

*Table 15.2 – Software formats on Linux Mint*

| Format | Where from | Updates | Sandbox | Best for |
|---|---|---|---|---|
| System package (APT) | Mint/Ubuntu repositories | Update Manager | No | Most utilities and system tools |
| Flatpak | Flathub (look for verified) | Update Manager / `flatpak update` | Yes | Up-to-date desktop apps |
| AppImage | Developer's website | Usually manual | No | Programs offered only this way |
| Vendor `.deb` | Vendor's website | Only if it adds a repository | No | Chrome, Zoom and similar |
| PPA | Launchpad | Update Manager | No | Last resort, project-recommended only |
| Snap | Snap Store | Automatic | Yes | Disabled in Mint by default |

## 15.12 Common mistakes

- **Downloading from search-engine adverts.** Use Software Manager or the vendor's official site.
- **Pressing Y without reading.** APT tells you what it will remove.
- **Collecting PPAs.** Each one is a risk at upgrade time.
- **Forgetting AppImages need manual updates.**
- **Pasting install scripts from the web.**

## 15.13 Troubleshooting

*Table 15.3 – Software problems*

| Problem | What to do |
|---|---|
| "Unable to locate package" | Run `sudo apt update`; check spelling with `apt search` |
| "Could not get lock" | Another update is running; wait for Update Manager to finish |
| AppImage does nothing when double-clicked | Make it executable; run it from a terminal to see errors |
| Flatpak app can't see a folder | Adjust its filesystem permission in Flatseal |
| Update Manager error about a PPA | Disable or remove the PPA in Software Sources; Chapter 29 |

## 15.14 Chapter summary

- Linux installs software from signed repositories through a package manager.
- Software Manager is the easy route; check whether you are installing a system package or a Flatpak.
- APT and Flatpak commands do the same jobs from the terminal.
- AppImages and vendor `.deb` files are useful but are your responsibility to trust and update.
- Third-party repositories, PPAs and install scripts carry real risk; prefer official sources.

## 15.15 Practical exercises

1. Install **Geany** from Software Manager, launch it, then remove it.
2. Install it again with `sudo apt install geany`, then remove it with `sudo apt remove geany` and run `sudo apt autoremove`, reading the list before confirming.
3. Run `flatpak list` and identify which of your apps are Flatpaks.
4. Install **Flatseal** and look at the permissions of one Flatpak app without changing them.
5. Open Software Sources and write down every repository listed under PPAs and Additional repositories.

## 15.16 Key terminology

- **APT** – the package manager for `.deb` packages on Mint and Ubuntu.
- **AppImage** – a self-contained program in one file.
- **Dependency** – a library or package another program needs.
- **Flatpak** – a sandboxed package format; Flathub is its main repository.
- **Package** – a program bundled for installation by a package manager.
- **PPA** – Personal Package Archive; a third-party repository on Launchpad.
- **Repository** – a signed online library of packages.
- **Sandbox** – a restricted area limiting what an app can access.
- **sudo** – runs a command with administrator rights.
