# Automated QA report

Generated 2026-12-04 by `tools/qa_check.py`. Automated findings need human judgement: a flagged line may be correct (for example a warning *against* exposing port 8006).

## structure (0)


## diagrams (0)


## figures (0)


## sections (0)


## ip (11)

- 03_Manuscript/Part_04/ch15-managing-virtual-machines.md:177: unexpected address 192.168.10.120
- 03_Manuscript/Part_04/ch15-managing-virtual-machines.md:184: unexpected address 192.168.10.120
- 03_Manuscript/Part_04/ch15-managing-virtual-machines.md:421: unexpected address 192.168.10.120
- 03_Manuscript/Part_04/ch17-creating-lxc-containers.md:296: unexpected address 192.168.10.210
- 03_Manuscript/Part_04/ch17-creating-lxc-containers.md:425: unexpected address 192.168.10.250
- 03_Manuscript/Part_04/ch17-creating-lxc-containers.md:446: unexpected address 192.168.10.250
- 03_Manuscript/Part_04/ch17-creating-lxc-containers.md:487: unexpected address 192.168.10.210
- 03_Manuscript/Part_05/ch19-networking-fundamentals.md:78: unexpected address 192.168.10.254
- 03_Manuscript/Part_05/ch19-networking-fundamentals.md:116: unexpected address 192.168.10.128
- 03_Manuscript/Part_06/ch26-first-website.md:291: unexpected address 192.168.10.50
- 03_Manuscript/Part_08/ch40-common-problems.md:676: unexpected address 192.168.10.250

## risky (5)

- 03_Manuscript/Part_02/ch08-post-installation-configuration.md:584: port 8006 exposure mention (check it is a warning): - **Never expose port 8006 or 22 to the internet.** Remote access uses WireGuard (Chapter 23).
- 03_Manuscript/Part_09/ch41-clustering.md:474: port 8006 exposure mention (check it is a warning): - Never expose port 8006 or corosync ports to the internet. Administer the cluster over the WireGuard VPN (Chapter 23).
- 03_Manuscript/Part_10/ch48-faq.md:58: port 8006 exposure mention (check it is a warning): No. Proxmox VE generates a self-signed certificate during installation, so your browser cannot verify it against a publi
- 03_Manuscript/Part_10/ch49-final-assessment.md:851: port 8006 exposure mention (check it is a warning): Each short-answer question lists four key points in the answer key. Award one mark for each point that is present and co
- 03_Manuscript/Part_10/ch49-final-assessment.md:897: port 8006 exposure mention (check it is a warning): - [ ] I can provide remote access through WireGuard and never expose port 8006.

## spelling (15)

- 03_Manuscript/Part_01/ch01-introduction-to-virtualisation.md:91: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_01/ch01-introduction-to-virtualisation.md:284: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_01/ch03-planning-your-server.md:82: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_01/ch03-planning-your-server.md:86: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_01/ch03-planning-your-server.md:116: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_01/ch03-planning-your-server.md:378: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_02/ch05-preparing-for-installation.md:46: 'organization' → 'organisation'
- 03_Manuscript/Part_02/ch05-preparing-for-installation.md:223: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_02/ch05-preparing-for-installation.md:232: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_02/ch05-preparing-for-installation.md:233: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_02/ch05-preparing-for-installation.md:242: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_02/ch07-exploring-the-web-interface.md:151: 'color' → 'colour'
- 03_Manuscript/Part_08/ch37-monitoring-troubleshooting.md:310: 'organization' → 'organisation'
- 03_Manuscript/Part_08/ch40-common-problems.md:177: 'virtualization' → 'virtualisation'
- 03_Manuscript/Part_09/ch41-clustering.md:443: 'virtualization' → 'virtualisation'

