"""Small procedural-illustration toolkit (numpy + Pillow) for 1080x1350 carousel art."""
import math
import numpy as np
from PIL import Image, ImageDraw

W, H = 1080, 1350
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def C(*rgb):
    return np.array(rgb, np.float32) / 255.0


def canvas(color=(0, 0, 0)):
    a = np.zeros((H, W, 3), np.float32)
    a[:] = C(*color)
    return a


def vgrad(stops):
    """stops: list of (y_fraction, (r,g,b)) -> vertical gradient canvas."""
    ys = np.array([s[0] for s in stops]) * H
    cols = np.array([C(*s[1]) for s in stops])
    y = np.arange(H, dtype=np.float32)
    out = np.stack([np.interp(y, ys, cols[:, i]) for i in range(3)], -1)
    return np.repeat(out[:, None, :], W, 1).astype(np.float32)


def _box(a, r, axis):
    if r < 1:
        return a
    pad = [(0, 0)] * a.ndim
    pad[axis] = (r + 1, r)
    p = np.pad(a, pad, mode="edge")
    c = np.cumsum(p, axis=axis, dtype=np.float64)
    n = a.shape[axis]
    hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
    lo = np.take(c, np.arange(0, n), axis=axis)
    return ((hi - lo) / (2 * r + 1)).astype(np.float32)


def blur(a, sigma):
    """Approximate gaussian blur (3 box passes). Works on 2D or HxWx3."""
    if sigma <= 0.3:
        return a
    r = max(1, int(round(sigma * 0.95)))
    out = a
    for _ in range(3):
        out = _box(out, r, 0)
        out = _box(out, r, 1)
    return out


def mask(draw_fn, blur_sigma=0.0, ss=2):
    """draw_fn(draw, s) draws white shapes using coordinates multiplied by s."""
    im = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(im)
    draw_fn(d, ss)
    im = im.resize((W, H), Image.LANCZOS)
    m = np.asarray(im, np.float32) / 255.0
    return blur(m, blur_sigma) if blur_sigma else m


def fill(a, m, color, alpha=1.0):
    m = (m * alpha)[..., None]
    a *= 1 - m
    a += m * (C(*color) if not isinstance(color, np.ndarray) else color)
    return a


def add(a, m, color, k=1.0):
    a += m[..., None] * C(*color) * k
    return a


def gauss(cx, cy, sx, sy=None):
    sy = sx if sy is None else sy
    return np.exp(-(((XX - cx) ** 2) / (2 * sx * sx) + ((YY - cy) ** 2) / (2 * sy * sy)))


def radial(cx, cy, r, power=2.0):
    d = np.sqrt((XX - cx) ** 2 + (YY - cy) ** 2) / r
    return np.clip(1 - d, 0, 1) ** power


def rays(cx, cy, n, seed, width=(0.01, 0.05), length=1600, sigma=6):
    rng = np.random.default_rng(seed)

    def f(d, s):
        for _ in range(n):
            ang = rng.uniform(0, 2 * math.pi)
            w = rng.uniform(*width)
            L = rng.uniform(0.4, 1.0) * length
            p0 = (cx * s, cy * s)
            p1 = ((cx + math.cos(ang - w) * L) * s, (cy + math.sin(ang - w) * L) * s)
            p2 = ((cx + math.cos(ang + w) * L) * s, (cy + math.sin(ang + w) * L) * s)
            d.polygon([p0, p1, p2], fill=int(rng.uniform(60, 255)))

    m = mask(f, sigma)
    falloff = np.exp(-np.sqrt((XX - cx) ** 2 + (YY - cy) ** 2) / (length * 0.35))
    return m * falloff


def particles(n, seed, box, size=(1, 3), bright=(0.4, 1.0), sigma=1.2):
    rng = np.random.default_rng(seed)
    x0, y0, x1, y1 = box

    def f(d, s):
        for _ in range(n):
            x = rng.uniform(x0, x1)
            y = rng.uniform(y0, y1)
            r = rng.uniform(*size)
            d.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=int(255 * rng.uniform(*bright)))

    return mask(f, sigma)


def bloom(a, thresh=0.65, sigma=28, k=0.7):
    lum = a.max(-1, keepdims=True)
    bright = a * np.clip((lum - thresh) / (1 - thresh + 1e-6), 0, 1)
    a += blur(bright, sigma) * k + blur(bright, sigma * 3) * k * 0.6
    return a


def vignette(a, strength=0.6, cx=W / 2, cy=H / 2):
    d = np.sqrt(((XX - cx) / (W * 0.75)) ** 2 + ((YY - cy) / (H * 0.75)) ** 2)
    a *= (1 - strength * np.clip(d, 0, 1.2) ** 2)[..., None]
    return a


def grade(a, shadow=(6, 14, 20), lift=0.6):
    """Tint the shadows teal, keep highlights warm; soft highlight shoulder."""
    lum = a.mean(-1, keepdims=True)
    a += C(*shadow) * np.clip(1 - lum * 3, 0, 1) * lift
    # soft shoulder above 0.8
    over = np.clip(a - 0.8, 0, None)
    a = np.where(a > 0.8, 0.8 + 0.2 * (1 - np.exp(-over / 0.2)), a)
    return a


def grain(a, seed=1, amt=0.03):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, amt, (H, W, 1)).astype(np.float32)
    n = 0.7 * n + 0.3 * blur(n, 1.0)
    a += n
    return a


def to_image(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB")


def finish(a, seed=1, vig=0.55, bloom_k=0.7, thresh=0.62):
    a = bloom(a, thresh=thresh, k=bloom_k)
    a = vignette(a, vig)
    a = grade(a)
    a = grain(a, seed)
    return to_image(a)
