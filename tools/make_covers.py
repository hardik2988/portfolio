"""Draws the ten book covers that float on the landing page (original art) into public/books/*.webp

  python tools/make_covers.py      needs Pillow and the Impeccable `shot` tool (Chrome)
"""
import os, re, subprocess, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 600, 796
MARK = 'M0 0h18v41h26V0h18v100H44V59H18v41H0zM68 50 94 0h22L90 50l26 50H94z'
CREAM, INK, ORANGE, GREEN, LILAC, BLUE, RED, GREY, PINK, YELLOW, OX = (
    '#efe6d4', '#141414', '#f26b1d', '#1f4a3a', '#c9b8ee', '#1d4fd6', '#e5402a', '#b9b7b2', '#f08ab4', '#f5d92d', '#5d1417')


def t(lines, fill, x=44, y=104, size=78, lh=.92, anchor='start', weight=600):
    return ''.join(f'<text x="{x}" y="{y + i * size * lh:.0f}" font-size="{size}" font-weight="{weight}" letter-spacing="{-size * .045:.1f}" text-anchor="{anchor}" fill="{fill}">{l}</text>'
                   for i, l in enumerate(lines))


def cube(x, y, s, a, b, c):
    h, v = s * .866, s * .5
    return (f'<path d="M{x} {y - s}l{h} {v}l{-h} {v}l{-h} {-v}Z" fill="{a}"/><path d="M{x - h} {y - v}l{h} {v}v{s}l{-h} {-v}Z" fill="{b}"/>'
            f'<path d="M{x + h} {y - v}l{-h} {v}v{s}l{h} {-v}Z" fill="{c}"/>')


steps = ''.join(f'<rect x="{44 + i * 103}" y="{690 - i * 74}" width="103" height="{H - 690 + i * 74}" fill="{INK}" />' for i in range(5))
dots = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>' for x, y, r, f in [(120, 690, 24, CREAM), (430, 610, 24, CREAM), (170, 500, 24, CREAM), (450, 395, 24, CREAM), (300, 270, 44, YELLOW)])
shapes = (f'<rect x="44" y="300" width="160" height="160" fill="{INK}"/><circle cx="300" cy="380" r="80" fill="{RED}"/><path d="M396 460 476 300l80 160Z" fill="{BLUE}"/>'
          f'<circle cx="124" cy="556" r="80" fill="{CREAM}"/><path d="M220 636V476h160Z" fill="{YELLOW}"/><rect x="396" y="476" width="160" height="160" fill="{GREEN}"/>')

BOOKS = {
    'me': (CREAM, f'<path transform="translate(44 312) scale(4.41)" d="{MARK}" fill="{INK}"/>' + t(['Who', 'I am'], INK)),
    'do': (ORANGE, f'<rect x="60" y="330" width="290" height="290" fill="none" stroke="{INK}" stroke-width="7" stroke-dasharray="20 13"/><rect x="250" y="420" width="290" height="290" fill="{INK}"/>' + t(['What', 'I do'], INK)),
    'study': (GREEN, cube(300, 470, 118, '#f5d92d', '#efe6d4', '#f26b1d') + cube(198, 647, 118, '#efe6d4', '#1d4fd6', '#f08ab4') + cube(402, 647, 118, '#c9b8ee', '#e5402a', '#efe6d4') + t(['What', 'I study'], CREAM)),
    'goals': (LILAC, steps + f'<circle cx="508" cy="316" r="52" fill="{RED}"/>' + t(['My', 'goals'], INK)),
    'journey': (BLUE, f'<path d="M120 690C300 760 420 700 430 610S200 600 170 500S430 500 450 395S330 320 300 270" fill="none" stroke="{CREAM}" stroke-width="9"/>{dots}' + t(['My', 'journey'], CREAM)),
    'semester': (RED, f'<text x="310" y="752" font-size="690" font-weight="700" letter-spacing="-30" text-anchor="middle" fill="{CREAM}">1</text>' + t(['Semester'], INK, size=92, y=112)),
    'tools': (GREY, shapes + t(['My', 'toolkit'], INK)),
    'projects': (YELLOW, ''.join(f'<rect x="{44 + i * 103}" y="{y}" width="93" height="{H - y}" fill="{c}"/><rect x="{60 + i * 103}" y="{y + 26}" width="61" height="61" rx="{r}" fill="{k}"/>'
                         for i, (y, c, k, r) in enumerate([(330, INK, RED, 31), (330, GREEN, YELLOW, 31), (286, BLUE, CREAM, 0), (330, CREAM, INK, 31), (330, OX, ORANGE, 0)])) + t(['My', 'projects'], INK)),
    # an editing timeline: clips, keyframes and a playhead under a big play mark
    'hobby': (INK, f'<path d="M196 296 432 426 196 556Z" fill="{CREAM}"/><g><rect x="44" y="612" width="188" height="34" rx="5" fill="{BLUE}"/><rect x="242" y="612" width="314" height="34" rx="5" fill="{LILAC}"/>'
                   f'<rect x="44" y="656" width="286" height="34" rx="5" fill="{RED}"/><rect x="340" y="656" width="120" height="34" rx="5" fill="{YELLOW}"/><rect x="138" y="700" width="418" height="34" rx="5" fill="{ORANGE}"/></g>'
                   f'<g fill="{CREAM}"><path d="M102 618l11 11-11 11-11-11ZM410 618l11 11-11 11-11-11ZM246 662l11 11-11 11-11-11ZM486 706l11 11-11 11-11-11Z"/><path d="M304 590h8V756h-8ZM294 578h28v14l-14 12-14-12Z"/></g>'
                   + t(['My', 'hobbies'], CREAM)),
    'hello': (PINK, f'<path d="M300 270c150 0 256 84 256 198S450 666 300 666c-28 0-55-3-80-9l-112 74 22-122c-53-36-86-86-86-141 0-114 106-198 256-198Z" fill="{INK}"/>'
                    f'<circle cx="190" cy="468" r="25" fill="{PINK}"/><circle cx="300" cy="468" r="25" fill="{PINK}"/><circle cx="410" cy="468" r="25" fill="{PINK}"/>' + t(['Say', 'hello'], INK)),
}

def plates():
    """The same drawings without their titles, printed on the first left page of each opened book."""
    out = os.path.join(ROOT, 'public', 'books', 'plates')
    os.makedirs(out, exist_ok=True)
    one = f'<path d="M170 372 322 250h66v546H270V408l-100 72Z" fill="{CREAM}"/>'
    for name, (bg, art) in BOOKS.items():
        if name == 'projects':
            continue
        art = one if name == 'semester' else re.sub(r'<text.*?</text>', '', art)
        with open(os.path.join(out, name + '.svg'), 'w', encoding='utf8') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 226 600 570"><rect y="226" width="600" height="570" fill="{bg}"/>{art}</svg>')


if __name__ == '__main__':
    plates()
    font = open(os.path.join(ROOT, 'public', 'fonts', 'inter-tight.woff2'), 'rb').read()
    import base64
    face = f'<style>@font-face{{font-family:IT;font-weight:500 700;src:url(data:font/woff2;base64,{base64.b64encode(font).decode()})}}body{{margin:0;font-family:IT}}svg{{float:left}}</style>'
    cells = ''.join(f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{bg}"/>{art}</svg>' for bg, art in BOOKS.values())
    out = os.path.join(ROOT, 'public', 'books')
    os.makedirs(out, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        page = os.path.join(td, 'p.html')
        with open(page, 'w', encoding='utf8') as f:
            f.write(f'<!doctype html><meta charset=utf8>{face}<body style="width:{W * 4}px">{cells}')
        dim = f'{W * 4}x{H * 3}'
        subprocess.run([os.path.join(ROOT, '.claude', 'skills', 'impeccable', 'scripts', 'impeccable.cmd'), 'shot', page, '--viewport', dim, '--out', td], check=True, capture_output=True, cwd=ROOT)
        sheet = Image.open(os.path.join(td, dim + '.png')).convert('RGB')
        # the Semester 1 book is shown much larger than the others
        bg, art = BOOKS['semester']
        with open(page, 'w', encoding='utf8') as f:
            f.write(f'<!doctype html><meta charset=utf8>{face}<svg width="{W * 2}" height="{H * 2}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="{bg}"/>{art}</svg>')
        big = f'{W * 2}x{H * 2}'
        subprocess.run([os.path.join(ROOT, '.claude', 'skills', 'impeccable', 'scripts', 'impeccable.cmd'), 'shot', page, '--viewport', big, '--out', td], check=True, capture_output=True, cwd=ROOT)
        Image.open(os.path.join(td, big + '.png')).convert('RGB').save(f'{out}/semester-large.webp', quality=86, method=6)
    for i, name in enumerate(BOOKS):
        x, y = i % 4 * W, i // 4 * H
        sheet.crop((x, y, x + W, y + H)).save(f'{out}/{name}.webp', quality=86, method=6)
    print(sum(os.path.getsize(f'{out}/{n}.webp') for n in BOOKS) // 1024, 'KB for', len(BOOKS), 'covers')
    sheet.resize((1600, 1592)).save(os.path.join(ROOT, 'tools', '.tapes', 'books-contact.png'))
