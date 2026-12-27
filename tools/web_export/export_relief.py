#!/usr/bin/env python3
"""Höhenmodell der Gebirge für die Web-Karte, gezeichnet von web/js/relief_layer.js.

Schreibt .mapcache/web_vectors/relief.bin, drei Bilder hintereinander:
  4096 x 2816 uint16  Höhe, geglättet, weit weg von Gebirgen nur grob
  2048 x 1408 uint8   wie sehr hier Gebirge ist (0 Ebene, 255 Hochgebirge), mit weichem Rand
  2048 x 1408 uint8   Höhe über dem Talboden der Umgebung

Dazu rock.bin, 2048 x 1408 uint8: Höhe über dem Talboden, wo Gebirge ist, sonst 0. Damit weiß hires_worker.js, wo
kein Wald und kein Dorf steht.

  python tools/web_export/export_relief.py    braucht nur .mapcache/import
"""

import os

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(os.path.dirname(os.path.dirname(HERE)), ".mapcache")
OUT = os.path.join(CACHE, "web_vectors", "relief.bin")
ROCK = os.path.join(CACHE, "web_vectors", "rock.bin")
KLASSE = {"huegel": 8, "gebirge": 9, "vulkan": 11}
TALBODEN = 40  # Umkreis in Daten-Pixeln, in dem der Talboden gesucht wird
VOLL = 22000.0  # so viele Höheneinheiten über dem Talboden sind 255


def weich(a, sigma):
    """Gauß-Filter auf einem float32-Feld, achsenweise, ohne SciPy."""
    r = int(np.ceil(sigma * 3))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2).astype(np.float32)
    k /= k.sum()
    for achse in (0, 1):
        pad = [(r, r) if i == achse else (0, 0) for i in (0, 1)]
        b, out = np.pad(a, pad, mode="edge"), np.zeros_like(a)
        for i, w in enumerate(k):
            out += w * (b[i:i + a.shape[0]] if achse == 0 else b[:, i:i + a.shape[1]])
        a = out
    return a


def halb(a):
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def main():
    imp = os.path.join(CACHE, "import")
    h = halb(weich(np.load(os.path.join(imp, "heightmap.npy")).astype(np.float32), 1.3))
    cls = np.load(os.path.join(imp, "terrain_classes.npy"))[::4, ::4]
    wet = np.load(os.path.join(imp, "water_mask.npy"))[::4, ::4] > 0
    h4 = halb(h)
    # Talboden: kleinster Wert der Umgebung, weich verbunden
    r = TALBODEN // 4 * 2 + 1
    klein = h4
    for achse in (0, 1):
        lagen = [np.roll(klein, d, axis=achse) for d in range(-(r // 2), r // 2 + 1)]
        klein = np.minimum.reduce(lagen)
    rel = np.clip(h4 - weich(klein, 7), 0, None)
    berg = weich(((cls == KLASSE["gebirge"]) | (cls == KLASSE["vulkan"])).astype(np.float32), 3.2)
    huegel = weich((cls == KLASSE["huegel"]).astype(np.float32), 3.2)
    steil = np.clip(rel / 6000.0, 0, 1)
    gy, gx = np.gradient(weich(h4, 1.5))
    hang = np.clip(weich(np.hypot(gx, gy), 5) / 420.0 - 0.55, 0, 1)
    # Hochebenen wie Gorgoroth zählen in den Daten als Gebirge, sind aber flach: Dort bleibt der Boden der Karte
    mask = np.clip(berg * 1.5 * np.minimum(np.clip(rel / 2600.0 - 0.25, 0, 1), hang) + huegel * 0.5 * steil * hang - 0.12, 0, 1)
    mask *= 1 - np.clip(weich(wet.astype(np.float32), 1.0) * 2, 0, 1)
    # Umland mit auslaufender Höhe: Fiele sie am Rand auf 0, stünden neue Grate dort auf schwarzen Stufen
    nah = Image.fromarray((mask > 0.004).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(41)).resize(h.shape[::-1], Image.NEAREST)
    hoehe = np.where(np.asarray(nah) > 0, h, np.round(h / 256) * 256)
    with open(OUT, "wb") as f:
        f.write(np.clip(hoehe, 0, 65535).astype("<u2").tobytes())
        f.write((mask * 255).astype(np.uint8).tobytes())
        f.write((np.clip(rel / VOLL, 0, 1) * 255).astype(np.uint8).tobytes())
    with open(ROCK, "wb") as f:
        f.write(np.where(mask > 0.3, np.clip(rel / VOLL * 255, 1, 255), 0).astype(np.uint8).tobytes())
    print(f"[export_relief] {OUT} | {os.path.getsize(OUT) / 1e6:.1f} MB | Gebirge {float((mask > 0.3).mean()) * 100:.1f} % der Karte")


if __name__ == "__main__":
    main()
