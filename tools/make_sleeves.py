"""Draws the five square record sleeves on the projects wall (original art) into public/wall/*.webp

  python tools/make_sleeves.py      needs numpy, Pillow and the Impeccable `shot` tool (Chrome)
"""
import base64, math, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 1000                                    # drawing units; saved at 800 px
MARK = 'M0 0h18v41h26V0h18v100H44V59H18v41H0zM68 50 94 0h22L90 50l26 50H94z'


def words(left, right, fill):
    return (f'<g font-size="25" font-weight="600" letter-spacing="-.5" fill="{fill}"><text x="46" y="68">{left}</text><text x="954" y="68" text-anchor="end">{right}</text></g>'
            f'<path transform="translate(907 922) scale(.4)" d="{MARK}" fill="{fill}"/><text x="46" y="957" font-size="25" font-weight="600" letter-spacing="-.5" fill="{fill}">Hardik Kumar</text>')


def two_eyes():
    """a colour-vision test plate: two eyes hidden in packed dots"""
    r = np.random.default_rng(12)
    pts, out = [], ''
    grid = {}
    cell = 40

    def region(x, y):
        for cy, iris in ((345, 'r'), (655, 'b')):
            u = (x - 500) / 330
            if abs(u) < 1 and abs(y - cy) < 128 * (1 - u * u) ** .9:
                d = math.hypot(x - 500, y - cy)
                return 'p' if d < 42 else iris if d < 108 else 'w'
        return 'o'

    pal = {'r': ['#e5402a', '#f0583f', '#cf3320', '#f47a52'], 'b': ['#1d4fd6', '#3f6ff0', '#1a43b3', '#6b93ff'], 'w': ['#efe6d4', '#f7f1e4', '#dccfb4'],
           'p': ['#0b0b0c', '#1a1a1c'], 'o': ['#34423a', '#2b362f', '#47574a', '#3a3f34', '#55614c']}
    for size, tries in ((21, 5200), (15, 12000), (10, 26000), (6.5, 46000)):
        for _ in range(tries):
            x, y = r.uniform(70, 930), r.uniform(70, 930)
            if math.hypot(x - 500, y - 500) > 428 - size:
                continue
            s = size * r.uniform(.82, 1.1)
            gx, gy = int(x // cell), int(y // cell)
            near = (p for i in (-1, 0, 1) for j in (-1, 0, 1) for p in grid.get((gx + i, gy + j), ()))
            if any((x - a) ** 2 + (y - b) ** 2 < (s + c + 2.2) ** 2 for a, b, c in near):
                continue
            k = region(x, y)
            if s > 9 and any(region(x + s * .8 * math.cos(t), y + s * .8 * math.sin(t)) != k for t in (0, 1.57, 3.14, 4.71)):
                continue
            grid.setdefault((gx, gy), []).append((x, y, s))
            out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{s:.1f}" fill="{r.choice(pal[k])}"/>'
    return f'<rect width="1000" height="1000" fill="#141414"/>{out}' + words('Two Eyes', '3D game', '#efe6d4')


def raasta():
    """contour map with one clear route; the contours are painted in afterwards"""
    route = 'M-20 792H208a46 46 0 0 0 46-46V640a46 46 0 0 1 46-46h128a46 46 0 0 0 46-46V428a46 46 0 0 1 46-46h150'
    return ('<rect width="1000" height="1000" fill="#f5d92d"/>'
            f'<path d="{route}" fill="none" stroke="#f5d92d" stroke-width="84"/><path d="{route}" fill="none" stroke="#141414" stroke-width="46" stroke-linecap="round"/>'
            f'<path d="{route}" fill="none" stroke="#f5d92d" stroke-width="5" stroke-dasharray="20 19"/>'
            '<circle cx="254" cy="690" r="39" fill="#f5d92d" stroke="#141414" stroke-width="19"/>'
            '<ellipse cx="670" cy="384" rx="66" ry="17" fill="#141414" opacity=".28"/><g transform="translate(670 382) scale(1.42)"><path d="M0 0C-44-72-74-100-74-148a74 74 0 0 1 148 0C74-100 44-72 0 0Z" fill="#e5402a"/><circle cy="-148" r="29" fill="#f5d92d"/></g>'
            + words('Raasta', 'Campus map', '#141414'))


def mind_type():
    t = 'font-size="{}" font-weight="700" letter-spacing="-30"'
    return ('<defs><clipPath id="A"><text x="-58" y="800" font-size="980" font-weight="700">A</text></clipPath></defs><rect width="1000" height="1000" fill="#1d4fd6"/>'
            '<g stroke="#efe6d4" stroke-width="2.5" opacity=".45"><path d="M0 93H1000M0 270H1000M0 800H1000M0 978H1000"/></g>'
            '<text x="-58" y="800" font-size="980" font-weight="700" fill="#efe6d4">A</text><text x="452" y="800" font-size="980" font-weight="700" fill="#e5402a">a</text>'
            '<g clip-path="url(#A)"><text x="452" y="800" font-size="980" font-weight="700" fill="#141414">a</text></g>'
            + words('Mind Type', 'Typography', '#efe6d4'))


def rawnazar():
    """lens iris: seven shaded blades around the opening"""
    c, R, q = 500, 372, 148
    ring = lambda r, o=0: [(c + r * math.cos(2 * math.pi * k / 7 + o), c + r * math.sin(2 * math.pi * k / 7 + o)) for k in range(7)]
    a, s, defs = ring(q, -.2), '', ''
    for k in range(7):
        p0, p1 = a[k], a[(k + 1) % 7]
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        n = math.hypot(dx, dy)
        e = (p0[0] + dx / n * 620, p0[1] + dy / n * 620)
        prev = a[k - 1]
        ex, ey = p0[0] - prev[0], p0[1] - prev[1]
        f = (prev[0] + ex / n * 620, prev[1] + ey / n * 620)
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        nx, ny = mx - c, my - c
        m = math.hypot(nx, ny)
        defs += (f'<linearGradient id="b{k}" gradientUnits="userSpaceOnUse" x1="{mx:.0f}" y1="{my:.0f}" x2="{mx + nx / m * 250:.0f}" y2="{my + ny / m * 250:.0f}">'
                 '<stop stop-color="#5b5a57"/><stop offset=".12" stop-color="#2d2c2b"/><stop offset="1" stop-color="#121212"/></linearGradient>')
        s += f'<path d="M{p0[0]:.1f} {p0[1]:.1f}L{e[0]:.1f} {e[1]:.1f}L{f[0]:.1f} {f[1]:.1f}Z" fill="url(#b{k})" stroke="#0a0a0a" stroke-width="3"/>'
    poly = ' '.join(f'{x:.1f},{y:.1f}' for x, y in a)
    ticks = ''.join(f'<path d="M500 {88 if k % 5 else 80}V100" stroke="#141414" stroke-width="{3 if k % 5 else 5}" transform="rotate({k * 4} 500 500)"/>' for k in range(90))
    return (f'<defs>{defs}<clipPath id="lens"><circle cx="500" cy="500" r="{R}"/></clipPath><radialGradient id="glow"><stop stop-color="#ff7a4d"/><stop offset=".75" stop-color="#e5402a"/><stop offset="1" stop-color="#b92c19"/></radialGradient></defs>'
            f'<rect width="1000" height="1000" fill="#f1ece1"/>{ticks}<circle cx="500" cy="500" r="{R + 14}" fill="#141414"/><g clip-path="url(#lens)">{s}</g><polygon points="{poly}" fill="url(#glow)" stroke="#0a0a0a" stroke-width="4"/>'
            + words('RawNazar', 'Photography', '#141414'))


def coffee():
    """a hall of nested arches with one cup at the end"""
    def arch(w, top, base):
        h = w * .95
        pt = lambda u, v: f'{500 + w * u:.0f} {top + h * v:.0f}'
        return (f'M{500 - w} {base}V{top + h:.0f}C{pt(-1, .55)} {pt(-.6, .46)} {pt(-.36, .28)}C{pt(-.19, .15)} {pt(-.06, .08)} {pt(0, 0)}C{pt(.06, .08)} {pt(.19, .15)} {pt(.36, .28)}'
                f'C{pt(.6, .46)} {pt(1, .55)} {pt(1, 1)}V{base}Z')
    cols = ['#6e191b', '#8a2320', '#ab3122', '#cb4722', '#e96424', '#f58a3c', '#fbb468']
    s = ''.join(f'<path d="{arch(440 - i * 43, 118 + i * 47, 1000)}" fill="{c}"/>' for i, c in enumerate(cols))
    return (f'<rect width="1000" height="1000" fill="#4f1013"/>{s}<path d="M318 808H682V1000H318Z" fill="#4f1013"/><ellipse cx="500" cy="808" rx="182" ry="15" fill="#7a1f1c"/>'
            '<g transform="translate(492 688) scale(.86)" fill="none" stroke="#fdf3e0"><path d="M-112-40H96C96 78 52 122-8 122S-112 78-112-40Z" fill="#fdf3e0" stroke="none"/><path d="M94-12h20c58 0 52 84-42 84" stroke-width="20"/><path d="M-150 138h284" stroke-width="15" stroke-linecap="round"/>'
            '<path d="M-42-78c-28-40 26-60 0-106M24-78c-28-40 26-60 0-106" stroke-width="13" stroke-linecap="round" stroke="#4f1013" opacity=".8"/></g>'
            + words('Coffee Darbar', 'Café', '#fbe3c4'))


def contours(img):
    """thin height lines behind the Raasta route"""
    n = img.width
    r = np.random.default_rng(5)
    f = np.zeros((n, n))
    for cells, amp in ((4, 1), (8, .34)):
        f += amp * np.asarray(Image.fromarray(r.random((cells, cells)).astype('f')).resize((n, n), Image.BICUBIC))
    gy, gx = np.gradient(f)
    g = np.hypot(gx, gy) + 1e-7
    lv = f / .062
    d = np.abs(lv - np.round(lv)) * .062 / g
    heavy = np.round(lv) % 4 == 0
    line = np.clip((np.where(heavy, 2.6, 1.3) - d) + .5, 0, 1) * np.where(heavy, .34, .22)
    a = np.asarray(img, float)
    bg = (np.abs(a - np.array([245, 217, 45])).sum(2) < 12)
    # keep a clean margin around the route and the words
    keep = np.asarray(Image.fromarray(((~bg) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(2)), float) / 255
    line = line * (1 - np.clip(keep * 1.4, 0, 1))
    return Image.fromarray((a * (1 - line[..., None]) + 20 * line[..., None]).clip(0, 255).astype('uint8'))


def finish(img, seed):
    """a little print grain and a soft light across the card"""
    n = img.width
    a = np.asarray(img, float)
    r = np.random.default_rng(seed)
    grain = np.asarray(Image.fromarray((r.random((n, n)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)), float)
    grain = (grain - grain.mean()) / grain.std()
    y, x = np.mgrid[0:n, 0:n] / n
    light = 1 + .05 * np.exp(-((x * .8 + y * .6 - .42) / .2) ** 2) - .05 * np.clip(y - .5, 0, 1)
    return Image.fromarray((a * light[..., None] + grain[..., None] * 2.6).clip(0, 255).astype('uint8'))


ART = {'two-eyes': two_eyes, 'raasta': raasta, 'mind-type': mind_type, 'rawnazar': rawnazar, 'coffee-darbar': coffee}

if __name__ == '__main__':
    font = base64.b64encode(open(os.path.join(ROOT, 'public', 'fonts', 'inter-tight.woff2'), 'rb').read()).decode()
    out = os.path.join(ROOT, 'public', 'wall')
    os.makedirs(out, exist_ok=True)
    S = 1600
    contact = Image.new('RGB', (5 * 410, 400), '#e9e9ec')
    for i, (slug, draw) in enumerate(ART.items()):
        with tempfile.TemporaryDirectory() as td:
            page = os.path.join(td, 'p.html')
            with open(page, 'w', encoding='utf8') as f:
                f.write(f'<!doctype html><meta charset=utf8><style>@font-face{{font-family:IT;font-weight:500 700;src:url(data:font/woff2;base64,{font})}}body{{margin:0;font-family:IT}}svg{{display:block}}</style><svg width="{S}" height="{S}" viewBox="0 0 1000 1000">{draw()}</svg>')
            subprocess.run([os.path.join(ROOT, '.claude', 'skills', 'impeccable', 'scripts', 'impeccable.cmd'), 'shot', page, '--viewport', f'{S}x{S}', '--out', td], check=True, capture_output=True, cwd=ROOT)
            img = Image.open(os.path.join(td, f'{S}x{S}.png')).convert('RGB')
        if slug == 'raasta':
            img = contours(img)
        img = finish(img.resize((800, 800), Image.LANCZOS), i)
        img.save(f'{out}/{slug}.webp', quality=86, method=6)
        img.resize((480, 480), Image.LANCZOS).save(f'{out}/{slug}-small.webp', quality=84, method=6)
        contact.paste(img.resize((400, 400), Image.LANCZOS), (i * 410, 0))
        print(slug, os.path.getsize(f'{out}/{slug}.webp') // 1024, 'KB')
    contact.save(os.path.join(ROOT, 'tools', '.tapes', 'sleeves-contact.png'))
