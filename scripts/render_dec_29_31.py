#!/usr/bin/env python3
"""Build faceless Hindi Market Trader long + short videos with neural TTS."""
import asyncio, json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import edge_tts

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"output"
DATA=json.loads((ROOT/"content/video-production/dec-29-31.json").read_text(encoding="utf-8"))
VOICE="hi-IN-MadhurNeural"
BG=(247,249,253); NAVY=(24,42,78); TEAL=(15,118,110); PINK=(244,190,207); TEXT=(36,48,68)
def font(size,bold=False):
    candidates=["/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf" if bold else "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for p in candidates:
        if Path(p).exists(): return ImageFont.truetype(p,size)
    return ImageFont.load_default()
async def tts(text,path):
    await edge_tts.Communicate(text,VOICE,rate="-5%",pitch="-2Hz").save(str(path))
def run(args): subprocess.run(args,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def make_slide(item,idx,total,paragraph,title,vertical):
    w,h=(1080,1920) if vertical else (1280,720)
    im=Image.new("RGB",(w,h),BG); d=ImageDraw.Draw(im)
    d.rounded_rectangle((28,28,w-28,h-28),radius=34,outline=TEAL,width=5)
    d.rounded_rectangle((60,60,w-60,160 if vertical else 120),radius=22,fill=NAVY)
    d.text((92,92 if vertical else 78),"MARKET TRADER  •  CRYPTO  •  FOREX",font=font(28 if vertical else 22,True),fill=(255,255,255))
    d.text((70,220 if vertical else 160),item["date"],font=font(27 if vertical else 20,True),fill=TEAL)
    y=300 if vertical else 210
    for line in title.split("\n"):
        d.text((70,y),line,font=font(62 if vertical else 42,True),fill=NAVY); y+=78 if vertical else 55
    y += 45
    maxw=w-140
    words=paragraph.split(); lines=[]; line=""
    bodyfont=font(38 if vertical else 29)
    for word in words:
        test=(line+" "+word).strip()
        if d.textbbox((0,0),test,font=bodyfont)[2] <= maxw: line=test
        else:
            if line: lines.append(line)
            line=word
    if line: lines.append(line)
    line_h=58 if vertical else 42
    max_lines=13 if vertical else 8
    for ln in lines[:max_lines]:
        d.text((75,y),ln,font=bodyfont,fill=TEXT); y+=line_h
    # decorative chart bars, never market-price claims
    chart_y=h-330 if vertical else h-135
    for j,hh in enumerate([65,100,76,145,118,170,132,195]):
        x=w-520+j*48 if vertical else w-440+j*40
        d.line((x+12,chart_y-hh-24,x+12,chart_y+18),fill=TEAL,width=4)
        d.rounded_rectangle((x,chart_y-hh,x+24,chart_y-hh+55),radius=5,fill=TEAL if j%2 else PINK)
    d.text((72,h-110 if vertical else h-58),"EDUCATIONAL CONTENT • NOT FINANCIAL ADVICE",font=font(20 if vertical else 16,True),fill=TEAL)
    p=OUT/f"{item['date'].replace(' ','-')}-{idx:02d}-{'short' if vertical else 'long'}.png"; im.save(p); return p
def media_duration(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(p)],text=True).strip())
async def render(item,key,paragraphs,vertical,kind):
    safe=key+"-"+kind
    audios=[]; clips=[]
    for i,para in enumerate(paragraphs):
        a=OUT/f"{safe}-{i:02d}.mp3"; await tts(para,a); audios.append(a)
        title=item["title"] if i==0 else item["topic"]
        img=make_slide(item,i,len(paragraphs),para,title,vertical)
        clip=OUT/f"{safe}-{i:02d}.mp4"
        run(["ffmpeg","-y","-loop","1","-i",str(img),"-i",str(a),"-c:v","libx264","-tune","stillimage","-c:a","aac","-b:a","160k","-pix_fmt","yuv420p","-r","30","-shortest","-movflags","+faststart",str(clip)])
        clips.append(clip)
    listing=OUT/f"{safe}-concat.txt"
    listing.write_text("\n".join("file '"+str(p.resolve())+"'" for p in clips),encoding="utf-8")
    mp3=OUT/f"{safe}-voiceover.mp3"
    run(["ffmpeg","-y",*[v for a in audios for v in ("-i",str(a))],"-filter_complex","concat=n="+str(len(audios))+":v=0:a=1[out]","-map","[out]","-c:a","libmp3lame","-q:a","3",str(mp3)])
    final=OUT/f"{safe}.mp4"
    run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(listing),"-c","copy","-movflags","+faststart",str(final)])
    print(f"BUILT {final.name} ({media_duration(final):.1f}s), {mp3.name}")
async def main():
    OUT.mkdir(exist_ok=True)
    for key,item in DATA.items():
        await render(item,key,item["long"],False,"long")
        await render(item,key,[item["short"]],True,"short")
if __name__=="__main__": asyncio.run(main())
