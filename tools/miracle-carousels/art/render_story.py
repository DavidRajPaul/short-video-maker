"""Render one story from stories.py into 10 slides, caption.txt and a contact sheet.

python3 render_story.py <slug|all> [outdir]
"""
import os
import sys
import zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "stories"))
import scenes_lib  # noqa: E402
import stories as S  # noqa: E402
import hooks  # noqa: E402

W, H = 1080, 1350
SERIF = "/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf"
SANS_B = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SANS = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
CREAM = (246, 238, 222)
GOLD = (226, 178, 92)
RED = (232, 72, 52)
MX = 84


def fade(img, start=0.48, strength=0.9):
    a = np.asarray(img).astype(np.float32)
    y = np.arange(H, dtype=np.float32) / H
    t = np.clip((y - start) / (1 - start), 0, 1)
    k = (t ** 0.8 * strength)[:, None, None]
    a = a * (1 - k) + np.array([8, 6, 6], np.float32) * k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def plain(t):
    return t.replace("{gold}", "").replace("{red}", "")


def wrap(text, font, maxw, d):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split(" "):
            test = (line + " " + w).strip()
            if d.textlength(plain(test), font=font) <= maxw:
                line = test
            else:
                if line:
                    out.append(line)
                line = w
        out.append(line)
    # carry a colour marker onto the next wrapped line
    fixed, on = [], None
    for ln in out:
        if on and "{" not in ln:
            ln = "{" + on + "}" + ln
        fixed.append(ln)
        if "{gold}" in ln:
            on = "gold"
        if "{red}" in ln:
            on = "red"
    return fixed


def draw_line(d, x, y, text, font, base):
    """One {gold} or {red} marker colours the rest of the line."""
    col = base
    for part in text.replace("{gold}", "\x00\x01").replace("{red}", "\x00\x02").split("\x00"):
        if part.startswith("\x01"):
            col, part = GOLD, part[1:]
        elif part.startswith("\x02"):
            col, part = RED, part[1:]
        d.text((x, y), part, font=font, fill=col)
        x += d.textlength(part, font=font)


def fit(line, d, start, maxlines):
    """Prefer each written line on one row (down to 72px); else wrap within maxlines."""
    paras = line.count("\n") + 1
    size = start
    while size >= 72:
        f = ImageFont.truetype(SERIF, size)
        lines = wrap(line, f, W - 2 * MX, d)
        if len(lines) <= max(paras, 1) and (paras > 1 or len(lines) <= maxlines):
            return f, lines, size
        size -= 4
    line = line.replace("\n", " ")
    size = start
    while size > 60:
        f = ImageFont.truetype(SERIF, size)
        lines = wrap(line, f, W - 2 * MX, d)
        if len(lines) <= maxlines:
            return f, lines, size
        size -= 4
    f = ImageFont.truetype(SERIF, size)
    return f, wrap(line, f, W - 2 * MX, d), size


def footer(d, slug, i, mx=MX):
    """Page count top-left; a pull to the next slide bottom-right (Dec 16: hook all the way through)."""
    d.text((40, 40), f"{i}/10", font=ImageFont.truetype(SANS_B, 22), fill=(220, 210, 195))
    t = hooks.tease(slug, i)
    if t:
        d.text((W - mx, H - 88), t, font=ImageFont.truetype(SANS_B, 32), fill=GOLD, anchor="ra")
    else:
        d.text((W - mx, H - 82), "A new story every day", font=ImageFont.truetype(SANS_B, 24), fill=(200, 190, 175), anchor="ra")


def slide(story, i, spec):
    scene, label, line, small = spec
    line = hooks.line(story["slug"], i, line)
    seed = zlib.crc32(f"{story['slug']}-{i}".encode()) % 10000
    art = scenes_lib.get(scene, seed)
    img = fade(art)
    d = ImageDraw.Draw(img)
    verse = line.startswith("“")
    start = 84 if verse else (100 if i == 1 else 96)
    f_line, lines, size = fit(line, d, start, 3 if (i == 1 or verse) else 2)
    f_lab = ImageFont.truetype(SANS_B, 30)
    f_small = ImageFont.truetype(SANS, 40)
    f_foot = ImageFont.truetype(SANS_B, 24)
    lh = int(size * 1.12)
    block = len(lines) * lh + (70 if label else 0) + (70 if small else 0)
    y = H - 150 - block
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    yy = y + (70 if label else 0)
    for ln in lines:
        draw_line(sd, MX + 2, yy + 3, ln, f_line, (0, 0, 0))
        yy += lh
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    img = Image.alpha_composite(img.convert("RGBA"), sh).convert("RGB")
    d = ImageDraw.Draw(img)
    if label:
        d.text((MX, y), label, font=f_lab, fill=GOLD)
        d.line([(MX, y + 48), (MX + 64, y + 48)], fill=GOLD, width=3)
        y += 70
    for ln in lines:
        draw_line(d, MX, y, ln, f_line, CREAM)
        y += lh
    if small:
        d.text((MX, y + 22), small, font=f_small, fill=GOLD)
    d.text((MX, H - 82), "GRACE IN A MINUTE", font=f_foot, fill=(200, 190, 175))
    footer(d, story["slug"], i)
    if not verse and i < 10:
        d.text((W - 40, 40), "ILLUSTRATION", font=ImageFont.truetype(SANS_B, 20), fill=(220, 210, 195), anchor="ra")
    return img


def caption(story):
    tags = " ".join(S.HASHTAGS_BASE + [story["tag"]])
    return f"{story['caption']}\n\n{S.NOTE}\n\n{tags}\n"


def render(story, out):
    os.makedirs(out, exist_ok=True)
    ims = []
    for i, spec in enumerate(story["slides"], 1):
        im = slide(story, i, spec)
        im.save(os.path.join(out, f"slide-{i:02d}.jpg"), quality=90, optimize=True, progressive=True)
        ims.append(im)
    open(os.path.join(out, "caption.txt"), "w").write(caption(story))
    th = [im.resize((360, 450), Image.LANCZOS) for im in ims]
    sheet = Image.new("RGB", (5 * 360 + 6 * 20, 2 * 450 + 3 * 20), (255, 255, 255))
    for k, t in enumerate(th):
        sheet.paste(t, (20 + (k % 5) * 380, 20 + (k // 5) * 470))
    sheet.save(os.path.join(out, "preview-all-slides.jpg"), quality=88)


if __name__ == "__main__":
    which = sys.argv[1]
    base = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "..", "daily")
    for n, st in enumerate(S.STORIES, 1):
        if st.get("prebuilt") or not st["slides"]:
            continue
        if which in ("all", st["slug"]):
            render(st, os.path.join(base, f"{n:02d}-{st['slug']}"))
            print("done", n, st["slug"], flush=True)
