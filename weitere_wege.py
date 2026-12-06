"""
Paket D.1: Weitere Wege neben den Gefährten (Schwarze Reiter, Gollum, Uruk-hai,
Flotte der Korsaren, Heer aus Minas Morgul).

Datengetrieben aus `weitere_wege.json`, rein auf pygame aufgebaut (ohne PIL/numpy),
im Wikimedia-Modus sauber ausgeblendet. Deutlich dünner und blasser als die
Gefährten-Routen, ohne Hover-Vorrang, einzeln in der Legende oder komplett per
Taste W / Ebenen-Menü ein- und ausblendbar.
"""

from bisect import bisect_right
import json
import math
import os
import pygame

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "weitere_wege.json")

_INK_SOFT = (64, 52, 42)
_PAD_PX = 160


def _draw_round_segment(big_surf, color, a, b, width_px):
    """Zeichnet ein abgerundetes Liniensegment (Kapsel + runde Endkreise) in 2x-Koordinaten."""
    ax, ay = a
    bx, by = b
    h = max(0.5, float(width_px) * 0.5)
    dx = bx - ax
    dy = by - ay
    ln = math.hypot(dx, dy)
    if ln < 1e-6:
        pygame.draw.circle(big_surf, color, (ax, ay), h)
        return
    nx = -dy / ln * h
    ny = dx / ln * h
    pygame.draw.polygon(
        big_surf,
        color,
        ((ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)),
    )
    pygame.draw.circle(big_surf, color, (ax, ay), h)
    pygame.draw.circle(big_surf, color, (bx, by), h)


def _blit_scaled_pad(surf, c, view, map_w, map_h):
    """Skaliert einen vorhandenen Linien-Cache während aktivem Zoom (< 0,4 ms)."""
    c_surf = c.get("surf")
    if c_surf is None:
        return False
    vx, vy, vw, vh = view
    vx0, vy0 = c["vx0"], c["vy0"]
    vw_cov, vh_cov = c["vw_cov"], c["vh_cov"]
    if vw <= 0 or vh <= 0 or vw_cov <= 0 or vh_cov <= 0:
        return False
    ix0, iy0 = max(vx, vx0), max(vy, vy0)
    ix1, iy1 = min(vx + vw, vx0 + vw_cov), min(vy + vh, vy0 + vh_cov)
    if ix1 <= ix0 or iy1 <= iy0:
        return False
    cw, ch = c_surf.get_size()
    sx0 = max(0, min(cw, int(round((ix0 - vx0) / vw_cov * cw))))
    sy0 = max(0, min(ch, int(round((iy0 - vy0) / vh_cov * ch))))
    sx1 = max(0, min(cw, int(round((ix1 - vx0) / vw_cov * cw))))
    sy1 = max(0, min(ch, int(round((iy1 - vy0) / vh_cov * ch))))
    sw_px, sh_px = sx1 - sx0, sy1 - sy0
    dx0 = int(round((ix0 - vx) / vw * map_w))
    dy0 = int(round((iy0 - vy) / vh * map_h))
    dx1 = int(round((ix1 - vx) / vw * map_w))
    dy1 = int(round((iy1 - vy) / vh * map_h))
    dw_px, dh_px = dx1 - dx0, dy1 - dy0
    if sw_px <= 0 or sh_px <= 0 or dw_px <= 0 or dh_px <= 0:
        return False
    sub = c_surf.subsurface(pygame.Rect(sx0, sy0, sw_px, sh_px))
    if sw_px == dw_px and sh_px == dh_px:
        surf.blit(sub, (dx0, dy0))
    else:
        surf.blit(pygame.transform.scale(sub, (dw_px, dh_px)), (dx0, dy0))
    return True


def _draw_mini_emblem(surf, cx, cy, r, icon, fg):
    """Feines, eigenes Siegel-Emblem für die 5 weiteren Wege."""
    s = r * 0.72
    if icon == "crown":
        pts = [
            (cx - s * 0.72, cy + s * 0.48),
            (cx - s * 0.78, cy - s * 0.32),
            (cx - s * 0.30, cy + s * 0.05),
            (cx, cy - s * 0.65),
            (cx + s * 0.30, cy + s * 0.05),
            (cx + s * 0.78, cy - s * 0.32),
            (cx + s * 0.72, cy + s * 0.48),
        ]
        pygame.draw.polygon(surf, fg, pts)
    elif icon == "eye_small":
        pygame.draw.ellipse(surf, fg, pygame.Rect(cx - s * 0.78, cy - s * 0.42, s * 1.56, s * 0.84), max(1, int(round(s * 0.24))))
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy))), max(1, int(round(s * 0.26))))
    elif icon == "hand":
        # Weiße Hand Isengarts (stilisiert)
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy + s * 0.25))), max(2, int(round(s * 0.38))))
        for ang_deg in (-52, -24, 0, 24, 52):
            a = math.radians(ang_deg - 90)
            pygame.draw.line(
                surf, fg,
                (cx + math.cos(a) * s * 0.22, cy + s * 0.15 + math.sin(a) * s * 0.22),
                (cx + math.cos(a) * s * 0.82, cy + s * 0.10 + math.sin(a) * s * 0.82),
                max(1, int(round(s * 0.22))),
            )
    elif icon == "ship":
        hull = [
            (cx - s * 0.72, cy + s * 0.22),
            (cx + s * 0.72, cy + s * 0.22),
            (cx + s * 0.46, cy + s * 0.56),
            (cx - s * 0.46, cy + s * 0.56),
        ]
        sail = [
            (cx - s * 0.08, cy - s * 0.72),
            (cx + s * 0.58, cy + s * 0.12),
            (cx - s * 0.38, cy + s * 0.12),
        ]
        pygame.draw.polygon(surf, fg, hull)
        pygame.draw.polygon(surf, fg, sail)
    elif icon == "iron_crown":
        # Zackenkrone des Hexenkönigs (spitze hohe Zinken)
        pts = [
            (cx - s * 0.72, cy + s * 0.56),
            (cx - s * 0.68, cy - s * 0.42),
            (cx - s * 0.34, cy + s * 0.08),
            (cx, cy - s * 0.86),
            (cx + s * 0.34, cy + s * 0.08),
            (cx + s * 0.68, cy - s * 0.42),
            (cx + s * 0.72, cy + s * 0.56),
        ]
        pygame.draw.polygon(surf, fg, pts)
    elif icon == "bow":
        # Waldläufer-Bogen & Pfeil für Faramir
        rect = pygame.Rect(cx - s * 0.62, cy - s * 0.72, s * 1.10, s * 1.44)
        pygame.draw.arc(surf, fg, rect, -math.pi * 0.45, math.pi * 0.45, max(2, int(round(s * 0.22))))
        pygame.draw.line(surf, fg, (cx - s * 0.56, cy), (cx + s * 0.72, cy), max(1, int(round(s * 0.18))))
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.82, cy),
            (cx + s * 0.46, cy - s * 0.24),
            (cx + s * 0.46, cy + s * 0.24),
        ])
    elif icon == "horse_helm":
        # Königlicher Reiterhelm / weißes Pferde-Wappen Rohans für Théoden & Éowyn
        pts = [
            (cx - s * 0.54, cy + s * 0.64),
            (cx - s * 0.46, cy - s * 0.14),
            (cx - s * 0.18, cy - s * 0.62),
            (cx + s * 0.18, cy - s * 0.76),
            (cx + s * 0.68, cy - s * 0.24),
            (cx + s * 0.48, cy + s * 0.04),
            (cx + s * 0.16, cy - s * 0.06),
            (cx + s * 0.34, cy + s * 0.64),
        ]
        pygame.draw.polygon(surf, fg, pts)
        # Feine Mähne/Helmbusch
        mane = [
            (cx - s * 0.58, cy + s * 0.18),
            (cx - s * 0.74, cy - s * 0.34),
            (cx - s * 0.36, cy - s * 0.72),
            (cx - s * 0.26, cy - s * 0.36),
        ]
        pygame.draw.polygon(surf, fg, mane)
    elif icon == "spear":
        # Rohirrim-Lanze mit Wimpel für Éomer
        pygame.draw.line(
            surf, fg,
            (cx - s * 0.62, cy + s * 0.66),
            (cx + s * 0.56, cy - s * 0.58),
            max(1, int(round(s * 0.22))),
        )
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.72, cy - s * 0.74),
            (cx + s * 0.28, cy - s * 0.54),
            (cx + s * 0.50, cy - s * 0.30),
        ])
        pygame.draw.polygon(surf, fg, [
            (cx + s * 0.28, cy - s * 0.28),
            (cx - s * 0.36, cy - s * 0.42),
            (cx + s * 0.02, cy - s * 0.02),
        ])
    else:  # "mace" / Morgul-Stern
        for k in range(4):
            a = math.radians(k * 45)
            dx, dy = math.cos(a) * s * 0.72, math.sin(a) * s * 0.72
            pygame.draw.line(surf, fg, (cx - dx, cy - dy), (cx + dx, cy + dy), max(1, int(round(s * 0.22))))
        pygame.draw.circle(surf, fg, (int(round(cx)), int(round(cy))), max(2, int(round(s * 0.30))))


class OtherPathsLayer:
    """Verwaltet und zeichnet die 5 weiteren Wege (Paket D.1)."""

    def __init__(self, cfg):
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)
        self.paths = []
        self.enabled = {}
        self._seal_cache = {}
        self._dense = {}
        self._dense_days = {}
        self._lines_cache = None
        self._big_pad = None
        self._big_pad_dirty = None

        for p in cfg.get("paths", []):
            pid = p["id"]
            kfs = []
            pre_min_anchors = []
            for kf in p.get("keyframes", []):
                px, py = kf["pos_1x"]
                d_val = float(kf["day"])
                kfs.append((d_val, float(px) / self.map_w, float(py) / self.map_h))
                if "film_minute" in kf and kf["film_minute"] is not None:
                    pre_min_anchors.append((float(kf["film_minute"]), d_val))
            kfs.sort(key=lambda t: t[0])
            pre_min_anchors.sort(key=lambda t: t[0])
            entry = {
                "id": pid,
                "name": p.get("name", {"de": pid, "en": pid}),
                "name_after_switch": p.get("name_after_switch"),
                "icon": p.get("icon", "crown"),
                "color": tuple(p.get("color", (110, 96, 86))),
                "color_after_switch": tuple(p["color_after_switch"]) if p.get("color_after_switch") else None,
                "switch_day": float(p["switch_day"]) if p.get("switch_day") is not None else None,
                "note": p.get("note", {"de": "", "en": ""}),
                "keyframes": kfs,
                "pre_min_anchors": pre_min_anchors,
            }
            self.paths.append(entry)
            self.enabled[pid] = True
            self._dense[pid] = self._sample_polyline(kfs)
            self._dense_days[pid] = [pt[0] for pt in self._dense[pid]]

    @classmethod
    def load(cls, json_path=None):
        path = json_path or DEFAULT_JSON
        if not os.path.isfile(path):
            return None
        try:
            with open(path, encoding="utf-8") as f:
                cfg = json.load(f)
        except (OSError, ValueError):
            return None
        return cls(cfg)

    def _sample_polyline(self, kfs, steps_per_seg=14):
        """Sanfte Catmull-Rom-Zwischenpunkte mit Tageswerten für weiche Kurven."""
        if len(kfs) < 2:
            return list(kfs)
        out = []
        n = len(kfs)
        for i in range(n - 1):
            p0 = kfs[max(0, i - 1)]
            p1 = kfs[i]
            p2 = kfs[i + 1]
            p3 = kfs[min(n - 1, i + 2)]
            for s in range(steps_per_seg):
                t = s / float(steps_per_seg)
                t2 = t * t
                t3 = t2 * t
                d = p1[0] + (p2[0] - p1[0]) * t
                x = 0.5 * (
                    (2.0 * p1[1])
                    + (-p0[1] + p2[1]) * t
                    + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2
                    + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3
                )
                y = 0.5 * (
                    (2.0 * p1[2])
                    + (-p0[2] + p2[2]) * t
                    + (2.0 * p0[2] - 5.0 * p1[2] + 4.0 * p2[2] - p3[2]) * t2
                    + (-p0[2] + 3.0 * p1[2] - 3.0 * p2[2] + p3[2]) * t3
                )
                out.append((d, x, y))
        out.append(kfs[-1])
        return out

    def toggle_path(self, pid):
        if pid in self.enabled:
            self.enabled[pid] = not self.enabled[pid]

    def is_enabled(self, pid):
        return bool(self.enabled.get(pid, True))

    def effective_day(self, entry, day, minute=None):
        """Rechnet während des Film-Vorlaufs (z. B. Min 18..40: Ritt der Schwarzen Reiter
        aus Minas Morgul bis ins Auenland) die Filmminute sauber auf den Vorlauf-Tag um.
        """
        anchors = entry.get("pre_min_anchors")
        if anchors and minute is not None and day <= 0.0:
            m0, d0 = anchors[0]
            m_end, d_end = anchors[-1]
            if minute < m0:
                return d0 - 1.0  # noch nicht aufgebrochen
            if minute <= m_end:
                for i in range(len(anchors) - 1):
                    ma, da = anchors[i]
                    mb, db = anchors[i + 1]
                    if ma <= minute <= mb:
                        u = (minute - ma) / max(1e-6, mb - ma)
                        return da + (db - da) * u
                return d_end
        return float(day)

    def path_active(self, entry, day, minute=None):
        kfs = entry["keyframes"]
        if not kfs:
            return False
        ed = self.effective_day(entry, day, minute=minute)
        return kfs[0][0] <= ed <= kfs[-1][0]

    def path_color(self, entry, day):
        sw = entry["switch_day"]
        if sw is not None and day >= sw and entry["color_after_switch"] is not None:
            return entry["color_after_switch"]
        return entry["color"]

    def path_label(self, entry, day, lang="de"):
        sw = entry["switch_day"]
        if sw is not None and day >= sw and entry["name_after_switch"]:
            return entry["name_after_switch"].get(lang) or entry["name_after_switch"].get("de", "")
        return entry["name"].get(lang) or entry["name"].get("de", "")

    def get_seal_surface(self, color, icon, radius=6, faded=False, highlight=False):
        """Filigranes 4x-supersampeltes Siegel mit hauchfeinem Sepia-Rand (keine Pixelkanten)."""
        r_key = round(float(radius), 1)
        key = (color, icon, r_key, bool(faded), bool(highlight))
        sp = self._seal_cache.get(key)
        if sp is not None:
            return sp
        ss = 4
        dim = int(math.ceil((r_key + 3.0) * 2))
        big = pygame.Surface((dim * ss, dim * ss), pygame.SRCALPHA)
        c = dim * ss * 0.5
        r = r_key * ss
        alpha = 246 if highlight else (148 if faded else 232)
        halo_col = (244, 214, 132, 150) if highlight else (248, 242, 226, 52 if faded else 88)
        halo_rad = r + (1.9 if highlight else 1.45) * ss
        ring_col = (42, 30, 20, 240) if highlight else (58, 44, 32, int(alpha * 0.88))
        fill_col = (*color[:3], alpha)
        inner_hi = (252, 246, 232, 132 if highlight else (65 if faded else 108))
        fg_col = (248, 242, 228, alpha)
        pygame.draw.circle(big, halo_col, (c, c), halo_rad)
        pygame.draw.circle(big, ring_col, (c, c), r + 0.78 * ss)
        pygame.draw.circle(big, fill_col, (c, c), r)
        pygame.draw.circle(big, inner_hi, (c, c), max(1.0, r - 0.52 * ss), max(1, int(round(0.55 * ss))))
        _draw_mini_emblem(big, c, c, r * 0.96, icon, fg_col)
        sp = pygame.transform.smoothscale(big, (dim, dim))
        self._seal_cache[key] = sp
        return sp

    def _pos_at_day(self, pid, eff_d):
        """Liefert die interpolierte normierte Position (x, y) in O(log N) für den exakten eff_d."""
        pts_d = self._dense.get(pid)
        if not pts_d or len(pts_d) < 2:
            return None
        days = self._dense_days[pid]
        if eff_d < days[0]:
            return None
        if eff_d >= days[-1]:
            return (pts_d[-1][1], pts_d[-1][2])
        idx = bisect_right(days, eff_d)
        if idx <= 0:
            return (pts_d[0][1], pts_d[0][2])
        if idx >= len(pts_d):
            return (pts_d[-1][1], pts_d[-1][2])
        d0, x0, y0 = pts_d[idx - 1]
        d1, x1, y1 = pts_d[idx]
        t = (eff_d - d0) / max(1e-6, d1 - d0)
        return (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)

    def draw(self, surf, day, view, base_w, base_h, map_w, map_h, zoom, fade_all=False, fast_zoom=False, minute=None, draw_seals=True, hover_id=None):
        """Zeichnet alle eingeschalteten weiteren Wege dünner & blasser als die Gefährten.
        Liefert eine Liste sichtbarer Siegel `[(pos, surf, pid, ended)]`, damit der HUD-Pass
        zusammengeschlossene Gruppen & Heere gemeinsam umschließen kann.
        """
        seals_out = []
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return seals_out
        sx_scale = map_w / vw
        sy_scale = map_h / vh
        z_sc = 1.0 if zoom >= 0.85 else max(0.56, min(1.0, 0.38 + zoom * 0.73))

        ordered_paths = (
            sorted(self.paths, key=lambda e: 1 if e["id"] == hover_id else 0)
            if hover_id is not None else self.paths
        )

        enabled_key = tuple(sorted((k, bool(v)) for k, v in self.enabled.items()))
        zkey = (
            round(vw, 3),
            round(vh, 3),
            map_w,
            map_h,
            round(day, 2),
            round(minute or 0.0, 1) if day <= 0.0 else 0.0,
            bool(fade_all),
            hover_id,
            enabled_key,
        )

        c = self._lines_cache
        lines_blitted = False
        if c is not None and c["zkey"] == zkey:
            dx = int(round((c["vx"] - vx) * sx_scale))
            dy = int(round((c["vy"] - vy) * sy_scale))
            if abs(dx) <= _PAD_PX and abs(dy) <= _PAD_PX:
                ox = int(round((c["vx0"] - vx) * sx_scale))
                oy = int(round((c["vy0"] - vy) * sy_scale))
                if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                    surf.blit(c["surf"], (ox, oy))
                    lines_blitted = True

        if (
            not lines_blitted
            and fast_zoom
            and c is not None
            and c.get("hover_id") == hover_id
            and c.get("fade_all") == bool(fade_all)
            and c.get("enabled_key") == enabled_key
        ):
            lines_blitted = _blit_scaled_pad(surf, c, view, map_w, map_h)

        if not lines_blitted:
            pad = _PAD_PX
            pw = int(map_w) + 2 * pad
            ph = int(map_h) + 2 * pad
            vx0 = vx - pad / sx_scale
            vy0 = vy - pad / sy_scale
            vw_cov = pw / sx_scale
            vh_cov = ph / sy_scale

            big = self._big_pad
            prev_r = self._big_pad_dirty
            if big is None or big.get_size() != (pw * 2, ph * 2):
                big = self._big_pad = pygame.Surface((pw * 2, ph * 2), pygame.SRCALPHA)
            elif prev_r is not None and prev_r.w > 0 and prev_r.h > 0:
                big.fill((0, 0, 0, 0), pygame.Rect(prev_r.x * 2, prev_r.y * 2, prev_r.w * 2, prev_r.h * 2))
            else:
                big.fill((0, 0, 0, 0))

            min_x, min_y = 1e9, 1e9
            max_x, max_y = -1e9, -1e9
            w_line = 2 if zoom >= 1.8 else 1
            parch = (224, 214, 192)

            for entry in ordered_paths:
                pid = entry["id"]
                if not self.enabled.get(pid, True):
                    continue
                pts_d = self._dense[pid]
                if len(pts_d) < 2:
                    continue
                eff_d = self.effective_day(entry, day, minute=minute)
                if eff_d < pts_d[0][0]:
                    continue

                ended = eff_d > pts_d[-1][0]
                sw = entry["switch_day"]
                base_col = entry["color"]
                sw_col = entry["color_after_switch"] or base_col
                is_hov = (hover_id is not None and pid == hover_id)

                if hover_id is not None:
                    mix_p = 0.08 if is_hov else 0.62
                else:
                    mix_p = 0.55 if (fade_all or ended) else 0.34
                col1 = tuple(int(base_col[i] * (1.0 - mix_p) + parch[i] * mix_p) for i in range(3))
                col2 = tuple(int(sw_col[i] * (1.0 - mix_p) + parch[i] * mix_p) for i in range(3))
                case_col = tuple(int(_INK_SOFT[i] * (1.0 - mix_p * 0.7) + parch[i] * (mix_p * 0.7)) for i in range(3))

                seg_a = []
                seg_b = []
                for i in range(len(pts_d) - 1):
                    d0, x0, y0 = pts_d[i]
                    d1, x1, y1 = pts_d[i + 1]
                    if d0 > eff_d:
                        break
                    p0_pad = ((x0 * base_w - vx) * sx_scale + pad, (y0 * base_h - vy) * sy_scale + pad)
                    if d1 <= eff_d:
                        p1_pad = ((x1 * base_w - vx) * sx_scale + pad, (y1 * base_h - vy) * sy_scale + pad)
                    else:
                        t = (eff_d - d0) / max(1e-6, d1 - d0)
                        xm = x0 + (x1 - x0) * t
                        ym = y0 + (y1 - y0) * t
                        p1_pad = ((xm * base_w - vx) * sx_scale + pad, (ym * base_h - vy) * sy_scale + pad)

                    target = seg_b if (sw is not None and d0 >= sw) else seg_a
                    if not target:
                        target.append(p0_pad)
                    target.append(p1_pad)
                    if d1 > eff_d:
                        break

                w_draw = (w_line + 1) if is_hov else w_line
                w_case_2x = (w_draw + 2) * 2.0
                w_core_2x = w_draw * 2.0
                for pts_pad, col in ((seg_a, col1), (seg_b, col2)):
                    if len(pts_pad) < 2:
                        continue
                    vis_segs = []
                    for idx in range(0, len(pts_pad) - 1):
                        if not (is_hov or (idx % 2) == 0):
                            continue
                        a, b = pts_pad[idx], pts_pad[idx + 1]
                        if (max(a[0], b[0]) < -12 or min(a[0], b[0]) > pw + 12 or
                                max(a[1], b[1]) < -12 or min(a[1], b[1]) > ph + 12):
                            continue
                        if a[0] < min_x:
                            min_x = a[0]
                        if b[0] < min_x:
                            min_x = b[0]
                        if a[0] > max_x:
                            max_x = a[0]
                        if b[0] > max_x:
                            max_x = b[0]
                        if a[1] < min_y:
                            min_y = a[1]
                        if b[1] < min_y:
                            min_y = b[1]
                        if a[1] > max_y:
                            max_y = a[1]
                        if b[1] > max_y:
                            max_y = b[1]
                        vis_segs.append(((a[0] * 2.0, a[1] * 2.0), (b[0] * 2.0, b[1] * 2.0)))
                    for a2, b2 in vis_segs:
                        _draw_round_segment(big, case_col, a2, b2, w_case_2x)
                    for a2, b2 in vis_segs:
                        _draw_round_segment(big, col, a2, b2, w_core_2x)

            if max_x >= min_x:
                pad_bb = 8
                dirty = pygame.Rect(
                    int(math.floor(min_x)) - pad_bb,
                    int(math.floor(min_y)) - pad_bb,
                    int(math.ceil(max_x - min_x)) + pad_bb * 2,
                    int(math.ceil(max_y - min_y)) + pad_bb * 2,
                ).clip(pygame.Rect(0, 0, pw, ph))
            else:
                dirty = pygame.Rect(0, 0, 0, 0)
            self._big_pad_dirty = dirty

            layer = pygame.Surface((pw, ph), pygame.SRCALPHA)
            if dirty.w > 0 and dirty.h > 0:
                src = pygame.Rect(dirty.x * 2, dirty.y * 2, dirty.w * 2, dirty.h * 2)
                layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)

            self._lines_cache = {
                "zkey": zkey,
                "hover_id": hover_id,
                "fade_all": bool(fade_all),
                "enabled_key": enabled_key,
                "vx": vx,
                "vy": vy,
                "vx0": vx0,
                "vy0": vy0,
                "vw_cov": vw_cov,
                "vh_cov": vh_cov,
                "surf": layer,
            }
            surf.blit(layer, (-pad, -pad))

        # Siegelpositionen immer exakt in O(1)/O(log N) für aktuellen Tag/Minute berechnen
        for entry in ordered_paths:
            pid = entry["id"]
            if not self.enabled.get(pid, True):
                continue
            pts_d = self._dense[pid]
            if len(pts_d) < 2:
                continue
            eff_d = self.effective_day(entry, day, minute=minute)
            pos_norm = self._pos_at_day(pid, eff_d)
            if pos_norm is None:
                continue
            px = (pos_norm[0] * base_w - vx) * sx_scale
            py = (pos_norm[1] * base_h - vy) * sy_scale
            if -24 <= px <= map_w + 24 and -24 <= py <= map_h + 24:
                ended = eff_d > pts_d[-1][0]
                sw = entry["switch_day"]
                is_hov = (hover_id is not None and pid == hover_id)
                seal_col = self.path_color(entry, day)
                r = (4.9 if ended else 5.8) * z_sc
                if is_hov:
                    r = max(5.8, r + 1.1)
                seal_faded = False if is_hov else (True if hover_id is not None else (ended or fade_all))
                sp = self.get_seal_surface(seal_col, entry["icon"], radius=r, faded=seal_faded, highlight=is_hov)
                if draw_seals:
                    surf.blit(sp, (int(round(px)) - sp.get_width() // 2, int(round(py)) - sp.get_height() // 2))
                else:
                    is_hostile = (
                        pid in ("black_riders", "morgul_host", "witch_king")
                        or (pid == "corsair_fleet" and (sw is None or eff_d < sw))
                        or (pid == "uruk_hai" and eff_d >= 158.15)
                    )
                    seals_out.append({
                        "pos": (px, py),
                        "surf": sp,
                        "r": r,
                        "id": pid,
                        "ended": ended,
                        "secondary": True,
                        "highlight": is_hov,
                        "hostile": is_hostile,
                    })
        return seals_out
