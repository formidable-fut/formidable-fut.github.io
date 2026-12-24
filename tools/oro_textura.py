#!/usr/bin/env python3
"""Fondo del modo Oro: chapa de oro cepillado iluminada como en un estudio (no es un degradado de colores).
Se calcula cuánta luz refleja cada punto (focos anchos en diagonal sobre una chapa algo combada + el rayado del cepillado)
y el color sale de la reflectancia del oro: en los brillos se aclara y en las sombras se vuelve ámbar.
Uso: python3 tools/oro_textura.py src/oro.webp"""
import sys, numpy as np, cv2
W, H = 1100, 1700; rng = np.random.default_rng(7)
def noise(sx, sy, seed, k=1):
    n = np.random.default_rng(seed).standard_normal((H // k, W // k)).astype(np.float32)
    n = cv2.resize(cv2.GaussianBlur(n, (0, 0), sx / k, sigmaY=sy / k), (W, H), interpolation=cv2.INTER_CUBIC); return (n - n.mean()) / n.std()
y, x = np.mgrid[0:H, 0:W].astype(np.float32); u, v = x / W, y / H
t = v + (u - .5) * .30 + noise(420, 420, 5, 8) * .035 + .05 * np.sin(u * 2.6 + .6)      # altura del reflejo: diagonal y un poco curva
g = lambda c, s: np.exp(-((t - c) / s) ** 2)
E = .60 + .44 * g(.10, .13) + .20 * g(.40, .07) + .40 * g(.60, .10) + .30 * g(.95, .12) - .07 * g(.29, .06) - .06 * g(.47, .035) - .10 * g(.78, .07)
grain = noise(120, .75, 3) * .55 + noise(34, .6, 9) * .45; E = E * (1 + grain * .022)
F0 = np.array([1.0, .715, .235], np.float32); E = np.clip(E, .3, 1.3)[..., None]
lin = E ** np.array([.95, 1.18, 1.7], np.float32) * F0 * .93; hi = np.clip(E - .80, 0, 1) * 1.15; lin = lin + hi * (np.array([1, .93, .70], np.float32) - lin)
im = (np.clip(lin, 0, 1) ** (1 / 2.2) * 255 + rng.uniform(-.6, .6, (H, W, 1))).clip(0, 255).astype(np.uint8)
cv2.imwrite(sys.argv[1], im[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 90])
