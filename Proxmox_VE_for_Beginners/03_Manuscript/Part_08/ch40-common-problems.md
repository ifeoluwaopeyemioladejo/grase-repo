# Chapter 40 — Common Proxmox Problems and Solutions {#ch40}

Every Proxmox Virtual Environment (Proxmox VE) administrator meets the same problems sooner or later: the web interface that will not load after a network change, the VM that refuses to start because of a stale lock, the container that silently fails, the thin pool that fills up overnight. This chapter collects the problems that beginners meet most often, applied to HT Lab, and gives each one the same structure:

- **Symptoms** — what you see.
- **Likely causes** — the usual explanations, most common first.
- **Diagnose** — commands and checks, all read-only.
- **Safe solution** — the least risky fix, with warnings where something could be lost.
- **Verify** — how to prove the fix worked.

Use it as a reference rather than reading it straight through. When something breaks, apply the six-step method from Chapter 37: define the problem, ask what changed, gather evidence, form a hypothesis, test with the smallest reversible change, and verify.

## 40.1 Learning objectives

By the end of this chapter you will be able to:

- Diagnose access problems with the web interface, SSH and IP configuration from the host console.
- Work out why a VM or container will not start, including virtualisation support, locks and missing storage.
- Recover from full storage, including an overcommitted LVM-thin pool.
- Troubleshoot failed backups, permission errors, `sudo` errors, Docker, LXC nesting and Samba permissions.
- Fix bridge, DNS, certificate, reverse proxy and migration problems.
- Distinguish real memory shortage from normal cache usage.
- Investigate an unexpected host shutdown.

Prerequisites:

- Chapters 37 (monitoring tools) and 39 (updates).
- Console access to `pve01` — a monitor and keyboard, or a remote management interface. Many problems in this chapter cut off network access, so make sure you can reach the physical console before you need it.

## 40.2 Before you start: first-response checks

Whatever the problem, these five checks on `pve01` take a minute and rule out the most common underlying causes:

```bash
systemctl --failed               # any failed services?
df -h / /var/lib/vz              # is the root filesystem full?
pvesm status                     # are all storages active?
journalctl -p err -b | tail -30  # recent errors since boot
ip -br addr                      # does vmbr0 have 192.168.10.10?
```

The companion script `06_Companion_Resources/scripts/health-check.sh` runs these and more in one pass.

## 40.3 Cannot access the web interface

**Symptoms.** The browser shows "connection refused", "connection timed out" or a blank page at `https://192.168.10.10:8006`, or the login form appears but login fails.

**Likely causes.** The address or port is wrong (`http` instead of `https`, missing `:8006`); the host's IP configuration changed; `pveproxy` or `pve-cluster` has stopped; the root filesystem is full; the firewall blocks your workstation; the browser rejects a changed certificate; or, for login failures, the wrong realm is selected.

**Diagnose.** From `admin-pc`, `ping 192.168.10.10`. Then, on the host console:

```bash
systemctl status pveproxy pvedaemon pve-cluster
ss -tlnp | grep 8006
df -h /
ip -br addr show vmbr0
journalctl -u pveproxy -b --no-pager | tail -30
```

If `pve-cluster` has failed, `/etc/pve` is not mounted and almost nothing works; its log usually explains why (often a full disk or a host name that no longer resolves to the IP in `/etc/hosts`).

**Safe solution.**

- Use `https://192.168.10.10:8006` exactly.
- If services have stopped, restart them in order:

```bash
systemctl restart pve-cluster
systemctl restart pvedaemon pveproxy
```

- If `/` is full, free space first (Section 40.8).
- If you suspect the firewall, test from another device on `192.168.10.0/24`. If you have locked yourself out with a firewall rule, see the warning below.
- At the login screen, choose the correct **Realm**: `Linux PAM standard authentication` for `root`, `Proxmox VE authentication server` for `htadmin`.

::: warning
**Disabling the firewall removes all host and guest protection until re-enabled.** Use this only from the physical console when you are locked out: `pve-firewall stop`. Check first with `pve-firewall status`. Fix the offending rule in **Datacenter → Firewall** (or in `/etc/pve/firewall/cluster.fw`), then re-enable with `pve-firewall start` and confirm with `pve-firewall status`. Note that Proxmox VE's firewall normally keeps ports 8006 and 22 open from the local network by default; a lockout usually comes from a custom rule or changed management IP set.
:::

::: {.screenshot id="fig-40-01"}
**Figure 40.1 —** Proxmox VE login dialog with the Realm drop-down open.
*Capture:* https://192.168.10.10:8006 login form, Realm list showing "Linux PAM standard authentication" and "Proxmox VE authentication server". User name field empty.
:::

**Verify.** The login page loads, you can log in as `htadmin@pve`, and `systemctl --failed` is empty.

## 40.4 Cannot connect with SSH

**Symptoms.** `ssh root@192.168.10.10` times out, is refused, or reports `Permission denied (publickey)`.

**Likely causes.** Network problem (the same as above); the `ssh` service stopped; firewall rule; password logins disabled in Chapter 38 and your key is not installed on this workstation; a changed host key causing a warning on the client.

**Diagnose.**

```bash
# On pve01 (console or web shell)
systemctl status ssh
ss -tlnp | grep ':22'
sshd -T | grep -E 'passwordauth|permitrootlogin|pubkeyauth'
journalctl -u ssh -b --no-pager | tail -20

# On admin-pc, verbose client output
ssh -v root@192.168.10.10
```

**Safe solution.** Start the service if stopped (`systemctl start ssh`). If keys are refused, add your public key to `/root/.ssh/authorized_keys` using the web shell (**pve01 → Shell**). If the client warns *REMOTE HOST IDENTIFICATION HAS CHANGED* after a reinstall, confirm the new fingerprint on the console with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`, then remove the old entry on the client with `ssh-keygen -R 192.168.10.10`. Never ignore this warning without checking: it can also indicate interception.

**Verify.** `ssh root@192.168.10.10` logs in with your key, and a password-only attempt is still refused if you hardened SSH.

## 40.5 Incorrect IP configuration

**Symptoms.** After a change to networking — or after moving `pve01` to a new router — the host is unreachable, or reachable only by IP and not by name, or guests have no internet.

**Likely causes.** A typo in `/etc/network/interfaces`; the bridge `vmbr0` attached to the wrong physical port (for example after a NIC name changed from `eno1` to something else following hardware or kernel changes); wrong gateway; `/etc/hosts` not updated to the new IP; a duplicate IP address on the network.

**Diagnose.**

```bash
cat /etc/network/interfaces
ip -br link          # physical NIC names and state
ip -br addr
ip route             # default via 192.168.10.1?
cat /etc/hosts       # 192.168.10.10 pve01.htlab.internal pve01
ping -c 3 192.168.10.1
```

If `ip -br link` shows the NIC under a different name from the one in `bridge-ports`, you have found the problem.

**Safe solution.** Correct the file in the GUI (**pve01 → System → Network**, then **Apply Configuration**) or by editing `/etc/network/interfaces` on the console. A correct HT Lab management section looks like:

```text
auto vmbr0
iface vmbr0 inet static
        address 192.168.10.10/24
        gateway 192.168.10.1
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
        bridge-vlan-aware yes
        bridge-vids 2-4094
```

::: warning
**A network change can disconnect you from the host.** Before editing, copy the file: `cp /etc/network/interfaces /root/interfaces.bak`. Make changes from the physical console. Apply with `ifreload -a`. If connectivity is lost, restore with `cp /root/interfaces.bak /etc/network/interfaces && ifreload -a`.
:::

If the host's IP changed, also update `/etc/hosts`, because `pve-cluster` expects the node name to resolve to its current address.

**Verify.** `ip -br addr` shows `192.168.10.10/24` on `vmbr0`, `ping 192.168.10.1` succeeds, the web interface loads, and a guest can reach the internet.

## 40.6 A VM will not start

**Symptoms.** Starting a VM fails with an error in the task log, such as `KVM virtualisation configured, but not available`, `VM is locked`, `storage 'tank-zfs' does not exist` or `no such volume`.

**Likely causes.**

1. **Hardware virtualisation disabled** in the firmware (Intel VT-x or AMD-V/SVM), often after a BIOS reset or update.
2. **A stale lock** left by an interrupted backup, snapshot or migration.
3. **Missing storage** — `tank` not imported, `nas-nfs` offline, a disk removed.
4. **Not enough free memory** on the host for the VM's allocation.
5. **A hardware passthrough device** no longer present.

**Diagnose.**

```bash
qm start 100                       # read the exact error
qm config 100                      # look for 'lock:' and disk storages
grep -E -c '(vmx|svm)' /proc/cpuinfo   # 0 means virtualisation is off
ls -l /dev/kvm
pvesm status
zpool status tank
free -h
```

**Safe solution.**

- **Virtualisation disabled:** reboot into the firmware setup and enable Intel Virtualization Technology (VT-x) or AMD SVM. Also check VT-d/AMD-Vi (IOMMU) if you use passthrough.
- **Stale lock:** first confirm that no task is actually running for that VM (check the task panel and `ps aux | grep -E 'vzdump|qm'`). Then:

::: warning
**Removing a lock while a backup, snapshot or migration is really in progress can corrupt the VM or its backup.** Check that no related task is running and that the VM's lock reason (`qm config 100 | grep lock`) relates to an operation that has clearly ended. If the lock was `snapshot`, check that the snapshot list (`qm listsnapshot 100`) is consistent afterwards and remove any half-created snapshot.
:::

```bash
qm unlock 100
```

::: {.screenshot id="fig-40-02"}
**Figure 40.2 —** Task output for a failed VM start caused by a lock.
*Capture:* Start vm-debian01 after setting a test lock (exercise in Section 40.26); double-click the failed task to show the "VM is locked" message.
:::

- **Missing storage:** bring the storage back (`zpool import tank`, check the NAS for NFS/SMB), or if the storage is intentionally gone, restore the VM from backup to a different storage.
- **Memory:** stop a less important guest or reduce the VM's memory.

**Verify.** `qm start 100` succeeds, `qm status 100` reports `running`, and the console shows the guest booting.

## 40.7 A container will not start

**Symptoms.** Starting a container fails with a vague message such as `startup for container '201' failed`.

**Likely causes.** A mount point (`mp0`) whose host path or storage is missing; a corrupted container filesystem after a power cut; a container configuration feature that is no longer supported; an unprivileged container whose files have the wrong ownership after a manual restore or migration; a full storage.

**Diagnose.** The generic error hides the real reason, so start the container in debug mode, which prints the low-level LXC log:

```bash
pct start 201 --debug
```

Read the output from the bottom up; look for lines containing `ERROR`, `Failed to mount`, `No such file or directory` or `Permission denied`. In a second terminal, `journalctl -f` while starting can reveal additional messages. Also check:

```bash
pct config 201
pvesm status
ls -ld /tank/shared        # host path of a bind mount, if used
```

Proxmox staff advise using `pct start --debug` rather than running the lower-level `lxc-start` tool directly, because `pct` sets up storage and configuration that `lxc-start` alone does not.

**Safe solution.**

- **Missing mount point source:** restore or create the path, or bring the storage online.
- **Filesystem errors:** with the container stopped, run `pct fsck 201` to check its root volume.
- **Ownership problems** in unprivileged containers: the files must be owned by the mapped IDs (container root 0 = host 100000, as in Chapter 18). Fix carefully, only on the affected paths.
- **Storage full:** see Section 40.8.

**Verify.** `pct start 201` succeeds, `pct status 201` shows `running`, and the Samba share answers from `admin-pc`.

## 40.8 Storage full

**Symptoms.** VMs freeze or pause with an `io-error` status; backups fail with "no space left on device"; the web interface misbehaves; the storage Summary shows 100%.

**Likely causes.** The root filesystem filled by logs, ISO images or backups to `local`; `tank-zfs` full of snapshots; `pbs01-store1` full because retention or garbage collection is not running; or — very commonly — an **overcommitted LVM-thin pool**.

**Thin pool overcommit explained.** `local-lvm` is thin-provisioned: a VM with a 64 GB disk uses only the space it has actually written. You can therefore allocate more virtual disk space than the pool physically has. That is convenient until the guests together write more data than fits. When the thin pool reaches 100% data or metadata usage, writes fail and VMs are paused with IO errors.

**Diagnose.**

```bash
df -h /
lvs                     # Data% and Meta% for pve/data
pvesm status
zfs list -o name,used,avail,refer -t all | head -30
du -xh --max-depth=1 /var/lib/vz | sort -h
```

Example output (illustrative — your values will differ):

```text
  LV   VG  Attr       LSize   Pool Data%  Meta%
  data pve twi-aotz-- 348.82g      97.41  3.10
```

Data% above about 90% on the thin pool needs urgent action.

::: {.screenshot id="fig-40-03"}
**Figure 40.3 —** local-lvm storage Summary showing usage approaching capacity.
*Capture:* Datacenter → pve01 → local-lvm → Summary, usage gauge and usage-over-time graph, Week (maximum).
:::

**Safe solution.**

1. **Free space without deleting guest data:** remove unneeded snapshots (**VM → Snapshots → Remove**), old ISO images and old backups on `local`, and unused disks (VM → Hardware → *Unused Disk*).
2. **Reclaim deleted blocks:** make sure guest disks have *Discard* enabled (Chapter 36), then run `fstrim -av` inside Linux VMs and `pct fstrim 201` for containers.
3. **Move a disk** to storage with space: **VM → Hardware → Disk Action → Move Storage** to `tank-zfs`.
4. **Grow the pool** if the volume group has free space (`vgs` shows `VFree`): `lvextend -L +50G pve/data`.

::: warning
**Deleting snapshots, backups or unused disks is permanent.** Before removing any, check which guest and date it belongs to, and that a recent good backup exists on `pbs01-store1`. If you remove the wrong item, the only recovery is restoring from backup. Never delete files directly from `/dev/pve/` or `/var/lib/vz/images/`; use the web interface or `pvesm free`.
:::

After freeing space, resume paused VMs with `qm resume <vmid>` (or reboot them if their filesystems report errors).

**Verify.** `lvs` shows thin pool Data% well below 90%, paused VMs are running, and a test backup succeeds. Then prevent a repeat: monitor pool usage weekly (Chapter 37) and keep total allocation within what you can afford if guests fill their disks.

## 40.9 A backup failed

**Symptoms.** A backup job email or the Task History reports `ERROR` for one or more guests.

**Likely causes.** Target storage full or offline (`pbs01` down, NFS share unmounted); authentication to PBS failed (password or token changed, certificate fingerprint changed after PBS reinstall); a guest locked by another operation; snapshot mode failing for a container on storage that does not support snapshots; the QEMU guest agent freeze timing out.

**Diagnose.** Open the failed task and read the full output for each guest. Then:

```bash
pvesm status                       # is pbs01-store1 active?
ping -c 3 192.168.10.12
qm config 110 | grep lock
pct config 201 | grep lock
journalctl -u pvescheduler --since today
```

**Safe solution.** Restore connectivity or space on the target; update the PBS credential or fingerprint in **Datacenter → Storage → pbs01-store1 → Edit** if PBS changed; clear stale locks as in Section 40.6 only after confirming nothing is running; for containers that cannot be snapshotted, use *suspend* or *stop* mode for that guest. Then run the job manually with **Datacenter → Backup → Run now**.

::: {.screenshot id="fig-40-04"}
**Figure 40.4 —** Failed backup task output showing an error for one guest.
*Capture:* Task History filtered on Errors, vzdump task opened, Output tab showing the per-guest ERROR line (create the failure by temporarily disabling pbs01-store1 in the lab).
:::

**Verify.** The manual run completes with `TASK OK` for every guest, and the backup appears in `pbs01-store1`'s content list. Restore-test it next month as usual.

## 40.10 Permission denied

**Symptoms.** In the web interface, a user sees "Permission check failed" or buttons are missing; on the command line, an operation returns `Permission denied`.

**Likely causes.** For Proxmox VE users: no ACL for that path, or the role lacks a privilege. For API tokens: privilege separation without a token ACL. For files: wrong Linux ownership or mode; unprivileged container ID mapping; trying to write to `/etc/pve` as a non-root user.

**Diagnose.**

```bash
pveum user permissions operator1@pve
pveum user permissions operator1@pve --path /vms/110
ls -l <path>
id                        # who am I, which groups?
```

**Safe solution.** Grant the minimal additional role on the narrowest path (Chapter 38). For files, correct ownership on only the affected paths. Do not "fix" permission errors by running everything as `root@pam` or with `chmod 777`.

**Verify.** The user can perform the specific action and still cannot perform actions outside their role.

## 40.11 "User is not in the sudoers file"

**Symptoms.** Inside a Debian VM or container, `sudo apt update` as `htadmin` prints `htadmin is not in the sudoers file` or `sudo: command not found`.

**Likely causes.** During the Debian installation, a root password was set, so the installer did not add the first user to the `sudo` group; or the container template does not include `sudo` at all.

**Diagnose.**

```bash
id htadmin          # is 'sudo' in the groups list?
which sudo
```

**Safe solution.** Become root with `su -` (using the root password set at installation), or for a container use `pct enter 202` on the host. Then:

```bash
apt install sudo
usermod -aG sudo htadmin
```

Log out and back in (group membership is read at login).

**Verify.** `sudo -l` as `htadmin` lists `(ALL : ALL) ALL`, and `sudo apt update` works.

## 40.12 Docker cannot start

**Symptoms.** On `vm-docker01`, `docker ps` reports `Cannot connect to the Docker daemon`, or `systemctl status docker` shows *failed*. Containers in Traefik's stack are down.

**Likely causes.** A syntax error in `/etc/docker/daemon.json`; `/var/lib/docker` on a full disk; a package conflict after mixing Debian's `docker.io` package with Docker's official packages; or, if Docker is running inside an LXC container instead of a VM, missing nesting features (Section 40.13).

**Diagnose.**

```bash
systemctl status docker containerd
journalctl -u docker -b --no-pager | tail -40
df -h /var/lib/docker
python3 -m json.tool /etc/docker/daemon.json   # validates JSON syntax
dpkg -l | grep -E 'docker|containerd'
```

**Safe solution.** Fix the JSON syntax (a trailing comma is the classic culprit), free disk space (`docker system df` shows usage; prune unused images with care), or remove conflicting packages and reinstall from Docker's repository as in Chapter 25. Then `systemctl restart docker`.

**Verify.** `docker ps` lists the Traefik, website and Uptime Kuma containers as *Up*, and `https://www.example.com` (in your lab, your own domain) answers through Traefik.

## 40.13 LXC nesting issues

**Symptoms.** Inside a container, Docker, systemd services or other container tools fail with errors mentioning `cgroup`, `apparmor`, `keyctl` or `permission denied`; some services in a newer distribution fail to start.

**Likely causes.** Running containers inside a container ("nesting") requires the *nesting* feature, and in unprivileged containers often *keyctl* too. Some modern systemd features in recent guest distributions also expect nesting to be enabled.

**Diagnose.**

```bash
pct config 200 | grep features
pct start 200 --debug    # if it will not start at all
```

**Safe solution.** Enable the features with the container stopped, in **CT → Options → Features** or:

```bash
pct set 200 --features nesting=1,keyctl=1
```

::: production
**Lab versus production.** HT Lab runs Docker in a VM (`vm-docker01`) rather than in a container precisely to avoid these issues and to keep a stronger isolation boundary. Nesting in an unprivileged container is acceptable for experiments; for internet-facing Docker workloads, prefer a VM.
:::

**Verify.** The service or Docker starts inside the container, and `pct config 200` shows the features line.

## 40.14 Samba permission problems

**Symptoms.** Users can see the `shared` share on `ct-files01` (201) but get "Access denied" when opening or saving files; or files saved by one user cannot be edited by another.

**Likely causes.** The Linux permissions on `/srv/samba/shared` do not allow the Samba user; the share's `valid users` or `write list` excludes the user; the user exists in Linux but has no Samba password; the bind-mounted data from `/tank/shared` is owned by host IDs that do not map into the unprivileged container (Chapter 18 and Chapter 34).

**Diagnose.** Inside `ct-files01`:

```bash
testparm -s                       # check smb.conf syntax and effective config
pdbedit -L                        # Samba users
ls -ln /srv/samba/shared | head   # numeric ownership
smbstatus                         # current connections and locks
```

On `pve01`, compare the numeric ownership of the same directory:

```bash
ls -ln /tank/shared | head
```

In an unprivileged container, a file owned by UID 1000 inside the container must be owned by UID 101000 on the host.

**Safe solution.** Correct the share configuration (for example `force group = smbshare` and `create mask = 0660`, `directory mask = 2770`) and reload Samba with `systemctl reload smbd`. Fix ownership on the host with the mapped IDs, scoped to the share:

::: warning
**A recursive `chown` on the wrong path can break a container or the host.** Double-check the path, run `ls -ln` first, and take a snapshot or backup of `ct-files01` before changing ownership. To recover, restore the container's backup or reverse the `chown` using the original IDs you recorded.
:::

```bash
# On pve01: map container uid/gid 1000 -> host 101000
chown -R 101000:101000 /tank/shared
```

**Verify.** From `admin-pc`, create, edit and delete a file in the share as two different users.

## 40.15 Bridge misconfiguration

**Symptoms.** Guests on `vmbr0` have no network or only reach each other; the host itself works. Or guests with a VLAN tag cannot reach their gateway.

**Likely causes.** Guest NIC attached to `vmbr1` (the isolated bridge) by mistake; `vmbr0` not VLAN-aware while guests use VLAN tags; the switch port not configured as a trunk for those VLANs (Chapter 21); the guest firewall enabled with no allow rules; a duplicate MAC address after cloning without regenerating it.

**Diagnose.**

```bash
qm config 110 | grep net
pct config 201 | grep net
bridge link                 # which interfaces are attached to which bridge
bridge vlan show            # VLANs allowed per port
cat /etc/network/interfaces
```

**Safe solution.** Attach the guest NIC to the correct bridge and tag in the guest's Hardware/Network tab; make `vmbr0` VLAN-aware if you use tags; correct the switch trunk; review guest firewall rules; generate a new MAC address for clones.

**Verify.** From the guest: `ping 192.168.10.1` and `ping 1.1.1.1` succeed; from `admin-pc`, the guest's service answers.

## 40.16 DNS failures

**Symptoms.** `apt update` fails with `Temporary failure resolving`; `ping 1.1.1.1` works but `ping deb.debian.org` does not; ACME orders fail.

**Likely causes.** Wrong or unreachable DNS server in `/etc/resolv.conf` (host) or in a container's DNS settings; the router's DNS service down; firewall blocking outbound port 53; a typo in the search domain.

**Diagnose.**

```bash
cat /etc/resolv.conf
ping -c 2 1.1.1.1
getent hosts deb.debian.org
# If 'dig' is installed (package bind9-dnsutils):
dig @192.168.10.1 deb.debian.org
```

**Safe solution.** Set the DNS server to `192.168.10.1` (and optionally a public resolver as backup) in **pve01 → System → DNS**, or the container's **DNS** tab. For VMs, fix the guest's network configuration. Restart the router's DNS if it has stopped.

**Verify.** `getent hosts deb.debian.org` returns an address and `apt update` succeeds.

## 40.17 SSL certificate problems

**Symptoms.** The browser shows a certificate error that was not there before; `pveproxy` fails to start with an error about `pve-ssl.pem` or `pveproxy-ssl.pem`; the certificate shows the wrong host name or has expired.

**Likely causes.** The host name or IP changed after installation; a custom certificate was uploaded with a mismatched key; an ACME certificate failed to renew; the system clock is wrong (certificates appear "not yet valid" or expired).

**Diagnose.**

```bash
timedatectl
openssl x509 -in /etc/pve/local/pve-ssl.pem -noout -subject -dates \
  -ext subjectAltName
ls -l /etc/pve/local/pveproxy-ssl.*
journalctl -u pveproxy -b --no-pager | tail -20
```

**Safe solution.**

- Fix the clock first if it is wrong.
- If a custom or ACME certificate (`pveproxy-ssl.pem`/`.key`) is the problem, remove it through **pve01 → System → Certificates → Delete Custom Certificate**, which makes `pveproxy` fall back to the self-signed one, then re-issue.
- To regenerate the node's self-signed certificate (for example after a host name change), run:

::: warning
**Regenerating certificates changes the fingerprint that other systems trust.** Back up `/etc/pve/local/` first (`cp -a /etc/pve/local /root/pve-local-backup`). After regenerating, clients that pinned the old fingerprint — including PBS storage entries on other nodes and API clients — may need updating. Do not delete the cluster CA files (`/etc/pve/pve-root-ca.pem` and `/etc/pve/priv/pve-root-ca.key`) unless the official documentation directs you to.
:::

```bash
pvecm updatecerts --force
systemctl restart pveproxy
```

::: {.screenshot id="fig-40-05"}
**Figure 40.5 —** pve01 → System → Certificates listing pve-ssl.pem with issuer, subject alternative names and expiry.
*Capture:* Certificates panel with the certificate list visible; fingerprint may be blurred.
:::

**Verify.** `openssl s_client -connect 192.168.10.10:8006 </dev/null 2>/dev/null | openssl x509 -noout -subject -dates` shows the expected name and dates, and the browser (with the CA trusted as in Chapter 38) shows no warning.

## 40.18 Reverse proxy errors (502, 404, certificate)

**Symptoms.** Visitors to `https://www.example.com`, `app.example.com` or `status.example.com` see a *502 Bad Gateway*, a *404 page not found* from Traefik, or a certificate warning.

**Likely causes.**

- **502** — Traefik reached no healthy backend: the backend container is down, on a different Docker network, or the service port label is wrong.
- **404** — no Traefik router matches the request: a host rule typo, the wrong entry point, or labels not applied because the container was not recreated.
- **Certificate error** — Let's Encrypt issuance failed (ports 80/443 not forwarded to `192.168.10.110`, DNS not pointing at `203.0.113.10`, rate limits), so Traefik serves its default self-signed certificate.

**Diagnose.** On `vm-docker01`:

```bash
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker logs traefik --since 30m | tail -50
docker network inspect proxy | grep -A2 Name
curl -I -H 'Host: www.example.com' http://127.0.0.1
```

**Safe solution.** Start the backend; put it on the same Docker network as Traefik; correct the router rule and `loadbalancer.server.port` labels; run `docker compose up -d` to recreate containers after label changes; check port forwarding and public DNS for certificates, and use Let's Encrypt's staging server while fixing issuance to avoid rate limits.

**Verify.** `curl -I https://www.example.com` from outside the network returns `HTTP/2 200` and the certificate issuer is Let's Encrypt; `status.example.com` remains restricted to LAN and VPN.

## 40.19 Migration failures

**Symptoms.** A migration from `pve01` to `pve02` (Chapter 33) fails with messages such as `can't migrate local disk`, `storage 'local-lvm' not available on node`, `VM is locked`, or a CPU-related error at the destination.

**Likely causes.** Local disks without the *with local disks* option; the target storage does not exist on the destination node; a CD-ROM still pointing at a local ISO; CPU type `host` on dissimilar processors; insufficient memory on the destination; a stale lock; nodes running different major versions; cluster lost quorum.

**Diagnose.**

```bash
qm config 100                 # disks, cdrom, cpu, lock
pvecm status                  # quorate?
pvesm status --target pve02   # storages usable on both nodes
```

The migration task log names the failing check.

**Safe solution.** Eject local ISOs (set CD/DVD to *Do not use any media*); use online migration with local disks and a matching target storage:

```bash
qm migrate 100 pve02 --online --with-local-disks \
  --targetstorage local-lvm
```

Use a generic CPU type for VMs that need to migrate between different processors; free memory on the destination; restore quorum before migrating (Chapter 41).

**Verify.** The task ends with `TASK OK`, `qm list` on `pve02` shows the VM running, and the service answers.

## 40.20 High memory usage

**Symptoms.** The node Summary shows memory at 90% or more; you receive alerts; guests may or may not feel slow.

**Likely causes.**

- **ZFS ARC** — on hosts with ZFS, the ARC deliberately uses spare RAM for caching and is counted as "used".
- **Linux page cache** — harmless and reclaimable.
- **Guest allocations** — VMs using all their configured memory, as most eventually do.
- **Ballooning** — if minimum memory is set too high, the host has nothing to reclaim.
- **A real leak or runaway process** on the host.

**Diagnose.**

```bash
free -h
arc_summary | grep -A3 "ARC size"
cat /sys/module/zfs/parameters/zfs_arc_max
cat /proc/pressure/memory
ps aux --sort=-rss | head -10
```

If *available* memory is healthy and memory pressure is zero, the "high" usage is cache doing its job. If swap is growing and memory pressure is non-zero, you have a real shortage.

**Safe solution.** Limit the ARC (Chapter 36), reduce oversized guest allocations, set realistic balloon minimums, or add RAM. Do not "drop caches" on a schedule — it only makes the system slower until the cache refills.

**Verify.** After a week, memory pressure stays near zero and swap use does not grow.

## 40.21 Unexpected host shutdown or reboot

**Symptoms.** `pve01` restarted or powered off with nobody touching it; guests were down; uptime is short.

**Likely causes.** Power cut or failing power supply unit (PSU); overheating (dust, failed fan) triggering a thermal shutdown; a kernel panic; a hardware watchdog reset (in a cluster with High Availability, a node that loses quorum fences itself — Chapter 42); someone pressing the power button; failing RAM.

**Diagnose.** Start with the previous boot's log:

```bash
journalctl --list-boots
journalctl -b -1 -e          # the end of the previous boot
journalctl -b -1 -k | tail -50   # kernel messages before the event
journalctl -b -1 | grep -iE 'thermal|temperature|panic|watchdog|power'
```

If the last lines show a clean `systemd` shutdown sequence, something requested a shutdown (a user, the power button, a UPS daemon). If the log simply stops mid-stream with no shutdown messages, power was lost or the system hung or reset abruptly.

If `journalctl --list-boots` shows only the current boot, the journal is not persistent. Enable it so the next incident is recorded:

```bash
mkdir -p /var/log/journal
systemd-tmpfiles --create --prefix /var/log/journal
systemctl restart systemd-journald
```

Traditional tools such as `last -x` (listing shutdowns and reboots from the `wtmp` file) are no longer provided by default on Debian 13, which replaced them with the `wtmpdb` package. If you install `wtmpdb` (and `libpam-wtmpdb`), `wtmpdb last` gives similar information; otherwise rely on `journalctl --list-boots`.

Check temperatures and hardware health:

```bash
apt install lm-sensors     # optional
sensors
smartctl -a /dev/nvme0 | grep -i temp
```

Also check the server's firmware event log (in the BIOS/UEFI setup or remote management interface) and any UPS logs.

**Safe solution.** Clean dust and check fans; reseat or replace a suspect PSU; run a memory test (the Proxmox VE installer ISO offers *Advanced Options → Test Memory (memtest86+)*, with Secure Boot turned off, or use a dedicated tool) if you see kernel panics; add a UPS with a shutdown daemon if power is unreliable.

**Verify.** Uptime grows normally over the following weeks; temperatures under load remain within the hardware's specification; the persistent journal is recording boots.

## 40.22 Problem-to-chapter quick reference

| Problem | Section | Background chapter |
|---|---|---|
| Web UI, SSH, IP | 40.3–40.5 | 8, 19, 20, 22 |
| VM/CT will not start | 40.6–40.7 | 13, 17, 18 |
| Storage full, backup failed | 40.8–40.9 | 10, 11, 31, 32 |
| Permissions, sudo | 40.10–40.11 | 13, 38 |
| Docker, nesting, Samba | 40.12–40.14 | 18, 24, 25 |
| Bridge, DNS | 40.15–40.16 | 20, 21 |
| Certificates, reverse proxy | 40.17–40.18 | 27, 38 |
| Migration | 40.19 | 33, 41 |
| Memory, shutdowns | 40.20–40.21 | 36, 37 |

Table 40.1 — Where to look for background on each problem

## 40.23 Security and safety considerations

- **Most fixes in this chapter are reversible; a few are not.** Removing locks, deleting snapshots, regenerating certificates and changing ownership recursively all carry warnings for that reason.
- **Do not disable security to make a problem go away.** Turning off the firewall, AppArmor or authentication may hide the symptom but leaves the system exposed. If you disable something temporarily, write down that you did so and re-enable it.
- **Prefer the console to remote sessions** when changing networking, SSH or the firewall.
- **Protect diagnostic output** — logs and configs can contain addresses, user names and secrets.

## 40.24 Common mistakes

- Changing several things at once and not knowing which one helped.
- Restarting services repeatedly without reading the log that explains the failure.
- Running `qm unlock` while a backup is still running.
- Deleting files directly from storage directories instead of through Proxmox tools.
- Using `chmod 777` or privileged containers to bypass permission problems.
- Forgetting `/etc/hosts` when changing the host's IP address.
- Assuming high memory usage is a fault without checking *available* memory and pressure.
- Not enabling a persistent journal, so the cause of a crash is lost.

## 40.25 Troubleshooting the troubleshooting

When a problem does not match any section here:

| Symptom | Next step |
|---|---|
| Error message not covered | Search the exact message in the Proxmox VE documentation and forum; include `pveversion -v` output when asking for help |
| Problem began after an update | Check `/var/log/apt/history.log`; try the previous kernel; check the release notes' known issues |
| Intermittent problem | Note the times it happens; compare with graphs and backup schedules |
| Multiple unrelated symptoms at once | Suspect a common cause: full disk, failing disk, network, clock, memory |
| You are out of your depth on a production system | Stop changing things, restore service from backup if necessary, and seek professional support |

Table 40.2 — When the problem is not listed

## 40.26 Practical exercise: break and fix HT Lab

Work through these controlled faults on HT Lab, using only test guests or guests with fresh backups. For each, write down the symptom you see before applying the fix.

1. **Stale lock.** Set a fake lock on `vm-debian01` with `qm set 100 --lock backup`, try to start it, read the error, then clear it with `qm unlock 100`.
2. **Missing mount point.** Stop `ct-debian01` (200), add a bind mount to a non-existent path (`pct set 200 --mp0 /mnt/does-not-exist,mp=/mnt/test`), try to start it, run `pct start 200 --debug`, find the error, then remove the mount point with `pct set 200 --delete mp0`.
3. **DNS failure.** In `ct-debian01`, set the DNS server to an unused address (`192.168.10.250`) in the DNS tab, run `apt update`, observe the error, then restore `192.168.10.1`.
4. **Permission denied.** Log in as `operator1@pve` (Chapter 38) and try to edit `vm-docker01`'s hardware. Confirm the permission error, then verify with `pveum user permissions operator1@pve --path /vms/110`.
5. **Sudo.** In `ct-debian01`, create a user without sudo membership, try `sudo`, then fix it.
6. **Previous boot.** Reboot `pve01` in your maintenance window and use `journalctl -b -1 -e` to read the end of the previous boot's log, confirming a clean shutdown sequence.

## 40.27 Verification checklist

- [ ] I can reach the `pve01` physical console without network access.
- [ ] I know the five first-response checks and the health-check script.
- [ ] I can recover web interface access after a stopped service or bad network change.
- [ ] I know how to identify and safely clear a stale VM lock.
- [ ] I can run `pct start <id> --debug` and find the failing line.
- [ ] I can read thin pool usage with `lvs` and know three ways to free space.
- [ ] I can explain why high memory usage on a ZFS host is often harmless.
- [ ] The journal on `pve01` is persistent and `journalctl --list-boots` shows previous boots.
- [ ] I completed the break-and-fix exercise and recorded each fault in my notes.

## 40.28 Chapter summary

Most Proxmox VE problems fall into a small number of families: access (web interface, SSH, IP configuration), guests that will not start (virtualisation disabled, locks, missing storage, container mount and ownership errors), full storage (particularly overcommitted thin pools), backups, permissions, guest-level issues (`sudo`, Docker, nesting, Samba), networking (bridges, DNS), certificates and reverse proxies, migrations, memory and unexpected shutdowns. Each yields to the same approach: observe the symptom precisely, check the likely causes with read-only commands, apply the least risky fix with a backup or snapshot ready, and verify. The debug start for containers, the task log for every operation, `lvs` for thin pools, `journalctl -b -1` for crashes and the first-response checks will solve the majority of problems you meet — and a persistent journal and good backups will cover most of the rest.

## 40.29 Review questions

1. List the five first-response checks from Section 40.2.
2. The web interface is unreachable and `systemctl status pve-cluster` shows it has failed. Name two likely causes.
3. How do you check whether hardware virtualisation is enabled on `pve01`?
4. What must you confirm before running `qm unlock`?
5. Why is `pct start 201 --debug` more useful than the GUI error message?
6. Explain thin pool overcommit and the command that shows how full the pool is.
7. A Debian VM user sees "not in the sudoers file". What caused it and how do you fix it?
8. Which two container features are usually needed to run Docker inside an unprivileged LXC container, and why does HT Lab use a VM instead?
9. What is the difference between a 502 and a 404 error from Traefik?
10. How can you tell from the previous boot's journal whether a shutdown was clean or a sudden power loss?
