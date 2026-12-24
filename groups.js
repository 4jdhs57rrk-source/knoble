// Verbindungen: je Rätsel vier Gruppen, "Titel: Wort, Wort, Wort, Wort". Drei Stufen.
const GROUPS = [[
`Obst: Apfel, Birne, Kirsche, Pflaume|Werkzeug: Hammer, Zange, Säge, Feile|Möbel: Tisch, Stuhl, Schrank, Regal|Wetter: Regen, Schnee, Hagel, Nebel`,
`Farben: Rot, Blau, Grün, Gelb|Haustiere: Hund, Katze, Hamster, Kaninchen|Sportarten: Tennis, Hockey, Rudern, Turnen|Körperteile: Arm, Bein, Knie, Schulter`,
`Planeten: Mars, Venus, Saturn, Neptun|Instrumente: Geige, Klavier, Trompete, Harfe|Gemüse: Gurke, Karotte, Spinat, Brokkoli|Kleidung: Hose, Hemd, Jacke, Rock`,
`Flüsse: Rhein, Elbe, Donau, Weser|Städte: Hamburg, München, Köln, Leipzig|Getränke: Kaffee, Tee, Saft, Limonade|Fahrzeuge: Auto, Bus, Traktor, Motorrad`,
`Vögel: Amsel, Adler, Specht, Eule|Berufe: Bäcker, Lehrer, Arzt, Pilot|Geschirr: Teller, Tasse, Schüssel, Kanne|Blumen: Rose, Tulpe, Nelke, Veilchen`,
`Monate: Januar, März, Juni, Oktober|Familie: Tante, Onkel, Bruder, Oma|Gewürze: Pfeffer, Zimt, Curry, Paprikapulver|Schulfächer: Mathe, Kunst, Physik, Erdkunde`,
`Meerestiere: Krake, Hai, Qualle, Seestern|Bäume: Eiche, Buche, Tanne, Birke|Märchenfiguren: Aschenputtel, Rapunzel, Schneewittchen, Rumpelstilzchen|Zimmer: Küche, Bad, Flur, Keller`,
`Länder: Spanien, Italien, Polen, Schweden|Käse: Gouda, Feta, Camembert, Mozzarella|Insekten: Biene, Mücke, Ameise, Käfer|Schreibzeug: Füller, Bleistift, Kreide, Kuli`,
`Schuhe: Stiefel, Sandale, Pantoffel, Turnschuh|Backwaren: Brötchen, Brezel, Croissant, Toast|Metalle: Eisen, Kupfer, Aluminium, Zink|Am Himmel: Sonne, Mond, Wolke, Regenbogen`,
`Brettspiele: Schach, Dame, Mühle, Halma|Süßes: Schokolade, Bonbon, Lakritz, Gummibärchen|Im Bad: Zahnbürste, Seife, Handtuch, Föhn|Bauernhoftiere: Kuh, Schwein, Schaf, Huhn`
],[
`___schuh: Hand, Turn, Haus, Roll|Teile vom Fahrrad: Lenker, Sattel, Pedal, Klingel|Teile vom Baum: Wurzel, Stamm, Ast, Blatt|Teile vom Buch: Kapitel, Seite, Einband, Register`,
`Tiere im Sport: Bock, Pferd, Delfin, Schmetterling|___bahn: Eisen, Auto, Seil, Achter|Nadelbäume: Tanne, Fichte, Kiefer, Lärche|Im Gesicht: Nase, Stirn, Kinn, Wange`,
`Schachfiguren: Turm, Läufer, Bauer, Springer|Kartenfarben: Herz, Karo, Kreuz, Pik|Organe: Leber, Niere, Lunge, Milz|Am Kirchenbau: Altar, Kanzel, Glocke, Orgel`,
`___baum: Purzel, Schlag, Weihnachts, Mast|Nudeln: Penne, Spaghetti, Farfalle, Fusilli|Tänze: Walzer, Tango, Samba, Foxtrott|Währungen: Dollar, Yen, Franken, Rubel`,
`Komponisten: Bach, Mozart, Beethoven, Wagner|Gewässer: See, Teich, Fluss, Kanal|Maler: Dürer, Monet, Picasso, Klimt|Griechische Götter: Zeus, Hera, Apollon, Athene`,
`___zeug: Spiel, Flug, Feuer, Schlag|Edelsteine: Rubin, Smaragd, Saphir, Diamant|Beim Zelten: Schlafsack, Hering, Isomatte, Plane|Fische: Lachs, Forelle, Karpfen, Zander`,
`Hunderassen: Dackel, Pudel, Boxer, Mops|Kopfbedeckungen: Zylinder, Mütze, Helm, Turban|Kampfsport: Judo, Karate, Ringen, Taekwondo|Autoteile: Kupplung, Bremse, Auspuff, Lichtmaschine`,
`___ball: Schnee, Feder, Hand, Basket|Bundesländer: Hessen, Bayern, Sachsen, Saarland|Hauptstädte: Wien, Rom, Paris, Oslo|Käfige und Ställe: Voliere, Zwinger, Terrarium, Koben`,
`Knochen: Elle, Speiche, Rippe, Becken|Tierkreiszeichen: Waage, Widder, Schütze, Zwillinge|Längenmaße: Meter, Meile, Zoll, Fuß|Nähzeug: Nadel, Faden, Fingerhut, Schere`,
`___mann: Schnee, Sand, Weihnachts, Feuerwehr|Winde: Föhn, Passat, Monsun, Mistral|Brotsorten: Pumpernickel, Vollkorn, Ciabatta, Fladen|Am Meer: Düne, Ebbe, Deich, Strandkorb`
],[
`Haben Zähne: Säge, Kamm, Zahnrad, Reißverschluss|Haben Flügel: Windmühle, Engel, Libelle, Nase|Haben Tasten: Klavier, Taschenrechner, Akkordeon, Fernbedienung|Haben Blätter: Kalender, Notizblock, Kleeblatt, Kartenspiel`,
`Bank___: Räuber, Leitzahl, Schalter, Konto|Eis___: Zapfen, Vogel, Scholle, Kunstlauf|Wasser___: Fall, Hahn, Melone, Waage|Luft___: Ballon, Matratze, Pumpe, Schloss`,
`Sonnen___: Blume, Brille, Schirm, Uhr|Mond___: Finsternis, Landung, Kalender, Kalb|Stern___: Schnuppe, Warte, Zeichen, Singer|Himmel___: Bett, Reich, Fahrt, Blau`,
`Zahl versteckt: Dreist, Wachtel, Klavier, Zweifel|Farbe versteckt: Brot, Braunbär, Blaubeere, Grünkohl|Körperteil versteckt: Handel, Armee, Beinahe, Zehner|Tier versteckt: Karaffe, Sauber, Kuhle, Rehabilitation`,
`Kann man brechen: Rekord, Schweigen, Versprechen, Eis|Kann man fangen: Ball, Fisch, Feuer, Verbrecher|Kann man schlagen: Sahne, Nagel, Trommel, Alarm|Kann man putzen: Fenster, Zähne, Schuhe, Brille`,
`Auch Vornamen: Heide, Erika, Mark, Jasmin|Heißen auf Englisch etwas anderes: Gift, Handy, Chef, Rock|Auch Städte: Essen, Halle, Kiel, Siegen|Auch Autos: Golf, Käfer, Polo, Ente`,
`Rückwärts ein Wort: Lager, Tor, Gras, Leben|Vorwärts wie rückwärts: Otto, Rentner, Kajak, Radar|Dreimal A: Ananas, Panama, Papaya, Kanada|Nur ein Vokal: Strumpf, Herbst, Schrank, Pflicht`,
`Teile der Uhr: Zeiger, Zifferblatt, Krone, Unruh|Royales: Zepter, Thron, Adel, Hofstaat|Zahnarzt: Bohrer, Brücke, Füllung, Plombe|Am Fluss: Mündung, Ufer, Quelle, Strömung`,
`Haben einen Kamm: Hahn, Gebirge, Friseur, Welle|Haben eine Schale: Ei, Nuss, Zwiebel, Orange|Haben einen Rücken: Buch, Messer, Hand, Nase|Haben einen Hals: Flasche, Gitarre, Giraffe, Geige`,
`Vor___: Speise, Name, Hof, Teil|Unter___: Wasser, Tasse, Hose, Schrift|Über___: Raschung, Stunde, Holspur, Setzung|Aus___: Flug, Land, Druck, Weis`,
`Hat Ringe: Saturn, Olympia, Turnhalle, Baumstamm|Hat Karten: Wahrsagerin, Croupier, Postbote, Navi|Hat Saiten: Harfe, Tennisschläger, Cello, Banjo|Hat Streifen: Zebra, Biene, Tiger, Zahnpasta`
]].map(l => l.map(p => p.split('|').map(g => { const i = g.lastIndexOf(': '); return { t: g.slice(0, i), w: g.slice(i + 2).split(', ') }; })));
