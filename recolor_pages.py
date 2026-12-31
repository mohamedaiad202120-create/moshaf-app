#!/usr/bin/env python3
"""يبني صور صفحات المصحف (٦٠٤ صفحة) بألوان المصحف المطبوع:
ورق كريمي، حبر أسود، أحكام التجويد بالأحمر، وعلامات الآيات بالذهبي."""
import os
import urllib.request
from multiprocessing import Pool

from PIL import Image

SRC = "https://raw.githubusercontent.com/SakinaDevGroup/mushaf-tajweed-cdn/main/light/p%d.png"
RAW = "/tmp/raw_pages"
OUT = "pages"
WIDTH = 900
CROP = (20, 200, 1060, 1930)

CREAM = (254, 251, 236)
INK = {"k": (16, 13, 10), "r": (200, 55, 48), "g": (140, 106, 56)}
LEVELS = (0.30, 0.62, 1.0)
PAL = [CREAM]
for _k in ("k", "r", "g"):
    for _l in LEVELS:
        PAL.append(tuple(int(CREAM[i] + (INK[_k][i] - CREAM[i]) * _l) for i in range(3)))


def download(n):
    dst = os.path.join(RAW, "p%03d.png" % n)
    if os.path.exists(dst) and os.path.getsize(dst) > 20000:
        return n
    last = None
    for _ in range(4):
        try:
            req = urllib.request.Request(SRC % n, headers={"User-Agent": "moshaf-pages/1.0"})
            with urllib.request.urlopen(req, timeout=90) as r, open(dst, "wb") as f:
                f.write(r.read())
            return n
        except Exception as e:
            last = e
    raise RuntimeError("download failed for page %d: %s" % (n, last))


def recolor(im):
    im = im.convert("RGB")
    w, h = im.size
    src = im.load()
    out = Image.new("RGB", (w, h), CREAM)
    dst = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            mx, mn = max(r, g, b), min(r, g, b)
            if mx > 246 and (mx - mn) < 12:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            a = 1.0 - lum / 255.0
            if mx - mn > 45:
                if r > 190 and b > 85 and g < 90:
                    key, boost = "g", 1.4
                else:
                    key, boost = "r", 1.5
            else:
                key, boost = "k", 1.1
            a = min(1.0, a * boost)
            if a < 0.16:
                continue
            L = LEVELS[0] if a < 0.46 else (LEVELS[1] if a < 0.82 else LEVELS[2])
            c = INK[key]
            dst[x, y] = (int(CREAM[0] + (c[0] - CREAM[0]) * L),
                         int(CREAM[1] + (c[1] - CREAM[1]) * L),
                         int(CREAM[2] + (c[2] - CREAM[2]) * L))
    return out


def build(n):
    dst = os.path.join(OUT, "p%03d.png" % n)
    if os.path.exists(dst) and os.path.getsize(dst) > 1000:
        return n
    img = recolor(Image.open(os.path.join(RAW, "p%03d.png" % n))).crop(CROP)
    img = img.resize((WIDTH, int(img.size[1] * WIDTH / img.size[0])), Image.LANCZOS)
    pal = Image.new("P", (1, 1))
    flat = [v for c in PAL for v in c]
    flat += [0, 0, 0] * (256 - len(PAL))
    pal.putpalette(flat)
    img.quantize(palette=pal, dither=Image.NONE).save(dst, optimize=True)
    return n


if __name__ == "__main__":
    os.makedirs(RAW, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    with Pool(6) as p:
        for i, _ in enumerate(p.imap_unordered(download, range(1, 605))):
            if i % 100 == 0:
                print("downloaded", i, flush=True)
    with Pool(max(2, (os.cpu_count() or 2))) as p:
        for i, _ in enumerate(p.imap_unordered(build, range(1, 605))):
            if i % 50 == 0:
                print("rendered", i, flush=True)
    print("pages:", len(os.listdir(OUT)))
# rebuild trigger 2
