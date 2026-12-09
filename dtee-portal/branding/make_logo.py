#!/usr/bin/env python3
"""
Generates the D-TEE Royal Schools logo as clean vector SVGs.

The design follows the school's existing crest (circular badge, "D-TEE ROYAL" over the top,
"SCHOOLS" underneath, open book with D and T, torch/fountain above the book, and the
"Innovation and Excellence" ribbon) redrawn with exact geometry. All lettering is converted
to outlines, so the files look identical everywhere and need no fonts installed.

Fonts used for the outlines (both SIL Open Font License): Inter Black/Bold, Liberation Serif Bold.

Usage: python3 branding/make_logo.py   (requires: pip install fonttools)
"""
import math
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "brand")

NAVY = "#1d2b6f"
SIZE = 512
C = SIZE / 2

FONTS = {
    "black": "/usr/share/fonts/opentype/inter/Inter-Black.otf",
    "bold": "/usr/share/fonts/opentype/inter/Inter-Bold.otf",
    "serif": "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
}


class Font:
    def __init__(self, path):
        self.f = TTFont(path)
        self.gs = self.f.getGlyphSet()
        self.cmap = self.f.getBestCmap()
        self.upm = self.f["head"].unitsPerEm
        self.hmtx = self.f["hmtx"]

    def glyph(self, ch):
        name = self.cmap[ord(ch)]
        pen = SVGPathPen(self.gs)
        self.gs[name].draw(pen)
        return pen.getCommands(), self.hmtx[name][0]

    def width(self, text, size, tracking=0.0):
        k = size / self.upm
        return sum(self.glyph(ch)[1] * k for ch in text) + tracking * size * (len(text) - 1)


FONT = {k: Font(v) for k, v in FONTS.items()}


def f(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def text_on_arc(font, text, size, radius, fill, outward=True, tracking=0.0, center_deg=None):
    """Lays text along a circle. outward=True: top text reading clockwise, glyphs pointing away
    from the centre. outward=False: bottom text reading left-to-right, glyphs pointing inward."""
    k = size / font.upm
    total = font.width(text, size, tracking)
    # Space letters along the circle through the middle of the capitals, not the baseline,
    # so text on the inside of a curve is not squeezed (or spread on the outside).
    cap = 0.73 * size
    eff = radius + cap / 2 if outward else radius - cap / 2
    s = 0.0
    parts = []
    base = center_deg if center_deg is not None else (-90 if outward else 90)
    for ch in text:
        d, adv = font.glyph(ch)
        w = adv * k
        mid = s + w / 2 - total / 2
        if outward:
            theta = math.radians(base) + mid / eff
            rot = math.degrees(theta) + 90
        else:
            theta = math.radians(base) - mid / eff
            rot = math.degrees(theta) - 90
        x, y = C + radius * math.cos(theta), C + radius * math.sin(theta)
        if d:
            parts.append(
                f'<path fill="{fill}" transform="translate({f(x)} {f(y)}) rotate({f(rot)}) '
                f'translate({f(-w / 2)} 0) scale({f(k)} {f(-k)})" d="{d}"/>'
            )
        s += w + tracking * size
    return "\n    ".join(parts)


def text_centered(font, text, size, cx, baseline, fill):
    k = size / font.upm
    w = font.width(text, size)
    x = cx - w / 2
    out = []
    for ch in text:
        d, adv = font.glyph(ch)
        out.append(f'<path fill="{fill}" transform="translate({f(x)} {f(baseline)}) scale({f(k)} {f(-k)})" d="{d}"/>')
        x += adv * k
    return "".join(out)


def arc_path(r, start_deg, end_deg, sweep):
    a0, a1 = math.radians(start_deg), math.radians(end_deg)
    x0, y0 = C + r * math.cos(a0), C + r * math.sin(a0)
    x1, y1 = C + r * math.cos(a1), C + r * math.sin(a1)
    large = 1 if abs(end_deg - start_deg) > 180 else 0
    return f"M{f(x0)} {f(y0)} A{f(r)} {f(r)} 0 {large} {sweep} {f(x1)} {f(y1)}"


def emblem(ink, paper):
    """Disc with book, letters, torch and ribbon. ink = disc colour, paper = line/page colour."""
    g = []
    g.append(f'<circle cx="{C}" cy="{C}" r="160" fill="{ink}"/>')

    # Torch / fountain above the book: stem, flame-ball and two pairs of rising curves.
    g.append(f'<g fill="none" stroke="{paper}" stroke-width="7" stroke-linecap="round">')
    g.append(f'<path d="M{C} 236 V150"/>')
    for sx in (-1, 1):
        g.append(f'<path d="M{f(C + sx * 9)} 238 C{f(C + sx * 14)} 205 {f(C + sx * 22)} 182 {f(C + sx * 40)} 164"/>')
        g.append(f'<path d="M{f(C + sx * 22)} 241 C{f(C + sx * 34)} 212 {f(C + sx * 50)} 192 {f(C + sx * 74)} 178"/>')
    g.append("</g>")
    g.append(f'<circle cx="{C}" cy="136" r="15" fill="{paper}"/>')

    # Open book: cover, two pages with a gutter, page edges underneath.
    g.append(
        f'<path fill="{paper}" d="M{C} 250 C232 236 196 233 164 242 L164 334 C196 326 232 328 {C} 342 '
        f'C280 328 316 326 348 334 L348 242 C316 233 280 236 {C} 250 Z"/>'
    )
    g.append(f'<g fill="none" stroke="{ink}" stroke-width="3.5" stroke-linejoin="round">')
    g.append(f'<path d="M{C - 6} 253 C234 243 204 241 177 248 L177 321 C204 315 234 317 {C - 6} 329 Z"/>')
    g.append(f'<path d="M{C + 6} 253 C278 243 308 241 335 248 L335 321 C308 315 278 317 {C + 6} 329 Z"/>')
    g.append(f'<path d="M164 334 C196 326 232 328 {C} 342 C280 328 316 326 348 334" stroke-width="2.5"/>')
    g.append("</g>")
    g.append(text_centered(FONT["serif"], "D", 56, 217, 306, ink))
    g.append(text_centered(FONT["serif"], "T", 56, 296, 306, ink))

    # Ribbon with motto, curving under the book.
    band = arc_path(133, 150, 30, 0)
    g.append(f'<path d="{band}" fill="none" stroke="{paper}" stroke-width="28" stroke-linecap="round"/>')
    g.append(text_on_arc(FONT["bold"], "Innovation and Excellence", 17, 133 + 0.73 * 17 / 2, ink, outward=False, tracking=0.03))
    return "\n    ".join(g)


def badge(ink, paper, ring=True):
    parts = [f'<circle cx="{C}" cy="{C}" r="250" fill="{paper}"/>']
    if ring:
        parts.append(f'<circle cx="{C}" cy="{C}" r="245" fill="none" stroke="{ink}" stroke-width="8"/>')
        parts.append(f'<circle cx="{C}" cy="{C}" r="233" fill="none" stroke="{ink}" stroke-width="1.6"/>')
    parts.append(text_on_arc(FONT["black"], "D-TEE ROYAL", 46, 192, ink, outward=True, tracking=0.08))
    parts.append(text_on_arc(FONT["black"], "SCHOOLS", 46, 224, ink, outward=False, tracking=0.14))
    # Small stars between the two arcs (left and right).
    for deg in (180, 0):
        x, y = C + 207 * math.cos(math.radians(deg)), C + 207 * math.sin(math.radians(deg))
        parts.append(star(x, y, 9, ink))
    parts.append(emblem(ink, paper))
    return "\n    ".join(parts)


def star(x, y, r, fill):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.42
        a = math.radians(-90 + i * 36)
        pts.append(f"{f(x + rr * math.cos(a))},{f(y + rr * math.sin(a))}")
    return f'<polygon fill="{fill}" points="{" ".join(pts)}"/>'


def svg(body, title, view=f"0 0 {SIZE} {SIZE}"):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-labelledby="t">\n'
        f'  <title id="t">{title}</title>\n    {body}\n</svg>\n'
    )


def main():
    os.makedirs(OUT, exist_ok=True)
    name = "D-TEE Royal Schools logo"
    files = {
        "logo.svg": svg(badge(NAVY, "#ffffff"), name),
        "logo-mono.svg": svg(badge("#000000", "#ffffff"), name),
        # Emblem only (no outer lettering): for favicons and small sizes where text can't be read.
        "emblem.svg": svg(emblem(NAVY, "#ffffff"), "D-TEE Royal Schools emblem", view="92 92 328 328"),
    }
    for fn, content in files.items():
        with open(os.path.join(OUT, fn), "w") as fh:
            fh.write(content)
        print(f"wrote public/brand/{fn} ({len(content) // 1024} KB)")


if __name__ == "__main__":
    main()
