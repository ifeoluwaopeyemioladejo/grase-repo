"""Create tools/reference.docx: Word styles for the HTREASURE manuscript."""
import subprocess, os
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

here = os.path.dirname(os.path.abspath(__file__))
base = os.path.join(here, "_default_ref.docx")
with open(base, "wb") as fh:
    fh.write(subprocess.run(["pandoc", "--print-default-data-file", "reference.docx"],
                            capture_output=True, check=True).stdout)
doc = Document(base)
NAVY, TEAL = RGBColor(0x12, 0x32, 0x4F), RGBColor(0x1F, 0x7A, 0x7A)
st = doc.styles
for s in doc.sections:
    s.page_width, s.page_height = Inches(7), Inches(10)
    s.left_margin = s.right_margin = Inches(0.75)
    s.top_margin = s.bottom_margin = Inches(0.8)

objs = {x.name.lower(): x for x in st}
def font(style, name, size=None, color=None, bold=None):
    so = objs.get(style.lower())
    if so is None:
        print("missing style", style); return
    f = so.font
    f.name = name
    rpr = so.element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs"):
        rf.set(qn(a), name)
    if size: f.size = Pt(size)
    if color is not None: f.color.rgb = color
    if bold is not None: f.bold = bold

for s in ("Normal", "Body Text", "First Paragraph", "Compact"):
    font(s, "Charter", 10.5)
for s, size in (("Heading 1", 22), ("Heading 2", 15), ("Heading 3", 12), ("Heading 4", 11), ("Title", 30), ("Subtitle", 15)):
    font(s, "Inter", size, NAVY if s != "Heading 3" else TEAL, True)
font("Source Code", "DejaVu Sans Mono", 8.5)

def shade(style, fill, border):
    ppr = style.element.get_or_add_pPr()
    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
    ppr.append(shd)
    bdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    for k, v in (("w:val", "single"), ("w:sz", "24"), ("w:space", "6"), ("w:color", border)):
        left.set(qn(k), v)
    bdr.append(left); ppr.append(bdr)

for name, fill, border in (("Warning Box", "FBEAE6", "A33A2A"), ("Note Box", "EAF1F8", "12324F"),
                           ("Tip Box", "E8F4F1", "1F7A7A"), ("Version Box", "FBF3DF", "C98A00"),
                           ("Production Box", "F1EDF7", "5B3F86"), ("Screenshot Placeholder", "F2F2F2", "777777")):
    s = st.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    s.base_style = st["Normal"]
    s.paragraph_format.left_indent = Inches(0.15)
    s.paragraph_format.space_after = Pt(4)
    shade(s, fill, border)
doc.save(os.path.join(here, "reference.docx"))
os.remove(base)
print("reference.docx written")
