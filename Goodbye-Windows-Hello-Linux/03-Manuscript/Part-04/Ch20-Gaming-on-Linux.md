# Chapter 20 – Gaming on Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Set realistic expectations about which games run on Linux and which do not
> - Install Steam and enable Steam Play (Proton) to run Windows games
> - Read ProtonDB ratings to judge how well a game is likely to run
> - Use Lutris and Heroic Games Launcher for games from Epic, GOG and other stores
> - Install the right graphics drivers and connect a game controller
> - Recognise anti-cheat and other restrictions that keep some games Windows-only

Gaming used to be the main reason people kept Windows. Valve, the company behind Steam, has since invested heavily in running Windows games on Linux, and its Steam Deck handheld runs **SteamOS**, a Linux distribution. Thousands of Windows games now run on Linux with little effort.

Not all of them, though. Some popular online multiplayer games deliberately refuse to run on Linux, so check your own games before you commit.

## 20.1 Realistic expectations

Games on Linux fall into four groups:

1. **Native Linux games** – built for Linux by the developer. These run directly.
2. **Windows games that run well through Proton** – the largest group for Steam users.
3. **Windows games that run with tweaks** – a launch option, a different Proton version or a community fix.
4. **Games that do not run** – usually because of anti-cheat software, digital rights management or a launcher that blocks Linux.

[DIAGRAM DG-20-01: How a Windows game runs on Linux – game.exe → Proton (Wine + DXVK/VKD3D translation layers) → Vulkan → Mesa or NVIDIA driver → graphics card; native game shown going directly to Vulkan/OpenGL.]
*Figure 20.1 – Proton translates Windows game instructions into ones Linux understands.*

**Wine** is a compatibility layer that translates Windows program instructions into Linux ones without running Windows. **Proton** is Valve's version of Wine, built into Steam, which also translates Microsoft's **DirectX** graphics into **Vulkan**, a graphics system Linux drivers support well.

Performance through Proton varies by game and hardware: sometimes close to Windows, sometimes lower. Test your own games rather than relying on general claims.

> **[TESTING PLACEHOLDER HT-20-1]** Gaming performance comparison: three Steam titles (one native, two Proton) on the same reference PC under Windows 11 and Mint 27 — record average frame rate and any problems, using the same settings. *Author: insert measured results with hardware details. Do not publish this box.*

## 20.2 Installing Steam

1. Open **Software Manager** and search for **Steam**.
2. Select the Steam package from the system repository and click **Install**. [VERIFY: Steam package name and source in Mint 27 Software Manager]
3. Open **Menu ▸ Games ▸ Steam**. *Steam downloads its own updates the first time it runs. This takes a few minutes.*
4. Sign in with your Steam account.

Alternatively, install the `.deb` from `store.steampowered.com/about` (see Chapter 15, *Installing and Removing Software*). Use one method, not both.

> **⚙ TECHNICAL NOTE** — Steam still relies on some 32-bit libraries. The package installs them automatically. If you see an error about missing 32-bit libraries, make sure your graphics drivers are up to date and check Chapter 29, *Solving Common Linux Problems*.

[SCREENSHOT SS-20-01: Software Manager showing the Steam package page with the Install button. Annotate: (1) package source, (2) Install button.]
*Figure 20.2 – Installing Steam from Software Manager.*

### Enabling Steam Play for all titles

Steam enables Proton automatically for games Valve has tested. To try it with every Windows game in your library:

1. In Steam, open **Steam ▸ Settings**.
2. Choose **Compatibility**.
3. Turn on **Enable Steam Play for all other titles**. [VERIFY: current Steam client wording]
4. Leave the Proton version on the recommended default for now.
5. Restart Steam when asked.

[SCREENSHOT SS-20-02: Steam Settings, Compatibility section. Annotate: (1) Enable Steam Play for all other titles, (2) Proton version list.]
*Figure 20.3 – Turning on Steam Play for all Windows games.*

To change the Proton version for one game, right-click it, choose **Properties ▸ Compatibility** and tick **Force the use of a specific Steam Play compatibility tool**. Older games sometimes prefer an older Proton; newer ones often need **Proton Experimental**.

**Check that it worked:** Windows-only games in your library now show an **Install** button instead of being greyed out.

## 20.3 Reading ProtonDB ratings

**ProtonDB** (`protondb.com`) is a community website where players report how well Windows games run through Proton. It is unofficial and reports vary with hardware, but it is the best place to start.

*Table 20.1 – ProtonDB ratings explained*

| Rating | What it means |
|---|---|
| Native | A Linux version exists |
| Platinum | Runs perfectly without changes |
| Gold | Runs perfectly after small tweaks |
| Silver | Runs with minor problems, but playable |
| Bronze | Runs, but with problems that affect play |
| Borked | Does not start or is unplayable |

Read recent individual reports, especially from players with the same graphics card maker, and note any recommended launch options.

Steam store pages also show a **Steam Deck compatibility** label (Verified, Playable, Unsupported) from Valve's own testing. It is a useful guide for desktop Linux, not a guarantee.

[SCREENSHOT SS-20-03: ProtonDB game page showing the overall rating, recent reports and a hardware filter. Annotate: (1) overall tier, (2) Steam Deck status, (3) a user report with launch options.]
*Figure 20.4 – A ProtonDB page. Read recent reports from players with similar hardware.*

## 20.4 Games from other stores

### Heroic Games Launcher

**Heroic** is a free, open-source launcher for the **Epic Games Store**, **GOG** and **Amazon Prime Gaming**. Install it from Software Manager (Flatpak), sign in to your store accounts, and install games much as you would on Windows. Heroic manages Wine or Proton versions for you.

### Lutris

**Lutris** is an all-purpose game manager in Software Manager. Community install scripts set up games from other launchers and older discs, and it runs emulators too. Scripts are written by volunteers and may be out of date.

### Wine on its own

For a game with no launcher, Wine can run it directly; see Chapter 22, *Running Windows Applications on Linux*.

[SCREENSHOT SS-20-04: Heroic Games Launcher library view with Epic and GOG games. Annotate: (1) store filter, (2) game settings (Wine/Proton version), (3) Install button.]
*Figure 20.5 – Heroic brings Epic and GOG libraries to Linux.*

## 20.5 Graphics drivers and hardware

Your graphics driver makes a bigger difference to gaming than almost anything else.

- **AMD and Intel** graphics use the open-source **Mesa** drivers, which are included in Mint and updated through Update Manager. No extra installation is needed.
- **NVIDIA** graphics work best with NVIDIA's proprietary driver. Open **Menu ▸ Administration ▸ Driver Manager**, select the recommended NVIDIA driver, click **Apply Changes** and restart.

[SCREENSHOT SS-20-05: Driver Manager listing NVIDIA driver options with "recommended" marked. Annotate: (1) recommended driver, (2) open-source alternative, (3) Apply Changes button.]
*Figure 20.6 – Installing the NVIDIA driver with Driver Manager.*

> **🔒 SECURITY WARNING** — If Secure Boot is enabled, installing the NVIDIA driver may ask you to set a password and enrol a key (MOK) at the next restart. Follow the blue on-screen prompts. Do not disable Secure Boot to avoid this step; enrolling the key keeps Secure Boot working. If you previously disabled Secure Boot for any reason, you can re-enable it in your UEFI firmware settings once the driver is installed with an enrolled key.

Newer games often need newer drivers, so keep Mint updated. Very new graphics cards may need a later kernel or Mesa than Mint 27 ships by default. [VERIFY: Mesa version in Mint 27 and support for the newest AMD/Intel GPUs]

**Check that it worked:** open **Menu ▸ Administration ▸ System Reports** or **System Info** and confirm the graphics driver in use. [VERIFY: location of graphics driver details in Mint 27]

## 20.6 Controllers

Most popular controllers work on Linux:

- **Xbox controllers** – work over USB; Bluetooth generally works on newer models. Microsoft's own wireless USB adapter needs a third-party driver. [VERIFY: Xbox Wireless Adapter support status]
- **PlayStation DualShock 4 and DualSense** – supported by the Linux kernel over USB and Bluetooth.
- **Steam Controller and Steam Deck** – supported by Steam.
- **Nintendo Switch Pro Controller** – supported by recent kernels and Steam. [VERIFY: Switch Pro Controller support]

To pair a Bluetooth controller, put it in pairing mode and add it in **Menu ▸ Preferences ▸ Bluetooth**.

**Steam Input** (**Steam ▸ Settings ▸ Controller**) translates supported controllers into what each game expects and lets you remap buttons. If a game ignores your controller, toggle Steam Input for that game.

## 20.7 Anti-cheat and games that need Windows

**Anti-cheat software** checks that players are not using cheating tools. Some anti-cheat systems run at a deep level of Windows called the **kernel**, which has no equivalent through Wine or Proton. Others support Linux, but only if the game's developer chooses to switch that support on.

The result is that several of the most popular competitive online games do not run on Linux at the time of writing (December 2026). Examples have included Fortnite, Valorant, Apex Legends and recent Call of Duty titles. [VERIFY: each title's current Linux status on areweanticheatyet.com]

> **ℹ IMPORTANT** — Never try to get around anti-cheat protection. At best the game will not start; at worst your account could be banned. This book does not cover any method of bypassing anti-cheat or DRM.

The website **Are We Anti-Cheat Yet?** (`areweanticheatyet.com`) tracks which multiplayer games work, which are broken and which have been deliberately blocked. Check it before you switch.

Other games may need Windows because of:

- launchers or DRM that refuse to run under Wine;
- virtual reality headsets with limited Linux support;
- racing wheels, flight sticks and other specialist peripherals whose configuration software is Windows-only.

If one or two important games need Windows, you do not have to give up Linux. Dual-booting lets you keep Windows for those games and use Linux for everything else. Chapter 11, *Keeping Windows and Linux Together*, explains how. Remember that a Windows installation used online still needs security updates (see Chapter 1, *Is It Time to Say Goodbye to Windows?*).

> **✔ BEGINNER TIP** — *Example scenario:* a player's single-player library runs well through Proton, but their one competitive online game is blocked. Decide game by game, not on general impressions.

## 20.8 Common mistakes

- **Assuming every game works** because "Steam runs on Linux".
- **Forgetting the NVIDIA driver** and playing on the slower open-source fallback.
- **Installing Steam twice** (repository and `.deb`), causing conflicts.
- **Trusting only the overall ProtonDB rating** without reading recent reports.
- **Deleting Windows** before checking anti-cheat games.

## 20.9 Troubleshooting

*Table 20.2 – Gaming problems*

| Problem | Likely cause | What to try |
|---|---|---|
| Game won't start | Proton version mismatch | Force a different Proton version in Properties |
| Very low frame rate on NVIDIA | Proprietary driver not installed | Install it with Driver Manager |
| Controller ignored | Steam Input setting | Toggle Steam Input for that game |
| Online game refuses to connect | Anti-cheat blocks Linux | Check areweanticheatyet.com; consider dual-boot |
| Stuttering on first play | Shaders being compiled | Let it run; often improves after a few minutes |

For driver and display faults, see Chapter 29.

## 20.10 Chapter summary

Linux gaming has improved greatly, thanks mainly to Valve's Proton and the Linux-based Steam Deck. Steam installs from Software Manager, and Steam Play lets you try your whole Windows library. ProtonDB and Steam Deck labels help predict results. Heroic and Lutris cover Epic, GOG and other sources. Up-to-date drivers matter, especially for NVIDIA, and most controllers work. Games with certain anti-cheat systems are blocked, and some peripherals and VR hardware remain Windows-centred; for those, dual-booting is a sensible compromise.

## 20.11 Practical exercises

1. **Check your library.** Before switching, list your ten most-played games in a table with four columns: game name, store, ProtonDB rating and anti-cheat status (from areweanticheatyet.com). Mark each as "Ready", "Tweaks needed" or "Needs Windows".
2. **Install Steam** and enable Steam Play for all other titles.
3. **Test a game.** Install one Gold or Platinum-rated game and play for 15 minutes.
4. **Controller test.** Connect your controller and confirm it works in Steam's controller settings.
5. **Decide.** Using your library table, decide whether you need a dual-boot setup.

*Table 20.3 – Example library check template (fill in your own games)*

| Game | Store | ProtonDB rating | Anti-cheat status | Verdict |
|---|---|---|---|---|
| (your game) | Steam | | | |
| (your game) | Epic | | | |

## 20.12 Key terminology

- **Anti-cheat** – software that detects cheating in online games; some types block Linux.
- **DirectX** – Microsoft's graphics and gaming technology for Windows.
- **Mesa** – the open-source graphics drivers used for AMD and Intel graphics on Linux.
- **Proton** – Valve's compatibility layer, based on Wine, that runs Windows games in Steam.
- **ProtonDB** – a community website rating how well Windows games run through Proton.
- **SteamOS** – Valve's Linux-based operating system used on the Steam Deck.
- **Vulkan** – a modern, cross-platform graphics system used by Proton and many games.
- **Wine** – a compatibility layer that runs Windows programs on Linux without Windows.
