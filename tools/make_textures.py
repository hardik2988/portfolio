"""Draws two small seamless textures: woven book cloth for the covers and paper fibre for the pages.

  python tools/make_textures.py      needs Pillow and numpy
Both are see-through light and shade, so they work over any colour.
"""
import os
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'books')
rng = np.random.default_rng(7)


def soft(n, cut, stretch=(1, 1)):                      # seamless noise without detail finer than `cut`
    f = np.fft.fft2(rng.standard_normal((n, n)))
    y, x = np.meshgrid(np.fft.fftfreq(n) * stretch[0], np.fft.fftfreq(n) * stretch[1], indexing='ij')
    a = np.fft.ifft2(f * np.exp(-(np.hypot(x, y) / cut) ** 2)).real
    return a / a.std()


def save(v, name, strength):
    v = np.clip(v, -3, 3) / 3
    a = (np.abs(v) * strength * 255).astype('uint8')
    c = np.where(v > 0, 255, 0).astype('uint8')
    Image.fromarray(np.dstack([c, c, c, a]), 'RGBA').save(os.path.join(OUT, name), lossless=True, method=6)
    print(name, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


n = 192
y, x = np.mgrid[0:n, 0:n]
T = 2 * np.pi / 4                                      # a thread every four pixels
over = np.sin((x // 4 + y // 4) % 2 * np.pi + np.pi / 2)
warp, weft = np.cos(x * T) * (1 + .5 * soft(n, .05, (6, .3))), np.cos(y * T) * (1 + .5 * soft(n, .05, (.3, 6)))
save(np.where(over > 0, warp, weft) * 1.2 + .55 * soft(n, .3) + .16 * soft(n, .03), 'cloth.webp', .17)
save(soft(n, .3) + .5 * soft(n, .12), 'paper.webp', .022)
