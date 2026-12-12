"""Draft cover concepts for review (NOT final artwork). 7 x 10 in at 200 px/in = 1400 x 2000.
No third-party logos are used: no Windows logo, no Tux, no distribution logos."""
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 1400, 2000
SERIF = "font-family='DejaVu Serif, Georgia, serif'"
SANS = "font-family='DejaVu Sans, Arial, sans-serif'"
MONO = "font-family='DejaVu Sans Mono, monospace'"

def wrap(body, title):
    return (f"<svg xmlns='http://www.w3.org/2000/svg' width='{W}' height='{H}' viewBox='0 0 {W} {H}'><title>{title}</title>{body}</svg>")

def common_text(fg, accent, sub_fg=None, y_title=330):
    sub_fg = sub_fg or fg
    return (f"<text x='700' y='{y_title}' text-anchor='middle' font-size='108' font-weight='bold' {SANS} fill='{fg}'>Goodbye Windows,</text>"
            f"<text x='700' y='{y_title+160}' text-anchor='middle' font-size='136' font-weight='bold' {SANS} fill='{accent}'>Hello Linux</text>"
            f"<text x='700' y='{y_title+250}' text-anchor='middle' font-size='40' {SANS} fill='{sub_fg}'>A Complete Step-by-Step Guide to Leaving Windows Behind,</text>"
            f"<text x='700' y='{y_title+302}' text-anchor='middle' font-size='40' {SANS} fill='{sub_fg}'>Switching to Linux and Taking Control of Your Computer</text>")

def footer(fg):
    return (f"<text x='700' y='1850' text-anchor='middle' font-size='56' {SERIF} fill='{fg}'>[AUTHOR NAME]</text>"
            f"<text x='700' y='1930' text-anchor='middle' font-size='30' letter-spacing='6' {SANS} fill='{fg}'>HTREASURE LTD</text>")

# Concept A – "The Open Door"
b = "<rect width='1400' height='2000' fill='#14213d'/>"
b += common_text("#ffffff", "#fca311", "#d9dde6")
# doorway with light spilling out
b += "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff4d6'/><stop offset='1' stop-color='#fca311'/></linearGradient>" \
     "<linearGradient id='floor' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fca311' stop-opacity='0.55'/><stop offset='1' stop-color='#fca311' stop-opacity='0'/></linearGradient></defs>"
b += "<rect x='540' y='860' width='320' height='560' fill='url(#g)'/>"
b += "<polygon points='540,1420 860,1420 1150,1720 250,1720' fill='url(#floor)'/>"
b += "<polygon points='540,860 430,820 430,1460 540,1420' fill='#0b1428' stroke='#e5e5e5' stroke-width='4'/>"  # open door leaf
b += "<rect x='540' y='860' width='320' height='560' fill='none' stroke='#e5e5e5' stroke-width='10'/>"
# small figure with laptop walking toward the light
b += "<circle cx='700' cy='1255' r='26' fill='#14213d'/><rect x='676' y='1285' width='48' height='95' rx='18' fill='#14213d'/>" \
     "<rect x='668' y='1380' width='20' height='50' fill='#14213d'/><rect x='712' y='1380' width='20' height='50' fill='#14213d'/>" \
     "<rect x='718' y='1310' width='44' height='30' rx='4' fill='#14213d'/>"
b += f"<text x='700' y='1580' text-anchor='middle' font-size='34' font-style='italic' {SERIF} fill='#e5e5e5'>Your computer still has years left in it.</text>"
b += footer("#ffffff")
open(os.path.join(OUT, "Cover-Concept-A_Open-Door.svg"), "w").write(wrap(b, "Concept A – The Open Door"))

# Concept B – "The Command Line"
b = "<rect width='1400' height='2000' fill='#f4f1ea'/>"
b += "<rect x='140' y='900' width='1120' height='640' rx='26' fill='#1e1e1e'/>" \
     "<rect x='140' y='900' width='1120' height='64' rx='26' fill='#3a3a3a'/><rect x='140' y='940' width='1120' height='24' fill='#3a3a3a'/>" \
     "<circle cx='190' cy='932' r='13' fill='#e06c5b'/><circle cx='232' cy='932' r='13' fill='#e6b450'/><circle cx='274' cy='932' r='13' fill='#7fbf6a'/>"
lines = [("#7fbf6a", "reader@laptop:~$ ", "#f0f0f0", "goodbye windows"), ("#9a9a9a", "Backing up... verified.", None, ""),
         ("#9a9a9a", "Creating USB installer... verified.", None, ""), ("#7fbf6a", "reader@laptop:~$ ", "#f0f0f0", "hello linux"),
         ("#e6b450", "Welcome. Your computer is yours again.", None, ""), ("#7fbf6a", "reader@laptop:~$ ", "#f0f0f0", "█")]
for i, (c1, t1, c2, t2) in enumerate(lines):
    y = 1050 + i * 78
    s = f"<text x='190' y='{y}' font-size='40' {MONO}><tspan fill='{c1}'>{t1}</tspan>"
    if c2: s += f"<tspan fill='{c2}'>{t2}</tspan>"
    b += s + "</text>"
b += common_text("#1e1e1e", "#2a7f62", "#444444", y_title=300)
b += footer("#1e1e1e")
open(os.path.join(OUT, "Cover-Concept-B_Command-Line.svg"), "w").write(wrap(b, "Concept B – The Command Line"))

# Concept C – "New Life" (old laptop, sunrise; sustainability angle linking to Book 1)
b = "<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0f3d3e'/><stop offset='0.6' stop-color='#2f7a6b'/><stop offset='1' stop-color='#f2c57c'/></linearGradient></defs>"
b += "<rect width='1400' height='2000' fill='url(#sky)'/>"
b += "<circle cx='700' cy='1430' r='300' fill='#f6d79a' opacity='0.9'/>"
for r in range(1, 9):
    b += f"<line x1='700' y1='1430' x2='{700+560*__import__('math').cos(3.1416*(r/9))}' y2='{1430-560*__import__('math').sin(3.1416*(r/9))}' stroke='#f6d79a' stroke-width='6' opacity='0.5'/>"
b += "<rect x='0' y='1430' width='1400' height='570' fill='#0f3d3e'/>"
# laptop silhouette
b += "<polygon points='420,1400 980,1400 1060,1470 340,1470' fill='#1b2b2b' stroke='#f6d79a' stroke-width='4'/>" \
     "<rect x='460' y='1080' width='480' height='320' rx='14' fill='#1b2b2b' stroke='#f6d79a' stroke-width='4'/>" \
     "<rect x='490' y='1110' width='420' height='260' rx='6' fill='#f6d79a'/>"
b += f"<text x='700' y='1260' text-anchor='middle' font-size='64' {MONO} fill='#0f3d3e'>$ hello_</text>"
b += common_text("#ffffff", "#f6d79a", "#e8f1ee")
b += f"<text x='700' y='1600' text-anchor='middle' font-size='34' font-style='italic' {SERIF} fill='#f6d79a'>Book 2 of the HTREASURE Practical Computing series</text>"
b += footer("#ffffff")
open(os.path.join(OUT, "Cover-Concept-C_New-Life.svg"), "w").write(wrap(b, "Concept C – New Life"))
print("covers done")
