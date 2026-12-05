#!/usr/bin/env python3
"""Generate the Erfan Hub app icons (apple-touch-icon, icon-192, icon-512).

Deterministic PIL render of the same mark as the favicon (favicon.svg):
a black #0a0a0a rounded square with white "ff" in bold monospace.
DejaVu Sans Mono Bold is used when present; the script prints which font
it used so the fallback is on record. Run from the repo root:

    python3 scripts/make-icons.py

Output: apple-touch-icon.png (180x180), icon-192.png (192x192),
icon-512.png (512x512) — saved next to og.png, the source of truth.
The PNGs are then embedded as base64 consts in src/index.ts (same pattern
as OG_IMAGE_BASE64), so the Worker stays a single file.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

BG = (10, 10, 10, 255)      # #0a0a0a — same black as favicon.svg
FG = (250, 250, 250, 255)   # #fafafa
RADIUS_RATIO = 6 / 32        # favicon.svg rx=6 on a 32px canvas
FONT_RATIO = 18 / 32         # favicon.svg font-size=18 on a 32px canvas
LETTER_SPACING = -1 / 32     # favicon.svg letter-spacing=-1 on a 32px canvas

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSansMono-Bold.ttf",
]

SIZES = {
    "apple-touch-icon.png": 180,
    "icon-192.png": 192,
    "icon-512.png": 512,
}


def pick_font(size: int):
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            print(f"font: {path}")
            return ImageFont.truetype(path, size)
    print("font: PIL default bitmap font (DejaVu Sans Mono Bold not found)", file=sys.stderr)
    return ImageFont.load_default(size)


def make_icon(size: int) -> Image.Image:
    # Supersample 4x, then downscale with LANCZOS for clean edges.
    ss = 4
    big = size * ss
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    radius = int(round(big * RADIUS_RATIO))
    draw.rounded_rectangle([0, 0, big - 1, big - 1], radius=radius, fill=BG)
    font_size = int(round(big * FONT_RATIO))
    font = pick_font(font_size)
    spacing = int(round(big * LETTER_SPACING))
    # Draw the two "f" glyphs with the favicon's -1/32 letter-spacing.
    # (Draw each glyph separately so the negative spacing is exact.)
    bbox_f = draw.textbbox((0, 0), "f", font=font)
    w_f = bbox_f[2] - bbox_f[0]
    h_f = bbox_f[3] - bbox_f[1]
    total_w = 2 * w_f + spacing
    x0 = (big - total_w) // 2 - bbox_f[0]
    # favicon.svg: text y=22 on a 32px canvas (baseline), so the glyph top
    # sits at (22 - cap-height)/32 of the canvas. Reproduce by centering
    # the glyph box on the same baseline offset.
    baseline = int(round(big * 22 / 32))
    y0 = baseline - bbox_f[3]
    draw.text((x0, y0), "f", font=font, fill=FG)
    draw.text((x0 + w_f + spacing, y0), "f", font=font, fill=FG)
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    for name, size in SIZES.items():
        path = os.path.join(ROOT, name)
        make_icon(size).save(path, format="PNG", optimize=True)
        print(f"wrote {name} ({size}x{size})")


if __name__ == "__main__":
    main()
