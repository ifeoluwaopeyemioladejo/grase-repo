#!/usr/bin/env python3
"""Regenerate the screenshot register, diagram usage and PROGRESS.md from the manuscript."""
import csv, datetime, glob, json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MS = os.path.join(ROOT, "03_Manuscript")
TODAY = datetime.date.today().isoformat()

SHOT = re.compile(r':::\s*\{\.screenshot\s+(?:#|id=")([\w-]+)"?\}\s*\n\*\*Figure (\d+\.\d+)\s*[—–-]\s*\*\*\s*(.+?)\n(?:\*Capture:\*\s*(.+?)\n)?', re.S)
DIAG = re.compile(r'!\[Figure (\d+\.\d+)\s*[—–-]\s*([^\]]+)\]\([^)]*?/(d\d\d-[\w-]+)\.svg\)')

toc = open(os.path.join(ROOT, "02_Book_Planning", "TOC.md")).read()
targets = {int(m.group(1)): (m.group(3), int(m.group(4).replace(",", "")))
           for m in re.finditer(r"\|\s*(\d+)\s*\|\s*(\S+)\s*\|\s*([^|]+?)\s*\|\s*([\d,]+)\s*\|", toc)}

shots, diags, chapters = [], [], []
for f in sorted(glob.glob(os.path.join(MS, "Part_*", "ch*.md"))):
    txt = open(f, encoding="utf-8").read()
    ch = int(re.search(r"ch(\d+)", os.path.basename(f)).group(1))
    words = len(txt.split())
    s = SHOT.findall(txt)
    d = DIAG.findall(txt)
    for sid, fig, cap, how in s:
        exists = os.path.exists(os.path.join(ROOT, "04_Screenshots", sid + ".png"))
        shots.append({"filename": sid + ".png", "chapter": ch, "figure": fig, "pve_version": "9.3",
                      "description": cap.strip(), "capture_notes": (how or "").strip(),
                      "capture_date": "" if not exists else "see file", "status": "captured – verify" if exists else "PENDING CAPTURE"})
    for fig, cap, did in d:
        diags.append({"diagram": did, "chapter": ch, "figure": fig, "caption": cap.strip()})
    t = targets.get(ch, ("", 0))
    chapters.append({"ch": ch, "file": os.path.relpath(f, ROOT), "title": t[0], "target": t[1], "words": words,
                     "shots": len(s), "diagrams": len(d)})

os.makedirs(os.path.join(ROOT, "04_Screenshots"), exist_ok=True)
with open(os.path.join(ROOT, "04_Screenshots", "SCREENSHOT_REGISTER.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(shots[0].keys()) if shots else ["filename"])
    w.writeheader(); w.writerows(shots)
with open(os.path.join(ROOT, "04_Screenshots", "SCREENSHOT_REGISTER.md"), "w") as fh:
    fh.write(f"# Screenshot Register\n\nGenerated {TODAY} by `tools/registers.py` from the manuscript placeholders. "
             "Capture each screenshot on the HT Lab (Proxmox VE 9.3), save it as `04_Screenshots/<filename>` (PNG, "
             "≥ 1600 px wide, browser zoom 100 %, light theme), redact per the brief, and rebuild: the build replaces the placeholder automatically.\n\n"
             f"**Total placeholders: {len(shots)} · captured: {sum(1 for s in shots if s['status'] != 'PENDING CAPTURE')}**\n\n"
             "| File | Ch | Fig | Description | Status |\n|---|---|---|---|---|\n")
    for s in shots:
        fh.write(f"| {s['filename']} | {s['chapter']} | {s['figure']} | {s['description'].replace('|', '/')} | {s['status']} |\n")
with open(os.path.join(ROOT, "05_Diagrams", "DIAGRAM_USAGE.md"), "w") as fh:
    fh.write(f"# Diagram usage (generated {TODAY})\n\n| Diagram | Ch | Figure | Caption |\n|---|---|---|---|\n")
    for d in diags:
        fh.write(f"| {d['diagram']} | {d['chapter']} | {d['figure']} | {d['caption']} |\n")

pm = {}
pmf = os.path.join(ROOT, "tools", "_build", "pagemap-digital.json")
if os.path.exists(pmf):
    pm = json.load(open(pmf))
reports = {os.path.basename(p) for p in glob.glob(os.path.join(ROOT, "10_Quality_Assurance", "reports", "*.md"))}
total_w = sum(c["words"] for c in chapters)
with open(os.path.join(ROOT, "PROGRESS.md"), "w") as fh:
    fh.write(f"# PROGRESS — Proxmox VE for Beginners\n\nLast regenerated: {TODAY} (`python3 tools/registers.py`).\n\n")
    fh.write("## Summary\n\n")
    fh.write(f"| Measure | Status |\n|---|---|\n| Chapters planned | 50 |\n| Chapters drafted | {len(chapters)} |\n"
             f"| Chapters technically verified in a lab | 0 (no Proxmox lab access yet — see 10_Quality_Assurance) |\n"
             f"| Chapters verified against official documentation (desk check) | {len(chapters)} drafted with source checks; see part reports |\n"
             f"| Manuscript words (chapters) | {total_w:,} |\n| Typeset pages (digital PDF) | {pm.get('pages', 'n/a')} |\n"
             f"| Screenshots required | {len(shots)} |\n| Screenshots captured | {sum(1 for s in shots if s['status'] != 'PENDING CAPTURE')} |\n"
             f"| Diagrams completed | {len(glob.glob(os.path.join(ROOT, '05_Diagrams', 'svg', '*.svg')))} (original SVG + PNG) |\n"
             f"| Editorial review | Automated consistency checks only; human copy-edit outstanding |\n"
             f"| Publication readiness | NOT READY — blockers listed below |\n\n")
    fh.write("## Chapters\n\n| Ch | Title | Target words | Drafted words | Screenshots | Diagrams | Lab-tested |\n|---|---|---|---|---|---|---|\n")
    for c in chapters:
        fh.write(f"| {c['ch']} | {c['title']} | {c['target']:,} | {c['words']:,} | {c['shots']} | {c['diagrams']} | No |\n")
    fh.write("\n## Outstanding issues and blockers\n\nSee `00_Project_Management/BLOCKERS_AND_DECISIONS.md`.\n")
print(f"chapters {len(chapters)}, words {total_w}, shots {len(shots)}, diagram refs {len(diags)}")
