from pathlib import Path
import subprocess

source = Path("input/Market-Trader-Crypto-Forex-Weekend-Update-26-Dec-2026.mp4")
audio = Path("output/Market-Trader-Weekend-Update-26-Dec-2026-Voiceover.mp3")
final = Path("output/Market-Trader-Crypto-Forex-Weekend-Update-26-Dec-2026-Final.mp4")
Path("output").mkdir(exist_ok=True)

if not source.exists():
    candidates = list(Path("input").glob("*.mp4"))
    if len(candidates) != 1:
        raise SystemExit(f"Expected exactly one silent MP4, found {len(candidates)}")
    source = candidates[0]

def probe(path, selector):
    return subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", selector,
        "-show_entries", "stream=codec_name,width,height,duration",
        "-of", "default=noprint_wrappers=1", str(path)
    ], text=True)

video_info = probe(source, "v:0")
audio_info = probe(audio, "a:0")
if "width=1920" not in video_info or "height=1080" not in video_info:
    raise SystemExit("Source is not the expected 1920x1080 video; refusing to mux.")
if "codec_name=mp3" not in audio_info:
    raise SystemExit("Hindi narration audio stream missing.")

duration = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", str(source)
], text=True).strip())
audio_duration = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", str(audio)
], text=True).strip())
if duration < 100 or audio_duration < 90:
    raise SystemExit(f"Unexpected duration: video={duration:.1f}s audio={audio_duration:.1f}s")

subprocess.run([
    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
    "-i", str(source), "-i", str(audio),
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-af", "apad", "-t", f"{duration:.3f}", "-movflags", "+faststart",
    str(final)
], check=True)

final_video = probe(final, "v:0")
final_audio = probe(final, "a:0")
if "codec_name=h264" not in final_video or "codec_name=aac" not in final_audio:
    raise SystemExit("Final MP4 failed H.264/AAC stream verification.")
final_duration = float(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", str(final)
], text=True).strip())
if abs(final_duration - duration) > 1.0:
    raise SystemExit("Final MP4 duration differs from source by more than one second.")
print(f"PASS: {final} | {final_duration:.1f}s | 1920x1080 H.264 + AAC narration")

# Trigger the finalizer after all required narration inputs are committed.
