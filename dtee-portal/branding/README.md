# Brand assets

Redrawn D-TEE Royal Schools crest (from the school's existing logo), as clean vectors with all lettering
converted to outlines. The files look the same on every device and need no fonts.

| File (in `public/brand/`) | Use |
| --- | --- |
| `logo.svg` | Main logo: website, documents, printing at any size |
| `logo-1024.png`, `logo-512.png` | Social media, WhatsApp, Word/PowerPoint (transparent background) |
| `logo-mono.svg`, `logo-mono-1024.png` | Black-only version: stamps, photocopies, embroidery |
| `emblem.svg` | Central emblem only: small sizes and browser tab icon |
| `icon-32.png`, `icon-180.png` | Browser tab and phone home-screen icons |

Colours: navy `#1d2b6f` (crest), yellow `#f3d23c` (uniform accent), white.

To regenerate after editing `make_logo.py`: `pip install fonttools && python3 branding/make_logo.py`, then
re-export the PNGs from the SVGs.

Student photos in `public/img/` were resized for the web, with any embedded metadata removed.
