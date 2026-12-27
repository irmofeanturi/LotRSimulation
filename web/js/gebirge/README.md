# Gebirge

Die Gebirge bestehen aus zwei Schichten:

1. **Gelände** (`relief_layer.js`): `export_gebirge.py` lässt Regen und Flüsse das Höhenmodell abtragen, daraus entstehen Kämme, Seitengrate und Täler. Die Karte zeigt sie schräg von vorn: Jeder Punkt rückt um seine Höhe nach oben, vordere Kämme verdecken hintere. Flüsse, Wege und Orte liegen im Talgrund und bleiben genau an ihrer Stelle.
2. **Zeichnungen** darauf: benannte Berge, Entdeckungen und Streu-Elemente. `hires_worker.js` setzt sie auf den Hang, und was hinter einem Kamm läge, rückt an die nächste sichtbare Stelle. Zeichnungen bringen deshalb **keinen eigenen Berg** mit. Felsen aus `cliff()` nehmen die Farbe des Hangs an.

Jedes Gebirge hat einen Ordner. `gebirge.js` enthält nur Daten und hat **keine Importe**, weil die Grundlage der Zeichnungen sie lädt. `motive.js` darf alles importieren, was auch die Bereiche benutzen.

## gebirge.js

| Export | Inhalt |
|---|---|
| `RANGES` | `{ name, shapes: [[x, y, rx, ry]], style, land }`. `name` nicht ändern, andere Dateien suchen danach |
| `ZONES` | `{ shapes, land }`: Teilstück mit eigenem Gesicht. Nur die genannten Felder ändern sich, spätere Einträge liegen über früheren |
| `TERRAIN` | Grate, Gipfel, Täler, Kare, freie Flächen. dazu benannte Berge und die Eigenart des Gebirges, siehe unten |
| `HEROES` | Aussehen benannter Berge. `hide: true` nimmt die Zeichnung weg, wenn der Berg als Gelände dasteht |
| `PEAKS` | `[x, Fuß, Höhe, Sprite]`: eigene gezeichnete Gipfel, sie bleiben immer stehen |
| `FORMS` | Gestalten gezeichneter Berge, siehe `../hires_mountains.js`. In `marks` steht ein Name oder eine eigene Funktion `(p) => …` mit `p.acc, p.sink, p.sub, p.M, p.at, p.top, p.shaded, p.main, p.hw, p.pen, p.rng, p.any, p.TONE, p.ribbon, p.light, p.dark, p.bright` |

`style.gap`: Zusätzlich zum Gelände bleiben gezeichnete Berge stehen, mit diesem Abstand (Anteil ihrer Breite, etwa 3). Ohne `gap` steht nur das Gelände.

### land: woraus das Gebirge besteht

| Feld | Bedeutung | Standard |
|---|---|---|
| `rock`, `shade` | heller und dunkler Fels, als `[Ton, Ton, Mischung]` mit Namen aus `TONE` | `ROCK_…` |
| `grass`, `wood`, `scree` | Matten, Bergwald, Schutt | `HILL_…`, `PINE_…` |
| `vein`, `veins` | Farbe und Anteil (0 bis 1) von Gesteinsadern | 0 |
| `snow` | Schneegrenze: 0 Tal, 1 höchster Gipfel. 1 heißt kein Schnee | 0.7 |
| `meadow`, `forest` | wie hoch Matten reichen, wie dicht der Wald ist | 0.22, 0.4 |
| `rough` | Stärke der Rinnen, bis 2 | 1 |
| `facet` | 0 weich verwittert, 1 kantige Platten | 0.6 |
| `ember` | Glut in den Rinnen | 0 |

Alle Werte mischen sich am Rand mit den Nachbarn. `relief`, `grain` und `strata` stehen noch in den Dateien, wirken seit dem abgetragenen Gelände aber nicht mehr.

### TERRAIN: Form des Geländes

Maße in Daten-Pixeln, `h` in Tausend Höheneinheiten: Ein hoher Gipfel des Nebelgebirges liegt etwa 25 über seinem Tal, ein Pass 8.

```js
{ kind: "grat",   pts: [[x, y, h], ...], w: 14 }  // Kamm, w = halbe Breite des Hangs
{ kind: "gipfel", at: [x, y], r: 18, h: 9 }       // einzelner Berg auf dem vorhandenen Gelände
{ kind: "tal",    pts: [[x, y, h], ...], w: 9 }   // schneidet h tief ein, w = halbe Breite des Talgrunds
{ kind: "kar",    at: [x, y], r: 8, h: 4 }        // runde Mulde, etwa für einen Bergsee
{ kind: "frei",   at: [x, y], r: [30, 18] }       // hier liegt kein Gebirge, weicher Rand
{ kind: "spitze", at: [x, y], r: 25, h: 23, e: 1.15 }  // benannter Berg. at = Mitte am Boden, r = halbe Breite, h = feste Höhe in Daten-Pixeln
{ kind: "hoch",   at: [x, y], r: [130, 430], k: 1.45 } // Gegend höher (über 1) oder niedriger
{ kind: "art",    at: [x, y], r: [200, 90], steil: 1.2, dicht: 0.8, rau: 1.3, tal: 0.8 } // Eigenart, fehlende Felder bleiben normal (1)
```

`spitze`: Der Gipfel erscheint auf der Karte `h` weiter oben, bei `y - h`. `e` ist die Schärfe: 0.8 Kuppe, 1.15 normal, 1.6 Horn. Zum Vergleich: Kämme des Nebelgebirges sind 10 bis 16 hoch.
`art`: `steil` 0.6 sanfte Hänge, 1.5 Wände. `dicht` 0.6 wenige, breite Rücken, 1.6 viele enge Täler. `rau` 0.5 ruhig, 1.8 zerrissen. `tal` Breite der Flusstäler. Spätere Einträge überdecken frühere.

**Täler:** Jeder Bach der Karte gräbt sich sein Tal von selbst, an der Quelle eng, flussab weit. `tal` in `TERRAIN` ist nur für Täler ohne Bach. `export_gebirge.py quellen x0,y0,x1,y1` zeigt Bachanfänge, über denen kein Hang ansteigt.

Nach jeder Änderung an `TERRAIN` den Ausschnitt neu rechnen: `export_gebirge.py teil x0,y0,x1,y1`, dann die Seite neu laden. In einem Arbeitsordner landet das in `.gelaende/`, nur dessen Kartenserver zeigt es. Ein Ausschnitt als Bild: `export_gebirge.py probe x0,y0,x1,y1 bild.png`.

## motive.js

`DETAILS` und `SCATTER` wie in `../areas/README.md`. Die `id` beginnt mit `gebirge-<ordner>-`. Schaukasten: `/bereich.html?area=gebirge-<ordner>`.

## Daten

`tools/web_export/export_gebirge.py` schreibt `gebirge.bin` nach `.mapcache/web_vectors/`, das dauert etwa eine Minute. Fehlt die Datei, warnt die Konsole, und die Karte zeigt die gezeichneten Berge wie bis v3.7.0.
