# Chapter 22 – Running Windows Applications on Linux

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Choose the simplest workable way to keep using a Windows-only program.
> - Explain what Wine is, check an application's compatibility, and run a program with Bottles.
> - Install VirtualBox or virt-manager and create a Windows 11 virtual machine.
> - Describe the licensing rules for running Windows in a virtual machine.
> - Connect to a Windows computer remotely with Remmina.
> - Check that your processor's virtualisation features are enabled.

## 22.1 The decision ladder

Most switchers have one or two Windows programs they cannot easily give up. Try the simplest option first and move down the ladder only when it fails.

[DIAGRAM DG-22-01: Decision ladder, top to bottom, each rung with a short "try this when…" note: (1) Native Linux alternative → (2) Web version → (3) Wine / Bottles → (4) CrossOver → (5) Virtual machine → (6) Dual-boot → (7) Keep a Windows PC. Arrow on the side labelled "more effort, more resources, closer to real Windows".]
*Figure 22.1 – Work down the ladder only as far as you need to.*

*Table 22.1 – The options compared.*

| Option | Cost | Effort | Compatibility | Best for |
|---|---|---|---|---|
| Native alternative | Usually free | Low | N/A – different program | Office, photos, browsing (Chapter 16) |
| Web version | Varies | Low | Good, if offered | Microsoft 365, banking, many business tools |
| Wine / Bottles | Free | Medium | Unpredictable, per program | Older or simpler desktop programs, some games |
| CrossOver | Paid | Low–medium | Similar to Wine, with support | Users who want help when something fails |
| Virtual machine | Windows licence | Medium–high | Very high (not 3D gaming) | Business software, anything that must work |
| Dual-boot / Windows PC | Windows licence | Medium | Complete | Demanding games, specialist hardware |

Native alternatives are listed in Chapter 16, *Replacing Your Favourite Windows Applications*; web services in Chapter 17. For Steam games, use Proton (Chapter 20, *Gaming on Linux*), which is built on Wine.

## 22.2 Wine: running Windows programs without Windows

**Wine** is a **compatibility layer**. It translates the requests a Windows program makes (open a window, read a file, play a sound) into their Linux equivalents. It is **not an emulator**: the program runs directly on your processor, so when it works, it usually runs at normal speed.

Results vary: some programs work perfectly, some with glitches, some not at all. Programs that rely on Windows drivers — anti-cheat, some copy-protection, hardware dongles, VPN clients — generally fail.

### Checking compatibility first

Before you try, look the program up in the **WineHQ Application Database (AppDB)** at appdb.winehq.org, where users rate each program and version:

*Table 22.2 – WineHQ AppDB ratings.*

| Rating | Meaning |
|---|---|
| Platinum | Works without changes |
| Gold | Works with some configuration |
| Silver | Works, with minor problems |
| Bronze | Runs, but with significant problems |
| Garbage | Unusable |

Check each report's **date** and **Wine version**; an old Gold rating means little today.

### Installing Wine

The GUI route: open **Software Manager**, search for `wine`, and install the package from Mint's repositories [VERIFY: Mint 27 stable package name, e.g. `wine-installer`].

The terminal route:

```bash
sudo apt update
sudo apt install wine
```

**Check that it worked:**

```bash
wine --version
```

*Example output (yours will differ):*

```text
wine-10.0
```

Once installed, you can usually right-click a Windows `.exe` installer in Nemo and choose **Open With ▸ Wine Windows Program Loader** [VERIFY: Mint 27 stable].

> **🔒 SECURITY WARNING** — Windows malware can run under Wine and can read and damage the files in your home folder. Only run Windows programs from sources you would trust on Windows itself.

## 22.3 Bottles: Wine made manageable

**Bottles** is a graphical front end for Wine that gives each program its own **bottle** — an isolated Wine environment (also called a **prefix**). If one program breaks its bottle, the others are unaffected.

Install Bottles as a Flatpak from **Software Manager** (search for `Bottles` and pick the Flathub version), or:

```bash
flatpak install flathub com.usebottles.bottles
```

To run a program:

1. Open **Bottles** from the menu.
2. Click **Create New Bottle**, give it a name (for example `Accounts`), and choose an environment: **Application** for software, **Gaming** for games.
   *Bottles downloads the components it needs; this can take several minutes the first time.*
3. Open the bottle and click **Run Executable…**, then select the program's `.exe` installer.
4. Complete the Windows installer as normal.
5. Back in the bottle, the program appears under **Programs**; use the menu beside it to add a desktop entry [VERIFY: current Bottles labels].

[SCREENSHOT SS-22-01: Bottles "Create New Bottle" dialog. Annotate: (1) name field, (2) Application / Gaming / Custom environment choices, (3) Create button.]
*Figure 22.2 – Creating a separate bottle for one program.*

[SCREENSHOT SS-22-02: Inside a bottle, showing Run Executable button and the Programs list with an installed application. Annotate: (1) Run Executable, (2) installed program, (3) program menu.]
*Figure 22.3 – Running an installer inside a bottle.*

**Check that it worked:** the program starts from the bottle's **Programs** list.

> **ℹ IMPORTANT** — As a Flatpak, Bottles sees only some of your folders by default. If a program cannot find a file, grant access with the Flatseal app.

> **[TESTING PLACEHOLDER HT-22-1]** Run three commonly requested Windows programs (author to choose, e.g. a tax or accounting package, a utility and an older game) in Bottles on the reference laptop. *Author: record program, version, Bottles environment, result (works / glitches / fails) and AppDB rating at time of test. Do not publish this box.*

## 22.4 CrossOver: Wine with support

**CrossOver**, from CodeWeavers, is a paid product based on Wine. You pay for a polished installer, tested profiles for popular programs and technical support; it cannot run anything Wine fundamentally cannot. Use the free trial to test your program first [VERIFY: current trial terms and price at codeweavers.com].

## 22.5 Virtual machines: real Windows in a window

A **virtual machine** (VM) is a computer simulated in software. The program that runs it is a **hypervisor**; Linux is the **host** and Windows the **guest**. Because it really is Windows, compatibility is far higher than with Wine. The costs are memory, disk space, a Windows licence and weaker graphics.

[DIAGRAM DG-22-02: Virtual machine architecture – physical hardware (CPU with VT-x/AMD-V, RAM, storage, graphics) at the bottom; Linux Mint host plus hypervisor (KVM/QEMU or VirtualBox) above it; on top, side by side, the Windows 11 guest (virtual CPU, virtual RAM, virtual disk file, virtual TPM) and the user's normal Linux applications. Note: guest and host share the physical RAM.]
*Figure 22.4 – A virtual machine is a complete computer simulated inside your Linux system.*

### Hardware requirements

Your processor must support hardware virtualisation (Intel VT-x or AMD-V), and it must be **enabled in the UEFI firmware**. Check from the terminal:

```bash
lscpu | grep Virtualization
```

*Example output (yours will differ):*

```text
Virtualization:                       VT-x
```

or count the processor flags (this is the modern form of the older `egrep -c '(vmx|svm)' /proc/cpuinfo`):

```bash
grep -Ec '(vmx|svm)' /proc/cpuinfo
```

A result of `0` means virtualisation is unsupported or switched off. In the firmware setup, look for **Intel Virtualization Technology**, **VT-x**, **SVM Mode** or **AMD-V**, usually under **Advanced** or **CPU Configuration**.

For a Windows 11 guest, plan on a host with **at least 8 GB RAM, ideally 16 GB**, four cores and an SSD: the VM alone needs Windows 11's minimum of 4 GB RAM and 64 GB disk.

> **[TESTING PLACEHOLDER HT-22-2]** Windows 11 VM usability on an 8 GB and a 16 GB test machine (VirtualBox and virt-manager). *Author: record host specs, VM allocation, subjective responsiveness, and whether Office and a browser are usable. Do not publish measured figures until verified.*

### Limitations

- **Graphics.** Virtual graphics suit office software, not modern 3D games or GPU-heavy editing and CAD. GPU passthrough with KVM needs a second graphics card and expert knowledge.
- **USB passthrough.** You can hand a USB device (dongle, phone, label printer) to the guest; Linux cannot use it while attached.
- **Battery.** A running VM drains a laptop noticeably faster.

## 22.6 VirtualBox

**VirtualBox** (from Oracle) is the easiest hypervisor for beginners.

1. Open **Software Manager**, search for `VirtualBox`, and install it. Or:

```bash
sudo apt install virtualbox
```

2. To use USB devices in VMs, add yourself to the `vboxusers` group, then log out and back in:

```bash
sudo usermod -aG vboxusers $USER
```

### Secure Boot and module signing

VirtualBox's kernel modules are built on your machine. With Secure Boot on, they must be signed with a key the firmware trusts, so installation may ask you for a one-time password for **Machine Owner Key (MOK)** enrolment [VERIFY: Mint 27 stable prompt].

1. Choose a simple temporary password when prompted and remember it.
2. Restart. A blue **MOK management** screen appears before Linux starts.
3. Select **Enroll MOK**, then **Continue**, then **Yes**.
4. Type the temporary password and choose **Reboot**.

[SCREENSHOT SS-22-03: Photograph of the blue MOK management screen with "Enroll MOK" highlighted. Annotate: (1) Enroll MOK option, (2) keyboard-only navigation hint.]
*Figure 22.5 – Enrolling the signing key. This screen appears only once and times out after a few seconds, so be ready.*

> **🔒 SECURITY WARNING** — Do not disable Secure Boot to make VirtualBox work. Enrolling the key keeps Secure Boot's protection while trusting modules built on your own computer. If you missed the blue screen, re-run the enrolment with `sudo update-secureboot-policy --enroll-key` and restart [VERIFY: Mint 27 stable].

### The Extension Pack

Oracle's optional **Extension Pack** adds features such as remote display and disk encryption [VERIFY: current feature list]. It uses a separate licence, the **PUEL**, free for personal, educational or evaluation use but paid for business use [VERIFY]. Most home users do not need it; businesses should check the licence first.

### Creating a Windows 11 VM

1. Download the Windows 11 ISO image from microsoft.com.
2. In VirtualBox, click **New**, name the VM and select the ISO image.
3. Allocate **4 GB RAM or more** (never more than half your host's RAM) and **2 or more CPUs**.
4. Create a virtual disk of **at least 64 GB**.
5. Before starting, open **Settings ▸ System** and confirm that **Enable EFI**, **Enable Secure Boot** and **TPM 2.0** are selected. VirtualBox 7 provides an emulated TPM 2.0 for Windows 11 [VERIFY: VirtualBox version in Mint 27 repositories].
6. Click **Start** and install Windows normally.
7. After installation, choose **Devices ▸ Insert Guest Additions CD image** and run the installer inside Windows for better graphics, mouse integration and shared folders.

[SCREENSHOT SS-22-04: VirtualBox New Virtual Machine wizard, hardware step. Annotate: (1) base memory slider, (2) processors, (3) Enable EFI tick box.]
*Figure 22.6 – Allocating memory and processors. Stay in the green part of the slider.*

[SCREENSHOT SS-22-05: VirtualBox Settings ▸ System showing TPM version 2.0 and Secure Boot enabled. Annotate: (1) TPM drop-down, (2) Secure Boot tick box.]
*Figure 22.7 – Windows 11 needs TPM 2.0 and Secure Boot in the VM's settings.*

**Check that it worked:** inside Windows, **Settings ▸ System ▸ About** shows Windows 11 and the window resizes smoothly after Guest Additions are installed.

## 22.7 KVM, QEMU and virt-manager

> **⛭ ADVANCED PROCEDURE** — Prerequisite: comfort with the terminal (Chapter 21). Risk: low to your data, but setup has more moving parts than VirtualBox. Beginners can skip this section.

Linux's built-in hypervisor, **KVM**, works with **QEMU** and is managed graphically by **virt-manager**. It generally performs better than VirtualBox, needs no MOK enrolment, and is free for any use.

```bash
sudo apt install virt-manager qemu-system-x86 libvirt-daemon-system ovmf swtpm swtpm-tools
sudo usermod -aG libvirt $USER
```

Log out and back in. Then:

1. Open **Virtual Machine Manager** and click **Create a new virtual machine**.
2. Choose **Local install media**, select the Windows 11 ISO, and allocate memory, CPUs and a 64 GB+ disk.
3. On the final page, tick **Customize configuration before install**.
4. Under **Overview**, set **Firmware** to a UEFI option with Secure Boot (its name includes `secboot`).
5. Click **Add Hardware ▸ TPM**, choose **Emulated**, version **2.0**. The `swtpm` package provides this.
6. Click **Begin Installation**.

[SCREENSHOT SS-22-06: virt-manager Add Hardware dialog with TPM selected, Emulated model, version 2.0. Annotate: (1) TPM in the hardware list, (2) type Emulated, (3) version 2.0.]
*Figure 22.8 – Adding an emulated TPM 2.0 in virt-manager.*

For best disk and network speed, Windows guests also need the separately downloaded **VirtIO drivers**.

> **ℹ IMPORTANT** — Do not run VirtualBox VMs and KVM VMs at the same time. Pick one hypervisor.

## 22.8 Windows licensing in a virtual machine

Running Windows in a VM requires a **valid Windows licence**:

- A **retail** licence can generally be moved to a new device, including a VM, once removed from the old one.
- An **OEM** licence came pre-installed, often with the key in the firmware. It is generally tied to that hardware and not transferable to another computer [VERIFY: Microsoft OEM licence terms]. Check the licence terms before using it in a VM even on the same laptop [VERIFY].
- Businesses should ask their IT provider about volume licensing virtualisation rights.

> **ℹ IMPORTANT** — Do not use activation workarounds or unofficial keys. Pirated "activators" are a common source of malware.

## 22.9 Remote Desktop: using a Windows PC from Linux

If you still have a Windows PC, you can control it from Linux.

**Remmina** [VERIFY: preinstalled in Mint 27 stable] connects using RDP (Remote Desktop Protocol). The Windows PC must run **Pro**, **Enterprise** or **Education** with **Settings ▸ System ▸ Remote Desktop** switched on; Windows Home cannot accept RDP connections.

1. Open **Remmina** from the menu.
2. Choose **RDP** from the drop-down and type the Windows PC's name or IP address (see Chapter 24, *Networking and File Sharing*).
3. Enter your Windows username and password when asked.

[SCREENSHOT SS-22-07: Remmina main window with RDP selected and an address entered. Annotate: (1) protocol drop-down, (2) address field, (3) saved connection list.]
*Figure 22.9 – Connecting to a Windows PC with Remmina.*

> **🔒 SECURITY WARNING** — Never expose Remote Desktop directly to the internet by forwarding port 3389 on your router. Use it on your local network or through a VPN (Chapter 24).

Businesses can also subscribe to cloud-hosted Windows desktops (**Windows 365**, **Azure Virtual Desktop**), reached through Microsoft's **Windows App**. There is no native Linux version, but a browser client exists [VERIFY: current Linux access options].

## 22.10 Common mistakes

- **Trying a VM before checking for a web version or native alternative.**
- **Giving a VM too much RAM**, starving Linux and making both slow.
- **Disabling Secure Boot** instead of enrolling the MOK key.
- **Assuming an OEM Windows key can be reused** in a VM on another computer.

## 22.11 Troubleshooting

*Table 22.3 – Quick fixes. See Chapter 29 for more.*

| Symptom | Likely cause and fix |
|---|---|
| Program installs in Wine but will not start | Check AppDB for required settings; try a fresh bottle in Bottles. |
| VirtualBox: "Kernel driver not installed" | Secure Boot key not enrolled. Repeat MOK enrolment (Section 22.6). |
| "VT-x is not available" / "KVM acceleration not available" | Virtualisation disabled in firmware, or another hypervisor is running. |
| Windows 11 setup says "This PC can't run Windows 11" | TPM 2.0 or Secure Boot not enabled in VM settings. |
| USB device not visible in VirtualBox | Add yourself to `vboxusers` and log out and in. |

## 22.12 Chapter summary

Work down the ladder: native alternative, web version, Wine or Bottles, CrossOver, VM, dual-boot, Windows PC. Wine translates rather than emulates, and results vary. VirtualBox is the easiest route to real Windows; virt-manager performs better but asks more. Windows 11 VMs need emulated TPM 2.0, Secure Boot, 8–16 GB host RAM and a valid licence. Remmina reaches an existing Windows Pro PC.

## 22.13 Practical exercises

1. List every Windows program you still use. For each, write which rung of the ladder you will try first.
2. Look up your most important program on the WineHQ AppDB.
3. Run `lscpu | grep Virtualization`. If nothing appears, find the virtualisation option in your firmware.
4. Install Bottles and run a small, trusted Windows utility in an **Application** bottle.
5. *(Optional, 8 GB+ RAM)* Create a Windows 11 VM in VirtualBox using an official ISO image and your own licence.

## 22.14 Key terminology

- **Compatibility layer** — software that translates one system's requests into another's (Wine).
- **Prefix / bottle** — a self-contained Wine environment.
- **Virtual machine (VM)** — a simulated computer running its own operating system.
- **Hypervisor** — the software that runs VMs (VirtualBox, KVM).
- **VT-x / AMD-V** — processor features that make virtualisation fast.
- **TPM** — Trusted Platform Module, a security chip Windows 11 requires; VMs can emulate one.
- **MOK** — Machine Owner Key, used to trust self-built kernel modules under Secure Boot.
- **RDP** — Remote Desktop Protocol, used to control a Windows PC over the network.
