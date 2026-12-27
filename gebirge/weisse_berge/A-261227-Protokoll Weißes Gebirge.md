# Protokoll: Weißes Gebirge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Vorlage: lotrproject.com/map, „Drawn“ und „3D“, zu Beginn und am Ende nur angesehen. Das Gebirge ist dort ein zusammenhängendes Band mit einem Knick bei Thrihyrne. Der Hauptkamm liegt an der Nordseite, nach Süden laufen Kämme zwischen den Flüssen aus. Andrast ist eine eigene Kette hinter einer Lücke, die Pinnath Gelin sind nur niedrige Hügel.

Vorher auf unserer Karte: fleckiges Schwarz-Weiß ohne durchgehenden Kamm, eine Reihe gelber Kegel für die Leuchtfeuer, der Dwimorberg als aufgeklebte Zeichnung, die Pinnath Gelin wie Fels.

## 2. Verlauf und Gelände

- **Hauptkamm** in drei Stücken von (3238,1776) bis (4092,1872), Höhen wechseln, höchster Teil am Knick (3547,1729).
- **Seitengrate** nach Norden kurz, nach Süden lang und verzweigt, keiner endet stumpf.
- **Täler:** Hargtal, Steinkarrental, Schwarzgrund, Ciril, Ringló, Gilrain, Celos, Sirith, Erui.
- **Andrast:** eigener Kamm von (3210,1808) bis (3012,2134), davor eine Senke als Lücke.
- Das Rohgelände ist sehr unruhig. Deshalb ist `relief` niedrig und die Kämme sind kräftig.

## 3. Teilstücke und ihr Gesicht

| Teilstück | Gesicht |
|---|---|
| Andrast | windgeschliffen, dürres Gras, kaum Schnee |
| Westarm | bleiche, geschichtete Wände, Schnee nur oben |
| Pinnath Gelin, Anfalas | grüne Rücken ohne Fels |
| Lamedon, Lebennin, Lossarnach | Matten und Bergwald bis weit hinauf |
| Dach des Gebirges (Thrihyrne, Starkhorn) | kantig, weiß |
| Vorberge der Leuchtfeuer | erdiger Fels, Wald, kein Schnee |
| Steinkarrental | Wiese und Kiefern |
| Mindolluin | Fels mit einem Hauch Blau |
| Dwimorberg | schwarzer Fels, kein Schnee |

Das sind neun statt der vorgesehenen vier bis acht: Das Steinkarrental lag ohne eigenes Teilstück im Schnee.

## 4. Benannte Berge und Orte

- **Dwimorberg:** Zeichnung ausgeblendet, steht als Gelände da. Die alte Form bleibt als Rückfall, falls das Gelände fehlt.
- **Thrihyrne, Starkhorn, Irensaga, Mindolluin:** eigene Gipfel in `TERRAIN`.
- **Leuchtfeuer:** hängen mit Rücken am Hauptkamm. Neue Form mit Steig, Schutt und Matten am Fuß, daneben bewaldete Vorhügel statt Felsklötzen.
- **Edoras, Helms Klamm, Minas Tirith:** Die Felsen darin nutzen die Form `chalk`. Sie hat jetzt Schultern und Scharten. Lage und Größe sind unverändert, sie gehören zu `areas/`.

## 5. Neue Elemente mit Quelle

Alle ids beginnen mit `gebirge-weisse_berge-`. HdR = Der Herr der Ringe, NaM = Nachrichten aus Mittelerde. „Netz“ heißt: per Websuche gegengeprüft. „Kenntnis“ heißt: aus eigener Kenntnis, nicht nachgeschlagen.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| steinbruch | 2 | HdR V,5 (Netz) | buch |
| steinkarren | 4 | HdR V,5 (Weg: Netz, Karren ergänzt) | buch |
| botenpferde | 3 | HdR V,1 (Kenntnis) | buch |
| heilige-treppe | 3 | NaM, Cirion und Eorl (Netz) | buch |
| nimrodels-see | 2 | NaM, Galadriel und Celeborn (Netz) | buch |
| imloth-melui | 3 | HdR V,8 (Kenntnis) | buch |
| bergleute-lamedon | 3 | HdR V,1 (Kenntnis) | buch |
| pfad-der-koenige | 3 | HdR VI,5 (Kenntnis) | buch |
| schneeborn | 3 | HdR V,3 (Netz) | buch |
| dimholt | 3 | HdR V,2 und V,3 (Netz) | buch |
| waldas-tod | 3 | HdR Anhang A (Netz) | buch |
| eidbrecher | 3 | HdR V,2 (Kenntnis, Ruinen ergänzt) | buch |
| hoehle-andrast | 3 | NaM, Die Drúedain (Netz) | buch |
| everholt | 4 | HdR Anhang A (Netz) | buch |
| waldtrommeln | 4 | HdR V,5 (Kenntnis), nur Tag 166 bis 174 | buch |
| axtmaenner | 4 | HdR V,1 (Kenntnis) | buch |
| greis | 4 | HdR V,3 (Kenntnis) | buch |
| gletscher | 2 | frei ergänzt | frei |
| karsee | 2 | frei ergänzt | frei |
| steinboecke | 4 | frei ergänzt | frei |

Streu-Elemente (6): felsnadel, schuttfaecher, latschen, wetterfichte, bergziegen, bergblumen. Zusammen rund 200 Stück auf der Karte.

Abweichungen von den Quellen: Der Steinbruch liegt je nach Quelle unter dem Nardol oder dem Min-Rimmon, hier südlich des Nardol. Der Dimholt steht östlich statt direkt vor dem Dunklen Tor, weil dort schon Ort und Weg gezeichnet sind.

**Handschrift:** Leitmotiv ist der Stein, den Menschen gesetzt und verlassen haben: Reihe, Treppe, Bruch, Steinhaufen, Altar. Mensch, Pferd, Steinbock, Keiler und Fichte sind selbst gezeichnet (`motive_figuren.js`).

## 6. Selbstkritik und Verbesserung

Verworfen oder geändert:

- Leuchtfeuer nur als unsichtbar schmale Linie: erzeugte riesige Spieße über der Karte.
- Nebenberge als Felsklötze: jetzt bewaldete Hügel.
- Gletscher erste Fassung wirkte wie eine Figur, der Königspfad wie ein Tafelberg: beide neu gezeichnet.
- Schneereste als Streu-Element wirkten wie schwebende Scheiben: gestrichen.
- Steinbruch, Karren, Königspfad und Treppe standen verdeckt oder im Fluss: verschoben.

Noch schwach:

- Die Leuchtfeuer bleiben Kegel und heben sich vom Gelände ab, am stärksten im Papierstil. Die Spitze von Mindolluin neben Minas Tirith ebenso.
- Zwischen (3500,1700) und (3640,1760) liegt viel Schnee, dort wirkt das Gelände in Papier bei 5× unruhig.
- Bei 18× ist das Gelände weich und verwaschen, die Zeichnungen darauf sind scharf.
- Schwarze Schattenflecken in den Südtälern sind stellenweise hart.

## 7. Geprüft und nicht geprüft

- Schaukasten: 20 Entdeckungen, 6 Streu-Elemente, 0 Fehler, 0 Hinweise, Sichtbarkeit geprüft.
- `tools/pruefen.py`: 6 von 6 bestanden.
- Auf der Karte angesehen: Papier, Farbe und Nacht bei etwa 1,7×, 5×, 10× und 18×, je Stil an einzelnen Stellen, nicht flächendeckend. 71 063 Objekte, Ladezeit 2 bis 8 s.
- Leuchtfeuer brennend und Trommeln am 12. März (Tag 172) bei 18× in Farbe angesehen: Feuer sitzen auf den Kuppen.
- Konsole: nur „AbortError: signal is aborted without reason“, trat schon vor den Motiven auf.
- **Nicht geprüft:** Filmablauf und Kamerafahrten über das Gebirge, mobile Ansicht, Bergblumen und Königspfad in allen drei Stilen, Leistung im Browser. Die mit „Kenntnis“ markierten Quellen wurden nicht nachgeschlagen.

## 8. Wünsche an das Gemeinsame

| Ort | Zoom | Wunsch |
|---|---|---|
| Leuchtfeuer, etwa (4007,1802) | 5× bis 18× | `buildBeaconPeak` in `hires_art.js`: Schultern weglassen und Kuppe niedriger, wenn das Gelände geladen ist |
| Helms Klamm (3569,1642), Minas Tirith (4076,1868) | 5× | Felsen aus `crag()` niedriger oder abschaltbar, wenn das Gelände geladen ist |
| überall | – | Nach dem Neuladen bleibt `appState.map` manchmal leer, dazu „AbortError“. Neu laden hilft. Vermutlich ein Wettlauf beim Start |
| Steinkarrental (4036,1842) | 5× bis 11× | Teilstücke folgen einem Raster von 32 Daten-Pixeln, schmale Täler lassen sich damit kaum einfärben |
| Schriftzug „Steinkarren-Tal“ (4035,1856) | 6× bis 18× | Liegt auf dem Hang südlich des Tals, besser bei (4036,1844) |
