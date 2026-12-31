#!/usr/bin/env python3
"""Draws every pixel picture on the BugRaiser site. One PNG pixel is one block on the page.

    python3 make_art.py OUT_FOLDER

Needs numpy and Pillow. Change the colours below and run it again to recolour the art."""
import sys, os
import numpy as np
from PIL import Image

DEEP, RED, BRIGHT, WHITE, INK = '#b30000', '#d70000', '#ff2424', '#ffffff', '#140506'
CLEAR = '#d7000000'
OUT = sys.argv[1]

def bayer(n=8):
    m = np.array([[0]])
    while m.shape[0] < n:
        m = np.block([[4*m, 4*m+2], [4*m+3, 4*m+1]])
    return (m + .5) / m.size
B = bayer()

def save(name, tone, palette):
    h, w = tone.shape
    t = np.clip(tone, 0, len(palette) - 1 - 1e-6)
    i = np.floor(t).astype(int)
    out = i + ((t - i) > np.tile(B, (h//8+1, w//8+1))[:h, :w])
    im = Image.fromarray(out.astype(np.uint8), 'P')
    flat, alpha = [], []
    for c in palette:
        c = c.lstrip('#')
        flat += [int(c[k:k+2], 16) for k in (0, 2, 4)]
        alpha.append(int(c[6:8], 16) if len(c) == 8 else 255)
    im.putpalette(flat + [0] * (768 - len(flat)))
    kw = {'transparency': bytes(alpha)} if min(alpha) < 255 else {}
    im.save(os.path.join(OUT, name), optimize=True, bits=1 if len(palette) <= 2 else 2 if len(palette) <= 4 else 4, **kw)

def grid(w, h):
    return np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)

# Hero: beetle red, a brighter glow behind the window, then the white page.
x, y = grid(224, 66)
glow = np.clip(1 - np.hypot((x - 112) / 58, (y - 42) / 24), 0, 1)
save('sky.png', np.interp(y, [19, 36, 41, 62], [0, .8, 1, 2]) + glow * .6 * np.interp(y, [0, 44, 62], [1, 1, 0]), [RED, BRIGHT, WHITE])
x, y = grid(8, 18)
save('sky-top.png', np.interp(y, [0, 17], [0, 1]), [DEEP, RED])

# Edge of a red slab on a white page.
x, y = grid(8, 16)
save('edge.png', np.interp(y, [.5, 15.5], [0, 1]), [CLEAR, RED])

# Four panels behind the step cards, 72 x 56 blocks each.
W, H = 72, 56
x, y = grid(W, H)
r = np.hypot(x - 14, y - 50)
save('panel-scan.png', 1.05 + .95 * np.cos(r / 5.2) * np.interp(r, [0, 60], [1, .55]), [DEEP, RED, BRIGHT])
save('panel-decide.png', np.interp(x * .8 + y * .6, [38, 82], [0, 2]), [WHITE, BRIGHT, RED])
d = np.minimum.reduce([np.abs(x - 12) + np.where(y < 40, 0, 99), np.abs(y - 40) + np.where((x > 12) & (x < 50), 0, 99), np.abs(x - 50) + np.where((y < 41) & (y > 14), 0, 99), np.abs(y - 14) + np.where(x > 50, 0, 99)])
save('panel-tell.png', np.interp(d, [0, 2, 16], [2, 1.55, .45]), [DEEP, RED, BRIGHT])
save('panel-send.png', np.interp(y + 5 * ((x - W/2) / (W/2)) ** 2, [16, 50], [0, 2]), [WHITE, BRIGHT, RED])

# Black card with the home screen: black at the top, red at the bottom.
x, y = grid(8, 40)
save('panel-home.png', np.interp(y, [1, 38], [0, 2]), [INK, DEEP, RED])
