#!/usr/bin/env python3
"""HTREASURE book build: Markdown manuscript -> PDF (digital, print colour,
print greyscale), DOCX, EPUB.

Usage: python3 tools/build.py [--only pdf|docx|epub] [--fast]
Requires: pandoc >= 3.1, Node + Playwright (Chromium), PyMuPDF, bs4.
"""
import argparse, datetime, html, json, os, re, shutil, subprocess, sys, unicodedata
from collections import OrderedDict, defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MS = os.path.join(ROOT, "03_Manuscript")
TOOLS = os.path.join(ROOT, "tools")
BUILD = os.path.join(ROOT, "tools", "_build")
DIAG = os.path.join(ROOT, "05_Diagrams")
SHOTS = os.path.join(ROOT, "04_Screenshots")
TITLE = "Proxmox VE for Beginners"
SUBTITLE = "Build a Real Virtualisation Server, from First Install to Backups, Containers and Remote Access"
SERIES = "HTREASURE Practical IT Guides"
PUBLISHER = "HTREASURE LTD"
AUTHOR = os.environ.get("BOOK_AUTHOR", "[Author name — awaiting approval]")
EDITION = "First Edition · Written for Proxmox VE 9.3"
FONT_DIR = "/usr/share/fonts/opentype/inter"

PART_ORDER = [f"Part_{i:02d}" for i in range(1, 11)]


# ---------------------------------------------------------------- sources
def ordered_files():
    fm = sorted(f for f in os.listdir(os.path.join(MS, "00_Front_Matter")) if f.endswith(".md"))
    before = [os.path.join(MS, "00_Front_Matter", f) for f in fm if f.startswith(("fm01", "fm02"))]
    after = [os.path.join(MS, "00_Front_Matter", f) for f in fm if not f.startswith(("fm01", "fm02"))]
    body = []
    for p in PART_ORDER:
        d = os.path.join(MS, p)
        if not os.path.isdir(d):
            continue
        fs = sorted(os.listdir(d))
        body += [os.path.join(d, f) for f in fs if f.startswith("part") and f.endswith(".md")]
        body += [os.path.join(d, f) for f in fs if f.startswith("ch") and f.endswith(".md")]
    bm_dir = os.path.join(MS, "99_Back_Matter")
    back = [os.path.join(bm_dir, f) for f in sorted(os.listdir(bm_dir)) if f.endswith(".md")] if os.path.isdir(bm_dir) else []
    return before, after, body, back


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60]


H1 = re.compile(r"^#\s+(.+?)\s*(\{([^}]*)\})?\s*$")
H2 = re.compile(r"^##\s+(.+?)\s*(\{([^}]*)\})?\s*$")


def preprocess(path, used_ids):
    """Normalise one Markdown file; return (text, headings[])."""
    txt = open(path, encoding="utf-8").read()
    txt = txt.replace("../../05_Diagrams/", DIAG + "/")
    txt = txt.replace("../05_Diagrams/", DIAG + "/")
    is_part = os.path.basename(path).startswith("part")
    out, heads, fence = [], [], None
    for line in txt.split("\n"):
        m_f = re.match(r"^(```+|~~~+)", line)
        if m_f:
            if fence is None:
                fence = m_f.group(1)[:3]
            elif line.startswith(fence):
                fence = None
        if fence is None:
            m = H1.match(line)
            if m:
                title, attrs = m.group(1), (m.group(3) or "")
                ids = re.findall(r"#([\w:-]+)", attrs)
                hid = ids[0] if ids else slug(title)
                base, n = hid, 2
                while hid in used_ids:
                    hid = f"{base}-{n}"; n += 1
                used_ids.add(hid)
                classes = re.findall(r"\.([\w-]+)", attrs)
                kv = re.sub(r"[#.][\w:-]+", "", attrs).strip()
                if is_part and "part" not in classes:
                    classes.append("part")
                unlisted = "unlisted" in classes
                kind = "part" if "part" in classes else ("chapter" if re.match(r"Chapter \d+", title) else "other")
                heads.append({"id": hid, "title": title, "kind": kind, "unlisted": unlisted, "level": 1})
                attr = " ".join([f"#{hid}"] + [f".{c}" for c in classes] + ([kv] if kv else []))
                line = f"# {title} {{{attr}}}"
        out.append(line)
    return "\n".join(out), heads


FIG_SHOT = re.compile(r"\*\*Figure (\d+\.\d+)\s*[—–-]\s*\*\*\s*(.+)")
FIG_IMG = re.compile(r"!\[Figure (\d+\.\d+)\s*[—–-]\s*([^\]]+)\]")
TAB = re.compile(r"^[*_]*Table (\d+\.\d+)\s*[—–-]\s*[*_]*\s*(.+?)[*_]*\s*$")


def clean_cap(c):
    c = re.sub(r"[*_`]", "", c)
    c = re.sub(r"\]\([^)]*\)", "", c).replace("[", "")
    return c.strip()


def collect_lists(text):
    figs, tabs, seen = [], [], set()
    for line in text.split("\n"):
        for rx in (FIG_SHOT, FIG_IMG):
            m = rx.search(line)
            if m and m.group(1) not in seen:
                seen.add(m.group(1))
                figs.append((m.group(1), clean_cap(m.group(2))))
        m = TAB.match(line.strip())
        if m:
            tabs.append((m.group(1), clean_cap(m.group(2))))
    return figs, tabs


# ---------------------------------------------------------------- pandoc
def pandoc(inp_md, fmt, extra, out=None):
    cmd = ["pandoc", "-f", "markdown+fenced_divs+bracketed_spans+task_lists+pipe_tables+grid_tables",
           "--lua-filter", os.path.join(TOOLS, "book.lua"), "-t", fmt] + extra
    if out:
        cmd += ["-o", out]
    env = dict(os.environ, BOOK_SHOTS_DIR=SHOTS)
    r = subprocess.run(cmd, input=inp_md, capture_output=True, text=True, env=env)
    if r.returncode != 0:
        sys.exit(r.stderr)
    if r.stderr.strip():
        warn = [l for l in r.stderr.splitlines() if "Could not fetch resource" not in l]
        if warn:
            print("\n".join(warn[:20]), file=sys.stderr)
    return r.stdout


# ---------------------------------------------------------------- HTML book
def entry(cls, text, href, pg):
    return (f'<div class="toc-entry {cls}"><a class="t" href="#{href}">{text}</a>'
            f'<span class="dots"></span><span class="pg">{pg}</span></div>')


def build_html(parts, heads, figs, tabs, pages=None, index_html="", variant="digital"):
    pages = pages or {}
    P = lambda k: pages.get(k, "000")
    toc = ['<nav class="toc" id="contents"><h1 id="toc-h" class="unlisted">Contents</h1>']
    for h in heads:
        if h["unlisted"] or h["id"] in ("contents",):
            continue
        cls = h["kind"] if h["kind"] in ("part", "chapter") else "other"
        toc.append(entry(cls, html.escape(h["title"]), h["id"], P("h:" + h["id"])))
    toc.append("</nav>")
    lists = ['<section class="lists"><h1 id="list-of-figures" class="unlisted">List of Figures</h1>']
    for n, c in figs:
        lists.append(entry("fig", f"Figure {n} — {html.escape(c)}", "", P("f:" + n)).replace('href="#"', ""))
    lists.append("</section>")
    if tabs:
        lists.append('<section class="lists"><h1 id="list-of-tables" class="unlisted">List of Tables</h1>')
        for n, c in tabs:
            lists.append(entry("fig", f"Table {n} — {html.escape(c)}", "", P("t:" + n)).replace('href="#"', ""))
        lists.append("</section>")
    title = (f'<section class="halftitle">{TITLE}</section>'
             f'<section class="titlepage"><div class="series">{SERIES}</div>'
             f'<div class="title">{TITLE}</div><div class="subtitle">{SUBTITLE}</div>'
             f'<div class="edition">{EDITION}</div><div class="author">{html.escape(AUTHOR)}</div>'
             f'<div class="publisher">{PUBLISHER}</div></section>')
    body_cls = {"digital": "digital", "print": "print", "grey": "print greyscale"}[variant]
    css = open(os.path.join(TOOLS, "print.css")).read()
    if variant in ("print", "grey"):
        css += ("\n@page :left { margin-left: 0.65in; margin-right: 0.875in; }"
                "\n@page :right { margin-left: 0.875in; margin-right: 0.65in; }\n")
    return (f'<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>{TITLE}</title>'
            f'<style>{css}</style></head><body class="{body_cls}">'
            + title + parts["before"] + "".join(toc) + "".join(lists) + parts["after"]
            + parts["body"] + parts["back"] + index_html + "</body></html>")


def render_pdf(html_path, pdf_path):
    js = os.path.join(TOOLS, "render_pdf.js")
    subprocess.run(["node", js, html_path, pdf_path], check=True)


def page_map(pdf_path, heads, figs, tabs):
    import pymupdf
    doc = pymupdf.open(pdf_path)
    texts = [p.get_text() for p in doc]
    # headings: search titles in order, starting after the lists
    def norm(s):
        return re.sub(r"\s+", " ", s).strip()
    ntexts = [norm(t) for t in texts]
    res, start_pages = {}, {}
    # find first body page: page containing the first heading after TOC
    cursor = 0
    toc_end = 0
    for i, t in enumerate(ntexts):
        if t.startswith("List of Tables") or t.startswith("List of Figures") or t.startswith("Contents"):
            toc_end = i
    # extend toc_end across continuation pages of lists (entries contain "000" or digits)
    cursor = toc_end + 1
    while cursor < len(ntexts) and re.match(r"^(Figure|Table) \d+\.\d+", ntexts[cursor]):
        cursor += 1
    body_start = cursor
    for h in heads:
        t = norm(re.sub(r"[*_`]", "", h["title"]))
        for i in range(cursor, len(ntexts)):
            if ntexts[i].startswith(t[:40]) or (t[:40] in ntexts[i][:300]):
                start_pages[h["id"]] = i
                cursor = i
                break
    for n, _ in figs:
        key = f"Figure {n} —"
        for i in range(body_start, len(ntexts)):
            if key in ntexts[i]:
                res["f:" + n] = i; break
    for n, _ in tabs:
        key = f"Table {n} —"
        for i in range(body_start, len(ntexts)):
            if key in ntexts[i]:
                res["t:" + n] = i; break
    return doc, start_pages, res, ntexts


def roman(n):
    vals = [(10, "x"), (9, "ix"), (5, "v"), (4, "iv"), (1, "i")]
    out = ""
    for v, s in vals:
        while n >= v:
            out += s; n -= v
    return out


def labels_for(n_pages, first_arabic):
    return [roman(i + 1) if i < first_arabic else str(i - first_arabic + 1) for i in range(n_pages)]


def stamp(pdf_in, pdf_out, start_pages, heads, first_arabic, variant):
    import pymupdf
    doc = pymupdf.open(pdf_in)
    font_r = os.path.join(FONT_DIR, "Inter-Regular.otf")
    font_b = os.path.join(FONT_DIR, "Inter-SemiBold.otf")
    labels = labels_for(len(doc), first_arabic)
    FR, FB = pymupdf.Font(fontfile=font_r), pymupdf.Font(fontfile=font_b)
    opener = {p for p in start_pages.values()}
    by_page = sorted((p, hid) for hid, p in start_pages.items())
    titles = {h["id"]: re.sub(r"[*_`]", "", h["title"]) for h in heads}
    colour = (0.07, 0.2, 0.31) if variant != "grey" else (0.2, 0.2, 0.2)
    cur = ""
    j = 0
    for i, page in enumerate(doc):
        while j < len(by_page) and by_page[j][0] <= i:
            cur = titles[by_page[j][1]]; j += 1
        if i < 2:  # half-title and title page
            continue
        w, h = page.rect.width, page.rect.height
        even = (i + 1) % 2 == 0  # physical page number even => verso (left)
        outer_l, outer_r = 0.65 * 72, w - 0.65 * 72
        page.insert_font(fontname="intr", fontfile=font_r)
        page.insert_font(fontname="intb", fontfile=font_b)
        lab = labels[i]
        fs = 8
        if i in opener or i < first_arabic and not cur:
            # folio only, bottom centre
            tw = FR.text_length(lab, fontsize=fs)
            page.insert_text((w / 2 - tw / 2, h - 0.45 * 72), lab, fontname="intr", fontsize=fs, color=colour)
            continue
        head = TITLE if even else (cur if len(cur) < 70 else cur[:67] + "…")
        y = 0.5 * 72
        if variant == "digital":
            even = False
        if even:
            page.insert_text((outer_l, y), lab, fontname="intb", fontsize=fs, color=colour)
            page.insert_text((outer_l + FB.text_length(lab, fontsize=fs) + 14, y), head, fontname="intr", fontsize=fs, color=colour)
        else:
            tw = FB.text_length(lab, fontsize=fs)
            hw = FR.text_length(head, fontsize=fs)
            page.insert_text((outer_r - tw, y), lab, fontname="intb", fontsize=fs, color=colour)
            page.insert_text((outer_r - tw - 14 - hw, y), head, fontname="intr", fontsize=fs, color=colour)
        page.draw_line((outer_l, y + 5), (outer_r, y + 5), color=(0.75, 0.78, 0.82), width=0.5)
    # page labels for viewers
    doc.set_page_labels([{"startpage": 0, "prefix": "", "style": "r", "firstpagenum": 1},
                         {"startpage": first_arabic, "prefix": "", "style": "D", "firstpagenum": 1}])
    doc.set_metadata({"title": f"{TITLE}: {SUBTITLE}", "author": AUTHOR, "subject": "Proxmox VE 9.3 virtualisation",
                      "keywords": "Proxmox VE, virtualisation, LXC, KVM, ZFS, backup, home lab",
                      "creator": f"{PUBLISHER} build system", "producer": "Pandoc + Chromium + PyMuPDF"})
    doc.save(pdf_out, garbage=3, deflate=True)


# ---------------------------------------------------------------- index
def build_index(ntexts, first_arabic, body_end):
    terms_file = os.path.join(TOOLS, "index_terms.txt")
    if not os.path.exists(terms_file):
        return ""
    entries = OrderedDict()
    for raw in open(terms_file, encoding="utf-8"):
        raw = raw.strip()
        if not raw or raw.startswith("#"):
            continue
        label, _, pats = raw.partition("|")
        pats = [p.strip() for p in (pats or label).split(";") if p.strip()]
        hits = defaultdict(int)
        for i in range(first_arabic, body_end):
            low = ntexts[i]
            for p in pats:
                c = len(re.findall(r"(?<![\w-])" + re.escape(p) + r"(?![\w])", low))
                hits[i] += c
        pages = sorted(i for i, c in hits.items() if c)
        if not pages:
            continue
        # prefer pages with the densest use; keep at most 8 locators
        if len(pages) > 8:
            pages = sorted(sorted(pages, key=lambda i: -hits[i])[:8])
        nums = [i - first_arabic + 1 for i in pages]
        rng, s = [], nums[0]
        prev = s
        for n in nums[1:] + [None]:
            if n is not None and n == prev + 1:
                prev = n; continue
            rng.append(f"{s}–{prev}" if prev != s else str(s))
            if n is not None:
                s = prev = n
        entries[label] = ", ".join(rng)
    out = ['<section class="index-sec" id="index"><h1 id="index-h">Index</h1>']
    letter = ""
    for label in sorted(entries, key=lambda s: s.lower().lstrip("/.-")):
        L = label.lstrip("/.-")[0].upper()
        if L != letter:
            letter = L
            out.append(f'<p class="letter">{html.escape(L)}</p>')
        out.append(f"<p>{html.escape(label)}, {entries[label]}</p>")
    out.append("</section>")
    return "".join(out)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=["pdf", "docx", "epub"], action="append")
    ap.add_argument("--variants", default="digital,print,grey")
    a = ap.parse_args()
    only = set(a.only or ["pdf", "docx", "epub"])
    os.makedirs(BUILD, exist_ok=True)
    before, after, body, back = ordered_files()
    used = set()
    groups, heads = {}, []
    for name, files in (("before", before), ("after", after), ("body", body), ("back", back)):
        chunks = []
        for f in files:
            t, h = preprocess(f, used)
            chunks.append(t)
            heads += h
        groups[name] = "\n\n".join(chunks)
    full_md = "\n\n".join(groups[k] for k in ("before", "after", "body", "back"))
    open(os.path.join(BUILD, "book.md"), "w").write(full_md)
    figs, tabs = collect_lists(groups["body"] + groups["back"])
    stamp_date = datetime.date.today().isoformat()
    print(f"files: {len(before)+len(after)+len(body)+len(back)}  headings: {len(heads)}  figures: {len(figs)}  tables: {len(tabs)}")

    if "pdf" in only:
        parts = {k: pandoc(groups[k], "html5", ["--section-divs", "--highlight-style=tango", "--wrap=none"]) for k in groups}
        for variant in a.variants.split(","):
            h1 = build_html(parts, heads, figs, tabs, variant=variant)
            p1h, p1 = os.path.join(BUILD, f"pass1-{variant}.html"), os.path.join(BUILD, f"pass1-{variant}.pdf")
            open(p1h, "w").write(h1)
            render_pdf(p1h, p1)
            doc, starts, res, ntexts = page_map(p1, heads, figs, tabs)
            first_body = next((h["id"] for h in heads if h["kind"] == "part"), None)
            first_arabic = starts.get(first_body, 0)
            back_ids = [h["id"] for h in heads if h["kind"] == "other" and starts.get(h["id"], 0) > first_arabic]
            body_end = len(ntexts)
            labels = labels_for(len(ntexts), first_arabic)
            pages = {"h:" + k: labels[v] for k, v in starts.items()}
            pages.update({k: labels[v] for k, v in res.items()})
            idx = build_index(ntexts, first_arabic, body_end)
            h2 = build_html(parts, heads, figs, tabs, pages=pages, index_html=idx, variant=variant)
            p2h, p2 = os.path.join(BUILD, f"pass2-{variant}.html"), os.path.join(BUILD, f"pass2-{variant}.pdf")
            open(p2h, "w").write(h2)
            render_pdf(p2h, p2)
            doc2, starts2, _, nt2 = page_map(p2, heads + [{"id": "index-h", "title": "Index", "kind": "other", "unlisted": False}], [], [])
            heads_all = heads + [{"id": "index-h", "title": "Index", "kind": "other", "unlisted": False}]
            target = {"digital": os.path.join(ROOT, "13_Final_PDF", "Proxmox_VE_for_Beginners_Digital.pdf"),
                      "print": os.path.join(ROOT, "15_Print_Edition", "Proxmox_VE_for_Beginners_Print_Colour_7x10.pdf"),
                      "grey": os.path.join(ROOT, "15_Print_Edition", "Proxmox_VE_for_Beginners_Print_Greyscale_7x10.pdf")}[variant]
            stamp(p2, target, starts2, heads_all, first_arabic, variant)
            mism = [k for k in starts if starts2.get(k) != starts[k]]
            print(f"{variant}: {len(doc2)} pages -> {target}" + (f"  WARNING page drift in {len(mism)} headings" if mism else ""))
            json.dump({"pages": len(doc2), "first_arabic": first_arabic, "starts": starts2},
                      open(os.path.join(BUILD, f"pagemap-{variant}.json"), "w"), indent=1)

    meta = ["--metadata", f"title={TITLE}", "--metadata", f"subtitle={SUBTITLE}",
            "--metadata", f"author={AUTHOR}", "--metadata", f"publisher={PUBLISHER}",
            "--metadata", "lang=en-GB", "--metadata", f"date={stamp_date}",
            "--resource-path", ROOT]
    if "docx" in only:
        ref = os.path.join(TOOLS, "reference.docx")
        out = os.path.join(ROOT, "12_Final_DOCX", "Proxmox_VE_for_Beginners_Manuscript.docx")
        pandoc(full_md, "docx", meta + ["--toc", "--toc-depth=2", f"--reference-doc={ref}", "--highlight-style=tango"], out)
        print("docx ->", out)
    if "epub" in only:
        out = os.path.join(ROOT, "14_Final_EPUB", "Proxmox_VE_for_Beginners.epub")
        cover = os.path.join(ROOT, "08_Cover_Design", "ebook_cover_1600x2560.jpg")
        extra = meta + ["--toc", "--toc-depth=2", "--split-level=1", "--css", os.path.join(TOOLS, "epub.css"),
                        "--highlight-style=tango", "--epub-title-page=true",
                        "--metadata", "rights=Copyright © 2026 HTREASURE LTD. All rights reserved."]
        if os.path.exists(cover):
            extra += ["--epub-cover-image", cover]
        pandoc(full_md, "epub3", extra, out)
        print("epub ->", out)


if __name__ == "__main__":
    main()
