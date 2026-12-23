from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import subprocess, textwrap, os, math

W, H = 1280, 720
OUT = Path("output")
OUT.mkdir(exist_ok=True)

def run(cmd):
    subprocess.run(cmd, check=True)

def font(size, bold=False):
    p = "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf"
    if not Path(p).exists():
        p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(p, size)

def wrap(draw, text, fnt, max_width):
    words = text.split()
    lines, line = [], ""
    for word in words:
        test = (line + " " + word).strip()
        if draw.textbbox((0,0), test, font=fnt)[2] <= max_width:
            line = test
        else:
            if line: lines.append(line)
            line = word
    if line: lines.append(line)
    return lines

raw = Path("voiceovers/christmas-eve-24-dec-2026.txt").read_text(encoding="utf-8")
paragraphs = [p.strip() for p in raw.split("\n\n") if p.strip()]
titles = [
    "Christmas Eve Market Alert",
    "Bitcoin: Liquidity aur Volatility",
    "Ethereum: Confirmation ka intezar",
    "Gold / XAUUSD: Broker hours check karein",
    "Forex: Holiday session mein savdhani",
    "Aaj ki 3 trading galtiyan",
    "Risk Management sabse pehle",
    "Market Trader — Safe Trading"
]
# Match the spoken paragraphs; first is intro, last is outro/disclaimer.
if len(paragraphs) < 5:
    raise SystemExit("Script paragraphs missing; refusing to create an incomplete video.")

for idx, para in enumerate(paragraphs):
    img = Image.new("RGB", (W,H), (8,15,31))
    d = ImageDraw.Draw(img)
    # subtle vertical gradient
    for y in range(H):
        c = int(8 + 11*y/H)
        d.line((0,y,W,y), fill=(8, c, 31+c//3))
    d.rectangle((0,0,18,H), fill=(26,188,156))
    d.text((70,42), "MARKET TRADER  |  CRYPTO • FOREX • GOLD", font=font(24, True), fill=(101,226,205))
    d.line((70,92,1210,92), fill=(48,69,96), width=2)
    title = titles[min(idx, len(titles)-1)]
    d.text((70,132), title, font=font(42, True), fill=(245,248,255))
    d.text((72,198), "24 DECEMBER 2026  •  CHRISTMAS EVE", font=font(20, True), fill=(150,177,205))
    body_font = font(30)
    lines = wrap(d, para, body_font, 1080)
    y = 265
    for line in lines:
        d.text((75,y), line, font=body_font, fill=(225,234,246))
        y += 48
        if y > 590:
            break
    # market-ticker motif
    d.line((70,632,1210,632), fill=(48,69,96), width=2)
    d.text((72,653), "BTC  •  ETH  •  XAUUSD  •  EUR/USD  •  USD/JPY", font=font(18, True), fill=(101,226,205))
    d.text((1115,653), f"{idx+1:02d}/{len(paragraphs):02d}", font=font(18, True), fill=(150,177,205))
    img.save(OUT / f"slide_{idx:02d}.png")

audio = "output/Market-Trader-24-Dec-2026-Voiceover.mp3"
duration = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",audio], text=True).strip())
weights = [max(1, len(p)) for p in paragraphs]
total = sum(weights)
durations = [duration*w/total for w in weights]
# concat demuxer needs a duration after each image; repeat final image to honor its duration.
concat = OUT / "slides.txt"
with concat.open("w") as f:
    for i, dur in enumerate(durations):
        f.write(f"file 'slide_{i:02d}.png'\n")
        f.write(f"duration {dur:.3f}\n")
    f.write(f"file 'slide_{len(paragraphs)-1:02d}.png'\n")

run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(concat),"-i",audio,
     "-vf","fps=25,format=yuv420p","-c:v","libx264","-preset","veryfast","-crf","22",
     "-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",
     "output/Market-Trader-Christmas-Eve-24-Dec-2026.mp4"])
print(f"Created MP4 with {len(paragraphs)} slides and {duration:.1f}s narration.")

# Trigger the GitHub Actions build for the approved daily content.

# Re-run build after wiring the existing workflow to assemble the MP4.

# Build refreshed on user request; preserve the existing slide design and narration workflow.
