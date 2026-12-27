/**
 * Rohan und Gondor aus der Nähe: Neues und Verbessertes, vor allem für Stufe 5 und 6 (ab 11x und ab 16x).
 * Führt zusammen, was die eigenen Dateien daneben (nah_*.js) beitragen. Felder: ../README.md, Abschnitt „nah.js“.
 */

import * as rohan from "./nah_rohan.js";
import * as gebirge from "./nah_gebirge.js";
import * as kueste from "./nah_kueste.js";
import * as zweite from "./nah_zweite.js";
import * as dritte from "./nah_dritte.js";
import * as taeler from "./nah_taeler.js";
import { PLACES as ORTE } from "./nah_orte.js";
import { PLACES as ORTE2 } from "./nah_orte2.js";
import { PLACES as ORTE3, SMALL as KLEIN3 } from "./nah_orte3.js";
import { SCATTER as STREU } from "./nah_streu.js";
import { REDRAW as KORREKTUREN, SMALL as KLEIN } from "./nah_korrekturen.js";

export const DETAILS = [...rohan.DETAILS, ...gebirge.DETAILS, ...kueste.DETAILS, ...zweite.DETAILS, ...dritte.DETAILS, ...taeler.DETAILS];
export const SCATTER = [...STREU, ...taeler.SCATTER];
/** Vorhandenes Motiv dieses Bereichs ändern: { "id": { x, y, scale, draw … } }, streichen: { "id": { gone: true } }. */
export const REDRAW = { ...KORREKTUREN, ...dritte.REDRAW, ...taeler.REDRAW };
export const PLACES = { ...ORTE, ...ORTE2, ...ORTE3 };
export const SMALL = { ...KLEIN, ...KLEIN3, ...taeler.SMALL };
