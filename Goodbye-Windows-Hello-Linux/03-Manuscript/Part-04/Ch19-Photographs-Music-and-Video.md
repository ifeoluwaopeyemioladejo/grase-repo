# Chapter 19 – Photographs, Music and Video

> **Learning objectives**
> By the end of this chapter you will be able to:
> - Install the multimedia codecs Linux Mint needs to play common audio and video formats
> - Import photographs from a camera, Android phone or iPhone, and organise them
> - Choose suitable applications for editing photos, including RAW camera files
> - Play music and video, and use streaming services such as Spotify
> - Record audio, record your screen and test your webcam
> - Understand the realistic options and limits for video editing on Linux

Linux Mint is well equipped for everyday photos, music and video, and several free applications are good enough for professional work. The gaps are in commercial creative software: Adobe Photoshop, Lightroom and Premiere Pro do not run on Linux, and the alternatives work differently.

## 19.1 Multimedia codecs

A **codec** (short for coder-decoder) is the software that turns a compressed file, such as an MP4 video or an MP3 song, into pictures and sound. Some popular formats are covered by **patents**: legal rights that require a licence fee in some countries. Because of this, Linux Mint does not install every codec automatically. It offers them as a one-click option instead.

In plain English: the codecs are free to download, but Mint leaves the decision to you because the legal position varies by country. Home users routinely install them; businesses with legal concerns should take their own advice.

You may already have them. The Mint installer offers a checkbox to install multimedia codecs [VERIFY: Mint 27 live-installer codec option]. If you did not tick it:

1. Open the **Welcome Screen** (**Menu ▸ Administration ▸ Welcome Screen**) and go to **First Steps**, or open **Menu ▸ Sound & Video ▸ Install Multimedia Codecs**. [VERIFY: Mint 27 stable – codec installer location]
2. Click **Install** and enter your administrator password.
3. Wait for the download to finish, then restart any open media players.

The terminal alternative installs the same package:

```bash
sudo apt update
sudo apt install mint-meta-codecs
```

**Check that it worked:** double-click an MP4 video or MP3 file. It should play without a "missing plug-in" message.

[SCREENSHOT SS-19-01: Welcome Screen, First Steps page, with the Multimedia Codecs section and Install button. Annotate: (1) Multimedia Codecs section, (2) Install button.]
*Figure 19.1 – Installing multimedia codecs from the Welcome Screen.*

## 19.2 Importing photos from cameras and phones

### Cameras and memory cards

Most cameras appear as a drive over USB, or insert the memory card into a card reader. Open it in the Nemo file manager and copy the `DCIM` folder to **Pictures**.

### Android phones

Android phones connect using **MTP** (Media Transfer Protocol).

1. Connect the phone with a USB cable that supports data, not only charging.
2. Unlock the phone. In the USB notification, choose **File transfer** (the wording varies by phone maker).
3. The phone appears in Nemo's side bar. Open `Internal storage ▸ DCIM ▸ Camera` and copy the photos.

MTP is slow with thousands of files, so copy in batches.

### iPhones

iPhones are supported through a set of open-source tools called **libimobiledevice**, which Mint includes. Connect the iPhone, unlock it and tap **Trust** when asked. The photos usually appear as a device in Nemo. [VERIFY: iPhone photo access in Mint 27 with current iOS]

Expect some limitations:

- Only the Camera Roll is accessible; you cannot manage music or apps.
- Recent iPhones save photos in **HEIC** format by default. Viewing HEIC files may need an extra package. [VERIFY: HEIC support in Pix on Mint 27] To avoid the issue, set the iPhone to **Settings ▸ Camera ▸ Formats ▸ Most Compatible**, which saves new photos as JPEG.
- Connections can drop on large transfers. iCloud Photos in a browser (`icloud.com`) is an alternative.

> **[TESTING PLACEHOLDER HT-19-1]** Phone import test on Mint 27: one current Android phone (MTP) and one current iPhone (libimobiledevice) — record whether photos appear in Nemo and Pix, and whether HEIC files open. *Author: insert observed results. Do not publish this box.*

[SCREENSHOT SS-19-02: Nemo showing an Android phone in the side bar with the DCIM/Camera folder open. Annotate: (1) phone in side bar, (2) DCIM folder, (3) photos being copied.]
*Figure 19.2 – Copying photos from an Android phone over MTP.*

## 19.3 Organising and viewing photos

Table 19.1 lists the main photo organisers.

*Table 19.1 – Photo viewers and organisers*

| Application | Included in Mint? | Best for |
|---|---|---|
| Pix | Yes | Viewing, simple edits, browsing folders, importing |
| Shotwell | Software Manager | Timeline-based library, tags, simple edits |
| digiKam | Software Manager | Large collections, face tagging, detailed metadata |

**Pix** is Mint's own viewer and organiser. It opens when you double-click a picture, offers rotation, cropping and colour correction, and can import from a camera. [VERIFY: Pix import menu label in Mint 27] For very large collections, **digiKam** is more capable but harder to learn.

[SCREENSHOT SS-19-03: Pix browsing a Pictures folder with thumbnail view and a photo selected. Annotate: (1) folder tree, (2) thumbnails, (3) edit tools button.]
*Figure 19.3 – Browsing photos in Pix.*

> **✔ BEGINNER TIP** — Keep your photos in ordinary folders (for example `Pictures/2026/2026-08-Holiday`). Library programs come and go, but a well-named folder tree can be opened by any application on any operating system.

## 19.4 Editing images

*Table 19.2 – Image editors compared with Windows tools*

| Application | Similar to | Good for | Learning curve |
|---|---|---|---|
| Pinta | Paint.NET | Quick edits, cropping, annotations | Low |
| GIMP | Photoshop (photo editing) | Retouching, layers, masks | High |
| Krita | Painting programs | Digital painting, illustration, drawing tablets | Medium |
| Darktable | Lightroom | RAW processing, library, non-destructive edits | High |
| RawTherapee | Lightroom (processing) | Detailed RAW development | High |

All are free in Software Manager. **RAW** files are unprocessed camera images, such as `.CR3` (Canon) or `.NEF` (Nikon). Very new camera models may need a later version of Darktable or RawTherapee; check each project's supported-camera list.

> **ℹ IMPORTANT** — GIMP is powerful, but it is not Photoshop. Menus and shortcuts differ, some Photoshop plug-ins and `.psd` features are not supported, and CMYK print workflows are limited. If your income depends on Adobe software, keep a Windows or Mac system for that work.

## 19.5 Music and video playback

Mint includes a video player and a music player:

- **Videos** – Mint's default video player is **Celluloid**, a simple front end to the mpv engine. [VERIFY: default video player in Mint 27]
- **VLC** – plays almost any format, including DVDs; install from Software Manager.
- **Rhythmbox** – Mint's music library and player; imports your MP3, FLAC and other files from the **Music** folder, and plays internet radio.

**Spotify** offers a Linux app (Flatpak in Software Manager), though Spotify treats it as less fully supported than its Windows app [VERIFY: Spotify Linux client support status]. Its web player, and those of Apple Music, Amazon Music and Deezer, work in Firefox and Chrome.

[SCREENSHOT SS-19-04: Rhythmbox showing a music library with album list and playback controls. Annotate: (1) library, (2) internet radio, (3) playback controls.]
*Figure 19.4 – Rhythmbox manages your music library.*

> **⚙ TECHNICAL NOTE** — Commercial Blu-ray discs and many DVDs use copy protection. VLC plays most unencrypted DVDs once codecs are installed. This book does not cover bypassing copy protection. Buying a digital copy or using a licensed streaming service is the reliable route.

## 19.6 Recording audio

- **Audacity** records and edits audio: voice-overs, podcasts, digitising cassettes. Install it from Software Manager.
- **Sound Recorder** (GNOME Sound Recorder) is a simpler tool for quick voice notes. Install from Software Manager if it is not present.

First, choose your microphone in **Menu ▸ Preferences ▸ Sound ▸ Input** and check the level meter moves when you speak.

[SCREENSHOT SS-19-05: Sound settings, Input tab, with a USB microphone selected and the level meter showing activity. Annotate: (1) Input tab, (2) device list, (3) level meter.]
*Figure 19.5 – Choosing and testing a microphone.*

## 19.7 Video editing

*Table 19.3 – Video editors on Linux*

| Application | Suits | Notes |
|---|---|---|
| OpenShot | Beginners | Simple timeline, titles, transitions |
| Shotcut | Hobbyists | Wide format support, more control |
| Kdenlive | Enthusiasts | Multi-track editing, effects, proxy clips |
| DaVinci Resolve | Professionals | Free and paid (Studio) versions; see below |

OpenShot, Shotcut and Kdenlive are free in Software Manager; Kdenlive is the most capable.

**DaVinci Resolve** from Blackmagic Design has an official Linux version, but you should know its limits before relying on it:

- It needs a capable graphics card with the right drivers; it may not run on integrated graphics.
- Blackmagic officially supports specific Linux distributions, which do not include Linux Mint. Installing on Mint works for many people but is unofficial. [VERIFY: Resolve supported distributions]
- The free version on Linux does not decode or encode H.264 and H.265 video, the formats most phones and cameras record in. You may need to convert footage first, or buy the Studio version. [VERIFY: Resolve free Linux codec restrictions]

> **[TESTING PLACEHOLDER HT-19-2]** Video editing test: import a 4K phone clip into Kdenlive, Shotcut and OpenShot on the reference hardware; record whether each imports, previews smoothly and exports to MP4. *Author: insert observed results. Do not publish this box.*

## 19.8 Screen recording and webcams

### Screen recording

- **Cinnamon's built-in recorder**: press **Ctrl**+**Shift**+**Alt**+**R** to start recording and again to stop. A red indicator shows while recording, and the video is saved in your **Videos** folder. [VERIFY: Cinnamon 6.8 screen recorder shortcut and behaviour]
- **OBS Studio**: full-featured recording and live streaming, with scenes and multiple sources. Install from Software Manager or Flathub.
- **SimpleScreenRecorder**: a straightforward recorder for the X11 session.

Screen recording tools behave differently in the Wayland session. If a recorder shows a black screen, log out and choose the standard X11 session.

[SCREENSHOT SS-19-06: OBS Studio main window with a Screen Capture source and Start Recording button. Annotate: (1) Sources panel, (2) Start Recording, (3) Settings ▸ Output (recording folder).]
*Figure 19.6 – Recording the screen with OBS Studio.*

### Testing a webcam

Most USB webcams follow a standard called **UVC** and need no extra drivers. To test yours, install **Cheese** or the newer **Camera** (Snapshot) app from Software Manager; you should see a live picture. A video-call site also works (see Chapter 17, *Browsing, Email and Online Services*).

Some laptop webcams, especially on recent models with newer image sensors, have limited or no Linux support. [VERIFY: current status of MIPI/IPU6 laptop cameras on kernel 7.0] Check this in a live session before installing (see Chapter 9, *Trying Linux Without Installing It*).

## 19.9 Common mistakes

- **Skipping the codecs**, then assuming Linux cannot play MP4 files.
- **Using a charge-only USB cable** for a phone and seeing no device.
- **Forgetting to tap Trust** on an iPhone.
- **Expecting GIMP to behave like Photoshop** without allowing learning time.
- **Buying DaVinci Resolve Studio** before checking your graphics card works with the free version.

## 19.10 Troubleshooting

*Table 19.4 – Multimedia problems*

| Problem | Likely cause | What to try |
|---|---|---|
| Video won't play | Codecs missing | Install multimedia codecs (Section 19.1) |
| Phone not shown in Nemo | Not in File transfer mode, or locked | Unlock phone, choose File transfer, reconnect |
| HEIC photos won't open | No HEIC support | Set the iPhone to Most Compatible |
| No sound when recording | Wrong input device | **Sound ▸ Input**, choose the microphone |
| Black screen recording | Wayland session | Use the X11 session |

For sound and webcam hardware faults, see Chapter 29, *Solving Common Linux Problems*.

## 19.11 Chapter summary

Install the multimedia codecs first; most playback problems disappear. Cameras and Android phones import easily; iPhones work with limitations. Pix, Shotwell and digiKam organise photos; GIMP, Krita, Pinta, Darktable and RawTherapee cover editing, though none is a drop-in Adobe replacement. Celluloid, VLC and Rhythmbox handle playback. Audacity, OBS Studio and Kdenlive are capable creative tools. DaVinci Resolve runs on Linux, with hardware and codec restrictions in its free version.

## 19.12 Practical exercises

1. **Codec check.** Confirm codecs are installed by playing an MP4 video and an MP3 file.
2. **Import.** Copy 20 photos from your phone or camera into a dated folder in **Pictures**.
3. **Edit.** Open one photo in Pinta, crop it and save a copy. Open the same photo in GIMP and compare.
4. **Record.** Record a 30-second voice note in Audacity and export it as MP3.
5. **Screen capture.** Record your screen for 10 seconds with **Ctrl**+**Shift**+**Alt**+**R** or OBS Studio and play it back.

## 19.13 Key terminology

- **Codec** – software that compresses and decompresses audio or video.
- **HEIC** – the high-efficiency image format used by recent iPhones.
- **libimobiledevice** – open-source tools that let Linux communicate with iPhones and iPads.
- **MTP (Media Transfer Protocol)** – the method Android phones use to share files over USB.
- **Patent** – a legal right over an invention, which can require licence fees for some media formats.
- **RAW file** – unprocessed image data from a digital camera.
- **UVC** – the standard most USB webcams follow, allowing them to work without special drivers.
