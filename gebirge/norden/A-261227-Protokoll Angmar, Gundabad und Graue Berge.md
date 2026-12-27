# Protokoll: Angmar, Gundabad und Graue Berge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Die Vorlage (lotrproject.com/map, Ansicht „Drawn“) wurde nur angesehen.

- Angmar ist dort ein schmaler Kamm von Carn Dûm nach Südosten bis zum Gundabad. Gram-Berg und Ettenöden hängen als westlicher Sporn am Nebelgebirge.
- Die Grauen Berge laufen vom Gundabad nach Osten und gabeln sich. Der Nordzweig ist kurz, der Südzweig länger und niedriger. Dazwischen liegt die Dürre Heide.
- Bei uns war davon vorher wenig zu sehen: gleichförmige Hügel ohne durchgehenden Kamm, der Gundabad ein einzelnes gezeichnetes Bild, der Südzweig zu kurz.

## 2. Verlauf und Gelände

- 327 Einträge in `TERRAIN`: durchgehende Hauptkämme mit Gipfeln und Scharten, Seitengrate mit kurzen Nebenästen, Täler entlang der Flüsse, Kare. Die Kämme folgen dem Höhenmodell.
- Der Südzweig der Grauen Berge reicht jetzt bis etwa 4508/748 und läuft flach aus.
- Berg Gundabad steht als Gelände mit drei Gipfeln da (3728/764, 3697/774, 3757/775). Angmar, Nebelgebirge und Graue Berge treffen dort zusammen. Das alte Einzelbild ist ausgeblendet (`hide`).
- Seitengrate bestehen aus einem breiten und einem schmalen Stück, weil sie sonst stumpf enden.

## 3. Teilstücke und ihr Gesicht

1. Hochkamm von Angmar: vereist.
2. Südhänge von Angmar: nackter schwarzer Fels und Schutt.
3. Ettenöden und Gram-Berg: alt, rund, fahles Heidekraut in den Tälern.
4. Berg Gundabad: der dunkelste Fels des Nordens, Schnee nur oben.
5. Graue Berge, Westen: Gras und Kiefern am Fuß, Quellen des Anduin.
6. Hochkamm der Zwerge: heller, geschichteter Fels, viel Schnee.
7. Nordhang zur Forodwaith: Eis und Frostschutt.
8. Kämme um die Dürre Heide: von Drachen verbrannt, dunkle Adern.

## 4. Benannte Berge und Orte

- **Berg Gundabad** (3727/784): Gelände, Tor, Kammer, Lager, Fledermäuse, Zwergenwall.
- **Carn Dûm** (Zeichnung bei 3492/670): sitzt am vereisten Kamm. Dazu Eisbruch, Heerstraße, Stollen. Die Zeichnung selbst gehört zu Eriador und blieb, wie sie war.
- **Gram-Berg** (3545/823): Grat und Kar im Gelände, Golfimbuls Sitz daneben. Zeichnung unverändert.
- **Dürre Heide** (4354/724): Tal zwischen den Zweigen, mit Brandboden, Hain und Drachenhaut.
- **Scatha, Kaltdrache, Grauer Stollen, Feuerdrache:** Zeichnungen anderer Bereiche, unverändert. Neue Funde halten Abstand.

## 5. Neue Elemente mit Quelle

22 Entdeckungen, davon 4 frei ergänzt. Die Quellen stammen aus eigener Kenntnis der Bücher und wurden nicht am Text nachgeschlagen.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| `gebirge-norden-heerstrasse` (Straße der Heere, 3487/712) | 2 | Frei ergänzt: Heerweg (belegt: Kriege Angmars gegen Arthedain, HdR Anhang A, I.iii) | frei |
| `gebirge-norden-eisbruch` (Eisbruch über Carn Dûm, 3544/652) | 2 | Der Herr der Ringe, Anhang A, I.iii (belegt: Macht über den Frost; ergänzt: der Eisbruch) | buch |
| `gebirge-norden-graeber` (Gräber der Bergmenschen, 3602/734) | 2 | Der Herr der Ringe, Anhang A, I.iii (belegt: Menschen im Dienst Angmars; ergänzt: die Gräber) | buch |
| `gebirge-norden-unholde` (Stollen der Grabunholde, 3562/708) | 3 | Der Herr der Ringe, Anhang A, I.iii (belegt: Herkunft der Unholde; ergänzt: der Stollen) | buch |
| `gebirge-norden-wachturm` (Leerer Wachturm, 3638/728) | 2 | Der Herr der Ringe, Anhang A, I.iv (belegt: Ende Angmars 1975; ergänzt: der Turm) | buch |
| `gebirge-norden-golfimbul` (Golfimbuls leerer Sitz, 3571/834) | 3 | Der Hobbit, Kapitel 1 (belegt: Golfimbul und der Gram-Berg; ergänzt: der Sitz) | buch |
| `gebirge-norden-trollhoehle` (Trollhöhle in den Ettenöden, 3594/872) | 2 | Der Herr der Ringe, Buch I, Kapitel 12; Der Hobbit, Kapitel 2 (belegt: Trolle der Ettenöden, Versteinerung; ergänzt: diese Höhle) | buch |
| `gebirge-norden-orktor` (Tor der Ork-Hauptstadt, 3731/792) | 1 | Der Hobbit, Kapitel 17 (belegt: Gundabad als Hauptstadt der Orks; ergänzt: Gestalt des Tores) | buch |
| `gebirge-norden-durins-erwachen` (Durins Erwachen, 3688/768) | 2 | The Peoples of Middle-earth, „Of Dwarves and Men“ (belegt: Gundabad als Ort des Erwachens; ergänzt: die Kammer) | buch |
| `gebirge-norden-zwergenwall` (Wall der Zwerge, 3764/791) | 3 | Der Herr der Ringe, Anhang A III (belegt: Krieg der Zwerge und Orks; ergänzt: dieser Wall) | buch |
| `gebirge-norden-fledermaeuse` (Fledermäuse über Gundabad, 3752/758) | 2 | Der Hobbit, Kapitel 17 (belegt: Fledermäuse beim Heer; ergänzt: ihr Schlafplatz) | buch |
| `gebirge-norden-heerlager` (Sammelplatz der Orks, 3706/808) | 2 | Der Hobbit, Kapitel 17 (belegt: Sammlung bei Gundabad; ergänzt: das Lager) | buch |
| `gebirge-norden-drachenbau` (Drachenbau über der Dürren Heide, 4306/762) | 1 | Der Hobbit, Kapitel 1 und Karte; Der Herr der Ringe, Anhang A III (ergänzt: dieser Bau) | buch |
| `gebirge-norden-adlerhorst` (Adlerhorst im hohen Fels, 4086/708) | 2 | Der Hobbit, Kapitel 6 (belegt: Adler der nördlichen Berge; ergänzt: Horst in den Grauen Bergen) | buch |
| `gebirge-norden-zwergenhalle` (Halle des Grauen Volkes, 4126/757) | 1 | Der Herr der Ringe, Anhang A III (ergänzt: Lage und Gestalt der Halle) | buch |
| `gebirge-norden-karren` (Zurückgelassener Karren, 4212/748) | 4 | Der Herr der Ringe, Anhang A III (belegt: der Auszug; ergänzt: der Karren) | buch |
| `gebirge-norden-quellfall` (Quelle des Grauquells, 3890/758) | 2 | Nachrichten aus Mittelerde, „Cirion und Eorl“ (belegt: Greylin und Langwell; ergänzt: der Wasserfall) | buch |
| `gebirge-norden-karsee` (Namenloser Bergsee, 4058/709) | 2 | Frei ergänzt: Bergsee im Hochgebirge, passend zu den Flüssen, die hier entspringen | frei |
| `gebirge-norden-gletscher` (Gletscher am Nordhang, 4352/672) | 2 | Frei ergänzt: Eis am Rand der Forodwaith, deren Kälte in HdR Anhang A, I.iii beschrieben ist | frei |
| `gebirge-norden-brandhain` (Verkohlter Hain, 4386/731) | 2 | Der Hobbit, Karte und Kapitel 1 (belegt: Dürre Heide als Ort der Großen Drachen; ergänzt: der Hain) | buch |
| `gebirge-norden-schmelzhort` (Geschmolzener Hort, 4244/768) | 3 | Der Herr der Ringe, Buch I, Kapitel 2 (belegt: von Drachen vernichtete Ringe; ergänzt: dieser Hort) | buch |
| `gebirge-norden-drachenhaut` (Abgestreifte Haut, 4412/738) | 3 | Frei ergänzt: Spur der Drachen an der Dürren Heide (Drachen dort: Der Hobbit, Kapitel 1) | frei |
| `gebirge-norden-brandboden` (Streu) | 1 | Frei ergänzt: verbrannter Boden der Dürren Heide | frei |
| `gebirge-norden-ascheflecken` (Streu) | 2 | Frei ergänzt: Aschefelder der Dürren Heide | frei |
| `gebirge-norden-nadeln` (Streu) | 3 | Frei ergänzt: schwarze Felsnadeln, Angmar und Gundabad | frei |
| `gebirge-norden-steinschlag` (Streu) | 4 | Frei ergänzt: Steinschlag, Graue Berge | frei |
| `gebirge-norden-steinschlag-schwarz` (Streu) | 4 | Frei ergänzt: Steinschlag, Angmar und Ettenöden | frei |
| `gebirge-norden-steinschlag-brand` (Streu) | 4 | Frei ergänzt: Steinschlag, Kämme der Heide | frei |
| `gebirge-norden-stumpf` (Streu) | 3 | Frei ergänzt: verkohlte Stümpfe | frei |
| `gebirge-norden-glasfluss` (Streu) | 4 | Frei ergänzt: von Drachenfeuer verglaster Fels | frei |
| `gebirge-norden-schneefeld` (Streu) | 5 | Frei ergänzt: Schneereste, Nordhang | frei |
| `gebirge-norden-gaemsen` (Streu) | 5 | Frei ergänzt: Gämsen, Graue Berge | frei |
| `gebirge-norden-rastplatz` (Streu) | 5 | Frei ergänzt: Feuerstellen der Orks | frei |

Es sind 11 Streu-Elemente statt höchstens 10, weil der Brandboden der Heide aus zwei Lagen besteht.

## 6. Selbstkritik und Verbesserung

Nachgebessert:
- Der erste Drachenbau sah aus wie ein Maul, der zweite wie ein Ding auf Beinen. Jetzt ist es ein flacher Spalt mit erstarrter Schmelze.
- Schnee an Tor und Kammer lag als weißer Klotz da und läuft jetzt spitz aus.
- Der Gletscher war ein gerades Band und hat jetzt ein breites Firnfeld und eine schmale Zunge.
- Die Kammer Durins hatte einen glatten Rahmen wie ein Symbol, jetzt ist er gebrochen.
- Schwarze Schattenseiten und Konturlinien im Gelände: `relief`, `facet` und `strata` gesenkt.

Noch nicht gut:
- Bei 18-fach wirken Schnee und Fels stellenweise marmoriert, weniger als vorher, aber sichtbar.
- Berg Gundabad ist als Gipfel dunkel und etwas klumpig. Er fällt bei 1,7-fach kaum mehr auf als seine Nachbarn.
- Heerstraße, Gräber und Zwergenwall sind klein und erst ab etwa 10-fach gut zu lesen.
- Der verkohlte Hain und die Fledermäuse sind in der Nacht kaum zu sehen.

## 7. Geprüft und nicht geprüft

Geprüft:
- Schaukasten: 0 Fehler, 0 Hinweise, „Sichtbarkeit auf der Karte: geprüft“.
- Farbe bei 1,7-, 6-, 7-, 10-, 12-, 13- und 18-fach, Papier und Nacht bei 1,7-, 5-, 10- und 18-fach, je an ausgewählten Stellen.
- Verlauf mit der Vorlage verglichen.
- `tools/pruefen.py` einmal: 5 von 6 bestanden. **A.3 Leistung ist fehlgeschlagen** (Schieben im Mittel 11,54 ms statt unter 9, Spitze 59 statt 50 ms). Der Test misst die Pygame-Version, die `web/js/gebirge/` nicht liest. Der Rechner war stark ausgelastet (Lastmittel über 15 Minuten: 22). Das ist die wahrscheinliche Ursache, eine Gegenmessung auf ruhigem Rechner fehlt.

Nicht geprüft:
- Leistung der Web-Karte (laut Regeln nicht gemessen).
- Nicht jede Entdeckung in jedem Stil auf der Karte, im Schaukasten sind alle Stile zu sehen.
- Quellenangaben am Buchtext, englische Texte durch eine zweite Person.
- Filmablauf und Handy-Ansicht.

## 8. Wünsche an das Gemeinsame

- **Dürre Heide** (4350/724, ab 3-fach): Der Boden der Region ist grün. Vorschlag: fahles Braun in der Regionsfarbe, dann reicht weniger Brandboden.
- **Violette Felsblöcke** (3496/737, 3575/712, ab 5-fach): Regionsfarbe „Angmar“ `rock` und das Stimmungslicht färben gezeichnete Steine violett. Vorschlag: grauer Ton.
- **Marmorierung** (3700/760, 4070/722, ab 12-fach): Im Relief entstehen Schlieren an Schnee- und Felsgrenzen. Vorschlag: die Rinnen im Shader bei hohem Zoom schwächer verzerren.
- **Kante am Gebirgsrand** (etwa 3465/825, 5-fach, Papier und Nacht): Der Bergboden der Ettenöden endet auf einem kurzen Stück gerade. Vorschlag: Maske weichzeichnen.
- **Grauer Stollen** (4190/758) und **Gram-Berg** (3545/823): harter Umriss und glatte Flächen, sie heben sich vom neuen Gelände ab. Vorschlag: neu zeichnen oder Fuß ausblenden.
- **Fichten am Nordhang von Angmar** (3540/630, ab 3-fach): stehen dicht auf Fels. Vorschlag: im Bergland ausdünnen.
