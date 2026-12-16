"""Reusable code-drawn scene library for the daily miracle carousels.

Every scene is generic (no real faces, no real places drawn as photos), painted with
numpy + Pillow only, so it is free and needs no network. Each scene key used in
stories.py maps to a painter here. Painters keep the main subject in the upper 60%,
because the slide text sits over the lower third.

Usage: get(key, seed) -> PIL.Image (1080 x 1350)
"""
import math
import numpy as np
from PIL import Image, ImageDraw

from art import (W, H, XX, YY, C, canvas, vgrad, blur, mask, fill, add, gauss, radial,
                 rays, particles, finish)

# ---------------------------------------------------------------- shared helpers

SKIES = {
    "night": [(0, (6, 10, 26)), (0.45, (14, 22, 46)), (0.7, (22, 26, 44)), (1, (8, 8, 12))],
    "dusk": [(0, (18, 22, 52)), (0.35, (70, 52, 92)), (0.55, (196, 110, 70)), (0.62, (240, 170, 96)), (1, (10, 8, 10))],
    "dawn": [(0, (40, 62, 104)), (0.35, (120, 120, 150)), (0.52, (240, 186, 132)), (0.6, (255, 222, 170)), (1, (12, 10, 10))],
    "storm": [(0, (14, 18, 24)), (0.4, (40, 46, 54)), (0.6, (60, 62, 66)), (1, (8, 8, 10))],
    "gold": [(0, (30, 20, 14)), (0.4, (120, 80, 40)), (0.55, (230, 170, 90)), (1, (10, 8, 6))],
    "dark": [(0, (10, 9, 10)), (0.5, (18, 15, 14)), (1, (6, 5, 5))],
    "blue": [(0, (4, 10, 18)), (0.5, (8, 22, 36)), (1, (4, 6, 10))],
}


def sky(kind):
    return vgrad(SKIES[kind])


def stars(a, seed, n=260, y1=650):
    add(a, particles(n, seed, (0, 0, W, y1), size=(0.6, 1.8), bright=(0.3, 1.0), sigma=0.8), (235, 238, 255), 0.9)


def clouds(a, seed, box, n, col, alpha=(0.2, 0.5), size=(70, 180), squash=0.42, sigma=26):
    rng = np.random.default_rng(seed)
    x0, y0, x1, y1 = box

    def f(d, s):
        for _ in range(n):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            r = rng.uniform(*size)
            d.ellipse([(x - r) * s, (y - r * squash) * s, (x + r) * s, (y + r * squash) * s], fill=int(255 * rng.uniform(*alpha)))

    fill(a, mask(f, sigma), col)


def hills(a, y, col=(10, 9, 12), amp=40, seed=0, waves=3):
    rng = np.random.default_rng(seed)
    ph = rng.uniform(0, 6, waves)
    fr = rng.uniform(0.002, 0.008, waves)

    def f(d, s):
        pts = [(0, H * s)]
        for x in range(0, W + 1, 8):
            yy = y + sum(amp / (k + 1) * math.sin(x * fr[k] + ph[k]) for k in range(waves))
            pts.append((x * s, yy * s))
        pts.append((W * s, H * s))
        d.polygon(pts, fill=255)

    fill(a, mask(f, 1.2), col)


def sun(a, cx, cy, r, core=(255, 244, 220), halo=(255, 196, 130), k=1.0):
    add(a, gauss(cx, cy, r * 3.5), halo, 0.55 * k)
    add(a, gauss(cx, cy, r * 1.3), halo, 0.7 * k)
    fill(a, np.clip(radial(cx, cy, r, 0.6) * 3, 0, 1), core, 0.95 * k)


def window(a, x, y, w, h, glow, frame=(14, 12, 12), bars=True):
    """A lit window: draws the frame as a dark silhouette over whatever is behind."""
    def f(d, s):
        d.rectangle([0, 0, W * s, H * s], fill=255)
        d.rectangle([x * s, y * s, (x + w) * s, (y + h) * s], fill=0)
    wall = mask(f, 0.8)
    fill(a, wall, frame)
    if bars:
        def g(d, s):
            d.rectangle([(x + w / 2 - 6) * s, y * s, (x + w / 2 + 6) * s, (y + h) * s], fill=255)
            d.rectangle([x * s, (y + h * 0.45 - 6) * s, (x + w) * s, (y + h * 0.45 + 6) * s], fill=255)
        fill(a, mask(g, 0.6), frame)
    add(a, blur(1 - wall, 40), glow, 0.35)


def floor(a, y, col=(14, 11, 10), k=1.0):
    t = np.clip((YY - y) / 80.0, 0, 1)
    fill(a, t, col, k)


def poly(points, sigma=1.0):
    return mask(lambda d, s: d.polygon([(x * s, y * s) for x, y in points], fill=255), sigma)


def ellipse(box, sigma=1.0):
    x0, y0, x1, y1 = box
    return mask(lambda d, s: d.ellipse([x0 * s, y0 * s, x1 * s, y1 * s], fill=255), sigma)


def rect(box, sigma=1.0, r=0):
    x0, y0, x1, y1 = box
    return mask(lambda d, s: d.rounded_rectangle([x0 * s, y0 * s, x1 * s, y1 * s], radius=r * s, fill=255), sigma)


def lines(segs, width=4, sigma=0.8):
    def f(d, s):
        for (x0, y0, x1, y1) in segs:
            d.line([(x0 * s, y0 * s), (x1 * s, y1 * s)], fill=255, width=int(width * s))
    return mask(f, sigma)


def dust(a, seed, box=(0, 0, W, 900), n=320, col=(255, 230, 190), k=0.6):
    add(a, particles(n, seed, box, size=(0.8, 2.6), bright=(0.2, 0.9), sigma=1.0), col, k)


def beam(x_top, w_top, x_bot, w_bot, y0=0, y1=1000, sigma=30):
    return poly([(x_top - w_top, y0), (x_top + w_top, y0), (x_bot + w_bot, y1), (x_bot - w_bot, y1)], sigma)


def rain_streaks(seed, n=1600, angle=0.15, length=(25, 70)):
    rng = np.random.default_rng(seed)

    def f(d, s):
        for _ in range(n):
            x, y = rng.uniform(-100, W), rng.uniform(-50, H)
            L = rng.uniform(*length)
            d.line([(x * s, y * s), ((x + L * angle) * s, (y + L) * s)], fill=int(rng.uniform(40, 150)), width=s)
    return mask(f, 0.6)


# ---------------------------------------------------------------- painters
# Each painter returns the float canvas. get() finishes it into an image.

def p_hospital_room(seed, mode="night"):
    """Bed by a tall window. mode: night (moon), dawn (sun beam, empty bed), rain."""
    rng = np.random.default_rng(seed)
    if mode == "dawn":
        a = canvas((26, 20, 18))
        out = sky("dawn")
    else:
        a = canvas((10, 12, 18))
        out = sky("night")
    wx, wy, ww, wh = 560, 120, 380, 560
    # outside view through window
    view = out.copy()
    if mode == "dawn":
        sun(view, wx + ww * 0.5, wy + wh * 0.62, 50, k=1.1)
    else:
        stars(view, seed, 120, wy + wh)
        add(view, gauss(wx + 250, wy + 130, 26), (230, 236, 255), 1.3)
        add(view, gauss(wx + 250, wy + 130, 90), (120, 140, 200), 0.4)
    m = rect((wx, wy, wx + ww, wy + wh), 0.6)
    a = a * (1 - m[..., None]) + view * m[..., None]
    if mode == "rain":
        add(a, rain_streaks(seed, 900, 0.05, (10, 30)) * m, (200, 210, 230), 0.5)
    # window bars
    fill(a, lines([(wx + ww / 2, wy, wx + ww / 2, wy + wh), (wx, wy + wh * 0.45, wx + ww, wy + wh * 0.45)], 12), (12, 11, 12))
    # light pool on the floor and wall
    lc = (255, 210, 150) if mode == "dawn" else (140, 160, 220)
    add(a, beam(wx + ww / 2, ww * 0.5, wx - 60, ww * 0.9, wy + 40, 1150, 50) * 0.35, lc, 0.6 if mode == "dawn" else 0.35)
    floor(a, 860, (12, 10, 10))
    # bed: frame, mattress, pillow
    bed = poly([(80, 760), (620, 760), (640, 800), (640, 880), (60, 880), (60, 800)], 1.5)
    fill(a, bed, (34, 32, 36) if mode != "dawn" else (70, 56, 48))
    sheet = poly([(80, 730), (600, 730), (630, 770), (70, 775)], 4)
    fill(a, sheet, (150, 160, 190) if mode != "dawn" else (238, 220, 196), 0.85)
    fill(a, ellipse((90, 690, 260, 750), 4), (170, 180, 210) if mode != "dawn" else (245, 232, 210), 0.9)
    if mode != "dawn":
        # blanket mound (a person lying, no face)
        fill(a, ellipse((230, 690, 590, 770), 8), (90, 100, 130), 0.9)
    fill(a, lines([(70, 640, 70, 900), (630, 700, 630, 900), (80, 900, 80, 960), (620, 900, 620, 960)], 10), (20, 18, 20))
    # IV pole and monitor glow
    fill(a, lines([(720, 380, 720, 900), (690, 380, 750, 380)], 7), (24, 22, 26))
    fill(a, rect((700, 390, 740, 450), 2, 8), (120, 140, 160), 0.5)
    if mode != "dawn":
        fill(a, rect((380, 520, 520, 610), 2, 8), (10, 30, 24))
        add(a, lines([(392, 570, 430, 570), (430, 570, 440, 540), (440, 540, 452, 595), (452, 595, 462, 570), (462, 570, 508, 570)], 3), (90, 255, 170), 1.0)
        add(a, gauss(450, 565, 60), (60, 200, 140), 0.25)
    return a


def p_hospital_corridor(seed):
    a = sky("dark")
    vx, vy = W / 2, 520
    # walls/floor perspective
    fill(a, poly([(0, 0), (vx - 90, vy - 120), (vx - 90, vy + 120), (0, H)], 1), (22, 26, 30))
    fill(a, poly([(W, 0), (vx + 90, vy - 120), (vx + 90, vy + 120), (W, H)], 1), (18, 22, 26))
    fill(a, poly([(0, H), (vx - 90, vy + 120), (vx + 90, vy + 120), (W, H)], 1), (30, 34, 36))
    fill(a, rect((vx - 90, vy - 120, vx + 90, vy + 120), 2), (200, 214, 220), 0.9)
    add(a, gauss(vx, vy, 120), (220, 235, 240), 0.5)
    # ceiling lights receding
    for k in range(7):
        t = (k + 1) / 8
        y = vy - 120 - (1 - t) ** 1.6 * 520
        wdt = 30 + (1 - t) ** 1.6 * 300
        fill(a, rect((vx - wdt, y - 6 - (1 - t) * 14, vx + wdt, y + 6 + (1 - t) * 14), 2), (230, 240, 245), 0.9)
        add(a, gauss(vx, y, wdt * 0.9, 40), (200, 220, 230), 0.25)
    # floor reflection
    add(a, gauss(vx, vy + 400, 140, 380), (160, 180, 190), 0.25)
    # doors
    for side in (-1, 1):
        for k in range(3):
            t = (k + 1) / 4
            x = vx + side * (90 + (1 - t) ** 1.5 * 440)
            h = 120 + (1 - t) ** 1.5 * 430
            wd = 20 + (1 - t) * 70
            fill(a, rect((min(x, x + side * wd), vy - h * 0.55, max(x, x + side * wd), vy + h * 0.6), 1.5), (10, 12, 14), 0.8)
    return a


def p_monitor(seed, beat=False):
    a = canvas((4, 8, 8))
    fill(a, rect((90, 120, 990, 760), 2, 30), (18, 22, 24))
    fill(a, rect((130, 160, 950, 720), 3, 18), (4, 16, 14))
    col = (110, 255, 180) if beat else (255, 90, 80)
    pts = []
    base = 440
    for x in range(150, 931, 4):
        y = base
        if beat:
            ph = (x - 150) % 260
            if 80 < ph < 92:
                y = base + 30
            elif 92 <= ph < 104:
                y = base - 210
            elif 104 <= ph < 118:
                y = base + 90
            elif 140 < ph < 180:
                y = base - 26 * math.sin((ph - 140) / 40 * math.pi)
        pts.append((x, y))
    segs = [(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) for i in range(len(pts) - 1)]
    m = lines(segs, 6)
    add(a, m, col, 1.2)
    add(a, blur(m, 18), col, 1.4)
    # grid
    g = lines([(x, 160, x, 720) for x in range(170, 950, 80)] + [(130, y, 950, y) for y in range(200, 720, 80)], 1.5)
    add(a, g, (30, 80, 60), 0.35)
    # numbers as blocks (no text)
    fill(a, rect((760, 190, 900, 260), 2, 6), col, 0.25 if not beat else 0.5)
    add(a, gauss(540, 440, 500, 200), col, 0.05)
    return a


def p_candles(seed, n=9, camp=False):
    rng = np.random.default_rng(seed)
    a = sky("night") * 0.5 if camp else canvas((8, 6, 5))
    if camp:
        stars(a, seed, 200, 500)
        hills(a, 560, (10, 10, 14), 30, seed)
        for k in range(5):
            x = 80 + k * 210 + rng.uniform(-30, 30)
            fill(a, poly([(x, 620), (x + 90, 520), (x + 180, 620)], 1.5), (40, 34, 30))
            add(a, gauss(x + 90, 590, 50), (255, 170, 90), 0.4)
    ty = 760
    fill(a, rect((60, ty, 1020, ty + 60), 2, 6), (30, 20, 14))
    for k in range(n):
        x = 140 + k * (800 / max(1, n - 1)) + rng.uniform(-25, 25)
        h = rng.uniform(80, 220)
        y = ty - h
        wdt = rng.uniform(24, 40)
        fill(a, rect((x - wdt, y, x + wdt, ty), 2, 6), (226, 210, 186))
        add(a, gauss(x, y - 26, 7, 16), (255, 240, 200), 1.6)
        add(a, gauss(x, y - 24, 22, 38), (255, 170, 80), 0.8)
        add(a, gauss(x, y - 10, 90), (255, 150, 60), 0.35)
        add(a, gauss(x, y + 30, wdt * 1.1, 40), (255, 190, 120), 0.35)
    add(a, gauss(540, 560, 600, 300), (255, 140, 60), 0.12)
    return a


def p_relic(seed):
    a = p_candles(seed, 3)
    a *= 0.75
    cx, cy = 560, 470
    fill(a, rect((cx - 150, cy - 200, cx + 150, cy + 200), 2, 16), (160, 120, 50))
    fill(a, rect((cx - 120, cy - 170, cx + 120, cy + 170), 2, 10), (40, 30, 24))
    add(a, gauss(cx, cy, 70, 110), (255, 220, 150), 0.35)
    add(a, rays(cx, cy, 40, seed, (0.005, 0.02), 900, 5), (255, 220, 160), 0.35)
    add(a, gauss(cx, cy, 280), (255, 190, 110), 0.3)
    return a


def p_bible(seed, dark=False):
    a = canvas((12, 8, 6)) if not dark else canvas((5, 4, 4))
    # wooden surface
    fill(a, poly([(0, 680), (W, 640), (W, H), (0, H)], 2), (52, 34, 22) if not dark else (24, 16, 12))
    cx, cy = 540, 560
    left = poly([(cx, cy - 10), (cx - 400, cy - 70), (cx - 420, cy + 170), (cx, cy + 210)], 2)
    right = poly([(cx, cy - 10), (cx + 400, cy - 70), (cx + 420, cy + 170), (cx, cy + 210)], 2)
    fill(a, poly([(cx - 430, cy - 60), (cx + 430, cy - 60), (cx + 440, cy + 200), (cx - 440, cy + 200)], 3), (70, 20, 18))
    pc = (172, 158, 134) if not dark else (120, 110, 94)
    fill(a, left, pc)
    fill(a, right, tuple(int(v * 0.95) for v in pc))
    # text lines (unreadable)
    segs = []
    for side in (-1, 1):
        for r in range(9):
            y = cy - 30 + r * 22
            segs.append((cx + side * 40, y + 2, cx + side * 360, y - 4 * side * 0))
    fill(a, lines(segs, 3), (90, 80, 70), 0.35)
    fill(a, lines([(cx, cy - 10, cx, cy + 210)], 6, 3), (120, 100, 80), 0.6)
    lk = 0.5 if not dark else 0.3
    add(a, beam(820, 90, 560, 380, -100, 780, 60), (255, 220, 160), 0.35 * lk)
    add(a, gauss(cx, cy + 60, 380, 160), (255, 220, 160), 0.35 * lk)
    dust(a, seed, (300, 0, 1000, 700), 220)
    return a


def p_field(seed, mode="dawn", kids=False, road=None):
    a = sky(mode)
    hz = 640
    sun(a, 540 + (seed % 5 - 2) * 60, hz - 30, 44, k=0.7 if mode == "dawn" else 0.6)
    clouds(a, seed, (0, 120, W, 480), 14, (255, 200, 170) if mode == "dawn" else (200, 120, 110), (0.1, 0.35))
    hills(a, hz, (16, 14, 18), 26, seed)
    if road:
        bend = {"straight": 0, "walk": 60, "long": -40}[road]
        fill(a, poly([(540 - 8 + bend, hz + 6), (540 + 8 + bend, hz + 6), (900, H), (180, H)], 2), (70, 56, 50), 0.9)
        add(a, poly([(540 - 6 + bend, hz + 6), (540 + 6 + bend, hz + 6), (700, H), (380, H)], 6), (255, 200, 150), 0.18)
        if road in ("walk", "long"):
            # a small walking figure, back view
            x, y, h = 560 + bend * 0.6, hz + 120, 120
            fill(a, ellipse((x - 10, y - h, x + 10, y - h + 22), 1), (14, 12, 12))
            fill(a, poly([(x - 16, y - h + 22), (x + 16, y - h + 22), (x + 12, y - 30), (x - 12, y - 30)], 1), (14, 12, 12))
            fill(a, lines([(x - 6, y - 32, x - 14, y), (x + 6, y - 32, x + 16, y)], 8), (14, 12, 12))
            fill(a, lines([(x + 22, y - h + 30, x + 30, y)], 4), (14, 12, 12))
    else:
        # grass tufts
        rng = np.random.default_rng(seed)
        segs = []
        for _ in range(700):
            x = rng.uniform(0, W)
            y = rng.uniform(hz + 20, H)
            L = (y - hz) * 0.12
            segs.append((x, y, x + rng.uniform(-6, 6), y - L))
        fill(a, lines(segs, 2), (8, 8, 8), 0.8)
    if kids:
        rng = np.random.default_rng(seed + 3)
        for k in range(9):
            x = 150 + k * 95 + rng.uniform(-20, 20)
            h = rng.uniform(70, 110)
            y = hz + 60
            fill(a, ellipse((x - h * 0.11, y - h, x + h * 0.11, y - h * 0.78), 1), (12, 10, 12))
            fill(a, poly([(x - h * 0.16, y - h * 0.78), (x + h * 0.16, y - h * 0.78), (x + h * 0.12, y), (x - h * 0.12, y)], 1), (12, 10, 12))
    add(a, gauss(540, hz, 700, 160), (255, 190, 130), 0.18)
    return a


def p_light_column(seed):
    a = canvas((6, 6, 10))
    add(a, beam(540, 70, 540, 260, -50, 1150, 40), (255, 232, 190), 0.55)
    add(a, beam(540, 20, 540, 90, -50, 1150, 14), (255, 248, 230), 0.45)
    add(a, gauss(540, 0, 300, 200), (255, 230, 180), 0.8)
    dust(a, seed, (300, 0, 780, 1000), 500, (255, 236, 200), 0.9)
    # soft "wing" glow shapes either side, abstract
    for side in (-1, 1):
        def f(d, s, side=side):
            for k in range(7):
                cx = 540 + side * (90 + k * 34)
                cy = 420 + k * 26
                d.ellipse([(cx - 40) * s, (cy - 160 + k * 10) * s, (cx + 40) * s, (cy + 40) * s], fill=120 - k * 12)
        add(a, mask(f, 18), (255, 220, 170), 0.35)
    floor(a, 900, (10, 9, 10), 0.8)
    add(a, gauss(540, 920, 300, 40), (255, 220, 170), 0.5)
    return a


def p_dome(seed):
    a = sky("dusk")
    sun(a, 760, 520, 46, k=0.9)
    clouds(a, seed, (0, 150, W, 450), 12, (240, 160, 120), (0.1, 0.3))
    hz = 700
    col = (14, 10, 14)
    cx = 470
    # drum + dome + lantern
    fill(a, rect((cx - 170, 470, cx + 170, hz), 1), col)
    fill(a, ellipse((cx - 190, 260, cx + 190, 640), 1) * (YY < 470), col)
    fill(a, rect((cx - 22, 190, cx + 22, 270), 1), col)
    fill(a, ellipse((cx - 30, 150, cx + 30, 210), 1), col)
    fill(a, lines([(cx, 90, cx, 160), (cx - 18, 112, cx + 18, 112)], 6), col)
    # colonnade/facade
    fill(a, rect((0, 560, W, hz + 20), 1), col)
    for x in range(30, W, 70):
        add(a, rect((x, 590, x + 26, 680), 1), (60, 40, 40), 0.25)
    fill(a, rect((0, hz, W, H), 1), (12, 9, 10))
    add(a, gauss(540, hz, 600, 80), (255, 160, 90), 0.15)
    return a


def p_grotto(seed):
    rng = np.random.default_rng(seed)
    a = canvas((10, 9, 10))
    # rock face with texture
    rock = rng.normal(0, 1, (H // 8, W // 8)).astype(np.float32)
    rock = np.asarray(Image.fromarray(((rock - rock.min()) / (np.ptp(rock) + 1e-6) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
    a += (rock[..., None] * C(46, 40, 38) + C(22, 20, 20))
    # arch opening (darker cave)
    cave = ellipse((180, 260, 900, 1300), 18)
    fill(a, cave, (6, 5, 6), 0.85)
    # niche with glowing statue silhouette, high on the right
    nx, ny = 720, 240
    fill(a, ellipse((nx - 70, ny - 120, nx + 70, ny + 140), 4), (40, 36, 40))
    add(a, gauss(nx, ny, 60, 120), (220, 230, 255), 0.6)
    fill(a, poly([(nx, ny - 90), (nx + 26, ny - 60), (nx + 34, ny + 90), (nx - 34, ny + 90), (nx - 26, ny - 60)], 2), (238, 240, 248))
    fill(a, ellipse((nx - 16, ny - 112, nx + 16, ny - 78), 1), (238, 240, 248))
    add(a, lines([(nx - 40, ny + 30, nx + 40, ny + 30)], 4, 2), (120, 160, 255), 0.6)
    # candle racks in the cave
    for row in range(3):
        y = 560 + row * 40
        for k in range(18):
            x = 260 + k * 32 + row * 10 + rng.uniform(-6, 6)
            add(a, gauss(x, y - 10, 4, 9), (255, 236, 190), 1.4)
            add(a, gauss(x, y, 18), (255, 160, 70), 0.35)
            fill(a, rect((x - 6, y, x + 6, y + 40), 1), (200, 186, 160), 0.6)
    add(a, gauss(540, 620, 420, 160), (255, 150, 60), 0.3)
    return a


def p_spring(seed):
    rng = np.random.default_rng(seed)
    a = canvas((6, 10, 14))
    # stone wall with a spout
    fill(a, rect((0, 0, W, 520), 2), (36, 36, 40))
    for r in range(5):
        for c in range(6):
            x = c * 190 + (r % 2) * 95 - 40
            y = r * 104
            add(a, rect((x + 6, y + 6, x + 184, y + 98), 2, 8), (14, 14, 16), 0.35)
    fill(a, rect((480, 380, 600, 430), 2, 10), (140, 120, 80))
    # water stream
    def f(d, s):
        for k in range(120):
            x = 540 + rng.normal(0, 10)
            d.line([(x * s, 430 * s), ((x + rng.normal(0, 6)) * s, 820 * s)], fill=int(rng.uniform(80, 220)), width=int(rng.uniform(2, 6) * s))
    m = mask(f, 2)
    add(a, m, (190, 220, 255), 0.9)
    add(a, blur(m, 20), (120, 170, 255), 0.8)
    # basin with ripples and light
    fill(a, ellipse((150, 780, 930, 960), 3), (20, 40, 60))
    rip = mask(lambda d, s: [d.ellipse([(540 - r * 3.2) * s, (850 - r) * s, (540 + r * 3.2) * s, (850 + r) * s], outline=200, width=int(2 * s)) for r in range(14, 90, 16)], 2)
    add(a, rip, (180, 220, 255), 0.5)
    add(a, gauss(540, 840, 300, 70), (160, 210, 255), 0.4)
    add(a, beam(700, 60, 540, 260, -60, 900, 50), (255, 240, 210), 0.35)
    dust(a, seed, (300, 400, 800, 900), 180, (200, 230, 255), 0.7)
    return a


def p_operating_lamp(seed, soft=False):
    a = canvas((6, 14, 16)) if not soft else canvas((14, 18, 20))
    cx, cy = 540, 320
    fill(a, lines([(cx, -10, cx, cy - 120)], 22), (60, 70, 74))
    fill(a, ellipse((cx - 330, cy - 150, cx + 330, cy + 150), 2), (90, 100, 104))
    for k, (dx, dy) in enumerate([(0, 0), (-180, -40), (180, -40), (-150, 80), (150, 80), (0, -95), (0, 110)]):
        r = 62 if k == 0 else 48
        fill(a, ellipse((cx + dx - r, cy + dy * 0.8 - r * 0.6, cx + dx + r, cy + dy * 0.8 + r * 0.6), 2), (250, 252, 255))
        add(a, gauss(cx + dx, cy + dy * 0.8, r * 1.3, r * 0.9), (220, 240, 255), 0.6)
    add(a, beam(cx, 300, cx, 520, cy, 1050, 60), (210, 236, 255), 0.25 if not soft else 0.4)
    # table edge
    fill(a, rect((140, 840, 940, 900), 3, 10), (40, 70, 80))
    add(a, gauss(540, 860, 360, 40), (200, 230, 255), 0.4)
    if soft:
        add(a, gauss(cx, cy, 500), (255, 220, 170), 0.25)
    return a


def p_committee(seed):
    a = canvas((10, 8, 8))
    # lamp
    fill(a, poly([(470, 200), (610, 200), (680, 300), (400, 300)], 2), (40, 60, 44))
    fill(a, lines([(540, 300, 540, 620)], 8), (30, 26, 22))
    add(a, beam(540, 120, 540, 420, 300, 820, 40), (255, 220, 150), 0.55)
    add(a, gauss(540, 300, 140, 40), (255, 230, 170), 0.9)
    # table
    fill(a, poly([(0, 700), (W, 700), (W, 860), (0, 860)], 2), (52, 34, 22))
    # papers and folders
    rng = np.random.default_rng(seed)
    for k in range(7):
        x = 160 + k * 120 + rng.uniform(-20, 20)
        y = 640 + rng.uniform(-10, 30)
        ang = rng.uniform(-0.2, 0.2)
        pts = [(x + math.cos(ang) * dx - math.sin(ang) * dy, y + math.sin(ang) * dx + math.cos(ang) * dy) for dx, dy in [(-60, -40), (60, -40), (60, 40), (-60, 40)]]
        fill(a, poly(pts, 1.5), (236, 228, 210), 0.9)
        fill(a, lines([(x - 40, y - 20 + j * 12, x + 40, y - 20 + j * 12) for j in range(5)], 2), (90, 84, 76), 0.4)
    # x-ray film on a light box behind
    fill(a, rect((640, 220, 980, 560), 2, 6), (180, 200, 220), 0.5)
    add(a, gauss(810, 390, 120, 130), (200, 220, 255), 0.4)
    add(a, lines([(810, 260, 810, 520), (740, 330, 880, 330), (730, 400, 890, 400), (740, 470, 880, 470)], 6, 3), (255, 255, 255), 0.3)
    # chair backs as silhouettes in front
    for x in (220, 540, 860):
        fill(a, rect((x - 90, 780, x + 90, 1100), 3, 24), (8, 7, 7))
    return a


def p_scan(seed, clear=False):
    a = canvas((2, 4, 8))
    cx, cy = 540, 450
    head = ellipse((cx - 300, cy - 360, cx + 300, cy + 340), 6)
    add(a, head, (60, 80, 110), 0.6)
    inner = ellipse((cx - 250, cy - 310, cx + 250, cy + 290), 10)
    rng = np.random.default_rng(seed)
    tex = blur(rng.normal(0, 1, (H, W)).astype(np.float32), 6)
    tex = (tex - tex.min()) / (np.ptp(tex) + 1e-6)
    add(a, inner * tex, (120, 150, 190), 0.9)
    fill(a, ellipse((cx - 70, cy - 120, cx + 70, cy + 60), 10), (10, 14, 20), 0.5)
    if not clear:
        add(a, gauss(cx + 120, cy - 90, 60), (255, 220, 160), 1.0)
        add(a, gauss(cx - 140, cy + 60, 44), (255, 200, 140), 0.9)
        add(a, gauss(cx + 120, cy - 90, 140), (255, 150, 80), 0.3)
    else:
        add(a, gauss(cx, cy - 300, 500, 200), (200, 230, 255), 0.15)
    ring = mask(lambda d, s: d.ellipse([(cx - 340) * s, (cy - 400) * s, (cx + 340) * s, (cy + 380) * s], outline=255, width=int(3 * s)), 1)
    add(a, ring, (80, 140, 200), 0.6)
    return a


def p_xray(seed, kind="pelvis", tone="normal"):
    a = canvas((2, 6, 12))
    k = {"normal": 0.8, "dark": 0.45, "bright": 1.15, "clear": 1.0}[tone]
    col = (180, 210, 255)
    if kind == "pelvis":
        wing = lambda side: poly([(540 + side * 40, 330), (540 + side * 330, 210), (540 + side * 380, 380), (540 + side * 250, 560), (540 + side * 80, 600)], 8)
        for side in (-1, 1):
            m = wing(side)
            if side == 1 and tone in ("normal", "dark"):
                m = m * (1 - gauss(780, 360, 110) * 0.95)
            add(a, m, col, 0.5 * k)
            add(a, ellipse((540 + side * 260 - 60, 520, 540 + side * 260 + 60, 640), 4) - ellipse((540 + side * 260 - 30, 550, 540 + side * 260 + 30, 610), 4), col, 0.6 * k)
            add(a, lines([(540 + side * 260, 640, 540 + side * 300, 760)], 60, 8), col, 0.5 * k)
        add(a, rect((500, 120, 580, 600), 8, 20), col, 0.5 * k)
        if tone == "bright":
            add(a, gauss(780, 360, 120), (255, 255, 255), 0.4)
    elif kind == "lungs":
        for side in (-1, 1):
            lung = ellipse((540 + side * 60 - (300 if side < 0 else 0), 200, 540 + side * 60 + (0 if side < 0 else 300), 720), 20)
            add(a, lung, (40, 60, 90), 0.8)
            for r in range(8):
                y = 230 + r * 60
                add(a, lines([(540 + side * 30, y, 540 + side * 360, y + 60)], 10, 3), col, 0.35 * k)
            if tone != "clear":
                rng = np.random.default_rng(seed + side)
                for _ in range(5):
                    add(a, gauss(540 + side * rng.uniform(120, 260), rng.uniform(300, 640), rng.uniform(18, 34)), (255, 255, 255), 0.6)
        add(a, rect((520, 120, 560, 760), 4, 10), col, 0.6 * k)
    else:  # spine
        for v in range(10):
            y = 130 + v * 66
            off = 30 * math.sin(v / 3) if tone != "bright" else 0
            add(a, rect((480 + off, y, 600 + off, y + 52), 4, 14), col, 0.6 * k)
            add(a, lines([(470 + off, y + 26, 420 + off, y + 10), (610 + off, y + 26, 660 + off, y + 10)], 12, 3), col, 0.4 * k)
        if tone != "bright":
            add(a, gauss(560, 460, 50), (255, 120, 90), 0.8)
    add(a, gauss(540, 450, 500, 400), (60, 100, 160), 0.15)
    return a


def p_train(seed, inside=False):
    a = sky("night")
    stars(a, seed, 300, 700)
    if not inside:
        hills(a, 640, (14, 16, 24), 40, seed)
        # bridge + train silhouette with lit windows
        fill(a, rect((0, 600, W, 640), 1), (8, 8, 10))
        for x in range(40, W, 160):
            fill(a, poly([(x, 640), (x + 120, 640), (x + 100, 900), (x + 20, 900)], 1), (8, 8, 10))
        fill(a, rect((60, 470, 1020, 600), 2, 14), (12, 12, 14))
        for x in range(100, 1000, 90):
            fill(a, rect((x, 500, x + 60, 545), 1, 4), (255, 200, 120), 0.9)
            add(a, gauss(x + 30, 520, 50, 30), (255, 180, 90), 0.4)
        add(a, gauss(1020, 540, 40), (255, 240, 200), 1.2)
        add(a, rays(1020, 540, 4, seed, (0.02, 0.05), 900, 8), (255, 230, 180), 0.4)
        sky_m = (YY > 640).astype(np.float32)
        fill(a, sky_m * 0.0 + (YY > 900), (10, 12, 18))
    else:
        # inside a compartment looking out of the window
        a = a * 0.6
        rng = np.random.default_rng(seed)
        for _ in range(26):
            x, y = rng.uniform(150, 930), rng.uniform(260, 600)
            add(a, gauss(x, y, rng.uniform(4, 10), 2), (255, 200, 120), 1.0)
        window(a, 150, 160, 780, 520, (120, 140, 200), (26, 22, 22), bars=False)
        fill(a, rect((0, 760, W, H), 2), (40, 24, 20))
        add(a, gauss(540, 300, 600, 300), (255, 200, 140), 0.15)
        fill(a, rect((120, 700, 960, 760), 2, 10), (60, 40, 30))
    return a


def p_cradle(seed, dawn=False):
    a = canvas((22, 16, 14)) if dawn else canvas((6, 8, 14))
    if dawn:
        window(a, 600, 120, 340, 520, (255, 210, 150), (26, 20, 18))
        add(a, beam(770, 160, 460, 360, 180, 1100, 50), (255, 214, 160), 0.45)
    else:
        window(a, 600, 120, 340, 520, (90, 110, 170), (10, 12, 18))
        add(a, gauss(770, 300, 40), (230, 236, 255), 0.9)
    floor(a, 900, (16, 12, 10) if dawn else (8, 9, 12))
    col = (70, 52, 42) if dawn else (30, 32, 42)
    cx = 430
    x0, x1, top, mat, bot = cx - 250, cx + 250, 560, 720, 900
    blanket = (230, 214, 192) if dawn else (110, 120, 150)
    fill(a, rect((x0 + 10, mat - 50, x1 - 10, mat + 10), 6, 20), blanket, 0.9)
    bars = [(x, top, x, mat + 20) for x in range(int(x0) + 30, int(x1) - 20, 38)]
    fill(a, lines(bars, 9), col)
    fill(a, rect((x0, top - 14, x1, top + 6), 1.5, 6), col)
    fill(a, rect((x0, mat + 10, x1, mat + 40), 1.5, 4), col)
    fill(a, lines([(x0, top - 30, x0, bot), (x1, top - 30, x1, bot)], 20), col)
    if dawn:
        add(a, gauss(cx, mat - 40, 240, 80), (255, 220, 170), 0.35)
        dust(a, seed, (300, 100, 900, 900), 260)
    # mobile
    fill(a, lines([(cx, 200, cx, 330), (cx - 120, 330, cx + 120, 330)], 4), col)
    for dx in (-120, 0, 120):
        fill(a, ellipse((cx + dx - 18, 380, cx + dx + 18, 416), 2), (220, 190, 120) if dawn else (120, 120, 160))
        fill(a, lines([(cx + dx, 330, cx + dx, 380)], 2), col)
    return a


def p_church(seed, dawn=False):
    a = sky("dawn" if dawn else "night")
    if not dawn:
        stars(a, seed, 260, 600)
        add(a, gauss(820, 180, 30), (230, 236, 255), 1.0)
    hills(a, 700, (12, 12, 16), 18, seed)
    col = (12, 10, 14)
    x, y = 300, 700
    fill(a, poly([(x, y), (x, y - 220), (x + 240, y - 370), (x + 480, y - 220), (x + 480, y)], 1), col)
    fill(a, rect((x + 180, y - 560, x + 300, y - 250), 1), col)
    fill(a, poly([(x + 160, y - 560), (x + 240, y - 720), (x + 320, y - 560)], 1), col)
    fill(a, lines([(x + 240, y - 790, x + 240, y - 710), (x + 214, y - 765, x + 266, y - 765)], 8), col)
    for wx in (x + 60, x + 160, x + 320, x + 400):
        fill(a, rect((wx, y - 180, wx + 40, y - 80), 1, 18), (255, 196, 120), 0.95)
        add(a, gauss(wx + 20, y - 130, 60), (255, 170, 90), 0.4)
    fill(a, rect((x + 210, y - 130, x + 270, y), 1, 26), (255, 186, 110), 0.9)
    add(a, gauss(x + 240, y, 200, 60), (255, 170, 90), 0.3)
    return a


def p_clock(seed):
    a = canvas((14, 10, 8))
    cx, cy, R = 540, 450, 300
    fill(a, ellipse((cx - R - 30, cy - R - 30, cx + R + 30, cy + R + 30), 2), (60, 40, 24))
    fill(a, ellipse((cx - R, cy - R, cx + R, cy + R), 2), (176, 164, 140))
    ticks = []
    for k in range(60):
        ang = k / 60 * 2 * math.pi
        r0 = R - (36 if k % 5 == 0 else 16)
        ticks.append((cx + math.sin(ang) * r0, cy - math.cos(ang) * r0, cx + math.sin(ang) * (R - 6), cy - math.cos(ang) * (R - 6)))
    fill(a, lines(ticks, 5), (30, 24, 20))
    hh, mm = 11 + seed % 2, 52 + seed % 7
    ah = (hh % 12 + mm / 60) / 12 * 2 * math.pi
    am = mm / 60 * 2 * math.pi
    fill(a, lines([(cx, cy, cx + math.sin(ah) * R * 0.5, cy - math.cos(ah) * R * 0.5)], 16), (24, 20, 18))
    fill(a, lines([(cx, cy, cx + math.sin(am) * R * 0.82, cy - math.cos(am) * R * 0.82)], 9), (24, 20, 18))
    fill(a, ellipse((cx - 16, cy - 16, cx + 16, cy + 16), 1), (24, 20, 18))
    add(a, gauss(cx - 120, cy - 140, 260), (255, 220, 160), 0.25)
    a *= (1 - 0.5 * np.clip((YY - 600) / 500, 0, 1))[..., None]
    return a


def p_wheelchair(seed, empty_light=False):
    a = canvas((8, 8, 10)) if not empty_light else canvas((18, 14, 12))
    if empty_light:
        add(a, beam(560, 80, 540, 340, -60, 1000, 40), (255, 226, 180), 0.7)
        dust(a, seed, (200, 0, 900, 900), 300)
    else:
        window(a, 620, 120, 340, 480, (120, 140, 190), (10, 10, 12))
    floor(a, 880, (14, 12, 12))
    col = (30, 30, 34) if not empty_light else (40, 32, 28)
    cx, cy = 460, 760
    ring = mask(lambda d, s: d.ellipse([(cx - 150) * s, (cy - 150) * s, (cx + 150) * s, (cy + 150) * s], outline=255, width=int(16 * s)), 1)
    fill(a, ring, col)
    spokes = [(cx, cy, cx + math.cos(t) * 145, cy + math.sin(t) * 145) for t in np.linspace(0, 2 * math.pi, 16, endpoint=False)]
    fill(a, lines(spokes, 3), col)
    fill(a, rect((cx - 60, 540, cx + 200, 600), 2, 10), col)
    fill(a, rect((cx - 70, 360, cx - 20, 600), 2, 10), col)
    fill(a, lines([(cx - 70, 360, cx - 110, 340), (cx + 190, 600, cx + 240, 860), (cx + 240, 860, cx + 290, 860)], 10), col)
    fill(a, ellipse((cx + 210, 830, cx + 270, 890), 1), col)
    if empty_light:
        add(a, gauss(cx + 60, 700, 260, 200), (255, 220, 170), 0.35)
    return a


def p_rose(seed, light=False):
    a = canvas((10, 6, 8))
    cx, cy = 540, 400
    for k in range(9):
        ang = k * 2.4
        r = 40 + k * 18
        x = cx + math.cos(ang) * k * 6
        y = cy + math.sin(ang) * k * 4
        fill(a, ellipse((x - r, y - r * 0.8, x + r, y + r * 0.8), 3), (150 - k * 6, 18, 28), 0.85)
        add(a, mask(lambda d, s, x=x, y=y, r=r: d.arc([(x - r) * s, (y - r * 0.8) * s, (x + r) * s, (y + r * 0.8) * s], 200, 340, fill=255, width=int(5 * s)), 2), (255, 120, 120), 0.35)
    fill(a, lines([(cx + 10, cy + 160, cx - 30, 1100)], 12), (30, 70, 30))
    for (lx, ly, d) in [(cx - 20, 620, -1), (cx - 28, 800, 1)]:
        fill(a, poly([(lx, ly), (lx + d * 140, ly - 70), (lx + d * 170, ly - 10), (lx + d * 60, ly + 30)], 3), (36, 84, 36))
    if light:
        add(a, rays(cx, cy - 300, 30, seed, (0.01, 0.03), 1200, 6), (255, 220, 200), 0.6)
        add(a, gauss(cx, cy, 380), (255, 160, 160), 0.3)
        dust(a, seed, (100, 0, 1000, 900), 400, (255, 210, 210), 0.8)
    else:
        add(a, gauss(cx - 200, cy - 200, 300), (255, 200, 170), 0.25)
    return a


def p_sea(seed, mode="calm"):
    if mode == "storm":
        a = sky("storm")
    elif mode == "dawn":
        a = sky("dawn")
    else:
        a = sky("dusk") * 0.85
    hz = 560
    if mode != "storm":
        sun(a, 640, hz - 40, 54, k=0.9)
    clouds(a, seed, (0, 80, W, 420), 16, (200, 160, 150) if mode != "storm" else (80, 84, 90), (0.15, 0.45))
    # sea surface
    sea = np.clip((YY - hz) / 600, 0, 1)
    fill(a, (YY > hz).astype(np.float32), (14, 22, 34))
    rng = np.random.default_rng(seed)
    segs = []
    for _ in range(500):
        y = rng.uniform(hz + 4, H)
        x = rng.uniform(0, W)
        L = 10 + (y - hz) * 0.12
        segs.append((x, y, x + L, y))
    add(a, lines(segs, 2) * (1 - sea * 0.5), (255, 200, 150) if mode != "storm" else (140, 150, 160), 0.4 if mode != "storm" else 0.2)
    add(a, gauss(640, hz + 60, 60, 260) * (YY > hz), (255, 190, 130), 0.5 if mode != "storm" else 0.0)
    if mode in ("boats", "dawn"):
        for k in range(16):
            x = rng.uniform(40, 1040)
            y = hz + rng.uniform(10, 260)
            sc = 0.3 + (y - hz) / 260 * 0.9
            L = 90 * sc
            fill(a, poly([(x - L, y), (x + L, y), (x + L * 0.75, y + 22 * sc), (x - L * 0.8, y + 22 * sc)], 1), (10, 10, 14))
            fill(a, rect((x - L * 0.3, y - 30 * sc, x + L * 0.15, y), 1), (10, 10, 14))
            fill(a, lines([(x, y - 30 * sc, x, y - 90 * sc)], max(2, 4 * sc)), (10, 10, 14))
    if mode == "beach":
        fill(a, (YY > 820).astype(np.float32) * np.clip((YY - 820) / 30, 0, 1), (40, 34, 30))
        for row in range(4):
            for k in range(40):
                x = k * 28 + rng.uniform(-8, 8) + row * 9
                y = 840 + row * 30
                h = 30 + row * 8
                fill(a, ellipse((x - 4, y - h, x + 4, y - h + 9), 0.8), (10, 10, 12))
                fill(a, rect((x - 6, y - h + 8, x + 6, y), 0.8), (10, 10, 12))
        add(a, gauss(200, 300, 160, 260), (40, 30, 30), 0.4)
    if mode == "storm":
        add(a, rain_streaks(seed, 1800, 0.25), (180, 190, 200), 0.35)
    return a


def p_weather(seed, kind="storm"):
    if kind == "snow":
        a = sky("blue")
        hills(a, 760, (30, 40, 56), 20, seed)
        add(a, particles(900, seed, (0, 0, W, H), (1, 4), (0.3, 1), 1.5), (230, 240, 255), 0.9)
        return a
    if kind == "smoke":
        a = sky("storm")
        sun(a, 640, 300, 40, core=(255, 200, 150), halo=(200, 120, 80), k=0.7)
        for i in range(4):
            clouds(a, seed + i, (0, 200 + i * 80, W, 700 + i * 60), 18, (40 + i * 8, 36 + i * 6, 34), (0.3, 0.7))
        hills(a, 780, (10, 10, 10), 20, seed)
        return a
    if kind == "dust":
        a = canvas((16, 12, 8))
        add(a, gauss(540, 300, 300, 200), (160, 120, 80), 0.4)
        add(a, particles(1600, seed, (0, 0, W, 1000), (1, 4), (0.2, 0.8), 2.0), (210, 170, 120), 0.6)
        fill(a, poly([(0, 0), (380, 0), (260, 1000), (0, 1100)], 4), (10, 8, 6))
        fill(a, poly([(W, 0), (700, 0), (820, 1000), (W, 1100)], 4), (10, 8, 6))
        return a
    a = sky("storm")
    clouds(a, seed, (0, 0, W, 600), 30, (24, 26, 30), (0.4, 0.8))
    clouds(a, seed + 1, (0, 100, W, 700), 20, (70, 74, 80), (0.2, 0.5))
    bolt = []
    x, y = 640, 60
    rng = np.random.default_rng(seed)
    while y < 640:
        nx, ny = x + rng.uniform(-60, 60), y + rng.uniform(40, 90)
        bolt.append((x, y, nx, ny))
        x, y = nx, ny
    m = lines(bolt, 5)
    add(a, m, (230, 236, 255), 1.4)
    add(a, blur(m, 30), (160, 180, 255), 1.4)
    hills(a, 720, (10, 10, 12), 24, seed)
    if kind == "rain":
        add(a, rain_streaks(seed, 2000, 0.2), (180, 190, 210), 0.4)
    return a


def p_mine(seed, mode="tunnel"):
    a = canvas((6, 5, 4))
    rng = np.random.default_rng(seed)
    if mode == "shaft":
        add(a, beam(540, 60, 540, 200, -50, 1200, 30), (255, 236, 200), 0.9)
        add(a, gauss(540, 0, 200, 300), (255, 250, 230), 1.0)
        fill(a, rect((490, 640, 590, 860), 2, 20), (60, 64, 70))
        fill(a, lines([(540, 0, 540, 640)], 6), (60, 60, 60))
        dust(a, seed, (380, 0, 700, 1000), 300)
        rock = blur(rng.normal(0, 1, (H, W)).astype(np.float32), 3)
        side = np.clip((np.abs(XX - 540) - 180) / 40, 0, 1)
        add(a, side * (rock * 0.5 + 0.5), (40, 32, 24), 0.8)
        return a
    vx, vy = 540, 480
    rock = blur(rng.normal(0, 1, (H, W)).astype(np.float32), 4)
    d = np.sqrt((XX - vx) ** 2 + ((YY - vy) * 1.3) ** 2)
    tunnel = np.clip((d - 120) / 400, 0, 1)
    add(a, tunnel * (rock * 0.4 + 0.6), (54, 42, 30), 0.8)
    for k in range(6):
        t = 1 - k / 6
        r = 120 + t * 500
        seg = mask(lambda dd, s, r=r: dd.arc([(vx - r) * s, (vy - r * 0.8) * s, (vx + r) * s, (vy + r * 0.8) * s], 190, 350, fill=255, width=int(max(3, 22 * t) * s)), 1)
        fill(a, seg, (60, 40, 22), 0.8)
    if mode in ("tunnel", "lamps"):
        n = 6 if mode == "lamps" else 3
        for k in range(n):
            x = 300 + k * (480 / max(1, n - 1)) + rng.uniform(-20, 20)
            y = 560 + rng.uniform(-30, 30)
            add(a, gauss(x, y, 6), (255, 250, 220), 2.0)
            ang = rng.uniform(-0.6, 0.6)
            add(a, beam(x, 4, x + math.sin(ang) * 300, 80, y, y + 500, 20) * 0.7, (255, 230, 170), 0.4)
            fill(a, ellipse((x - 22, y + 6, x + 22, y + 46), 2), (14, 12, 10))
            fill(a, rect((x - 30, y + 46, x + 30, y + 160), 2, 10), (14, 12, 10))
    if mode == "drill":
        fill(a, lines([(540, -20, 540, 520)], 40), (90, 90, 96))
        add(a, lines([(540, -20, 540, 520)], 8), (200, 200, 210), 0.4)
        fill(a, poly([(510, 520), (570, 520), (540, 600)], 2), (120, 120, 126))
        fill(a, rect((580, 360, 700, 440), 2, 4), (236, 228, 200), 0.95)
        dust(a, seed, (300, 300, 800, 900), 300, (220, 190, 140))
    return a


def p_paper(seed, kind="note"):
    a = canvas((14, 10, 8))
    rng = np.random.default_rng(seed)
    ang = rng.uniform(-0.12, 0.12)
    cx, cy, w, h = 540, 440, 300 if kind == "note" else 360, 260 if kind == "note" else 400
    pts = [(cx + math.cos(ang) * dx - math.sin(ang) * dy, cy + math.sin(ang) * dx + math.cos(ang) * dy) for dx, dy in [(-w, -h), (w, -h), (w, h), (-w, h)]]
    fill(a, blur(poly(pts, 1), 30), (0, 0, 0), 0.5)
    fill(a, poly(pts, 1.5), (178, 164, 138))
    # scribbles that suggest handwriting but are not readable
    def f(d, s):
        for r in range(7 if kind == "note" else 10):
            y = cy - h + 60 + r * (2 * h - 100) / (7 if kind == "note" else 10)
            x = cx - w + 50
            while x < cx + w - 60:
                L = rng.uniform(20, 70)
                pts2 = []
                for t in np.linspace(0, 1, 10):
                    jitter = 9 if kind == "shaky" else 4
                    pts2.append(((x + L * t) * s, (y + math.sin(t * 9 + r) * 6 + rng.normal(0, jitter * 0.3)) * s))
                d.line(pts2, fill=255, width=int(3 * s))
                x += L + rng.uniform(14, 26)
    fill(a, mask(f, 0.8), (40, 34, 46), 0.85)
    add(a, gauss(cx - 200, cy - 300, 400), (255, 210, 150), 0.25)
    if kind == "note":
        fill(a, lines([(700, 760, 840, 640)], 12), (200, 170, 40))
    return a


def p_school(seed, mode="dusk"):
    a = sky("dawn" if mode == "dawn" else "dusk")
    if mode != "dawn":
        sun(a, 820, 560, 40, k=0.8)
    hills(a, 690, (14, 12, 14), 14, seed)
    col = (14, 12, 14)
    fill(a, rect((140, 450, 940, 700), 1), col)
    fill(a, poly([(110, 450), (540, 300), (970, 450)], 1), col)
    fill(a, rect((500, 220, 580, 330), 1), col)
    fill(a, lines([(540, 150, 540, 225)], 5), col)
    fill(a, poly([(544, 150), (600, 168), (544, 186)], 1), col)
    for x in range(190, 900, 110):
        fill(a, rect((x, 520, x + 60, 610), 1, 4), (255, 200, 130) if mode != "dawn" else (255, 230, 190), 0.85)
        add(a, gauss(x + 30, 565, 50), (255, 180, 100), 0.3)
    return a


def p_classroom(seed):
    a = canvas((16, 12, 10))
    window(a, 120, 120, 840, 380, (255, 210, 150), (20, 16, 14))
    floor(a, 760, (24, 18, 14))
    for row in range(3):
        for k in range(5):
            sc = 0.6 + row * 0.25
            x = 140 + k * 200 + (row % 2) * 40
            y = 640 + row * 130
            fill(a, rect((x - 70 * sc, y - 20 * sc, x + 70 * sc, y), 1.5, 4), (60, 40, 26))
            fill(a, lines([(x - 60 * sc, y, x - 60 * sc, y + 80 * sc), (x + 60 * sc, y, x + 60 * sc, y + 80 * sc)], 5 * sc), (40, 28, 20))
    add(a, beam(540, 400, 540, 600, 300, 1100, 60), (255, 210, 150), 0.25)
    dust(a, seed, (100, 200, 1000, 900), 300)
    return a


def p_fire(seed):
    a = canvas((10, 4, 2))
    rng = np.random.default_rng(seed)
    for i in range(5):
        clouds(a, seed + i, (0, 100, W, 700), 16, (40 + i * 10, 30, 28), (0.3, 0.7))
    add(a, gauss(540, 760, 500, 240), (255, 120, 30), 1.0)
    add(a, gauss(540, 800, 260, 120), (255, 200, 90), 0.8)
    add(a, particles(500, seed, (100, 300, 1000, 900), (1, 3), (0.3, 1), 1.0), (255, 190, 90), 1.0)
    return a


def p_island(seed, dusk=False):
    a = sky("dusk" if dusk else "dawn")
    sun(a, 760, 470, 48, k=0.9)
    clouds(a, seed, (0, 80, W, 420), 14, (255, 190, 160), (0.1, 0.35))
    hz = 600
    fill(a, (YY > hz).astype(np.float32), (14, 24, 40))
    add(a, gauss(760, hz + 60, 60, 240) * (YY > hz), (255, 190, 130), 0.5)
    fill(a, poly([(0, 160), (120, 120), (260, 200), (380, 340), (430, 520), (460, 640), (0, 660)], 2), (16, 20, 18))
    fill(a, poly([(0, 300), (200, 280), (330, 420), (380, 620), (0, 640)], 2), (24, 30, 26))
    fill(a, poly([(380, 640), (W, 600), (W, 690), (300, 700)], 2), (20, 26, 22))
    return a


def p_grave(seed):
    a = p_island(seed, dusk=True)
    col = (12, 12, 12)
    fill(a, lines([(720, 380, 720, 700), (650, 450, 790, 450)], 26), col)
    fill(a, poly([(560, 720), (880, 720), (900, 760), (540, 760)], 1), col)
    add(a, gauss(720, 560, 200), (255, 190, 130), 0.2)
    return a


def p_city(seed):
    a = sky("night")
    stars(a, seed, 160, 400)
    rng = np.random.default_rng(seed)
    col = (10, 10, 14)
    x = 0
    while x < W:
        w = rng.uniform(60, 140)
        h = rng.uniform(160, 340)
        fill(a, rect((x, 700 - h, x + w, 760), 1), col)
        for _ in range(int(w * h / 3000)):
            wx, wy = rng.uniform(x + 8, x + w - 16), rng.uniform(700 - h + 10, 740)
            fill(a, rect((wx, wy, wx + 8, wy + 12), 0.5), (255, 200, 120), 0.8)
        x += w
    fill(a, ellipse((380, 300, 620, 560), 1) * (YY < 430), col)
    fill(a, rect((390, 420, 610, 700), 1), col)
    fill(a, rect((488, 250, 512, 310), 1), col)
    add(a, gauss(540, 760, 600, 60), (255, 170, 90), 0.3)
    fill(a, (YY > 760).astype(np.float32), (14, 12, 16))
    add(a, lines([(x0, 780 + (x0 % 7) * 30, x0 + 80, 780 + (x0 % 7) * 30) for x0 in range(0, W, 60)], 3), (255, 180, 100), 0.2)
    return a


def p_bike(seed):
    a = p_city(seed) * 0.55
    cx, cy, R = 540, 620, 210
    col = (200, 200, 210)
    ring = mask(lambda d, s: d.ellipse([(cx - R) * s, (cy - R) * s, (cx + R) * s, (cy + R) * s], outline=255, width=int(14 * s)), 1)
    add(a, ring, col, 0.6)
    spokes = [(cx, cy, cx + math.cos(t) * R, cy + math.sin(t) * R) for t in np.linspace(0, 2 * math.pi, 28, endpoint=False)]
    add(a, lines(spokes, 2), col, 0.35)
    add(a, gauss(cx + 260, cy - 260, 120), (255, 80, 60), 0.5)
    add(a, gauss(cx - 300, cy - 300, 120), (80, 120, 255), 0.4)
    return a


def p_hoop(seed):
    a = sky("dusk")
    sun(a, 300, 620, 46, k=0.8)
    hills(a, 760, (14, 12, 14), 10, seed)
    col = (12, 10, 12)
    fill(a, lines([(720, 300, 720, 900)], 26), col)
    fill(a, lines([(720, 330, 620, 330)], 16), col)
    fill(a, rect((470, 180, 660, 330), 1), col)
    ring = mask(lambda d, s: d.ellipse([480 * s, 330 * s, 600 * s, 362 * s], outline=255, width=int(8 * s)), 1)
    fill(a, ring, col)
    net = lines([(480 + k * 20, 346, 492 + k * 16, 430) for k in range(7)], 3)
    fill(a, net, col)
    fill(a, ellipse((260, 780, 340, 860), 1), (190, 90, 40))
    return a


def p_ice(seed, hole=False):
    a = sky("blue") * 1.4
    hills(a, 520, (26, 34, 44), 18, seed)
    rng = np.random.default_rng(seed)
    for k in range(40):
        x = rng.uniform(0, W)
        h = rng.uniform(80, 180)
        fill(a, poly([(x, 520 - h), (x + 26, 520), (x - 26, 520)], 1), (14, 18, 24))
    fill(a, (YY > 520).astype(np.float32), (150, 176, 200))
    cracks = []
    for _ in range(30):
        x, y = rng.uniform(100, 980), rng.uniform(560, 1100)
        for _ in range(4):
            nx, ny = x + rng.uniform(-90, 90), y + rng.uniform(-40, 40)
            cracks.append((x, y, nx, ny))
            x, y = nx, ny
    fill(a, lines(cracks, 2), (70, 90, 110), 0.7)
    if hole:
        fill(a, ellipse((380, 640, 700, 760), 4), (6, 12, 20))
        add(a, ellipse((370, 630, 710, 770), 2) - ellipse((380, 640, 700, 760), 2), (220, 240, 255), 0.6)
    add(a, gauss(540, 300, 500, 200), (200, 220, 255), 0.2)
    return a


def p_ambulance(seed):
    a = canvas((4, 6, 10))
    rng = np.random.default_rng(seed)
    for _ in range(40):
        x, y = rng.uniform(0, W), rng.uniform(200, 800)
        r = rng.uniform(30, 90)
        col = [(255, 60, 50), (60, 110, 255), (255, 220, 160)][rng.integers(0, 3)]
        add(a, gauss(x, y, r), col, rng.uniform(0.15, 0.5))
    fill(a, (YY > 820).astype(np.float32), (10, 12, 16))
    add(a, gauss(540, 860, 500, 40), (200, 80, 80), 0.3)
    add(a, rain_streaks(seed, 800, 0.05, (10, 30)), (200, 210, 230), 0.25)
    return a


def p_medal(seed):
    a = canvas((8, 6, 6))
    cx, cy = 540, 470
    fill(a, poly([(cx - 140, 0), (cx - 40, 0), (cx - 10, cy - 180), (cx - 90, cy - 180)], 1), (120, 20, 30))
    fill(a, poly([(cx + 140, 0), (cx + 40, 0), (cx + 10, cy - 180), (cx + 90, cy - 180)], 1), (100, 16, 26))
    fill(a, ellipse((cx - 200, cy - 200, cx + 200, cy + 200), 2), (140, 100, 36))
    fill(a, ellipse((cx - 160, cy - 160, cx + 160, cy + 160), 3), (168, 124, 48))
    add(a, mask(lambda d, s: d.ellipse([(cx - 180) * s, (cy - 180) * s, (cx + 180) * s, (cy + 180) * s], outline=255, width=int(4 * s)), 1), (255, 230, 160), 0.5)
    add(a, gauss(cx - 70, cy - 80, 80), (255, 250, 220), 0.6)
    add(a, gauss(cx, cy, 400), (255, 180, 80), 0.2)
    return a


def p_night_window(seed):
    a = canvas((6, 8, 14))
    window(a, 300, 140, 480, 620, (100, 120, 180), (8, 9, 14))
    sub = sky("night")
    stars(sub, seed, 200, 800)
    m = rect((300, 140, 780, 760), 0.6)
    a = a * (1 - m[..., None]) + sub * m[..., None]
    fill(a, lines([(540, 140, 540, 760), (300, 420, 780, 420)], 12), (8, 9, 14))
    add(a, gauss(660, 260, 26), (230, 236, 255), 1.2)
    add(a, beam(540, 240, 500, 420, 760, 1150, 50), (120, 140, 200), 0.25)
    return a


# ---------------------------------------------------------------- registry

SCENES = {
    "hospital_room": lambda s: p_hospital_room(s, "night"),
    "sunrise_window": lambda s: p_hospital_room(s, "dawn"),
    "rain_window": lambda s: p_hospital_room(s, "rain"),
    "bath_dark": lambda s: p_hospital_room(s, "rain"),
    "hospital_corridor": p_hospital_corridor,
    "monitor_flat": lambda s: p_monitor(s, False),
    "monitor_beat": lambda s: p_monitor(s, True),
    "hands_cpr": p_ambulance,
    "ambulance_night": p_ambulance,
    "candles": lambda s: p_candles(s),
    "candles_camp": lambda s: p_candles(s, 7, camp=True),
    "relic_glow": p_relic,
    "open_bible": lambda s: p_bible(s),
    "open_bible_dark": lambda s: p_bible(s, True),
    "dawn_field": lambda s: p_field(s),
    "dawn_field_kids": lambda s: p_field(s, kids=True),
    "road_dawn": lambda s: p_field(s, road="straight"),
    "road_walk": lambda s: p_field(s, road="walk"),
    "road_long": lambda s: p_field(s, "dusk", road="long"),
    "light_column": p_light_column,
    "vatican_dome": p_dome,
    "grotto": p_grotto,
    "spring_water": p_spring,
    "operating_lamp": lambda s: p_operating_lamp(s),
    "operating_lamp_soft": lambda s: p_operating_lamp(s, True),
    "committee_table": p_committee,
    "scan_brain": lambda s: p_scan(s),
    "scan_clear": lambda s: p_scan(s, True),
    "xray_pelvis": lambda s: p_xray(s, "pelvis"),
    "xray_dark": lambda s: p_xray(s, "pelvis", "dark"),
    "xray_pelvis_bright": lambda s: p_xray(s, "pelvis", "bright"),
    "xray_lungs": lambda s: p_xray(s, "lungs"),
    "xray_lungs_clear": lambda s: p_xray(s, "lungs", "clear"),
    "xray_spine": lambda s: p_xray(s, "spine"),
    "train_night": lambda s: p_train(s),
    "train_window": lambda s: p_train(s, True),
    "cradle_night": lambda s: p_cradle(s),
    "cradle_dawn": lambda s: p_cradle(s, True),
    "church_night": lambda s: p_church(s),
    "clock_late": p_clock,
    "wheelchair": lambda s: p_wheelchair(s),
    "wheelchair_empty": lambda s: p_wheelchair(s, True),
    "rose": lambda s: p_rose(s),
    "rose_light": lambda s: p_rose(s, True),
    "sea_calm": lambda s: p_sea(s, "calm"),
    "sea_boats": lambda s: p_sea(s, "boats"),
    "sea_boats_dawn": lambda s: p_sea(s, "dawn"),
    "beach_soldiers": lambda s: p_sea(s, "beach"),
    "storm_clouds": lambda s: p_weather(s, "storm"),
    "storm_rain": lambda s: p_weather(s, "rain"),
    "war_smoke": lambda s: p_weather(s, "smoke"),
    "snow_cold": lambda s: p_weather(s, "snow"),
    "rock_dust": lambda s: p_weather(s, "dust"),
    "mine_tunnel": lambda s: p_mine(s, "tunnel"),
    "mine_lamps": lambda s: p_mine(s, "lamps"),
    "shaft_light": lambda s: p_mine(s, "shaft"),
    "drill_note": lambda s: p_mine(s, "drill"),
    "note_paper": lambda s: p_paper(s, "note"),
    "notebook": lambda s: p_paper(s, "notebook"),
    "hands_shaking": lambda s: p_paper(s, "shaky"),
    "schoolhouse": lambda s: p_school(s),
    "schoolhouse_dawn": lambda s: p_school(s, "dawn"),
    "classroom": p_classroom,
    "fire_glow": p_fire,
    "island_cliffs": lambda s: p_island(s),
    "island_cliffs_dusk": lambda s: p_island(s, True),
    "grave_cross": p_grave,
    "city_night": p_city,
    "bike_wheel": p_bike,
    "basketball_hoop": p_hoop,
    "ice_lake": lambda s: p_ice(s),
    "ice_hole": lambda s: p_ice(s, True),
    "nobel_medal": p_medal,
    "night_window": p_night_window,
}


def get(key, seed=1):
    a = SCENES[key](seed)
    return finish(a, seed=seed, bloom_k=0.45, thresh=0.78)
