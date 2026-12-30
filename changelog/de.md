# Änderungsprotokoll

## 0.9.28 — 2026.12.31

- Behoben: Nach dem Öffnen von „Teilen“ blieb das gesamte Panel leer. In `collectProjects()` fehlte beim Lesen von `meta.stats.shareStats.projects` das Segment `.stats`, was bei neueren Rückblicken zu einem `TypeError` führte.

## 0.9.27 — 2026.12.31

- Die 8 fehlenden lokalisierten Änderungsprotokolle für `0.9.26` wurden nachgetragen, sodass die `export-qa`-Prüfung wieder besteht.
- Das Manifest des gebündelten Skills wurde auf `melete-skill 0.11.18` synchronisiert.

## 0.9.26 — 2026.12.31

- Fünf Bereiche ohne sichelförmige Akzentränder überarbeitet: drei Hinweisbalken in `04 Selbstporträt` entfernt, Randnotizen in `03 Brief der KI` als ruhige Karten mit einzeiligen Koordinaten und kleinem `11.5px`-Schließen-Button gestaltet, Empfehlungen in `02 Zusammenarbeit` als zweispaltige nummerierte Karten plus abgerundete Fragezeile mit sanften CSS-Animationen.
- „Deine neue Welt“ vereinfacht: nur noch die Tabs `Auswahl` und `Bibliothek`; `Über`, `Entdecken` und `Von diesem Spiegel` entfernt und auf `Integrierter Katalog / Passend zu diesem Rückblick` umgestellt.
- Klarere Sprache in Prompts und Beschriftungen: Fazit zuerst (`title-behavior-sentence` entfernt), aktualisierte Bezeichnungen in 9 Sprachen für Selbstporträt und freien Rückblick (`Gesamteindruck` / `Notiz der KI-Autorin` / `Worte für später`) sowie einklappbare Beteiligtenliste in der KI-Signatur.

## 0.9.25 — 2026.12.30

- Die Titelkarte wird nur noch in `01 Erinnerungsraum` angezeigt und per feiner Trennlinie mit der Einleitung in einer gemeinsamen Kopfkarte vereint (oben: Jahr, Titel, klappbare Zusammenfassung, Frage, Absicht und Emblem; unten: `01 · Erinnerungsraum` und Einleitung; ohne Trennlinie bei fehlenden Erinnerungsdaten).
- Die Titelkarte entfällt in `02 Zusammenarbeit`, `03 Brief der KI`, `04 Selbstbild` und `05 Freier Rückblick`, sodass jeder Tab direkt beim Inhalt beginnt.

## 0.9.24 — 2026.12.30

- Darstellungsfehler der drei Mini-Profilkarten in `02 Zusammenarbeit` behoben: 28 versehentlich beim statischen Aufräumen in `0.9.23` entfernte `.mel-def-*`-CSS-Regeln wiederhergestellt, sodass das geometrische Muster wieder im Hintergrund liegt und Titel, Tags sowie Fußzeilen sauber ausgerichtet sind.
- Vertikales Abschneiden und Zeitstempel-Kürzung im oberen Auswahlmenü (`mel-history-select`) behoben: Spezifität auf `.mel .mel-history-select` (sowie `.mel .mel-year-select`) erhöht, damit `padding: 10px 12px` von `.mel select` nicht mehr greift, `max-width` auf `260px` erweitert und `color-scheme` ergänzt.

## 0.9.23 — 2026.12.30

- Brief der KI mit Plan C parallelisiert: Standardläufe starten Stufe 1 in Batch 1 auf Basis zeitlich gebündelter, entrauschter und maskierter Auszüge und ergänzen Stimmungshinweise in Stufe 2 nicht-blockierend; der Fortschrittsnenner steht von Beginn an fest.
- Codebasis verschlankt und Vorschauen aktualisiert: `memEdits`, entfernte Kartentypen (`modeMeter / dotMatrix / pills`) und die alte `blocks`-Kompatibilitätsschicht entfernt, `lens/methods.json` über `/state` ausgeliefert (`dist/client.js` rund 466 KB kleiner) und den `local-sc-`-Filter beim öffentlichen Export wiederhergestellt; README-Bilder nutzen GitHub-Raw-URLs, `docs/demo` entfällt im npm-Paket und alle 8 Beispielbilder wurden neu gerendert.

## 0.9.22 — 2026.12.29

- Optionale Definitionskarten für die 3 Bereiche (`domainProfiles`) in `02 Zusammenarbeit` und den Exportkarten `03 / 04 / 05` mit elastischen Titeln, qualitativen Achsen ohne Zahlen und 8 lokalen geometrischen Musterfamilien für alle 8 Themen im Hell-/Dunkelmodus.
- Reguläre Karten nutzen ein 2-spaltiges Raster gleicher Höhe, Sonderkarten laufen als vollbreite Bänder unter Beibehaltung aller Aktionen und Kopier-Buttons. Vorteile/Kosten und Zitate sind rahmenlos (`＋ / －` und `“`), und `01 Erinnerungsraum` erhält ein adaptives Bento-Layout für beliebige Zeiträume.
- Fehler behoben: Antigravity zeigt im Modellwähler nun `Antigravity` statt `DSH`; Vorschau zentriert, Deckblatt-Überlappung und Button-Höhe korrigiert. `07`-Etiketten sind nun rahmenlos und gleich groß (`#f6f0e3` / `#252a33`); statischer Export für alle 31 Artefakt-Typen ergänzt sowie Schriftgrößen, Wortgrenzen-Kürzung, Zeilenumbrüche und Tausendertrennzeichen behoben.

## 0.9.21 — 2026.12.28

- Teilen-Karten und Seitenpanel wurden auf ein schlankes `430px`-Hochformat umgestellt (ruhige Hell-/Dunkelpaletten, keine Sichelränder, ringloses Emblem, Reihenfolge `01`→`09`, max. 9 Bilder, `2.5×`-PNG-Export).
- Neue Rasterübersicht (`440px` gleich hohe Vorschaukarten mit weichem Verlauf unten, fester Fußzeile und Drag-and-Drop-Sortierung). Die obere Leiste springt direkt zur Karte; die dynamische `melete-skill`-Fußzeile folgt dem letzten sichtbaren Bild.
- Fehlende 12-Monats-Kurve in `02 · Erinnerungsraum` behoben, mit nummerierten vertikalen Schritten und lückenfreiem Notizraster. `06 · KI-Brief` zeigt den vollständigen Text, Geschenk-Markierungen (`① / ②`), Cursor am Ende und SVG-Geschenke ohne Modellnamen.
- `07 · Selbstporträt` rendert transparente `2×`-Skulptur-PNGs (hell/dunkel) aus `.mesh.gz` samt allen Ausstellungsschildern und bis zu 4 Karten. `08 · Freier Rückblick` wächst einspaltig (bis 15 Karten, Hinweis „keine medizinische Diagnose“); `09 · Neue Welt` nutzt Mikrokarten.
- Doppelte Überschrift im Erinnerungsraum bereinigt, echte Lokalstatistiken eingesetzt, 12-Monats-Schwimmbahn und Aktionsleiste entfernt, vertikale Zeitleiste wiederhergestellt und `?`-Hinweise als sofortige Tooltips umgesetzt.
- Freier Rückblick läuft nun im ersten Batch mit adaptiver AIMD-Steuerung auf anonymisiertem Digest samt Stimmungs-/Gesundheitshinweisen mit Haftungsausschluss; Ticket-Überschreibungen im seriellen Modus und langsame `503`-Wiederholungen wurden behoben.

## 0.9.19 — 2026.12.28

- Abgeschnittene Overlays und Scroll-Versatz bei Speicherraum-Modals und Detail-Drawer (sowie Teilen-Panel) durch Body-Portals mit Scroll-Sperre, Escape-Schließen und Fokus-Rückgabe behoben.
- Hauptlinien als 12-Monats-Zeitbalken (Swimlane) und horizontale Meilenstein-Karten überarbeitet und mit Share-Grafik sowie Offline-HTML synchronisiert.
- Überlappende vertikale Kreispunkte im Brief-Verzeichnis durch eine 2px-Fortschrittsleiste und nummerierte Kapseln (`1..N`) ersetzt.
- 10 flüssige Zufallsanimationen mit nahtlosem Übergang und `prefers-reduced-motion`-Unterstützung für den Geschenk-Zeiger hinzugefügt.

## 0.9.18 — 2026.12.27

- Die äußeren Doppelringe des Emblems wurden entfernt, der Ausschnitt auf `viewBox="104 158 1000 1000"` neu ausgerichtet, Größen im UI und HTML-Export harmonisiert und `icon-180.png` neu erzeugt.
- Die Magpie-Seitenleistensymbole (`page/icon.svg`, `ui/icon.svg`) wurden auf die neue ringlose Silhouette aktualisiert.
- Die Lizenz für eigenen Code wurde von MITNC-1.0 auf MITNC-1.1 (`LicenseRef-MITNC-1.1`) aktualisiert. Bestehende Apache-2.0-Beiträge und CC BY 4.0 Lens bleiben unverändert.

## 0.9.17 — 2026.12.25

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

- Teilen-Karte 06 (KI-Brief) zeigt nun den vollständigen Text, P.S. mit vertikalem Cursor, Geschenk-Überschrift, Zeigersymbol und nummerierte Geschenkkarten.
- Teilen-Karte 07 (Selbstporträt) zeigt nun Schautafeln und bis zu 4 Detailkarten gemeinsam; Karte 04 ergänzt eine Zitat-Lesezeichenkarte.
- Kompakt/Vollständig-Umschalter in den erweiterten Teilen-Optionen entfernt sowie 3-Schritte-Stepper und fixierte Filterleiste in „Deine Neue Welt“ ergänzt.

## 0.9.14 — 2026.12.25

- Lokale Statistikleiste in 01 Erinnerungsraum mit Hover-Erläuterung ergänzt.
- Herkunfts-Badges und ein seitliches Detailpanel („Details →“) für Karten in „Deine Neue Welt“ hinzugefügt.
- Teilen-Bilder verbessert: KI-Badge und optionale Schätzungszeile auf dem Cover, Rhythmus-Tags im Erinnerungsraum sowie 4-Karten-Limit beim Selbstporträt.

## 0.9.13 — 2026.12.25

- Standardreihenfolge beim Teilen an die Plugin-Kapitel angepasst (KI-Brief → Selbstporträt → Freier Rückblick → Neue Welt).
- Überschrift und dezentes Zeigersymbol im Geschenkbereich des KI-Briefs ergänzt.
- Beschriftungen in „Deine Neue Welt“ klarer gefasst („Scenario“, „How to use“, „Effect“).

## 0.9.12 — 2026.12.25

- Freier Rückblick erweitert: bis zu 15 Karten bei passendem Material (Obergrenze, kein Soll) und bis zu 5 Karten vertikal auf einer langen Teilen-Seite ohne Layoutbruch.
- Offenes JSON-Schema `extraStats` mit `Local` / `AI Estimate`-Badges, Hover-Erläuterung im Plugin und kompakter Darstellung in Teilen-Bildern ergänzt.

## 0.9.11 — 2026.12.25

- Teilen-Panel: Titel gekürzt, unnötigen Untertitel entfernt und einen klar erkennbaren Primärbutton-Stil für das Speichern ergänzt.
- Feinschliff & Texte: dezenter atmender vertikaler Cursor am Ende des P.S. im KI-Brief, saubere Kanten bei Geschenk-Hinweisen und klarere Bezeichnungen.

## 0.9.10 — 2026.12.24 · Mneme Pro

- Feinschliff und Aufräumen: Die verbliebene Zusatzzeile im Einladungszustand von `03 · Brief der KI` und 3 ungenutzte CSS-Blöcke wurden entfernt; 10 Halbmond-Kanten (dicker linker Rand an runder Ecke) in Plugin-UI, Share-Karten, Modal-Zitaten und Offline-HTML wurden begradigt.

## 0.9.9 — 2026.12.24 · Mneme Pro

- Weniger visuelle Unruhe in der Nachlese: Die Zusatzzeile bei `03 · Brief der KI` und überflüssige Trennzeichen in den Schritt-Untertiteln wurden entfernt, die Hinweise für Zusammenfassung und Abdeckung auf der Deckkarte ausgeblendet (Klick auf die Karte öffnet die Zusammenfassung weiterhin), der störende Button-Rahmen am Dimensionslabel behoben und `Wie es dazu kam` als ruhige Karte gestaltet.

## 0.9.8 — 2026.12.24 · Mneme Pro

- Die Proportionen des Melete-Emblems wurden in Plugin-UI, Share-Deck und Offline-HTML harmonisiert: Das Kopfzeilen-Emblem füllt nun seinen `72px`-Rahmen (`52px` schmal) statt `44px` in `76px`, das Review-Cover wächst von `46px` auf `54px`, die Share-Fußzeile sinkt von `54px` auf `48px` und das Offline-HTML-Symbol steigt von `38px` auf `46px`.

## 0.9.7 — 2026.12.24 · Mneme Pro

- Das Melete-Emblem wurde durch eine präzise Vektor-Masterdatei ersetzt (exakt konzentrische Doppelringe, weiche Bézier-Kurven, transparentes `currentColor` für Hell/Dunkel-Anpassung). `icon-180.png`, Plugin-UI und Offline-HTML-Export wurden aktualisiert, Treppeneffekte entfernt und eingebettete SVGs um rund 20 KB verschlankt.

## 0.9.6 — 2026.12.24 · Mneme Pro

- Neues Melete-Emblem (monochrome Profil-Silhouette nach der CC0-Skulptur *Female Figure with Crane and Squirrel*), abgeglichen in Plugin-UI, transparentem `icon-180.png`, Share-Deck-Cover und Offline-HTML.
- Die Nachlese öffnet standardmäßig `01 Erinnerungsraum` (mit Fallback auf `02 Zusammenarbeit`).
- Obergrenzen im Erinnerungsraum auf 4 Hauptlinien (je 8 Stationen), 8 Nebenfächer, 10 Notizen und 6 offene Enden erhöht.
- Nebenfächer und Notizen nutzen nun gleich hohe klickbare Karten mit Detail-Modal für Zitate, Quellen und lokale Aktionen.
- Dicke einseitige Rahmen auf abgerundeten Karten entfernt, schmalen HTML-Header-Überlauf behoben und freie Nachlese auf einheitlicher Basis mit 4 dezenten Akzentfarben harmonisiert.

## 0.9.5 — 2026.12.23 · Mneme Pro

- Die Nachlese besteht aus fünf Schritten. Der Erinnerungsraum sammelt Hauptlinien, Nebenprojekte, Notizen und offene Enden, die sich lokal anpinnen, ausblenden und kommentieren lassen.
- Karten zur Zusammenarbeit beginnen mit einem Urteil und zeigen beim Öffnen Quellen und Analyse. Bei ausreichenden Belegen füllt vorhandenes Material eine freie Stelle ohne weiteren Modellaufruf.
- Der KI-Brief kann den ganzen Bericht oder die öffentlichen Einträge nutzen. Randnotizen und gezeichnete Geschenke begleiten den Text. Die Zeichnungen passen sich dem hellen oder dunklen Thema an.
- Das Selbstporträt verbindet eine Punktwolken-Skulptur und kurze Schilder mit einem Dossier zu Urteil, Ursachen, Vorschlägen und Grenzen. Die freie Nachlese übernimmt die aktuelle Farbpalette.
- Bildserien umfassen bis zu neun Seiten. Offline-HTML zeigt alle fünf Schritte statisch. Der öffentliche Export filtert private Erinnerungen, wenn die Selbstbeobachtung deaktiviert ist. Die neun README-Dateien zeigen die aktuelle Ausgabe.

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
