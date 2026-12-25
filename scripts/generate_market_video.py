#!/usr/bin/env python3
"""Render a faceless Market Trader vertical market brief with Hindi TTS."""
from pathlib import Path
import asyncio, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont
import edge_tts

OUT = Path("output")
OUT.mkdir(exist_ok=True)
W, H = 1080, 1920
BG = (8, 24, 34)
TEAL = (15, 118, 110)
MINT = (213, 239, 235)
WHITE = (246, 250, 250)
MUTED = (166, 193, 195)
VOICE = "hi-IN-MadhurNeural"

SCENES = [
    {
        "tag": "MARKET TRADER  |  25 DEC 2026",
        "title": "CHRISTMAS\nMARKET WATCH",
        "body": "Holiday liquidity\nCrypto • Gold • Forex",
        "speech": "नमस्कार! Market Trader के Christmas Market Watch में आपका स्वागत है। आज 25 दिसंबर है। Christmas holiday की वजह से कई traditional markets में liquidity सीमित है, इसलिए quotes को सावधानी से देखें।",
        "kind": "intro",
    },
    {
        "tag": "CRYPTO SNAPSHOT  •  KITCO",
        "title": "CRYPTO\nMARKET",
        "body": "BTC  $49,695  |  +4.07%\nETH  $1,574  |  +1.98%\n24-hour change • indicative snapshot",
        "speech": "Crypto market खुला है। Kitco के 25 दिसंबर के snapshot में Bitcoin लगभग 49,695 डॉलर था, और 24 घंटे में करीब 4.07 प्रतिशत ऊपर था। Ethereum लगभग 1,574 डॉलर, करीब 1.98 प्रतिशत ऊपर था। ये indicative quotes हैं, live execution price नहीं।",
        "kind": "crypto",
    },
    {
        "tag": "GOLD SNAPSHOT  •  KITCO",
        "title": "GOLD\nWATCH",
        "body": "XAU/USD reference\nBid  $3,636.10\nAsk  $3,638.10\nChange  +0.31%",
        "speech": "Gold का Kitco snapshot करीब 3,636 डॉलर प्रति ounce bid और 3,638 डॉलर ask दिखाता है, लगभग 0.31 प्रतिशत ऊपर। Holiday session में spread और quote timing पर खास ध्यान दें।",
        "kind": "gold",
    },
    {
        "tag": "FOREX REFERENCE  •  ECONOMIC TIMES",
        "title": "FOREX\nCHECK",
        "body": "EUR/USD  1.0700\nGBP/USD  1.2784\nHoliday / reference quotes",
        "speech": "Forex में Economic Times के 25 दिसंबर rates पर EUR/USD करीब 1.0700 और GBP/USD करीब 1.2784 दिखे। Holiday liquidity और market closure के कारण आपके broker का quote अलग हो सकता है।",
        "kind": "forex",
    },
    {
        "tag": "TRADE SMART  •  MARKET TRADER",
        "title": "NO RUSH.\nMANAGE RISK.",
        "body": "Verify live quotes • Check spreads\nRespect your risk limits\nFollow Market Trader",
        "speech": "आज कोई जल्दबाज़ी नहीं। Live chart, spread, volume और अपनी risk limit verify करें। यह content केवल education के लिए है, financial advice नहीं। ऐसे market updates के लिए Market Trader को follow करें।",
        "kind": "outro",
    },
]

def font(size, bold=False):
    candidates = [
        "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def draw_scene(scene, idx):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    # subtle grid and chart motif
    for x in range(0, W, 90):
        d.line((x, 0, x, H), fill=(18, 45, 54), width=1)
    for y in range(0, H, 90):
        d.line((0, y, W, y), fill=(18, 45, 54), width=1)
    d.rounded_rectangle((58, 70, W-58, H-70), radius=42, outline=TEAL, width=4)
    d.rounded_rectangle((88, 105, W-88, 205), radius=24, fill=(12, 52, 60))
    d.text((125, 138), scene["tag"], font=font(30, True), fill=MINT)
    # chart candles on right-side lower field
    base_y = 1510
    candles = [(150,110),(225,160),(300,95),(375,205),(450,145),(525,250),(600,180),(675,290),(750,230),(825,320)]
    for i, (x, height) in enumerate(candles):
        y = base_y - height
        col = TEAL if i % 3 else (69, 177, 145)
        d.line((x+18, y-42, x+18, base_y+30), fill=col, width=5)
        d.rounded_rectangle((x, y, x+36, y+90), radius=7, fill=col)
    # text layout
    title_y = 330
    for line in scene["title"].split("\n"):
        d.text((118, title_y), line, font=font(86, True), fill=WHITE, stroke_width=1, stroke_fill=BG)
        title_y += 112
    d.rounded_rectangle((112, 720, W-112, 1100), radius=30, fill=(12, 52, 60), outline=(34, 105, 103), width=3)
    body_y = 790
    for line in scene["body"].split("\n"):
        d.text((155, body_y), line, font=font(43, True), fill=MINT if body_y == 790 else WHITE)
        body_y += 88
    d.text((120, 1665), "LEARN • TRADE • GROW WISELY", font=font(28, True), fill=MUTED)
    d.text((120, 1720), "Educational market commentary | Not financial advice", font=font(24), fill=MUTED)
    d.text((120, 1790), f"MARKET TRADER  /  {idx+1:02d}", font=font(24, True), fill=TEAL)
    path = OUT / f"scene_{idx:02d}.png"
    im.save(path)
    return path

async def make_audio(text, path):
    communicate = edge_tts.Communicate(text, VOICE, rate="-4%", pitch="-2Hz")
    await communicate.save(str(path))

def duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ], text=True)
    return float(out.strip())

def main():
    clips = []
    for i, scene in enumerate(SCENES):
        img = draw_scene(scene, i)
        audio = OUT / f"voice_{i:02d}.mp3"
        asyncio.run(make_audio(scene["speech"], audio))
        clip = OUT / f"clip_{i:02d}.mp4"
        subprocess.run([
            "ffmpeg", "-y", "-loop", "1", "-i", str(img), "-i", str(audio),
            "-c:v", "libx264", "-tune", "stillimage", "-c:a", "aac",
            "-b:a", "160k", "-pix_fmt", "yuv420p", "-r", "30",
            "-shortest", "-movflags", "+faststart", str(clip)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        clips.append(clip)
    listing = OUT / "concat.txt"
    listing.write_text("\n".join(f"file '{p.resolve()}'" for p in clips), encoding="utf-8")
    final = OUT / "Market_Trader_Christmas_Market_Watch_2026-12-25.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(listing),
        "-c", "copy", "-movflags", "+faststart", str(final)
    ], check=True)
    print(f"VIDEO_READY={final}")
    print(f"DURATION_SECONDS={duration(final):.1f}")

if __name__ == "__main__":
    main()
