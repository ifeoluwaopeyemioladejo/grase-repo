# Chapter 25 — Installing Docker and Docker Compose {#ch25}

Many of the applications people want to self-host — website servers, monitoring dashboards, wikis, photo galleries, password managers — are published first and foremost as **Docker images**. Learning to run them well opens up a huge catalogue of software. In this chapter you build **vm-docker01** (VM ID 110, 192.168.10.110), a Debian 13 virtual machine whose only job is to run Docker containers. You install Docker Engine and the Docker Compose plugin from Docker's official package repository, learn the handful of concepts you need to use them safely, and set up a tidy directory layout that makes updates and backups straightforward.

vm-docker01 will host the website in Chapter 26, the Traefik reverse proxy in Chapter 27 and the Uptime Kuma monitoring dashboard in Chapter 29.

## 25.1 Learning objectives

After this chapter you will be able to:

- explain why HT Lab runs Docker inside a VM rather than directly on Proxmox VE or (by default) in an LXC container;
- create vm-docker01 from the Debian template built in Chapter 15;
- install Docker Engine and the Compose plugin from Docker's official apt repository using a deb822 source file;
- describe images, containers, volumes, bind mounts and networks;
- write and run a Compose file, using a `.env` file for settings and keeping secrets out of version control;
- lay out stacks under `/opt/stacks/<name>` and update them safely with pinned image tags;
- plan backups of Compose files, volumes and databases;
- explain Docker's main security pitfalls, including the `docker` group and published ports bypassing a host firewall;
- weigh the trade-offs of running Docker inside an LXC container, and recognise Proxmox VE's OCI-image container feature.

**Prerequisites**

- The cloud-init template tpl-debian13 (ID 9000) from Chapter 15.
- Storage `tank-zfs` (Chapter 11) or `local-lvm` for the VM disk.
- The flat HT Lab network on `vmbr0` (Chapter 20) and firewall concepts from Chapter 22.
- SSH access as `htadmin` using a key (Chapters 13 and 15).

## 25.2 Docker in one page

In Chapter 16 you met the difference between *system containers* (LXC, which run a whole Linux userspace with its own init system) and *application containers* (Docker, which typically run one program). Figure 25.1 recaps it.

![Figure 25.1 — LXC system containers compared with Docker application containers](../../05_Diagrams/svg/d04-lxc-vs-docker.svg){#fig-25-01}

Docker vocabulary is small but precise:

- **Image** — a read-only, layered package containing an application and everything it needs (libraries, configuration defaults). Images are named `repository:tag`, for example `nginx:stable-alpine`. They are downloaded ("pulled") from a **registry**, most often Docker Hub.
- **Container** — a running (or stopped) instance of an image, with a thin writable layer on top. Containers are meant to be disposable: you delete and recreate them freely.
- **Volume** — storage managed by Docker (under `/var/lib/docker/volumes/`) that outlives containers. Use it for application data you do not need to edit by hand.
- **Bind mount** — a host directory mapped into a container, such as `./html:/usr/share/nginx/html`. Use it for configuration and content you want to see and edit directly.
- **Network** — a virtual network that containers join. Containers on the same user-defined network can reach each other by service name.
- **Docker Engine** — the background service (`dockerd`) plus the `docker` command-line client.
- **Docker Compose** — a tool that describes a group of containers, their volumes and networks in a YAML file (`compose.yaml`) and starts them with one command, `docker compose up -d`. In current Docker it is a plugin invoked as `docker compose` (with a space); the old stand-alone `docker-compose` (with a hyphen) is retired.

The crucial rule for beginners: **anything that must survive a container being recreated belongs in a volume or bind mount.** Data written inside the container's own layer disappears when the container is replaced during an update.

## 25.3 Why a VM for Docker

Proxmox VE itself is a hypervisor and should stay that way. Installing Docker on pve01 directly would mix a fast-moving application platform with the host's own networking and firewall, complicate upgrades and give every container a short path to the hypervisor. The Proxmox VE documentation's own recommendation is to run application containers such as Docker inside a QEMU/KVM VM.

A dedicated VM brings concrete benefits:

- **Isolation.** Docker containers share the VM's kernel, not the host's. A compromised container must still escape a full virtual machine to reach pve01.
- **Compatibility.** Docker expects to control its own networking (iptables/nftables rules), storage drivers and kernel features. Inside a VM it has all of these with no special settings.
- **Clean backups and snapshots.** The whole Docker host, including every container and volume, is one VM you can snapshot before an update and back up nightly.
- **Easy rebuild.** If Docker ever becomes tangled, you can rebuild vm-docker01 from the template, restore `/opt/stacks` and be running again quickly.

The cost is a little extra memory and disk for the VM's own operating system — a fair price for the separation. Section 25.13 covers the alternative of running Docker inside an LXC container.

## 25.4 Creating vm-docker01

### 25.4.1 In the web interface

1. In the resource tree, right-click **9000 (tpl-debian13)** and choose **Clone**.
2. Set **VM ID** to `110`, **Name** to `vm-docker01`, **Mode** to **Full Clone**, and **Target Storage** to `tank-zfs`.
3. When the clone finishes, select **110 › Hardware**: set **Processors** to 4 cores and **Memory** to 6144 MiB.
4. Select the disk (`scsi0`), choose **Disk Action › Resize**, and add 32 GiB so the disk becomes 64 GiB.
5. Select **Cloud-Init**: confirm the user is `htadmin` with your SSH public key, and set **IP Config (net0)** to static `192.168.10.110/24` with gateway `192.168.10.1`. Set DNS to `192.168.10.1` and the search domain to `htlab.internal`.
6. Under **Options**, enable **Start at boot** and confirm **QEMU Guest Agent** is enabled.
7. Start the VM.

::: {.screenshot id="fig-25-02"}
**Figure 25.2 —** Clone dialog creating VM 110 (vm-docker01) from template 9000 as a full clone on tank-zfs.
*Capture:* Right-click tpl-debian13 › Clone; dialog fields VM ID 110, Name vm-docker01, Mode Full Clone, Target Storage tank-zfs.
:::

::: {.screenshot id="fig-25-03"}
**Figure 25.3 —** Cloud-Init panel for vm-docker01 with static IP 192.168.10.110/24.
*Capture:* 110 (vm-docker01) › Cloud-Init, showing User htadmin, SSH key present (truncated), IP Config ip=192.168.10.110/24,gw=192.168.10.1.
:::

### 25.4.2 On the command line

From a root shell on pve01 the same steps are:

```bash
qm clone 9000 110 --name vm-docker01 --full --storage tank-zfs
qm set 110 --cores 4 --memory 6144 --onboot 1 --agent enabled=1
qm set 110 --ipconfig0 ip=192.168.10.110/24,gw=192.168.10.1 \
  --nameserver 192.168.10.1 --searchdomain htlab.internal
qm disk resize 110 scsi0 64G
qm start 110
```

If your template's disk is not `scsi0`, check with `qm config 110`. After boot, log in from your admin PC with `ssh htadmin@192.168.10.110`. Cloud-init images normally grow the root filesystem to fill the resized disk automatically; confirm with `df -h /`.

Bring the VM fully up to date and make sure the guest agent is installed:

```bash
sudo apt update && sudo apt full-upgrade
sudo apt install qemu-guest-agent
sudo systemctl enable --now qemu-guest-agent
```

## 25.5 Installing Docker Engine from Docker's repository

Debian's own archive contains a `docker.io` package, but it is maintained separately from Docker's releases and the Compose plugin naming differs. HT Lab follows Docker's official instructions and installs from Docker's apt repository, which provides Docker Engine (`docker-ce`), the command-line client, `containerd`, the Buildx plugin and the Compose plugin.

::: note
Docker publishes its Debian installation instructions at docs.docker.com/engine/install/debian/. Package names and steps occasionally change; the commands below follow the method current at the time of writing (a deb822 `.sources` file and a key in `/etc/apt/keyrings`). Check the page before you install, and follow it if it differs.
:::

First remove any conflicting packages that might have arrived from Debian's archive. On a fresh template there should be none, and `apt` simply reports that they are not installed:

```bash
sudo apt remove docker.io docker-compose docker-doc \
  docker-buildx podman-docker containerd runc
```

Install the prerequisites and Docker's signing key:

```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

Now create the repository definition in deb822 format — the same multi-line style you used for Proxmox's own repositories in Chapter 8. The suite is read from `/etc/os-release`, so on Debian 13 it becomes `trixie`:

```bash
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: $(. /etc/os-release && echo "$VERSION_CODENAME")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
```

Check the file reads as you expect (`cat /etc/apt/sources.list.d/docker.sources`; the `Suites:` line should say `trixie`), then install:

```bash
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
```

On Debian, the Docker service starts automatically after installation. Verify:

```bash
sudo systemctl status docker --no-pager
sudo docker version
sudo docker compose version
sudo docker run --rm hello-world
```

The `hello-world` container prints a short message explaining what just happened — Docker pulled an image, created a container, ran it and streamed its output — and `--rm` deletes the container afterwards.

::: {.screenshot id="fig-25-04"}
**Figure 25.4 —** SSH session to vm-docker01 showing `docker version`, `docker compose version` and the hello-world message.
*Capture:* Terminal on admin PC connected to htadmin@192.168.10.110; run the three commands; crop to the relevant output.
:::

### 25.5.1 Log rotation

By default, Docker stores each container's console output in JSON log files that grow without limit. Set a sensible default for all containers by creating `/etc/docker/daemon.json`:

```json
{
  "log-driver": "local",
  "log-opts": {
    "max-size": "10m",
    "max-file": "5"
  }
}
```

Restart Docker (`sudo systemctl restart docker`). The setting applies to containers created afterwards; existing containers keep their original logging settings until recreated.

### 25.5.2 Who may run docker?

Running `docker` requires access to the Docker daemon's socket, `/var/run/docker.sock`. Docker's post-installation guide suggests adding your user to the `docker` group so that you can omit `sudo`:

```bash
sudo usermod -aG docker htadmin
```

Log out and back in for the change to take effect.

::: warning
**The `docker` group is equivalent to root.** Any member can start a container that mounts the host's root filesystem and change anything on vm-docker01. Add only trusted administrators — in HT Lab, just `htadmin`. *Check:* `getent group docker`. *Undo:* `sudo gpasswd -d htadmin docker` and log out. If you prefer the extra step, leave the group empty and use `sudo docker`.
:::

## 25.6 Your first Compose stack

HT Lab keeps every application in its own directory under **`/opt/stacks/<name>`**. Each directory holds the `compose.yaml`, an optional `.env` file, and any bind-mounted configuration or content. This layout means that "back up `/opt/stacks`" captures every stack definition, and you always know where to look.

```bash
sudo mkdir -p /opt/stacks
sudo chown htadmin:htadmin /opt/stacks
mkdir /opt/stacks/hello && cd /opt/stacks/hello
```

Create `compose.yaml`:

```yaml
services:
  web:
    image: nginx:stable-alpine
    restart: unless-stopped
    ports:
      - "8080:80"
```

Start it and look around:

```bash
docker compose up -d
docker compose ps
curl -I http://localhost:8080
docker compose logs --tail 20
```

From your admin PC, browse to `http://192.168.10.110:8080` and you will see nginx's welcome page. Then stop and remove the stack:

```bash
docker compose down
```

`down` removes the containers and the stack's default network but *not* named volumes; add `-v` only when you deliberately want to delete the stack's volumes as well.

::: warning
**`docker compose down -v` deletes data.** It removes the stack's named volumes along with the containers. *Check first:* `docker volume ls` and read the `volumes:` section of the Compose file. *Recover:* only from a backup of the volume (Section 25.10), so take one before experimenting.
:::

## 25.7 Volumes, bind mounts and networks in practice

A slightly richer example shows each concept. It is for illustration; you will build the real website in Chapter 26.

```yaml
services:
  app:
    image: nginx:stable-alpine
    restart: unless-stopped
    volumes:
      - ./html:/usr/share/nginx/html:ro   # bind mount: your files
      - cache:/var/cache/nginx            # named volume: app data
    networks:
      - backend

volumes:
  cache:

networks:
  backend:
```

- The **bind mount** `./html` is relative to the stack directory, so the content lives at `/opt/stacks/<name>/html` where you can edit it and back it up with the Compose file. The `:ro` suffix makes it read-only inside the container — the web server can serve the files but not change them.
- The **named volume** `cache` is created and managed by Docker. Docker prefixes it with the project name (the directory name by default), so it appears in `docker volume ls` as `<name>_cache`.
- The **network** `backend` is a user-defined bridge network. Containers on it resolve each other by service name (`app`), which is how a web application finds its database container without hard-coded IP addresses.

Table 25.1 summarises when to choose each storage type.

| Need | Use | Example |
|---|---|---|
| Config or content you edit | Bind mount | `./html`, `./traefik.yml` |
| Application data, opaque to you | Named volume | Uptime Kuma database |
| Data that must leave the VM | External service | PostgreSQL on ct-db01 |
| Temporary scratch | Container layer or `tmpfs` | Caches |

Table 25.1 — Choosing storage for containers

## 25.8 Environment variables, .env files and secrets

Most images are configured with **environment variables**. Compose can read values from a file called `.env` in the stack directory and substitute them into `compose.yaml`:

```ini
# /opt/stacks/example/.env
TZ=Europe/London
APP_DOMAIN=app.example.com
DB_PASSWORD=<STRONG-PASSWORD>
```

```yaml
services:
  app:
    image: example/app:1.2.3
    environment:
      TZ: ${TZ}
      APP_DOMAIN: ${APP_DOMAIN}
      DB_PASSWORD: ${DB_PASSWORD}
```

Run `docker compose config` to see the file with all variables substituted — a quick way to catch a misspelt name, which Compose otherwise replaces with an empty string and a warning.

Handle secrets deliberately:

- **Protect `.env`.** Set `chmod 600 .env` so that only its owner can read it.
- **Never commit secrets.** If you keep stacks in a Git repository (recommended for change history), commit a `.env.example` with placeholders and add `.env` to `.gitignore`. The companion resources include `examples/docker/.env.example` in that style.
- **Prefer file-based secrets where the image supports them.** Many official images accept a `_FILE` variant (for example `POSTGRES_PASSWORD_FILE`) that reads the secret from a file, which Compose can supply through its `secrets:` section. Values in environment variables are visible to anyone who can run `docker inspect`.
- **Remember the `docker` group.** Anyone in it can read every container's environment. That is one more reason to keep it small.

## 25.9 Updating stacks safely

Images are updated by their publishers for features and security fixes. Updating a stack is a three-step routine:

```bash
cd /opt/stacks/<name>
docker compose pull
docker compose up -d
docker image prune
```

`pull` downloads newer images for the tags in the file; `up -d` recreates only the containers whose image or configuration changed; `image prune` removes old, unused images to reclaim disk space (it asks for confirmation).

**Pin your tags.** A tag such as `latest` can jump to a new major version overnight and break your service. Prefer a specific major or minor version (`traefik:v3.8`, `louislam/uptime-kuma:2`, or an exact release such as `nginx:1.x.y-alpine` where *x.y* is the version shown on Docker Hub). Upgrading then becomes a deliberate act: read the release notes, change the tag, pull, and start.

::: tip
Take a Proxmox snapshot of vm-docker01 before significant updates (Chapter 15): **110 › Snapshots › Take Snapshot**, or `qm snapshot 110 pre-update-$(date +%F)`. If the update misbehaves, roll back in seconds — then delete the snapshot once you are happy, because long-lived snapshots consume space and slow the disk.
:::

## 25.10 Backups for a Docker host

A Docker host has three kinds of state, and a good backup plan treats each correctly:

1. **Definitions** — `compose.yaml`, `.env` and configuration under `/opt/stacks`. Small, precious, and easy to copy. Keep them in Git as well (without secrets).
2. **Volume data** — Docker-managed volumes under `/var/lib/docker/volumes`. Back these up with the VM, or archive individual volumes with a throwaway container:

   ```bash
   docker run --rm -v <stack>_<volume>:/data:ro \
     -v /var/backups/docker:/backup alpine \
     tar czf /backup/<volume>-$(date +%F).tar.gz -C /data .
   ```

3. **Databases** — never rely on copying a live database's files. Use the database's own dump tool (`pg_dump`, `mariadb-dump`) so that the backup is consistent. HT Lab keeps its main database on ct-db01 and dumps it nightly (Chapter 28).

On top of these, Part Seven backs up the whole of vm-docker01 nightly to Proxmox Backup Server, so a complete rebuild is always possible. Application-level copies let you restore one stack without rolling back the entire VM.

## 25.11 Security essentials

### 25.11.1 Protect the Docker socket

The Docker socket `/var/run/docker.sock` is the remote control for the whole Docker host. Never expose the Docker API over TCP to the network, and think carefully before mounting the socket into a container: a container with the socket can start privileged containers and therefore control the VM. Traefik needs read access to discover containers (Chapter 27); you will see how to limit that risk there.

### 25.11.2 Published ports bypass the VM's firewall

When you publish a port with `ports: - "8080:80"`, Docker inserts its own packet-filtering rules so that traffic reaches the container. These rules are processed *before* the rules managed by tools such as UFW (Uncomplicated Firewall) or a hand-written nftables input chain inside the VM. The result surprises many people: **a port you published is reachable even if UFW says it is blocked.**

Practical defences:

- **Publish only what must be reachable.** Behind Traefik, application containers publish *no* ports; only Traefik publishes 80 and 443.
- **Bind to a specific address** when a port is only for local use: `"127.0.0.1:8080:80"` makes it reachable only from the VM itself.
- **Filter outside the VM.** The Proxmox VE firewall (Chapter 22) filters traffic at the VM's virtual network interface on the host, *before* it enters the VM, so Docker's rules inside cannot bypass it. In Chapter 22 you gave VM 110 the security groups `admin` (SSH and ping from `+management`) and `webserver` (HTTP and HTTPS), with input policy DROP — nothing else reaches the VM, whatever Docker publishes inside it.

::: {.screenshot id="fig-25-05"}
**Figure 25.5 —** Proxmox firewall rules for vm-docker01: security groups admin and webserver.
*Capture:* 110 (vm-docker01) › Firewall showing the security-group entries admin and webserver; Options shows firewall enabled and input policy DROP.
:::

::: warning
**Firewall change.** Setting input policy DROP on VM 110 without the `admin` group (or another SSH rule) will cut your SSH session. *Check first:* insert and enable the `admin` and `webserver` groups before enabling the firewall or changing the policy. *Recover:* use the VM's noVNC console from the Proxmox web interface, or disable the VM firewall under **110 › Firewall › Options**.
:::

### 25.11.3 Other good habits

- **Use official or well-maintained images** and read what an image does before running it.
- **Avoid `privileged: true`** and broad capability grants unless a vendor's documentation explains why they are needed.
- **Run containers as non-root** where the image supports it (`user:` in Compose).
- **Rootless mode.** Docker can run the entire daemon as an unprivileged user ("rootless mode"), which limits the damage of a container escape. It has limitations — for example, binding to ports below 1024 needs extra configuration — so HT Lab uses the standard installation, but rootless mode is worth reading about in Docker's documentation once you are comfortable.
- **Keep Docker and the VM updated** with the routine in Chapter 39.

## 25.12 Common mistakes and troubleshooting

Common mistakes:

- Typing `docker-compose` (old tool) instead of `docker compose`.
- Storing data inside the container layer, then losing it on update.
- Using `latest` tags and being surprised by a major upgrade.
- Publishing database or admin ports "just for testing" and forgetting them.
- Leaving a second Docker source file (for example an old `docker.list`) alongside `docker.sources`, which makes `apt update` complain about conflicting entries.

| Symptom | Likely cause | Fix |
|---|---|---|
| `permission denied ... docker.sock` | User not in `docker` group, or not logged out/in | Use `sudo`, or add to group and re-login |
| `apt update` errors about Docker repo or "conflicting values set for option Signed-By" | Duplicate or malformed source file | Keep only `docker.sources`; check `Suites: trixie` |
| `port is already allocated` | Another container or service uses the port | `sudo ss -tlnp`; change the published port |
| Container restarts in a loop | Application error or bad configuration | `docker compose logs <service>` |
| Variables empty in container | Misspelt name or `.env` not in stack directory | `docker compose config` |
| Disk filling up | Old images or unrotated logs | `docker system df`; `docker image prune`; Section 25.5.1 |

Table 25.2 — Docker troubleshooting

## 25.13 Advanced option: Docker inside an LXC container

Running Docker inside an LXC container is popular because containers start quickly and use less memory than a VM. It works, but it is *not* the configuration the Proxmox VE documentation recommends, and you should understand the trade-offs before choosing it.

To run Docker in a container you would normally:

- use an **unprivileged** container (never a privileged one for this purpose);
- enable the **`nesting`** feature, which allows a container to create its own nested namespaces and is required by Docker, and the **`keyctl`** feature, which some container runtimes need for the kernel key-management system call (**Options › Features** in the web interface, or `pct set <id> --features nesting=1,keyctl=1`);
- install Docker inside exactly as in Section 25.5.

The trade-offs are significant:

- **Shared kernel.** Docker's containers run on pve01's kernel. A kernel-level escape affects the hypervisor itself, not just a VM.
- **AppArmor and security profiles.** Proxmox confines containers with AppArmor. Some Docker features and images conflict with those profiles, and workarounds people find online often weaken them (for example by making the container privileged or unconfined). Avoid those.
- **Storage drivers.** Docker's preferred `overlay2` driver has depended on the filesystem under the container; on ZFS it requires a recent OpenZFS with overlayfs support. Problems here tend to show up as slow or failing image pulls.
- **Upgrades.** Changes in the host kernel, LXC or Docker can break nested setups after an update, with no easy rollback for the host.
- **Live migration.** Containers cannot be live-migrated between nodes, whereas VMs can (Chapter 33).

HT Lab therefore uses a VM. If you experiment with Docker in LXC, do it in a test container on the isolated bridge `vmbr1`, not in your production services.

::: version
**Proxmox VE OCI images for containers (technology preview).** Proxmox VE 9.1 introduced the ability to create LXC containers from OCI (Open Container Initiative) images — the image format Docker uses — pulled from a registry or uploaded manually. Depending on the image, Proxmox creates either a full system container or a lightweight "application container". This does *not* add a Docker engine to Proxmox; it converts images into LXC containers, and at the time of writing the feature is marked as a technology preview with known limitations (for example, updating a container to a newer image is not a simple in-place operation). Check the Proxmox VE release notes and documentation for its status in your version before relying on it. HT Lab continues to use Docker in a VM, which remains the documented approach for production workloads.
:::

## 25.14 Practical exercise — prepare vm-docker01

1. Clone tpl-debian13 to VM 110, vm-docker01, with 4 vCPUs, 6 GB RAM and a 64 GB disk at 192.168.10.110.
2. Install Docker Engine and the Compose plugin from Docker's repository using `docker.sources`.
3. Create `/etc/docker/daemon.json` with log rotation and restart Docker.
4. Add `htadmin` to the `docker` group and log in again.
5. Create `/opt/stacks/hello`, run nginx on port 8080 and view it from your admin PC.
6. Add UFW inside the VM (`sudo apt install ufw`), allow only SSH, enable it, and confirm port 8080 is *still* reachable from your admin PC. Explain why. Then disable UFW again (`sudo ufw disable`) — HT Lab relies on the Proxmox firewall.
7. Change the published port to `127.0.0.1:8080:80`, recreate the stack and confirm the page is no longer reachable from your admin PC but still works with `curl` on the VM.
8. Confirm the Proxmox firewall on VM 110 has the `admin` and `webserver` security groups from Chapter 22 and is enabled.
9. Tear down the `hello` stack with `docker compose down`.

## 25.15 Verification checklist

- [ ] VM 110 is running at 192.168.10.110 with 4 vCPUs, 6 GB RAM, 64 GB disk, start at boot enabled.
- [ ] `/etc/apt/sources.list.d/docker.sources` is the only Docker repository file and uses suite `trixie`.
- [ ] `docker version` and `docker compose version` work.
- [ ] `/etc/docker/daemon.json` sets log rotation.
- [ ] Only trusted administrators are in the `docker` group.
- [ ] `/opt/stacks` exists and is owned by `htadmin`.
- [ ] The Proxmox firewall on VM 110 is enabled with the `admin` and `webserver` groups only.
- [ ] No test stacks remain running.

## 25.16 Chapter summary

You built vm-docker01 as a dedicated Docker host and installed Docker Engine and the Compose plugin from Docker's official repository using a deb822 source file. You learned the core vocabulary — images, containers, volumes, bind mounts and networks — and the rule that persistent data must live outside the container. You set up `/opt/stacks/<name>` as a consistent home for each application, used `.env` files without leaking secrets, and adopted a pinned-tag update routine. You also met the main security traps: the `docker` group is root-equivalent, the Docker socket must be protected, and published ports bypass firewalls inside the VM, which is why HT Lab filters at the Proxmox firewall. Finally, you considered Docker in LXC and Proxmox's OCI-image containers as advanced options. In Chapter 26 you put vm-docker01 to work by hosting your first website.

## 25.17 Review questions

1. Give three reasons HT Lab runs Docker in a VM rather than on pve01 directly.
2. What is the difference between an image and a container?
3. When should you choose a bind mount, and when a named volume?
4. What does the `Suites:` line in `docker.sources` contain on Debian 13, and where does the value come from?
5. Why is membership of the `docker` group equivalent to root access?
6. Explain why a port published by Docker may be reachable even though UFW inside the VM blocks it. How does HT Lab protect against this?
7. What is the purpose of a `.env` file, and how should it be protected?
8. Write the command sequence to update a Compose stack, and explain why tags should be pinned.
9. Which two LXC features are normally enabled to run Docker inside a container, and what are two drawbacks of doing so?
10. What does Proxmox VE's OCI-image container feature do, and what is its support status at the time of writing?
