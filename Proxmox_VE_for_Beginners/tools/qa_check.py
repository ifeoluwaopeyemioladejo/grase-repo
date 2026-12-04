#!/usr/bin/env python3
"""Automated manuscript QA. Writes 10_Quality_Assurance/AUTOMATED_QA_REPORT.md.

Checks: American spellings in prose, IP addresses/hostnames/IDs against the HT
Lab spec, risky advice patterns, figure numbering per chapter, unbalanced
fenced divs/code fences, missing diagram files, chapter structure sections,
and fabricated-test wording.
"""
import glob, os, re, datetime
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MS = os.path.join(ROOT, "03_Manuscript")

US = {"virtualization": "virtualisation", "virtualized": "virtualised", "organization": "organisation",
      "color": "colour", "behavior": "behaviour", "center": "centre", "optimize": "optimise",
      "optimized": "optimised", "recognize": "recognise", "license fee": "licence fee", "a license": "a licence",
      "the license": "the licence", "catalog": "catalogue", "analyze": "analyse", "utilization": "utilisation",
      "favorite": "favourite", "summarize": "summarise", "prioritize": "prioritise", "customize": "customise",
      "authorize": "authorise", "minimize": "minimise", "maximize": "maximise", "initialize": "initialise",
      "synchronize": "synchronise", "standardize": "standardise", "labeled": "labelled", "canceled": "cancelled",
      "modeling": "modelling", "gray": "grey", "defense": "defence", "program the": None}
ALLOWED_IPS = {
    "192.168.10.1", "192.168.10.2", "192.168.10.9", "192.168.10.10", "192.168.10.11", "192.168.10.12",
    "192.168.10.13", "192.168.10.20", "192.168.10.100", "192.168.10.101", "192.168.10.110", "192.168.10.200",
    "192.168.10.201", "192.168.10.202", "192.168.10.203", "192.168.10.150", "192.168.10.199", "203.0.113.10",
    "10.10.10.1", "10.10.10.2", "10.10.10.3", "10.0.0.10", "10.0.0.11", "10.0.0.13", "1.1.1.1", "9.9.9.9",
    "127.0.0.1", "0.0.0.0", "255.255.255.0", "8.8.8.8",
}
RISKY = [
    (r"(?i)remove (the )?(subscription )?nag|no-?nag|pve-nag", "subscription-notice removal mention (must only be discouraged)"),
    (r"(?i)forward(ing)? (port )?8006 (to|from) the internet|expose (port )?8006", "port 8006 exposure mention (check it is a warning)"),
    (r"(?i)\bwas tested\b|\bwe tested\b|\btested successfully\b|\bverified in (our|the) lab\b", "claims of testing"),
    (r"(?i)bypass(ing)? (the )?(tpm|licen[cs]e|activation)", "licensing/TPM bypass mention"),
    (r"(?i)chmod 777", "chmod 777"),
    (r"(?i)\bbestsell", "marketing claim"),
]
SECTIONS = ["Learning objectives", "Summary", "Review questions", "Verification checklist", "Troubleshooting"]

findings = defaultdict(list)
stats = {}
for f in sorted(glob.glob(os.path.join(MS, "**", "*.md"), recursive=True)):
    rel = os.path.relpath(f, ROOT)
    txt = open(f, encoding="utf-8").read()
    lines = txt.split("\n")
    in_code = False
    figs = []
    fences = 0
    divs_open = 0
    for n, line in enumerate(lines, 1):
        if re.match(r"^\s*(```|~~~)", line):
            in_code = not in_code
            fences += 1
            continue
        if in_code:
            for ip in re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", line):
                pass
        if not in_code:
            if re.match(r"^:::+\s*\S", line):
                divs_open += 1
            elif re.match(r"^:::+\s*$", line):
                divs_open -= 1
            prose = re.sub(r"`[^`]*`", "", line)
            prose = re.sub(r"\]\([^)]*\)", "]", prose)
            for us, uk in US.items():
                if uk and re.search(r"(?i)\b" + us + r"\b", prose) and not re.search(r"(?i)(\.com|\.org|/|--|=)" , prose[max(0, prose.lower().find(us) - 3):prose.lower().find(us)]):
                    findings["spelling"].append(f"{rel}:{n}: '{us}' → '{uk}'")
            for rx, why in RISKY:
                if re.search(rx, prose):
                    findings["risky"].append(f"{rel}:{n}: {why}: {prose.strip()[:120]}")
            m = re.search(r"Figure (\d+)\.(\d+)\s*[—–-]", line)
            if m and ("**Figure" in line or "![Figure" in line):
                figs.append((int(m.group(1)), int(m.group(2)), n))
        for ip in re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", line):
            if ip.startswith(("192.168.", "10.", "203.0.113.")) and ip not in ALLOWED_IPS and not ip.endswith((".0", ".255")):
                if not re.match(r"^(192\.168\.(20|30|40|50|60)\.|10\.99\.0\.|192\.168\.1\.|10\.1\.0\.|10\.2\.0\.|192\.168\.10\.(1[5-9]\d)$)", ip):
                    findings["ip"].append(f"{rel}:{n}: unexpected address {ip}")
    if fences % 2:
        findings["structure"].append(f"{rel}: odd number of code fences ({fences})")
    if divs_open != 0:
        findings["structure"].append(f"{rel}: unbalanced ::: fenced divs ({divs_open:+d})")
    base = os.path.basename(f)
    if base.startswith("ch"):
        ch = int(re.search(r"ch(\d+)", base).group(1))
        nums = [b for a, b, _ in figs if a == ch]
        wrong = [f"{a}.{b}@{l}" for a, b, l in figs if a != ch]
        if wrong:
            findings["figures"].append(f"{rel}: figure numbers from another chapter: {wrong[:5]}")
        if nums and nums != list(range(1, len(nums) + 1)):
            findings["figures"].append(f"{rel}: figure sequence not 1..n: {nums}")
        if 13 <= ch <= 45 or 5 <= ch <= 12:
            for s in SECTIONS:
                if not re.search(r"(?im)^#{2,3}\s+.*" + s, txt):
                    findings["sections"].append(f"{rel}: missing section '{s}'")
        stats[ch] = len(txt.split())
    for m in re.finditer(r"05_Diagrams/svg/([\w-]+\.svg)", txt):
        if not os.path.exists(os.path.join(ROOT, "05_Diagrams", "svg", m.group(1))):
            findings["diagrams"].append(f"{rel}: missing diagram {m.group(1)}")

out = os.path.join(ROOT, "10_Quality_Assurance", "AUTOMATED_QA_REPORT.md")
with open(out, "w") as fh:
    fh.write(f"# Automated QA report\n\nGenerated {datetime.date.today()} by `tools/qa_check.py`. "
             "Automated findings need human judgement: a flagged line may be correct (for example a warning *against* exposing port 8006).\n\n")
    for k in ("structure", "diagrams", "figures", "sections", "ip", "risky", "spelling"):
        fh.write(f"## {k} ({len(findings[k])})\n\n")
        for x in findings[k][:400]:
            fh.write(f"- {x}\n")
        fh.write("\n")
print({k: len(v) for k, v in findings.items()})
