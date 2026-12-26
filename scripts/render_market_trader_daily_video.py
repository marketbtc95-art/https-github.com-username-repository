from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import subprocess, math, glob, re

W, H = 1920, 1080
OUT = Path("output")
OUT.mkdir(exist_ok=True)

PURPLE = (112, 76, 155)
VIOLET = (121, 89, 166)
BLUE = (71, 119, 184)
PINK = (247, 234, 240)
WHITE = (255, 255, 255)
TEXT = (235, 239, 248)
MUTED = (182, 192, 211)
GREEN = (67, 207, 164)
RED = (231, 116, 128)

regular = "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf"
bold = "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf"
if not Path(regular).exists():
    regular = "/usr/share/fonts/truetype/lohit-devanagari/Lohit-Devanagari.ttf"
if not Path(bold).exists():
    bold = regular
if not Path(regular).exists():
    raise FileNotFoundError("A Devanagari-capable font is required; refusing to render missing-glyph boxes.")

def F(size, is_bold=False):
    return ImageFont.truetype(bold if is_bold else regular, size, layout_engine=ImageFont.Layout.RAQM)

latin_regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
latin_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def FL(size, is_bold=False):
    path = latin_bold if is_bold else latin_regular
    if not Path(path).exists():
        raise FileNotFoundError("A Latin-capable font is required.")
    return ImageFont.truetype(path, size, layout_engine=ImageFont.Layout.RAQM)

def mixed_runs(text):
    return [(part, bool(re.search(r"[\\u0900-\\u097F\\uA8E0-\\uA8FF]", part)))
            for part in re.split(r"([\\u0900-\\u097F\\uA8E0-\\uA8FF]+)", text) if part]

def mixed_width(text, size, is_bold=False):
    total = 0
    for part, is_deva in mixed_runs(text):
        total += (F(size, is_bold) if is_deva else FL(size, is_bold)).getlength(part)
    return total

def draw_mixed(draw, xy, text, size, fill, is_bold=False):
    x, y = xy
    for part, is_deva in mixed_runs(text):
        font = F(size, is_bold) if is_deva else FL(size, is_bold)
        draw.text((round(x), y), part, font=font, fill=fill)
        x += font.getlength(part)

slides = [
    {
        "tag": "WEEKEND MARKET BRIEF  •  26 DECEMBER 2026",
        "title": "CRYPTO + FOREX",
        "sub": "Weekend Market Update",
        "body": ["आज का फोकस: Crypto 24/7 active है, जबकि Spot Forex weekend पर बंद रहता है।",
                 "बिना verified live feed के कोई price या signal नहीं दिखाया जा रहा।"],
        "note": "MARKET TRADER  |  Learn • Trade • Grow Wisely"
    },
    {
        "tag": "01  •  CRYPTO MARKET",
        "title": "Crypto कभी नहीं सोता",
        "sub": "Crypto markets generally trade 24/7",
        "body": ["Bitcoin और Ethereum में weekend पर भी trading जारी रहती है।",
                 "लेकिन liquidity कम होने पर तेज़ moves और slippage का जोखिम बढ़ सकता है।",
                 "Volume, order-book depth और exchange conditions ज़रूर जाँचें।"],
        "note": "24/7 MARKET  •  VOLATILITY CHECK"
    },
    {
        "tag": "02  •  BITCOIN WATCH",
        "title": "BTC: पहले structure देखें",
        "sub": "Trend • Swing Highs • Swing Lows",
        "body": ["पिछले swing high और swing low से market structure समझें।",
                 "Support और resistance को zones मानें, exact guarantee नहीं।",
                 "Breakout पर जल्दबाज़ी न करें—candle close और volume देखें।"],
        "note": "BTC/USD  •  EDUCATIONAL VIEW, NOT A SIGNAL"
    },
    {
        "tag": "03  •  ETHEREUM WATCH",
        "title": "ETH: Relative Strength",
        "sub": "ETH/BTC • Volume • Confirmation",
        "body": ["ETH की चाल को केवल USD chart से नहीं, ETH/BTC से भी compare करें।",
                 "Price move के साथ volume और candle close की पुष्टि देखें।",
                 "एक indicator के आधार पर अकेले trade न लें।"],
        "note": "ETHEREUM  •  WAIT FOR CONFIRMATION"
    },
    {
        "tag": "04  •  GOLD / XAUUSD",
        "title": "Gold: Gap Risk याद रखें",
        "sub": "Broker hours can differ",
        "body": ["Weekend पर spot gold / broker trading उपलब्ध न भी हो सकती है।",
                 "अपने broker का exact market schedule और contract rules देखें।",
                 "Reopen के समय gap, spread widening और slippage संभव हैं।"],
        "note": "XAUUSD  •  CHECK YOUR BROKER'S SESSION"
    },
    {
        "tag": "05  •  FOREX MARKET",
        "title": "Forex: Weekend Pause",
        "sub": "Spot FX is generally closed on weekends",
        "body": ["Major spot FX pairs का सामान्य trading week बंद रहता है।",
                 "Market reopen होने पर spreads और volatility बदल सकते हैं।",
                 "EUR/USD या GBP/USD में entry से पहले session और calendar देखें।"],
        "note": "EUR/USD  •  GBP/USD  •  SESSION AWARENESS"
    },
    {
        "tag": "06  •  RISK MANAGEMENT",
        "title": "Capital पहले, Trade बाद में",
        "sub": "Plan the risk before the entry",
        "body": ["हर trade से पहले entry, invalidation और stop-loss तय करें।",
                 "Position size को अपने स्वीकार्य जोखिम के अनुसार रखें।",
                 "Loss recover करने के लिए revenge trading न करें।"],
        "note": "NO GUARANTEED PROFITS  •  PROTECT YOUR CAPITAL"
    },
    {
        "tag": "MARKET TRADER  •  DAILY LEARNING",
        "title": "Trade Smart. Stay Safe.",
        "sub": "Learn • Trade • Grow Wisely",
        "body": ["यह वीडियो केवल educational market overview है, financial advice नहीं।",
                 "कोई live quote या guaranteed BUY/SELL call नहीं दी गई है।",
                 "Subscribe करें और Market Trader के साथ सीखते रहें।"],
        "note": "FOLLOW MARKET TRADER  |  CRYPTO • FOREX • GOLD"
    }
]

def wrap(draw, text, fnt, max_width, is_bold=False):
    words = text.split()
    lines, line = [], ""
    for word in words:
        test = (line + " " + word).strip()
        if mixed_width(test, fnt.size, is_bold) <= max_width:
            line = test
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines

def draw_market_art(draw, index):
    # Abstract candlestick chart: decorative only, not live market data.
    base_y = 850
    x0 = 1150
    points = []
    for i in range(13):
        x = x0 + i * 48
        center = base_y - int(70 * math.sin(i * 0.65 + index * 0.25)) - i * 7
        top = center - (35 + (i % 4) * 8)
        bottom = center + (32 + (i % 3) * 10)
        col = GREEN if (i + index) % 3 else RED
        draw.line((x + 14, top - 24, x + 14, bottom + 22), fill=col, width=5)
        draw.rounded_rectangle((x, top, x + 28, bottom), radius=5, fill=col)
        points.append((x + 14, center))
    draw.line(points, fill=(116, 154, 210), width=3)
    draw.text((1150, 950), "ILLUSTRATIVE CHART • NOT LIVE DATA", font=F(19, True), fill=MUTED)

for idx, item in enumerate(slides):
    im = Image.new("RGB", (W, H), (17, 20, 39))
    px = im.load()
    for y in range(H):
        t = y / H
        c = (int(20 + 15*t), int(22 + 10*t), int(48 + 28*t))
        for x in range(W):
            px[x, y] = c
    d = ImageDraw.Draw(im, "RGBA")
    d.ellipse((1320, -260, 2130, 550), fill=(112, 76, 155, 55))
    d.ellipse((-340, 700, 480, 1450), fill=(71, 119, 184, 32))
    d.rectangle((0, 0, 18, H), fill=PURPLE)
    draw_mixed(d, (92, 62), "MARKET TRADER", 28, (170, 225, 220), True)
    draw_mixed(d, (92, 124), item["tag"], 22, (175, 190, 215), True)
    d.line((92, 174, 1825, 174), fill=(75, 87, 120, 180), width=2)
    draw_mixed(d, (92, 240), item["title"], 66, WHITE, True)
    draw_mixed(d, (96, 340), item["sub"], 34, (160, 199, 235), False)
    y = 465
    for paragraph in item["body"]:
        lines = wrap(d, paragraph, F(32), 1000, False)
        for line in lines:
            draw_mixed(d, (100, y), line, 32, TEXT, False)
            y += 54
        y += 24
    draw_market_art(d, idx)
    d.line((92, 1000, 1825, 1000), fill=(75, 87, 120, 180), width=2)
    draw_mixed(d, (96, 1020), item["note"], 20, (170, 225, 220), True)
    draw_mixed(d, (1740, 1020), f"{idx+1:02d}/08", 20, MUTED, True)
    im.save(OUT / f"scene_{idx:02d}.png", optimize=True)

clips = []
for idx in range(len(slides)):
    image = OUT / f"scene_{idx:02d}.png"
    clip = OUT / f"clip_{idx:02d}.mp4"
    # Slow, subtle push-in keeps the graphics moving without introducing fake market data.
    vf = "zoompan=z='min(zoom+0.00022,1.045)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=25,format=yuv420p"
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-loop", "1", "-framerate", "25", "-i", str(image),
        "-t", "25", "-vf", vf, "-an", "-c:v", "libx264",
        "-preset", "ultrafast", "-crf", "24", "-pix_fmt", "yuv420p",
        str(clip)
    ], check=True)
    clips.append(clip)

concat_file = OUT / "concat.txt"
with concat_file.open("w", encoding="utf-8") as f:
    for clip in clips:
        f.write(f"file '{clip.name}'\n")

final = OUT / "Market-Trader-Crypto-Forex-Weekend-Update-26-Dec-2026.mp4"
subprocess.run([
    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", str(concat_file),
    "-c", "copy", "-movflags", "+faststart", str(final)
], check=True)

print(f"Created {final} ({len(slides)} scenes, {len(slides)*25}s, 1920x1080, silent).")
