"""Build the homepage hero carousel images from the product catalogue (pdf/NATO 1.pdf).

For every insert shown on the hero slides this pulls the product photo out of the PDF together with its
transparency mask, applies the placement the PDF uses (mirroring, rotation), trims it, and cleans it up:
the catalogue photos are small (about 100-180 px), so they are enlarged with the Real-ESRGAN AI upscaler
(realesrgan-ncnn-vulkan; falls back to Lanczos + sharpening when it is not installed).
The drilling and threading lead photos are part of full-page backgrounds, so they are cut out here.

Output: assets/images/products/catalog/<family>/<name>.webp   (the codes live in HERO_SLIDES in build-pages.js)

Run:  python tools/build-hero-slides.py [name ...]     (needs PyMuPDF and Pillow; names = rebuild only those)
Real-ESRGAN: https://github.com/xinntao/Real-ESRGAN/releases (v0.2.5.0, Windows zip). Set REALESRGAN to the .exe
if it is not in the default place below.
"""
import os, sys, subprocess, tempfile
import numpy as np
import pymupdf
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, 'pdf', 'NATO 1.pdf')
OUT = os.path.join(ROOT, 'assets', 'images', 'products', 'catalog')

THUMB = 720   # longest side of an enlarged insert photo (sharp on 2x screens at the ~330 px it shows)
LEAD = 1100   # longest side of a slide's lead photo
ESRGAN = os.environ.get('REALESRGAN') or os.path.join(os.path.expanduser('~'), 'AppData', 'Local', 'realesrgan', 'app', 'realesrgan-ncnn-vulkan.exe')

# (family, file name, PDF page, image xref, kind)   kind: 'thumb' = small photo to enlarge, 'lead' = large photo
IMAGES = [
    # 01 Turning (catalogue p. 11-12 = PDF page 8, items from the tables on pages 15-20)
    ('turning', 'wnmg-sf', 8, 379, 'lead'),
    ('turning', 'cnmg-sf', 8, 387, 'thumb'), ('turning', 'cnmg-sm', 8, 383, 'thumb'),
    ('turning', 'ccmt-em', 8, 389, 'thumb'), ('turning', 'dnmg-sf', 8, 391, 'thumb'),
    ('turning', 'cnmg-pf', 8, 393, 'thumb'), ('turning', 'wnmg-43', 8, 395, 'thumb'),
    ('turning', 'wnmg-pm', 8, 385, 'thumb'), ('turning', 'tnmg-tc', 8, 398, 'thumb'),
    # 02 Cermet (PDF page 26, tables on pages 29-31)
    ('cermet', 'tngg-s-lead', 26, 819, 'lead'),
    ('cermet', 'tngg-s', 29, 878, 'thumb'), ('cermet', 'ccgt-f', 31, 899, 'thumb'),
    ('cermet', 'dcgt-u', 31, 906, 'thumb'), ('cermet', 'wnmg-hq', 30, 887, 'thumb'),
    ('cermet', 'tnmg-hq', 29, 876, 'thumb'), ('cermet', 'dcmt-hq', 31, 894, 'thumb'),
    # 03 Milling (PDF page 39, tables on pages 51-54)
    ('milling', 'hnmx', 39, 1033, 'lead'),
    ('milling', 'sdmt-gm', 53, 5275, 'thumb'), ('milling', 'rckt', 39, 1049, 'thumb'),
    ('milling', 'lnmu-mj', 51, 5199, 'thumb'), ('milling', 'snmx', 39, 1056, 'thumb'),
    ('milling', 'rt-81', 53, 5267, 'thumb'), ('milling', 'wnmu-gm', 54, 5302, 'thumb'),
    # 04 Parting & grooving (PDF page 56, overview on page 57)
    ('grooving', 'mgmn-t', 56, 5359, 'strip'), ('grooving', 'mgmn-g', 56, 5375, 'strip'),
    ('grooving', 'mgmn-cm', 56, 5367, 'strip'), ('grooving', 'mgmn-tf', 56, 5383, 'strip'),
    # 05 Drilling (PDF page 64, table on page 65)
    ('drilling', 'wcmx', 64, 5541, 'thumb'), ('drilling', 'spmg', 65, 5572, 'thumb'),
    ('drilling', 'tpmt', 64, 5543, 'thumb'), ('drilling', 'tpmx', 64, 5545, 'thumb'),
    ('drilling', 'somt-dm', 64, 5547, 'thumb'), ('drilling', 'r424', 64, 5549, 'thumb'),
    # 06 Threading (PDF page 66, tables on pages 67-69)
    ('threading', '16er-iso', 66, 5590, 'thumb'), ('threading', '22ir-iso', 66, 5596, 'thumb'),
    ('threading', '22ver-tr', 66, 5592, 'thumb'), ('threading', '27vir-tr', 69, 5633, 'thumb'),
    ('threading', '27er-q55', 66, 5588, 'thumb'), ('threading', '16er-tr', 66, 5586, 'thumb'),
    ('threading', '16ir-tr', 66, 5584, 'thumb'),
]
# Lead photos that sit inside a full-page background photo: (family, name, page, xref, crop box in image pixels)
#   t = colour difference from the background that counts as product, st = extra saturation that counts as product,
#   close = gap size sealed before the flood fill (keeps thin highlights attached to the insert)
#   open = speck size removed afterwards, polys = outlines (image pixels) the product must lie inside
CUTOUTS = [
    ('drilling', 'wcmx-lead', 64, 5538, (520, 640, 2960, 2120), dict(t=62, st=16, close=3, open=9, polys=[
        [(596, 1590), (680, 1395), (890, 1050), (1220, 828), (1376, 840), (1496, 954), (1631, 1245), (1691, 1500),
         (1712, 1860), (1646, 1974), (1550, 1956), (1280, 1911), (1010, 1866), (674, 1686)],
        [(1805, 1479), (1910, 1305), (2180, 894), (2450, 732), (2618, 750), (2750, 924), (2858, 1350), (2866, 1590),
         (2852, 1770), (2780, 1854), (2672, 1848), (2432, 1812), (2330, 1656), (2060, 1596), (1835, 1521)]])),
    ('threading', 'threading-lead', 66, 5583, (540, 95, 1050, 665), dict(t=30, st=7, close=9, polys=[[
        (582, 444), (652, 300), (662, 228), (698, 182), (826, 132), (852, 138), (858, 250), (884, 255),
        (1004, 572), (902, 640), (836, 588), (826, 548), (700, 553), (598, 478)]])),
]

# Slide 1 also shows these existing Duratec photos: (source under assets/images/products, output name, longest side, AI)
# Photos already at least twice their display size get the quick clean-up instead of Real-ESRGAN.
WELCOME = [
    ('cutouts/drilling-family', 'u-drill', 1300, False),
    ('cutouts/grooving-family', 'grooving-tools', 1300, False),
    ('cutouts/milling-inserts', 'milling-insert', 640, True),
    ('turning-grades/st-ccmt', 'st-ccmt', 640, False),
    ('turning-grades/ss-sl-ccmt', 'ss-sl-ccmt', 640, False),
]


def pil_from_xref(doc, xref):
    """The image with its soft mask as an RGBA PIL image."""
    pix = pymupdf.Pixmap(doc, xref)
    if pix.alpha:
        pix = pymupdf.Pixmap(pix, 0)
    if pix.colorspace and pix.colorspace.n != 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    smask = doc.extract_image(xref).get('smask') or 0
    if smask:
        m = pymupdf.Pixmap(doc, smask)
        if m.n != 1:
            m = pymupdf.Pixmap(pymupdf.csGRAY, m)
        mask = Image.frombytes('L', (m.width, m.height), m.samples)
        if mask.size != img.size:
            mask = mask.resize(img.size, Image.LANCZOS)
        img.putalpha(mask)
    else:
        img.putalpha(255)
    return img


def placement(doc, page, xref):
    """The first (topmost) placement of the image on the page: its transform matrix."""
    infos = [i for i in doc[page - 1].get_image_info(xrefs=True) if i['xref'] == xref]
    infos.sort(key=lambda i: i['bbox'][1])
    return infos[0]['transform']


def place(img, t):
    """Draw the image the way the PDF places it (mirroring, rotation, skew), at its native pixel density."""
    a, b, c, d, e, f = t
    W, H = img.size
    k = max(W / max(np.hypot(a, b), 1e-6), H / max(np.hypot(c, d), 1e-6))  # px per point
    corners = [(e + u * a + v * c, f + u * b + v * d) for u, v in ((0, 0), (1, 0), (0, 1), (1, 1))]
    xs, ys = [p[0] for p in corners], [p[1] for p in corners]
    ox, oy = min(xs), min(ys)
    size = (max(1, round((max(xs) - ox) * k)), max(1, round((max(ys) - oy) * k)))
    det = a * d - b * c
    coeffs = (W * d / (k * det), -W * c / (k * det), W * (d * (ox - e) - c * (oy - f)) / det,
              -H * b / (k * det), H * a / (k * det), H * (-b * (ox - e) + a * (oy - f)) / det)
    # premultiply so transparent pixels do not bleed dark fringes during resampling
    return unpremul(premul(img).transform(size, Image.AFFINE, coeffs, resample=Image.BICUBIC))


def premul(img):
    a = np.asarray(img, dtype=np.float32)
    a[..., :3] *= a[..., 3:4] / 255
    return Image.fromarray(a.round().astype(np.uint8), 'RGBA')


def unpremul(img):
    a = np.asarray(img, dtype=np.float32)
    al = a[..., 3:4]
    a[..., :3] = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0)
    return Image.fromarray(a.clip(0, 255).round().astype(np.uint8), 'RGBA')


def trim(img, pad=0.03):
    box = img.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if not box:
        return img
    p = round(max(img.size) * pad)
    return img.crop((max(0, box[0] - p), max(0, box[1] - p), min(img.width, box[2] + p), min(img.height, box[3] + p)))


def decontaminate(img, reach=3):
    """Replace the colour of semi-transparent edge pixels with the colour just inside the product,
    so the white studio background baked into the rim does not show as a light fringe."""
    a = np.asarray(img, dtype=np.float32)
    al = a[..., 3]
    inside = Image.fromarray(((al >= 250) * 255).astype(np.uint8), 'L').filter(ImageFilter.MinFilter(3))
    w = np.asarray(inside, dtype=np.float32) / 255
    if w.sum() < 50:
        return img
    rgb = a[..., :3]
    num = np.stack([np.asarray(Image.fromarray((rgb[..., c] * w).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(reach)), dtype=np.float32) for c in range(3)], -1)
    den = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(reach)), dtype=np.float32)[..., None] / 255
    bled = num / np.maximum(den, 1e-3)
    edge = ((al < 250) | (w < .5))[..., None] & (den > .04)
    a[..., :3] = np.where(edge, bled, rgb)
    return Image.fromarray(a.clip(0, 255).round().astype(np.uint8), 'RGBA')


def smooth_alpha(alpha, size, s):
    """Enlarge a (often blocky, nearly on/off) mask into a clean edge: resample, blur away the stair steps,
    then re-sharpen with a smooth ramp. The ramp sits a little above 50 % so the rim is choked by a fraction of a pixel."""
    up = alpha.resize(size, Image.LANCZOS)
    if s > 1.05:
        up = up.filter(ImageFilter.GaussianBlur(max(.8, s * .42)))
        lo, hi = 0.40, 0.68
    else:
        lo, hi = 0.18, 0.80
    x = np.asarray(up, dtype=np.float32) / 255
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    t = t * t * (3 - 2 * t)   # smoothstep: crisp but anti-aliased
    return Image.fromarray((t * 255).round().astype(np.uint8), 'L')


def esrgan(img, passes, target=None):
    """Upscale an RGB image 4x per pass with Real-ESRGAN (realesrgan-x4plus model). Before a second pass the image is
    scaled so that pass ends at about twice the target size: same detail, far less time and memory."""
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, 'in.png')
        img.save(src)
        for i in range(passes):
            if i and target:
                im = Image.open(src)
                k = (target / 2) / max(im.size)
                if k < 1:
                    im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(src)
            dst = os.path.join(tmp, f'out{i}.png')
            r = subprocess.run([ESRGAN, '-i', src, '-o', dst, '-n', 'realesrgan-x4plus', '-t', '128', '-j', '1:1:1', '-m', os.path.join(os.path.dirname(ESRGAN), 'models')],
                               capture_output=True, text=True)
            if r.returncode or not os.path.exists(dst):
                raise RuntimeError('Real-ESRGAN failed: ' + (r.stderr or '')[-400:])
            src = dst
        return Image.open(src).convert('RGB')


def enlarge(img, longest, sharpen=True, ai=True):
    """Clean up and enlarge a catalogue photo. With Real-ESRGAN available the colour picture and the
    transparency mask are each rebuilt by the AI upscaler (smooth outlines, crisp lettering and chip breakers),
    then scaled to size. Without it: Lanczos in steps of at most 2x with light sharpening."""
    img = decontaminate(img, reach=2)
    alpha = img.getchannel('A')
    s = longest / max(img.size)
    final = (round(img.width * s), round(img.height * s))
    if ai and s > 1.05 and os.path.exists(ESRGAN):
        passes = 1 if s <= 4 else 2
        src_rgb, src_a = img.convert('RGB'), alpha
        if max(img.size) > longest / 2:   # already large: feed half the target size, the 4x pass still ends at 2x the target
            k = (longest / 2) / max(img.size)
            half = (round(img.width * k), round(img.height * k))
            src_rgb, src_a = src_rgb.resize(half, Image.LANCZOS), alpha.resize(half, Image.LANCZOS)
        rgb = esrgan(src_rgb, passes, longest).resize(final, Image.LANCZOS)
        a = esrgan(Image.merge('RGB', (src_a, src_a, src_a)), 1).convert('L').resize(final, Image.LANCZOS)
        x = np.asarray(a, dtype=np.float32) / 255
        t = np.clip((x - .22) / .56, 0, 1)
        a = Image.fromarray((t * t * (3 - 2 * t) * 255).round().astype(np.uint8), 'L')
        rgb = rgb.filter(ImageFilter.UnsharpMask(radius=max(6, round(longest / 60)), percent=12, threshold=2))  # a touch of depth
        out = rgb.convert('RGBA'); out.putalpha(a)
        return out
    rgb = img.convert('RGB')
    # flatten JPEG blocking a touch before enlarging (only on the small photos)
    if s > 1.6:
        rgb = Image.blend(rgb, rgb.filter(ImageFilter.MedianFilter(3)), .45)
    cur = rgb
    while cur.width < final[0] * .999:
        step = min(2.0, final[0] / cur.width)
        cur = cur.resize((round(cur.width * step), round(cur.height * step)), Image.LANCZOS)
        if sharpen:
            cur = cur.filter(ImageFilter.UnsharpMask(radius=1.1, percent=55, threshold=1))
    if cur.size != final:
        cur = cur.resize(final, Image.LANCZOS)
    if sharpen and s > 1.05:
        # local contrast ("clarity") brings back the depth of the ground faces and chip breakers
        cur = cur.filter(ImageFilter.UnsharpMask(radius=max(6, round(longest / 60)), percent=22, threshold=2))
        cur = cur.filter(ImageFilter.UnsharpMask(radius=.8, percent=45, threshold=2))
    out = cur.convert('RGBA')
    out.putalpha(smooth_alpha(alpha, final, s))
    return out


def cut_out(rgb, t=62, st=16, close=3, open=0, polys=None):
    """Separate a product from a light studio background: model the background from the frame, then flood-fill it."""
    a = np.asarray(rgb, dtype=np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    fr = max(4, round(min(h, w) * .03))
    edge = np.zeros((h, w), bool); edge[:fr] = edge[-fr:] = True; edge[:, :fr] = edge[:, -fr:] = True
    X, Y = xx[edge] / w, yy[edge] / h
    A = np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y], 1)
    Xa, Ya = xx / w, yy / h
    full = np.stack([np.ones_like(Xa), Xa, Ya, Xa * Xa, Ya * Ya, Xa * Ya], -1)
    bg = np.stack([full @ np.linalg.lstsq(A, a[..., ch][edge], rcond=None)[0] for ch in range(3)], -1)
    diff = np.sqrt(((a - bg) ** 2).sum(-1))
    sat = a.max(-1) - a.min(-1)
    sat_extra = sat - (bg.max(-1) - bg.min(-1))
    # product = clearly different from the background, or more coloured than it (the inserts are tinted, a grey shadow is not)
    fg = (diff > t) | (sat_extra > st)
    fgimg = Image.fromarray(np.where(fg, 255, 0).astype(np.uint8), 'L').filter(ImageFilter.MedianFilter(3))
    if close > 3:
        fgimg = fgimg.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close))
    binimg = Image.eval(fgimg, lambda v: 255 - v)
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if binimg.getpixel(seed) == 255:
            ImageDraw.floodfill(binimg, seed, 128)
    m = Image.fromarray(np.where(np.asarray(binimg) == 128, 0, 255).astype(np.uint8), 'L')
    if open:   # drop floor-shadow specks smaller than the product's features
        m = m.filter(ImageFilter.MinFilter(open)).filter(ImageFilter.MaxFilter(open))
    if polys:   # keep only what lies inside the product outlines (soft-edged)
        clip = Image.new('L', m.size, 0)
        for poly in polys:
            ImageDraw.Draw(clip).polygon(poly, fill=255)
        m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(clip.filter(ImageFilter.GaussianBlur(1.5)))), 'L')
    m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
    out = rgb.convert('RGBA'); out.putalpha(m)
    return out


def save(img, fam, name):
    os.makedirs(os.path.join(OUT, fam), exist_ok=True)
    path = os.path.join(OUT, fam, name + '.webp')
    img.save(path, 'WEBP', quality=90, method=6)
    return path, img.size


def main():
    if not os.path.exists(PDF):
        sys.exit('Missing ' + PDF)
    doc = pymupdf.open(PDF)
    only = set(sys.argv[1:])
    for fam, name, page, xref, kind in IMAGES:
        if only and name not in only:
            continue
        img = trim(place(pil_from_xref(doc, xref), placement(doc, page, xref)))
        img = enlarge(img, LEAD if kind == 'lead' else THUMB if kind == 'thumb' else 1100, sharpen=kind != 'lead')
        path, size = save(img, fam, name)
        print(f'{fam}/{name}.webp  {size[0]}x{size[1]}')
    only = set(sys.argv[1:])   # optional: build only these names, e.g. "threading-lead"
    for fam, name, page, xref, box, opts in CUTOUTS:
        if only and name not in only:
            continue
        rgb = pil_from_xref(doc, xref).convert('RGB').crop(box)
        if opts.get('polys'):
            opts = dict(opts, polys=[[(x - box[0], y - box[1]) for x, y in poly] for poly in opts['polys']])
        img = trim(cut_out(rgb, **opts), pad=.02)
        img = enlarge(img, LEAD, sharpen=True)
        path, size = save(img, fam, name)
        print(f'{fam}/{name}.webp  {size[0]}x{size[1]}  (cut out)')
    # welcome slide: enhanced copies of existing site photos (the originals stay as they are for the other pages)
    for src, name, longest, ai in WELCOME:
        if only and name not in only:
            continue
        img = trim(Image.open(os.path.join(ROOT, 'assets', 'images', 'products', src + '.webp')).convert('RGBA'), pad=.01)
        img = enlarge(img, longest, sharpen=True, ai=ai)
        path, size = save(img, 'welcome', name)
        print(f'welcome/{name}.webp  {size[0]}x{size[1]}  (from {src})')


if __name__ == '__main__':
    main()
