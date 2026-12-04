#!/usr/bin/env python3
"""Build the central verification register and source/reference register
from the per-part QA reports (10_Quality_Assurance/reports/*.md)."""
import datetime, glob, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REP = sorted(glob.glob(os.path.join(ROOT, "10_Quality_Assurance", "reports", "*.md")))
TODAY = datetime.date.today().isoformat()


def sections(text, pattern):
    """Return the bodies of level-2 sections whose heading matches pattern."""
    out, cur, keep = [], [], False
    for line in text.split("\n"):
        if re.match(r"^##\s", line):
            if keep:
                out.append("\n".join(cur))
            keep = bool(re.search(pattern, line, re.I))
            cur = [re.sub(r"^##", "###", line)] if keep else []
            continue
        if keep:
            cur.append(re.sub(r"^(#{3,})", r"#\1", line))
    if keep:
        out.append("\n".join(cur))
    return out


ver = [f"# Technical Verification Register\n\nGenerated {TODAY} by `tools/aggregate_reports.py` from the part reports.\n",
       "**Status key:** `Tested — physical lab` · `Tested — virtual lab` · `Verified against official documentation` · "
       "`Not tested` · `Requires additional hardware`.\n",
       "> **Overall position at this draft:** no procedure has yet been tested in a laboratory (Blocker B1). "
       "Statements marked *verified* were desk-checked against official documentation or official source files "
       "(pve-docs source mirror, Debian, Docker, Traefik, WireGuard, Samba, PostgreSQL, OpenZFS docs) or, where the official "
       "sites were blocked, against search-result extracts (⚑ — re-check). Update this register as the lab test plan "
       "(`LAB_TEST_PLAN.md`) is executed.\n"]
refs = [f"# Source and Reference Register\n\nGenerated {TODAY} from the part reports. Access date for all entries: 2026-12-04 unless stated. "
        "Licence notes: official documentation is cited and paraphrased, not reproduced; no third-party text or images are copied into the manuscript.\n"]
issues = [f"# Open Technical Issues (consolidated)\n\nGenerated {TODAY}. Each item must be resolved or confirmed in the lab before print.\n"]
for p in REP:
    t = open(p, encoding="utf-8").read()
    title = t.split("\n", 1)[0].lstrip("# ").strip()
    v = sections(t, r"verif")
    s = sections(t, r"source")
    o = sections(t, r"open|unresolved|issue")
    if v:
        ver.append(f"\n## {title}\n\n" + "\n\n".join(v))
    if s:
        refs.append(f"\n## {title}\n\n" + "\n\n".join(s))
    if o:
        issues.append(f"\n## {title}\n\n" + "\n\n".join(o))
open(os.path.join(ROOT, "10_Quality_Assurance", "VERIFICATION_REGISTER.md"), "w").write("\n".join(ver) + "\n")
os.makedirs(os.path.join(ROOT, "09_References"), exist_ok=True)
open(os.path.join(ROOT, "09_References", "REFERENCE_REGISTER.md"), "w").write("\n".join(refs) + "\n")
open(os.path.join(ROOT, "10_Quality_Assurance", "OPEN_TECHNICAL_ISSUES.md"), "w").write("\n".join(issues) + "\n")
print(f"reports: {len(REP)}")
