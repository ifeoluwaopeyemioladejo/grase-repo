#!/usr/bin/env python3
"""Generate the Part One planning spreadsheets for "Proxmox VE for Beginners".

Creates four workbooks in the same directory as this script:

  server_planning.xlsx   host hardware, resource worksheet, power cost, decisions
  vm_inventory.xlsx      VM / container / template inventory and ID scheme
  ip_allocation.xlsx     address ranges, per-device addresses, other networks
  storage_planning.xlsx  physical disks, storage IDs with capacity check, backups

Each sheet holds HT Lab example rows (values from HT_LAB_SPEC.md, all fictional
or documentation-reserved) followed by blank rows for the reader's own values.
No passwords or secrets are stored in any workbook.

Requires: python3, openpyxl  (pip install openpyxl)
Usage:    python3 make_spreadsheets.py
"""

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parent

# Greyscale-friendly styling: headers bold on mid-grey, example rows light grey,
# reader rows white with a thin border so they print clearly.
HEAD_FONT = Font(bold=True, color="FFFFFF")
HEAD_FILL = PatternFill("solid", fgColor="404040")
EX_FILL = PatternFill("solid", fgColor="E7E6E6")
SECTION_FONT = Font(bold=True, size=12)
TITLE_FONT = Font(bold=True, size=14)
NOTE_FONT = Font(italic=True, size=9)
THIN = Side(style="thin", color="999999")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
BLANK_ROWS = 15


def title(ws, text, note):
    """Write a sheet title in A1 and an explanatory note in A2."""
    ws["A1"] = text
    ws["A1"].font = TITLE_FONT
    ws["A2"] = note
    ws["A2"].font = NOTE_FONT


def header(ws, row, cols):
    """Write a styled header row and return the next row number."""
    for i, name in enumerate(cols, start=1):
        c = ws.cell(row=row, column=i, value=name)
        c.font = HEAD_FONT
        c.fill = HEAD_FILL
        c.border = BOX
        c.alignment = Alignment(wrap_text=True, vertical="center")
    return row + 1


def section(ws, row, text):
    ws.cell(row=row, column=1, value=text).font = SECTION_FONT
    return row + 1


def rows(ws, row, data, example=True):
    """Write data rows (example rows are shaded). Returns next free row."""
    for r in data:
        for i, v in enumerate(r, start=1):
            c = ws.cell(row=row, column=i, value=v)
            c.border = BOX
            if example:
                c.fill = EX_FILL
        row += 1
    return row


def blank(ws, row, ncols, n=BLANK_ROWS):
    """Write n empty bordered rows for the reader. Returns next free row."""
    for _ in range(n):
        for i in range(1, ncols + 1):
            ws.cell(row=row, column=i).border = BOX
        row += 1
    return row


def widths(ws, values):
    for i, w in enumerate(values, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


# --------------------------------------------------------------------------
# server_planning.xlsx
# --------------------------------------------------------------------------
def server_planning():
    wb = Workbook()

    # Sheet 1: host hardware (one column for HT Lab, one for the reader)
    ws = wb.active
    ws.title = "Host"
    title(ws, "Host hardware specification",
          "Chapter 3. Grey column = HT Lab reference pve01 (example only). "
          "Fill in the 'Your host' column.")
    r = header(ws, 4, ["Item", "HT Lab pve01 (example)", "Your host", "Notes"])
    host = [
        ("Hostname / FQDN", "pve01 / pve01.htlab.internal", None,
         "Lower case, no spaces"),
        ("Management IP / prefix", "192.168.10.10/24", None,
         "Outside router DHCP pool"),
        ("Gateway / DNS", "192.168.10.1 / 192.168.10.1", None, ""),
        ("Platform type", "Used business workstation", None,
         "Workstation, mini PC, server, self-built"),
        ("CPU model", "6-8 core with VT-x or AMD-V", None,
         "Record exact model"),
        ("Physical cores", 6, None, "Used by Resources sheet"),
        ("Logical CPUs (threads)", 12, None, "Used by Resources sheet"),
        ("VT-x / AMD-V enabled?", "Yes", None, "lscpu | grep -i virtualization"),
        ("VT-d / AMD-Vi available?", "Yes (optional)", None,
         "Only needed for passthrough"),
        ("RAM installed (GB)", 32, None, "Used by Resources sheet"),
        ("RAM maximum / free slots", "Check manual", None, ""),
        ("ECC supported?", "Check platform", None, "Recommended, not required"),
        ("System disk", "500 GB NVMe (local, local-lvm)", None, ""),
        ("Data disks", "2 x 2 TB SATA HDD, CMR (ZFS mirror tank)", None,
         "Confirm CMR, not SMR"),
        ("NIC 1 (name / chipset / speed)", "eno1 / onboard / 1GbE", None,
         "Your interface name may differ"),
        ("NIC 2 (optional)", "eno2 / add-in / 1GbE", None, ""),
        ("Disk controller", "Motherboard SATA (no hardware RAID)", None,
         "HBA or onboard for ZFS"),
        ("UPS", "Line-interactive with USB", None, ""),
        ("Measured idle power (W)", 40, None, "Plug-in power meter"),
        ("Proxmox VE version", "9.3 (Debian 13 Trixie)", None, ""),
        ("Repository", "pve-no-subscription (enterprise disabled)", None,
         "Chapter 2 and Chapter 8"),
    ]
    rows(ws, r, host)
    for i in range(r, r + len(host)):
        ws.cell(row=i, column=3).fill = PatternFill(fill_type=None)
    widths(ws, [32, 42, 32, 36])

    # Sheet 2: resource worksheet with formulas
    ws = wb.create_sheet("Resources")
    title(ws, "Resource allocation worksheet",
          "Chapter 4, Table 4.8. Running guests only (templates do not run). "
          "Change host values in rows 5-8; totals recalculate.")
    ws["A4"] = "Host capacity"
    ws["A4"].font = SECTION_FONT
    params = [
        ("Host logical CPUs (threads)", 12),
        ("Host RAM (GB)", 32),
        ("Host reserve RAM (GB)", 2),
        ("ZFS ARC allowance (GB)", 4),
    ]
    for i, (k, v) in enumerate(params, start=5):
        ws.cell(row=i, column=1, value=k).border = BOX
        c = ws.cell(row=i, column=2, value=v)
        c.border = BOX
    r = header(ws, 10, ["ID", "Name", "Type", "vCPU", "RAM (GB)",
                        "Disk (GB)", "Notes"])
    r = section(ws, r, "HT Lab example guests")
    first = r
    guests = [
        (100, "vm-debian01", "VM", 2, 2, 32, "First Debian 13 VM"),
        (101, "vm-win11", "VM", 4, 8, 80, "Windows 11 Pro"),
        (110, "vm-docker01", "VM", 4, 6, 64, "Docker host"),
        (200, "ct-debian01", "LXC", 1, 0.5, 8, "First container"),
        (201, "ct-files01", "LXC", 2, 1, 8, "Plus mp0 data volume"),
        (202, "ct-db01", "LXC", 2, 2, 16, "PostgreSQL"),
        (203, "ct-wg01", "LXC", 1, 0.5, 4, "WireGuard"),
    ]
    r = rows(ws, r, guests)
    r = section(ws, r, "Your guests (replace or add rows)")
    r = blank(ws, r, 7)
    last = r - 1
    r += 1
    calc = [
        ("Total vCPU", f"=SUM(D{first}:D{last})"),
        ("vCPU per thread", f"=ROUND(B{r}/B5,2)"),
        ("Total guest RAM (GB)", f"=SUM(E{first}:E{last})"),
        ("Planned RAM incl. host + ARC (GB)", f"=B{r + 2}+B7+B8"),
        ("RAM headroom (GB)", f"=B6-B{r + 3}"),
        ("RAM headroom (%)", f"=ROUND(B{r + 4}/B6*100,1)"),
        ("Total guest disk (GB)", f"=SUM(F{first}:F{last})"),
        ("Status", f'=IF(B{r + 5}>=10,"OK (>=10% headroom)",'
                   f'"Review: under 10% headroom")'),
    ]
    for i, (k, f) in enumerate(calc):
        a = ws.cell(row=r + i, column=1, value=k)
        a.font = Font(bold=True)
        a.border = BOX
        ws.cell(row=r + i, column=2, value=f).border = BOX
    widths(ws, [34, 18, 8, 8, 10, 10, 28])

    # Sheet 3: electricity cost
    ws = wb.create_sheet("Power")
    title(ws, "Electricity cost calculator",
          "Chapter 3, Section 3.11. Cost = W x 24 x 365 / 1000 x unit price. "
          "Unit price below is an ASSUMPTION - replace with your own tariff.")
    ws["A4"] = "Unit price (GBP per kWh) - ASSUMPTION, edit me"
    ws["A4"].font = Font(bold=True)
    ws["B4"] = 0.26
    ws["B4"].border = BOX
    r = header(ws, 6, ["Machine", "Average power (W)", "kWh per year",
                       "Annual cost (GBP)"])
    examples = [
        ("Mini PC (illustrative)", 15),
        ("Business workstation pve01 (illustrative)", 40),
        ("Older rack server (illustrative)", 150),
        ("Three old desktops at 60 W (illustrative)", 180),
    ]
    for name, w in examples:
        ws.cell(row=r, column=1, value=name)
        ws.cell(row=r, column=2, value=w)
        ws.cell(row=r, column=3, value=f"=B{r}*24*365/1000")
        ws.cell(row=r, column=4, value=f"=ROUND(C{r}*$B$4,2)")
        for c in range(1, 5):
            ws.cell(row=r, column=c).fill = EX_FILL
            ws.cell(row=r, column=c).border = BOX
        r += 1
    r = section(ws, r, "Your machines")
    for _ in range(8):
        ws.cell(row=r, column=3, value=f'=IF(B{r}="","",B{r}*24*365/1000)')
        ws.cell(row=r, column=4,
                value=f'=IF(B{r}="","",ROUND(C{r}*$B$4,2))')
        for c in range(1, 5):
            ws.cell(row=r, column=c).border = BOX
        r += 1
    widths(ws, [46, 18, 14, 18])

    # Sheet 4: decisions log
    ws = wb.create_sheet("Decisions")
    title(ws, "Design decisions and change log",
          "Record each decision or change with the date and reason. "
          "Never record passwords here.")
    r = header(ws, 4, ["Date", "Decision / change", "Reason", "Chapter"])
    r = rows(ws, r, [
        ("2026-12-04", "Proxmox VE 9.3 on pve01", "Current release", "Ch 2"),
        ("2026-12-04", "Use pve-no-subscription; disable enterprise",
         "Lab use, no subscription", "Ch 2, 8"),
        ("2026-12-04", "PBS on separate machine pbs01 where practical",
         "Backups off the host", "Ch 2, 32"),
        ("2026-12-04", "Static IPs outside DHCP pool .150-.199",
         "Avoid conflicts", "Ch 4"),
    ])
    blank(ws, r, 4)
    widths(ws, [12, 46, 34, 10])

    wb.save(OUT / "server_planning.xlsx")


# --------------------------------------------------------------------------
# vm_inventory.xlsx
# --------------------------------------------------------------------------
def vm_inventory():
    wb = Workbook()
    ws = wb.active
    ws.title = "Inventory"
    title(ws, "Guest inventory (VMs, containers, templates)",
          "Chapter 4, Tables 4.4 and 4.5. VMs 100-199 (avoid 150-199 on the "
          "flat LAN), CTs 200-299, templates 9000+, restore tests 9100+.")
    cols = ["ID", "Name", "Type", "IP address", "vCPU", "RAM (GB)",
            "Disk (GB)", "Storage", "OS / template", "Purpose", "Chapter",
            "Backup", "Notes"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example")
    daily = "Daily pbs01-store1"
    r = rows(ws, r, [
        (100, "vm-debian01", "VM", "192.168.10.100", 2, 2, 32, "local-lvm",
         "Debian 13", "First Debian VM", "13", daily, ""),
        (101, "vm-win11", "VM", "192.168.10.101", 4, 8, 80, "local-lvm",
         "Windows 11 Pro", "Windows VM", "14", daily, ""),
        (110, "vm-docker01", "VM", "192.168.10.110", 4, 6, 64, "local-lvm",
         "Debian 13", "Docker: website, Traefik, Uptime Kuma", "25-27, 29",
         daily, "Router forwards 80/443 here"),
        (200, "ct-debian01", "LXC (unpriv.)", "192.168.10.200", 1, 0.5, 8,
         "local-lvm", "debian-13-standard", "First container", "17", daily,
         ""),
        (201, "ct-files01", "LXC (unpriv.)", "192.168.10.201", 2, 1, 8,
         "local-lvm + mp0 tank-zfs", "debian-13-standard",
         "Samba, /srv/samba/shared", "18, 24",
         daily + "; weekly nas-nfs", "mp0 sized in Ch 18"),
        (202, "ct-db01", "LXC (unpriv.)", "192.168.10.202", 2, 2, 16,
         "local-lvm", "debian-13-standard", "PostgreSQL htapp / htapp_user",
         "28", daily + "; weekly nas-nfs", "pg_dump 00:30"),
        (203, "ct-wg01", "LXC (unpriv.)", "192.168.10.203", 1, 0.5, 4,
         "local-lvm", "debian-13-standard", "WireGuard wg0 10.10.10.1",
         "23", daily, "UDP 51820 forwarded here"),
        (9000, "tpl-debian13", "VM template", "-", 2, 2, 32, "local-lvm",
         "Debian 13 cloud-init", "Reusable template", "15", "Not running",
         "Excluded from RAM totals"),
    ])
    r = section(ws, r, "Your guests")
    end = blank(ws, r, len(cols), 20)
    dv = DataValidation(type="list",
                        formula1='"VM,LXC (unpriv.),LXC (priv.),VM template"',
                        allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(f"C{r}:C{end - 1}")
    widths(ws, [7, 15, 14, 16, 6, 9, 9, 22, 20, 32, 10, 30, 26])
    ws.freeze_panes = "C5"

    ws = wb.create_sheet("ID scheme")
    title(ws, "Guest ID and naming scheme", "Chapter 4, Section 4.7.")
    r = header(ws, 4, ["Range / rule", "Meaning", "Example"])
    rows(ws, r, [
        ("100-149", "Virtual machines on the flat LAN (IP last octet = ID)",
         "110 -> 192.168.10.110"),
        ("150-199", "Avoid on flat LAN: matching IPs are in the DHCP pool",
         "-"),
        ("200-299", "LXC containers (IP last octet = ID)",
         "202 -> 192.168.10.202"),
        ("9000+", "Templates", "9000 tpl-debian13"),
        ("9100+", "Restore-test copies on vmbr1", "201 restored as 9201"),
        ("Name prefix", "vm-, ct-, tpl- + role + two digits, lower case",
         "ct-files01"),
    ])
    widths(ws, [16, 56, 26])

    wb.save(OUT / "vm_inventory.xlsx")


# --------------------------------------------------------------------------
# ip_allocation.xlsx
# --------------------------------------------------------------------------
def ip_allocation():
    wb = Workbook()
    ws = wb.active
    ws.title = "Ranges"
    title(ws, "IP allocation plan - 192.168.10.0/24",
          "Chapter 4, Table 4.2. Gateway and DNS 192.168.10.1. "
          "Translate consistently if your LAN uses another subnet.")
    cols = ["From", "To", "Purpose", "Assigned by", "Notes"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example")
    r = rows(ws, r, [
        ("192.168.10.1", "192.168.10.9", "Network infrastructure", "Static",
         "router .1, switch01 .2, pve-old .9 (temporary)"),
        ("192.168.10.10", "192.168.10.19", "Proxmox VE and PBS hosts",
         "Static", "pve01 .10, pve02 .11, pbs01 .12, pve03 .13"),
        ("192.168.10.20", "192.168.10.49", "Storage / infrastructure",
         "Static", "nas01 .20"),
        ("192.168.10.100", "192.168.10.149", "Virtual machines", "Static",
         "Last octet = VM ID"),
        ("192.168.10.150", "192.168.10.199", "Router DHCP pool", "DHCP",
         "admin-pc and client devices"),
        ("192.168.10.200", "192.168.10.249", "LXC containers", "Static",
         "Last octet = CT ID"),
    ])
    r = section(ws, r, "Your ranges")
    blank(ws, r, len(cols), 10)
    widths(ws, [18, 18, 28, 12, 46])

    ws = wb.create_sheet("Addresses")
    title(ws, "Per-device address register",
          "One row per host, device or guest. Ping-check an address before "
          "assigning it.")
    cols = ["Hostname", "FQDN", "IP address", "Type", "Assigned by",
            "Proxmox ID", "Notes"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example")
    d = "htlab.internal"
    r = rows(ws, r, [
        ("router", f"router.{d}", "192.168.10.1", "Router", "Static", "",
         "Gateway, DNS, DHCP .150-.199; public 203.0.113.10"),
        ("switch01", "-", "192.168.10.2", "Switch", "Static", "",
         "Managed switch from Ch 21"),
        ("pve-old", "-", "192.168.10.9", "Old PVE 8.4 host", "Static", "",
         "Migration source, Ch 33-34 only"),
        ("pve01", f"pve01.{d}", "192.168.10.10", "Proxmox VE", "Static", "",
         "vmbr0 on eno1; web UI :8006 LAN/VPN only"),
        ("pve02", f"pve02.{d}", "192.168.10.11", "Proxmox VE (optional)",
         "Static", "", "Parts 7 and 9"),
        ("pbs01", f"pbs01.{d}", "192.168.10.12", "Proxmox Backup Server",
         "Static", "", "Datastore store1"),
        ("pve03", f"pve03.{d}", "192.168.10.13", "Proxmox VE / QDevice",
         "Static", "", "Optional, Ch 41-43"),
        ("nas01", f"nas01.{d}", "192.168.10.20", "NAS", "Static", "",
         "NFS /srv/nfs/proxmox, SMB //nas01/proxmox"),
        ("admin-pc", "-", "DHCP", "Workstation", "DHCP", "", ""),
        ("vm-debian01", f"vm-debian01.{d}", "192.168.10.100", "VM", "Static",
         100, ""),
        ("vm-win11", f"vm-win11.{d}", "192.168.10.101", "VM", "Static", 101,
         ""),
        ("vm-docker01", f"vm-docker01.{d}", "192.168.10.110", "VM", "Static",
         110, "Traefik 80/443"),
        ("ct-debian01", f"ct-debian01.{d}", "192.168.10.200", "LXC",
         "Static", 200, ""),
        ("ct-files01", f"ct-files01.{d}", "192.168.10.201", "LXC", "Static",
         201, "Samba"),
        ("ct-db01", f"ct-db01.{d}", "192.168.10.202", "LXC", "Static", 202,
         "PostgreSQL"),
        ("ct-wg01", f"ct-wg01.{d}", "192.168.10.203", "LXC", "Static", 203,
         "WireGuard UDP 51820"),
    ])
    r = section(ws, r, "Your devices and guests")
    blank(ws, r, len(cols), 20)
    widths(ws, [14, 28, 16, 22, 12, 11, 44])

    ws = wb.create_sheet("Other networks")
    title(ws, "Other networks", "Chapter 4, Table 4.3 and Section 4.6.")
    cols = ["Network", "Subnet", "Gateway", "Purpose", "Chapter"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example")
    r = rows(ws, r, [
        ("vmbr1 isolated bridge", "10.99.0.0/24", "none",
         "Experiments, restore tests", "20"),
        ("WireGuard wg0", "10.10.10.0/24", "10.10.10.1 (ct-wg01)",
         "Laptop .2, phone .3; split tunnel", "23"),
        ("Cluster / corosync (eno2)", "10.0.0.0/24", "none",
         "pve01 .10, pve02 .11, pve03 .13", "41"),
        ("VLAN 10 MGMT", "192.168.10.0/24", "192.168.10.1",
         "Hosts, PBS, switch, admin", "21"),
        ("VLAN 20 SERVERS", "192.168.20.0/24", "192.168.20.1",
         "Production guests", "21"),
        ("VLAN 30 GUEST", "192.168.30.0/24", "192.168.30.1",
         "Untrusted / test VMs", "21"),
        ("VLAN 40 STORAGE", "192.168.40.0/24", "none", "NFS/iSCSI", "21"),
        ("VLAN 50 BACKUP", "192.168.50.0/24", "none", "PBS traffic", "21"),
        ("VLAN 60 DMZ", "192.168.60.0/24", "192.168.60.1",
         "Internet-facing reverse proxy", "21"),
    ])
    r = section(ws, r, "Your networks")
    blank(ws, r, len(cols), 8)
    widths(ws, [26, 18, 22, 36, 9])

    ws = wb.create_sheet("My LAN")
    title(ws, "Your existing network facts and translation",
          "Record what your router uses today before installing Proxmox VE.")
    r = header(ws, 4, ["Item", "HT Lab value", "Your value"])
    rows(ws, r, [
        ("Subnet", "192.168.10.0/24", ""),
        ("Router / gateway", "192.168.10.1", ""),
        ("DNS server(s)", "192.168.10.1 (upstream e.g. 1.1.1.1, 9.9.9.9)",
         ""),
        ("DHCP pool", "192.168.10.150-192.168.10.199", ""),
        ("Internal domain", "htlab.internal", ""),
        ("Public IP (documentation example)", "203.0.113.10", ""),
        ("Translation rule", "none", "e.g. 192.168.10.x -> 192.168.1.x"),
    ])
    widths(ws, [34, 44, 34])

    wb.save(OUT / "ip_allocation.xlsx")


# --------------------------------------------------------------------------
# storage_planning.xlsx
# --------------------------------------------------------------------------
def storage_planning():
    wb = Workbook()
    ws = wb.active
    ws.title = "Disks"
    title(ws, "Physical disks",
          "Chapter 3 and 4. For HDDs used in ZFS, confirm CMR (not SMR). "
          "For SSDs, record endurance and power-loss protection (PLP).")
    cols = ["Host", "Device (example)", "Type", "Capacity (GB)", "CMR/SMR",
            "PLP / endurance", "Planned use"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example (device names illustrative)")
    r = rows(ws, r, [
        ("pve01", "nvme0n1", "NVMe SSD", 500, "n/a",
         "Check TBW; consumer OK for lab", "Proxmox VE, local, local-lvm"),
        ("pve01", "sda", "SATA HDD", 2000, "CMR", "n/a", "ZFS mirror tank"),
        ("pve01", "sdb", "SATA HDD", 2000, "CMR", "n/a",
         "ZFS mirror tank (LVM-thin practice first in Ch 10)"),
        ("pve01", "sdc", "SATA HDD", 1000, "Either (not for ZFS if SMR)",
         "n/a", "data-hdd ext4 directory (Ch 10)"),
    ])
    r = section(ws, r, "Your disks")
    blank(ws, r, len(cols), 10)
    widths(ws, [10, 18, 12, 14, 10, 30, 44])

    ws = wb.create_sheet("Storage")
    title(ws, "Proxmox storage IDs and capacity check",
          "Chapter 4, Table 4.6. Provisioned GB = sum of disks you plan to "
          "place there. Keep free % at or above 20.")
    cols = ["Storage ID", "Type / backing", "Content", "Usable (GB)",
            "Provisioned (GB)", "Free (GB)", "Free %", "Chapter"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example (usable sizes are planning estimates)")
    data = [
        ("local", "Directory /var/lib/vz", "ISO, CT templates, early backups",
         None, None, "6"),
        ("local-lvm", "LVM-thin pve/data", "VM disks, CT volumes", 380,
         244, "6"),
        ("data-hdd", "Directory /mnt/data-hdd (ext4, 1 TB sdc)",
         "Backups, ISO", 900, None, "10"),
        ("tank-zfs", "ZFS pool tank (mirror 2 x 2 TB)",
         "VM disks, CT volumes", 1800, None, "11"),
        ("nas-nfs", "NFS nas01:/srv/nfs/proxmox", "Backups, ISO", None, None,
         "12"),
        ("nas-smb", "SMB //nas01/proxmox", "Backups, ISO", None, None, "12"),
        ("pbs01-store1", "PBS pbs01 datastore store1", "Backups", None, None,
         "32"),
    ]
    for sid, typ, content, usable, prov, ch in data:
        vals = [sid, typ, content, usable, prov,
                f'=IF(D{r}="","",D{r}-N(E{r}))',
                f'=IF(D{r}="","",ROUND(F{r}/D{r}*100,1))', ch]
        for i, v in enumerate(vals, start=1):
            c = ws.cell(row=r, column=i, value=v)
            c.fill = EX_FILL
            c.border = BOX
        r += 1
    r = section(ws, r, "Your storage")
    for _ in range(10):
        ws.cell(row=r, column=6, value=f'=IF(D{r}="","",D{r}-N(E{r}))')
        ws.cell(row=r, column=7,
                value=f'=IF(D{r}="","",ROUND(F{r}/D{r}*100,1))')
        for i in range(1, len(cols) + 1):
            ws.cell(row=r, column=i).border = BOX
        r += 1
    r += 1
    ws.cell(row=r, column=1, value="Note").font = Font(bold=True)
    ws.cell(row=r, column=2, value=(
        "local-lvm usable 380 GB is an illustrative estimate for a 500 GB "
        "NVMe after root and swap; read the real size after installation "
        "(Ch 6/10). 244 GB = all HT Lab guest disks incl. template 9000. "
        "tank 1800 GB is approximate usable space of a 2 x 2 TB mirror."))
    widths(ws, [14, 32, 32, 12, 15, 11, 9, 9])

    ws = wb.create_sheet("Backups")
    title(ws, "Backup plan (3-2-1)",
          "Chapter 4, Table 4.7; implemented in Chapters 30-32.")
    cols = ["Copy", "Schedule", "Guests", "Target", "Mode / compression",
            "Retention", "Restore test"]
    r = header(ws, 4, cols)
    r = section(ws, r, "HT Lab example")
    r = rows(ws, r, [
        ("1", "Daily 01:00", "All", "pbs01-store1", "Snapshot",
         "keep-daily 7, keep-weekly 4, keep-monthly 6",
         "Monthly to 9xxx on vmbr1"),
        ("2", "Sunday 03:00", "201, 202", "nas-nfs", "vzdump, zstd",
         "keep-last 4", "Include in monthly test"),
        ("3", "Sync job", "All (PBS datastore)",
         "Off-site PBS or encrypted copy", "Sync", "As policy", "As policy"),
        ("DB", "Daily 00:30", "202 (htapp)", "/var/backups/postgresql",
         "pg_dump", "As policy", "With copy 1 test"),
    ])
    r = section(ws, r, "Your backup plan")
    blank(ws, r, len(cols), 8)
    widths(ws, [7, 14, 18, 30, 18, 40, 24])

    wb.save(OUT / "storage_planning.xlsx")


if __name__ == "__main__":
    server_planning()
    vm_inventory()
    ip_allocation()
    storage_planning()
    print("Wrote server_planning.xlsx, vm_inventory.xlsx, ip_allocation.xlsx, "
          "storage_planning.xlsx to", OUT)
