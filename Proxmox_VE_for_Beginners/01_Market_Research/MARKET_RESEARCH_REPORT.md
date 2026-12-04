# Market Research Report — *Proxmox VE for Beginners* (HTREASURE LTD, First Edition)

**Prepared:** 4 December 2026 · **Scope:** Amazon UK/US competitive landscape, reader pain points, VMware/Broadcom context, keywords, pricing and KDP economics for a 7 × 10 in paperback (~330 pages planned).

## 0. How to read this report (method and limitations)

Every fact carries one of three labels:

- **Verified (source)** — stated by the cited source. Unless marked *[direct]*, the source page was read **through web-search result extracts**, not opened in full (see limitation below).
- **Estimate** — arithmetic or judgement derived from verified figures; the working is shown.
- **Assumption** — a working premise that has not been verified and must be checked before use.

**Important limitations (data that could NOT be obtained):**

1. **Direct page fetching was blocked in this research environment.** Attempts to open `pve.proxmox.com`, `proxmox.com`, `forum.proxmox.com`, `www.amazon.co.uk` and `trends.google.com` all failed with DNS/network-policy errors (4 Dec 2026). All evidence therefore comes from web-search results and their extracts. Before print, someone with ordinary browser access must re-check the items marked ⚑.
2. **Amazon prices, star ratings, review counts and Best Sellers Rank** could not be read directly. Where a price or rating appears below it came from a search extract of the Amazon listing or from another retailer; most listings returned **no** price or rating.
3. **Amazon review text** (and therefore "recurring review complaints") could not be harvested at scale. Only a handful of review statements surfaced in search extracts; they are reported as such, not as a representative sample.
4. **Google Trends** could not be observed. No search-volume figures are given anywhere in this report; keyword evidence is qualitative.
5. **YouTube view counts** appear only where a search extract showed them; they are approximate and dated.

All access dates: **2026-12-04** unless stated.

---

## 1. Executive summary

- **Version facts.** Proxmox VE **9.3** was released on **25 November 2026** (Verified: Proxmox training page and press release, via search extracts ⚑). It is reported as based on Debian 13.8 with Linux kernel 7.0 default (7.3 opt-in), QEMU 11.1, LXC 7.0, OpenZFS 2.4 (Verified: Linuxiac; Proxmox forum announcement via extracts ⚑). **Proxmox VE 8 reached end of life in August 2026** (Verified: Proxmox 9.0 announcement — "8.4 receives security updates until August 2026"; third-party lifecycle sites give 31 August 2026 ⚑). The latest **Proxmox Backup Server** release found is **4.2 (29 April 2026)**; no 4.3 announcement was found (Verified: Proxmox press release, Help Net Security, Linuxiac).
- **Market is crowded at the low end, empty at the high-quality end.** At least **27 Proxmox-specific titles** were identified (table §3). Traditional publishers' Proxmox books are old: Packt's *Mastering Proxmox* 3rd edition (Nov 2017, PVE 5.0) is the newest traditionally published Proxmox title found. Since mid-2025 there has been a surge of self-published PVE 8/9 titles, several from serial authors releasing many titles a year, mostly with **zero or very few public ratings** (Verified: Goodreads/ThriftBooks/Amazon extracts).
- **Direct title collision.** At least three existing titles begin "Proxmox VE for Beginners" (Ryan J. Mercer, Aug 2026; Ruben Curtis "2026–2027", Sep 2026; Bax Wintringham). Our subtitle and the HT Lab concept must carry the differentiation (§8, §11).
- **Demand signals are strong and verified qualitatively:** Proxmox states an installed base of **over 2.3 million active Proxmox VE servers** (Sept 2026), launched 24/7 support and a North American subsidiary (Verified: Proxmox press release via Starline/Virtualization Howto extracts ⚑). Broadcom's VMware changes (end of perpetual licences, subscription bundles, Essentials Plus withdrawn) and high-profile UK news (Tesco's planned VMware→Proxmox edge migration, 2026) keep "VMware alternative" in the news. r/Proxmox has roughly **203k–216k** members, r/homelab ~**1.1M** (Verified: The Hive Index tracker, not official Reddit counts).
- **Reader pain points are consistent** across forum.proxmox.com and Reddit: networking lock-outs (wrong IP/gateway, losing access to port 8006), storage choices (ZFS vs LVM-thin, consumer SSD wear), unprivileged LXC permission/UID mapping with SMB/NFS, Docker in LXC vs VM, enterprise-repository 401 errors, backup/restore failures and full datastores, VMware import (VirtIO drivers), and safe remote access (do not expose 8006; WireGuard/Tailscale). Every one maps to a planned chapter (§6).
- **Positioning.** The book's single progressive lab (HT Lab), British English, PVE 9.3 currency, honest "lab vs production" framing, explicit restore testing and VMware-migration chapter are genuine gaps relative to the visible competition.
- **Pricing recommendation (B&W interior):** **£24.99 (UK) / $29.99 (US)** paperback; Kindle **£9.99 / $9.99** (§10). At 330 pages on 7 × 10 in, estimated printing cost is **£4.81 / $6.61**, giving estimated royalties of **£10.18 / $11.38** per Amazon sale. **Colour interior is not recommended** at this size (premium colour printing ≈ £20.58 / $27.40 per copy).
- **Biggest risk:** the TOC plans **≈205,000 words**, which at the TOC's own 330 words/page is **≈620 pages, not 330** (Estimate). That changes gutter margin, spine width, cost and price, and rules out *standard colour* (max 600 pages at 7 × 10). See §12.

---

## 2. Proxmox product facts (for the book and the marketing copy)

| Fact | Value | Label / source |
|---|---|---|
| Proxmox VE current release | 9.3, released 25 Nov 2026 | Verified — Proxmox "What's new in Proxmox VE 9.3" training page; Proxmox press release; Virtualization Howto (Nov 2026) ⚑ |
| PVE 9.3 components | Debian 13.8 base; kernel 7.0 default, 7.3 opt-in; QEMU 11.1; LXC 7.0; ZFS 2.4 | Verified — Linuxiac; Proxmox forum announcement (extracts) ⚑ |
| PVE 9.3 headline features | Centralised multipath/SAN management; LVM snapshots as volume chains on thick LVM; persistent guest identity across migration/backup/restore; filterable System Log, API Access Log, APT History; VRF for Simple SDN zones | Verified — Proxmox press release; Linuxiac (extracts) ⚑ |
| PVE 9.2 | 21 May 2026; Debian 13.5; kernel 7.0; QEMU 11.0; Dynamic Load Balancer; WireGuard as an SDN fabric protocol; Ceph Tentacle 20.2.1 default | Verified — Proxmox press release (extract) |
| PVE 9.1 | 19 Nov 2025; OCI images usable as LXC templates (tech preview) | Verified — heise, Linuxiac, Virtualization Howto |
| PVE 9.0 | 5 Aug 2025; Debian 13 "Trixie" | Verified — Proxmox press release; heise; LWN |
| PVE 8 end of life | August 2026 (third parties: 31 Aug 2026); no extended support | Verified — Proxmox 9.0 announcement ("8.4 … security updates until August 2026"); Virtualization Howto (Aug 2026); endoflife.ai ⚑ |
| Proxmox Backup Server | 4.2, released 29 Apr 2026 (Debian 13.4, kernel 7.0, ZFS 2.4; S3 datastore support; encrypted push sync) — no 4.3 found | Verified — Proxmox press release; Help Net Security (30 Apr 2026); Linuxiac; heise |
| PBS 3.4 support | Security fixes until Aug 2026 | Verified — Proxmox PBS 4.2 announcement (extract) |
| Installed base | "over 2.3 million active Proxmox VE servers worldwide" | Verified — Proxmox 24/7 support/North America press release (Sept 2026) via Starline, Virtualization Howto ⚑ |
| 24/7 enterprise support; Proxmox North America (Kingston, Ontario) | Announced Sept 2026, effective 19 Oct 2026 | Verified — same press release (extract) ⚑ |
| Company | Proxmox Server Solutions GmbH, Vienna; 20th anniversary in 2025 | Verified — PVE 9.0 press release |

⚑ = confirm on proxmox.com / pve.proxmox.com before print (direct fetch blocked).

---

## 3. Competitor landscape — Proxmox-specific books

Prices and ratings shown only where publicly visible in a source. "—" = not obtainable.

| # | Title (abridged) | Author | Publisher | Pub. date | PVE version | Format / pages | Price seen | Rating / reviews | Source |
|---|---|---|---|---|---|---|---|---|---|
| 1 | *Mastering Proxmox*, 3rd ed. | Wasim Ahmed | Packt | Nov 2017 | 5.0 | Print/ebook, 494 pp | — | — | Verified — O'Reilly listing; ECU library catalogue; bookshop.org |
| 2 | *Mastering Proxmox* (1st/2nd eds) | Wasim Ahmed | Packt | 2014 / 2016 | 3.x/4.x | — | — | — | Verified — Packt/reference-global listings |
| 3 | *Proxmox Cookbook* | Wasim Ahmed | Packt | 2015 | 3.4-era | Print/ebook | — | Mixed; one 1-star calls it "completely outdated" | Verified — Amazon.com review page extract |
| 4 | *Learning Proxmox VE* | Rik Goldman | Packt | Mar 2016 | 4.x | Print/ebook | — | — | Verified — O'Reilly listing; Proxmox wiki Bibliography |
| 5 | *Proxmox VE 8 Practical Guide* (4th ed.) | Ralf-Peter Kleinert | Self-pub. | — | 8 | Paperback | $12.99 (DiscountMags); ~$25 "on Amazon" (resale ad) | Author revised after "negative reviews" re text size and depth | Verified — DiscountMags; Craigslist resale listing (weak source) |
| 6 | *Mastering Proxmox VE 8* | Akoley Aristide Bekroundjo | Self-pub. | 6 Apr 2025 | 8 | Paperback, 303 pp | — | 0 ratings (Goodreads) | Verified — Goodreads |
| 7 | *Proxmox VE 9 Mastery* | A. A. Bekroundjo | Leanpub | — | 9 | Ebook | $19.99 min / $34.99 suggested | — | Verified — Leanpub |
| 8 | *Mastering Proxmox VE 9 for Beginners* | Juno Darian | Self-pub. | 20 Sep 2025 | 9 | Paperback 292 pp (+ hardcover) | $20.00 | — | Verified — Amazon.com extract; Blackwell's |
| 9 | *The Proxmox Homelab Bible* | Juno Darian | Self-pub. | 2 Oct 2025 | 9 | Kindle/paperback | — | — | Verified — Amazon.com extract |
| 10 | *Proxmox VE 9 For Enterprises* | Juno Darian | Self-pub. | — | 9 | Paperback | — | — | Verified — ThriftBooks |
| 11 | *Getting Started with Proxmox VE 9* | Alira Vexel | Self-pub. | Sep 2025 | 9 | Paperback | — | 3.0/5 from 2 reviews | Verified — Amazon.com extract |
| 12 | *Proxmox VE 9 Practical Guide* | Kevin Drakov | Self-pub. | 5 Nov 2025 | 9 | Large-print paperback, 220 pp | CA$28.20 | — | Verified — Amazon.ca extract |
| 13 | *Proxmox VE 9 Simplified* | Zane Vertex | Self-pub. | — | 9 | Paperback/hardcover | — | — | Verified — Amazon.com; Books-A-Million |
| 14 | *Proxmox VE 9 Made Easy for Beginners & Professionals* | Lauren D. Sterling | Self-pub. (series) | 2026 ("just released") | 9 | Paperback | — | — | Verified — Amazon.com extract |
| 15 | *Proxmox VE 9 Homelab for Beginners* | Denver Geiger | Self-pub. | 2026 | 9 | Kindle + paperback | — | — | Verified — Amazon.com extract |
| 16 | *Proxmox Homelab: Build Your Own Cloud at Home* | Pan Upton | Self-pub. | 20 Jun 2026 | — | Kindle, 126 pp | — | — | Verified — Amazon.com extract |
| 17 | *Proxmox VE for Beginners 2026–2027* | Ruben Curtis | Self-pub. | 5 Sep 2026 | 9 | Kindle, 462 pp | — | — | Verified — Amazon.com extract |
| 18 | *Proxmox VE for Beginners* (Computer Programming Made Easy, Book 19) | Ryan J. Mercer | Self-pub. (series) | 10 Aug 2026 | 9 | Kindle | — | — | Verified — Amazon.com extract |
| 19 | *Proxmox VE for Intermediate Users* (Book 21) | Ryan J. Mercer | Self-pub. | 3 Sep 2026 | 9 | Kindle | — | — | Verified — Amazon.com extract |
| 20 | *The Modern Homelab with Proxmox VE 9* | Luca Veyron | Self-pub. | 6 Oct 2026 | 9 | Kindle | — | — | Verified — Amazon.com extract |
| 21 | *Your Proxmox Home Server* | Nova X Lab | Self-pub./Leanpub | 16 Jul 2026 | 9 | Kindle; Leanpub | Leanpub $18.99; book + config pack $24.99 | — | Verified — Amazon.com; Leanpub |
| 22 | *Proxmox VE for Absolute Beginners* | Reid Stark | Self-pub. | 24 Apr 2026 | 9 | Kindle | — | — | Verified — Amazon.com extract |
| 23 | *Proxmox VE 9 Practical Guide 2026* | Jordan Fielding | Self-pub. | 2026 | 9 | Paperback | — | No ratings (ThriftBooks) | Verified — ThriftBooks |
| 24 | *Operating Proxmox VE 9* | Calissa Corinne | Self-pub. | — | 9 | Paperback | — | — | Verified — ThriftBooks |
| 25 | *Proxmox VE for Beginners: Your Practical Entry Point…* | Bax Wintringham | Self-pub. | — | — | Paperback | — | No ratings | Verified — ThriftBooks |
| 26 | *Proxmox VE Mastery* / *Proxmox VE in Action* (PVE 8/9) | Hollis Denning | Self-pub. | 2025 | 8/9 | Paperback | — | 0 ratings | Verified — ThriftBooks |
| 27 | *Proxmox VE in Practice* (PVE 8.x) | Juno Darian | Self-pub. | 2025 | 8 | Paperback | — | 0 ratings | Verified — ThriftBooks |
| 28 | *Proxmox for Everyone* | Da Li | Self-pub. | 2025 | — | Paperback | — | No ratings | Verified — ThriftBooks; IberLibro |
| 29 | *AI-Powered Proxmox* | — | Self-pub. | Nov 2025 | — | — | — | 0 ratings | Verified — Goodreads |

**Observations**

- **Count:** 27+ distinct Proxmox-focused titles (counting Packt editions once). **Verified** (list above). The real number on Amazon is likely higher — **Assumption** (Amazon search could not be opened).
- **Freshness gap in traditional publishing:** no Packt/Apress/O'Reilly/No Starch Proxmox book newer than 2017 was found. **Verified** (absence in Packt catalogue and O'Reilly results; Proxmox wiki Bibliography still lists the 2016/2017 Packt titles).
- **Serial self-publishing:** Juno Darian (≥6 Proxmox/homelab titles 2025–26), Hollis Denning (≥4), Ryan J. Mercer (numbered series, ≥3 homelab/Proxmox titles in Aug–Sep 2026). **Verified** (listings). Whether these are AI-assisted is **not verified** and must not be claimed in marketing.
- **Social proof is thin across the category:** nearly every listing surfaced shows 0–2 ratings. **Verified for the listings seen**; category-wide **Assumption**.
- **Price anchors:** self-published PVE 9 paperbacks seen at **$20.00–CA$28.20**; ebooks on Leanpub **$18.99–$34.99**. **Verified** (few data points).

### 3.1 Adjacent books (VMware alternatives, home labs, self-hosting)

| Title | Author | Publisher | Date | Relevance | Source |
|---|---|---|---|---|---|
| *Navigating VMware Turmoil in the Broadcom Era* | Sumit Bhatia, Chetan Gabhane | Apress | Mar 2025 (8 Mar per retailers) | Strategy for leaving VMware; enterprise, not hands-on beginner | Verified — O'Reilly; Magers & Quinn; Numilog |
| *The Homelab Handbook* | Ricard Bejarano | O'Reilly | Listing shows Mar 2027 (forthcoming) | Upcoming traditionally published homelab book for beginners — **future direct competitor for "home lab" keywords** | Verified — O'Reilly listing; Google SRE Prodcast transcript |
| *The Homelab Almanac* | Michael Taggart | Lulu (self) | — | Homelab journey, purchase to DevOps | Verified — Lulu; Everand |
| *The Complete Homelab for Beginners* | Ryan J. Mercer | Self-pub. | 15 Aug 2026 | Proxmox + Docker + Pi-hole etc. | Verified — Amazon.com extract |
| *Homelab for Beginners* | Ruben Curtis | Self-pub. | — | Proxmox, Docker, TrueNAS | Verified — Amazon.com extract |
| *Mastering Self-Hosting for Homelabs* | Juno Darian | Self-pub. | 8 Jan 2026, 230 pp | Docker/Ansible self-hosting | Verified — Better Read |
| *Modern Linux Home Lab for Self-Hosters Behind CGNAT* | — | Leanpub | updated 29 Sep 2026 | Remote access behind CGNAT | Verified — Leanpub |
| *XCP-ng for Homelabs* (two titles) | Juno Darian; Hollis Denning | Self-pub. | 2025–26 | Competing hypervisor | Verified — ThriftBooks |
| *Self-hosting a Secure Home Lab* (workshop PDF) | Kim, Reed, Zeng | SCALE 23x, CC BY-NC-SA | Mar 2026 | Free competitor content | Verified — socallinuxexpo.org |
| Free 300+ page Proxmox e-book | community author | forum.proxmox.com | — | Free competitor content | Verified — forum.proxmox.com tag "proxmox-ebook" (extract) |

---

## 4. Review-complaint themes (what readers dislike)

Because Amazon review pages could not be opened, this section is **deliberately small and labelled**:

| Theme | Evidence | Label |
|---|---|---|
| **Outdated versions** — books describing old Proxmox releases | 1-star review of *Proxmox Cookbook*: nearly a decade old, "completely outdated", covers installing 3.4 | Verified — Amazon.com review page extract |
| **Too basic for anyone past beginner / unclear audience** | *Proxmox Cookbook* 3-star: not useful to existing users, helpful to beginners; Kleinert notes criticism that his book "wasn't suitable for advanced users" | Verified — Amazon extract; Craigslist resale listing quoting author note |
| **Readability / print quality (text size)** | Kleinert adjusted text size after negative reviews | Verified (weak secondary source) |
| **Tutorials assume prior knowledge** | Proxmox forum thread "What YouTube Proxmox series should I watch" — user says most jump into configuration and assume prior knowledge | Verified — forum.proxmox.com thread 169672 (extract) |
| **Thin, padded or AI-generated content in self-published tech books** | No direct review evidence found for Proxmox titles | **Assumption** — do not use in marketing; monitor once Amazon access is available |

Implication for the book: date-stamp the version (PVE 9.3), state the audience clearly (absolute beginner → confident small-business admin), use readable typography, and explain prerequisites in every chapter.

---

## 5. Reader pain points (forum.proxmox.com, Reddit r/Proxmox, r/homelab)

Paraphrased recurring themes, with example threads (all accessed 2026-12-04 via search extracts):

| # | Theme | What beginners struggle with | Example evidence |
|---|---|---|---|
| P1 | **Hardware choice** | Which cheap box (used Dell OptiPlex Micro, N100 mini PC), Realtek vs Intel NIC, RAM | dev.to "Best hardware for Proxmox VE in 2026"; Computing for Geeks; r/homelab "About to start my homelab" (2023, via mirror) |
| P2 | **Installation & disk layout** | Single-disk installs, ZFS vs ext4/LVM-thin at install time | forum thread "Did I do this wrong? Single disk installation with partition" (181150) |
| P3 | **Repositories / subscription** | `apt update` 401 Unauthorized from enterprise repo; confusion over subscription notice | forum threads 184772, 99144, 130605; Thomas-Krenn wiki "Failed to fetch enterprise.proxmox.com 401" |
| P4 | **Network lock-out** | Changing host IP/gateway, adding bridges, router changes → web GUI on 8006 unreachable | forum threads 170465 ("Can't access WebGUI on 8006 but SSH works"), 182223 ("Lost host connectivity after adding vmbr1"), 64474, 164078 |
| P5 | **Storage & ZFS** | Consumer SSD wear on ZFS, write amplification, ARC RAM use, RAIDZ vs mirror | forum threads "Proxmox is destroying my NVMEs", "Rapid SSD wear-out ZFS RAID1" (106158), "Filesystem choice for consumer SSD" (181212) |
| P6 | **Accidental destructive actions** | Removing local-lvm, firewall self-lock-out | Vormox blog "Common mistakes new Proxmox VE users make" |
| P7 | **LXC permissions** | Unprivileged containers, UID 0 → 100000 mapping, SMB/NFS bind mounts "permission denied" | forum "Tutorial: Unprivileged LXCs – Mount CIFS shares" (101795); "Understanding bind mount point permissions" (163617); "SMB share in LXC: permission denied on write" |
| P8 | **Docker: LXC or VM?** | Conflicting advice; docs recommend a VM for application containers; OCI-in-LXC (9.1) still tech preview | forum threads 134356, 135364, 134164; heise/Linuxiac on 9.1 OCI |
| P9 | **Backups & restores** | Restore failures from PBS, full datastores, NFS target hangs, offsite (S3/Wasabi) questions, not testing restores | forum threads 175439, 167170, 172516, 184325, 176247 |
| P10 | **Migration from VMware** | Import wizard; Windows "inaccessible boot device" (VirtIO drivers); ESXi 8 import errors | forum "New Import Wizard Available for Migrating VMware ESXi Based VMs"; "Migrating Win2022 VM from ESXi (boot fail)" (153709); 146246 |
| P11 | **Remote access & security** | Temptation to port-forward 8006; WireGuard handshake failures; Tailscale on host vs LXC; 2FA | forum "Setting up remote access to the GUI from outside the local network" (178149); "Tailscale on PVE host" (173568); Tailscale docs |
| P12 | **Clustering too early** | Building clusters before understanding storage/networking/backups; jumbo frames | Virtualization Howto "5 mistakes I made building my Proxmox cluster" (Mar 2026) |
| P13 | **Upgrades & EOL** | PVE 8 → 9 upgrade before Aug 2026 EOL; Ceph upgrade order | Virtualization Howto (Aug 2026); everywan blog; forum PVE 9.3 thread advice on Ceph Reef→Squid |
| P14 | **Where to learn / structured path** | "How did you learn Proxmox?"; "Where do I learn this?" | r/Proxmox thread 1h26ram (Nov 2024, via mirror); forum thread 152424 |

---

## 6. Pain points mapped to the book's chapters

| Pain point | Chapter(s) that answer it | Coverage note |
|---|---|---|
| P1 Hardware | Ch 3 Planning Your Server; Ch 4 Designing the HT Lab | Include NIC chipset and RAM guidance; avoid naming prices (volatile) |
| P2 Install & disk layout | Ch 5, Ch 6, Ch 10, Ch 11 | Decision table: single SSD vs mirror; ext4/LVM-thin vs ZFS |
| P3 Repositories / 401 | Ch 8 Post-installation; Ch 39 Updates | deb822 `.sources` on PVE 9; explain subscription honestly (no nag-removal hacks, per style guide) |
| P4 Network lock-out | Ch 19, Ch 20, Ch 40 | "Change IP safely" procedure + console recovery; `/etc/hosts` + interfaces |
| P5 Storage/ZFS wear | Ch 9, Ch 10, Ch 11, Ch 36 | Mirror vs RAIDZ, ARC sizing, SMART wear monitoring |
| P6 Destructive actions | Every chapter's `::: warning` boxes; Ch 40 | Already mandated by style guide — a selling point |
| P7 LXC permissions | Ch 16, Ch 17, Ch 18, Ch 24 | ct-files01 Samba with mp0 — directly addresses UID mapping |
| P8 Docker LXC vs VM | Ch 16, Ch 25 | HT Lab uses vm-docker01 (VM) — matches official recommendation; mention OCI tech preview |
| P9 Backups & restores | Ch 30, Ch 31, Ch 32 | Restore-test IDs 9100+ in HT Lab spec — a strong differentiator ("prove your backups work") |
| P10 VMware migration | Ch 33, Ch 34, Ch 35 | VirtIO driver sequence; import wizard |
| P11 Remote access | Ch 22, Ch 23, Ch 27, Ch 38 | WireGuard in ct-wg01; never expose 8006; 2FA |
| P12 Clustering too early | Ch 41–43 (placed late by design) | Book structure itself models the advice |
| P13 Upgrades & EOL | Ch 39 | 8→9 upgrade boxed as `::: version` |
| P14 Structured learning path | Whole book; Ch 46 projects; Ch 49 assessment; Ch 50 next steps | Core positioning |

---

## 7. VMware / Broadcom context (for Chapter 2, Chapter 35 and marketing)

| Point | Detail | Label / source |
|---|---|---|
| Perpetual licences ended | Broadcom moved VMware to subscription-only; end of new perpetual sales announced Dec 2023 | Verified — Broadcom "VMware by Broadcom business transformation"; The Register (12 Dec 2023); SoftwareOne FAQ |
| Product bundling; Essentials/Essentials Plus withdrawn | Essentials Plus no longer sold from April 2025 | Verified — Thomas-Krenn wiki; StarWind |
| Core minimums | 16-core-per-CPU minimum documented; a 72-core minimum reported from April 2025, with conflicting reports on whether it was reversed | Verified that sources **conflict** (Otava, StarWind, Vinchin). **Do not state a 72-core minimum as fact in the book** |
| Free ESXi | Withdrawn in 2024; free ESXi 8.0 Update 3e reinstated April 2025 (Broadcom KB 399823), aimed at home labs/testing | Verified — Broadcom KB; heise; The Register (14 Apr 2025) |
| Market reaction | Reports of organisations migrating some workloads to Proxmox, Hyper-V, Nutanix AHV; Gartner note estimating 18–48 months for large (2,000+ VM) migrations | Verified (secondary) — OpenSourceForU (Nov 2025); Vinchin; WebProNews |
| Broadcom's position | Broadcom EMEA CTO: 87% of top 10,000 customers signed VCF | Verified (secondary) — Slashdot/The Register summary, June 2025 |
| Veeam supports Proxmox | Official Proxmox support added 2024 | Verified — The Register (22 Jan 2024) |
| UK case: Tesco | Job advert indicates migrating Tesco's **edge** virtualisation from VMware to Proxmox; Tesco is in litigation with VMware/Broadcom over perpetual-licence support | Verified — The Register; Computing (2026); ITPro; The Stack. Scope beyond edge **unconfirmed** |
| Proxmox installed base | >2.3 million active PVE servers | Verified — Proxmox press release (Sept 2026) via extracts ⚑ |

**Editorial guidance:** present this neutrally ("licensing changes led many organisations to evaluate alternatives") and avoid adversarial language about Broadcom. Don't claim Proxmox is "replacing" VMware in general.

---

## 8. Gaps and positioning

**Gaps observed**

1. **No current, traditionally edited, comprehensive beginner book** — the newest publisher-edited title is from 2017 (PVE 5.0). (Verified, §3.)
2. **No British-English Proxmox book identified.** (Assumption — none surfaced; UK spelling not checkable from listings.)
3. **Few books visibly built around one continuous project.** Most titles promise "step by step" topic coverage; competitor subtitles list topics (Pi-hole, Home Assistant, TrueNAS, ZFS, clustering). A single progressive lab running through backup, restore-testing and migration is not advertised by any listing found. (Verified for subtitles/descriptions seen; full contents not inspected.)
4. **Backup *restore testing* and DR** are rarely headline features despite being a top forum pain point. (Verified for listings seen.)
5. **Small-business / school angle** (Ch 44–45) plus VMware migration (Ch 35) is absent from home-lab-only titles.
6. **Assessment material** (review questions, 75-MCQ final assessment, 20 guided projects) is unusual in this category — suits colleges/training providers. (Assumption — not checked in competitor interiors.)

**Positioning statement (draft)**

> The only beginner's guide that takes you from a spare computer to a documented, secured and *restore-tested* Proxmox VE 9.3 server, by building one realistic lab — HT Lab — chapter by chapter: file sharing, Docker, a website behind Traefik with HTTPS, PostgreSQL, WireGuard remote access, Proxmox Backup Server and migration from VMware.

("Only" must be removed unless verified at publication time — **Assumption**. Safer wording: "A beginner's guide built around one complete, realistic lab".)

---

## 9. Keyword research

No search-volume numbers could be observed (Google Trends and Amazon autocomplete were inaccessible). Evidence below is **qualitative** and taken from what competitors use in titles/subtitles and what communities discuss.

| Keyword / phrase | Evidence of interest (no volumes) | Competition signal | Use |
|---|---|---|---|
| Proxmox VE for beginners | ≥4 titles use exactly this phrase (Mercer, Curtis, Wintringham, Stark "absolute beginners") | **Very high** | Title (already) |
| Proxmox VE 9 guide | ≥10 titles include "Proxmox VE 9" | High | Subtitle/keywords: "Proxmox VE 9.3" adds currency |
| Proxmox home lab / homelab | Many titles; r/homelab ~1.1M members (Hive Index) | High | Keyword slot |
| Proxmox LXC containers | Frequent subtitle term; LXC permission threads common | Medium | Keyword slot |
| Proxmox backup and restore / Proxmox Backup Server | Many forum threads (P9); PBS 4.2 press coverage | **Lower in titles** | Keyword slot — opportunity |
| VMware alternatives / migrate from VMware | Heavy news coverage (Tesco, Broadcom); Apress book | Low among beginner titles | Keyword slot — opportunity |
| build your own server / home server | "Your Proxmox Home Server", "Home Server Setup Guide" | Medium | Keyword slot |
| self-hosting with Proxmox | r/selfhosted ~812k members (Hive Index); self-hosting titles | Medium | Keyword slot |
| Proxmox ZFS storage | Frequent forum topic (P5) | Medium | Backup keyword |
| WireGuard remote access home server | Forum P11; Leanpub CGNAT book | Low | Backup keyword |
| Docker on Proxmox / Traefik reverse proxy | Forum P8 | Low–medium | Description text |
| virtualisation (UK spelling) | Amazon UK shoppers may search either spelling | Unknown | Include both spellings across slots |

Secondary evidence of rising interest: Exploding Topics lists "Proxmox Virtual Environment" as a trending topic (time window unclear) and heise reports interest "increased rapidly" with the Broadcom takeover. **Verified (secondary), unquantified for our purposes.**

---

## 10. Pricing recommendation and KDP economics

### 10.1 KDP formulas used (see `KDP_PRINT_SPECS.md` for detail)

- **Royalty (Amazon marketplaces):** `royalty = rate × list price (ex-VAT) − printing cost`; rate = **60 %** if list price ≥ **$9.99 / £7.99** (else 50 %) — **Verified**, KDP Help "Paperback royalty" (G201834330), change effective 10 June 2025.
- **Expanded Distribution:** `royalty = 40 % × list price − printing cost` — **Verified**, KDP Help G201834330 (KDP worked example: $15 list, $5 print → $1.00 ED vs $4.00 Amazon).
- **Printing cost, 7 × 10 in = large trim** (wider than 6.12 in): `fixed + pages × per-page`.

| Interior | US (Amazon.com) | UK (Amazon.co.uk) | Label |
|---|---|---|---|
| Black ink (110–828 pp) | $1.00 + $0.017/page | £0.85 + £0.012/page | Verified (secondary: bookbloom.io, usabookstudios.com, cambric.pub, kdpbook.io — quoting KDP tables) ⚑ |
| Standard colour (72–600 pp) | $1.00 + $0.0402/page | £0.85 + £0.027/page | Verified (secondary: kdpbook.io, publishing.co.uk) ⚑ |
| Premium colour (42–828 pp) | $1.00 + $0.080/page | £0.85 + £0.0598/page | Verified (secondary: kdpbook.io, publishing.co.uk) ⚑ |

⚑ KDP's own printing-cost page (help topic G201834340) could not be opened; confirm in the KDP Bookshelf pricing calculator before setting prices.

### 10.2 Worked costs at 330 pages (Estimate — arithmetic on the above)

| Interior | US print cost | UK print cost | Spine width |
|---|---|---|---|
| Black ink, white paper | 1.00 + 330 × 0.017 = **$6.61** | 0.85 + 330 × 0.012 = **£4.81** | 330 × 0.002252 = **0.743 in (18.9 mm)** |
| Standard colour | 1.00 + 330 × 0.0402 = **$14.27** | 0.85 + 330 × 0.027 = **£9.76** | Not confirmed by KDP for standard colour (see specs file) |
| Premium colour | 1.00 + 330 × 0.080 = **$27.40** | 0.85 + 330 × 0.0598 = **£20.58** | 330 × 0.002347 = **0.775 in (19.7 mm)** |

### 10.3 Royalty per copy at candidate prices (Estimate)

| Interior | Marketplace | List price | 60 % of list | − print | **Royalty (Amazon)** | ED royalty (40 %) |
|---|---|---|---|---|---|---|
| B&W | US | $24.99 | 14.99 | 6.61 | **$8.38** | 10.00 − 6.61 = $3.39 |
| B&W | US | **$29.99** | 17.99 | 6.61 | **$11.38** | 12.00 − 6.61 = $5.39 |
| B&W | US | $34.99 | 20.99 | 6.61 | **$14.38** | 14.00 − 6.61 = $7.39 |
| B&W | UK | £22.99 | 13.79 | 4.81 | **£8.98** | 9.20 − 4.81 = £4.39 |
| B&W | UK | **£24.99** | 14.99 | 4.81 | **£10.18** | 10.00 − 4.81 = £5.19 |
| B&W | UK | £27.99 | 16.79 | 4.81 | **£11.98** | 11.20 − 4.81 = £6.39 |
| Std colour | US | $39.99 | 23.99 | 14.27 | **$9.73** | 16.00 − 14.27 = $1.73 |
| Std colour | UK | £32.99 | 19.79 | 9.76 | **£10.03** | 13.20 − 9.76 = £3.44 |
| Premium colour | US | $49.99 | 29.99 | 27.40 | **$2.59** | negative |
| Premium colour | UK | £39.99 | 23.99 | 20.58 | **£3.41** | negative |

Minimum list price (royalty ≥ 0): B&W $11.02 / £8.02; premium colour $45.67 / £34.31 (Estimate: print ÷ 0.6).

**UK VAT:** printed books are zero-rated in the UK, so the list price and royalty base are assumed equal — **Assumption**; KDP computes royalties on VAT-exclusive prices; confirm in the KDP pricing page for Amazon.co.uk.

### 10.4 Recommendation

- **Interior: black ink on white paper.** Screenshots of the Proxmox GUI reproduce acceptably in greyscale if captured at 300 DPI with adequate contrast (Assumption — test with a proof copy). Colour more than doubles print cost and pushes the list price above the visible competitor range ($20–CA$28).
- **Paperback: £24.99 / $29.99** (EUR marketplaces: €27.99 — Assumption, round-number parity). Rationale: above self-published PVE 9 titles ($20–28) to signal depth and edited quality, below enterprise IT books (Packt print prices typically higher — not verified here). Royalty ≈ £10.18 / $11.38.
- **Kindle: £9.99 / $9.99.** KDP's 70 % ebook royalty band ends at $9.99 (Assumption — KDP ebook royalty page not checked in this session; delivery fees for an image-heavy file will reduce net royalty; check file size).
- **Enable Expanded Distribution** only if HTREASURE wants library/bookshop availability; at £24.99 it still yields ~£5.19/copy (Estimate).
- **Launch tactic:** a time-limited Kindle launch price (e.g. £4.99/$4.99) stays inside the 70 % band as long as it is not below the marketplace's 70 % minimum ($2.99 in the US; UK equivalent to be checked); below that the 35 % rate applies (Assumption — confirm on KDP's eBook royalty page).

If the final page count is ~620 pages (see §12): B&W print cost ≈ **$11.54 / £8.29** (Estimate: 1.00 + 620 × 0.017; 0.85 + 620 × 0.012); at $34.99/£29.99 royalties ≈ **$9.45 / £9.70**. Recommend re-pricing to **£29.99 / $34.99** at that length.

---

## 11. Marketing implications (summary)

- Lead with **"one real lab, built chapter by chapter"** and **"restore-tested backups"**, not with "for beginners" alone (crowded).
- State **"Covers Proxmox VE 9.3"** prominently, with an edition/version promise on the companion page.
- Mention VMware migration as one benefit, not the headline (beginners/home-lab is the core audience; Apress already covers the strategy angle).
- Include the independence statement: *Independent publication; not affiliated with or endorsed by Proxmox Server Solutions GmbH. Proxmox® is a registered trademark of Proxmox Server Solutions GmbH.* (Trademark status — **Assumption**, verify wording on proxmox.com trademark page.)
- No "bestseller", "official", "#1" or "the only" claims.

---

## 12. Risks

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| **Page-count mismatch:** TOC ≈205,000 words ÷ 330 words/page ≈ **620 pages** vs planned ~330 (Estimate) | High / High — changes gutter (0.75 in for 501–700 pp), spine (≈1.40 in), cost (≈$11.54/£8.29), price, and rules out standard colour (>600 pp) | Decide early: trim word count, or plan for ~600+ pages, or split into two volumes |
| Title collision with existing "Proxmox VE for Beginners" titles | High / Medium (discoverability, confusion) | Lean on subtitle; author/series branding "HTREASURE"; consider a distinctive series name |
| Version churn (PVE 9.4/10, PBS 4.3+) during production | Medium / Medium | Version boxes; companion-site errata page; "written for 9.3, applies to 9.x" |
| Competitive flood of low-cost self-published titles | High / Medium | Quality signals: Look Inside sample, clear TOC, real screenshots, editorial review |
| O'Reilly *The Homelab Handbook* (listed Mar 2027) | Medium / Medium on "homelab" keywords | Emphasise Proxmox-specific depth and HT Lab |
| Unverified facts (fetch blocked) | Medium / High | Re-verify all ⚑ items with normal browser access before print |
| Trademark/endorsement misunderstanding | Low / High | Independence statement on cover copy, copyright page and website |
| KDP cost/royalty changes (last major change June 2025) | Medium / Medium | Recalculate in KDP calculator at upload |
| Greyscale screenshot legibility | Medium / Medium | Order a proof; use high-contrast theme where possible |

---

## 13. Sources (all accessed 2026-12-04, via web-search extracts unless noted)

| # | Source | URL |
|---|---|---|
| S1 | Proxmox — "What's new in Proxmox VE 9.3" (training video page) | https://proxmox.com/de/services/training-kurse/videos/proxmox-virtual-environment/whats-new-in-proxmox-ve-9-3 |
| S2 | Proxmox press release — Proxmox VE 9.3 | https://proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-3 |
| S3 | Linuxiac — Proxmox VE 9.3 | https://linuxiac.com/?p=223856 |
| S4 | Virtualization Howto — PVE 9.3 shared storage | https://www.virtualizationhowto.com/2026/11/proxmox-ve-9-3-is-here-with-a-big-upgrade-for-shared-storage/ |
| S5 | Proxmox press release — PVE 9.2 | https://www.proxmox.com/en/about/press-releases/proxmox-virtual-environment-9-2 |
| S6 | Proxmox press release — PVE 9.0; heise; LWN | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-9-0 ; https://heise.de/-10513649 ; https://lwn.net/Articles/1032622 |
| S7 | heise — PVE 9.1 OCI images for LXC | https://heise.de/-11086586 |
| S8 | Virtualization Howto — PVE 8 EOL | https://www.virtualizationhowto.com/2026/08/still-running-proxmox-ve-8-heres-what-you-need-to-do-before-end-of-life/ |
| S9 | endoflife.ai — Proxmox VE 8 EOL | https://endoflife.ai/article-proxmox-ve-8-eol |
| S10 | Proxmox press release — PBS 4.2 | https://www.proxmox.com/en/about/company-details/press-releases/proxmox-backup-server-4-2 |
| S11 | Help Net Security — PBS 4.2 (30 Apr 2026) | https://www.helpnetsecurity.com/2026/04/30/proxmox-backup-server-4-2-released/ |
| S12 | Proxmox 24/7 support & Proxmox North America (and Starline summary) | https://proxmox.com/en/about/company-details/press-releases/proxmox-24-7-support-and-proxmox-north-america ; https://www.starline.de/en/magazine/news/proxmox-expands-enterprise-support-to-24-7-service |
| S13 | O'Reilly — Mastering Proxmox 3rd ed. | https://www.oreilly.com/library/view/mastering-proxmox-/9781788397605/ |
| S14 | Packt Proxmox catalogue | https://www.packtpub.com/en-gb/cloud-and-networking/tool/proxmox |
| S15 | Amazon.com — Proxmox Cookbook reviews | https://www.amazon.com/Proxmox-Cookbook-Wasim-Ahmed-ebook/product-reviews/B012B1H8H8 |
| S16 | Amazon.com — Mastering Proxmox VE 9 for Beginners (Darian) | https://us.amazon.com/Mastering-Proxmox-VE-Beginners-Assistant/dp/B0FRZCTCXF |
| S17 | Amazon.com — Getting Started with Proxmox VE 9 (Vexel) | https://us.amazon.com/Getting-Started-Proxmox-Beginners-Automation/dp/B0FQBRKMQC |
| S18 | Amazon.ca — Proxmox VE 9 Practical Guide (Drakov) | https://www.amazon.ca/Proxmox-Practical-Guide-Containers-Deployment/dp/B0G11FJ41P |
| S19 | Amazon.com — Proxmox VE 9 Simplified (Vertex) | https://www.amazon.com/Proxmox-Simplified-Beginners-Containers-Infrastructure/dp/B0GXPYQG2B |
| S20 | Amazon.com — Proxmox VE 9 Made Easy (Sterling) | https://www.amazon.com/Proxmox-Made-Easy-Beginners-Professionals/dp/B0HH92PPKT |
| S21 | Amazon.com — Proxmox VE 9 Homelab for Beginners (Geiger) | https://us.amazon.com/PROXMOX-HOMELAB-BEGINNERS-Containers-Networking-ebook/dp/B0HLVJYDKD |
| S22 | Amazon.com — Proxmox VE for Beginners 2026–2027 (Curtis) | https://us.amazon.com/Proxmox-Beginners-2026-2027-Step-Step-ebook/dp/B0HHXQB8QH |
| S23 | Amazon.com — Proxmox VE for Beginners (Mercer) | https://www.amazon.com/Proxmox-Beginners-Containers-Self-Hosted-Programming-ebook/dp/B0HDRDXQHW |
| S24 | Amazon.com — Proxmox VE for Intermediate Users (Mercer) | https://www.amazon.com/Proxmox-Intermediate-Users-Containers-Programming-ebook/dp/B0HHNYVQK7 |
| S25 | Amazon.com — The Modern Homelab with PVE 9 (Veyron) | https://us.amazon.com/Modern-Homelab-Proxmox-Virtual-Environment-ebook/dp/B0HM22BWJ4 |
| S26 | Amazon.com — The Proxmox Homelab Bible (Darian) | https://us.amazon.com/Proxmox-Homelab-Bible-Virtualization-Self-Hosting-ebook/dp/B0FTTFDLXC |
| S27 | Amazon.com — Your Proxmox Home Server (Nova X Lab); Leanpub | https://us.amazon.com/Your-Proxmox-Home-Server-Assistant-ebook/dp/B0H95KYP63 ; https://leanpub.com/your-proxmox-home-server |
| S28 | Amazon.com — Proxmox VE for Absolute Beginners (Stark) | https://us.amazon.com/PROXMOX-VE-ABSOLUTE-BEGINNERS-Containers-ebook/dp/B0GYFYRCQZ |
| S29 | Amazon.com — Proxmox Homelab (Upton) | https://us.amazon.com/Proxmox-Homelab-Build-Homelabbing-Enthusiast-ebook/dp/B0H64985PR |
| S30 | Leanpub — Proxmox VE 9 Mastery | https://leanpub.com/sh/Jp03xqUk |
| S31 | Goodreads — Mastering Proxmox VE 8 (Bekroundjo) | https://www.goodreads.com/book/show/231156584 |
| S32 | DiscountMags / Craigslist — Kleinert PVE 8 Practical Guide | https://discountmags.com/magazine/proxmox-ve-8-prac-gd-paperback ; https://www.craigslist.org/view/d/fullerton-proxmox-ve-practical-guide/eYGTpvSkS9NDAaNpuUmMvM |
| S33 | ThriftBooks listings (various PVE 8/9 titles) | e.g. https://www.thriftbooks.com/w/proxmox-ve-9-practical-guide-2026-beginners-friendly-instructions-to-build-a-reliable-home-lab-self-hosting-secure-segmentation-clusters-and-recovery-drills_jordan-fielding/58051390/ |
| S34 | Apress — Navigating VMware Turmoil (O'Reilly listing; Magers & Quinn) | https://www.oreilly.com/library/view/-/9798868812644/ ; https://www.magersandquinn.com/product/Navigating-Vmware-Turmoil-in-the-Broadcom-Era-Insights-and-Strategies-for-Transitioning-to-Alternative-Solutions/27336094 |
| S35 | O'Reilly — The Homelab Handbook (forthcoming) | https://www.oreilly.com/library/view/-/0642572235352/ |
| S36 | Broadcom — VMware business transformation | https://news.broadcom.com/news/vmware-by-broadcom-business-transformation |
| S37 | The Register — VMware licensing changes (Dec 2023) | https://www.theregister.com/2023/12/12/vmware_broadcom_licensing_changes/ |
| S38 | Thomas-Krenn — VMware licence model by Broadcom | https://thomas-krenn.com/en/wiki/VMware_license_model_by_Broadcom |
| S39 | StarWind / Otava — core minimums (conflicting) | https://www.starwindsoftware.com/blog/vmware-licensing-changes/ ; https://www.otava.com/blog/simplifying-vmware-licensing/ |
| S40 | Broadcom KB 399823 — free ESXi 8.0U3e; The Register (14 Apr 2025) | https://knowledge.broadcom.com/external/article/399823 ; https://www.theregister.com/2025/04/14/vmware_free_esxi_returns/ |
| S41 | OpenSourceForU — Broadcom licensing sparks Proxmox adoption (Nov 2025) | https://www.opensourceforu.com/2025/11/broadcoms-licensing-overhaul-sparks-surge-in-proxmox-adoption/ |
| S42 | The Register — Veeam adds Proxmox (Jan 2024) | https://www.theregister.com/2024/01/22/veeam_proxmox_oracle_support/ |
| S43 | Tesco/Proxmox — Computing; ITPro; The Stack | https://www.computing.co.uk/news/2026/tesco-plans-vmware-exit ; https://www.itpro.com/software/open-source/tesco-eyes-open-source-vmware-alternative-amid-long-running-spat ; https://www.thestack.technology/tesco-migrates-vmware-proxmox/ |
| S44 | heise — Customers want Proxmox (Veeam) | https://heise.de/-9720536 |
| S45 | Exploding Topics — technology topics | https://explodingtopics.com/technology-topics-last-10-years?page=18 |
| S46 | The Hive Index — r/Proxmox; self-hosting subreddits | https://thehiveindex.com/communities/r-proxmox/ ; https://thehiveindex.com/topics/self-hosting/platform/reddit/ |
| S47 | forum.proxmox.com — GUI 8006 unreachable (170465); lost connectivity vmbr1 (182223) | https://forum.proxmox.com/threads/cant-access-webgui-on-8006-but-shh-works.170465/ ; https://forum.proxmox.com/threads/lost-proxmox-host-connectivity-after-adding-vmbr1-but-vms-still-working.182223/ |
| S48 | forum.proxmox.com — Unprivileged LXCs mount CIFS (101795); bind mount permissions (163617) | https://forum.proxmox.com/threads/tutorial-unprivileged-lxcs-mount-cifs-shares.101795/post-676985 ; https://forum.proxmox.com/threads/understanding-bind-mount-point-permissions.163617/latest |
| S49 | forum.proxmox.com — Consumer SSD / ZFS wear | https://forum.proxmox.com/threads/filesystem-choice-for-consumer-ssd.181212/ ; https://forum.proxmox.com/threads/rapid-ssd-wear-out-zfs-raid1.106158 |
| S50 | forum.proxmox.com — Docker in LXC or VM | https://forum.proxmox.com/threads/what-is-the-most-common-or-popular-way-to-host-docker-containers-in-proxmox.134356 ; https://forum.proxmox.com/threads/install-docker-on-core-proxmox-or-as-a-vm.135364 |
| S51 | forum.proxmox.com — backup/restore failures | https://forum.proxmox.com/threads/issue-restoring-backup-of-a-larger-container.175439/ ; https://forum.proxmox.com/threads/pbs-errors-backup-not-successful.167170/ |
| S52 | forum.proxmox.com — ESXi import / Windows boot fail | https://forum.proxmox.com/threads/migrating-win2022-vm-from-esxi-boot-fail.153709/post-698872 ; https://forum.proxmox.com/threads/import-wizard-with-windows-2012-2016.146246 |
| S53 | forum.proxmox.com — remote access GUI (178149); Tailscale docs | https://forum.proxmox.com/threads/setting-up-remote-access-to-the-gui-from-outside-the-local-network.178149/ ; https://tailscale.com/kb/1133/proxmox/ |
| S54 | forum.proxmox.com / Thomas-Krenn — enterprise repo 401 | https://forum.proxmox.com/threads/no-access-to-enterprise-repository.184772/ ; https://www.thomas-krenn.com/en/wiki/Failed_to_fetch_enterprise.proxmox.com_401_Unauthorized |
| S55 | forum.proxmox.com — "What YouTube Proxmox series should I watch" | https://forum.proxmox.com/threads/what-youtube-proxmox-series-should-i-watch.169672/ |
| S56 | Vormox — common mistakes new PVE users make | https://vormox.com/blog/common-mistakes-new-proxmox-ve-users-make-and-how-to-avoid-them |
| S57 | Virtualization Howto — 5 cluster mistakes (Mar 2026); tips (Jan 2026) | https://www.virtualizationhowto.com/2026/03/5-mistakes-i-made-building-my-proxmox-cluster-so-you-dont-have-to/ ; https://www.virtualizationhowto.com/2026/01/proxmox-tips-i-wish-i-knew-before-building-my-first-home-lab/ |
| S58 | dev.to — best hardware for PVE 2026; Computing for Geeks | https://dev.to/selfhostingsh/best-hardware-for-proxmox-ve-in-2026-234l ; https://computingforgeeks.com/first-rackmount-server-homelab/ |
| S59 | YouTube — Techno Tim "Before I do anything on Proxmox, I do this first…" (~1.17M views per search extract, posted ~6 years ago) | https://www.youtube.com/watch?v=GoZaMgEgrHw |
| S60 | Learn Linux TV — From Zero to Proxmox (2026 guide; video ~1M views per extract); Proxmox Full Course playlist | https://www.learnlinux.tv/from-zero-to-proxmox-the-complete-beginners-guide-2026/ ; https://www.youtube.com/playlist?list=PLT98CRl2KxKHnlbYhtABg6cF50bYa8Ulo |
| S61 | KDP Help — Paperback royalty (G201834330) | https://kdp.amazon.com/en_US/help/topic/G201834330 |
| S62 | Third-party KDP cost guides | https://www.bookbloom.io/blog/kdp-print-cost-pricing-guide ; https://usabookstudios.com/guides/kdp-print-cost/ ; https://kdpbook.io/guides/kdp-premium-color-vs-standard-color ; https://publishing.co.uk/guides/kdp-standard-vs-premium-colour/ ; https://cambric.pub/guides/kdp-printing-cost-guide/ |
| S63 | KDP Help — trim, margins, cover (see KDP_PRINT_SPECS.md) | https://kdp.amazon.com/help/topic/GVBQ3CMEQW3W2VL6 ; https://kdp.amazon.com/en_US/help/topic/G201953020 |

**YouTube note:** other popular creators (Craft Computing, Jim's Garage, Christian Lempa, NetworkChuck, Jeff Geerling) publish Proxmox content, but no view counts were observable in this session — not reported.
