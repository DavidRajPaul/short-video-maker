"""Dec 16 v2 carousel renderer: each slide tells part of a complete story.

David's feedback on the Fátima post: people couldn't follow it, the repeated channel name and the
"Illustration" tag were noise. So every slide now has a short headline plus a few plain sentences,
the place and year sit top-left, the slide count top-right, and the illustration note is one line
on the last slide only.

python3 render_v2.py <slug|all> [daily_dir]
"""
import os
import sys
import zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(HERE, "..", "..", "stories"))
import scenes_lib  # noqa: E402
import stories as S  # noqa: E402
import story_v2 as V  # noqa: E402

W, H = 1080, 1350
MX = 76
SERIF = "/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf"
SANS_B = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SANS = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
CREAM = (246, 238, 222)
BODY = (232, 224, 210)
GOLD = (226, 178, 92)
MUTED = (200, 190, 175)
NOTE = "Pictures are illustrations, not photos of the real people."

PULLS = {1: "Swipe for the full story →", 9: "One more →"}


def art_for(scene, seed):
    if scene.startswith("choir:"):
        import scenes as choir  # tools/scenes.py, the hand-drawn choir set
        fn, _, shift = scene[6:].partition("@")
        img = getattr(choir, fn)()
        return shift_up(img, int(shift or 0))
    return scenes_lib.get(scene, seed)


def shift_up(img, px):
    if px <= 0:
        return img
    a = np.asarray(img)
    out = np.empty_like(a)
    out[: H - px] = a[px:]
    row = a[-1:].astype(np.float32)
    t = np.linspace(0, 1, px, dtype=np.float32)[:, None, None]
    out[H - px:] = (row * (1 - t) * 0.8 + row * 0.15 * t).clip(0, 255).astype(a.dtype)
    return Image.fromarray(out)


def fade(img, start):
    """Darken from `start` (fraction of height) to near black, so the words sit on a calm panel."""
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    y = np.arange(H, dtype=np.float32) / H
    t = np.clip((y - start) / 0.16, 0, 1)
    k = (t ** 1.2 * 0.93)[:, None, None]
    a = a * (1 - k) + np.array([10, 8, 8], np.float32) * k
    top = np.clip(1 - y / 0.13, 0, 1)[:, None, None] ** 0.8 * 0.78  # soft dark band behind the top labels
    a = a * (1 - top) + np.array([10, 8, 8], np.float32) * top
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def wrap(text, font, maxw, d):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split(" "):
            test = (line + " " + w).strip()
            if d.textlength(test.replace("{gold}", ""), font=font) <= maxw:
                line = test
            else:
                out.append(line)
                line = w
        out.append(line)
    return out


def draw_rich(d, x, y, text, font, base):
    col = base
    parts = text.split("{gold}")
    for k, part in enumerate(parts):
        if k:
            col = GOLD
        d.text((x, y), part, font=font, fill=col)
        x += d.textlength(part, font=font)


def layout(d, head, body, first):
    """Pick sizes so headline (<=2 lines, <=3 on slide 1) and body fit the lower panel."""
    for hs, bs in ((96, 42), (88, 40), (80, 40), (76, 38), (70, 37), (66, 36), (62, 35), (58, 34)):
        if not first:
            hs = min(hs, 74)
        fh, fb = ImageFont.truetype(SERIF, hs), ImageFont.truetype(SANS, bs)
        hl = wrap(head, fh, W - 2 * MX, d)
        bl = wrap(body, fb, W - 2 * MX, d) if body else []
        h = len(hl) * int(hs * 1.08) + (28 if body else 0) + len(bl) * int(bs * 1.38)
        if len(hl) <= (3 if first else 2) and h <= 640:
            return fh, fb, hl, bl, hs, bs, h
    return fh, fb, hl, bl, hs, bs, h


def slide(story, meta, i, spec):
    scene, head, body = spec[:3]
    pull = spec[3] if len(spec) > 3 else PULLS.get(i, "Keep reading →")
    seed = zlib.crc32(f"{story['slug']}-{i}".encode()) % 10000
    d0 = ImageDraw.Draw(Image.new("RGB", (W, H)))
    fh, fb, hl, bl, hs, bs, h = layout(d0, head, body, i == 1)
    bottom = H - 118
    y = bottom - h
    img = fade(art_for(scene, seed), max(0.30, (y - 90) / H))
    # soft shadow for the headline
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    yy = y
    for ln in hl:
        draw_rich(sd, MX + 2, yy + 3, ln, fh, (0, 0, 0))
        yy += int(hs * 1.08)
    img = Image.alpha_composite(img.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(8))).convert("RGB")
    d = ImageDraw.Draw(img)
    for ln in hl:
        draw_rich(d, MX, y, ln, fh, CREAM)
        y += int(hs * 1.08)
    y += 28
    for ln in bl:
        draw_rich(d, MX, y, ln, fb, BODY)
        y += int(bs * 1.38)
    # top: where and when, slide count
    d.text((MX, 44), meta["where"], font=ImageFont.truetype(SANS_B, 28), fill=GOLD)
    d.text((W - MX, 44), f"{i} / 10", font=ImageFont.truetype(SANS_B, 28), fill=CREAM, anchor="ra")
    # bottom: a pull to the next slide, or the illustration note on the last slide
    if i < 10:
        d.text((W - MX, H - 74), pull, font=ImageFont.truetype(SANS_B, 32), fill=GOLD, anchor="ra")
    else:
        d.text((MX, H - 70), NOTE, font=ImageFont.truetype(SANS, 26), fill=MUTED)
    return img


def caption(story, meta):
    tags = " ".join(S.HASHTAGS_BASE + [story["tag"]])
    return f"{(meta['caption'] or story['caption']).strip()}\n\n{NOTE}\n\n{tags}\n"


def render(story, out):
    meta = V.STORIES[story["slug"]]
    os.makedirs(out, exist_ok=True)
    ims = []
    for i, spec in enumerate(meta["slides"], 1):
        im = slide(story, meta, i, spec)
        im.save(os.path.join(out, f"slide-{i:02d}.jpg"), quality=90, optimize=True, progressive=True)
        ims.append(im)
    open(os.path.join(out, "caption.txt"), "w").write(caption(story, meta))
    th = [im.resize((360, 450), Image.LANCZOS) for im in ims]
    sheet = Image.new("RGB", (5 * 360 + 6 * 20, 2 * 450 + 3 * 20), (255, 255, 255))
    for k, t in enumerate(th):
        sheet.paste(t, (20 + (k % 5) * 380, 20 + (k // 5) * 470))
    sheet.save(os.path.join(out, "preview-all-slides.jpg"), quality=88)


if __name__ == "__main__":
    which = sys.argv[1]
    base = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "..", "daily")
    for n, st in enumerate(S.STORIES, 1):
        if st["slug"] not in V.STORIES:
            continue
        if which in ("all", st["slug"]) or which == f"{n:02d}":
            render(st, os.path.join(base, f"{n:02d}-{st['slug']}"))
            print("done", n, st["slug"], flush=True)
