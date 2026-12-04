# Proxmox VE for Beginners — Companion Resources

Companion files for *Proxmox VE for Beginners: Build a Real Virtualisation Server* (HTREASURE LTD, First Edition, Proxmox VE 9.3).

> **Status:** prepared for the public repository `github.com/HTREASURE-LTD/proxmox-ve-for-beginners`. **Not published — awaiting HTREASURE LTD approval.**

| Folder | Contents | Book chapters |
|---|---|---|
| `planning/` | Hardware checklist; server, VM inventory, IP allocation and storage planning spreadsheets (`.xlsx`) | 3–4 |
| `checklists/` | Post-install, migration, maintenance, security audit, production readiness | 8, 33–34, 38–39, 45 |
| `templates/` | Backup schedule, disaster recovery plan, runbook, change request, guest documentation | 30–32, 45 |
| `examples/lxc/` | Annotated container config | 17–18 |
| `examples/network/` | `/etc/network/interfaces` examples, firewall config | 20–22 |
| `examples/wireguard/` | Server and client configs | 23 |
| `examples/samba/` | `smb.conf` | 24 |
| `examples/docker/` | Compose stacks: website, Traefik, Uptime Kuma | 25–27, 29 |
| `examples/postgresql/` | `pg_hba.conf` snippet, backup script | 28 |
| `scripts/` | Safe Bash scripts (dry-run by default where they change anything) | various |
| `lab_exercises/` | Index of the 20 guided projects | 46 |
| `command_cheatsheet.md` | Condensed command reference | 47 |
| `../07_Assessments/` | Answer sheets, marking guide (instructor copy kept separately) | 49 |

## Safety

- Every address, hostname and domain is **fictional or reserved for documentation** (`192.168.10.0/24`, `htlab.internal`, `example.com`, `203.0.113.10`). Replace them with your own.
- Secrets are placeholders such as `<STRONG-PASSWORD>` or `<SERVER-PRIVATE-KEY>`. **Never commit real keys or passwords.** Generate WireGuard keys yourself.
- Read every script before running it. Scripts that change systems default to a dry run and ask for confirmation.
- Use these files in a laboratory first. They are examples, not hardened production configurations.

## Licence

Proposed: example configurations and scripts under the MIT licence; checklists, templates and documentation under CC BY-NC 4.0. [LICENCE CHOICE — TO BE CONFIRMED BY HTREASURE LTD before publication.]
