#!/usr/bin/env python3
"""Render the hero picture (1600x900) for each article and set "heroImage" in its JSON.

Usage: python3 scripts/make_images.py articles/2027-01-05 [more dirs/files]

Four cases (see "Illustration" in CLAUDE.md). The illustration is images/illust/<slug>.jpg:
  illustration + dataFigure  images/<slug>.jpg  illustration, navy band with the key number under it
  illustration only          images/<slug>.jpg  the illustration alone
  dataFigure only            images/<slug>.png  navy data card; "chart" draws bars (last one highlighted)
  neither                    images/<slug>.png  navy card with the topic label and the title
"""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'assets' / 'fonts'
ILLUST = ROOT / 'images' / 'illust'
RAW = 'https://raw.githubusercontent.com/yuiichirosasaki-afk/vriacademy-review-content/main/images/'

W, H = 1600, 900
BAND_H = 200
NAVY = (15, 27, 76)      # #0F1B4C card
LABEL = (169, 190, 242)  # #A9BEF2 label line
WHITE = (255, 255, 255)  # number, last bar
LIGHT = (201, 214, 247)  # #C9D6F7 sub-label
BAR = (61, 111, 232)     # #3D6FE8 bars
PALE = (142, 163, 214)   # #8EA3D6 source line
TRACK = (27, 42, 102)    # #1B2A66 ring behind a percentage
REG, SEMI, BOLD = 'IBMPlexSans-Regular.ttf', 'IBMPlexSans-SemiBold.ttf', 'IBMPlexSans-Bold.ttf'
BIG = 'SourceSerif4-Bold.ttf'


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def wrap(draw, text, fnt, max_w):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def label_line(a):
    cs = a.get('countries') or []
    place = cs[0] if len(cs) == 1 else ('Asia' if cs else '')
    return '  ·  '.join(x.upper() for x in (a['category'], place) if x)


def save(img, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.suffix == '.jpg':  # photo-like: about 100 KB, the same picture as PNG is about 500 KB
        img.save(out, 'JPEG', quality=86, optimize=True)
    else:
        img.save(out, 'PNG', optimize=True)


def render_title(a, out):
    """No illustration and no number: topic label and title."""
    img = Image.new('RGB', (W, H), NAVY)
    d = ImageDraw.Draw(img)
    pad = 96
    d.text((pad, pad), label_line(a), font=font(BOLD, 30), fill=LABEL)
    size = 92
    while size > 48 and len(wrap(d, a['title'], font(BIG, size), W - 2 * pad)) > 3:
        size -= 4
    f = font(BIG, size)
    lines = wrap(d, a['title'], f, W - 2 * pad)
    if len(lines) > 3:
        lines = lines[:3]
        lines[2] = lines[2].rstrip(' ,;:') + '…'
    step = round(size * 1.2)
    y = H - pad - step * len(lines)
    for i, line in enumerate(lines):
        d.text((pad, y + i * step), line, font=f, fill=WHITE)
    save(img, out)


def render_card(a, out):
    """The navy data card."""
    img = Image.new('RGB', (W, H), NAVY)
    d = ImageDraw.Draw(img)
    pad = 96
    bars = (a.get('chart') or {}).get('bars') or []
    left_w = 760 if bars else W - 2 * pad
    d.text((pad, pad), label_line(a), font=font(BOLD, 30), fill=LABEL)

    # big number: shrink to fit
    fig = a['dataFigure']
    size = 230
    while size > 90 and d.textlength(fig, font=font(BIG, size)) > left_w:
        size -= 6
    f_big = font(BIG, size)
    label_f = font(REG, 36)
    label_lines = wrap(d, a.get('dataLabel') or '', label_f, min(left_w, 720))[:4]
    src_f = font(REG, 24)
    src_lines = wrap(d, 'Source: ' + a['dataSource'], src_f, left_w)[:2] if a.get('dataSource') else []

    src_h = len(src_lines) * 34
    label_h = len(label_lines) * 50
    big_box = d.textbbox((0, 0), fig, font=f_big)
    y_src = H - pad - src_h
    y_label = y_src - 56 - label_h
    y_big = y_label - 28 - (big_box[3] - big_box[1])
    d.text((pad, y_big - big_box[1]), fig, font=f_big, fill=WHITE)
    for i, line in enumerate(label_lines):
        d.text((pad, y_label + i * 50), line, font=label_f, fill=LIGHT)
    for i, line in enumerate(src_lines):
        d.text((pad, y_src + i * 34), line, font=src_f, fill=PALE)

    pct = None
    if not bars:
        m = re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*%\s*', fig)
        if m:
            pct = float(m.group(1).replace(',', '.'))
    if pct is not None and 0 < pct <= 100:
        # donut on the right
        r, cx, cy, wdt = 250, W - pad - 270, H // 2 + 20, 70
        box = [cx - r, cy - r, cx + r, cy + r]
        d.arc(box, 0, 360, fill=TRACK, width=wdt)
        d.arc(box, -90, -90 + 360 * pct / 100, fill=WHITE, width=wdt)

    if bars:
        area_x0, area_x1 = W - pad - 600, W - pad
        area_top, area_bottom = pad + 120, H - pad - 50
        n = len(bars)
        gap = 28
        bw = (area_x1 - area_x0 - gap * (n - 1)) / n
        vmax = max(b['value'] for b in bars) or 1
        vf = font(SEMI, 30)
        lf = font(REG, 26)
        for i, b in enumerate(bars):
            x0 = area_x0 + i * (bw + gap)
            h = max(6, (area_bottom - area_top - 50) * b['value'] / vmax)
            y0 = area_bottom - h
            color = WHITE if i == n - 1 else BAR
            d.rectangle([x0, y0, x0 + bw, area_bottom], fill=color)
            disp = b.get('display') or str(b['value'])
            tw = d.textlength(disp, font=vf)
            d.text((x0 + (bw - tw) / 2, y0 - 44), disp, font=vf, fill=WHITE)
            lab = b.get('label') or ''
            lw = d.textlength(lab, font=lf)
            d.text((x0 + (bw - lw) / 2, area_bottom + 14), lab, font=lf, fill=PALE)

    save(img, out)


def find_illust(slug):
    for ext in ('.jpg', '.jpeg', '.png'):
        f = ILLUST / (slug + ext)
        if f.exists():
            return f
    return None


def fit_illust(src, w, h):
    """Fit an illustration into w x h without cutting its subject.

    Finds the drawn area (what differs from the plain background). If the scene does not touch
    the left/right edges, the picture is scaled so the whole scene fits the height and the plain
    background is extended sideways; otherwise it is cover-cropped around the scene."""
    sw, sh = src.size
    bg = src.getpixel((3, sh // 2))
    diff = ImageChops.difference(src, Image.new('RGB', src.size, bg)).convert('L').point(lambda v: 255 if v > 40 else 0)
    box = diff.getbbox() or (0, 0, sw, sh)
    bx0, by0, bx1, by1 = box
    cover = max(w / sw, h / sh)
    touches = bx0 < sw * 0.02 or bx1 > sw * 0.98
    scale = cover if touches else max(h / sh, min(cover, 0.92 * h / max(1, by1 - by0)))
    nw, nh = round(sw * scale), round(sh * scale)
    im = src.resize((nw, nh), Image.LANCZOS)
    cy = (by0 + by1) / 2 * scale
    y0 = int(min(max(0, cy - h / 2), nh - h))
    out = Image.new('RGB', (w, h), bg)
    if nw >= w:
        cx = (bx0 + bx1) / 2 * scale
        x0 = int(min(max(0, cx - w / 2), nw - w))
        out.paste(im.crop((x0, y0, x0 + w, y0 + h)), (0, 0))
    else:
        im = im.crop((0, y0, nw, y0 + h))
        left = (w - nw) // 2
        out.paste(im.crop((0, 0, 1, h)).resize((left, h)), (0, 0))
        out.paste(im.crop((nw - 1, 0, nw, h)).resize((w - left - nw, h)), (left + nw, 0))
        out.paste(im, (left, 0))
    return out


def render_illustrated(a, out, illust):
    """Illustration on top, navy band below with the key number. Without a number: the illustration alone."""
    src = Image.open(illust).convert('RGB')
    if not a.get('dataFigure'):
        save(fit_illust(src, W, H), out)
        return
    img = Image.new('RGB', (W, H), NAVY)
    top_h = H - BAND_H
    img.paste(fit_illust(src, W, top_h), (0, 0))
    d = ImageDraw.Draw(img)
    pad = 64
    bars = (a.get('chart') or {}).get('bars') or []
    bars_w = 400 if bars else 0

    fig = a['dataFigure']
    size = 100
    while size > 56 and d.textlength(fig, font=font(BIG, size)) > 520:
        size -= 4
    f_big = font(BIG, size)
    box = d.textbbox((0, 0), fig, font=f_big)
    fig_w, fig_h = box[2] - box[0], box[3] - box[1]
    cy = top_h + BAND_H // 2
    d.text((pad - box[0], cy - fig_h // 2 - box[1]), fig, font=f_big, fill=WHITE)

    tx = pad + fig_w + 44
    text_w = W - pad - bars_w - (40 if bars else 0) - tx
    label_f, src_f = font(REG, 30), font(REG, 20)
    label_lines = wrap(d, a.get('dataLabel') or '', label_f, text_w)[:3]
    note = ('Source: ' + a['dataSource'] + '  ·  ' if a.get('dataSource') else '') + 'AI-generated illustration'
    src_lines = wrap(d, note, src_f, text_w)[:3]
    y = cy - (len(label_lines) * 40 + 12 + len(src_lines) * 27) // 2
    for line in label_lines:
        d.text((tx, y), line, font=label_f, fill=LIGHT)
        y += 40
    y += 12
    for line in src_lines:
        d.text((tx, y), line, font=src_f, fill=PALE)
        y += 27

    if bars:
        ax0, ax1 = W - pad - bars_w, W - pad
        a_top, a_bottom = top_h + 52, H - 46
        n, gap = len(bars), 14
        bw = (ax1 - ax0 - gap * (n - 1)) / n
        vmax = max(b['value'] for b in bars) or 1
        vf, lf = font(SEMI, 20), font(REG, 18)
        for i, b in enumerate(bars):
            bx = ax0 + i * (bw + gap)
            h = max(4, (a_bottom - a_top) * b['value'] / vmax)
            d.rectangle([bx, a_bottom - h, bx + bw, a_bottom], fill=WHITE if i == n - 1 else BAR)
            disp = b.get('display') or str(b['value'])
            d.text((bx + (bw - d.textlength(disp, font=vf)) / 2, a_bottom - h - 28), disp, font=vf, fill=WHITE)
            lab = b.get('label') or ''
            d.text((bx + (bw - d.textlength(lab, font=lf)) / 2, a_bottom + 8), lab, font=lf, fill=PALE)

    save(img, out)


def main():
    files = []
    for arg in sys.argv[1:] or ['articles']:
        p = Path(arg)
        files += sorted(p.rglob('*.json')) if p.is_dir() else [p]
    for f in files:
        a = json.loads(f.read_text(encoding='utf-8'))
        illust = find_illust(a['slug'])
        out = ROOT / 'images' / f"{a['slug']}{'.jpg' if illust else '.png'}"
        if illust:
            render_illustrated(a, out, illust)
        elif a.get('dataFigure'):
            render_card(a, out)
        else:
            render_title(a, out)
        a['heroImage'] = RAW + out.name
        f.write_text(json.dumps(a, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f"{f}: {out.relative_to(ROOT)}{' (illustrated)' if illust else ''}")


if __name__ == '__main__':
    main()
