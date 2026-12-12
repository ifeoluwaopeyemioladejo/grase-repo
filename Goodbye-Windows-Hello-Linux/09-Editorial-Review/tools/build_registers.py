#!/usr/bin/env python3
"""Build registers from the manuscript (single source of truth).

Outputs:
  05-Screenshots/Screenshot-Register.md
  06-Diagrams/Diagram-Register.md
  04-Hardware-Testing/HT-Placeholder-Index.md
  09-Editorial-Review/Verify-Register.md
  09-Editorial-Review/Manuscript-Statistics.md
Run from anywhere:  python3 09-Editorial-Review/tools/build_registers.py
"""
import re, glob, os, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MS = os.path.join(ROOT, "03-Manuscript")
TODAY = datetime.date.today().isoformat()

TARGETS = {1:2400,2:2000,3:2600,4:2400,5:2400,6:2600,7:1800,8:2200,9:1800,10:2800,11:2800,12:2600,13:2000,14:2200,15:2400,16:2600,
           17:1800,18:2000,19:1800,20:1800,21:3000,22:2200,23:1800,24:2000,25:2200,26:2000,27:1600,28:2000,29:3600,30:1800,31:2000,32:1400}

def chapters():
    files = sorted(glob.glob(os.path.join(MS, "Part-0*", "Ch*.md")))
    for f in files:
        n = int(re.match(r"Ch(\d+)", os.path.basename(f)).group(1))
        yield n, f, open(f, encoding="utf-8").read()

def section_of(text, pos):
    heads = [m for m in re.finditer(r"^##+ .+$", text[:pos], re.M)]
    return heads[-1].group(0).lstrip("# ").strip() if heads else "(start)"

def caption_after(text, end):
    m = re.match(r"\s*\n\*(Figure [^*]+)\*", text[end:end+400])
    return m.group(1).strip() if m else ""

def body_words(text):
    t = re.sub(r"```.*?```", " ", text, flags=re.S)                 # code
    t = re.sub(r"^\|.*\|\s*$", " ", t, flags=re.M)                  # tables
    t = re.sub(r"^\[(SCREENSHOT|DIAGRAM)[^\]]*\]\s*$", " ", t, flags=re.M)
    t = re.sub(r"^> \*\*\[TESTING PLACEHOLDER.*$", " ", t, flags=re.M)
    t = re.sub(r"^\*Figure [^\n]*\*\s*$", " ", t, flags=re.M)
    t = re.sub(r"[#*>|`_]", " ", t)
    return len(t.split())

def esc(s): return s.replace("|", "\\|").replace("\n", " ")

shots, diags, hts, verifies, stats = [], [], [], [], []
for n, f, text in chapters():
    rel = os.path.relpath(f, ROOT)
    for m in re.finditer(r"\[SCREENSHOT (SS-[\w-]+):\s*(.*?)\]\s*$", text, re.M):
        desc = m.group(2)
        ann = ""
        if "Annotate:" in desc:
            desc, ann = desc.split("Annotate:", 1)
        os_req = "Windows" if re.search(r"\bWindows\b|PowerShell|Rufus|Disk Management|msinfo|PC Health|Edge|Outlook", desc) and not re.search(r"Mint|Linux|Nemo|Cinnamon|Ubuntu", desc) else ("Linux Mint 27 (or as stated)")
        shots.append((m.group(1), n, section_of(text, m.start()), os_req, esc(desc.strip(" .;")), esc(ann.strip(" .")), esc(caption_after(text, m.end()))))
    for m in re.finditer(r"\[DIAGRAM (DG-[\w-]+):\s*(.*?)\]\s*$", text, re.M):
        diags.append((m.group(1), n, section_of(text, m.start()), esc(m.group(2).strip()), esc(caption_after(text, m.end()))))
    for m in re.finditer(r"\[TESTING PLACEHOLDER (HT-[\w-]+)\]\s*(.*)$", text, re.M):
        hts.append((m.group(1), n, section_of(text, m.start()), esc(m.group(2).strip()[:300])))
    for m in re.finditer(r"\[VERIFY:?\s*([^\]]*)\]", text):
        verifies.append((n, section_of(text, m.start()), esc(m.group(1).strip() or "(general)")))
    bw = body_words(text)
    stats.append((n, os.path.basename(f), len(text.split()), bw, TARGETS.get(n, 0),
                  len(re.findall(r"\[SCREENSHOT ", text)), len(re.findall(r"\[DIAGRAM ", text)),
                  len(re.findall(r"\[TESTING PLACEHOLDER", text)), len(re.findall(r"\[VERIFY", text)),
                  all(re.search(p, text, re.M) for p in [r"Learning objectives", r"^## .*Common mistakes", r"^## .*Chapter summary", r"^## .*Practical exercises", r"^## .*Key terminology"])))

def write(path, content):
    with open(os.path.join(ROOT, path), "w", encoding="utf-8") as fh: fh.write(content)

hdr = f"*Generated from the manuscript by `09-Editorial-Review/tools/build_registers.py` on {TODAY}. Do not edit the generated table by hand — edit the manuscript placeholder, or the status table below it.*\n\n"

s = "# Screenshot Production Register\n\n" + hdr
s += ("**Capture rules:** genuine systems only (physical device or labelled VM) — no AI-generated or mocked-up screenshots of real software. "
      "Test account `reader`, hostname `mint-laptop`. Remove personal data, serials, licence keys, Wi-Fi names. PNG at native resolution → `Original/`; "
      "annotated copies → `Annotated/` (numbered callouts in black circles, 2 pt black outlines — greyscale-safe); 300 dpi greyscale-checked → `Print-Ready/`. "
      "Record alt text for eBooks.\n\n**Verification status for every row: `Not captured`** unless updated in the status log below.\n\n")
s += f"Total screenshots: **{len(shots)}**\n\n| ID | Ch | Section | Required OS / environment | What to capture (instructions) | Required annotations | Proposed caption | Status |\n|---|---|---|---|---|---|---|---|\n"
for r in shots: s += f"| {r[0]} | {r[1]} | {esc(r[2])} | {r[3]} | {r[4]} | {r[5]} | {r[6]} | Not captured |\n"
s += "\n## Status log\n| ID | Device / VM | OS version | Date captured | File | Annotated | Print-ready | Alt text written | Checked by |\n|---|---|---|---|---|---|---|---|---|\n| — | | | | | | | | |\n"
write("05-Screenshots/Screenshot-Register.md", s)

d = "# Diagram Register\n\n" + hdr
d += ("All diagrams are original, built from `06-Diagrams/source/generate_diagrams.py` (or redrawn by the designer), and must remain readable in greyscale "
      "(distinguish by fill tone, hatching, dash style and labels — never colour alone).\n\n")
d += f"Total diagram placeholders: **{len(diags)}**\n\n| ID | Ch | Section | Content brief | Caption | Status |\n|---|---|---|---|---|---|\n"
existing = {os.path.basename(p).split("_")[0]: os.path.basename(p) for p in glob.glob(os.path.join(ROOT, "06-Diagrams", "DG-*.svg"))}
for r in diags:
    st = f"Draft SVG: `{existing[r[0]]}` — check content matches brief" if r[0] in existing else "To draw"
    d += f"| {r[0]} | {r[1]} | {esc(r[2])} | {r[3]} | {r[4]} | {st} |\n"
write("06-Diagrams/Diagram-Register.md", d)

h = "# Testing Placeholder Index\n\n" + hdr + f"Total: **{len(hts)}** — none completed. Map each to a procedure in `Hardware-Testing-Register.md`.\n\n| Placeholder | Ch | Section | Requirement | Procedure | Status |\n|---|---|---|---|---|---|\n"
for r in hts: h += f"| {r[0]} | {r[1]} | {esc(r[2])} | {r[3]} | *assign TP-xx* | Not tested |\n"
write("04-Hardware-Testing/HT-Placeholder-Index.md", h)

v = "# Verification Register ([VERIFY] tags)\n\n" + hdr + f"Total open tags: **{len(verifies)}**. Every tag must be resolved (and removed from the text) before publication. Record the source and date in `02-Research/Research-Register.md`.\n\n| # | Ch | Section | Item to verify | Resolution |\n|---|---|---|---|---|\n"
for i, r in enumerate(verifies, 1): v += f"| {i} | {r[0]} | {esc(r[1])} | {r[2]} | Open |\n"
write("09-Editorial-Review/Verify-Register.md", v)

tot_raw = sum(r[2] for r in stats); tot_body = sum(r[3] for r in stats)
m = "# Manuscript Statistics\n\n" + hdr
m += f"Chapters present: **{len(stats)} / 32** · Raw words: **{tot_raw:,}** · Body words (excl. code, tables, placeholders, captions): **{tot_body:,}** (target 55,000–75,000)\n\n"
m += "| Ch | File | Raw words | Body words | Target | Body vs target | Screens | Diagrams | HT | VERIFY | Skeleton OK |\n|---|---|---|---|---|---|---|---|---|---|---|\n"
for r in stats:
    pct = f"{(r[3]-r[4])/r[4]*100:+.0f}%" if r[4] else ""
    m += f"| {r[0]} | {r[1]} | {r[2]:,} | {r[3]:,} | {r[4]:,} | {pct} | {r[5]} | {r[6]} | {r[7]} | {r[8]} | {'Yes' if r[9] else '**No**'} |\n"
write("09-Editorial-Review/Manuscript-Statistics.md", m)
print(f"chapters={len(stats)} shots={len(shots)} diagrams={len(diags)} ht={len(hts)} verify={len(verifies)} raw={tot_raw} body={tot_body}")
