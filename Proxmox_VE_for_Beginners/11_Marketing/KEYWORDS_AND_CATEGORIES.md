# KDP Keywords and Categories

Basis: `01_Market_Research/MARKET_RESEARCH_REPORT.md` §9. **No search-volume data was available** (Google Trends and Amazon autocomplete could not be accessed on 2026-12-04); choices are based on competitor title usage, community discussion and gaps.

KDP rules to respect (verify current wording in KDP Help "Make your book more discoverable with keywords"): up to 7 keyword slots; avoid other authors' names, other book titles, trademarks used misleadingly, "free", "bestseller", time-sensitive claims ("new", "on sale"), and words already in the title/subtitle add little value. — **Assumption** (KDP keyword guidance not re-read in this session).

## 1. The seven keyword slots

Title and subtitle already contain: *Proxmox VE, beginners, virtualisation, server, backups, containers, remote access*. Slots therefore target adjacent phrases.

| Slot | Keyword phrase | Rationale |
|---|---|---|
| 1 | proxmox ve 9 home lab guide | Version currency + "home lab" (most common competitor framing) |
| 2 | homelab self-hosting home server build | Self-hosting/home-server audience (r/homelab, r/selfhosted) |
| 3 | vmware alternative esxi migration | Broadcom/VMware context; few beginner titles target it |
| 4 | lxc containers docker virtual machines kvm | Core technologies readers search for |
| 5 | proxmox backup server restore disaster recovery | Strong forum pain point; under-used in competitor titles |
| 6 | zfs storage networking vlan firewall | Storage/networking pain points |
| 7 | wireguard vpn traefik reverse proxy virtualization | Remote access + services; US spelling "virtualization" (title uses UK spelling) |

Note: "Proxmox" is a trademark of Proxmox Server Solutions GmbH; using it descriptively for a book about the product is standard practice, but avoid implying endorsement (Assumption — not legal advice).

## 2. Amazon browse categories (choose up to 3 in KDP)

Amazon's category names change and differ between .com and .co.uk; select the closest available in KDP at upload (Assumption — category tree not inspected in this session):

1. Books › Computers & Technology › Operating Systems › Linux › Networking & System Administration
2. Books › Computers & Technology › Networking & Cloud Computing › Network Administration (or › Cloud Computing / Virtualization, where offered)
3. Books › Computers & Technology › Hardware & DIY › (Personal Computers / Hardware) — for home-server/home-lab readers

Alternative: Computers & Technology › Certification › (only if a certification angle is added — not recommended now).

## 3. BISAC subject codes (for ISBN registration / Expanded Distribution)

Codes from the BISAC Computers (COM) list — verify against the current BISG list before submission (Assumption — list not accessed this session):

| Priority | Code | Heading |
|---|---|---|
| Primary | COM046030 | COMPUTERS / Operating Systems / Linux |
| Secondary | COM043000 | COMPUTERS / Networking / General |
| Tertiary | COM088000 | COMPUTERS / System Administration / General |
| Alternative | COM046100 | COMPUTERS / Operating Systems / Virtualization (if present in current list) |

## 4. Other metadata

- **Language:** English (UK spelling — mention "British English" nowhere in title; optional in description).
- **Reading level / audience:** Adult; beginner.
- **Edition:** First Edition; add "Covers Proxmox VE 9.3" in the description, not the title field (avoid date-stamped titles).
- **Series (optional):** HTREASURE Practical IT Series — only if HTREASURE plans further titles (Assumption).
