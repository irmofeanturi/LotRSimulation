"""Sanfte Wellen der Ebenen für export_gebirge.py: Auch flaches Land hat Rücken und Mulden, Hügelland mehr als Acker und Steppe.

An Wasser, Wegen und Orten läuft der Boden auf 0 aus. Dort liegen Linien, Namen und Bauten, sie dürfen nicht verrutschen.
Kein Hang ist steiler als etwa 1 zu 3, deshalb verdeckt keine Welle etwas.
"""

import glob
import os
import re

import numpy as np

ZELLE = 4            # Daten-Pixel je Wert
HOCH = {0: 4.6, 1: 3.6, 2: 5.0, 3: 4.2, 4: 0.5, 5: 5.2, 6: 5.6, 7: 4.4, 8: 9.5, 9: 6.0, 10: 5.0, 11: 2.0}  # Höhe je Landart, siehe class_ids im Manifest
WEIT = {"Osgiliath": 24, "Rammas": 32, "Minas Tirith": 14, "Isengard": 16, "Rivendell": 24}
RAND, HANG = 2.4, 0.42  # so weit bleibt es neben Wasser und Wegen flach, danach steigt der Boden höchstens so steil


def _abstand(fest, weit):
    """Abstand zur nächsten festen Stelle, in Feldern, genau bis `weit`."""
    f = np.where(fest, 0, 1e4).astype(np.float32)
    n = np.arange(f.shape[0], dtype=np.float32)[:, None]
    ab = np.minimum(np.minimum.accumulate(f - n, 0) + n, (np.minimum.accumulate((f + n)[::-1], 0))[::-1] - n) ** 2
    aus = ab.copy()
    for k in range(1, weit + 1):
        aus[:, k:] = np.minimum(aus[:, k:], ab[:, :-k] + k * k)
        aus[:, :-k] = np.minimum(aus[:, :-k], ab[:, k:] + k * k)
    return np.sqrt(np.minimum(aus, 1e8))


def _bauten(repo):
    """Orte mit eigenem Körper [(x, y, Halbmesser)]."""
    aus = []
    for pfad in [os.path.join(repo, "web/js/solid_sites.js"), *glob.glob(os.path.join(repo, "web/js/orte/*.js"))]:
        for zeile in open(pfad, encoding="utf-8"):
            for x, y in re.findall(r"\bat: \[([\d.]+), ([\d.]+)\]", zeile):
                c = re.search(r"clear: ([\d.]+)", zeile)
                r = float(c.group(1)) + 3 if c else 13
                name = re.match(r'\s*"?([\w\' ]+)"?: \{', zeile)
                aus.append((float(x), float(y), max(r, WEIT.get(name.group(1), 0) if name else 0)))
    text = open(os.path.join(repo, "web/js/solid_sites.js"), encoding="utf-8").read()
    for name, r in WEIT.items():  # Einträge über mehrere Zeilen
        m = re.search(r'"?%s"?: \{(.*?)\bat: \[([\d.]+), ([\d.]+)\]' % name, text, re.S)
        if m:
            aus.append((float(m.group(2)), float(m.group(3)), r))
    return aus


def wellen(h, fest, repo, weich, rauschen):
    """Höhe der Wellen je 4 Daten-Pixel, float32. h: Gebirge und Hügel, fest: Wasser 1, Wege 2, Orte 3, beide je Daten-Pixel."""
    H, W = h.shape
    form = (H // ZELLE, W // ZELLE)
    k2 = fest.reshape(H // 2, 2, W // 2, 2).max((1, 3)) > 0
    for x, y, r in _bauten(repo):
        s = (slice(max(0, int((y - r) / 2)), int((y + r) / 2) + 2), slice(max(0, int((x - r) / 2)), int((x + r) / 2) + 2))
        jj, ii = np.ogrid[s[0], s[1]]
        k2[s] |= np.hypot(ii * 2 - x, jj * 2 - y) < r
    ab = _abstand(k2, 16) * 2
    ab = ab.reshape(form[0], 2, form[1], 2).mean((1, 3))
    grenze = np.clip(ab - RAND, 0, None) * HANG
    cls = np.load(os.path.join(repo, ".mapcache/import/terrain_classes.npy"))
    cls = cls[::cls.shape[0] // form[0], ::cls.shape[1] // form[1]][:form[0], :form[1]]
    hoch = weich(np.array([HOCH.get(i, 1.5) for i in range(256)], np.float32)[cls], 4)
    rng = np.random.default_rng(1420)
    hoch *= 1 + 0.8 * rauschen(form, 60, rng)  # mal fast eben, mal bewegter
    # Lange Rücken mit runder Kuppe, dazwischen breite Mulden. Je Gegend liegen sie anders, nie in Reihen
    jj, ii = np.mgrid[0:form[0], 0:form[1]].astype(np.float32)

    def biegen(a, s):
        y, x = np.clip(jj + rauschen(form, 16, rng) * s, 0, form[0] - 1.01), np.clip(ii + rauschen(form, 16, rng) * s, 0, form[1] - 1.01)
        j, i = y.astype(int), x.astype(int)
        f, g = y - j, x - i
        return (a[j, i] * (1 - g) + a[j, i + 1] * g) * (1 - f) + (a[j + 1, i] * (1 - g) + a[j + 1, i + 1] * g) * f

    ruecken = lambda zelle, s: 1 - np.clip(np.sqrt(biegen(rauschen(form, zelle, rng), s) ** 2 + 0.0025) * 3.3, 0, 1)
    gross, klein = rauschen(form, 15, rng), rauschen(form, 4, rng)
    n = np.clip(0.55 * ruecken(11, 14) + 0.42 * ruecken(6, 7) + 0.5 * gross + 0.10 * klein, 0, 1.1)
    w = hoch * n
    w = grenze * w / np.maximum(grenze + w * 0.55, 1e-3)  # nähert sich der Grenze weich
    w = np.minimum(w, grenze)
    berg = h.reshape(form[0], ZELLE, form[1], ZELLE).max((1, 3))
    w *= np.clip(1 - weich(np.minimum(berg, 2).astype(np.float32), 0.9) / 0.9, 0, 1)  # im Gebirge zählt nur das Gelände selbst
    w = weich(w.astype(np.float32), 0.9)
    trocken = np.clip((ab - 1.5) / 3, 0, 1)
    return (w * trocken).astype(np.float32)
