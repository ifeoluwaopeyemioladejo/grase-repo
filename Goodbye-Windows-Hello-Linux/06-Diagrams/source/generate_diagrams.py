"""Generate greyscale-safe draft diagrams (SVG) for the book."""
import os, html
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONT = "font-family='DejaVu Sans, Arial, sans-serif'"
FILLS = {"w": "#ffffff", "l": "#ececec", "m": "#cfcfcf", "d": "#9a9a9a", "k": "#3a3a3a"}

def svg(w, h, body, title):
    return (f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' role='img'>"
            f"<title>{html.escape(title)}</title>"
            "<defs><marker id='a' markerWidth='10' markerHeight='10' refX='9' refY='5' orient='auto'>"
            "<path d='M0,0 L10,5 L0,10 z' fill='#222'/></marker>"
            "<pattern id='hatch' width='12' height='12' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'>"
            "<rect width='12' height='12' fill='#fff'/><line x1='0' y1='0' x2='0' y2='12' stroke='#cccccc' stroke-width='2'/></pattern></defs>"
            f"<rect width='{w}' height='{h}' fill='#fff'/>{body}</svg>")

def box(x, y, w, h, text, fill="l", dash=False, bold=False, size=15, tc="#111"):
    f = "url(#hatch)" if fill == "hatch" else FILLS.get(fill, fill)
    d = " stroke-dasharray='6,4'" if dash else ""
    lines = text.split("\n")
    lh = size * 1.25
    y0 = y + h / 2 - (len(lines) - 1) * lh / 2 + size * 0.35
    t = "".join(f"<text x='{x+w/2}' y='{y0+i*lh}' text-anchor='middle' font-size='{size}' {FONT} fill='{tc}'"
                f"{' font-weight=\"bold\"' if (bold and i==0) else ''}>{html.escape(l)}</text>" for i, l in enumerate(lines))
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='8' fill='{f}' stroke='#222' stroke-width='2'{d}/>" + t

def arrow(x1, y1, x2, y2, label=None, dash=False):
    d = " stroke-dasharray='6,4'" if dash else ""
    s = f"<line x1='{x1}' y1='{y1}' x2='{x2}' y2='{y2}' stroke='#222' stroke-width='2' marker-end='url(#a)'{d}/>"
    if label:
        s += f"<text x='{(x1+x2)/2+6}' y='{(y1+y2)/2-6}' font-size='13' {FONT} fill='#222'>{html.escape(label)}</text>"
    return s

def text(x, y, t, size=14, anchor="start", bold=False):
    return f"<text x='{x}' y='{y}' font-size='{size}' text-anchor='{anchor}' {FONT}{' font-weight=\"bold\"' if bold else ''}>{html.escape(t)}</text>"

def save(name, content):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(content)

# DG-01-01 Windows-to-Linux migration pathway
b = text(450, 34, "From Windows to Linux: the safe route", 20, "middle", True)
steps = ["1 Decide\n(Ch 1–4)", "2 Check\nhardware\n(Ch 5)", "3 Back up\n& verify\n(Ch 6)", "4 Download\n& verify ISO\n(Ch 7)",
         "5 Make USB\ninstaller\n(Ch 8)", "6 Test in\nlive session\n(Ch 9)", "7 Install or\ndual-boot\n(Ch 10–11)", "8 Settle in\n(Ch 13–31)"]
for i, s in enumerate(steps):
    col, row = i % 4, i // 4
    x, y = 30 + col * 220, 70 + row * 170
    fill = "k" if i == 2 else ("m" if i in (5,) else "l")
    b += box(x, y, 170, 100, s, fill, tc="#fff" if fill == "k" else "#111", bold=True)
    if col < 3:
        b += arrow(x + 170, y + 50, x + 218, y + 50)
b += arrow(30 + 3*220 + 85, 170, 30 + 85, 238)
b += box(200, 400, 500, 54, "Gate after step 3: backup not verified? Stop here.", "hatch", bold=True)
save("DG-01-03_safe-route.svg", svg(900, 480, b, "Windows to Linux migration pathway"))

# DG-05-01 / DG-08-xx BIOS vs UEFI boot
b = text(450, 34, "How a computer starts: legacy BIOS vs UEFI", 20, "middle", True)
b += text(225, 70, "Legacy BIOS (older PCs)", 16, "middle", True)
b += text(675, 70, "UEFI (most PCs since about 2012)", 16, "middle", True)
lb = ["Power on", "BIOS firmware\n(POST hardware check)", "Boot code in the first\nsector of the disk (MBR)", "Boot loader\n(GRUB or Windows)", "Operating system"]
ub = ["Power on", "UEFI firmware\n(+ Secure Boot check)", "EFI System Partition\n(FAT32, many .efi loaders)", "Boot manager chosen\nfrom firmware boot list", "Operating system"]
for i, (l, u) in enumerate(zip(lb, ub)):
    y = 90 + i * 85
    b += box(90, y, 270, 60, l, "l" if i not in (2,) else "m")
    b += box(540, y, 270, 60, u, "w" if i not in (2,) else "m", dash=(i == 1))
    if i < 4:
        b += arrow(225, y + 60, 225, y + 83) + arrow(675, y + 60, 675, y + 83)
b += f"<line x1='450' y1='60' x2='450' y2='520' stroke='#888' stroke-width='1' stroke-dasharray='4,4'/>"
b += text(450, 540, "Dashed border = Secure Boot verifies each loader's digital signature before running it.", 13, "middle")
save("DG-08-01_bios-vs-uefi.svg", svg(900, 560, b, "Legacy BIOS versus UEFI boot process"))

# DG-08-02 GPT vs MBR
b = text(450, 34, "Partition tables: MBR vs GPT", 20, "middle", True)
b += text(30, 80, "MBR (Master Boot Record)", 16, bold=True)
b += box(30, 92, 70, 60, "MBR", "k", size=13, tc="#fff")
for i, n in enumerate(["Primary 1", "Primary 2", "Primary 3", "Primary 4\n(or extended)"]):
    b += box(100 + i * 190, 92, 190, 60, n, "l" if i % 2 == 0 else "w", size=13)
b += text(30, 175, "• Max 4 primary partitions  • Disks up to 2 TiB  • Used with legacy BIOS  • One copy of the table", 13)
b += text(30, 235, "GPT (GUID Partition Table)", 16, bold=True)
b += box(30, 247, 70, 60, "GPT\n+PMBR", "k", size=12, tc="#fff")
parts = [("EFI System\nPartition", "m"), ("Windows\n(C:)", "l"), ("Recovery", "w"), ("Linux (/)", "hatch"), ("…up to 128", "w")]
for i, (n, f) in enumerate(parts):
    b += box(100 + i * 140, 247, 140, 60, n, f, size=13)
b += box(800, 247, 70, 60, "Backup\nGPT", "k", size=12, tc="#fff")
b += text(30, 330, "• 128 partitions (typical)  • Very large disks  • Required for UEFI/Windows 11  • Backup copy at end of disk", 13)
save("DG-08-02_gpt-vs-mbr.svg", svg(900, 350, b, "MBR versus GPT partition tables"))

# DG-11-01 Dual-boot architecture
b = text(450, 34, "Inside a dual-boot computer (UEFI)", 20, "middle", True)
b += box(330, 60, 240, 56, "UEFI firmware\n(boot order list)", "w", dash=True, bold=True)
b += box(300, 160, 300, 56, "EFI System Partition (shared)\n/EFI/ubuntu  •  /EFI/Microsoft", "m")
b += arrow(450, 116, 450, 158)
b += box(330, 260, 240, 56, "GRUB menu\n(installed by Linux Mint)", "l", bold=True)
b += arrow(450, 216, 450, 258)
b += box(80, 380, 300, 70, "Windows Boot Manager\n➜ Windows (C:, NTFS,\nmay be BitLocker-encrypted)", "w")
b += box(520, 380, 300, 70, "Linux kernel\n➜ Linux Mint (/, ext4)", "hatch")
b += arrow(400, 316, 260, 378, "choose Windows") + arrow(500, 316, 650, 378, "choose Linux Mint")
b += text(450, 490, "Disk: [ ESP ][ MSR ][ Windows C: ][ Windows Recovery ][ Linux Mint / ]  — all on one GPT disk", 13, "middle")
save("DG-11-01_dual-boot-architecture.svg", svg(900, 510, b, "Dual-boot architecture"))

# DG-14-01 Linux filesystem hierarchy
b = text(450, 34, "The Linux filesystem: one tree, no drive letters", 20, "middle", True)
b += box(400, 55, 100, 46, "/", "k", bold=True, size=20, tc="#fff")
dirs = [("/home", "your files\n(like C:\\Users)", "m"), ("/etc", "system\nsettings", "l"), ("/usr", "installed\nprograms", "l"),
        ("/var", "logs, caches", "l"), ("/media", "USB drives\nappear here", "w"), ("/boot", "kernel &\nboot files", "l"), ("/tmp", "temporary\nfiles", "w")]
for i, (n, d, f) in enumerate(dirs):
    x = 20 + i * 125
    b += box(x, 160, 115, 90, n + "\n" + d, f, bold=True, size=13)
    b += f"<line x1='450' y1='101' x2='{x+57}' y2='158' stroke='#222' stroke-width='1.5'/>"
b += box(20, 290, 240, 110, "/home/reader\n  Desktop  Documents\n  Downloads  Music\n  Pictures  Videos\n  .config (hidden)", "hatch", bold=True, size=13)
b += f"<line x1='77' y1='250' x2='120' y2='288' stroke='#222' stroke-width='1.5'/>"
b += box(520, 290, 300, 80, "/media/reader/USB-STICK\n(an external drive, mounted\nautomatically when plugged in)", "w", size=13)
b += f"<line x1='577' y1='250' x2='640' y2='288' stroke='#222' stroke-width='1.5'/>"
save("DG-14-01_filesystem-hierarchy.svg", svg(900, 420, b, "Linux filesystem hierarchy"))

# DG-06-01 3-2-1 backup
b = text(450, 34, "The 3-2-1 backup rule", 20, "middle", True)
b += box(40, 70, 250, 120, "3 copies\nOriginal + two backups", "l", bold=True, size=16)
b += box(325, 70, 250, 120, "2 different media\ne.g. internal SSD +\nexternal hard drive", "m", bold=True, size=16)
b += box(610, 70, 250, 120, "1 copy off-site\ncloud, or a drive kept\nat another address", "hatch", bold=True, size=16)
b += box(40, 230, 250, 70, "Laptop SSD\n(original)", "w")
b += box(325, 230, 250, 70, "External USB drive\n(backup 1)", "w")
b += box(610, 230, 250, 70, "Encrypted cloud / second\ndrive elsewhere (backup 2)", "w", dash=True)
b += arrow(290, 265, 323, 265) + arrow(575, 265, 608, 265)
b += text(450, 340, "A backup only counts once you have restored a file from it successfully.", 14, "middle", True)
save("DG-06-01_3-2-1-backup.svg", svg(900, 360, b, "The 3-2-1 backup rule"))

# DG-14-02 Permissions
b = text(450, 34, "Reading Linux file permissions", 20, "middle", True)
b += text(450, 90, "-rw-r--r--  1  reader  reader  2048  Dec 12 10:15  letter.odt", 18, "middle")
segs = [("-", 196, "type\n(- file, d folder)", "w"), ("rw-", 232, "owner\nread, write", "m"), ("r--", 290, "group\nread only", "l"), ("r--", 345, "others\nread only", "hatch")]
for i, (s, x, d, f) in enumerate(segs):
    bx = 40 + i * 210
    b += box(bx, 160, 190, 80, d, f, size=14)
    b += f"<line x1='{x}' y1='98' x2='{bx+95}' y2='158' stroke='#222' stroke-width='1.5'/>"
b += text(450, 280, "r = read (4)   w = write (2)   x = execute / open folder (1)   - = not allowed", 15, "middle")
b += text(450, 310, "Example: rw-r--r-- = 644    rwxr-xr-x = 755", 15, "middle")
save("DG-14-02_file-permissions.svg", svg(900, 330, b, "Reading Linux file permissions"))

# DG-15-01 software installation
b = text(450, 34, "Where Linux software comes from", 20, "middle", True)
srcs = [("Linux Mint & Ubuntu\nrepositories (APT)", "m", "Trusted, signed,\nupdated by Update Manager"),
        ("Flathub\n(Flatpak)", "l", "Sandboxed; check\n'verified' publisher"),
        ("Vendor .deb / repo\n(e.g. Chrome)", "w", "Trust the vendor;\nadds its own updates"),
        ("AppImage /\nrandom websites", "hatch", "No automatic updates;\nhighest risk")]
for i, (n, f, d) in enumerate(srcs):
    x = 25 + i * 218
    b += box(x, 70, 200, 70, n, f, bold=True, size=14)
    b += text(x + 100, 170, d.split("\n")[0], 13, "middle") + text(x + 100, 188, d.split("\n")[1], 13, "middle")
    b += arrow(x + 100, 200, 450, 268)
b += box(300, 270, 300, 60, "Software Manager / terminal", "k", bold=True, tc="#fff")
b += arrow(450, 330, 450, 368)
b += box(330, 370, 240, 46, "Your computer", "l", bold=True)
b += text(450, 450, "Safer  ◀───────────────────────────────▶  Riskier   (left to right)", 14, "middle", True)
save("DG-15-01_software-sources.svg", svg(900, 470, b, "Where Linux software comes from"))

# DG-22-01 virtual machine
b = text(450, 34, "A virtual machine: a computer inside your computer", 20, "middle", True)
b += box(60, 360, 780, 50, "Physical hardware: CPU (VT-x / AMD-V), RAM, storage, graphics", "k", bold=True, tc="#fff")
b += box(60, 290, 780, 54, "Linux Mint (the host) + hypervisor: KVM/QEMU or VirtualBox", "m", bold=True)
b += box(80, 80, 340, 190, "Virtual machine (guest)\nWindows 11\nvirtual CPU · virtual RAM\nvirtual disk (a file)\nvirtual TPM", "hatch", bold=True)
b += box(480, 80, 340, 190, "Your normal Linux apps\nFirefox · LibreOffice · Nemo", "w", bold=True)
b += text(450, 440, "The guest shares the host's RAM and CPU: both must fit in the physical memory.", 14, "middle")
save("DG-22-02_virtual-machine.svg", svg(900, 460, b, "Virtual machine architecture"))

# DG-24-01 network file sharing
b = text(450, 34, "Sharing files on a home network", 20, "middle", True)
b += box(360, 70, 180, 70, "Router\n(DHCP, DNS)", "m", bold=True)
nodes = [(40, 250, "Linux Mint laptop\nNemo: smb://", "hatch"), (260, 250, "Windows PC\nshared folder", "w"),
         (480, 250, "NAS\nSMB / NFS", "l"), (700, 250, "Phone\nWarpinator / web", "w")]
for x, y, n, f in nodes:
    b += box(x, y, 170, 80, n, f, bold=True, size=14)
    b += f"<line x1='450' y1='140' x2='{x+85}' y2='{y}' stroke='#222' stroke-width='2'/>"
b += text(450, 380, "All devices get private addresses such as 192.168.1.x from the router.", 14, "middle")
b += text(450, 402, "SMB (Samba) is the file-sharing language Windows, Linux and most NAS boxes share.", 14, "middle")
save("DG-24-01_network-file-sharing.svg", svg(900, 420, b, "Home network file sharing"))

# DG-02-01 Linux stack
b = text(450, 34, "What a Linux distribution is made of", 20, "middle", True)
layers = [("Applications: Firefox, LibreOffice, Thunderbird, VLC…", "w"), ("Desktop environment: Cinnamon, MATE, Xfce, GNOME, KDE Plasma", "l"),
          ("System tools & libraries: GNU utilities, systemd, package manager (APT)", "m"), ("Linux kernel: talks to the hardware (drivers, memory, processes)", "hatch"),
          ("Hardware: processor, memory, disk, graphics, Wi-Fi", "k")]
for i, (n, f) in enumerate(layers):
    b += box(80, 60 + i * 72, 740, 60, n, f, bold=True, tc="#fff" if f == "k" else "#111")
b += f"<path d='M845,60 h15 v276 h-15' fill='none' stroke='#222' stroke-width='2'/>"
b += f"<text x='880' y='200' font-size='14' {FONT} transform='rotate(90 880 200)' text-anchor='middle'>= a distribution (e.g. Linux Mint)</text>"
save("DG-02-01_linux-stack.svg", svg(910, 430, b, "Layers of a Linux distribution"))

print("done")
