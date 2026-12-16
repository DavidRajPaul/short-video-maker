"""Turn a rendered carousel folder into a 9:16 YouTube Short (short.mp4) plus youtube.json.

python3 make_short.py <daily_dir> <music_dir> [nn ...]
Music: YouTube Audio Library tracks already in the video maker repo (no attribution required).
"""
import json
import os
import subprocess
import sys
import tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "stories"))
import stories as S  # noqa: E402

SANS_B = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
TRACKS = [
    ("No.2 Remembering Her - Esther Abrami.mp3", 2),
    ("Hopeful - Nat Keefe.mp3", 0),
    ("Final Soliloquy - Asher Fulero.mp3", 1),
    ("Hopeful Freedom - Asher Fulero.mp3", 1),
    ("Crystaline - Quincas Moreira.mp3", 0),
]
FPS = 30


def frame(slide_path, out_path):
    full = Image.open(slide_path).convert("RGB")
    sl = full.crop((0, 0, 1080, 1250))  # drop the carousel footer ("swipe")
    bg = full.resize((1536, 1920)).crop((228, 0, 1308, 1920)).filter(ImageFilter.GaussianBlur(40))
    bg = Image.eval(bg, lambda v: int(v * 0.35))
    bg.paste(sl, (0, 335))
    d = ImageDraw.Draw(bg)
    f = ImageFont.truetype(SANS_B, 34)
    d.text((540, 200), "A TRUE STORY OF FAITH", font=f, fill=(226, 178, 92), anchor="mm")
    d.text((540, 1760), "A new story every day", font=ImageFont.truetype(SANS_B, 32), fill=(220, 210, 195), anchor="mm")
    bg.save(out_path, quality=94)


def durations(n=10):
    return [3.6] + [2.9] * (n - 3) + [3.6, 3.8]


def build(folder, story, idx, music_dir):
    tmp = tempfile.mkdtemp()
    durs = durations()
    clips = []
    for i in range(1, 11):
        fp = os.path.join(tmp, f"f{i:02d}.jpg")
        frame(os.path.join(folder, f"slide-{i:02d}.jpg"), fp)
        cp = os.path.join(tmp, f"c{i:02d}.mp4")
        frames = int(durs[i - 1] * FPS) + 15
        z = "min(zoom+0.0005,1.05)"
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", fp,
            "-vf", f"scale=2160:-1,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1080x1920:fps={FPS},format=yuv420p",
            "-frames:v", str(frames), "-c:v", "libx264", "-preset", "medium", "-crf", "19", cp], check=True)
        clips.append(cp)
    # crossfade chain
    xf = 0.45
    inputs, filt, last, t = [], [], "[0:v]", 0.0
    for c in clips:
        inputs += ["-i", c]
    for i in range(1, 10):
        t += durs[i - 1]
        off = t - xf * i
        lab = f"[v{i}]"
        filt.append(f"{last}[{i}:v]xfade=transition=fade:duration={xf}:offset={off:.3f}{lab}")
        last = lab
    total = sum(durs) - xf * 9 + 0.5
    track, start = TRACKS[idx % len(TRACKS)]
    inputs += ["-ss", str(start), "-i", os.path.join(music_dir, track)]
    filt.append(f"[10:a]volume=0.55,afade=t=in:d=1,afade=t=out:st={total - 2.5:.2f}:d=2.5[a]")
    out = os.path.join(folder, "short.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filt),
                    "-map", last, "-map", "[a]", "-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "medium",
                    "-crf", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out], check=True)
    cap = open(os.path.join(folder, "caption.txt")).read().strip()
    title = story["title"]
    if len(title) > 88:
        title = title[:85] + "…"
    meta = {
        "title": f"{title} #shorts",
        "description": cap + "\n\nMusic: YouTube Audio Library.",
        "tags": ["true story", "miracle", "faith", "christian", "god", "prayer", "shorts", story["tag"].lstrip("#")],
        "music": track,
        "seconds": round(total, 1),
    }
    json.dump(meta, open(os.path.join(folder, "youtube.json"), "w"), indent=2, ensure_ascii=False)
    return out


if __name__ == "__main__":
    daily, music = sys.argv[1], sys.argv[2]
    want = set(sys.argv[3:])
    for n, st in enumerate(S.STORIES, 1):
        nn = f"{n:02d}"
        if want and nn not in want:
            continue
        folder = [os.path.join(daily, d) for d in os.listdir(daily) if d.startswith(nn + "-")][0]
        build(folder, st, n - 1, music)
        print("short", nn, flush=True)
