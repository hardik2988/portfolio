"""Cuts the pictures printed inside the books into public/figures/*.webp

  python tools/make_figures.py      needs Pillow

The sources are screenshots of Hardik's own work (tools/.shots) and the campus photos he took for RawNazar.
Each entry: name -> (source, box to keep as fractions left, top, right, bottom). Each sits at the top of a
course page.
"""
import os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS, OUT = os.path.join(ROOT, 'tools', '.shots'), os.path.join(ROOT, 'public', 'figures')
PHOTOS = os.path.join(os.path.dirname(ROOT), 'Design Foundation', 'PhotoGraphy Website', 'Photos for RawNazar')
WIDE = (960, 524)


def load(src):
    return ImageOps.exif_transpose(Image.open(os.path.join(PHOTOS if src.endswith('.jpg') else SHOTS, src))).convert('RGB')


def cut(src, size, box=(0, 0, 1, 1), at=(.5, .5)):
    im = load(src)
    im = im.crop([round(b * im.size[i % 2]) for i, b in enumerate(box)])
    return ImageOps.fit(im, size, Image.LANCZOS, centering=at)


def save(im, name):
    im.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
    print(name, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')


def grid(parts):                       # four pictures in one frame
    sheet, w, h, g = Image.new('RGB', WIDE, '#fbf8f1'), (WIDE[0] - 8) // 2, (WIDE[1] - 8) // 2, 8
    for i, (src, box) in enumerate(parts):
        sheet.paste(cut(src, (w, h), box), (i % 2 * (w + g), i // 2 * (h + g)))
    return sheet


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    full = (0, 0, 1, 1)
    save(grid([('two-eyes.png', (.04, .08, .96, .95)), ('raasta.png', full), ('mind-type.png', (.1, .06, .9, .86)), ('20261130_134637.jpg', full)]), 'design')
    save(cut('spendwise.png', WIDE), 'spendwise')
    save(cut('askeladd.png', WIDE, (.322, .495, .955, .984)), 'askeladd')
    save(cut('coffee-darbar.png', WIDE, (0, .12, .97, 1)), 'coffee')
    save(cut('20261130_134829.jpg', WIDE), 'campus')
    save(cut('kamyaabi-title.png', WIDE, (.1, .1, .9, .9)), 'kamyaabi')
    # the three projects under "How I designed this"
    BIG = (960, 600)
    save(cut('raasta-route.png', BIG, (.262, .53, .739, .955)), 'how-raasta')
    save(cut('two-eyes.png', BIG, (.0, .1, 1, 1)), 'how-two-eyes')
    rows = Image.new('RGB', BIG, '#fdf0d5')
    for i in range(4):
        rows.paste(cut(f'mind-type-{i}.png', (960, 148), (.374, .24, .927, .375)), (0, i * 151))
    save(rows, 'how-mind-type')
    # three versions of this website
    save(cut('site-tapes.png', BIG, (.1, .12, .9, .9)), 'site-first')
    save(cut('site-shelf.png', BIG, (.12, .12, .9, .82)), 'site-then')
    save(cut('site-now.png', BIG, (.1, .08, .87, .8)), 'site-now')
    # the six principles: crops of tools/.shots/way-*.png (made by tools/make_shots.cjs)
    WAY, GAP = (672, 464), 8
    bit = lambda shot, size, x0, y0, x1, y1: cut(f'way-{shot}.png', size, (x0 / 524, y0 / 313, x1 / 524, y1 / 313))
    save(bit('focal', WAY, 35, 0, 488, 313), 'way-focal')
    save(bit('ground', WAY, 0, 52, 290, 252), 'way-ground')
    save(bit('line', WAY, 95, 35, 400, 246), 'way-line')
    save(bit('control', WAY, 352, 0, 522, 117), 'way-control')
    two = Image.new('RGB', WAY, '#f4f1ea')
    half = ((WAY[0] - GAP) // 2, WAY[1])
    two.paste(bit('cover', half, 182, 34, 354, 274), (0, 0))
    two.paste(bit('ground', half, 144, 68, 270, 243), (half[0] + GAP, 0))
    save(two, 'way-contrast')
    three = Image.new('RGB', WAY, '#f4f1ea')
    small, page = (324, (WAY[1] - GAP) // 2), (WAY[0] - 324 - GAP, WAY[1])
    three.paste(bit('tiles', small, 303, 112, 361, 153), (0, 0))
    three.paste(bit('list', small, 102, 76, 248, 179), (0, small[1] + GAP))
    three.paste(bit('course', page, 97, 47, 258, 266), (324 + GAP, 0))
    save(three, 'way-similar')
