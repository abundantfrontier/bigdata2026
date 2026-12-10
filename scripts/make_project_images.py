"""Build the 1200x630 social preview image for each capstone project.

  python3 -I scripts/make_project_images.py

Reads src/data/projects.json and public/projects/<assets>/artwork.webp, and
writes public/projects/<assets>/social-preview.jpg. Run it again after a
project's title or artwork changes.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "src/data/projects.json").read_text(encoding="utf-8"))
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
REG = "/System/Library/Fonts/Supplemental/Arial.ttf"
NAVY = (19, 43, 69)
W, H = 1200, 630


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=font) <= width:
            line = test
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


for p in DATA["projects"]:
    folder = ROOT / "public/projects" / p["assets"]
    art = Image.open(folder / "artwork.webp").convert("RGB")
    # Artwork across the top, cropped to fill.
    top_h = 380
    scale = W / art.width
    art = art.resize((W, round(art.height * scale)), Image.LANCZOS)
    art = art.crop((0, 0, W, top_h)) if art.height >= top_h else art.resize((W, top_h))
    img = Image.new("RGB", (W, H), NAVY)
    img.paste(art, (0, 0))
    d = ImageDraw.Draw(img)
    accent = p["theme"]["accent"]
    d.rectangle((0, top_h, W, top_h + 8), fill=accent)
    title = ImageFont.truetype(BOLD, 52)
    small = ImageFont.truetype(BOLD, 22)
    reg = ImageFont.truetype(REG, 26)
    d.text((48, top_h + 30), "CAPSTONE HACKATHON · COSTA RICA BIG DATA SCHOOL 2026", font=small, fill=p["theme"]["text"])
    y = top_h + 66
    for line in wrap(d, p["shortTitle"], title, W - 96)[:2]:
        d.text((48, y), line, font=title, fill="white")
        y += 62
    q = wrap(d, p["question"], reg, W - 96)
    if len(q) > 2:
        q = q[:2]
        q[1] = q[1].rstrip(" ,.?") + "…"
    for line in q:
        d.text((48, y + 6), line, font=reg, fill=(214, 224, 235))
        y += 34
    img.save(folder / "social-preview.jpg", quality=86)
    print(folder / "social-preview.jpg")
