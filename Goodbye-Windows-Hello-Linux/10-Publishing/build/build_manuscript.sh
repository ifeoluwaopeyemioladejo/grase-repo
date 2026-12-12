#!/usr/bin/env bash
# Assemble the manuscript and produce DRAFT editable Word (.docx) and EPUB files with pandoc.
# These are review builds, NOT print-ready or store-ready files.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; MS="$ROOT/03-Manuscript"; OUT="$ROOT/10-Publishing"
TMP="$(mktemp -d)"; ALL="$TMP/book.md"
parts=("Part One – Understanding the Move to Linux" "Part Two – Preparing to Leave Windows" "Part Three – Installing Linux"
       "Part Four – Learning to Live With Linux" "Part Five – Becoming a Confident Linux User" "Part Six – Troubleshooting and Moving Forward")
cat "$MS/Front-Matter/00-Front-Matter.md" > "$ALL"
for i in 1 2 3 4 5 6; do
  printf '\n\n# %s {.unnumbered .part}\n\n' "${parts[$((i-1))]}" >> "$ALL"
  for f in "$MS"/Part-0$i/Ch*.md; do printf '\n\n' >> "$ALL"; cat "$f" >> "$ALL"; done
done
for f in Appendix-A-Quick-Command-Reference Appendix-B-Official-Download-Links Glossary Bibliography About-the-Author-and-Series; do
  printf '\n\n' >> "$ALL"; cat "$MS/Back-Matter/$f.md" >> "$ALL"; done
DATE=$(date +%Y-%m-%d)
META=(--metadata title="Goodbye Windows, Hello Linux" --metadata subtitle="A Complete Step-by-Step Guide to Leaving Windows Behind, Switching to Linux and Taking Control of Your Computer"
      --metadata author="[AUTHOR NAME]" --metadata publisher="HTREASURE LTD" --metadata lang=en-GB --metadata date="Draft $DATE")
pandoc "$ALL" -f markdown-implicit_figures -o "$OUT/Goodbye-Windows-Hello-Linux_DRAFT-manuscript_$DATE.docx" --toc --toc-depth=1 "${META[@]}"
pandoc "$ALL" -f markdown-implicit_figures -o "$OUT/EPUB/Goodbye-Windows-Hello-Linux_DRAFT_$DATE.epub" --toc --toc-depth=2 --split-level=1 "${META[@]}"
cp "$ALL" "$OUT/build/assembled-manuscript.md"
echo "Built: $(ls "$OUT"/*.docx "$OUT"/EPUB/*.epub)"
rm -rf "$TMP"
