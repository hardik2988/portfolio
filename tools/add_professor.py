"""Prepares a professor's photo for the Semester 1 book: a see-through cutout, trimmed to the person.

  python tools/add_professor.py photo.webp kapil-gupta

The photo needs a see-through background (the pictures on the UPES faculty pages have one).
Saves public/professors/<name>.webp; then write that file name next to the professor in src/content.js.
"""
import os, sys
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def cut(src, name):
    im = Image.open(src).convert('RGBA')
    a = im.getchannel('A')
    if a.getextrema()[0] > 200:
        sys.exit(f'{src} has no see-through background')
    # stay on the person: ignore stray specks at the sides, and shave the pale fringe off the edge
    solid = a.point(lambda v: 255 if v > 60 else 0).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))
    cols = [x for x in range(im.width) if solid.crop((x, 0, x + 1, im.height)).getbbox()]
    gap = next((i for i in range(1, len(cols)) if cols[i] - cols[i - 1] > 20), len(cols))
    l, r, t = cols[0], cols[gap - 1] + 1, solid.getbbox()[1]
    im = im.crop((max(0, l - 4), max(0, t - 4), min(im.width, r + 4), im.height))
    im = im.resize((round(im.width * 800 / im.height), 800), Image.LANCZOS)
    alpha = im.getchannel('A').filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
    im.putalpha(alpha)
    im.save(os.path.join(ROOT, 'public', 'professors', name + '.webp'), quality=88, method=6)
    print(name, im.size)


if __name__ == '__main__':
    cut(*sys.argv[1:3])
