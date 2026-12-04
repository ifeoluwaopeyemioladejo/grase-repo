# Chapter 39 — Updates, Upgrades and Routine Maintenance {#ch39}

A virtualisation host is never finished. Debian and Proxmox publish security fixes and improvements every week; disks slowly fill; certificates approach expiry; backups need checking; and every couple of years a new major version of Proxmox Virtual Environment (Proxmox VE) arrives. Neglect any of these and HT Lab will eventually fail in a way that is harder to fix than the maintenance would have been.

This chapter gives you a safe, repeatable routine. You will update `pve01` from the web interface and the command line, handle kernel updates and reboots, back up the host's configuration, understand how major version upgrades work and why they deserve respect, and finish with a maintenance calendar that turns all of this into a habit.

## 39.1 Learning objectives

By the end of this chapter you will be able to:

- Check that `pve01`'s package repositories are correct for Proxmox VE 9.
- Apply updates safely with `apt update` and `apt full-upgrade`, and explain why `apt upgrade` is not enough.
- Recognise when a reboot is needed and plan guest shutdowns around it.
- Use `pveversion -v` and `proxmox-boot-tool` to confirm what is installed and running.
- Back up the host's configuration files.
- Describe the process and precautions for a major upgrade, including the `pve8to9` checker.
- Explain the limits of rollback on a Proxmox VE host.
- Run a daily, weekly, monthly and quarterly maintenance schedule.

Prerequisites:

- `pve01` with the no-subscription (or enterprise) repository configured in Chapter 8.
- Working backups to `pbs01-store1` (Chapter 32).
- Email notifications (Chapter 8) and monitoring habits (Chapter 37).

## 39.2 Understanding Proxmox VE updates

Proxmox VE is a set of packages on top of Debian 13 "Trixie". Updates arrive through two kinds of Advanced Package Tool (APT) repository:

- **Debian repositories** — the base operating system and its security updates.
- **Proxmox repositories** — the Proxmox VE packages, the Proxmox kernel, QEMU, LXC, ZFS and so on. You use either `pve-enterprise` (with a subscription, more heavily tested) or `pve-no-subscription` (free, suitable for labs and non-critical use). A `pve-test` repository exists for testing upcoming packages and is not for production.

Within a major version (9.0, 9.1, 9.2, 9.3 …), point releases arrive as ordinary package updates. You do not reinstall to move from 9.2 to 9.3; you simply keep updating. A **major upgrade** — from 8.x to 9.x, for example — also changes the Debian release underneath and follows a dedicated procedure (Section 39.8).

## 39.3 Checking your repositories

On Proxmox VE 9, APT sources use the deb822 format: files ending in `.sources` in `/etc/apt/sources.list.d/`. View them in the web interface under **pve01 → Updates → Repositories**. This panel lists every configured repository, whether it is enabled, and shows warnings — for example, if no Proxmox VE repository is enabled, or if the enterprise repository is enabled without a subscription.

::: {.screenshot id="fig-39-01"}
**Figure 39.1 —** pve01 → Updates → Repositories showing Debian and pve-no-subscription repositories and status messages.
*Capture:* Repositories panel with the status banner at the top and the list of `.sources` entries. No subscription key visible.
:::

On the command line:

```bash
ls /etc/apt/sources.list.d/
cat /etc/apt/sources.list.d/proxmox.sources
```

A no-subscription Proxmox VE repository looks like this:

```ini
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: trixie
Components: pve-no-subscription
Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
```

Check that every repository uses the suite `trixie` (or `trixie-security` and `trixie-updates` for Debian), that there is exactly one Proxmox VE component enabled, and that no leftover `bookworm` (Debian 12) entries remain from an older install. Mixing releases is one of the quickest ways to damage a host.

## 39.4 The routine update

### 39.4.1 Before you update

1. **Check that last night's backups succeeded** (Task History, or the PBS web interface). Updating without a recent backup turns a bad update into a disaster.
2. **Read the release notes** if the update includes a new point release (for example 9.3 → 9.4). The Proxmox VE roadmap and forum announcements list changes and known issues.
3. **Check free space** on `/` with `df -h /`. Kernel updates need a few hundred megabytes.
4. **Decide whether you can reboot** today if a new kernel arrives.

### 39.4.2 Updating from the web interface

1. Open **pve01 → Updates** and click **Refresh**. This runs the equivalent of `apt update` as a task.
2. Review the list of available packages. Note anything named `proxmox-kernel-*`, `pve-manager`, `pve-qemu-kvm`, `lxc-pve` or `zfsutils-linux` — these are the significant ones.
3. Click **Upgrade**. A console window opens and runs the upgrade. Read the prompts; accept the default answers unless you know otherwise.
4. When it finishes, close the window and click **Refresh** again; the list should be empty.

::: {.screenshot id="fig-39-02"}
**Figure 39.2 —** pve01 → Updates listing available packages including a new kernel.
*Capture:* Updates panel after Refresh, package list visible with columns for package, current and new version. Do not click Upgrade on a production host for the capture.
:::

### 39.4.3 Updating from the command line

Connect to `pve01` by SSH (or use **pve01 → Shell**) and run:

```bash
apt update
apt full-upgrade
```

Read the summary APT prints before you answer `Y`. In particular, look for packages it plans to **remove**. A routine Proxmox update should rarely remove anything significant; if it proposes removing `proxmox-ve` or `pve-manager`, answer `n` and investigate — this almost always means a repository is wrong.

::: warning
**Always use `apt full-upgrade` (or `apt dist-upgrade`), never plain `apt upgrade`, on a Proxmox VE host.** `apt upgrade` refuses to install new dependencies or remove obsolete ones, which can leave Proxmox packages half-updated and inconsistent. If you have already run `apt upgrade`, simply run `apt full-upgrade` afterwards to complete the job.
:::

If a configuration file you have edited is updated by a package, APT asks whether to keep your version or install the maintainer's. The safe default is usually to **keep your version** (`N`), then compare the two later using the `.dpkg-dist` file it leaves alongside.

### 39.4.4 Confirming the result

```bash
pveversion
pveversion -v
```

`pveversion` prints the main version line; `-v` lists every Proxmox-related package with its version and the running kernel. Keep a copy of this output in your HT Lab notes after each update — when you later ask for help, it is the first thing anyone will want to see.

Example output (illustrative — your values will differ):

```text
pve-manager/9.3.x/xxxxxxxxxxxxxxxx (running kernel: 6.x.y-z-pve)
```

You can also review what changed on any day in the APT history log:

```bash
less /var/log/apt/history.log
```

## 39.5 Kernel updates and reboots

### 39.5.1 Does this update need a reboot?

Most updated services restart themselves. The exception is the **kernel**: a new kernel package is installed alongside the old one, but the old one keeps running until you reboot. Firmware/microcode updates and some low-level libraries also take full effect only after a reboot.

Proxmox VE does not consistently create the Debian-style `/var/run/reboot-required` flag file after a kernel update, so do not rely on its presence. Instead, compare the running kernel with the newest installed one:

```bash
# Running kernel
uname -r

# Kernels installed and managed by Proxmox, and which is pinned/default
proxmox-boot-tool kernel list
```

If a newer kernel is installed than the one running, schedule a reboot. `pveversion -v` also shows the running kernel and the installed `proxmox-kernel-*` packages side by side. The optional `needrestart` package can additionally list services that use outdated libraries; it is not installed by default, and Proxmox community advice is to configure it not to restart Proxmox services automatically.

### 39.5.2 Planning guest shutdowns

Rebooting `pve01` stops every guest. Plan it:

1. **Choose a window** when nobody is using HT Lab's services — for example Sunday 06:00, after the 03:00 NFS backup.
2. **Check start-up order and delays** (each guest's **Options → Start/Shutdown order**). In HT Lab, `ct-wg01` (203) and `ct-db01` (202) should start before `vm-docker01` (110), which depends on the database; `vm-win11` (101) need not start automatically at all.
3. **Check that every guest has *Start at boot* set as you intend.**
4. **Make sure VMs shut down cleanly.** VMs with the QEMU guest agent installed and enabled shut down gracefully; Windows VMs without it may need longer timeouts.
5. **Tell your users**, even if "users" means your family.

::: {.screenshot id="fig-39-03"}
**Figure 39.3 —** Start/Shutdown order dialog for ct-db01 with order 1 and a start-up delay.
*Capture:* ct-db01 (202) → Options → Start/Shutdown order → Edit, order 1, Startup delay 30 seconds.
:::

Then reboot from **pve01 → Reboot** in the web interface, or:

```bash
reboot
```

When Proxmox VE shuts down, it stops guests in reverse start order, waiting for each to shut down. After the reboot, confirm the new kernel is running (`uname -r`) and that every guest that should be running is (`qm list`, `pct list`).

::: tip
If the new kernel causes a problem (a network card driver regression, for example), select the previous kernel from the boot menu at the console. Once you have identified a working kernel, you can keep it as the default with `proxmox-boot-tool kernel pin <version>` until a fixed kernel is released, then remove the pin with `proxmox-boot-tool kernel unpin`. Check `proxmox-boot-tool help` for the options on your version.
:::

## 39.6 Backing up the host configuration

Guest backups do not include the host. If `pve01`'s system disk failed, you would reinstall Proxmox VE and restore guests from PBS — but you would also want the host's own settings. The most important files are:

| Path | Contents |
|---|---|
| `/etc/pve/` | Guest configs, storage, users, firewall, cluster settings (the cluster file system) |
| `/etc/network/interfaces` | Bridges, bonds, VLANs, management IP |
| `/etc/hosts`, `/etc/hostname`, `/etc/resolv.conf` | Name resolution |
| `/etc/apt/sources.list.d/` | Repositories |
| `/etc/modprobe.d/` | ZFS ARC limit and module options |
| `/etc/ssh/sshd_config.d/` | SSH hardening |
| `/etc/smartd.conf`, `/etc/sysctl.d/` | Monitoring and kernel tuning |
| `/var/lib/pve-cluster/config.db` | The database behind `/etc/pve` |

Table 39.1 — Host configuration worth backing up

A simple, safe approach is a dated archive copied to `data-hdd` and then off the host:

```bash
STAMP=$(date +%Y%m%d)
tar czf /mnt/data-hdd/pve01-config-$STAMP.tar.gz \
  /etc/pve /etc/network/interfaces /etc/hosts /etc/hostname \
  /etc/resolv.conf /etc/apt/sources.list.d /etc/modprobe.d \
  /etc/ssh/sshd_config.d /etc/smartd.conf /etc/sysctl.d \
  /var/lib/pve-cluster/config.db
```

Then copy the archive to `nas01` or another machine. The archive contains private keys from `/etc/pve/priv/` and must be treated as secret. Restoring individual files is the usual use case — for example comparing `/etc/network/interfaces` after a mistake. Restoring `/etc/pve` wholesale onto a reinstalled node is an advanced operation; follow the Proxmox VE documentation rather than extracting the archive over a running system.

::: note
Proxmox Backup Server's command-line client can also back up host directories (a "host" backup type) to `pbs01-store1`, which gives you deduplication and retention. Check the PBS client documentation for the current syntax if you prefer this to tar archives.
:::

## 39.7 Maintenance windows and communication

A **maintenance window** is an agreed time when services may be interrupted. Even in a home lab, defining one stops you rebooting the host during someone's video call. For HT Lab, a sensible pattern is:

- **Weekly window**: Sunday 06:00–08:00 for updates and reboots.
- **Quarterly window**: a longer slot for firmware, hardware checks and restore drills.
- **Emergency changes**: only for urgent security fixes, with a note afterwards.

In a business, publish the window, announce it in advance, and keep a change log: what was changed, by whom, why, and how to undo it.

## 39.8 Major version upgrades

Major upgrades — such as from Proxmox VE 8 to 9 — change the underlying Debian release, the kernel, QEMU, LXC, ZFS and many configuration formats at once. Proxmox publishes a dedicated upgrade guide for each one on its wiki (for 8 to 9, the page *Upgrade from 8 to 9*). **That guide, not this book, is the authority on the exact steps for your upgrade.** What follows explains the shape of the process so you know what to expect.

::: version
**Proxmox VE 8.x difference.** Proxmox VE 8 was based on Debian 12 "Bookworm" and reached end of life in August 2026. Any host still on 8.x no longer receives security updates and should be upgraded to 9.x or reinstalled.
:::

### 39.8.1 Two paths

1. **In-place upgrade** — update the host's repositories to the new release and run `apt full-upgrade`. Keeps everything in place, but is a large change to a running system.
2. **Fresh install and restore** — install the new version on the same or new hardware, recreate host configuration, and restore guests from backups. Slower, but you start clean and the old system is untouched until you are ready. Part Seven gave you the skills for this.

### 39.8.2 The checker script

Each major upgrade comes with a checker. For 8 to 9 it is `pve8to9`, included in the latest 8.4 packages. It inspects the host and reports passes, warnings and failures, but changes nothing:

```bash
pve8to9 --full
```

Run it before you start, fix every failure and consider every warning, and run it again until it is clean. The upgrade guide also tells you to run it during and after the upgrade. Expect checks covering, for example, that the host is on the latest 8.4 packages, free space, running guests, storage and repository configuration, and (on hyper-converged clusters) that Ceph is on the required version first.

### 39.8.3 Compatibility checks

Beyond the checker, before any major upgrade:

- **Read the known issues** section of the release notes and upgrade guide in full.
- **Check hardware support** — very old network or storage controllers occasionally lose driver support in a new kernel.
- **Check third-party additions** — anything you installed on the host outside Proxmox's packages (monitoring agents, custom scripts, DKMS modules) may need updating.
- **Check guests** — some features or defaults change between major versions; the guide lists them.
- **In a cluster**, upgrade one node at a time, migrating guests away first, and avoid making configuration changes while nodes run different major versions.

### 39.8.4 Precautions

::: warning
**A major upgrade can leave a host unbootable or with broken networking.** Before starting: verify fresh backups of every guest on `pbs01` and test-restore at least one; take the host configuration archive from Section 39.6 and copy it off the host; ensure you have physical or out-of-band console access (not only SSH or the web interface, both of which may be unavailable mid-upgrade); and have the new version's installation ISO on a USB stick. If the upgrade fails irrecoverably, reinstall and restore guests from PBS.
:::

The book deliberately does not show screenshots of a production upgrade: details change between releases and minor differences in your setup matter. Practise on a spare machine or a nested Proxmox VE VM first.

## 39.9 Rollback limitations

On many desktop systems you can "undo" an update. On a Proxmox VE host, assume you **cannot**:

- APT does not provide a general rollback. Downgrading individual packages is sometimes possible but often leaves dependencies inconsistent.
- The previous kernel remains bootable for a while, which helps only with kernel-specific problems.
- If the root filesystem is on ZFS (the `rpool` created by a ZFS install), you can take a ZFS snapshot of the root dataset before an upgrade. Rolling back a running root filesystem is an advanced, unsupported-by-default procedure; Proxmox VE does not ship a "boot environments" feature that makes it routine. Treat a root snapshot as a safety net for experts, not a plan.
- `local-lvm` and `tank-zfs` guest snapshots protect guests, not the host.

Your real rollback plan is therefore: **guest backups on separate storage, a host configuration archive, and the ability to reinstall**. Practise a reinstall-and-restore of HT Lab once, on spare hardware if possible, and record how long it took.

## 39.10 Updating guests

The host is only half the job. Each guest needs its own updates:

```bash
# Inside Debian VMs and containers (vm-debian01, vm-docker01, ct-*)
apt update && apt full-upgrade
```

For `vm-docker01`, also refresh container images (`docker compose pull` then `docker compose up -d` in each project directory, as in Chapter 25). Windows 11 (`vm-win11`) uses Windows Update. Take a snapshot of a VM before a large guest upgrade, and remove the snapshot once you are happy — snapshots left in place consume space and slow some storage types.

## 39.11 The maintenance calendar

Table 39.2 brings together the routine tasks from Chapters 30–39. The companion `06_Companion_Resources/checklists/maintenance_checklist.md` turns it into a printable checklist with tick boxes and a log.

| Frequency | Task | Where |
|---|---|---|
| Daily | Check backup job emails / Task History for failures | GUI, email |
| Daily | Glance at node Summary and Uptime Kuma | GUI |
| Weekly | Apply host and guest updates; reboot if new kernel | Ch 39 |
| Weekly | `systemctl --failed`, `journalctl -p err -b`, `zpool status -x` | Ch 37 |
| Weekly | Check storage usage (`local-lvm`, `tank-zfs`, `pbs01-store1`) | Ch 37 |
| Weekly | Review failed logins | Ch 38 |
| Monthly | Restore test of one guest to ID 9xxx on `vmbr1` | Ch 31 |
| Monthly | ZFS scrub of `tank` (check it ran) and SMART review | Ch 11, 37 |
| Monthly | Host configuration archive copied off-host | Ch 39 |
| Monthly | Review users, groups, API tokens; remove unused | Ch 38 |
| Monthly | Remove old snapshots and unused ISO images | Ch 15 |
| Quarterly | Firmware/BIOS updates; physical clean and fan check | Vendor |
| Quarterly | Certificate expiry review (non-ACME certificates) | Ch 38 |
| Quarterly | Capacity review against Chapter 36 plan | Ch 36 |
| Quarterly | Full security audit checklist | Ch 38 |
| Quarterly | Review release notes; plan next major upgrade | Ch 39 |

Table 39.2 — HT Lab maintenance schedule

::: {.screenshot id="fig-39-04"}
**Figure 39.4 —** Datacenter → Backup job list showing the 01:00 PBS job and 03:00 NFS job with next run times.
*Capture:* Datacenter → Backup, both HT Lab jobs visible. Used here to show the maintenance window is clear of backup times.
:::

## 39.12 Security and safety considerations

- Updates are a security control; delaying them for months is a risk in itself.
- Never add repositories or install packages from unofficial sources onto the host to "fix" something.
- Do not hide or suppress the subscription notice by modifying Proxmox files; such modifications are overwritten by updates and may break the web interface.
- Treat configuration archives as secrets.
- Keep console access available during any maintenance that could affect networking.

## 39.13 Common mistakes

- Running `apt upgrade` instead of `apt full-upgrade`.
- Updating without a fresh, successful backup.
- Installing a new kernel and not rebooting for months.
- Leaving both enterprise and no-subscription repositories enabled, or old `bookworm` entries.
- Answering "yes" when APT proposes to remove `proxmox-ve`.
- Starting a major upgrade over SSH with no console access.
- Trusting that a ZFS root snapshot is an easy undo button.
- Forgetting the guests and their applications.

## 39.14 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `apt update` shows 401 Unauthorized for enterprise repo | Enterprise repository without subscription | Disable it; enable `pve-no-subscription` (Chapter 8) |
| APT proposes removing `proxmox-ve` | Wrong or mixed repositories | Answer `n`; fix `.sources` files; `apt update` again |
| "Release file ... is not valid yet" | System clock wrong | Check `timedatectl`; fix NTP |
| Upgrade stopped half-way | Interrupted session, dpkg lock | `dpkg --configure -a`, then `apt full-upgrade` |
| Host does not boot after kernel update | Driver regression | Select older kernel at boot menu; pin it; report the issue |
| Guests did not start after reboot | *Start at boot* not set, or storage not ready | Set start at boot; check start order and delays |
| Disk space error during update | `/` full, often logs or old ISOs | `df -h /`, `du -xh --max-depth=1 /var`; clean up |

Table 39.3 — Update troubleshooting

## 39.15 Practical exercise: maintenance day for HT Lab

1. Open **pve01 → Updates → Repositories** and confirm there are no warnings and no `bookworm` entries.
2. Confirm last night's PBS backups succeeded.
3. Create the host configuration archive (Section 39.6) and copy it to `nas01`.
4. Run `apt update` and `apt full-upgrade` on `pve01`, reading the summary before confirming.
5. Save `pveversion -v` output to your notes.
6. Compare `uname -r` with `proxmox-boot-tool kernel list`; if a new kernel is installed, reboot in your maintenance window and verify all guests return.
7. Update every Debian guest and refresh Docker images on `vm-docker01`.
8. Print the maintenance checklist and fill in today's entries.

## 39.16 Verification checklist

- [ ] Repositories show the `trixie` suite and exactly one Proxmox VE component.
- [ ] `apt update` completes without errors.
- [ ] `apt full-upgrade` reports nothing left to upgrade.
- [ ] The running kernel matches the newest installed kernel (or I know why not).
- [ ] `pveversion -v` output is saved in my notes.
- [ ] A host configuration archive exists off-host and is less than a month old.
- [ ] Guest start-up order and start-at-boot settings are correct.
- [ ] I have a maintenance window and a written schedule.
- [ ] I know where the official major-upgrade guide is and that a checker script exists.

## 39.17 Chapter summary

Proxmox VE updates arrive through Debian and Proxmox APT repositories, configured in deb822 `.sources` files for the Trixie release. The routine is: confirm backups, refresh, review, and run `apt full-upgrade` — never plain `apt upgrade`. Kernel updates require a reboot, which you detect by comparing the running kernel with those installed, and which you schedule in a maintenance window with guest start-up order in mind. Back up the host's configuration separately from the guests. Major upgrades follow Proxmox's official guide and checker script (`pve8to9 --full` for 8 to 9), with fresh backups and console access in place. True rollback is limited, so your safety net is backups and a practised reinstall. A daily, weekly, monthly and quarterly schedule keeps HT Lab healthy with modest, regular effort.

## 39.18 Review questions

1. Why must you use `apt full-upgrade` rather than `apt upgrade` on Proxmox VE?
2. Where in the web interface can you see repository warnings?
3. What should you check in APT's summary before confirming an upgrade?
4. How can you tell whether `pve01` needs a reboot after updating?
5. Why should `ct-db01` start before `vm-docker01`, and where do you set this?
6. Name four files or directories that belong in a host configuration backup.
7. What does `pve8to9 --full` do, and does it change the system?
8. Describe the two paths for a major version upgrade and one advantage of each.
9. Why is a ZFS root snapshot not a routine rollback plan?
10. List two weekly and two quarterly maintenance tasks from Table 39.2.
