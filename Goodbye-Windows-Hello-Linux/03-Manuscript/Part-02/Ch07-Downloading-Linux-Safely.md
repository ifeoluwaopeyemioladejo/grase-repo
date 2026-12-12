# Chapter 7 – Downloading Linux Safely

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Explain what an ISO image is and why you download one.
> - Choose the correct Linux Mint edition and architecture for your computer.
> - Download Linux Mint from the official website, a mirror or a torrent.
> - Verify the download with a SHA-256 checksum on Windows and on Linux.
> - Optionally verify the checksum file's GPG signature.
> - Recognise fake download sites, misleading advertisements and paid resellers.

## 7.1 What you are downloading

Linux Mint is distributed as an **ISO image**: a single file, usually two to three gigabytes, that contains an exact copy of a complete installation disc. The name comes from the ISO 9660 standard for CD file systems. You do not open an ISO image like a document. In Chapter 8 you will write it to a USB drive, which then starts the computer into Linux.

Because that one file will become the operating system controlling all your data, where it comes from matters a great deal.

## 7.2 Official sources only

Download Linux Mint only from **linuxmint.com**. Other distributions have their own official sites: ubuntu.com, debian.org, fedoraproject.org, zorin.com, mxlinux.org and lubuntu.me. Appendix B lists them all.

From the Linux Mint home page, follow the **Download** link. The download page offers each edition with links to:

- **Torrent** – a peer-to-peer download through a BitTorrent client.
- **Mirrors** – the same file hosted by universities, internet providers and companies around the world. Pick one in or near your country.

[SCREENSHOT SS-07-01: linuxmint.com download page for Linux Mint 27 "Adrien" Cinnamon. Annotate: (1) edition name and version, (2) torrent link, (3) mirror list with a UK mirror, (4) link to SHA-256 sums and GPG signature. VERIFY: Mint 27 stable page layout]
*Figure 7.1 – The official download page lists torrents, mirrors and the files you need to verify the download.*

Mirrors are run by third parties, which is exactly why you verify the file afterwards: the checksum lets you confirm that the mirror's copy is identical to the one the Mint team published.

> **✔ BEGINNER TIP** — Torrents are legal for free software and often the fastest option, but some workplaces and university networks block them. A direct mirror download is simpler for a first attempt.

[DIAGRAM DG-07-01: Trust chain for a safe download – Linux Mint team builds ISO → publishes SHA-256 sums file → signs sums file with GPG key → mirrors and torrent distribute ISO → you download ISO and sums file → compare checksum → (optionally) check signature.]
*Figure 7.2 – How checksums and signatures let you trust a file from a mirror you have never heard of.*

## 7.3 Choosing the right edition and architecture

Linux Mint comes in three desktop editions: Cinnamon, MATE and Xfce. This book uses **Cinnamon**, which Chapter 4 recommends for most computers that meet Mint's requirements. MATE and Xfce are lighter choices for older hardware.

**Architecture** describes the processor family the software is built for. Linux Mint is available only for 64-bit Intel and AMD processors, labelled **64-bit**, **amd64** or **x86-64** (the three names mean the same thing; "amd64" applies to Intel processors too). There is no 32-bit version (R-C07) and no ARM version, so Mint will not install on Windows-on-ARM laptops or Apple-silicon Macs.

> **ℹ IMPORTANT** — At the time of writing (December 2026), Linux Mint 27 "Adrien" is at beta stage, with the stable release expected around Christmas 2026 (R-B03). Do not install a beta on a computer you depend on. If the stable release is not yet available when you read this, use Linux Mint 22.3 "Zena", supported until April 2029 (R-B01), and upgrade later.

## 7.4 Downloading the ISO image and the checksum files

You need three files, all from the official download page:

1. The ISO image, for example `linuxmint-27-cinnamon-64bit.iso`. [VERIFY: exact Mint 27 ISO filename]
2. `sha256sum.txt` – a text file listing the SHA-256 checksum of every ISO image in the release (R-B08).
3. `sha256sum.txt.gpg` – a digital signature for that text file (needed only for Section 7.7).

Save all three into the same folder, such as `Downloads`. If your browser adds `.txt` to the signature file, or renames anything, correct the names before you continue.

## 7.5 Checking the SHA-256 checksum on Windows

A **SHA-256 checksum** is a 64-character fingerprint calculated from every byte of a file. Change a single byte, through corruption or tampering, and the fingerprint changes completely.

1. Open your **Downloads** folder in File Explorer.
2. Right-click an empty area of the folder and choose **Open in Terminal**. *A PowerShell window opens in that folder.*
3. Type the following, replacing the file name with yours, and press **Enter**:

```powershell
Get-FileHash .\linuxmint-27-cinnamon-64bit.iso -Algorithm SHA256
```

*Calculating takes a minute or so.*

*Example output (yours will differ):*

```text
Algorithm       Hash                                                                   Path
---------       ----                                                                   ----
SHA256          0F3A...(64 characters)...9B2C                                          C:\Users\...\linuxmint-27-cinnamon-64bit.iso
```

4. Open `sha256sum.txt` in Notepad and find the line for your ISO image.
5. Compare the two values. Capital and small letters do not matter; every character must otherwise match.

[SCREENSHOT SS-07-02: Windows Terminal showing Get-FileHash output beside Notepad displaying sha256sum.txt. Annotate: (1) hash from Get-FileHash, (2) matching line in sha256sum.txt, (3) ISO filename.]
*Figure 7.3 – Comparing the calculated checksum with the published one.*

Comparing 64 characters by eye is error-prone. Let PowerShell compare them for you by pasting the published value between the quotes:

```powershell
(Get-FileHash .\linuxmint-27-cinnamon-64bit.iso -Algorithm SHA256).Hash -eq "PASTE-THE-PUBLISHED-CHECKSUM-HERE"
```

The answer is **True** for a match or **False** for a mismatch.

**Check that it worked:** you saw **True**, or every character matched.

> **⚠ DATA LOSS WARNING** — If the checksums do not match, do not use the file. Delete it and download it again, ideally from a different mirror. A corrupt ISO image can fail in the middle of installation, after the installer has already changed your disk.

## 7.6 Checking the checksum on Linux

If you already have a Linux computer, open a terminal in the folder holding the three files. To display the checksum of the ISO image:

```bash
sha256sum -b linuxmint-27-cinnamon-64bit.iso
```

Better still, let the computer compare it against the published list. The `--ignore-missing` option skips the other editions listed in the file that you did not download:

```bash
sha256sum --check --ignore-missing sha256sum.txt
```

*Example output (yours will differ):*

```text
linuxmint-27-cinnamon-64bit.iso: OK
```

Anything other than `OK`, such as `FAILED`, means the file is damaged or altered.

Linux Mint also offers a graphical check: right-clicking an ISO image in the file manager can open a verification tool. [VERIFY: Mint 27 stable – ISO verification tool name and right-click menu entry]

## 7.7 Verifying the GPG signature

A checksum proves your ISO image matches `sha256sum.txt`. But if an attacker controlled the website, they could replace both the ISO image and the checksum file. The GPG signature closes that gap: only the holder of the Linux Mint team's private signing key can produce a valid signature for `sha256sum.txt`.

> **⛭ ADVANCED PROCEDURE** — This section uses GnuPG (`gpg`), which is preinstalled on Linux Mint and Ubuntu. On Windows you would need to install Gpg4win. *Prerequisite:* the three files from Section 7.4 in one folder and a terminal open there. *Risk:* none to your computer; a mistake only produces a confusing message. Beginners who confirmed the checksum in Section 7.5 or 7.6 can skip to Section 7.8.

1. Import the Linux Mint signing key, checking the fingerprint against the official Linux Mint Installation Guide before trusting it:

```bash
gpg --keyserver hkp://keys.openpgp.org:80 --recv-key 27DEB15644C6B3CF3BD7D291300F846BA25BAE09
```

[VERIFY: Linux Mint ISO signing key fingerprint and recommended keyserver, against the official installation guide]

2. Verify the signature:

```bash
gpg --verify sha256sum.txt.gpg sha256sum.txt
```

*Example output (yours will differ):*

```text
gpg: Signature made ...
gpg:                using RSA key 27DEB15644C6B3CF3BD7D291300F846BA25BAE09
gpg: Good signature from "Linux Mint ISO Signing Key <root@linuxmint.com>" [unknown]
gpg: WARNING: This key is not certified with a trusted signature!
gpg:          There is no indication that the signature belongs to the owner.
```

The line that matters is **Good signature**, together with a fingerprint that matches the official one. The **WARNING** is normal: it means you have not personally certified the key, not that anything is wrong. **BAD signature** means the checksum file has been altered; do not use the download.

**Check that it worked:** you saw "Good signature" and then confirmed the ISO checksum in Section 7.5 or 7.6.

### Why this matters: the 2016 Linux Mint website compromise

In February 2016, attackers broke into the Linux Mint website and changed a download link so that it pointed to a modified ISO image hosted on a server they controlled. The altered image contained a backdoor. The Mint team detected the change, took the site offline, and warned users to check the checksums of anything downloaded that day. [VERIFY: date (20 February 2016), affected edition (Linux Mint 17.3 Cinnamon) and details against the Linux Mint blog announcement]

People who verified their download against the genuine checksum would have spotted the mismatch. This is not a theoretical risk, and the same lesson applies to every operating system and every download. Linux is not immune to supply-chain attacks (R-F08).

## 7.8 Spotting fraudulent download sites

Fake download sites and misleading adverts are a bigger risk to most beginners than a hacked official site.

- **Check the address bar, not the page.** The domain must be exactly `linuxmint.com` (or `www.linuxmint.com`). Look-alike names with extra words or different endings are not official.
- **Ignore search adverts.** The first results for "download Linux Mint" may be paid adverts. Scroll past anything labelled "Sponsored" or type the address yourself.
- **Beware of fake buttons.** Download pages on unofficial sites often show large green **Download** or **Start Now** buttons that install unrelated software. The official page shows mirror names and file sizes, not flashing buttons.
- **Never run an `.exe` "Linux installer"** from an unofficial site. Linux Mint is distributed as an ISO image, not a Windows program.
- **Do not pay for Linux Mint.** It is free. Listings on online marketplaces selling "Linux Mint USB" or "Linux OS lifetime licence" are charging for something you can download legitimately at no cost, and you cannot know what has been put on the drive. Donations to the Mint project are welcome, but they are made on linuxmint.com and are optional.

[SCREENSHOT SS-07-03: Mock-up (not a real site) of a search results page showing a "Sponsored" result above the genuine linuxmint.com result. Annotate: (1) Sponsored label, (2) genuine domain. Create as a generic illustration; do not show any real third-party site or brand.]
*Figure 7.4 – Sponsored results can appear above the official site. Always check the domain.*

> **🔒 SECURITY WARNING** — If you have already run a program from an unofficial "Linux download" site, scan Windows with Microsoft Defender (**Windows Security ▸ Virus & threat protection ▸ Scan options ▸ Full scan**) and change any passwords you typed on that computer since.

## 7.9 Common mistakes

- **Skipping verification because the download "finished".** A completed download can still be corrupt or altered.
- **Comparing only the first and last few characters.** Use the PowerShell comparison or `sha256sum --check`.
- **Downloading the wrong architecture.** Mint is 64-bit Intel/AMD only.
- **Installing a beta on a main computer.** Use the stable release.
- **Treating the GPG WARNING as failure.** "Good signature" is the result that counts.

## 7.10 Troubleshooting

*Table 7.1 – Download and verification problems*

| Problem | Likely cause | What to do |
|---|---|---|
| Checksum does not match | Corrupt or incomplete download | Delete and download again from another mirror |
| `Get-FileHash` "cannot find path" | Wrong folder or file name | Use **Open in Terminal** in Downloads; type the first letters and press **Tab** |
| `sha256sum: no file was verified` | ISO and `sha256sum.txt` in different folders, or ISO renamed | Put both in one folder; restore the original name |
| `gpg: no public key` | Signing key not imported | Repeat step 1 of Section 7.7 |
| Download very slow | Distant mirror | Choose a nearer mirror or use the torrent |

## 7.11 Chapter summary

- An ISO image is a complete copy of the installation disc in one file.
- Download only from linuxmint.com and its listed mirrors or torrent.
- Choose Cinnamon, 64-bit; Mint has no 32-bit or ARM version.
- Always compare the SHA-256 checksum: `Get-FileHash` on Windows, `sha256sum --check` on Linux.
- A GPG signature check proves the checksum file itself is genuine; the 2016 website compromise shows why this matters.
- Avoid sponsored links, fake buttons, `.exe` "installers" and paid listings.

## 7.12 Practical exercises

1. Visit linuxmint.com by typing the address and identify the current stable release and its support period.
2. Download the Cinnamon ISO image and `sha256sum.txt`, and verify the checksum using the PowerShell `-eq` comparison.
3. (Advanced) On a Linux computer or live session, import the signing key and verify `sha256sum.txt.gpg`.
4. Search the web for "download Linux Mint" and identify which results are sponsored and which point to the official domain.

## 7.13 Key terminology

- **ISO image** – a single file containing an exact copy of an installation disc.
- **Mirror** – a third-party server hosting identical copies of official downloads.
- **Torrent** – a file shared peer-to-peer using the BitTorrent protocol.
- **Architecture** – the processor family software is built for (amd64/x86-64, ARM).
- **SHA-256 checksum** – a 64-character fingerprint used to confirm a file is unchanged.
- **GPG signature** – a cryptographic proof that a file was produced by the holder of a specific private key.
- **Supply-chain attack** – tampering with software before it reaches the user.
