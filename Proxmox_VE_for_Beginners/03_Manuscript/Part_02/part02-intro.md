# Part Two — Installing and Configuring Proxmox {#part2}

In Part One you learned what virtualisation is, what Proxmox Virtual Environment (Proxmox VE) offers, and how the HT Lab is designed on paper. Part Two is where the paper plan becomes a running server. By the end of these four chapters, the spare computer you set aside for HT Lab will be **pve01** — a Proxmox VE 9.3 host at `192.168.10.10`, reachable from your administrator workstation, receiving updates, keeping accurate time, sending alerts and protected by a named administrator account rather than the all-powerful `root` login.

The four chapters follow the order you would use on a real job:

- **Chapter 5 — Preparing for Installation.** You download the official installer image, prove that it has not been corrupted or tampered with, write it to a USB flash drive, and set up the computer's firmware so that virtualisation features are switched on and the machine boots from the right device. You also reserve the host's address on your network so that nothing else can claim it.
- **Chapter 6 — Installing Proxmox VE.** A screen-by-screen walk through the installer: choosing the target disk and file system, setting the location, password and network, and confirming that the freshly installed host answers on the network.
- **Chapter 7 — Exploring the Proxmox Web Interface.** Your first login, how to handle the browser's certificate warning safely, and a guided tour of every area of the interface you will use for the rest of the book.
- **Chapter 8 — Essential Post-Installation Configuration.** The jobs every new host needs before it runs anything important: package repositories in the new Debian 13 format, updates, name resolution, time synchronisation, notifications, a personal administrator account, Secure Shell (SSH) hardening and a first backup of the host's own configuration.

::: note
**Work in order.** Each chapter assumes the one before it is finished. If you skip ahead — for example, logging in before you have checked the certificate fingerprint — you lose the safety checks that make the later chapters dependable.
:::

You will need the hardware described in Chapter 3, the HT Lab address plan from Chapter 4, a USB flash drive of at least 8 GB that you are happy to erase, and an administrator workstation (Windows, macOS or Linux) on the same network. Allow an evening for Chapters 5 and 6, and another for Chapters 7 and 8.
