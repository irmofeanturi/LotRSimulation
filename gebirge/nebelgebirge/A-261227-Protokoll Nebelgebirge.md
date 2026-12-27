# Protokoll: Nebelgebirge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Vorlage: lotrproject.com/map, Ansichten „Drawn“ und „3D“, am Anfang und am Ende im Browser angesehen. Nichts davon ist gespeichert oder übernommen.

- **Vorlage:** ein durchgehendes Band vom Gundabad nach Süden, bei Moria knickt es nach Südwesten ab. Kurze Ausläufer nach Dunland, am Südende die Kerbe von Nan Curunír, eine helle und eine dunkle Seite.
- **Vorher bei uns:** gleich große Flecken ohne Hauptkamm. Pässe waren nicht zu erkennen, der Caradhras war eine braune Zeichnung, die auf der Karte klebte.
- **Jetzt:** Verlauf, Knick bei Moria, Nan Curunír und Lichtseite stimmen mit der Vorlage überein. Unser Band ist vor allem im Norden breiter als in der Vorlage. Das kommt aus der Kartengrundlage und blieb so.

## 2. Verlauf und Gelände

Alles in `web/js/gebirge/nebelgebirge/gebirge.js`, rund 440 Einträge in `TERRAIN`:

- drei Hauptkämme: Gundabad bis Hoher Pass, Hoher Pass bis Caradhras, Moria bis Methedras
- rund 300 Nebengrate und kurze Rippen, unregelmäßig in Abstand, Länge und Richtung
- rund 130 Talstücke unter den vorhandenen Flüssen, dazu Schattenbachtal, Tal von Bruchtal und Nan Curunír
- Hoher Pass und Rothornpass als freie Senken, die Wege bleiben lesbar
- Fels hinter Moria-Osttor und über der Bilwiss-Stadt, eine Mulde für den Teich am Westtor

Grate, Rippen und ein großer Teil der Talstücke sind mit einem Skript außerhalb des Repos erzeugt und danach von Hand ergänzt. Wer sie ändert, bearbeitet die Liste direkt.

## 3. Teilstücke und ihr Gesicht

| Teilstück | Mitte (x, y) | Gesicht |
|---|---|---|
| Ettenöden | 3645, 925 | abgeschliffene, moorige Vorberge |
| Firnkamm | 3765, 905 | höchster Teil, heller Fels, Dauerschnee |
| Schluchten um Bruchtal | 3665, 1062 | grün und bewaldet bis hoch hinauf |
| Hoher Pass und Bilwiss-Stadt | 3806, 1040 | dunkler, zerbrochener Fels |
| Hochlagen | 3768, 1130 | Fels und Schutt in breiten Rippen |
| Bergwald am Osthang | 3838, 960 und 3840, 1120, dazu 3650, 1445 über Fangorn | dunkler Nadelwald bis an den Fels |
| Caradhras | 3678, 1244 | roter Fels unter Schnee |
| Dunländer Seite und Nan Curunír | 3520, 1440 und 3512, 1540 | braunes Gras, dunkler Stein |

## 4. Benannte Berge und Orte

- **Caradhras** (3680, 1244): die alte Zeichnung ist ausgeblendet, der Berg steht als roter Gipfel im Gelände.
- **Celebdil** (3704, 1341), **Fanuidhol** (3751, 1258), **Methedras** (3549, 1492): eigene Gipfel im Gelände. Celebdil und Fanuidhol haben keine Beschriftung, siehe Abschnitt 8.
- **Bruchtal, Bilwiss-Stadt, Moria (beide Tore), Isengart:** Tal oder Fels um die vorhandenen Zeichnungen gelegt, die Zeichnungen selbst sind unverändert.

## 5. Neue Elemente mit Quelle

24 Entdeckungen, davon 5 frei ergänzt, und 8 Streu-Elemente mit zusammen rund 200 Objekten (erlaubt sind 2500). „buch“ heißt, dass der Ort oder das Ereignis belegt ist. Was an der Darstellung ergänzt ist, steht in Klammern.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| gebirge-nebelgebirge-adlerhorst (3846, 986) | 2 | Der Hobbit, Kapitel 6 | buch |
| gebirge-nebelgebirge-spiegelsee (3719, 1322) | 2 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-schattenbachtreppe (3711, 1285) | 2 | Der Herr der Ringe, Buch II, Kapitel 3 | buch |
| gebirge-nebelgebirge-gletscher (3752, 912) | 1 | Frei ergänzt: Hochgebirge mit Dauerschnee, Quellgebiet der Weißquell nach Tolkiens Karte | frei |
| gebirge-nebelgebirge-orkpforte (3832, 1014) | 3 | Der Hobbit, Kapitel 5 | buch |
| gebirge-nebelgebirge-verbrannte-tannen (3850, 1020) | 3 | Der Hobbit, Kapitel 6 | buch |
| gebirge-nebelgebirge-beorninger (3848, 1064) | 3 | Der Herr der Ringe, Buch II, Kapitel 1 | buch |
| gebirge-nebelgebirge-orkwache (3781, 1046) | 3 | Frei ergänzt: Orks am Hohen Pass nach Der Hobbit, Kapitel 4 | frei |
| gebirge-nebelgebirge-rothornlager (3668, 1258) | 3 | Der Herr der Ringe, Buch II, Kapitel 3 | buch |
| gebirge-nebelgebirge-celebrian (3690, 1284) | 4 | Der Herr der Ringe, Anhang A und B (Überfall belegt, Gedenkstein ergänzt) | buch |
| gebirge-nebelgebirge-treppenfall (3599, 1311) | 3 | Der Herr der Ringe, Buch II, Kapitel 4 | buch |
| gebirge-nebelgebirge-hulstenstein (3574, 1318) | 4 | Der Herr der Ringe, Buch II, Kapitel 4 | buch |
| gebirge-nebelgebirge-azanulbizar (3716, 1307) | 3 | Der Herr der Ringe, Anhang A III (Scheiterhaufen belegt, Hügel ergänzt) | buch |
| gebirge-nebelgebirge-silberlaufquelle (3745, 1338) | 4 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-nimrodel (3699, 1346) | 3 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-rhudaurturm (3656, 990) | 2 | Der Herr der Ringe, Buch I, Kapitel 12 | buch |
| gebirge-nebelgebirge-trollloch (3640, 937) | 3 | Der Herr der Ringe, Buch I, Kapitel 12 (Trolle in den Ettenöden belegt, Höhle ergänzt) | buch |
| gebirge-nebelgebirge-bergsee (3738, 973) | 2 | Frei ergänzt: Karsee im Hochgebirge | frei |
| gebirge-nebelgebirge-bruinenfall (3712, 1040) | 3 | Der Herr der Ringe, Buch II, Kapitel 1 | buch |
| gebirge-nebelgebirge-steinboecke (3748, 1152) | 3 | Frei ergänzt: Tier des Hochgebirges | frei |
| gebirge-nebelgebirge-felsnadeln (3816, 1112) | 2 | Frei ergänzt: Verwitterungsform im Hochgebirge | frei |
| gebirge-nebelgebirge-isenquelle (3548, 1511) | 3 | Der Herr der Ringe, Buch III, Kapitel 8 | buch |
| gebirge-nebelgebirge-weisse-hand (3516, 1568) | 3 | Der Herr der Ringe, Buch III, Kapitel 8 | buch |
| gebirge-nebelgebirge-schmuggler (3488, 1497) | 3 | Nachrichten aus Mittelerde, Die Jagd nach dem Ring | buch |
| gebirge-nebelgebirge-blockhalde (Streu) | 3 | Natur des Hochgebirges: Steinschlag unter den Graten | ohne Info-Karte |
| gebirge-nebelgebirge-wetterfichte (Streu) | 3 | Natur des Hochgebirges: windschiefe Fichten an der Baumgrenze | ohne Info-Karte |
| gebirge-nebelgebirge-firnspalten (Streu) | 4 | Natur des Hochgebirges: Spalten im Dauerschnee | ohne Info-Karte |
| gebirge-nebelgebirge-rinnsal (Streu) | 4 | Natur des Hochgebirges: Schmelzwasser in der Wand | ohne Info-Karte |
| gebirge-nebelgebirge-knochen (Streu) | 5 | Natur des Hochgebirges: Reste bei der Bilwiss-Stadt und auf dem Schlachtfeld im Schattenbachtal | ohne Info-Karte |
| gebirge-nebelgebirge-steinmann (Streu) | 5 | Natur des Hochgebirges: Wegzeichen am Hohen Pass und am Rothornpass | ohne Info-Karte |
| gebirge-nebelgebirge-dohlen (Streu) | 5 | Natur des Hochgebirges: Bergdohlen an den Graten | ohne Info-Karte |
| gebirge-nebelgebirge-polster (Streu) | 6 | Natur des Hochgebirges: Polsterpflanzen auf Matten | ohne Info-Karte |

Die Quellen sind aus dem Gedächtnis angegeben und nicht am Buch nachgeschlagen.

## 6. Selbstkritik und Verbesserung

Im Lauf der Arbeit geändert:

- Schnee verringert, weil der Norden zu weiß war. Stumpfe Enden der Westgrate laufen jetzt aus.
- Die ersten Felsrippen der Motive wirkten steif und standen auf einem Sockel. Sie haben jetzt schräge Flanken, dünnere Linien und einen weichen Fuß.
- Wachloch, Hinterpforte und Isenquelle waren rotbraun wie in Mordor, jetzt sind sie grau.
- Nimrodel lag unter den Hallen von Moria, der Stufenfall neben dem Sirannon, der Zwergenhügel erst unter einer Beschriftung und dann auf dem Weg. Alle drei sind versetzt.

Noch nicht gut:

- Ab etwa 10× wirkt der Fels fleckig und weich, die Schatten sind fast schwarz. Bei 18× reicht die Auflösung des Geländes nicht für scharfe Felswände.
- Bei 18× zeigen sich auf einigen Kämmen dünne, helle Linien, vor allem am Methedras.
- Motive mit eigener Felswand (Wachloch, Schattenbachtreppe, Isenquelle) heben sich noch als Zeichnung vom Gelände ab.
- Der Zwergenhügel und der Stein für Celebrían sind im Schneetreiben um Moria schwer zu sehen.
- Östlich von Bruchtal (etwa 3700, 1062) liegt ein runder, oranger Talfleck.

## 7. Geprüft und nicht geprüft

Geprüft:

- Karte im Browser bei 1,7×, 5×, 10× und 18× in Papier, Farbe und Nacht. Dabei wurde nicht jeder Ausschnitt in jeder Kombination angesehen: 1,7× zeigt immer das ganze Gebirge, die näheren Stufen je Stil einzelne Abschnitte.
- Nachtlager am Caradhras am Tag 111, auch mit ausgeblendeten Hallen von Moria.
- Schaukasten: 0 Fehler, 0 Hinweise, Sichtbarkeit auf der Karte geprüft.
- `tools/pakete.py pruefen gebirge-nebelgebirge`: keine Probleme.
- `tools/pruefen.py`: 6 von 6 bestanden. Das prüft vor allem die Pygame-Version und die gemeinsamen Kartendaten, nicht das Bild der Web-Karte.
- Browser-Konsole: nur `AbortError` beim schnellen Springen zwischen Ausschnitten, keine Fehler der Karte.

Nicht geprüft:

- Bildrate der Web-Karte, `tests/leistung.py`, andere Browser, Handy
- Abspielen des Films durch das Gebirge und die Kamerafahrten
- Info-Karten der neuen Orte per Klick und die englischen Texte auf der Karte
- jedes einzelne Motiv in allen drei Stilen auf der Karte. Im Schaukasten sind alle in drei Stilen gezeichnet.

## 8. Wünsche an das Gemeinsame

1. **Schatten im Gelände** (3790, 1050 und 3530, 1510, ab 10×): Die Schattenseite wird fast schwarz und verliert jede Zeichnung. Vorschlag für `relief_layer.js`: Schatten ab 8× aufhellen und mit feinerer Felsstruktur füllen.
2. **Helle Linien auf Kämmen** (3565, 1480, 18×): Vorschlag für `relief_shape.js`: die Kammlinie von `grat` leicht abrunden oder verrauschen.
3. **Hallen von Moria** (3690, 1270, ab etwa 8×): Die braunen Flächen decken Caradhras, Celebdil und Fanuidhol weitgehend zu. Vorschlag: nur zeigen, solange die Gefährten in Moria sind, oder deutlich durchsichtiger.
4. **Beschriftungen:** „Caradhras“ (etwa 3658, 1215) sitzt nordwestlich des Gipfels, besser bei 3680, 1236. „Celebdil“ (3704, 1341) und „Fanuidhol“ (3751, 1258) fehlen, sie gehören in die gemeinsamen Ortsdaten.
5. **Talfleck bei Bruchtal** (3700, 1062, ab 5×): kommt aus der Farbe der Region. Vorschlag: die Grenze der Region an den Bergfuß legen.
6. **Isengart** (3530, 1545, ab 5×): Die zwei kleinen gezeichneten Berge neben dem Ring stehen jetzt doppelt vor echtem Gelände. Vorschlag: in `web/js/areas/` entfernen.
