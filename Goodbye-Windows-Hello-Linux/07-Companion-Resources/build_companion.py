#!/usr/bin/env python3
"""Extract printable companion resources from the manuscript so they never disagree with the book."""
import re, glob, os, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MS = os.path.join(ROOT, "03-Manuscript"); OUT = os.path.dirname(os.path.abspath(__file__))
def ch(n): return open(glob.glob(os.path.join(MS, "Part-0*", f"Ch{n:02d}-*.md"))[0], encoding="utf-8").read()
def section(text, start_pat, stop_pat=r"^## "):
    m = re.search(start_pat, text, re.M); 
    rest = text[m.end():]; s = re.search(stop_pat, rest, re.M)
    return rest[: s.start() if s else len(rest)].strip()
def strip_placeholders(t):
    return re.sub(r"^\[(SCREENSHOT|DIAGRAM)[^\n]*\n(\*Figure[^\n]*\*\n)?", "", t, flags=re.M)
HEAD = "*Goodbye Windows, Hello Linux — companion resource. © HTREASURE LTD. Free to print for personal use. Generated from the manuscript; see the book for full explanations.*\n\n"
def out(name, title, body):
    open(os.path.join(OUT, name), "w", encoding="utf-8").write(f"# {title}\n{HEAD}{strip_placeholders(body)}\n")

out("CR-02-Hardware-Compatibility-Checklist.md", "CR-02 Hardware Compatibility Checklist (Chapter 5)", section(ch(5), r"^## 5\.8 .*$"))
out("CR-04-Live-Session-Test-Checklist.md", "CR-04 Live Session Test Checklist (Chapter 9)", section(ch(9), r"^## 9\.5 .*$"))
c16 = ch(16)
out("CR-06-Windows-to-Linux-Software-Guide.md", "CR-06 Windows-to-Linux Software Comparison Guide (Chapter 16)",
    section(c16, r"^## 16\.2 .*$") + "\n\n## Application audit worksheet\n\n" + section(c16, r"^## 16\.7 .*$"))
c21 = ch(21)
out("CR-08-Linux-Terminal-Command-Reference.md", "CR-08 Linux Terminal Command Reference (Chapter 21)",
    section(c21, r"^## 21\.11 .*$") + "\n\n## Dangerous commands to recognise\n\n" + section(c21, r"^## 21\.12 .*$"))
c31 = ch(31)
out("CR-09-30-Day-Linux-Learning-Plan.md", "CR-09 Printable 30-Day Linux Learning Plan (Chapter 31)",
    "\n\n".join("## " + h + "\n\n" + section(c31, r"^## " + re.escape(h) + r"$") for h in re.findall(r"^## (31\.[2-7] .*)$", c31, re.M)))
shutil.copy(os.path.join(ROOT, "04-Hardware-Testing", "Hardware-Test-Worksheet.md"), os.path.join(OUT, "CR-11-Hardware-Testing-Worksheet.md"))
# Troubleshooting quick reference from Chapter 29
c29 = ch(29); rows = []
for m in re.finditer(r"^## (29\.(\d+)) (.+)$", c29, re.M):
    if not (4 <= int(m.group(2)) <= 18): continue
    body = section(c29, r"^## " + re.escape(m.group(1)) + r" .*$")
    def grab(label):
        g = re.search(r"\*\*\d\. " + label + r"\.\*\*\s*(.+?)(?=\n\n|\n\*\*\d\.|$)", body, re.S)
        t = re.sub(r"\s+", " ", g.group(1)).replace("|", "\\|") if g else ""
        if len(t) > 300:
            cut = t[:300].rfind(". "); t = t[:cut+1] if cut > 80 else t[:300].rsplit(" ", 1)[0] + " …"
        return t.rstrip(":") + (" (see chapter)" if t.endswith(":") else "")
    rows.append(f"| **{m.group(3)}** (§{m.group(1)}) | {grab('Symptoms')} | {grab('Possible causes')} | {grab('Recommended solutions')} |")
out("CR-13-Troubleshooting-Quick-Reference.md", "CR-13 Troubleshooting Quick Reference (Chapter 29)",
    "Always start with the method: *What changed? Can I reproduce it? What do the logs say?* Make one change at a time. Back up before any repair.\n\n"
    "| Problem | Symptoms | Likely causes | First things to try (see chapter for full steps and warnings) |\n|---|---|---|---|\n" + "\n".join(rows))
print("companion resources built:", sorted(f for f in os.listdir(OUT) if f.startswith("CR-")))
