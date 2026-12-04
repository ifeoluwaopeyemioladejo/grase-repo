# Part Six — Hosting Real Services {#part6}

Up to this point, HT Lab has been a well-built empty house. You have installed Proxmox Virtual Environment (Proxmox VE) on pve01, given it sensible storage, learned to create virtual machines (VMs) and Linux containers (LXC), built a bridge-based network, put a firewall in front of it and opened a WireGuard tunnel so that you can administer everything from outside without exposing the management interface. All of that is necessary groundwork, but none of it is the reason anyone buys a server. People buy servers to *run things*.

Part Six is where HT Lab starts doing useful work. Over six chapters you will turn the guests you prepared earlier into services that a small office, a school department or a serious home user would recognise:

- **Chapter 24** turns the unprivileged container ct-files01 into a Samba file server with a general share, a restricted finance share and a read-only public share, all reachable from Windows, macOS and Linux.
- **Chapter 25** builds vm-docker01, a Debian 13 VM dedicated to Docker, installs Docker Engine and the Compose plugin from Docker's official repository, and sets out a tidy, backup-friendly layout for application "stacks".
- **Chapter 26** publishes your first website from an nginx container and shows you how internal and public Domain Name System (DNS) records point people at it.
- **Chapter 27** puts Traefik, a reverse proxy, in front of everything so that `www.example.com`, `app.example.com` and `status.example.com` share one public address, receive free Let's Encrypt certificates automatically and are protected by sensible defaults.
- **Chapter 28** builds ct-db01, a PostgreSQL database container that only accepts connections from the Docker host, and gives it nightly, application-consistent backups.
- **Chapter 29** ties the whole environment together, adds Uptime Kuma monitoring, and leaves you with a documented architecture and a set of runbook pages.

Two principles run through every chapter in this part. The first is **separation**: each service lives in the guest best suited to it, talks only to the guests it needs, and can be backed up, restored or rebuilt on its own. The second is **least exposure**: only Traefik on ports 80 and 443 faces the internet, administration happens over the VPN you built in Chapter 23, and the Proxmox web interface on port 8006 is never forwarded or proxied — not even "temporarily".

By the end of Part Six you will have a small but genuinely useful self-hosted environment. Part Seven then makes sure you never lose it.
