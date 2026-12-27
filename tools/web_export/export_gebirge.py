#!/usr/bin/env python3
"""Formt die Gebirge der Web-Karte: Höhenmodell und Grate aus web/js/gebirge/*/gebirge.js, durch Regen und Flüsse abgetragen.

Wasser läuft bergab, sammelt sich und schneidet Täler ein. So entstehen Kämme mit Seitengraten wie bei echten Bergen.
Flüsse, Wege und Orte der Karte sind dabei fest: Sie liegen im Talgrund.

Schreibt .mapcache/web_vectors/gebirge.bin (kleinste Stelle zuerst):
  32 x 22 int16         Nummer der Kachel zu je 256 Daten-Pixeln, -1 ohne Berge
  n x 264 x 264 uint16  Höhe in 1/1000 Daten-Pixeln, 4 Pixel Rand, je Reihe als Unterschied zum linken Nachbarn
  4096 x 2816 uint8     Höhe in 1/8 Daten-Pixeln für hires_worker.js, damit Zeichnungen auf dem Hang stehen

Ein Arbeitsordner (.mapcache ist dort ein Verweis) schreibt nach .gelaende/ im eigenen Ordner, nie in den gemeinsamen
Cache. web/server.py nimmt diese Datei, wenn es sie gibt. So sieht jede Sitzung ihr eigenes Gelände.

  python tools/web_export/export_gebirge.py                         ganze Karte, etwa eine Minute
  python tools/web_export/export_gebirge.py teil x0,y0,x1,y1        nur dieser Ausschnitt, der Rest bleibt
  python tools/web_export/export_gebirge.py probe x0,y0,x1,y1 a.png Testbild ohne Export
  python tools/web_export/export_gebirge.py quellen x0,y0,x1,y1     Bachanfänge im Gebirge mit Richtung und Umgebung

Braucht .mapcache/import und die Dateien aus export_vectors.py und export_world_data.py.
"""

import fcntl
import glob
import json
import os
import re
import sys
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.join(REPO, ".mapcache")
VEC = os.path.join(CACHE, "web_vectors")
sys.path.insert(0, HERE)
from proj import lnglat_to_data  # noqa: E402

EIGEN = os.path.join(REPO, ".gelaende")
OUT = os.path.join(EIGEN if os.path.islink(CACHE) else VEC, "gebirge.bin")
DATA_W, DATA_H = 8192, 5632
VOLL = 22000.0      # so viele Höheneinheiten über dem Talboden ist ein höchster Gipfel
KLASSE = {"huegel": 8, "gebirge": 9, "vulkan": 11}
TALBODEN = 40       # Umkreis in Daten-Pixeln, in dem der Talboden gesucht wird
HUB = 13.0          # so viele Daten-Pixel ragt der höchste Gipfel nach oben
FEUER = (12.5, 17)  # Höhe und halbe Breite eines Leuchtfeuer-Bergs, sein Gipfel liegt genau unter dem Holzstoß
NB = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]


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


def gelaende_daten():
    """TERRAIN aller Gebirge. Die Dateien sind reine Daten, nur Mordor benutzt vier Kurzformen."""
    kurz = {
        "grat": lambda w, *p: {"kind": "grat", "w": w, "pts": p}, "tal": lambda w, *p: {"kind": "tal", "w": w, "pts": p},
        "gipfel": lambda x, y, r, h: {"kind": "gipfel", "at": [x, y], "r": r, "h": h}, "kar": lambda x, y, r, h: {"kind": "kar", "at": [x, y], "r": r, "h": h},
    }
    out = []
    for f in sorted(glob.glob(os.path.join(REPO, "web/js/gebirge/*/gebirge.js"))):
        s = open(f, encoding="utf-8").read()
        m = re.search(r"export const TERRAIN = (\[.*?\n?\]);", s, re.S)
        t = re.sub(r"/\*.*?\*/", "", re.sub(r"//[^\n]*", "", m.group(1)), flags=re.S)
        out += eval(re.sub(r"\b(kind|pts|at|w|r|h|e|k|steil|dicht|rau|tal)\s*:", r'"\1":', t), {"__builtins__": {}}, kurz)
    return out


def formen(hoehe, mask, d, terrain):
    """Trägt TERRAIN ins Höhenmodell ein (Felder: web/js/gebirge/README.md), auf dem Raster mit d Daten-Pixeln. hoehe in Einheiten von 22000."""
    H, W = hoehe.shape
    for t in terrain:
        k = t["kind"]
        if k in ("spitze", "hoch", "art"):
            continue  # wirken erst auf die fertige Ausgangsform, siehe rechnen()
        pts = t.get("pts") or [t["at"]]
        r = t.get("r", t.get("w"))
        rr = (max(r) if isinstance(r, (list, tuple)) else r) * 2.2
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        i0, i1 = max(0, int((min(xs) - rr) / d)), min(W, int((max(xs) + rr) / d) + 2)
        j0, j1 = max(0, int((min(ys) - rr) / d)), min(H, int((max(ys) + rr) / d) + 2)
        if i1 <= i0 or j1 <= j0:
            continue
        x = ((np.arange(i0, i1) + 0.5) * d)[None, :]
        y = ((np.arange(j0, j1) + 0.5) * d)[:, None]
        hs, ms = hoehe[j0:j1, i0:i1], mask[j0:j1, i0:i1]
        if k in ("grat", "tal"):
            best, hh = np.full(hs.shape, 1e9), np.zeros(hs.shape)
            for a, b in zip(pts, pts[1:]):
                ax, ay, ah = (*a, 0)[:3]
                bx, by, bh = (*b, 0)[:3]
                dx, dy = bx - ax, by - ay
                tt = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy or 1), 0, 1)
                q = np.hypot(x - ax - tt * dx, y - ay - tt * dy)
                nah = q < best
                best, hh = np.where(nah, q, best), np.where(nah, ah + (bh - ah) * tt, hh)
            if k == "grat":
                q = np.maximum(0, 1 - best / (t["w"] * 2))
                hs += (hh * q ** 1.3 * 1000 / VOLL).astype(np.float32)
                np.maximum(ms, np.minimum(1, q * 2.2), out=ms, casting="same_kind")
            else:
                q = np.clip(2 - best / t["w"], 0, 1)
                hs -= (hh * q * q * (3 - 2 * q) * 1000 / VOLL).astype(np.float32)
        elif k == "frei":
            rx, ry = r if isinstance(r, (list, tuple)) else (r, r)
            q = np.clip((np.hypot((x - pts[0][0]) / rx, (y - pts[0][1]) / ry) - 0.8) / 0.6, 0, 1)
            ms *= (q * q * (3 - 2 * q)).astype(np.float32)
        else:
            q = np.hypot(x - pts[0][0], y - pts[0][1]) / r
            if k == "gipfel":
                q = np.maximum(0, 1 - q)
                hs += (t["h"] * q ** 1.4 * 1000 / VOLL).astype(np.float32)
                np.maximum(ms, np.minimum(1, q * 2.2), out=ms, casting="same_kind")
            else:
                hs -= (t["h"] * np.maximum(0, 1 - q ** 2) * 1000 / VOLL).astype(np.float32)
    np.maximum(hoehe, 0, out=hoehe)


def feste_linien(d, W, H, gipfel):
    """Raster der Flüsse (1), Wege (2) und Orte (3)."""
    im = Image.new("L", (W, H), 0)
    dr = ImageDraw.Draw(im)
    lade = lambda f: json.load(open(os.path.join(VEC, f + ".geojson"), encoding="utf-8"))["features"]
    P = lambda l: [tuple(v / d for v in lnglat_to_data(*c)) for c in l]
    for f in lade("symbols"):
        p = f["properties"]
        if p.get("name_de") and p["cat"] in ("landmark", "village", "ruin", "vignette"):
            x, y = lnglat_to_data(*f["geometry"]["coordinates"])
            r = 7
            if any(max(abs(a - x), abs(b - y)) < min(26, r0 + 9) for a, b, r0, *_ in gipfel):
                continue  # der Ort lehnt sich an seinen Berg
            dr.ellipse([(x - r) / d, (y - r * 0.5) / d, (x + r) / d, (y + r * 0.8) / d], fill=3)
    for f in lade("roads"):
        if f["properties"]["kind"] != "fort_wall":
            dr.line(P(f["geometry"]["coordinates"]), fill=2, width=max(1, round(3 / d)))
    for f in lade("water"):
        g, k = f["geometry"], f["properties"]["kind"]
        if g["type"] == "Polygon":
            dr.polygon(P(g["coordinates"][0]), fill=1)
        elif k == "stream":
            for l in g["coordinates"]:
                dr.line(P(l), fill=1, width=max(1, round(2 / d)))
    return np.asarray(im)


def spitzen(terrain):
    """Berge mit fester Höhe: [x, y, halbe Breite, Höhe, Schärfe]. Dazu die Leuchtfeuer, ihr Gipfel liegt unter dem Holzstoß."""
    welt = json.load(open(os.path.join(VEC, "world_data.json"), encoding="utf-8"))
    h, r = FEUER
    eigene = [(*t["at"], t["r"], t["h"], t.get("e", 1.15)) for t in terrain if t["kind"] == "spitze"]
    return eigene + [(p["pos_1x"][0], p["pos_1x"][1] + 2.5 + h, r, h, 1.15) for p in welt["atmosphere"]["beacons"]["peaks"]]


def baeche():
    """Alle Bachstücke [(Punkte, Breite)] und ihre Anfänge im Land [(x, y, dx, dy)], dx und dy zeigen bergauf."""
    F = json.load(open(os.path.join(VEC, "water.geojson"), encoding="utf-8"))["features"]
    st = [([lnglat_to_data(*c) for c in l], f["properties"]["w"]) for f in F if f["properties"]["kind"] == "stream" for l in f["geometry"]["coordinates"]]
    flaechen = [[lnglat_to_data(*c) for c in f["geometry"]["coordinates"][0]] for f in F if f["properties"]["kind"] == "river_body"]
    ende = {}
    for l, w in st:
        for a, b in ((l[0], l[min(3, len(l) - 1)]), (l[-1], l[max(-4, -len(l))])):
            ende.setdefault((round(a[0], 1), round(a[1], 1)), []).append((a, b, w))
    schmal = min(w for _, w in st)
    anfang = []
    for e in ende.values():
        if len(e) == 1 and e[0][2] <= schmal * 2.5:
            (ax, ay), (bx, by), _ = e[0]
            n = np.hypot(ax - bx, ay - by) or 1
            anfang.append((ax, ay, (ax - bx) / n, (ay - by) / n))
    return st, flaechen, anfang


def talform(d, W, H, st, flaechen, anfang, breite):
    """Wie viel vom Berg neben dem Wasser stehen bleibt, 0 bis 1. An der Quelle eine enge Kerbe, flussab ein weiter Grund.

    Über der Quelle zieht sich eine Mulde den Hang hinauf, der Talschluss. breite: Faktor je Stelle (Feld `tal` in "art").
    """
    im, oben = Image.new("L", (W, H), 255), Image.new("L", (W, H), 255)
    dr, do = ImageDraw.Draw(im), ImageDraw.Draw(oben)
    P = lambda l: [(x / d, y / d) for x, y in l]
    weit = []
    for l, w in st:
        x, y = l[len(l) // 2]
        weit.append((P(l), (4.5 + 21 * min(1, w / 2.6) ** 0.8) * breite(x, y) / d))
    for n in range(12, 0, -1):
        q = n / 12
        t = np.clip((q - 0.14) / 0.86, 0, 1)
        wert = int(255 * (0.05 + 0.95 * t * t * (3 - 2 * t)))
        for l in flaechen:
            dr.line(P(l), fill=wert, width=max(1, round(2 * q * 22 / d)))
        for l, r in weit:
            g = max(1, round(2 * q * r))
            dr.line(l, fill=wert, width=g)
            for x, y in l:
                dr.ellipse([x - g / 2, y - g / 2, x + g / 2, y + g / 2], fill=wert)
        for x, y, dx, dy in anfang:
            for m in range(8, -1, -1):
                r, u = (7 - m * 0.45) * q * breite(x, y) / d, m * 2.2
                cx, cy = (x + dx * u) / d, (y + dy * u) / d
                do.ellipse([cx - r, cy - r, cx + r, cy + r], fill=int(255 * min(1, 0.2 + 0.8 * max(t * t * (3 - 2 * t), m / 9))))
    a = np.minimum(np.asarray(im), np.asarray(oben)).astype(np.float32) / 255
    return np.clip(weich(a, 2.5 / d), 0, 1)


def felder(terrain, form, d):
    """Eigenart der Gebirge aus "art": { steil, dicht, rau, tal } als Raster, 1 ist normal, dazu "hoch" als Faktor der Höhe."""
    F = {k: np.ones(form, np.float32) for k in ("steil", "dicht", "rau", "hoch")}
    for t in terrain:
        if t["kind"] not in ("art", "hoch"):
            continue
        x, y = t["at"]
        rx, ry = t["r"]
        s = (slice(max(0, int((y - ry * 1.3) / d)), max(0, int((y + ry * 1.3) / d) + 1)), slice(max(0, int((x - rx * 1.3) / d)), max(0, int((x + rx * 1.3) / d) + 1)))
        jj, ii = np.ogrid[s[0].start:min(s[0].stop, form[0]), s[1].start:min(s[1].stop, form[1])]
        g = np.clip((1.2 - np.hypot((ii * d - x) / rx, (jj * d - y) / ry)) / 0.4, 0, 1)
        g = (g * g * (3 - 2 * g)).astype(np.float32)
        for k in F:
            v = t.get("k") if k == "hoch" and t["kind"] == "hoch" else t.get(k) if t["kind"] == "art" else None
            if v is not None:
                F[k][s] = F[k][s] * (1 - g) + v * g
    return F


def talbreite(terrain):
    arten = [t for t in terrain if t["kind"] == "art" and "tal" in t]

    def breite(x, y):
        for t in reversed(arten):
            if np.hypot((x - t["at"][0]) / t["r"][0], (y - t["at"][1]) / t["r"][1]) < 1:
                return t["tal"]
        return 1.0
    return breite


def rauschen(shape, zelle, rng):
    h, w = shape
    a = rng.random((h // zelle + 4, w // zelle + 4)).astype(np.float32)
    im = Image.fromarray(a).resize(((w // zelle + 4) * zelle, (h // zelle + 4) * zelle), Image.BICUBIC)
    return np.asarray(im)[:h, :w] - 0.5


def abfluss(h, fest, d):
    """Jede Zelle fließt zum steilsten Nachbarn. In Mulden springt das Wasser zur tiefsten Stelle der weiteren Umgebung."""
    H, W = h.shape
    n = H * W
    best, rec, lang = np.zeros((H, W), np.float32), np.arange(n, dtype=np.int32).reshape(H, W), np.full((H, W), d, np.float32)
    idx = rec.copy()
    for ring in (1, 2, 4, 8):
        offen = None if ring == 1 else (rec == idx) & ~fest
        if offen is not None and not offen.any():
            break
        for dj, di in NB:
            sj, si, l = dj * ring, di * ring, d * ring * (1.41421 if dj and di else 1)
            a = (slice(max(0, -sj), H - max(0, sj)), slice(max(0, -si), W - max(0, si)))
            b = (slice(max(0, sj), H - max(0, -sj)), slice(max(0, si), W - max(0, -si)))
            s = (h[a] - h[b]) / l
            m = s > best[a]
            if offen is not None:
                m &= offen[a]
            best[a] = np.where(m, s, best[a])
            rec[a] = np.where(m, idx[b], rec[a])
            lang[a] = np.where(m, l, lang[a])
    rec[fest] = idx[fest]
    return rec.ravel(), lang.ravel()


def stufen(rec):
    """Zellen nach Entfernung zum Auslass geordnet, eine Scheibe je Stufe."""
    n = len(rec)
    tiefe, r = (rec != np.arange(n)).astype(np.int32), rec.copy()
    while True:
        tiefe += tiefe[r]
        r2 = r[r]
        if (r2 == r).all():
            break
        r = r2
    folge = np.argsort(tiefe, kind="stable")
    return folge, np.searchsorted(tiefe[folge], np.arange(tiefe.max() + 2))


def abtragen(h, hebung, fest, d, runden, K, steil, rng):
    """Hebung gegen Abtrag (Stream-Power-Gesetz, implizit gelöst). steil: größtes Gefälle der Flanken."""
    form = h.shape
    for n in range(runden):
        rec, lang = abfluss(h, fest, d)
        folge, grenze = stufen(rec)
        flaeche = np.full(rec.shape, d * d, np.float64)
        for k in range(len(grenze) - 2, 0, -1):
            l = folge[grenze[k]:grenze[k + 1]]
            np.add.at(flaeche, rec[l], flaeche[l])
        f = (K.ravel() * np.sqrt(flaeche) / lang).astype(np.float32)
        z = (h + hebung).ravel()
        z[fest.ravel()] = h.ravel()[fest.ravel()]
        grenzwert = (steil.ravel() * lang).astype(np.float32)
        for k in range(1, len(grenze) - 1):
            l = folge[grenze[k]:grenze[k + 1]]
            u = z[rec[l]]
            z[l] = np.minimum((z[l] + f[l] * u) / (1 + f[l]), u + grenzwert[l])
        h = z.reshape(form)
    return h, flaeche.reshape(form)


def vergroessern(a, form):
    return np.asarray(Image.fromarray(a).resize(form[::-1], Image.BICUBIC))


def boden(d):
    """Ausgangshöhe (Anteil von VOLL) und Gebirgsmaske auf dem Raster mit d Daten-Pixeln, aus den Kartendaten."""
    imp = os.path.join(CACHE, "import")
    h = halb(weich(np.load(os.path.join(imp, "heightmap.npy")).astype(np.float32), 1.3))
    cls = np.load(os.path.join(imp, "terrain_classes.npy"))[::4, ::4]
    h4 = halb(h)
    r = TALBODEN // 4 * 2 + 1
    klein = h4
    for achse in (0, 1):
        klein = np.minimum.reduce([np.roll(klein, k, axis=achse) for k in range(-(r // 2), r // 2 + 1)])
    rel = np.clip(h4 - weich(klein, 7), 0, None)
    berg = weich(((cls == KLASSE["gebirge"]) | (cls == KLASSE["vulkan"])).astype(np.float32), 3.2)
    huegel = weich((cls == KLASSE["huegel"]).astype(np.float32), 3.2)
    gy, gx = np.gradient(weich(h4, 1.5))
    hang = np.clip(weich(np.hypot(gx, gy), 5) / 420.0 - 0.55, 0, 1)
    mask = np.clip(berg * 1.5 * np.minimum(np.clip(rel / 2600.0 - 0.25, 0, 1), hang) + huegel * 0.5 * np.clip(rel / 6000.0, 0, 1) * hang - 0.12, 0, 1)
    form = (DATA_H // d, DATA_W // d)
    return vergroessern(weich(rel, 1.2) / VOLL, form).copy(), np.clip(vergroessern(mask, form), 0, 1).copy()


def ausschnitt(a, k):
    return a[k[1]:k[3], k[0]:k[2]]


def freie_sicht(h, fest, d):
    """Südlich von Flüssen, Wegen und Orten steigen die Berge nur so steil an, dass sie nichts davon verdecken."""
    offen = np.where(fest > 0, h + 0.4, 1e3).astype(np.float32)
    s, q = np.float32(0.9 * d), np.float32(1.5 * d)
    for j in range(1, h.shape[0]):
        o = offen[j - 1]
        seite = np.minimum(np.concatenate([o[1:], o[-1:]]), np.concatenate([o[:1], o[:-1]])) + q
        np.minimum(offen[j], np.minimum(o + s, seite), out=offen[j])
    return np.minimum(h, offen)


def form_geben(ziel, fest, start, d, runden, rausch, neu, F):
    """Eine Stufe der Abtragung auf dem Raster mit d Daten-Pixeln."""
    fl = (fest > 0) | (ziel < 0.12)
    fl[[0, -1]] = fl[:, [0, -1]] = True
    tal = np.where(fest == 1, 0.02, np.where(fest == 2, 0.10, np.where(fest == 3, 0.06, 1))) * ziel
    h = np.maximum(start + rausch * F["rau"] * ziel * neu, 0)
    h[fl] = tal[fl]
    rausch = rausch * F["rau"]
    steil = (np.float32(1.0) + rausch * 1.6) * F["steil"]
    return abtragen(h, ziel * 0.15, fl, d, runden, 0.6 * F["dicht"], np.maximum(steil, 0.3), None)


def rauschbild(form, d, rng):
    """Unruhe im Gestein, grob bis fein, etwa -0.3 bis 0.3."""
    out = np.zeros(form, np.float32)
    for zelle, a in ((26, 0.30), (9, 0.24), (3, 0.14)):
        if zelle / d >= 1.5:
            out += rauschen(form, max(2, round(zelle / d)), rng) * a
    return out


def verkleinern(a, st):
    return np.asarray(Image.fromarray(a).resize((a.shape[1] // st, a.shape[0] // st), Image.BOX))


def rechnen(kasten=None, log=print):
    """Höhe in Daten-Pixeln je Daten-Pixel, dazu die Maske auf halbem Raster.

    kasten rechnet nur einen Ausschnitt. Seine Ecken müssen durch 8 teilbar sein. Rauschen und Kacheln liegen überall
    gleich wie bei der ganzen Karte, nur nahe am Rand des Ausschnitts läuft das Wasser anders.
    """
    t0 = time.time()
    x0, y0, x1, y1 = kasten or (0, 0, DATA_W, DATA_H)
    terrain = gelaende_daten()
    gipfel = spitzen(terrain)
    hoehe, mask = boden(2)
    formen(hoehe, mask, 2, terrain)
    fest = feste_linien(1, DATA_W, DATA_H, gipfel)
    ganz = lambda d: (DATA_H // d, DATA_W // d)
    eng = lambda a, d: a[y0 // d:y1 // d, x0 // d:x1 // d]
    ziel = np.clip(hoehe, 0, 1.3) ** 0.85 * HUB * np.clip(mask * 1.6, 0, 1)
    F2 = felder(terrain, ganz(2), 2)
    ziel = np.where(ziel > 0.5, ziel * F2["hoch"], ziel).astype(np.float32)
    ziel = np.minimum(ziel, 18) * talform(2, DATA_W // 2, DATA_H // 2, *baeche(), talbreite(terrain))
    ziel, mask, fest = eng(ziel, 2).astype(np.float32), eng(mask, 2), eng(fest, 1)
    F2 = {k: eng(a, 2) for k, a in F2.items()}
    jj, ii = np.ogrid[:ziel.shape[0], :ziel.shape[1]]
    for x, y, r, h, e in gipfel:
        q = np.hypot(ii * 2 + 1 + x0 - x, (jj * 2 + 1 + y0 - y) * 1.15) / r
        if q.min() > 1.7:
            continue
        kegel = h * 0.92 * np.maximum(0, 1 - q) ** e
        ziel = np.maximum(np.minimum(ziel, np.where(q < 1.6, np.maximum(h * 0.55, kegel), 1e3)), kegel).astype(np.float32)
    log(f"Ausgangsform {time.time() - t0:.1f} s")
    H, W = fest.shape
    grob = lambda st: fest[:H // st * st, :W // st * st].reshape(H // st, st, W // st, st).max(axis=(1, 3))
    out = None
    for d, runden in ((8, 45), (4, 22), (2, 10)):
        z, F = (ziel, F2) if d == 2 else (verkleinern(ziel, d // 2), {k: verkleinern(a, d // 2) for k, a in F2.items()})
        h = z * 0.45 if out is None else vergroessern(out, z.shape)
        unruhe = eng(rauschbild(ganz(d), d, np.random.default_rng(1944 + d)), d)
        out, _ = form_geben(z, grob(d), h, d, runden, unruhe, 0.5 if out is None else 0.25, F)
        log(f"Raster {d}: {time.time() - t0:.1f} s, höchster {out.max():.1f}")
    # zurück auf die gewünschte Höhe, ohne die Form zu verwischen
    out = out * np.clip(weich(ziel, 7) / np.maximum(weich(out, 7), 0.3), 0.3, 2.2)
    # letzte Stufe in Kacheln, nur wo Berge sind
    fein = np.zeros((H, W), np.float32)
    fleck = rauschen((DATA_H, DATA_W), 3, np.random.default_rng(1954))
    K, R = 256, 48
    for j in range(0, H, K):
        for i in range(0, W, K):
            a = [max(0, j - R), min(H, j + K + R), max(0, i - R), min(W, i + K + R)]
            sl, hs = (slice(a[0], a[1]), slice(a[2], a[3])), (slice(a[0] // 2, a[1] // 2), slice(a[2] // 2, a[3] // 2))
            if ziel[hs].max() < 0.12:
                continue
            form = fest[sl].shape
            z, st = vergroessern(ziel[hs], form), vergroessern(out[hs], form)
            F = {k: vergroessern(b[hs], form) for k, b in F2.items()}
            h, _ = form_geben(z, fest[sl], st, 1, 5, fleck[y0 + a[0]:y0 + a[1], x0 + a[2]:x0 + a[3]] * 0.25, 0.16, F)
            h = np.maximum(h * 0.8 + st * 0.2, 0)
            u = (slice(j - a[0], j - a[0] + min(K, H - j)), slice(i - a[2], i - a[2] + min(K, W - i)))
            fein[j:j + K, i:i + K] = h[u]
    log(f"Raster 1: {time.time() - t0:.1f} s, höchster {fein.max():.1f}")
    for x, y, r, h, _ in gipfel:  # die Spitze selbst genau auf ihre Höhe
        x, y, r = int(x - x0), int(y - y0), int(r * 0.6)
        if r < y < H - r and r < x < W - r:
            v, u = np.ogrid[-r:r + 1, -r:r + 1]
            t = fein[y - r:y + r + 1, x - r:x + r + 1]
            t += (h - t[r, r]) * np.maximum(0, 1 - np.hypot(u, v) / r) ** 1.5
            np.minimum(t, h, out=t)
    fein = freie_sicht(fein, fest, 1)
    log(f"freie Sicht: {time.time() - t0:.1f} s")
    return fein, mask, fest


def probebild(h, mask, pfad, d, mal=3):
    """Schräg von vorn, wie später auf der Karte: jede Reihe rückt um ihre Höhe nach oben, vorn verdeckt hinten."""
    H, W = h.shape
    g = vergroessern(h, (H * mal, W * mal))
    m = np.clip(vergroessern(mask, g.shape), 0, 1)
    e = d / mal
    gy, gx = np.gradient(g, e)
    n = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    licht = np.clip((gx * 0.72 + gy * 0.30 + 0.62) * n, 0, 1.2)
    top = g / HUB
    schnee = np.clip((top - 0.42 - (1 - n) * 0.25) * 9, 0, 1)
    fels = np.array([128, 116, 104], np.float32)
    gras = np.array([122, 128, 84], np.float32)
    gr = np.clip(1 - (top - 0.10) * 10, 0, 1)[..., None]
    c = fels * (1 - gr) + gras * gr
    c = c * (1 - schnee[..., None]) + np.array([236, 236, 234]) * schnee[..., None]
    c = c * (0.34 + 0.86 * licht[..., None]) * (np.array([0.92, 0.96, 1.08]) * (1 - licht[..., None] * 0.6) + np.array([1.05, 1.0, 0.92]) * licht[..., None] * 0.6)
    a = np.clip(m * 3, 0, 1)[..., None]
    c = np.array([176, 164, 110]) * (1 - a) + c * a
    bild = np.zeros((H * mal, W * mal, 3), np.float32)
    ys, xs = np.arange(H * mal), np.arange(W * mal)
    z = np.round(ys[:, None] - g / e).astype(int)
    vor = np.vstack([z[:1], z[:-1]])
    for y in ys:
        for dz in range(0, 5):
            t = np.clip(z[y] - dz, 0, len(ys) - 1)
            ok = (z[y] - dz > vor[y]) | (dz == 0)
            bild[t[ok], xs[ok]] = c[y][ok]
    Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8)).save(pfad)


def schreiben(h):
    R, K = 4, 256
    p = np.pad(h, R)
    nr, kacheln = np.full((DATA_H // K, DATA_W // K), -1, np.int16), []
    for j in range(nr.shape[0]):
        for i in range(nr.shape[1]):
            t = p[j * K:(j + 1) * K + 2 * R, i * K:(i + 1) * K + 2 * R]
            if t.max() > 0.1:
                nr[j, i] = len(kacheln)
                t = np.clip(np.round(t * 1000), 0, 65535).astype(np.uint16)
                kacheln.append(np.diff(t, axis=1, prepend=np.uint16(0)))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    neu = OUT + ".neu"
    with open(neu, "wb") as f:
        f.write(nr.astype("<i2").tobytes())
        f.write(np.stack(kacheln).astype("<u2").tobytes())
        f.write(np.clip(np.round(halb(h) * 8), 0, 255).astype(np.uint8).tobytes())
    os.replace(neu, OUT)  # nie eine halbe Datei ausliefern
    print(f"[export_gebirge] {OUT} | {os.path.getsize(OUT) / 1e6:.1f} MB | {len(kacheln)} Kacheln")


def lesen():
    """Höhe der ganzen Karte aus der zuletzt geschriebenen Datei."""
    pfad = OUT if os.path.exists(OUT) else os.path.join(VEC, "gebirge.bin")
    b = open(pfad, "rb").read()
    R, K = 4, 256
    nr = np.frombuffer(b, "<i2", (DATA_H // K) * (DATA_W // K)).reshape(DATA_H // K, -1)
    kacheln = np.frombuffer(b, "<u2", (int(nr.max()) + 1) * (K + 2 * R) ** 2, nr.nbytes).reshape(-1, K + 2 * R, K + 2 * R)
    h = np.zeros((DATA_H, DATA_W), np.float32)
    for j, i in zip(*np.nonzero(nr >= 0)):
        h[j * K:(j + 1) * K, i * K:(i + 1) * K] = (np.cumsum(kacheln[nr[j, i]], axis=1, dtype=np.uint16) / 1000)[R:-R, R:-R]
    return h


def rahmen(k, rand):
    """Ausschnitt mit Rand, Ecken auf Vielfachen von 256, damit die Kacheln liegen wie bei der ganzen Karte."""
    return [max(0, (k[0] - rand) // 256 * 256), max(0, (k[1] - rand) // 256 * 256), min(DATA_W, -(-(k[2] + rand) // 256) * 256), min(DATA_H, -(-(k[3] + rand) // 256) * 256)]


def teil(k):
    """Rechnet einen Ausschnitt neu und blendet ihn über 24 Daten-Pixel in das vorhandene Gelände."""
    a = rahmen(k, 96)
    neu, alt = rechnen(a)[0], lesen()
    x, y = np.arange(a[0], a[2])[None, :], np.arange(a[1], a[3])[:, None]
    g = np.clip(np.minimum(np.minimum(x - k[0], k[2] - x), np.minimum(y - k[1], k[3] - y)) / 24 + 1, 0, 1).astype(np.float32)
    s = (slice(a[1], a[3]), slice(a[0], a[2]))
    alt[s] = alt[s] * (1 - g) + neu * g
    schreiben(alt)


def quellen(k):
    """Bachanfänge im Ausschnitt: Höhe des Geländes bergauf und zu beiden Seiten. Ein gutes Quelltal steigt nach allen drei Seiten an."""
    h = lesen()
    hoch = lambda x, y: h[int(np.clip(y, 0, DATA_H - 1)), int(np.clip(x, 0, DATA_W - 1))]
    for x, y, dx, dy in sorted(baeche()[2], key=lambda q: (q[1], q[0])):
        if not (k[0] < x < k[2] and k[1] < y < k[3]):
            continue
        oben, l, r = (max(hoch(x + ex * t, y + ey * t) for t in range(4, 26, 2)) for ex, ey in ((dx, dy), (dy, -dx), (-dy, dx)))
        if max(oben, l, r) > 1:
            print(f"{x:7.0f} {y:6.0f}  bergauf {oben:4.1f}  links {l:4.1f}  rechts {r:4.1f}  " + ("" if oben > 1.5 and min(l, r) > 1 else "kein Talschluss"))


if __name__ == "__main__":
    was = sys.argv[1] if len(sys.argv) > 1 else "alles"
    k = [int(float(v)) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
    if was not in ("alles", "teil", "probe", "quellen") or (was != "alles" and not k):
        sys.exit(__doc__)
    if was == "quellen":
        quellen(k)
        sys.exit()
    with open(os.path.join(VEC, "gebirge.lock"), "w") as sperre:  # braucht viel Speicher: immer nur eine Rechnung auf dem Rechner
        fcntl.flock(sperre, fcntl.LOCK_EX)
        if was == "probe":
            a = rahmen(k, 0)
            h, m, f = rechnen(a)
            probebild(h, m, sys.argv[3], 1, 2)
        elif was == "teil":
            teil(k)
        else:
            schreiben(rechnen()[0])
