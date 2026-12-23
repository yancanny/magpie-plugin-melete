# Änderungsprotokoll

## [Unreleased]

- Paket und neun README-Dateien zeigen jetzt die Ausgabe Mneme Pro.
- Adaptive Parallelität & Einzelbereich-Fallback (null Extra-Tokens): `1` lokal, bis `5` in der Cloud (`5→2→1` bei `429`); Erinnerung läuft in Welle 1 mit und ein einzelner Fehlschlag verwirft nicht mehr den Rest. Schritt 02 zeigt zuerst das Kernurteil, 04 schärft Schilder und Empfehlung, 05 vermeidet Dubletten und Fehler-/Schloss-Layout wurden bereinigt.
- Brief der KI jetzt zweistufig (persönlicher Brief aus Rhythmus, dann 3–4 bereinigte Linien-SVG-Geschenke ohne Vorgabe-Icons); rechte Spalte kombiniert Randnotizen (kühl) und 2×2-Geschenke (warmes Hervorheben); „Hinter dem Glas“ wählt ein festes Spiel (75% Tic-Tac-Toe / Papierflieger, 25% isoliertes `<iframe>`-Minispiel, nur Zurücksetzen).
- Entwicklungsstand auf **Melete 2026.12.23 · Mneme Pro (`0.9.5`)** angehoben: Fünf-Schritte-Struktur, 9-Bilder-Limit und statisches HTML ohne Skripte.
- Visuelle Entlastung und präzise Punktwolke: Gips entfernt, transparente `40.000` Punkte (beim Drehen und im Stillstand identisch) und Höhenlinien behalten; drei Zusatztexte entfernt; Mikrovisualisierungen in 01–04; Schritt 05 „Kaleidoskop“ mit harmonisierter Palette und Blöcken nur unter „Alle“; statische Gebäude ausgeblendet.
- Öffentlicher Export schließt Selbstbeobachtungs-Karten im lokalen Erinnerungsskelett strikt aus.

## 0.9.0 — 2026.12.21 · Prisma Max

- Bei genügend Material umfasst der freie Rückblick 6–9 Karten im ausgewogenen und 8–12 im erweiterten Modus. Die Spalten ordnen sich nach realer Kartenhöhe beim Aufklappen, Filtern oder Anpassen der Größe neu an.
- Neuer unabhängiger Bereich Selbstporträt (separat vom Kartenlimit): lost 2 optionale Impulse mit geringerer Wiederholungsgewichtung aus, unterstützt eine geprüfte statische SVG-Vignette, eine manuell kopierbare Notiz (nie automatisch eingefügt) und ein geprüftes Modell-Kolophon, das beim Teilen ausgeblendet werden kann.
- Neuer unabhängiger Bereich Notiz (optional 0–1 pro Ausgabe) zu einem konkreten Moment mit aufklappbarem Zitat.
- Ausrichtung des Kolophons, doppelte Anführungszeichen sowie doppelte Signaturen korrigiert und Versionsangaben abgeglichen.

## 0.7.1 — 2026.12.21 · Prisma Max

- Der Bereich „Mehr“ auf der Startseite ist zunächst eingeklappt. Nach dem Öffnen lässt sich der Modus für die freie Reflexion über zwei abgerundete Schaltflächen wählen. Die Auswahl wird automatisch gespeichert.
- Beim Seitenwechsel bleiben die vier Hauptregister an ihrer Position. Datumsauswahl sowie Teilen und Exportieren stehen in derselben Navigationsleiste und rücken in schmalen Ansichten in die nächste Zeile.

## 0.7.0 — 2026.12.21 · Prisma Max

- Fehler beim PNG-Export behoben, bei dem mehrere Seiten zu überlangen Streifen zusammengefügt wurden: Jede Seite wird jetzt als eigenes scharfes PNG gespeichert.
- 9 neue offizielle Kaleidoskop-Elemente ergänzt (Zutatenliste, Ausschnitt/Lochung, geborgter Applaus SOLO, Abspann, Domino, Volvelle-Wörterbuch, Echo, Streichgedicht und Wetterkarte) mit Hell/Dunkel-Stil und JS-freiem HTML-Export.
- „Mehr“ auf der Startseite vereinfacht (ohne verschachteltes „Erweitert“) und Kreativmodus ergänzt: Ausgewogen (~25 %) oder Flaggschiff (~25–50 %).
- Priorität für überraschende, gut belegte Momente, ehrliche Hinweise bei fehlender Fortsetzung und SVG-Qualitätsprüfung.

## 0.6.0 — 2026.12.20 · Prisma Max

- Wichtige Änderung: Durch das Entfernen alter Layout-Pfade steigt die Ausgabe von Pro auf **`Melete 2026.12.20 · Prisma Max`**. Ältere Dateien werden nicht automatisch gelöscht; bei Bedarf vorher als HTML oder PNG exportieren.
- Teilen-Karten in 3 Ebenen: Ist `shareMoment` vorhanden, entfällt das doppelte `eventTitle` (Titel → Fazit → Originalzitat).
- Alltagsnahe Zitat-Labels (9 Sprachen) sowie kein vertikaler Umbruch mehr beim „Ausklappen“-Button im Datenschutzhinweis.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Umschlag der Selbstbeobachtung: ergänzt den dezenten Hinweis „Zum Öffnen klicken“ samt sanfter Hover-Reaktion und entfernt die doppelte Schaltfläche „New World ↗“ oben.
- Lesetempo & Tonfall je Bereich: zeigt standardmäßig bis zu 4 Karten pro Bereich mit einklappbarem Vollarchiv darunter; Richtungspills filtern auch archivierte Karten und zeigen die Dimensionsform. Ersetzt die starre Titel-Schablone durch abwechslungsreiche Formulierungen, erlaubt punktuell direkte Hinweise in H sowie nach dem Öffnen in I, formuliert Bereich A alltagsnah ohne Fachjargon (Prüfmodell im aufgeklappten Detail) und passt die Randbeschriftungen je Bereich an.
- Korrekturen & Vielfalt im Freien Rückblick: behebt vertikale Überlappungen (`box-sizing: border-box`, ohne `height: 100%`), gleicht 12-Spalten-Zeilen aus, stapelt Wendekarten per Grid gegen Abschneiden, stabilisiert Filterzustände, zielt per Auswahlmenü auf 4–6 Karten und ergänzt automatisch angeordnete `flow`-Diagramme.
- README-Bereinigung: nennt einheitlich neun Sprachen ohne Sonderhervorhebung einzelner Sprachen.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Freier Rückblick als **interaktives Prisma-Pro-Kaleidoskop**: direkter Partner-Ton, Karte zu Geschmack & Entscheidungen oben, zufälliges fest gespeichertes Layout (Editorial / Bento / Masonry). Mit Mindmap, Status-Anzeigen, Vorher/Nachher-Vorschau, Flip-Karte, Spektrum, Punktmatrix, Aufteilung, Liste, Zeitachse, Zitat und bereinigten statischen SVG-Diagrammen.
- Verschlanktes Deckblatt mit 10 klaren Einzelfokus-Strukturen; kompakte 2–3-Satz-Übersicht standardmäßig eingeklappt.
- Eine Version nur aus bereinigten Ereignissen und kurzen Zitaten der drei öffentlichen Bereiche (H/A/S), ohne Selbstbeobachtung; beim Export mit offenem Hinweis beibehalten.
- **KI-Freirückblick aktivieren** in die **Einstellungen** verschoben (mit `i`-Datenschutzhinweis); Offline-HTML & PNG rendern statisch entfaltete Infografiken (max. 4 Seiten). Altes `blocks`-Format bleibt kompatibel.

## 0.4.0 — 2026.12.20

- Seite „Freier Rückblick“ nach dem Brief an dich selbst hinzugefügt: wird im selben Durchlauf unter Wahrung der DSH-/Codex-Trennung samt optionaler fundierter Karte erzeugt (standardmäßig aktiv, unter Mehr → Erweitert abschaltbar).
- Share-Karten und Offline-HTML aktualisiert: „KI und ich…“-Deckblatt mit festem Erstellungsdatum (bleibt beim Re-Export erhalten), Freier Rückblick ab Seite 2 (max. 4 Seiten) vor den regulären Karten und einmalige melete-skill-Fußzeile am Ende (mit GitHub-Link im HTML).
- Der freie Rückblick wird vollständig exportiert, wenn er hineinpasst. Bei mehr als vier Seiten haben vollständige, von der KI gewählte Absätze Vorrang. HTML enthält standardmäßig die Selbstbeobachtung. Ist sie ausgeschaltet, bleibt der freie Rückblick auf Basis öffentlicher Karten erhalten.
- Lizenzwechsel & Hinweise: Eigener Melete-Code wechselt von Apache-2.0 auf MITNC-1.0 (benutzerdefinierte Source-Available-Lizenz); frühere externe Beiträge und ältere Versionen behalten Apache-2.0, Lens bleibt CC BY 4.0 und NOTICE ergänzt React (MIT) und Hintergrundfotos.

## 0.3.8 — 2026.12.20

- Lange Teilen-Bilder wiederholen den Ereignistitel bei Doppel-Titel-Karten nicht mehr, innere Seitenzahlen überlappen nicht mehr das Sonnen-/Mond-Symbol und sehr hohe Exporte werden sicher aufgeteilt. Das ausführliche Offline-HTML erhält Absatzumbrüche und zeigt Bereichstitel in allen 9 Sprachen an. Bei englischer Oberfläche erscheinen die Versionshinweise in den Einstellungen nur auf Englisch.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- Auf der Startseite bleiben Start und Mehr gleich breit untereinander. Beim Aufklappen bleibt die Starttaste an Ort und Stelle. Datums- und Modellauswahl passen in schmale Seitenleisten. Offline-HTML-Berichte brechen lange Titel und Tabs auf kleinen Bildschirmen um. Die Navigation verdeckt nach einem Sprung keine Abschnittstitel mehr.

## 0.3.6 — 2026.12.16 · 明辨 Plus

Bei der Überstunde sah ich, dass RonnyHe die diesjährige KI-Nutzung zusammenfassen will. Ich geriet kurz in Panik und wusste: Ich muss meine Veröffentlichung beschleunigen. Ich kann nicht weiter daran feilen.

- „明辨 Plus“ ergänzt Doppeltitel, Fortschrittsanzeige, Einstellungsbereich, Methodenkarten, Prüfung und Veröffentlichungsregel. Die vollständigen chinesischen und englischen Hinweise stehen im CHANGELOG.

## 0.3.5 — 2026.12.16

- Beobachtungskarten zeigen jetzt eine belegte Einschätzung über dem ursprünglichen Ereignissatz und der Analyse. Beide Titel bleiben in gespeicherten Rückblicken und Exporten erhalten.

## 0.3.4 — 2026.12.15

- Der Button „Originaldialog und Kontext anzeigen“ bei Kartenbelegen öffnet nun die passende Stelle; fehlende Stile für Zitatlinks und den Blätterer wurden in den öffentlichen Builds ergänzt.

## 0.3.3 — 2026.12.15

- Die Review-Karten beginnen jetzt mit einem klaren Urteil statt mit einer Ereigniszusammenfassung; der konkrete Vorfall wird der erste Satz des Textes. Eine Karte öffnet sich an Ort und Stelle und zeigt Grund, Belege und Details. Seiten-Schublade, Quellenzahl, „Prüfen“ und die sichelförmige Seitenzier sind entfernt.
- Die Startseite lässt die Überschrift „Stimmen“ weg, sodass die Karten oben beginnen; „Werkzeuge und Umgebung“ steht jetzt direkt vor dem Umfang.
- Die Bezeichnungen und Richtungskriterien sind in klarer Sprache geschrieben („Was das Urteil stützt“ / „Andere Erklärung“). Die Vorgaben verlangen eine unparteiische Haltung, aber ein klares Urteil, wenn die Belege reichen; KI wird mit dem üblichen Wort der Ausgabesprache benannt, nicht mit „es“.
- Die Warteseite aktualisiert sich alle 0,4 Sekunden, unterscheidet Erfassen und Lesen, zeigt die aktuelle Phase des Quell-Agenten und den Status jeder Quelle und kennzeichnet Ordnen, Zusammenführen, Ausfeilen und Speichern.
- Im Stimmen-Bereich der Startseite sind KI- und Freundeskarten jetzt etwa gleich stark vertreten. Untertitel und Hinzufügen-Formular sind entfernt; auf breiten Bildschirmen füllen die Karten die verfügbare Höhe.
- Zeit- und Modellkapseln sind jetzt gleich breit, die Kompasse der acht Zivilisationen sind feiner gestaltet, und in DSH lässt sich das Fenster wieder über den oberen Titelbereich ziehen.
- Zeigt beim Lesen lokaler Aufzeichnungen den aktuellen Lesefortschritt. Die Zählung läuft lokal und verursacht keine zusätzlichen Modellaufrufe.
- Angemeldete Plugin-Anbieter aus Magpies `plugin-providers.json` werden nun zusammen mit `providers.json` in der Liste der Zusammenfassungsanbieter angezeigt.

## 0.3.2 — 2026.12.12

- Nach dem Abbruch einer Nachlese zeigt das Panel zuverlässig den Fortschritt der nächsten Nachlese an.
- Eine laufende Nachlese lässt sich jetzt jederzeit unterbrechen, ohne ein Teilergebnis zu speichern, und direkt neu starten. Bei Fehlern erscheinen unter dem Hinweis sichere Diagnoseangaben (Phase, HTTP-Status oder Fehlercode).
- Auf der Startseite drehen sich die Figuren um und fliehen weiter, wenn der Mauszeiger ihnen folgt. Danach kehren sie langsam zurück.
- Danke an @Clever530 für die erste Implementierung und die Tests zum Abbruch und zur Fehlerdiagnose.

## 0.3.1 — 2026.12.10

- Belege werden vor dem Speichern mit dem Originaltext abgeglichen. Fehlt das Änderungsprotokoll in der gewählten Sprache, erscheint die englische Fassung.
- Stellt sicher, dass der Exportordner vor dem Öffnen existiert, und öffnet bei fehlender Zieldatei direkt den Exportordner.
- Vollständige Unterstützung für Koreanisch (`한국어`) in Oberfläche, Seitenleiste (`복기`), Prompts, 16-Methoden-Katalog, Offline-HTML-Export und allen 62 Stimmen-Einträgen.
- 9-sprachiges integriertes Änderungsprotokoll (`CHANGELOG.md` + `changelog/<lang>.md`) mit automatischer Sprachwahl und englischem Fallback.
- Glättet die Sonnen- und Mondbahn zu einem durchgehenden Himmelsbogen mit sanfter Transparenz am Horizont ohne Sprünge um 12:00/0:00 oder harte Schnitte um 6:00/18:00.
- Beschleunigt die Erstellung durch speicherinterne Kurzreferenzen (`[E01]` + Ankerprüfung, abwärtskompatibel), gemeinsamen Präfix der drei öffentlichen Bereiche für Prefix Cache (Selbstbeobachtung bleibt strikt isoliert) und lokalen inkrementellen Sitzungs-Cache.

## 0.3.0 — 2026.12.09 Kairos Pro

- Verschlankt die Startseite mit Zeitkapsel, Modellkapsel und dem Übergang „Raumzeit betreten“ mit acht Zivilisations-Zifferblättern.
- Vereint Teilen und detaillierten interaktiven HTML-Export in einem Panel und behebt das Öffnen von Ordnern unter Windows, macOS und Linux.
