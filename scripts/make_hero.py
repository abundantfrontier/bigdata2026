"""Build the CRBDS hero images from the official logo.

Usage: python3 -I scripts/make_hero.py brand/crbds-logo.png public/hero
Writes: logo-dark.png (logo for navy backgrounds), hero.png (site hero, 2x),
favicons and home-screen icons (in the parent folder of OUTDIR),
og.png (1200x630 link preview).
"""
import math
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LOGO, OUT = sys.argv[1], sys.argv[2]
NAVY = (19, 43, 69)
NAVY_DEEP = (14, 33, 54)
GREEN = (6, 175, 110)
CYAN = (59, 180, 229)
BLUE = (10, 140, 194)
ORANGE = (194, 97, 31)
SLATE = (167, 179, 194)
WHITE = (255, 255, 255)
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def dark_logo():
    im = Image.open(LOGO).convert("RGBA")
    im = im.crop(im.getbbox())
    px = im.load()
    w, h = im.size
    # Black lettering -> white.
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and max(r, g, b) < 90:
                px[x, y] = (255, 255, 255, a)
    # The database icon sits in a green ring with a clear centre; on navy its
    # dark blue would vanish, so fill the inside of the ring with white.
    # Find the blue cylinder, then flood-fill the clear area around it,
    # bounded by the green ring.
    blues = [(x, y) for y in range(int(h * 0.4)) for x in range(int(w * 0.35))
             if px[x, y][3] > 200 and px[x, y][2] > 120 and px[x, y][0] < 80 and px[x, y][1] < 80]
    bx0 = min(p[0] for p in blues)
    by = sum(p[1] for p in blues) // len(blues)
    mask = Image.new("L", im.size, 0)
    alpha = im.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    seed = (bx0 - 4, by)
    ImageDraw.floodfill(alpha, seed, 128)
    mask = alpha.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
    under = Image.new("RGBA", im.size, (0, 0, 0, 0))
    under.paste(Image.new("RGBA", im.size, (255, 255, 255, 255)), mask=mask)
    return Image.alpha_composite(under, im)


def background(w, h):
    bg = Image.new("RGB", (w, h), NAVY)
    d = ImageDraw.Draw(bg)
    # Soft diagonal shading toward the deep navy.
    for i in range(h):
        t = i / h
        d.line([(0, i), (w, i)], fill=tuple(int(NAVY[k] * (1 - t * 0.35) + NAVY_DEEP[k] * t * 0.35) for k in range(3)))
    # Faint dot grid.
    step = max(24, w // 60)
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(44, 77, 112))
    return bg


def chip(d, xy, text, font, style, pad):
    tw = d.textlength(text, font=font)
    asc, desc = font.getmetrics()
    x, y = xy
    w = tw + pad * 2
    h = asc + desc + pad * 1.1
    box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
    border = max(3, pad // 6)
    text_fill = WHITE
    if style == "solid":
        d.rounded_rectangle(box, radius=h * 0.22, fill=BLUE)
    elif style == "green-solid":
        d.rounded_rectangle(box, radius=h * 0.22, fill=GREEN)
        text_fill = NAVY_DEEP  # white on the logo green is under 3:1
    else:
        col = {"cyan": CYAN, "orange": ORANGE, "slate": SLATE, "green": GREEN}[style]
        d.rounded_rectangle(box, radius=h * 0.22, fill=NAVY, outline=col, width=border)
    d.text((x, y), text, font=font, fill=text_fill, anchor="mm")
    return box


def network(img, origin, scale, labels):
    """Green graph like the logo's: nodes are course-step chips."""
    d = ImageDraw.Draw(img)
    ox, oy = origin
    s = scale
    pts = [(0, 140), (230, 20), (420, 190), (640, 60), (820, 230), (1020, 110)]
    pts = [(ox + x * s, oy + y * s) for x, y in pts]
    lw = max(4, int(9 * s))
    # Side branches ending in dots, as in the logo.
    branches = [(1, (300, -60)), (2, (380, 330)), (3, (720, -40)), (4, (900, 360)), (5, (1120, 10))]
    for i, (bx, by) in branches:
        end = (ox + bx * s, oy + by * s)
        d.line([pts[i], end], fill=GREEN, width=lw)
        r = 16 * s
        d.ellipse([end[0] - r, end[1] - r, end[0] + r, end[1] + r], fill=GREEN)
    d.line(pts, fill=GREEN, width=lw, joint="curve")
    font = ImageFont.truetype(FONT, int(40 * s))
    styles = ["solid", "cyan", "solid", "orange", "solid", "cyan"]
    for p, label, st in zip(pts, labels, styles):
        chip(d, p, label, font, st, int(26 * s))


def hero():
    W, H = 2400, 900
    img = background(W, H).convert("RGBA")
    logo = dark_logo()
    lh = 700
    logo = logo.resize((int(logo.width * lh / logo.height), lh), Image.LANCZOS)
    img.alpha_composite(logo, (110, (H - lh) // 2))
    network(img, (1150, 240), 1.05, ["Wrap", "Tokenize", "Embed", "Layers", "Score", "Pick"])
    img.convert("RGB").save(f"{OUT}/hero.png", optimize=True)
    small = img.convert("RGB").resize((1200, 450), Image.LANCZOS)
    small.save(f"{OUT}/hero-1200.png", optimize=True)


def og():
    W, H = 1200, 630
    img = background(W, H).convert("RGBA")
    logo = dark_logo()
    lh = 330
    logo = logo.resize((int(logo.width * lh / logo.height), lh), Image.LANCZOS)
    img.alpha_composite(logo, (60, 40))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 58)
    x = 70
    y = 440
    # Same chips as the home page title; "Infer" + "ence" sit close together.
    for word, st, gap in [("From", "solid", 18), ("Tokens", "cyan", 18), ("to", "slate", 18), ("Infer", "green-solid", 5), ("ence", "cyan", 18)]:
        w = d.textlength(word, font=f) + 44
        chip(d, (x + w / 2, y), word, f, st, 22)
        x += w + gap
    f2 = ImageFont.truetype(FONT, 30)
    d.text((70, 545), "December 7–11, 2026 · CeNAT, San José, Costa Rica", font=f2, fill=SLATE)
    network(img, (700, 120), 0.42, ["Wrap", "Tokenize", "Embed", "Layers", "Score", "Pick"])
    img.convert("RGB").save(f"{OUT}/og.png", optimize=True)


dark_logo().save(f"{OUT}/logo-dark.png", optimize=True)
hero()
og()
print("ok")


def favicons():
    """Database-in-ring icon from the logo, for the browser tab and home screens."""
    logo = dark_logo()
    px = logo.load()
    w, h = logo.size
    greens = [(x, y) for y in range(int(h * 0.45)) for x in range(int(w * 0.3))
              if px[x, y][3] > 200 and px[x, y][1] > 150 and px[x, y][0] < 60]
    # The ring is the widest green run in the top-left; the stem below it is thin.
    rows = {}
    for x, y in greens:
        rows.setdefault(y, []).append(x)
    wide = [y for y, xs in rows.items() if max(xs) - min(xs) > 60]
    y0, y1 = min(wide), max(wide)
    xs = [x for y in wide for x in rows[y]]
    x0, x1 = min(xs), max(xs)
    side = max(x1 - x0, y1 - y0) + 4
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    icon = logo.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2)))
    # Keep only the ring and what is inside it (drop the stem leaving the ring).
    keep = Image.new("L", icon.size, 0)
    ImageDraw.Draw(keep).ellipse([0, 0, icon.size[0] - 1, icon.size[1] - 1], fill=255)
    clear = Image.new("RGBA", icon.size, (0, 0, 0, 0))
    icon = Image.composite(icon, clear, keep)
    for size in (16, 32, 48):
        icon.resize((size, size), Image.LANCZOS).save(f"{OUT}/../favicon-{size}.png", optimize=True)
    icon.resize((48, 48), Image.LANCZOS).save(f"{OUT}/../favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    # Home-screen icons: on navy, with padding.
    for size, name in ((180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")):
        tile = Image.new("RGBA", (size, size), NAVY + (255,))
        inner = int(size * 0.78)
        tile.alpha_composite(icon.resize((inner, inner), Image.LANCZOS), ((size - inner) // 2, (size - inner) // 2))
        tile.convert("RGB").save(f"{OUT}/../{name}", optimize=True)


favicons()
print("favicons ok")
