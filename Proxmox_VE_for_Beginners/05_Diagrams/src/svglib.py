"""Tiny declarative SVG helper for HT Lab book diagrams.

Design rules: greyscale-safe (fills differ in lightness, plus dash patterns),
legible at 7x10in print (min font 13px at 1000px width), HTREASURE palette.
"""
from xml.sax.saxutils import escape

NAVY = "#12324f"
TEAL = "#1f7a7a"
AMBER = "#c98a00"
RED = "#a33a2a"
# Fill tones (very light → medium) chosen to stay distinct in greyscale
F = {
    "hw": "#d9dee5",      # hardware: light grey-blue
    "host": "#b9d3e6",    # host layer
    "hyp": "#7fa8c9",     # hypervisor/kernel
    "guest": "#ffffff",   # guest
    "ct": "#e6f2ee",      # container
    "net": "#fdf1d6",     # network
    "store": "#efe6f5",   # storage
    "warn": "#fbe3df",    # risk
    "dark": NAVY,
    "zone": "#f5f7fa",
}


class Diagram:
    def __init__(self, w, h, title=None):
        self.w, self.h = w, h
        self.items = []
        self.title = title
        if title:
            self.text(w / 2, 28, title, size=20, weight="bold", fill=NAVY)

    def box(self, x, y, w, h, label="", fill="guest", stroke=NAVY, dash=None,
            size=15, weight="normal", color=None, rx=8, sub=None, sw=1.6,
            valign="middle"):
        f = F.get(fill, fill)
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.items.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" '
            f'fill="{f}" stroke="{stroke}" stroke-width="{sw}"{d}/>')
        tc = color or ("#ffffff" if f in (NAVY, TEAL, "#7fa8c9") and fill == "dark" else "#111")
        if fill == "dark":
            tc = "#ffffff"
        lines = label.split("\n") if label else []
        subl = sub.split("\n") if sub else []
        total = len(lines) + len(subl)
        lh = size * 1.25
        if valign == "top":
            ty = y + size + 8
        else:
            ty = y + h / 2 - (total - 1) * lh / 2 + size * 0.35
        for ln in lines:
            self.text(x + w / 2, ty, ln, size=size, weight=weight, fill=tc)
            ty += lh
        for ln in subl:
            self.text(x + w / 2, ty, ln, size=size - 2, fill=tc, style="italic")
            ty += lh
        return (x, y, w, h)

    def zone(self, x, y, w, h, label, fill="zone", dash="6 4"):
        self.box(x, y, w, h, "", fill=fill, dash=dash, sw=1.2)
        self.text(x + 10, y + 20, label, size=14, weight="bold", fill=NAVY,
                  anchor="start")

    def text(self, x, y, s, size=15, weight="normal", fill="#111",
             anchor="middle", style="normal"):
        self.items.append(
            f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" '
            f'font-weight="{weight}" font-style="{style}" fill="{fill}" '
            f'text-anchor="{anchor}">{escape(s)}</text>')

    def line(self, x1, y1, x2, y2, arrow=True, dash=None, color=NAVY, sw=2,
             label=None, lsize=13, both=False, loff=(0, -6)):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        m = ' marker-end="url(#ah)"' if arrow else ""
        if both:
            m += ' marker-start="url(#ahs)"'
        self.items.append(
            f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" '
            f'stroke-width="{sw}"{d}{m}/>')
        if label:
            self.text((x1 + x2) / 2 + loff[0], (y1 + y2) / 2 + loff[1], label,
                      size=lsize, fill=color)

    def path(self, pts, arrow=True, dash=None, color=NAVY, sw=2):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        m = ' marker-end="url(#ah)"' if arrow else ""
        p = " ".join(f"{x},{y}" for x, y in pts)
        self.items.append(f'<polyline points="{p}" fill="none" stroke="{color}" '
                          f'stroke-width="{sw}"{d}{m}/>')

    def legend(self, x, y, entries):
        for i, (fill, label, dash) in enumerate(entries):
            self.box(x, y + i * 26, 22, 18, "", fill=fill, dash=dash, rx=3)
            self.text(x + 30, y + i * 26 + 14, label, size=13, anchor="start")

    def svg(self):
        defs = (
            '<defs>'
            f'<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" '
            f'markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{NAVY}"/></marker>'
            f'<marker id="ahs" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" '
            f'markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{NAVY}"/></marker>'
            '</defs>')
        body = "\n".join(self.items)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" '
                f'height="{self.h}" viewBox="0 0 {self.w} {self.h}" '
                f'font-family="DejaVu Sans, Arial, Helvetica, sans-serif">'
                f'<rect width="100%" height="100%" fill="#ffffff"/>{defs}\n{body}\n</svg>')
