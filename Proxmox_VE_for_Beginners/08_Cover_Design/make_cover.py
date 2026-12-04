#!/usr/bin/env python3
"""Generate HTREASURE covers (original artwork, no third-party logos).

  python3 make_cover.py ebook                      -> ebook_cover_1600x2560.jpg (+ .svg)
  python3 make_cover.py paperback PAGES PAPER      -> paperback_cover_<paper>.pdf (+ .svg)
       PAPER: white (B&W interior) | colour (premium colour interior)
Spine widths per page (KDP, inches) are read from SPINE below — re-verify
against KDP's current cover calculator before upload.
"""
import math, os, random, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SPINE = {"white": 0.002252, "cream": 0.0025, "colour": 0.002347}  # verify: 01_Market_Research/KDP_PRINT_SPECS.md
BLEED = 0.125
TRIM_W, TRIM_H = 7.0, 10.0
NAVY, NAVY2, TEAL, AMBER = "#0e2a44", "#163d60", "#2aa1a1", "#e0a106"
TITLE1, TITLE2 = "PROXMOX VE", "FOR BEGINNERS"
SUB = ["Build a Real Virtualisation Server", "From First Install to Backups,", "Containers and Remote Access"]
SERIES = "HTREASURE PRACTICAL IT GUIDES"
PUB = "HTREASURE LTD"
EDITION = "Covers Proxmox VE 9.3"
FONT = "Inter, DejaVu Sans, sans-serif"


def art(x0, y0, w, h, seed=7):
    """Abstract 'lab' artwork: stacked server blades linked by a network mesh."""
    rnd = random.Random(seed)
    s = []
    # network mesh nodes
    nodes = [(x0 + rnd.uniform(0.05, 0.95) * w, y0 + rnd.uniform(0.05, 0.95) * h) for _ in range(26)]
    for i, (ax, ay) in enumerate(nodes):
        near = sorted(nodes, key=lambda p: (p[0] - ax) ** 2 + (p[1] - ay) ** 2)[1:3]
        for bx, by in near:
            s.append(f'<line x1="{ax:.0f}" y1="{ay:.0f}" x2="{bx:.0f}" y2="{by:.0f}" stroke="{TEAL}" stroke-opacity="0.35" stroke-width="{w/500:.1f}"/>')
    for ax, ay in nodes:
        r = rnd.choice([w / 260, w / 200, w / 150])
        s.append(f'<circle cx="{ax:.0f}" cy="{ay:.0f}" r="{r:.1f}" fill="{TEAL}" fill-opacity="0.75"/>')
    # isometric server stack
    cx, cy, bw, bh = x0 + w * 0.5, y0 + h * 0.62, w * 0.46, h * 0.075
    for k in range(5):
        y = cy - k * bh * 1.25
        top = f"{cx},{y - bh*0.9} {cx + bw/2},{y - bh*0.45} {cx},{y} {cx - bw/2},{y - bh*0.45}"
        left = f"{cx - bw/2},{y - bh*0.45} {cx},{y} {cx},{y + bh*0.8} {cx - bw/2},{y + bh*0.35}"
        right = f"{cx},{y} {cx + bw/2},{y - bh*0.45} {cx + bw/2},{y + bh*0.35} {cx},{y + bh*0.8}"
        s.append(f'<polygon points="{left}" fill="{NAVY2}" stroke="{TEAL}" stroke-width="{w/600:.1f}"/>')
        s.append(f'<polygon points="{right}" fill="#1d4b74" stroke="{TEAL}" stroke-width="{w/600:.1f}"/>')
        s.append(f'<polygon points="{top}" fill="#24598a" stroke="{TEAL}" stroke-width="{w/600:.1f}"/>')
        for j in range(4):  # status LEDs
            lx = cx - bw / 2 + bw * 0.08 + j * bw * 0.045
            ly = y - bh * 0.45 + (lx - (cx - bw / 2)) * (0.45 * bh) / (bw / 2) + bh * 0.42
            col = AMBER if (j + k) % 3 == 0 else TEAL
            s.append(f'<circle cx="{lx:.0f}" cy="{ly:.0f}" r="{w/220:.1f}" fill="{col}"/>')
    return "\n".join(s)


def front(x0, W, H):
    """Front cover content in a W x H box starting at x0 (user units = px)."""
    u = W / 1600
    t = []
    t.append(f'<rect x="{x0}" y="0" width="{W}" height="{H}" fill="url(#bg)"/>')
    t.append(art(x0 + W * 0.05, H * 0.36, W * 0.9, H * 0.5))
    t.append(f'<rect x="{x0 + 110*u}" y="{150*u}" width="{120*u}" height="{10*u}" fill="{AMBER}"/>')
    t.append(f'<text x="{x0 + 110*u}" y="{120*u}" font-size="{40*u}" letter-spacing="{6*u}" fill="#cfe3ee" font-family="{FONT}" font-weight="600">{SERIES}</text>')
    t.append(f'<text x="{x0 + 105*u}" y="{360*u}" font-size="{190*u}" fill="#ffffff" font-family="{FONT}" font-weight="800">{TITLE1}</text>')
    t.append(f'<text x="{x0 + 110*u}" y="{500*u}" font-size="{118*u}" fill="{TEAL}" font-family="{FONT}" font-weight="700">{TITLE2}</text>')
    for i, line in enumerate(SUB):
        t.append(f'<text x="{x0 + 112*u}" y="{(620 + i*72)*u}" font-size="{58*u}" fill="#e8f0f6" font-family="{FONT}" font-weight="{600 if i == 0 else 400}">{line}</text>')
    t.append(f'<rect x="{x0 + 110*u}" y="{2310*u}" width="{560*u}" height="{78*u}" rx="{39*u}" fill="{AMBER}"/>')
    t.append(f'<text x="{x0 + 390*u}" y="{2362*u}" font-size="{40*u}" text-anchor="middle" fill="{NAVY}" font-family="{FONT}" font-weight="700">{EDITION}</text>')
    t.append(f'<text x="{x0 + W - 110*u}" y="{2365*u}" font-size="{50*u}" text-anchor="end" letter-spacing="{5*u}" fill="#ffffff" font-family="{FONT}" font-weight="800">{PUB}</text>')
    t.append(f'<text x="{x0 + W - 110*u}" y="{2440*u}" font-size="{30*u}" text-anchor="end" fill="#9fb7c9" font-family="{FONT}">Independent publication · not endorsed by Proxmox Server Solutions GmbH</text>')
    return "\n".join(t)


DEFS = f'''<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="{NAVY}"/><stop offset="1" stop-color="#081a2b"/></linearGradient></defs>'''


def render(svg_path, out_path, w_px, h_px, pdf_in=None):
    js = f'''
const {{ chromium }} = require('playwright');
(async () => {{
  const b = await chromium.launch(); const p = await b.newPage({{viewport: {{width: {int(w_px)}, height: {int(h_px)}}}}});
  await p.goto('file://{svg_path}');
  {"await p.pdf({path: '%s', width: '%.4fin', height: '%.4fin', printBackground: true, pageRanges: '1'});" % (out_path, pdf_in[0], pdf_in[1]) if pdf_in else "await p.screenshot({path: '%s', type: 'jpeg', quality: 92});" % out_path}
  await b.close();
}})();'''
    subprocess.run(["node", "-e", js], check=True)


def ebook():
    W, H = 1600, 2560
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{DEFS}{front(0, W, H)}</svg>'
    p = os.path.join(HERE, "ebook_front_cover.svg")
    open(p, "w").write(svg)
    render(p, os.path.join(HERE, "ebook_cover_1600x2560.jpg"), W, H)
    print("ebook cover written")


def paperback(pages, paper):
    spine = pages * SPINE[paper]
    Win = BLEED * 2 + TRIM_W * 2 + spine
    Hin = TRIM_H + BLEED * 2
    dpi = 160  # SVG user units per inch (vector output; raster art is SVG too)
    W, H = Win * dpi, Hin * dpi
    fx = (BLEED + TRIM_W + spine) * dpi
    fw = W - fx
    u = fw / 1600
    parts = [f'<rect width="{W}" height="{H}" fill="url(#bg)"/>', front(fx, fw, H)]
    # spine
    sx = (BLEED + TRIM_W) * dpi
    sw = spine * dpi
    parts.append(f'<rect x="{sx}" y="0" width="{sw}" height="{H}" fill="#081a2b"/>')
    if spine >= 0.5:  # KDP: spine text only above ~79 pages; keep margin
        cx = sx + sw / 2
        parts.append(f'<text transform="translate({cx + sw*0.13},{H/2}) rotate(90)" text-anchor="middle" font-size="{min(sw*0.42, 30)}" fill="#fff" font-family="{FONT}" font-weight="800">PROXMOX VE FOR BEGINNERS</text>')
        parts.append(f'<text transform="translate({cx + sw*0.13},{H - 1.1*dpi}) rotate(90)" text-anchor="middle" font-size="{min(sw*0.3, 18)}" fill="{AMBER}" font-family="{FONT}" font-weight="700">HTREASURE</text>')
    # back cover
    bx = BLEED * dpi + 0.55 * dpi
    blurb = [
        "Start with an unused computer. Finish with a documented, secured and",
        "backed-up virtualisation server running real services.",
        "",
        "This hands-on guide builds one lab — HT Lab — chapter by chapter:",
        "• Install and configure Proxmox VE 9.3 the right way",
        "• Plan hardware, storage, ZFS and network storage",
        "• Create Linux and Windows virtual machines and LXC containers",
        "• Build VLANs, firewalls and WireGuard remote access",
        "• Host Samba, Docker, a website, Traefik with HTTPS and PostgreSQL",
        "• Back up with vzdump and Proxmox Backup Server — and prove restores",
        "• Migrate guests, large file servers and VMware workloads",
        "• Monitor, secure, maintain and troubleshoot; explore clusters and HA",
        "",
        "Includes 20 guided projects, a command reference, 100+ FAQs,",
        "a 120-question final assessment and downloadable companion resources.",
        "",
        "For beginners, students, IT professionals, home-lab builders,",
        "small businesses, schools and managed service providers.",
    ]
    y = 1.2 * dpi
    parts.append(f'<text x="{bx}" y="{y - 0.25*dpi}" font-size="{0.3*dpi}" fill="{TEAL}" font-family="{FONT}" font-weight="800">BUILD IT. SECURE IT. BACK IT UP.</text>')
    for line in blurb:
        y += 0.27 * dpi
        parts.append(f'<text x="{bx}" y="{y}" font-size="{0.15*dpi}" fill="#e8f0f6" font-family="{FONT}">{line.replace("&", "&amp;")}</text>')
    # barcode keep-out (KDP places barcode bottom-right of back cover: 2 x 1.2 in)
    bcx = BLEED * dpi + TRIM_W * dpi - 0.25 * dpi - 2.0 * dpi
    bcy = H - BLEED * dpi - 0.25 * dpi - 1.2 * dpi
    parts.append(f'<rect x="{bcx}" y="{bcy}" width="{2.0*dpi}" height="{1.2*dpi}" fill="#ffffff"/>')
    parts.append(f'<text x="{bcx + dpi}" y="{bcy + 0.65*dpi}" font-size="{0.1*dpi}" text-anchor="middle" fill="#888" font-family="{FONT}">ISBN barcode area (KDP)</text>')
    parts.append(f'<text x="{bx}" y="{H - 0.6*dpi}" font-size="{0.16*dpi}" fill="#ffffff" font-family="{FONT}" font-weight="800" letter-spacing="3">HTREASURE LTD</text>')
    parts.append(f'<text x="{bx}" y="{H - 0.42*dpi}" font-size="{0.1*dpi}" fill="#9fb7c9" font-family="{FONT}">Independent publication. Proxmox is a registered trademark of Proxmox Server Solutions GmbH.</text>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.1f}" height="{H:.1f}" viewBox="0 0 {W:.1f} {H:.1f}">{DEFS}{"".join(parts)}</svg>'
    p = os.path.join(HERE, f"paperback_cover_{paper}.svg")
    open(p, "w").write(svg)
    render(p, os.path.join(HERE, f"paperback_cover_{paper}.pdf"), W, H, pdf_in=(Win, Hin))
    print(f"paperback cover ({paper}): {pages} pages, spine {spine:.3f} in, full size {Win:.3f} x {Hin:.3f} in")


if __name__ == "__main__":
    if sys.argv[1] == "ebook":
        ebook()
    else:
        paperback(int(sys.argv[2]), sys.argv[3])
