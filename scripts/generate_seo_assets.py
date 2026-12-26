"""Generates supersampled PNG/ICO SEO assets for GanttGL (logo, apple-touch-icon, favicon.ico, og-image)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"
PUBLIC_DIR.mkdir(parents=True, exist_ok=True)


def lerp_color(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(len(c1)))


def draw_gradient_rounded_rect(base, box, radius, c1, c2, horizontal=True):
    x1, y1, x2, y2 = [int(v) for v in box]
    w, h = max(1, x2 - x1), max(1, y2 - y1)
    grad = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = grad.load()
    for y in range(h):
        for x in range(w):
            t = (x / max(1, w - 1)) if horizontal else ((x / max(1, w - 1) + y / max(1, h - 1)) / 2)
            r, g, b = lerp_color(c1, c2, t)
            px[x, y] = (r, g, b, 255)
    mask = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=255)
    base.paste(grad, (x1, y1), mask)


def build_logo(size=512) -> Image.Image:
    scale = 2
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw_gradient_rounded_rect(
        img, (0, 0, s, s), radius=int(s * 0.25), c1=(11, 17, 32), c2=(30, 27, 75), horizontal=False
    )
    d = ImageDraw.Draw(img)
    border_w = max(2, int(s * 0.02))
    d.rounded_rectangle(
        [border_w // 2, border_w // 2, s - border_w // 2, s - border_w // 2],
        radius=int(s * 0.24),
        outline=(148, 163, 184, 72),
        width=border_w,
    )

    # Dashed guide lines
    for gx in (0.25, 0.50, 0.75):
        x = int(s * gx)
        for y in range(int(s * 0.22), int(s * 0.78), int(s * 0.09)):
            d.line([(x, y), (x, min(y + int(s * 0.045), int(s * 0.78)))], fill=(148, 163, 184, 52), width=max(2, int(s * 0.018)))

    # 3 brand Gantt bars
    draw_gradient_rounded_rect(img, (s * 0.1875, s * 0.234, s * 0.656, s * 0.359), int(s * 0.062), (56, 189, 248), (37, 99, 235))
    draw_gradient_rounded_rect(img, (s * 0.3125, s * 0.437, s * 0.8125, s * 0.562), int(s * 0.062), (45, 212, 191), (13, 148, 136))
    draw_gradient_rounded_rect(img, (s * 0.4375, s * 0.641, s * 0.781, s * 0.766), int(s * 0.062), (167, 139, 250), (124, 58, 237))

    # Amber dot milestone
    cx, cy, cr = int(s * 0.75), int(s * 0.296), int(s * 0.047)
    d.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(251, 191, 36, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def load_font(size: int, bold=False):
    candidates = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def build_og_image(logo_512: Image.Image) -> Image.Image:
    w, h = 1200, 630
    img = Image.new("RGBA", (w, h), (6, 7, 11, 255))
    d = ImageDraw.Draw(img)

    # Subtle radial glow overlays (logo 4-color hues)
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for cx, cy, r, rgb in [
        (220, 120, 420, (37, 99, 235)),
        (1020, 130, 400, (124, 58, 237)),
        (600, 560, 440, (13, 148, 136)),
        (900, 420, 260, (217, 119, 6)),
    ]:
        for step in range(18, 0, -1):
            rr = int(r * step / 18)
            alpha = int(3 * (19 - step) / 18)
            od.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(*rgb, alpha))
    img = Image.alpha_composite(img, overlay)
    d = ImageDraw.Draw(img)

    # Grid lines
    for x in range(0, w, 48):
        d.line([(x, 0), (x, h)], fill=(148, 163, 184, 22), width=1)
    for y in range(0, h, 48):
        d.line([(0, y), (w, y)], fill=(148, 163, 184, 22), width=1)

    # Outer accent border
    d.rounded_rectangle([24, 24, w - 24, h - 24], radius=24, outline=(148, 163, 184, 50), width=2)

    # Brand logo
    logo_small = logo_512.resize((124, 124), Image.Resampling.LANCZOS)
    img.paste(logo_small, (80, 96), logo_small)

    # Typography
    f_title = load_font(68, bold=True)
    f_sub = load_font(30, bold=True)
    f_body = load_font(22, bold=False)
    f_badge = load_font(19, bold=True)

    d.text((232, 92), "GanttGL", font=f_title, fill=(248, 250, 252, 255))
    d.text((234, 174), "WebGL & Canvas Gantt Chart for React", font=f_sub, fill=(56, 189, 248, 255))
    d.text((80, 266), "Single-draw-call GPU rendering · Drag & resize · Dependencies · Workdays", font=f_body, fill=(148, 163, 184, 255))

    # Mini Gantt card preview on right-bottom / bottom
    card = (80, 336, 1120, 522)
    d.rounded_rectangle(card, radius=18, fill=(12, 16, 26, 235), outline=(148, 163, 184, 55), width=2)
    for gx in range(280, 1080, 80):
        d.line([(gx, 356), (gx, 502)], fill=(148, 163, 184, 26), width=1)
    rows = [
        (372, 290, 540, (56, 189, 248), (37, 99, 235)),
        (416, 440, 790, (45, 212, 191), (13, 148, 136)),
        (460, 620, 1020, (167, 139, 250), (124, 58, 237)),
    ]
    labels = ["Discovery", "WebGL Engine", "Launch & QA"]
    f_lbl = load_font(19, bold=True)
    for (y, x1, x2, c1, c2), lbl in zip(rows, labels):
        d.text((112, y - 2), lbl, font=f_lbl, fill=(203, 213, 225, 255))
        draw_gradient_rounded_rect(img, (x1, y, x2, y + 24), 12, c1, c2)
    # Amber milestone marker
    d.ellipse([1044, 462, 1064, 482], fill=(251, 191, 36, 255))
    # Dependency line
    d.line([(540, 384), (562, 384), (562, 428), (440, 428)], fill=(148, 163, 184, 140), width=2)

    # Bottom URL + pills
    d.text((80, 552), "ganttgl.truncgil.com", font=f_badge, fill=(241, 245, 249, 255))
    d.text((340, 552), "MIT Licensed  ·  Zero Dependencies  ·  React 18 / 19  ·  EN / TR", font=f_badge, fill=(148, 163, 184, 255))

    return img.convert("RGB")


def main():
    logo_512 = build_logo(512)
    logo_512.save(PUBLIC_DIR / "logo.png", "PNG")
    logo_512.resize((180, 180), Image.Resampling.LANCZOS).save(PUBLIC_DIR / "apple-touch-icon.png", "PNG")
    logo_512.save(PUBLIC_DIR / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    og = build_og_image(logo_512)
    og.save(PUBLIC_DIR / "og-image.png", "PNG", optimize=True)
    print("Generated logo.png, apple-touch-icon.png, favicon.ico, og-image.png")


if __name__ == "__main__":
    main()
