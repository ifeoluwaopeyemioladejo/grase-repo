#!/usr/bin/env python3
"""Build Glossary and Appendix A from the manuscript's Key terminology sections and Chapter 21."""
import re, glob, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MS = os.path.join(ROOT, "03-Manuscript"); BM = os.path.join(MS, "Back-Matter")
terms = {}
for f in sorted(glob.glob(os.path.join(MS, "Part-0*", "Ch*.md"))):
    n = int(re.search(r"Ch(\d+)", os.path.basename(f)).group(1)); s = open(f, encoding="utf-8").read()
    m = re.search(r"^## [\d.]+ Key terminology\s*$(.*?)(?=^## |\Z)", s, re.M | re.S)
    if not m: continue
    for t, d in re.findall(r"^- \*\*(.+?)\*\*\s*[—–:-]\s*(.+)$", m.group(1), re.M):
        key = re.sub(r"[`*]", "", t).strip(); low = key.lower()
        d = d.strip(); d = d[0].upper() + d[1:]
        if not d.endswith("."): d += "."
        if low not in terms: terms[low] = [key, d, [n]]
        elif n not in terms[low][2]: terms[low][2].append(n)
lines = ["# Glossary", "",
         "*Definitions collected from the Key terminology sections of each chapter. The chapter numbers show where each term is explained. "
         "Where a term is defined in more than one chapter, the first definition is used — editor to harmonise during copy-edit.*", ""]
cur = ""
for low in sorted(terms, key=lambda k: re.sub(r"[^a-z0-9]", "", k) or k):
    key, d, chs = terms[low]
    first = (re.sub(r"[^A-Za-z0-9]", "", key)[:1] or "#").upper()
    if first.isdigit(): first = "0–9"
    if first != cur: lines += ["", f"## {first}", ""]; cur = first
    lines.append(f"**{key}** — {d} *(Ch {', '.join(map(str, chs))})*  ")
open(os.path.join(BM, "Glossary.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
c21 = open(glob.glob(os.path.join(MS, "Part-05", "Ch21-*.md"))[0], encoding="utf-8").read()
qr = re.search(r"^## 21\.11 .*?$(.*?)(?=^## )", c21, re.M | re.S).group(1).strip()
dg = re.search(r"^## 21\.12 .*?$(.*?)(?=^## )", c21, re.M | re.S).group(1).strip()
qr = qr.replace(" A printable version appears in Appendix A.", "").replace("covered in this chapter", "covered in Chapter 21").replace("Table 21.3", "Table A.1")
dg = dg.replace("Table 21.4", "Table A.2")
open(os.path.join(BM, "Appendix-A-Quick-Command-Reference.md"), "w", encoding="utf-8").write(
    "# Appendix A – Quick Command Reference\n\nThis appendix repeats the command summary from Chapter 21, *Learning the Linux Terminal*, for quick reference. "
    "Commands are explained fully, with safe practice exercises, in that chapter.\n\n" + qr + "\n\n## Commands that need extreme caution\n\n" + dg + "\n")
print("glossary terms:", len(terms))
