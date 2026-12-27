# Gebirge

Die Gebirge bestehen aus zwei Schichten:

1. **Gelände** (`relief_layer.js`): Aus dem Höhenmodell entstehen Kämme, Täler und Rinnen mit Licht von links oben. Es liegt unter Flüssen, Wegen und Zeichnungen.
2. **Zeichnungen** darauf: benannte Berge, einzelne Gipfel, Entdeckungen und Streu-Elemente.

Jedes Gebirge hat einen Ordner. `gebirge.js` enthält nur Daten und hat **keine Importe**, weil die Grundlage der Zeichnungen sie lädt. `motive.js` darf alles importieren, was auch die Bereiche benutzen.

## gebirge.js

| Export | Inhalt |
|---|---|
| `RANGES` | `{ name, shapes: [[x, y, rx, ry]], style, land }`. `name` nicht ändern, andere Dateien suchen danach |
| `ZONES` | `{ shapes, land }`: Teilstück mit eigenem Gesicht. Nur die genannten Felder ändern sich, spätere Einträge liegen über früheren |
| `TERRAIN` | Grate, Gipfel, Täler, Kare, freie Flächen. Felder im Kopf von `../relief_shape.js` |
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
| `relief` | Überhöhung, bis 3 | 1 |
| `rough` | Stärke der Rinnen, bis 2 | 1 |
| `facet` | 0 weich verwittert, 1 kantige Platten | 0.6 |
| `grain` | über 1 breite Rippen, darunter kleinteilig, 0.3 bis 1.8 | 1 |
| `strata` | Gesteinsschichten | 0.2 |
| `ember` | Glut in den Rinnen | 0 |

Alle Werte mischen sich am Rand mit den Nachbarn.

## motive.js

`DETAILS` und `SCATTER` wie in `../areas/README.md`. Die `id` beginnt mit `gebirge-<ordner>-`. Schaukasten: `/bereich.html?area=gebirge-<ordner>`.

## Daten

`tools/web_export/export_relief.py` schreibt `relief.bin` und `rock.bin` nach `.mapcache/web_vectors/`, das dauert etwa eine Sekunde. Fehlen sie, warnt die Konsole, und die Karte zeigt die gezeichneten Berge wie bis v3.7.0.
