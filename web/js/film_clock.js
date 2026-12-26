/**
 * Filmuhr: rechnet die Zeit am Player (Extended Edition in einem Stück, 3:48 / 3:55 / 4:23) in Kartenminuten um und zurück.
 *
 * Ereignisse, Wege, Heere, Schlachten und Szenen (film_scenes.js) sind auf Kartenminuten abgestimmt. Hier steht, wann eine
 * Kartenminute im Film wirklich kommt. Wer eine Zeit berichtigt, verschiebt damit alles gemeinsam, nichts läuft auseinander.
 *
 * ANCHORS je Film: [Kartenminute im Film, Filmzeit in Minuten, belegt?]. Dazwischen läuft die Zeit gleichmäßig.
 * Belegte Zeiten: Kapitelenden aus dem Marathonplan von theonering.net, Länge der ersten Disc aus dem MakeMKV-Forum (t=4915),
 * Ende der Handlung in Film 3 aus der OFDb (PAL-DVD, auf 24 Bilder umgerechnet). Manche Angaben sind nur auf die Minute genau.
 * Selbst gestoppte Zeiten (film_sync.js) gehen vor und liegen im Browser.
 */

import { appState } from "./bus.js";

const at = (h, m, s = 0) => h * 60 + m + s / 60;
const DISC = [at(1, 45, 38), at(1, 46, 36), at(2, 7, 36)]; // Länge der ersten Disc

const ANCHORS = [
  [
    [31, at(0, 32, 8), true],              // Gandalf reitet zu den Archiven
    [76, at(1, 8), true],                  // nach den Mückenwassermooren
    [104, at(1, 23), true],                // Bruchtal nach der Flucht zur Furt
    [124, DISC[0], true],                  // nach Elronds Rat
    [142, at(1, 55)],                      // Caradhras
    [152, at(2, 0)],                       // vor den Toren Morias
    [172, DISC[0] + at(0, 44), true],      // nach der Brücke von Khazad-dûm
    [184, at(2, 34)],                      // Caras Galadhon
    [219.8, DISC[0] + at(1, 12), true],    // Lager am Parth Galen
    [222, at(3, 9)],                       // Boromir fällt
    [227.5, at(3, 20)],                    // Ende der Handlung
  ],
  [
    [27, at(0, 27, 5), true],              // nach Éomers Verbannung
    [60, at(1, 0, 35), true],              // nach dem Lied der Entfrauen
    [91, at(1, 30, 37), true],             // nach Théodens Entschluss
    [106, DISC[1], true],                  // Zug nach Helms Klamm
    [127, DISC[1] + at(0, 21, 31), true],  // Aragorn im Fluss gerettet
    [162, DISC[1] + at(0, 55, 34), true],  // vor der Ankunft der Elben
    [199, DISC[1] + at(1, 30, 48), true],  // nach dem Ausfall aus der Hornburg
  ],
  [
    [30, at(0, 29), true],                 // nach Éowyns Traum
    [68, at(1, 4, 25), true],              // nach dem Angriff auf Osgiliath
    [94, at(1, 33), true],                 // nach Faramirs Ritt
    [153, DISC[2] + at(0, 31), true],      // nach Denethors Scheiterhaufen
    [177, DISC[2] + at(1, 0), true],       // nach den Häusern der Heilung
    [231, DISC[2] + at(1, 32), true],      // nach dem Untergang des Rings
    [244, at(3, 43)],                      // Krönung
    [258, at(3, 48)],                      // Heimkehr ins Auenland
    [260, at(3, 52)],                      // Graue Anfurten
    [262.5, at(4, 1, 11), true],           // Ende der Handlung
  ],
];

const STORE = "lotr:szenenzeiten";
let own = null, knots = null, knotsFor = null;

/** Eigene Zeiten { "Film:Kartenminute": Filmminute }. */
export function ownTimes() {
  if (own) return own;
  own = {};
  try {
    for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(STORE)) || {})) if (/^[012]:[\d.]+$/.test(k) && Number.isFinite(v)) own[k] = v;
  } catch { /* ohne Speicher gelten die Zeiten nur bis zum Neuladen */ }
  return own;
}

export function setOwnTimes(times) {
  own = { ...times };
  knots = null;
  try { localStorage.setItem(STORE, JSON.stringify(own)); } catch { /* siehe ownTimes */ }
}

const fits = (a, b) => (a[0] - b[0]) * (a[1] - b[1]) > 0; // früher auf der Karte heißt früher im Film

/** Zeit einer Szene festhalten. Ältere eigene Zeiten, die dazu in falscher Reihenfolge stünden, fallen weg. false: Zeit gibt es nicht. */
export function recordTime(film, mapMinute, filmMinute) {
  const rt = Number(appState.world?.films?.[film]?.runtime);
  if (!(mapMinute > 0 && mapMinute < rt && filmMinute > 0 && filmMinute < rt)) return false;
  const rest = Object.entries(ownTimes()).filter(([k, v]) => {
    const [f, m] = k.split(":").map(Number);
    return f !== film || fits([m, v], [mapMinute, filmMinute]);
  });
  setOwnTimes({ ...Object.fromEntries(rest), [`${film}:${mapMinute}`]: filmMinute });
  return true;
}

function table() {
  const films = appState.world?.films;
  if (!films) return null;
  if (knots && knotsFor === films) return knots;
  let start = 0;
  knots = [[0, 0]];
  films.forEach((f, i) => {
    const rt = Number(f.runtime) || 0;
    const mine = Object.entries(ownTimes()).map(([k, v]) => [...k.split(":").map(Number), v]).filter(([film]) => film === i).map(([, m, v]) => [m, v]);
    const given = (ANCHORS[i] || []).filter((a) => a[0] < rt && a[1] < rt && mine.every((b) => fits(a, b)));
    for (const [m, v] of [...given, ...mine].sort((a, b) => a[0] - b[0])) knots.push([start + m, start + v]);
    start += rt;
    knots.push([start, start]);
  });
  knotsFor = films;
  return knots;
}

function convert(value, from, to) {
  const k = table();
  if (!k || value <= 0) return value;
  const i = k.findIndex((p) => p[from] >= value);
  if (i <= 0) return value;
  const a = k[i - 1], b = k[i];
  return a[to] + ((value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

/** Kartenminute → Filmminute und zurück, beide über alle drei Filme gezählt. */
export const toFilm = (minute) => convert(minute, 0, 1);
export const toMap = (filmMinute) => convert(filmMinute, 1, 0);
