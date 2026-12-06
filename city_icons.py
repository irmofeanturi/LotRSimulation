"""
Handgezeichnete Tolkien-Städte-, Festungs- und Wahrzeichen-Icons für die eigene Karte.

Dreistufige Zoom-Staffelung:
  - tier=0 (ab 0.85x): Herausragende Berg-Wahrzeichen im eigenen Stil (Erebor / Einsamer Berg,
    Caradhras Schneeberg, Schicksalsberg – aktiv bis Tag 185, danach erloschener normaler Berg)
  - tier=1 (ab 1.45x): Große Hauptstädte & Festungen mit jeweils eigenem ikonischem Motiv
    (Minas Tirith, Isengart, Barad-dûr [verschwindet nach Tag 185], Edoras, Helms Klamm,
     Bruchtal, Graue Anfurten / Lindon, Caras Galadhon / Lothlórien, Dol Amroth, Dol Guldur,
     Umbar, Schwarzes Tor, Pelargir, Hobbingen, Bree)
  - tier=2 (ab 2.05x): Kleinere Wahrzeichen & Pässe inkl. Geisterpass / Pfade der Toten,
    Minas Morgul, Osgiliath, Wetterspitze, Argonath, Amon Hen, Thal, Seestadt, Moria-Tore u. a.

Alle Icons werden einmalig bei 4x-Übersampling weich anti-aliased in feiner Sepia-Tinte
und gedämpften heraldischen Atlas-Farben gerendert (rein pygame, kein Pillow/numpy nötig).
"""

import math
import pygame

DATA_W = 8192.0
DATA_H = 5632.0

INK = (42, 28, 18)
INK_DARK = (24, 18, 16)
PARCH_HI = (248, 241, 222)
STONE_LT = (236, 227, 206)
STONE = (220, 210, 188)
STONE_SH = (168, 154, 132)
STONE_DARK = (106, 96, 88)
SNOW_HI = (245, 248, 253)
SNOW_SH = (194, 206, 220)
GOLD_ACC = (214, 178, 92)
GOLD_SH = (172, 138, 66)
GOLD_HI = (228, 194, 108)
DARK_IRON_LT = (74, 64, 68)
DARK_IRON = (54, 46, 50)
DARK_IRON_SH = (34, 28, 32)
EMBER = (214, 82, 36)
LAVA_HI = (244, 188, 76)
LEAF_GRN = (128, 150, 102)
LEAF_GRN_SH = (96, 116, 74)
ROHAN_GRN = (78, 114, 68)
GONDOR_BLU = (62, 96, 134)
GONDOR_BLU_SH = (46, 72, 104)
WATER_BLU = (94, 134, 158)
MORGUL_GLOW = (172, 198, 162)
MORGUL_SH = (130, 158, 122)
GHOST_MIST = (142, 194, 174)
CORSAIR_OCHRE = (200, 170, 122)
CORSAIR_OCHRE_SH = (160, 132, 88)
CORSAIR_SAIL = (44, 38, 40)

_HALO_DIRS = tuple((math.cos(i * math.pi / 4.0), math.sin(i * math.pi / 4.0)) for i in range(8))

RING_FALL_DAY = 185.85

# Kuratierte Städte, Festungen & Wahrzeichen (x, y in 1x-Datenkoordinaten 8192 x 5632)
# Hinweis: Erebor, Caradhras und Schicksalsberg sind direkt in die Kartenkacheln gezeichnet
# (kein aufgeklebtes Berg-Overlay) und erhalten hier nur eine saubere DE/EN-Beschriftung ab 1,55x.
CITIES = [
    # --- Direkt in die Karte gezeichnete Berg- & Vorzeit-Wahrzeichen (nur Beschriftung, kein Overlay-Icon) ---
    {"de": "Erebor",         "en": "Lonely Mountain", "x": 4334.9, "y": 890.0,  "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Caradhras",      "en": "Caradhras",       "x": 3659.0, "y": 1266.0, "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Berg Gundabad",  "en": "Mount Gundabad",  "x": 3722.0, "y": 782.0,  "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Schicksalsberg", "en": "Mount Doom",      "x": 4309.0, "y": 1830.0, "kind": "label_only", "tier": 1, "size": 1.0},
    {"de": "Wetterspitze",   "en": "Weathertop",      "x": 3329.5, "y": 1061.0, "kind": "label_only", "tier": 1, "size": 1.0},

    # --- Große Hauptstädte & Festungen (tier 1: ab ~1.45x) ---
    {"de": "Minas Tirith",   "en": "Minas Tirith",   "x": 4106.1, "y": 1882.9, "kind": "white_city",   "tier": 1, "size": 1.24},
    {"de": "Barad-dûr",      "en": "Barad-dûr",      "x": 4342.2, "y": 1801.4, "kind": "dark_tower",   "tier": 1, "size": 1.24, "vanish_after_fall": True},
    {"de": "Isengart",       "en": "Isengard",       "x": 3528.9, "y": 1534.3, "kind": "orthanc",      "tier": 1, "size": 1.20},
    {"de": "Minas Morgul",   "en": "Minas Morgul",   "x": 4205.0, "y": 1854.0, "kind": "morgul",       "tier": 1, "size": 1.12},
    {"de": "Edoras",         "en": "Edoras",         "x": 3680.8, "y": 1703.2, "kind": "golden_hall",  "tier": 1, "size": 1.16},
    {"de": "Helms Klamm",    "en": "Helm's Deep",    "x": 3569.0, "y": 1650.7, "kind": "helms_deep",   "tier": 1, "size": 1.14},
    {"de": "Bruchtal",       "en": "Rivendell",      "x": 3648.7, "y": 1063.7, "kind": "rivendell",    "tier": 1, "size": 1.16},
    {"de": "Caras Galadhon", "en": "Caras Galadhon", "x": 3822.0, "y": 1340.6, "kind": "lothlorien",   "tier": 1, "size": 1.16},
    {"de": "Thranduils Hallen", "en": "Elvenking's Halls", "x": 4249.0, "y": 918.5, "kind": "elvenking_halls", "tier": 1, "size": 1.14},
    {"de": "Graue Anfurten", "en": "Grey Havens",    "x": 2726.0, "y": 1025.0, "kind": "grey_havens",  "tier": 1, "size": 1.22},
    {"de": "Dol Amroth",     "en": "Dol Amroth",     "x": 3626.1, "y": 2045.3, "kind": "dol_amroth",   "tier": 1, "size": 1.12},
    {"de": "Dol Guldur",     "en": "Dol Guldur",     "x": 4031.6, "y": 1328.7, "kind": "dol_guldur",   "tier": 1, "size": 1.14},
    {"de": "Osgiliath",      "en": "Osgiliath",      "x": 4131.0, "y": 1877.0, "kind": "osgiliath",    "tier": 1, "size": 1.06},
    {"de": "Umbar",          "en": "Umbar",          "x": 3792.6, "y": 2655.7, "kind": "umbar",        "tier": 1, "size": 1.14},
    {"de": "Schwarzes Tor",  "en": "Black Gate",     "x": 4215.6, "y": 1710.1, "kind": "black_gate",   "tier": 1, "size": 1.12},
    {"de": "Hobbingen",      "en": "Hobbiton",       "x": 2986.1, "y": 1030.8, "kind": "hobbit_hole",  "tier": 1, "size": 1.04},
    {"de": "Bree",           "en": "Bree",           "x": 3205.2, "y": 1052.8, "kind": "town",         "tier": 1, "size": 1.00},
    {"de": "Pelargir",       "en": "Pelargir",       "x": 4027.0, "y": 2057.0, "kind": "town",         "tier": 1, "size": 1.02},

    # --- Kleinere Orte, Pässe & Vorzeit-Wahrzeichen (tier 2: ab Detail-Zoom ~2.05x) ---
    {"de": "Pfade der Toten", "en": "Paths of the Dead", "x": 3671.0, "y": 1764.0, "kind": "ghost_pass", "tier": 2, "size": 1.14},
    {"de": "Cirith Ungol",   "en": "Cirith Ungol",   "x": 4234.0, "y": 1849.0, "kind": "fortress",     "tier": 2, "size": 0.90},
    {"de": "Dunharg",        "en": "Dunharrow",      "x": 3677.0, "y": 1734.0, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Erech",          "en": "Erech",          "x": 3664.3, "y": 1794.1, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Argonath",       "en": "Argonath",       "x": 4046.0, "y": 1609.2, "kind": "pillars",      "tier": 2, "size": 0.98},
    {"de": "Amon Hen",       "en": "Amon Hen",       "x": 4018.0, "y": 1649.0, "kind": "ruin",         "tier": 2, "size": 0.90},
    {"de": "Cair Andros",    "en": "Cair Andros",    "x": 4130.0, "y": 1810.6, "kind": "fortress",     "tier": 2, "size": 0.90},
    {"de": "Thal",           "en": "Dale",           "x": 4356.0, "y": 916.0,  "kind": "town",         "tier": 2, "size": 0.94},
    {"de": "Seestadt",       "en": "Lake-town",      "x": 4348.8, "y": 965.9,  "kind": "town",         "tier": 2, "size": 0.94},
    {"de": "Tharbad",        "en": "Tharbad",        "x": 3293.1, "y": 1320.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Elostirion",     "en": "Elostirion",     "x": 2794.0, "y": 1080.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Annúminas",      "en": "Annúminas",      "x": 3009.2, "y": 930.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Fornost Erain",  "en": "Fornost Erain",  "x": 3153.3, "y": 933.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Ost-in-Edhil",   "en": "Ost-in-Edhil",   "x": 3470.1, "y": 1338.0, "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Carn Dûm",       "en": "Carn Dûm",       "x": 3413.6, "y": 678.0,  "kind": "label_only",   "tier": 2, "size": 0.96},
    {"de": "Moria-Westtor",  "en": "West Gate",      "x": 3626.0, "y": 1309.5, "kind": "dwarven_gate", "tier": 2, "size": 0.96},
    {"de": "Moria-Osttor",   "en": "East Gate",      "x": 3697.5, "y": 1301.5, "kind": "dwarven_gate", "tier": 2, "size": 0.96},
]


def _draw_base_shadow(s, cx, by, u):
    """Sanfte ovale Sepia-Grundschattierung mit zartem Pergament-Schimmer."""
    pygame.draw.ellipse(s, (244, 236, 216, 86), pygame.Rect(cx - 11.2 * u, by - 3.5 * u, 22.4 * u, 6.4 * u))
    pygame.draw.ellipse(s, (54, 42, 30, 58), pygame.Rect(cx - 9.4 * u, by - 2.3 * u, 18.8 * u, 4.2 * u))


def _draw_wave_lines(s, cx, by, u, lw, span=9.6, y_offsets=(0.3, 1.8)):
    """Zeichnet 1-2 geschwungene feine Wellen-/Bogenlinien in gedämpftem Schieferblau."""
    wave_col = (94, 134, 158, 170)
    wave_w = max(1, lw)
    for idx, yo in enumerate(y_offsets):
        w_span = span * (1.0 - 0.16 * idx)
        pts = []
        steps = 12
        for i in range(steps + 1):
            t = i / float(steps)
            px = cx + (-w_span + 2.0 * w_span * t) * u
            phase = t * math.pi * 2.5 + idx * 0.9
            py = by + (yo + 0.42 * math.sin(phase)) * u
            pts.append((px, py))
        pygame.draw.lines(s, wave_col, False, pts, wave_w)


def _draw_faceted_rect(s, x, y, w, h, col_lt, col_sh, outline, lw, shade_frac=0.38, border_radius=0):
    """Rechteck mit hell beleuchteter Westseite, abgedunkelter Ostseite und feiner Sepia-Kontur."""
    rect = pygame.Rect(x, y, w, h)
    pygame.draw.rect(s, col_lt, rect, border_radius=border_radius)
    sw = max(1.0, w * shade_frac)
    if border_radius <= 0:
        pygame.draw.rect(s, col_sh, pygame.Rect(x + w - sw, y, sw, h))
    else:
        pygame.draw.rect(s, col_sh, pygame.Rect(x + w - sw, y, sw, h), border_radius=border_radius)
        pygame.draw.rect(s, col_lt, pygame.Rect(x, y, w - sw * 0.65, h), border_radius=border_radius)
    pygame.draw.rect(s, outline, rect, lw, border_radius=border_radius)


def _draw_crenellations(s, x, y, w, count, tooth_h, col_lt, col_sh, outline, lw):
    """Feine Zinnenkrone entlang einer Mauer- oder Turmoberkante."""
    if count <= 0:
        return
    step = w / float(max(1, count * 2 - 1))
    tw = max(1.2, step * 1.05)
    for i in range(count):
        tx = x + i * 2.0 * step
        col = col_sh if i >= count - 1 and count > 1 else col_lt
        tr = pygame.Rect(tx, y - tooth_h, tw, tooth_h)
        pygame.draw.rect(s, col, tr)
        pygame.draw.rect(s, outline, tr, max(1, lw - 1))


def _draw_pointed_arch(s, cx, bottom_y, aw, ah, fill, outline, lw):
    """Gotischer/Elbischer Spitzbogen als Tor oder Fensteröffnung."""
    hw = aw * 0.5
    pts = [
        (cx - hw, bottom_y),
        (cx - hw, bottom_y - ah * 0.56),
        (cx - hw * 0.58, bottom_y - ah * 0.84),
        (cx, bottom_y - ah),
        (cx + hw * 0.58, bottom_y - ah * 0.84),
        (cx + hw, bottom_y - ah * 0.56),
        (cx + hw, bottom_y),
    ]
    pygame.draw.polygon(s, fill, pts)
    pygame.draw.polygon(s, outline, pts, max(1, lw))


def _draw_spire_roof(s, cx, base_y, half_w, h, col_lt, col_sh, outline, lw):
    """Spitzdach oder Turmhelm mit Lichtseite links und Schattenseite rechts."""
    left = [(cx - half_w, base_y), (cx, base_y - h), (cx, base_y)]
    right = [(cx, base_y), (cx, base_y - h), (cx + half_w, base_y)]
    pygame.draw.polygon(s, col_lt, left)
    pygame.draw.polygon(s, col_sh, right)
    pygame.draw.polygon(s, outline, [(cx - half_w, base_y), (cx, base_y - h), (cx + half_w, base_y)], lw)


def _draw_banner(s, x, base_y, pole_h, flag_w, flag_h, col, outline, lw):
    """Schlanker Flaggenmast mit heraldischem Wimpel."""
    top_y = base_y - pole_h
    pygame.draw.line(s, outline, (x, base_y), (x, top_y), max(1, lw))
    flag = [(x, top_y), (x + flag_w, top_y + flag_h * 0.48), (x, top_y + flag_h)]
    pygame.draw.polygon(s, col, flag)
    pygame.draw.polygon(s, outline, flag, max(1, lw - 1))


def _render_icon_sprite(kind, target_px=34):
    """Zeichnet ein filigranes handgezeichnetes Stadt-/Festungs-Miniaturicon (4x Supersampling, feine Kupferstich-Tinte)."""
    ss = 4
    w = target_px * ss
    h = target_px * ss
    s = pygame.Surface((w, h), pygame.SRCALPHA)
    cx, by = w // 2, int(h * 0.85)
    u = target_px * ss / 28.0
    lw = max(1, int(round(0.62 * u)))
    thin_lw = max(1, lw - 1)

    if kind not in ("lonely_mountain", "caradhras_peak", "mount_doom_active", "mount_doom_dormant", "ghost_pass"):
        _draw_base_shadow(s, cx, by, u)

    if kind == "lonely_mountain":
        # Erebor / Einsamer Berg: mächtiger, alleinstehender Zwillings-/Dreikamm-Gipfel mit Schneehaube & Zwergentor
        shadow = [(cx - 12.6 * u, by + 0.8 * u), (cx - 7.4 * u, by - 11.8 * u), (cx, by - 22.8 * u),
                  (cx + 7.8 * u, by - 11.2 * u), (cx + 12.6 * u, by + 0.8 * u)]
        pygame.draw.polygon(s, (132, 122, 108), shadow)
        left_face = [(cx - 12.2 * u, by + 0.5 * u), (cx - 7.1 * u, by - 11.3 * u),
                     (cx, by - 22.8 * u), (cx - 0.4 * u, by + 0.5 * u)]
        right_face = [(cx - 0.4 * u, by + 0.5 * u), (cx, by - 22.8 * u),
                      (cx + 7.6 * u, by - 10.8 * u), (cx + 12.2 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (188, 178, 160), left_face)
        pygame.draw.polygon(s, (112, 102, 92), right_face)
        snow_main = [(cx - 4.1 * u, by - 14.8 * u), (cx, by - 22.8 * u), (cx + 4.3 * u, by - 14.4 * u),
                     (cx + 1.8 * u, by - 16.0 * u), (cx - 0.5 * u, by - 13.5 * u), (cx - 2.3 * u, by - 15.6 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow_main)
        pygame.draw.polygon(s, SNOW_SH, [(cx, by - 22.8 * u), (cx + 4.3 * u, by - 14.4 * u), (cx + 0.6 * u, by - 15.0 * u)])
        pygame.draw.polygon(s, SNOW_HI, [(cx - 8.4 * u, by - 8.4 * u), (cx - 7.1 * u, by - 11.5 * u), (cx - 5.1 * u, by - 9.0 * u)])
        pygame.draw.polygon(s, SNOW_SH, [(cx + 5.4 * u, by - 9.0 * u), (cx + 7.6 * u, by - 11.1 * u), (cx + 9.0 * u, by - 8.2 * u)])
        pygame.draw.polygon(s, INK, shadow, lw)
        pygame.draw.line(s, INK, (cx, by - 22.8 * u), (cx - 0.8 * u, by - 7.8 * u), thin_lw)
        _draw_pointed_arch(s, cx, by + 0.3 * u, 4.6 * u, 6.2 * u, INK_DARK, GOLD_ACC, lw)

    elif kind == "caradhras_peak":
        # Caradhras (Rothorn): gewaltiger, schroffer Schneeberg mit steilem Horn-Gipfel und Eisgraten
        body = [(cx - 12.4 * u, by + 0.6 * u), (cx - 8.0 * u, by - 11.2 * u), (cx - 3.9 * u, by - 15.5 * u),
                (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                (cx + 12.2 * u, by + 0.6 * u)]
        pygame.draw.polygon(s, (152, 132, 126), body)
        r_flank = [(cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                   (cx + 12.2 * u, by + 0.6 * u), (cx + 0.4 * u, by + 0.6 * u)]
        pygame.draw.polygon(s, (108, 96, 102), r_flank)
        snow = [(cx - 8.2 * u, by - 8.8 * u), (cx - 8.0 * u, by - 11.2 * u), (cx - 3.9 * u, by - 15.5 * u),
                (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u), (cx + 8.4 * u, by - 10.8 * u),
                (cx + 9.2 * u, by - 7.6 * u), (cx + 5.0 * u, by - 9.9 * u), (cx + 1.8 * u, by - 7.8 * u),
                (cx - 1.2 * u, by - 11.1 * u), (cx - 4.7 * u, by - 8.0 * u)]
        pygame.draw.polygon(s, SNOW_HI, snow)
        pygame.draw.polygon(s, SNOW_SH, [
            (cx - 0.6 * u, by - 23.0 * u), (cx + 3.7 * u, by - 14.6 * u),
            (cx + 1.8 * u, by - 7.8 * u), (cx - 0.4 * u, by - 12.2 * u),
        ])
        pygame.draw.polygon(s, INK, body, lw)
        pygame.draw.lines(s, SNOW_HI, False, [
            (cx - 0.5 * u, by - 22.6 * u), (cx + 3.0 * u, by - 23.1 * u), (cx + 6.4 * u, by - 21.8 * u)
        ], max(1, int(1.2 * u)))

    elif kind in ("mount_doom_active", "mount_doom_dormant"):
        active = (kind == "mount_doom_active")
        if active:
            for dx, dy, rad, al in ((-1.0, -20.0, 3.6, 80), (2.2, -21.6, 4.4, 64), (5.5, -22.2, 3.8, 46)):
                pygame.draw.circle(s, (66, 54, 52, al), (int(cx + dx * u), int(by + dy * u)), max(2, int(rad * u)))
        cone = [(cx - 12.2 * u, by + 0.6 * u), (cx - 3.5 * u, by - 18.2 * u),
                (cx + 3.5 * u, by - 18.2 * u), (cx + 12.2 * u, by + 0.6 * u)]
        c_left = (84, 72, 70) if active else (158, 150, 138)
        c_right = (52, 44, 44) if active else (112, 104, 94)
        pygame.draw.polygon(s, c_left, cone)
        pygame.draw.polygon(s, c_right, [(cx + 0.4 * u, by - 18.2 * u), (cx + 3.5 * u, by - 18.2 * u),
                                         (cx + 12.2 * u, by + 0.6 * u), (cx + 1.0 * u, by + 0.6 * u)])
        if active:
            pygame.draw.ellipse(s, EMBER, pygame.Rect(cx - 3.7 * u, by - 19.4 * u, 7.4 * u, 2.7 * u))
            pygame.draw.ellipse(s, LAVA_HI, pygame.Rect(cx - 2.2 * u, by - 19.0 * u, 4.4 * u, 1.6 * u))
            pygame.draw.lines(s, EMBER, False, [
                (cx - 1.0 * u, by - 17.6 * u), (cx - 2.3 * u, by - 11.6 * u), (cx - 1.2 * u, by - 6.2 * u)
            ], max(1, int(1.1 * u)))
            pygame.draw.lines(s, LAVA_HI, False, [
                (cx + 0.8 * u, by - 17.6 * u), (cx + 2.0 * u, by - 13.0 * u)
            ], max(1, int(0.85 * u)))
        else:
            cap = [(cx - 3.5 * u, by - 18.2 * u), (cx, by - 20.8 * u), (cx + 3.5 * u, by - 18.2 * u)]
            pygame.draw.polygon(s, (138, 130, 120), cap)
            pygame.draw.polygon(s, INK, cap, lw)
        pygame.draw.polygon(s, INK_DARK if active else INK, cone, lw)

    elif kind == "ghost_pass":
        # Pfade der Toten (Dwimorberg-Geisterpass): Felskluft mit Licht-/Schatten-Facetten & geisterhaftem Nebel
        pygame.draw.circle(s, (124, 180, 160, 68), (int(cx), int(by - 9.0 * u)), max(4, int(11.0 * u)))
        rock = [(cx - 10.4 * u, by + 0.5 * u), (cx - 8.4 * u, by - 12.4 * u), (cx - 2.8 * u, by - 18.4 * u),
                (cx + 3.2 * u, by - 19.2 * u), (cx + 8.6 * u, by - 11.4 * u), (cx + 10.4 * u, by + 0.5 * u)]
        pygame.draw.polygon(s, (108, 104, 98), rock)
        pygame.draw.polygon(s, (72, 70, 68), [
            (cx, by - 18.8 * u), (cx + 3.2 * u, by - 19.2 * u), (cx + 8.6 * u, by - 11.4 * u),
            (cx + 10.4 * u, by + 0.5 * u), (cx, by + 0.5 * u),
        ])
        pygame.draw.polygon(s, INK_DARK, rock, lw)
        # Spitzes Felsportal
        _draw_pointed_arch(s, cx, by + 0.2 * u, 7.2 * u, 11.6 * u, (18, 22, 22), GHOST_MIST, lw)
        pygame.draw.lines(s, GHOST_MIST, False, [
            (cx - 1.1 * u, by - 1.8 * u), (cx - 3.6 * u, by - 5.0 * u), (cx - 1.3 * u, by - 8.0 * u)
        ], max(1, int(1.0 * u)))
        pygame.draw.lines(s, (192, 230, 214), False, [
            (cx + 1.1 * u, by - 1.4 * u), (cx + 3.5 * u, by - 4.2 * u), (cx + 0.9 * u, by - 7.2 * u)
        ], max(1, int(1.0 * u)))

    elif kind == "white_city":
        # Minas Tirith: 7-stufige Weiße Stadt mit Felsbug, Turm Ecthelions, Spitzbögen & Gondor-Banner
        bg_rock = [(cx - 10.8 * u, by), (cx - 9.2 * u, by - 14.0 * u), (cx - 3.8 * u, by - 17.8 * u), (cx + 1.2 * u, by)]
        pygame.draw.polygon(s, STONE_SH, bg_rock)
        pygame.draw.polygon(s, (138, 126, 108), [(cx - 3.8 * u, by - 17.8 * u), (cx + 1.2 * u, by), (cx - 3.6 * u, by)])
        pygame.draw.polygon(s, INK, bg_rock, thin_lw)
        # Gestufte weiße Mauerringe mit Westlicht/Ostschatten
        tiers = [
            (cx - 9.4 * u, by - 4.0 * u, 18.8 * u, 4.0 * u),
            (cx - 7.3 * u, by - 7.6 * u, 14.6 * u, 3.8 * u),
            (cx - 5.3 * u, by - 11.0 * u, 10.6 * u, 3.6 * u),
            (cx - 3.5 * u, by - 14.2 * u, 7.0 * u, 3.4 * u),
        ]
        for rx, ry, rw, rh in tiers:
            _draw_faceted_rect(s, rx, ry, rw, rh, PARCH_HI, STONE, INK, lw, shade_frac=0.35, border_radius=max(1, int(0.6 * u)))
        # Vorspringender Felsbug mit Licht-/Schatten-Kante
        prow_l = [(cx + 0.2 * u, by - 14.0 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.5 * u, by - 8.2 * u)]
        prow_r = [(cx + 0.5 * u, by - 8.2 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.6 * u, by - 4.0 * u)]
        pygame.draw.polygon(s, STONE_LT, prow_l)
        pygame.draw.polygon(s, STONE_SH, prow_r)
        pygame.draw.polygon(s, INK, [(cx + 0.2 * u, by - 14.0 * u), (cx + 6.8 * u, by - 10.2 * u), (cx + 0.6 * u, by - 4.0 * u)], lw)
        # Weißer Turm Ecthelions + Spitzhelm + Gondor-Banner
        _draw_faceted_rect(s, cx - 1.5 * u, by - 19.8 * u, 3.0 * u, 5.8 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.36)
        _draw_spire_roof(s, cx, by - 19.8 * u, 2.0 * u, 3.6 * u, GOLD_ACC, GOLD_SH, INK, lw)
        _draw_banner(s, cx + 0.1 * u, by - 22.8 * u, 1.4 * u, 4.0 * u, 2.1 * u, GONDOR_BLU, INK, thin_lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 3.2 * u, INK_DARK, INK, thin_lw)

    elif kind == "dark_tower":
        # Barad-dûr: schlanke schwarze Eisenfestung mit West-/Ostfacetten, gotischen Strebepfeilern & Doppelhörnern
        base = [(cx - 7.8 * u, by), (cx - 4.8 * u, by - 10.6 * u), (cx + 4.8 * u, by - 10.6 * u), (cx + 7.8 * u, by)]
        pygame.draw.polygon(s, DARK_IRON_LT, base)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 10.6 * u), (cx + 4.8 * u, by - 10.6 * u), (cx + 7.8 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK_DARK, base, lw)
        for sx in (-5.6, 5.6):
            pcol = DARK_IRON if sx < 0 else DARK_IRON_SH
            pts = [(cx + sx * u, by), (cx + sx * 0.82 * u, by - 13.8 * u), (cx + sx * 0.42 * u, by - 8.8 * u)]
            pygame.draw.polygon(s, pcol, pts)
            pygame.draw.polygon(s, INK_DARK, pts, thin_lw)
        _draw_crenellations(s, cx - 4.6 * u, by - 10.6 * u, 9.2 * u, 4, 1.5 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw)
        shaft = [(cx - 2.9 * u, by - 10.2 * u), (cx - 1.9 * u, by - 19.2 * u),
                 (cx + 1.9 * u, by - 19.2 * u), (cx + 2.9 * u, by - 10.2 * u)]
        pygame.draw.polygon(s, DARK_IRON_LT, shaft)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 19.2 * u), (cx + 1.9 * u, by - 19.2 * u), (cx + 2.9 * u, by - 10.2 * u), (cx, by - 10.2 * u)])
        pygame.draw.polygon(s, INK_DARK, shaft, lw)
        _draw_pointed_arch(s, cx, by, 2.4 * u, 4.4 * u, INK_DARK, (96, 80, 82), thin_lw)
        for sx, hcol in ((-1, DARK_IRON), (1, INK_DARK)):
            horn = [(cx + sx * 2.0 * u, by - 18.6 * u), (cx + sx * 3.5 * u, by - 23.4 * u), (cx + sx * 0.9 * u, by - 19.6 * u)]
            pygame.draw.polygon(s, hcol, horn)
            pygame.draw.polygon(s, INK_DARK, horn, thin_lw)
        pygame.draw.circle(s, (186, 56, 22, 165), (int(cx), int(by - 21.2 * u)), max(1, int(0.85 * u)))

    elif kind == "orthanc":
        # Isengart: schwarzer Ringwall mit Lichtrim + vierzackiger Obsidian-Turm Orthanc
        pygame.draw.ellipse(s, STONE_DARK, pygame.Rect(cx - 10.6 * u, by - 6.8 * u, 21.2 * u, 7.2 * u), max(2, lw + 1))
        pygame.draw.ellipse(s, INK_DARK, pygame.Rect(cx - 10.6 * u, by - 6.8 * u, 21.2 * u, 7.2 * u), lw)
        _draw_pointed_arch(s, cx, by + 0.3 * u, 2.8 * u, 3.0 * u, INK_DARK, STONE_SH, thin_lw)
        tower = [(cx - 3.1 * u, by - 2.0 * u), (cx - 1.9 * u, by - 19.0 * u),
                 (cx + 1.9 * u, by - 19.0 * u), (cx + 3.1 * u, by - 2.0 * u)]
        pygame.draw.polygon(s, DARK_IRON_LT, tower)
        pygame.draw.polygon(s, DARK_IRON_SH, [(cx, by - 19.0 * u), (cx + 1.9 * u, by - 19.0 * u),
                                              (cx + 3.1 * u, by - 2.0 * u), (cx, by - 2.0 * u)])
        pygame.draw.polygon(s, INK_DARK, tower, lw)
        pygame.draw.line(s, (92, 82, 86), (cx - 1.0 * u, by - 18.6 * u), (cx - 1.4 * u, by - 3.0 * u), thin_lw)
        for dx, tip_h in ((-1.7, 23.2), (-0.6, 22.4), (0.6, 22.4), (1.7, 23.2)):
            p0 = (cx + dx * u, by - 18.8 * u)
            p1 = (cx + dx * 1.28 * u, by - tip_h * u)
            pygame.draw.line(s, INK_DARK, p0, p1, max(2, int(1.35 * u)))

    elif kind == "morgul":
        # Minas Morgul: gedämpft geistergrüne Stufenfestung mit Licht-/Schatten-Facetten, Spitzbögen & Zacken
        pygame.draw.circle(s, (136, 178, 134, 48), (int(cx), int(by - 11.4 * u)), max(4, int(10.5 * u)))
        _draw_faceted_rect(s, cx - 8.2 * u, by - 6.6 * u, 16.4 * u, 6.6 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.36)
        _draw_crenellations(s, cx - 8.2 * u, by - 6.6 * u, 16.4 * u, 5, 1.4 * u, MORGUL_GLOW, MORGUL_SH, INK, lw)
        for sx in (-6.4, 6.4):
            _draw_faceted_rect(s, cx + (sx - 1.3) * u, by - 10.6 * u, 2.6 * u, 4.0 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.4)
            _draw_spire_roof(s, cx + sx * u, by - 10.6 * u, 1.6 * u, 4.2 * u, (196, 218, 186), MORGUL_SH, INK, lw)
        _draw_faceted_rect(s, cx - 2.6 * u, by - 18.6 * u, 5.2 * u, 12.2 * u, MORGUL_GLOW, MORGUL_SH, INK, lw, shade_frac=0.38)
        _draw_spire_roof(s, cx, by - 18.6 * u, 3.1 * u, 4.8 * u, (206, 226, 196), MORGUL_SH, INK, lw)
        _draw_pointed_arch(s, cx, by - 10.4 * u, 1.8 * u, 3.4 * u, (38, 48, 36), INK, thin_lw)
        _draw_pointed_arch(s, cx, by, 3.0 * u, 4.6 * u, INK_DARK, INK, thin_lw)

    elif kind == "golden_hall":
        # Edoras / Meduseld: gedämpfter Salbei-Hügel + Halle mit warmem Antik-Gold-Dach & Rohan-Banner
        hill = [(cx - 11.2 * u, by), (cx - 5.8 * u, by - 6.8 * u), (cx + 5.8 * u, by - 6.8 * u), (cx + 11.2 * u, by)]
        pygame.draw.polygon(s, LEAF_GRN, hill)
        pygame.draw.polygon(s, LEAF_GRN_SH, [(cx, by - 6.8 * u), (cx + 5.8 * u, by - 6.8 * u), (cx + 11.2 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, hill, lw)
        pygame.draw.line(s, INK, (cx - 8.2 * u, by - 3.4 * u), (cx + 8.2 * u, by - 3.4 * u), lw)
        _draw_faceted_rect(s, cx - 6.0 * u, by - 12.2 * u, 12.0 * u, 5.6 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.36)
        _draw_pointed_arch(s, cx, by - 6.6 * u, 2.2 * u, 3.4 * u, INK_DARK, INK, thin_lw)
        _draw_spire_roof(s, cx, by - 11.8 * u, 7.8 * u, 7.2 * u, GOLD_ACC, GOLD_SH, INK, lw)
        # Gekreuzte Firsthörner + gedämpftes grünes Banner Rohans
        pygame.draw.line(s, GOLD_ACC, (cx - 1.6 * u, by - 20.6 * u), (cx + 1.6 * u, by - 18.0 * u), max(1, lw))
        pygame.draw.line(s, GOLD_SH, (cx + 1.6 * u, by - 20.6 * u), (cx - 1.6 * u, by - 18.0 * u), max(1, lw))
        _draw_banner(s, cx, by - 19.0 * u, 4.2 * u, 4.5 * u, 2.5 * u, ROHAN_GRN, INK, lw)

    elif kind == "helms_deep":
        # Helms Klamm: Flankenklippen mit Licht-/Schatten-Facetten, Klamm-Mauer & Hornburg
        cliff_l = [(cx - 11.8 * u, by), (cx - 10.0 * u, by - 15.8 * u), (cx - 5.0 * u, by - 11.6 * u), (cx - 4.0 * u, by)]
        cliff_r = [(cx + 4.4 * u, by), (cx + 6.4 * u, by - 11.0 * u), (cx + 10.4 * u, by - 15.2 * u), (cx + 11.8 * u, by)]
        pygame.draw.polygon(s, (124, 114, 104), cliff_l)
        pygame.draw.polygon(s, STONE_DARK, cliff_r)
        pygame.draw.polygon(s, INK, cliff_l, lw)
        pygame.draw.polygon(s, INK, cliff_r, lw)
        _draw_faceted_rect(s, cx - 7.4 * u, by - 7.8 * u, 14.8 * u, 7.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.35)
        _draw_crenellations(s, cx - 0.2 * u, by - 7.8 * u, 7.4 * u, 3, 1.3 * u, STONE_LT, STONE_SH, INK, lw)
        _draw_faceted_rect(s, cx - 5.4 * u, by - 19.2 * u, 5.2 * u, 19.2 * u, STONE, STONE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 5.4 * u, by - 19.2 * u, 5.2 * u, 3, 2.0 * u, STONE, STONE_SH, INK, lw)
        _draw_banner(s, cx - 2.8 * u, by - 21.0 * u, 2.4 * u, 4.0 * u, 2.1 * u, ROHAN_GRN, INK, thin_lw)
        _draw_pointed_arch(s, cx + 2.2 * u, by, 2.8 * u, 4.6 * u, INK_DARK, INK, thin_lw)

    elif kind == "rivendell":
        # Bruchtal: zarte weiße Elbenbögen, antikes Gold/Salbei-Türmchen & Wasserfall
        pygame.draw.rect(s, (144, 180, 196, 185), pygame.Rect(cx + 4.8 * u, by - 15.8 * u, 3.0 * u, 15.8 * u))
        pygame.draw.line(s, SNOW_HI, (cx + 6.2 * u, by - 15.2 * u), (cx + 6.2 * u, by - 1.2 * u), max(1, int(0.85 * u)))
        for dx, ht, r_lt, r_sh in (
            (-5.2, 12.6, GOLD_ACC, GOLD_SH),
            (-0.8, 18.2, GOLD_HI, GOLD_ACC),
            (3.4, 13.0, LEAF_GRN, LEAF_GRN_SH),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - 1.6 * u, by - ht * u, 3.2 * u, ht * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - ht * u, 2.2 * u, 4.8 * u, r_lt, r_sh, INK, lw)
        _draw_faceted_rect(s, cx - 8.2 * u, by - 5.0 * u, 16.4 * u, 5.0 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.30)
        for ax in (-4.4, 0.0, 4.4):
            _draw_pointed_arch(s, cx + ax * u, by, 3.2 * u, 3.4 * u, (94, 134, 158, 185), INK, thin_lw)

    elif kind == "lothlorien":
        # Lothlórien (Caras Galadhon): silberweißer Mallorn, gedämpft salbeigrüner Hügel, warmes Antikes Gold
        mound = [(cx - 10.0 * u, by), (cx - 6.6 * u, by - 3.5 * u), (cx, by - 4.6 * u),
                 (cx + 6.6 * u, by - 3.5 * u), (cx + 10.0 * u, by)]
        pygame.draw.polygon(s, LEAF_GRN, mound)
        pygame.draw.polygon(s, LEAF_GRN_SH, [(cx, by - 4.6 * u), (cx + 6.6 * u, by - 3.5 * u), (cx + 10.0 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, mound, lw)
        _draw_pointed_arch(s, cx, by, 2.8 * u, 3.2 * u, PARCH_HI, INK, thin_lw)

        silver_bark = (222, 218, 208)
        silver_sh = (172, 168, 158)
        trunk = [
            (cx - 2.5 * u, by - 3.3 * u), (cx - 1.5 * u, by - 9.8 * u),
            (cx - 5.2 * u, by - 14.4 * u), (cx - 4.2 * u, by - 15.2 * u),
            (cx - 0.8 * u, by - 11.8 * u), (cx - 0.7 * u, by - 15.8 * u),
            (cx + 0.7 * u, by - 15.8 * u), (cx + 0.8 * u, by - 11.8 * u),
            (cx + 4.2 * u, by - 15.2 * u), (cx + 5.2 * u, by - 14.4 * u),
            (cx + 1.5 * u, by - 9.8 * u), (cx + 2.5 * u, by - 3.3 * u),
        ]
        pygame.draw.polygon(s, silver_bark, trunk)
        pygame.draw.polygon(s, silver_sh, [
            (cx, by - 3.4 * u), (cx + 2.4 * u, by - 3.3 * u),
            (cx + 1.4 * u, by - 9.8 * u), (cx + 0.6 * u, by - 14.5 * u), (cx, by - 14.5 * u),
        ])
        pygame.draw.polygon(s, INK, trunk, lw)

        for side in (-1, 1):
            st_pts = [
                (cx + side * 6.6 * u, by - 2.5 * u),
                (cx + side * 5.8 * u, by - 11.0 * u),
                (cx + side * 5.0 * u, by - 11.0 * u),
                (cx + side * 5.4 * u, by - 2.5 * u),
            ]
            pygame.draw.polygon(s, silver_bark if side < 0 else silver_sh, st_pts)
            pygame.draw.polygon(s, INK, st_pts, thin_lw)

        canopy_puffs = (
            (-6.4, 13.4, 3.8, 2.8, (192, 158, 82)),
            (6.4,  13.4, 3.8, 2.8, GOLD_SH),
            (-4.0, 17.0, 4.4, 3.2, GOLD_ACC),
            (4.0,  17.0, 4.4, 3.2, (186, 152, 76)),
            (-1.7, 20.2, 4.2, 3.0, GOLD_HI),
            (1.7,  20.0, 4.2, 3.0, GOLD_ACC),
            (0.0,  21.4, 4.0, 2.6, (232, 202, 122)),
        )
        for dx_p, cy_p, rx_p, ry_p, col_p in canopy_puffs:
            r_p = pygame.Rect(cx + (dx_p - rx_p) * u, by - (cy_p + ry_p) * u, rx_p * 2 * u, ry_p * 2 * u)
            pygame.draw.ellipse(s, col_p, r_p)
            pygame.draw.ellipse(s, (*INK[:3], 180), r_p, thin_lw)

        talan_base = [(cx - 3.8 * u, by - 12.2 * u), (cx + 3.8 * u, by - 12.2 * u),
                      (cx + 2.6 * u, by - 10.8 * u), (cx - 2.6 * u, by - 10.8 * u)]
        pygame.draw.polygon(s, PARCH_HI, talan_base)
        pygame.draw.polygon(s, INK, talan_base, thin_lw)
        _draw_faceted_rect(s, cx - 1.9 * u, by - 15.4 * u, 3.8 * u, 3.2 * u, PARCH_HI, STONE, INK, thin_lw, shade_frac=0.38)
        _draw_spire_roof(s, cx, by - 15.4 * u, 2.8 * u, 3.6 * u, (236, 230, 214), STONE, INK, thin_lw)
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx + 2.5 * u, by - 13.6 * u, 4.0 * u, 3.0 * u), math.pi, 2 * math.pi, max(1, lw))
        pygame.draw.arc(s, PARCH_HI, pygame.Rect(cx - 6.5 * u, by - 13.6 * u, 4.0 * u, 3.0 * u), math.pi, 2 * math.pi, max(1, lw))
        for lx, ly in ((0.0, 14.0), (-5.2, 13.2), (5.2, 13.2)):
            pygame.draw.circle(s, (252, 240, 192), (int(cx + lx * u), int(by - ly * u)), max(1, int(0.85 * u)))

    elif kind == "elvenking_halls":
        # Thranduils Hallen: Waldhügel, Laub-/Nadelkronen, Elben-Höhlentor, Bogenbrücke & feine Flusswellen
        hill = [(cx - 11.2 * u, by - 1.0 * u), (cx - 8.0 * u, by - 9.4 * u), (cx, by - 13.4 * u),
                (cx + 8.0 * u, by - 9.4 * u), (cx + 11.2 * u, by - 1.0 * u)]
        pygame.draw.polygon(s, (102, 120, 86), hill)
        pygame.draw.polygon(s, (74, 90, 64), [(cx, by - 13.4 * u), (cx + 8.0 * u, by - 9.4 * u), (cx + 11.2 * u, by - 1.0 * u), (cx, by - 1.0 * u)])
        pygame.draw.polygon(s, INK, hill, lw)
        for tx, ty, tr, col in (
            (-6.0, 11.2, 3.8, (64, 94, 58)), (6.0, 11.2, 3.8, (54, 80, 50)),
            (-2.7, 14.8, 4.2, (186, 148, 72)), (2.9, 14.6, 4.0, (164, 126, 58)),
            (0.0, 17.0, 4.4, (74, 108, 66)),
        ):
            pygame.draw.circle(s, col, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)))
            pygame.draw.circle(s, INK, (int(cx + tx * u), int(by - ty * u)), max(2, int(tr * u)), thin_lw)
        gate_frame = [(cx - 4.3 * u, by - 2.4 * u), (cx - 3.7 * u, by - 9.0 * u), (cx, by - 11.4 * u),
                      (cx + 3.7 * u, by - 9.0 * u), (cx + 4.3 * u, by - 2.4 * u)]
        pygame.draw.polygon(s, PARCH_HI, gate_frame)
        pygame.draw.polygon(s, STONE, [(cx, by - 11.4 * u), (cx + 3.7 * u, by - 9.0 * u), (cx + 4.3 * u, by - 2.4 * u), (cx, by - 2.4 * u)])
        pygame.draw.polygon(s, INK, gate_frame, lw)
        _draw_pointed_arch(s, cx, by - 2.4 * u, 4.6 * u, 6.8 * u, (54, 40, 30), INK, thin_lw)
        pygame.draw.circle(s, (244, 214, 142), (int(cx), int(by - 5.4 * u)), max(1, int(1.25 * u)))
        _draw_wave_lines(s, cx, by, u, lw, span=9.4, y_offsets=(-0.1, 1.3))
        bridge = [(cx - 6.8 * u, by - 1.2 * u), (cx - 3.0 * u, by - 3.6 * u), (cx + 3.0 * u, by - 3.6 * u),
                  (cx + 6.8 * u, by - 1.2 * u), (cx + 6.8 * u, by - 0.3 * u), (cx - 6.8 * u, by - 0.3 * u)]
        pygame.draw.polygon(s, PARCH_HI, bridge)
        pygame.draw.polygon(s, STONE, [(cx, by - 3.6 * u), (cx + 3.0 * u, by - 3.6 * u), (cx + 6.8 * u, by - 1.2 * u),
                                       (cx + 6.8 * u, by - 0.3 * u), (cx, by - 0.3 * u)])
        pygame.draw.polygon(s, INK, bridge, thin_lw)

    elif kind == "grey_havens":
        # Graue Anfurten (Mithlond): weiße Elben-Hafenstadt mit schlanken Türmen, Kaimauern, Wellen & Schwanenschiff
        for sx0, sx1 in ((-11.4, -3.2), (3.2, 11.4)):
            _draw_faceted_rect(s, cx + sx0 * u, by - 5.6 * u, (sx1 - sx0) * u, 3.0 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.34)
        for dx, ht, bw, is_main in (
            (-9.0, 13.4, 2.8, False), (-6.0, 18.8, 3.4, True), (-3.7, 11.8, 2.3, False),
            (3.9, 12.2, 2.3, False),  (6.6, 17.0, 3.2, True),  (9.4, 12.6, 2.5, False),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 5.0) * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            sh = 4.6 if is_main else 3.4
            _draw_spire_roof(s, x0, by - ht * u, bw * 0.66 * u, sh * u, GONDOR_BLU, GONDOR_BLU_SH, INK, lw)
            if is_main:
                _draw_pointed_arch(s, x0, by - (ht - 5.2) * u, bw * 0.45 * u, 2.6 * u, GONDOR_BLU_SH, INK, thin_lw)
                pygame.draw.circle(s, (248, 228, 166), (int(x0), int(by - (ht + sh + 0.5) * u)), max(1, int(0.95 * u)))
        _draw_wave_lines(s, cx, by, u, lw, span=10.6, y_offsets=(-0.6, 1.0))
        hull = [(cx - 3.6 * u, by - 2.3 * u), (cx + 3.6 * u, by - 2.3 * u), (cx + 2.3 * u, by - 0.7 * u), (cx - 2.3 * u, by - 0.7 * u)]
        pygame.draw.polygon(s, PARCH_HI, hull)
        pygame.draw.polygon(s, STONE, [(cx, by - 2.3 * u), (cx + 3.6 * u, by - 2.3 * u), (cx + 2.3 * u, by - 0.7 * u), (cx, by - 0.7 * u)])
        pygame.draw.polygon(s, INK, hull, thin_lw)
        sail = [(cx - 0.3 * u, by - 12.2 * u), (cx + 3.0 * u, by - 6.4 * u), (cx - 0.3 * u, by - 2.6 * u)]
        pygame.draw.polygon(s, SNOW_HI, sail)
        pygame.draw.polygon(s, INK, sail, thin_lw)

    elif kind == "dol_amroth":
        # Dol Amroth: weiße Küsten-Schwanenburg mit Licht-/Schatten-Facetten, blauen Spitzdächern & Seemauer
        _draw_faceted_rect(s, cx - 8.2 * u, by - 6.8 * u, 16.4 * u, 6.8 * u, PARCH_HI, STONE, INK, lw, shade_frac=0.34)
        _draw_crenellations(s, cx - 8.2 * u, by - 6.8 * u, 16.4 * u, 5, 1.3 * u, PARCH_HI, STONE, INK, lw)
        for dx, ht, bw in ((-5.8, 13.4, 2.9), (0.0, 18.6, 4.0), (5.8, 13.4, 2.9)):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - bw * 0.5 * u, by - ht * u, bw * u, (ht - 0.6) * u, PARCH_HI, STONE, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - ht * u, bw * 0.68 * u, 4.2 * u, GONDOR_BLU, GONDOR_BLU_SH, INK, lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 4.0 * u, GONDOR_BLU_SH, INK, thin_lw)
        _draw_banner(s, cx, by - 22.8 * u, 0.8 * u, 4.2 * u, 2.2 * u, GONDOR_BLU, INK, thin_lw)

    elif kind == "dol_guldur":
        # Dol Guldur: dunkler Felsberg mit schattierter Ruinenfestung & Spitzbogen
        pygame.draw.circle(s, (46, 36, 44, 64), (int(cx), int(by - 10.6 * u)), max(4, int(10.8 * u)))
        hill = [(cx - 11.0 * u, by), (cx - 6.6 * u, by - 8.0 * u), (cx + 6.6 * u, by - 8.0 * u), (cx + 11.0 * u, by)]
        pygame.draw.polygon(s, (94, 84, 80), hill)
        pygame.draw.polygon(s, (64, 56, 54), [(cx, by - 8.0 * u), (cx + 6.6 * u, by - 8.0 * u), (cx + 11.0 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK_DARK, hill, lw)
        ruin = [
            (cx - 6.6 * u, by - 7.6 * u), (cx - 6.0 * u, by - 16.8 * u), (cx - 3.5 * u, by - 13.4 * u),
            (cx - 1.7 * u, by - 21.8 * u), (cx + 1.3 * u, by - 20.2 * u), (cx + 2.5 * u, by - 14.6 * u),
            (cx + 5.6 * u, by - 17.6 * u), (cx + 6.6 * u, by - 7.6 * u),
        ]
        pygame.draw.polygon(s, DARK_IRON_LT, ruin)
        pygame.draw.polygon(s, DARK_IRON_SH, [
            (cx, by - 20.8 * u), (cx + 1.3 * u, by - 20.2 * u), (cx + 2.5 * u, by - 14.6 * u),
            (cx + 5.6 * u, by - 17.6 * u), (cx + 6.6 * u, by - 7.6 * u), (cx, by - 7.6 * u),
        ])
        pygame.draw.polygon(s, INK_DARK, ruin, lw)
        _draw_pointed_arch(s, cx, by - 7.6 * u, 3.0 * u, 4.8 * u, INK_DARK, (96, 86, 84), thin_lw)

    elif kind == "osgiliath":
        # Osgiliath: geborstene Kuppel, Ruinentürme, zerbrochene Anduin-Brücke & sanfte Flusswellen
        dome = pygame.Rect(cx - 4.6 * u, by - 16.6 * u, 9.2 * u, 9.2 * u)
        pygame.draw.arc(s, STONE_LT, dome, 0.35, math.pi - 0.15, max(2, int(2.6 * u)))
        pygame.draw.arc(s, STONE_SH, dome, 0.25, math.pi * 0.48, max(2, int(2.6 * u)))
        pygame.draw.arc(s, INK, dome, 0.25, math.pi - 0.15, lw)
        for sx, ht in ((-7.0, 13.0), (7.0, 12.0)):
            t = [(cx + (sx - 2.1) * u, by - 2.4 * u), (cx + (sx - 1.7) * u, by - ht * u),
                 (cx + (sx + 1.3) * u, by - (ht - 1.8) * u), (cx + (sx + 2.1) * u, by - 2.4 * u)]
            pygame.draw.polygon(s, STONE_LT, t)
            pygame.draw.polygon(s, STONE_SH, [(cx + sx * u, by - (ht - 0.9) * u), (cx + (sx + 1.3) * u, by - (ht - 1.8) * u),
                                              (cx + (sx + 2.1) * u, by - 2.4 * u), (cx + sx * u, by - 2.4 * u)])
            pygame.draw.polygon(s, INK, t, lw)
        _draw_wave_lines(s, cx, by, u, lw, span=10.0, y_offsets=(-0.2, 1.3))
        _draw_faceted_rect(s, cx - 9.0 * u, by - 6.4 * u, 7.2 * u, 4.0 * u, STONE, STONE_SH, INK, lw, shade_frac=0.35)
        _draw_faceted_rect(s, cx + 1.8 * u, by - 6.4 * u, 7.2 * u, 4.0 * u, STONE, STONE_SH, INK, lw, shade_frac=0.40)
        _draw_pointed_arch(s, cx - 5.4 * u, by - 2.4 * u, 2.8 * u, 2.6 * u, (94, 134, 158, 165), INK, thin_lw)
        _draw_pointed_arch(s, cx + 5.4 * u, by - 2.4 * u, 2.8 * u, 2.6 * u, (94, 134, 158, 165), INK, thin_lw)

    elif kind == "umbar":
        # Umbar: südliche Korsaren-Festung mit Ocker-Mauern, Zinnen, Kuppel & schwarzem Korsarensegel
        _draw_faceted_rect(s, cx - 8.4 * u, by - 7.8 * u, 13.4 * u, 7.8 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 8.4 * u, by - 7.8 * u, 13.4 * u, 4, 1.3 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw)
        _draw_faceted_rect(s, cx - 6.0 * u, by - 14.8 * u, 7.4 * u, 7.2 * u, CORSAIR_OCHRE, CORSAIR_OCHRE_SH, INK, lw, shade_frac=0.38)
        dome = pygame.Rect(cx - 5.2 * u, by - 20.0 * u, 5.8 * u, 6.2 * u)
        pygame.draw.ellipse(s, (164, 82, 62), dome)
        pygame.draw.ellipse(s, (126, 60, 46), pygame.Rect(cx - 2.2 * u, by - 19.8 * u, 2.8 * u, 5.8 * u))
        pygame.draw.ellipse(s, INK, dome, lw)
        _draw_pointed_arch(s, cx - 2.3 * u, by, 2.6 * u, 4.0 * u, INK_DARK, INK, thin_lw)
        sail = [(cx + 5.8 * u, by - 12.6 * u), (cx + 9.6 * u, by - 2.8 * u), (cx + 4.4 * u, by - 2.8 * u)]
        pygame.draw.polygon(s, CORSAIR_SAIL, sail)
        pygame.draw.polygon(s, (64, 56, 58), [(cx + 5.8 * u, by - 12.6 * u), (cx + 6.8 * u, by - 2.8 * u), (cx + 4.4 * u, by - 2.8 * u)])
        pygame.draw.polygon(s, INK_DARK, sail, thin_lw)

    elif kind == "black_gate":
        # Morannon: Zwei schwarze Wachtürme + Eisentor dazwischen mit West-/Ost-Facetten & Zinnen
        _draw_faceted_rect(s, cx - 6.4 * u, by - 8.2 * u, 12.8 * u, 8.2 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 4.4 * u, by - 8.2 * u, 8.8 * u, 3, 1.3 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw)
        for sx in (-6.6, 6.6):
            _draw_faceted_rect(s, cx + (sx - 2.2) * u, by - 16.8 * u, 4.4 * u, 16.8 * u, DARK_IRON_LT, DARK_IRON_SH, INK_DARK, lw, shade_frac=0.40)
            _draw_spire_roof(s, cx + sx * u, by - 16.8 * u, 2.5 * u, 4.6 * u, DARK_IRON, INK_DARK, INK_DARK, lw)
        _draw_pointed_arch(s, cx, by, 5.0 * u, 6.4 * u, INK_DARK, (84, 74, 78), thin_lw)

    elif kind == "hobbit_hole":
        # Hobbingen: Sanfter salbeigrüner Hügel mit runder antikgoldener Hobbittür & Schornstein
        mound = pygame.Rect(cx - 9.6 * u, by - 11.6 * u, 19.2 * u, 15.8 * u)
        pygame.draw.ellipse(s, LEAF_GRN, mound)
        pygame.draw.ellipse(s, LEAF_GRN_SH, pygame.Rect(cx + 0.5 * u, by - 11.0 * u, 9.0 * u, 14.6 * u))
        pygame.draw.rect(s, (0, 0, 0, 0), pygame.Rect(0, by, w, h - by))
        _draw_base_shadow(s, cx, by, u)
        pygame.draw.arc(s, INK, mound, 0.0, math.pi, lw)
        pygame.draw.line(s, INK, (cx - 9.6 * u, by - 0.3 * u), (cx + 9.6 * u, by - 0.3 * u), lw)
        _draw_faceted_rect(s, cx + 2.5 * u, by - 15.2 * u, 2.6 * u, 5.0 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.4)
        pygame.draw.circle(s, GOLD_ACC, (int(cx), int(by - 4.3 * u)), max(2, int(3.4 * u)))
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.3 * u)), max(2, int(3.4 * u)), lw)
        pygame.draw.circle(s, INK, (int(cx), int(by - 4.3 * u)), max(1, int(0.85 * u)))

    elif kind == "dwarven_gate":
        # Moria-Tore: Gehauenes Steintor im Felsbogen mit West-/Ost-Facetten & Antikgold-Spitzbogen
        arch = [(cx - 8.6 * u, by), (cx - 6.6 * u, by - 12.0 * u), (cx, by - 17.0 * u),
                (cx + 6.6 * u, by - 12.0 * u), (cx + 8.6 * u, by)]
        pygame.draw.polygon(s, STONE, arch)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 17.0 * u), (cx + 6.6 * u, by - 12.0 * u), (cx + 8.6 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, arch, lw)
        _draw_pointed_arch(s, cx, by, 7.0 * u, 9.6 * u, DARK_IRON, GOLD_ACC, lw)
        pygame.draw.line(s, GOLD_ACC, (cx, by - 9.6 * u), (cx, by - 1.5 * u), thin_lw)

    elif kind == "fortress":
        # Kleinere Festungen (Cirith Ungol, Cair Andros): Steinburg mit Zinnen, Bergfried & Spitzbogen
        _draw_faceted_rect(s, cx - 7.4 * u, by - 7.8 * u, 14.8 * u, 7.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.36)
        _draw_faceted_rect(s, cx - 3.5 * u, by - 16.4 * u, 7.0 * u, 16.4 * u, STONE, STONE_SH, INK, lw, shade_frac=0.38)
        _draw_crenellations(s, cx - 3.5 * u, by - 16.4 * u, 7.0 * u, 3, 2.2 * u, STONE, STONE_SH, INK, lw)
        _draw_pointed_arch(s, cx, by, 2.6 * u, 4.4 * u, INK_DARK, INK, thin_lw)

    elif kind == "pillars":
        # Argonath: Zwei hohe Königsstatuen/Säulen mit West-/Ost-Facetten
        for sx in (-4.4, 4.4):
            _draw_faceted_rect(s, cx + (sx - 1.8) * u, by - 16.8 * u, 3.6 * u, 16.8 * u, STONE_LT, STONE_SH, INK, lw, shade_frac=0.40)
            pygame.draw.circle(s, STONE_LT, (int(cx + sx * u), int(by - 18.6 * u)), max(2, int(2.0 * u)))
            pygame.draw.circle(s, INK, (int(cx + sx * u), int(by - 18.6 * u)), max(2, int(2.0 * u)), lw)

    elif kind == "ruin":
        # Dunharg / Erech / Amon Hen: Zerfallener Wachturm mit Licht-/Schatten-Facetten & Spitzbogen
        body = [(cx - 4.8 * u, by), (cx - 3.8 * u, by - 12.8 * u), (cx - 1.0 * u, by - 10.6 * u),
                (cx + 1.2 * u, by - 14.8 * u), (cx + 4.1 * u, by - 11.6 * u), (cx + 4.8 * u, by)]
        pygame.draw.polygon(s, STONE, body)
        pygame.draw.polygon(s, STONE_SH, [(cx, by - 12.8 * u), (cx + 1.2 * u, by - 14.8 * u),
                                          (cx + 4.1 * u, by - 11.6 * u), (cx + 4.8 * u, by), (cx, by)])
        pygame.draw.polygon(s, INK, body, lw)
        _draw_pointed_arch(s, cx, by, 2.4 * u, 4.4 * u, INK_DARK, INK, thin_lw)

    else:
        # "town": Bree / Pelargir / Thal / Seestadt – gemütliche Giebelhäuser mit West-/Ost-Facetten
        for dx, hw, hh, r_lt, r_sh in (
            (-4.0, 5.6, 6.8, (164, 114, 78), (132, 88, 60)),
            (2.6, 6.2, 8.2, (150, 98, 70), (118, 74, 52)),
        ):
            x0 = cx + dx * u
            _draw_faceted_rect(s, x0 - hw * 0.5 * u, by - hh * u, hw * u, hh * u, PARCH_HI, STONE_SH, INK, lw, shade_frac=0.38)
            _draw_spire_roof(s, x0, by - hh * u, hw * 0.62 * u, 4.6 * u, r_lt, r_sh, INK, lw)
        _draw_pointed_arch(s, cx + 2.6 * u, by, 1.8 * u, 3.0 * u, INK_DARK, INK, thin_lw)

    return pygame.transform.smoothscale(s, (target_px, target_px))


def _norm_label_key(s):
    return (s or "").strip().lower().replace("ó", "o").replace("û", "u").replace("ú", "u").replace("á", "a").replace("é", "e").replace("í", "i")


class CityIcons:
    """Zeichnet handgezeichnete Städte-, Festungs- & Berg-Wahrzeichen-Icons je nach Zoomstufe & Tag."""

    TIER0_ZOOM = 0.85
    TIER1_ZOOM = 1.45
    TIER2_ZOOM = 2.05

    def __init__(self):
        self._sprites = {}
        self._font = None
        self._caption_cache = {}
        self._pending_labels = []
        # Alle Stadt-/Festungs-Sprites einmalig vorwärmen -> kein Einzelbild-Spike beim Zoomen
        seen = set()
        for city in CITIES:
            kind = city["kind"]
            if kind == "label_only":
                continue
            min_px = self._icon_px(0.85, city["size"])
            max_px = self._icon_px(5.0, city["size"])
            for px in range(min_px, max_px + 1, 2):
                if (kind, px) not in seen:
                    seen.add((kind, px))
                    self._sprites[(kind, px)] = _render_icon_sprite(kind, px)

    def _icon_px(self, zoom, city_size):
        # Kontinuierliche Zoom-Skalierung: bei 1.45x kompakt (~14-16 px), erst im Detail-Zoom groß
        base_px = max(14.0, min(36.0, 13.5 + max(0.0, float(zoom) - 1.35) * 6.5))
        return max(14, min(42, int(round(base_px * float(city_size) / 2.0)) * 2))

    @classmethod
    def load(cls):
        return cls()

    def _get_sprite(self, kind, px):
        key = (kind, px)
        sp = self._sprites.get(key)
        if sp is None:
            sp = _render_icon_sprite(kind, px)
            self._sprites[key] = sp
        return sp

    def _get_caption(self, text, map_style="papier"):
        key = text
        sp = self._caption_cache.get(key)
        if sp is not None:
            return sp
        ss = 2
        if self._font is None:
            self._font = pygame.font.SysFont("Palatino,Georgia,serif", 13 * ss, bold=True)
        fg = self._font.render(text, True, (36, 24, 14))
        hl_outer = self._font.render(text, True, (246, 238, 216))
        hl_outer.set_alpha(140)
        hl_inner = self._font.render(text, True, (250, 244, 226))
        hl_inner.set_alpha(228)

        pad_x, pad_y = 5 * ss, 4 * ss
        w_hi = fg.get_width() + pad_x * 2
        h_hi = fg.get_height() + pad_y * 2
        surf_hi = pygame.Surface((w_hi, h_hi), pygame.SRCALPHA)

        for r, hl_surf in ((3.0, hl_outer), (1.6, hl_inner)):
            for dx, dy in _HALO_DIRS:
                ox = int(round(r * dx))
                oy = int(round(r * dy))
                surf_hi.blit(hl_surf, (pad_x + ox, pad_y + oy))
        surf_hi.blit(fg, (pad_x, pad_y))

        w = max(1, (w_hi + ss - 1) // ss)
        h = max(1, (h_hi + ss - 1) // ss)
        surf = pygame.transform.smoothscale(surf_hi, (w, h))
        self._caption_cache[key] = surf
        return surf

    def draw(self, surf, view, base_w, base_h, map_w, map_h, zoom, lang="de", skip_names=None, day=0.0, draw_labels=True, map_style="papier"):
        """Zeichnet alle sichtbaren Stadt-, Festungs- & Wahrzeichen-Icons inkl. sauberer DE/EN-Beschriftung.
        Nach der Ringvernichtung (`day > RING_FALL_DAY`):
          - Barad-dûr verschwindet vollständig.
          - Der Schicksalsberg wird als stiller, erloschener normaler Berg gezeichnet.
        """
        self._pending_labels.clear()
        if zoom < self.TIER0_ZOOM:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        skip_norm = {_norm_label_key(n) for n in skip_names} if skip_names else None
        post_fall = float(day) > RING_FALL_DAY

        for city in CITIES:
            if post_fall and city.get("vanish_after_fall"):
                continue
            tier = city["tier"]
            t_min = self.TIER0_ZOOM if tier == 0 else (self.TIER1_ZOOM if tier == 1 else self.TIER2_ZOOM)
            if zoom < t_min:
                continue
            bx = city["x"] / DATA_W * base_w
            by = city["y"] / DATA_H * base_h
            sx = int(round((bx - vx) / vw * map_w))
            sy = int(round((by - vy) / vh * map_h))
            if sx < -56 or sx > map_w + 56 or sy < -56 or sy > map_h + 56:
                continue

            fade = min(1.0, (zoom - t_min) / 0.30)
            kind = city["kind"]
            px = 0
            if kind != "label_only":
                px = self._icon_px(zoom, city["size"])
                sp = self._get_sprite(kind, px)
                ix = sx - px // 2
                iy = sy - int(px * 0.80)
                if fade < 0.99:
                    sp2 = sp.copy()
                    sp2.set_alpha(int(242 * fade))
                    surf.blit(sp2, (ix, iy))
                else:
                    surf.blit(sp, (ix, iy))

            name = city["en"] if lang == "en" else city["de"]
            if skip_norm and _norm_label_key(name) in skip_norm:
                continue
            self._pending_labels.append((sx, sy, name, kind, fade, px if kind != "label_only" else 0))

        if draw_labels:
            self.draw_labels(surf, map_w, map_h, map_style=map_style)

    def draw_labels(self, surf, map_w, map_h, map_style="papier", avoid_rects=None):
        """Zeichnet die zuvor in draw() gesammelten Ortsnamen mit Kollisionsvermeidung über Routen."""
        if not self._pending_labels:
            return
        placed = list(avoid_rects) if avoid_rects else []
        city_placed = []
        bounds = pygame.Rect(4, 4, max(0, map_w - 8), max(0, map_h - 8))

        for sx, sy, name, kind, fade, px in self._pending_labels:
            cap = self._get_caption(name, map_style=map_style)
            candidates = (
                cap.get_rect(midtop=(sx, sy + (2 if kind == "label_only" else 5))),
                cap.get_rect(midbottom=(sx, sy - (6 if kind == "label_only" else max(12, int(px * 0.80) + 2)))),
                cap.get_rect(midleft=(sx + (10 if kind == "label_only" else max(10, px // 2 + 3)), sy - 5)),
                cap.get_rect(midright=(sx - (10 if kind == "label_only" else max(10, px // 2 + 3)), sy - 5)),
            )
            chosen = None
            for crect in candidates:
                if (
                    bounds.contains(crect)
                    and not (crect.left < 275 and crect.top < 72)
                    and crect.collidelist(placed) < 0
                ):
                    chosen = crect
                    break
            if chosen is None:
                pos1 = candidates[0]
                if (
                    bounds.contains(pos1)
                    and not (pos1.left < 275 and pos1.top < 72)
                    and pos1.collidelist(city_placed) < 0
                ):
                    chosen = pos1
            if chosen is None:
                continue

            placed.append(chosen)
            city_placed.append(chosen)
            if fade < 0.99:
                cap2 = cap.copy()
                cap2.set_alpha(int(235 * fade))
                surf.blit(cap2, chosen.topleft)
            else:
                surf.blit(cap, chosen.topleft)
