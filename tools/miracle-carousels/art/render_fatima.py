"""Overlay short slide text on the art and save the finished 1080x1350 carousel."""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

import scenes_fatima as scenes

W, H = 1080, 1350
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/out"
os.makedirs(OUT, exist_ok=True)

SERIF = "/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf"
SANS_B = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SANS = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
CREAM = (246, 238, 222)
GOLD = (226, 178, 92)
RED = (232, 72, 52)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stories") if "fatima" not in __file__ else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "stories"))
import hooks  # noqa: E402
SLUG = "fatima-1917"

# (scene fn, shift up px, label, line, line size, extra small line, illustration tag)
SLIDES = [
    ("f01", 0, "PORTUGAL, 1917", "3 kids named the day.\n{gold}Thousands came.", 88, None, True),
    ("f02", 0, None, "They said a miracle would come on October 13.", 86, None, True),
    ("f03", 0, None, "Even a skeptical newspaper sent a reporter.", 86, None, True),
    ("f04", 0, None, "That day, it poured.", 100, None, True),
    ("f05", 0, None, "Then the clouds broke open.", 96, None, True),
    ("f06", 0, None, "Witnesses said the sun {gold}spun.", 96, None, True),
    ("f07", 0, None, "Some said it plunged toward them.", 92, None, True),
    ("f08", 0, None, "Then, they said, their soaked clothes were dry.", 86, None, True),
    ("f09", 0, "PSALM 19:1", "\u201cThe heavens declare\nthe glory of God.\u201d", 84, None, False),
    ("f10", 0, None, "Not everyone saw it. What do you think happened?", 86, "Tell us below.", False),
]


FADE = {}  # default fade start 0.48


def shift_up(img, px):
    if px <= 0:
        return img
    a = np.asarray(img)
    out = np.empty_like(a)
    out[: H - px] = a[px:]
    row = a[-1:].astype(np.float32)  # last row, kept per column
    t = np.linspace(0, 1, px, dtype=np.float32)[:, None, None]
    out[H - px:] = (row * (1 - t) * 0.8 + row * 0.15 * t).clip(0, 255).astype(a.dtype)
    return Image.fromarray(out)


def fade(img, start=0.48, strength=0.9):
    a = np.asarray(img).astype(np.float32)
    y = np.arange(H, dtype=np.float32) / H
    t = np.clip((y - start) / (1 - start), 0, 1)
    k = (t ** (1.3 if strength < 0.95 else 0.8) * strength)[:, None, None]
    a = a * (1 - k) + np.array([8, 6, 6], np.float32) * k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def wrap(text, font, maxw, d):
    out = []
    for para in text.split("\n"):
        words, line = para.split(" "), ""
        for w in words:
            test = (line + " " + w).strip()
            if d.textlength(test.replace("{gold}", "").replace("{red}", ""), font=font) <= maxw:
                line = test
            else:
                out.append(line)
                line = w
        out.append(line)
    return out


def draw_line(d, x, y, text, font, base):
    """Supports one {gold} or {red} marker that colours the rest of the line."""
    col = base
    for part in text.replace("{gold}", "\x00G").replace("{red}", "\x00R").split("\x00"):
        if part.startswith("G"):
            col, part = GOLD, part[1:]
        elif part.startswith("R"):
            col, part = RED, part[1:]
        d.text((x, y), part, font=font, fill=col)
        x += d.textlength(part, font=font)


def render(i, spec):
    fn, shift, label, line, size, small, illus = spec
    line = hooks.line(SLUG, i, line)
    art = getattr(scenes, fn)()
    start, strength = FADE.get(i, (0.48, 0.9))
    img = fade(shift_up(art, shift), start, strength)
    d = ImageDraw.Draw(img)
    mx = 84
    f_line = ImageFont.truetype(SERIF, size)
    f_lab = ImageFont.truetype(SANS_B, 30)
    f_small = ImageFont.truetype(SANS, 40)
    f_foot = ImageFont.truetype(SANS_B, 24)
    lines = wrap(line, f_line, W - 2 * mx, d)
    lh = int(size * 1.12)
    block = len(lines) * lh + (70 if label else 0) + (70 if small else 0)
    y = H - 150 - block
    # soft shadow layer for legibility
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    yy = y + (70 if label else 0)
    for ln in lines:
        draw_line(sd, mx + 2, yy + 3, ln, f_line, (0, 0, 0))
        yy += lh
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    img = Image.alpha_composite(img.convert("RGBA"), Image.eval(sh, lambda v: v).convert("RGBA")).convert("RGB")
    d = ImageDraw.Draw(img)
    if label:
        d.text((mx, y), label, font=f_lab, fill=GOLD, spacing=0)
        d.line([(mx, y + 48), (mx + 64, y + 48)], fill=GOLD, width=3)
        y += 70
    for ln in lines:
        draw_line(d, mx, y, ln, f_line, CREAM)
        y += lh
    if small:
        d.text((mx, y + 22), small, font=f_small, fill=GOLD)
    # footer
    d.text((mx, H - 82), "GRACE IN A MINUTE", font=f_foot, fill=(200, 190, 175))
    d.text((40, 40), f"{i}/10", font=ImageFont.truetype(SANS_B, 22), fill=(220, 210, 195))
    t = hooks.tease(SLUG, i)
    if t:
        d.text((W - mx, H - 88), t, font=ImageFont.truetype(SANS_B, 32), fill=GOLD, anchor="ra")
    else:
        d.text((W - mx, H - 82), "A new story every day", font=f_foot, fill=(200, 190, 175), anchor="ra")
    if illus:
        d.text((W - 40, 40), "ILLUSTRATION", font=ImageFont.truetype(SANS_B, 20), fill=(220, 210, 195), anchor="ra")
    path = os.path.join(OUT, f"slide-{i:02d}.jpg")
    img.save(path, quality=90, optimize=True, progressive=True)
    return img


if __name__ == "__main__":
    which = [int(x) for x in sys.argv[2:]] or list(range(1, 11))
    ims = {}
    for i in which:
        ims[i] = render(i, SLIDES[i - 1])
        print("done", i, flush=True)
    if len(which) == 10:
        th = [ims[i].resize((360, 450), Image.LANCZOS) for i in range(1, 11)]
        sheet = Image.new("RGB", (5 * 360 + 6 * 20, 2 * 450 + 3 * 20), (255, 255, 255))
        for k, t in enumerate(th):
            sheet.paste(t, (20 + (k % 5) * 380, 20 + (k // 5) * 470))
        sheet.save(os.path.join(OUT, "preview-all-slides.jpg"), quality=88)
