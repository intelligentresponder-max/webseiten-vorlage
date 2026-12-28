# 📏 Standards

> Gelten für jede Seite, jede Demo und jedes Kundenprojekt. Ⓟ heißt: `pruefen.js` achtet darauf.

## 1. 🧾 Nur Wahres
- Keine erfundenen Bewertungen, Siegel, Zertifikate, Kundenzahlen oder Ansprechpersonen. Ⓟ Hinweis bei verdächtigen Wörtern
- Der Assistent sagt offen, dass er kein Mensch ist.
- Erfundene Demo-Betriebe sind auf jeder Seite als Demo gekennzeichnet.
- Eine Marke ist keine Prüfstelle. „Zertifiziert“ nur mit Nachweis einer fremden Stelle.

## 2. ⚙️ Die Seite tut, was sie sagt
- „Gebucht“, „reserviert“, „gesendet“ oder „Danke“ erst anzeigen, wenn es wirklich geschehen ist.
- Fehlt eine Funktion, steht das dort. Beispiel: Der Merkzettel ist keine Reservierung.
- Angezeigte Nummern und Preise stimmen an jeder Stelle überein, auch in Attributen für Programme.

## 3. 📅 Echte Daten mit Datum
- Telefonnummer, Adresse, Preis, Zeiten und Farbe vor der Veröffentlichung vom Betrieb bestätigen lassen.
- Fakten von außen (Fahrplan, Behörde, Recht) brauchen Quelle und „geprüft am TT.MM.JJJJ“.
- Das Datum ändert nur, wer die Fakten wirklich neu geprüft hat. Ⓟ Hinweis nach 90 Tagen

## 4. 🔎 Suchmaschinen
- Entwürfe, Demos und Rechtstexte tragen `noindex`.
- Offen ist eine Seite erst nach Freigabe. Dann `noindex` entfernen und in `sitemap.xml` eintragen. Ⓟ
- Titel bis 60, Beschreibung bis 155 Zeichen. Ⓟ

## 5. 🔒 Datenschutz
- Beim Öffnen lädt nichts von fremden Servern, auch kein Tailwind-CDN und keine Schrift. Ⓟ
- Keine Cookies und kein Senden im Hintergrund. Ⓟ Hinweis
- Links in neuem Tab: `rel="noopener noreferrer"`. Ⓟ
- Keine Zusage wie „100 % anonym“ oder „DSGVO-konform“. Stattdessen sagen, was die Seite tut. Ⓟ Hinweis

## 6. 🕶️ Neutral für den Verkauf
- Keine Namen, Pakete, Preise, Texte, Fotos oder Farben eines echten Betriebs. Ähnliche Fantasienamen zählen auch.
- Nichts, woraus man einen früheren Kunden erraten kann, etwa Branche und Zahl der Standorte zusammen.
- Anbieter bleibt sichtbar: Das Impressum wird nie anonym.

## 7. ♿ Für alle bedienbar
- Eine Hauptüberschrift, Alt-Texte, Breite und Höhe bei Bildern. Ⓟ
- Tasten mindestens 44 Pixel hoch, mit Tastatur erreichbar, passt auf 360 Pixel Breite.

## 8. 🧲 Verkaufstexte
- Reihenfolge: Aufmerksamkeit, Interesse, Wunsch, Handlung. Je Abschnitt ein Gedanke, je Seite ein Ziel.
- Grenzen des Angebots stehen auf der Seite, nicht im Kleingedruckten.
- Preise nur zeigen, wenn sie beschlossen sind.

## 9. 💶 Angebote und Pakete
- Preise stehen nur in `angebot/preise.json`. Solange `freigegeben` auf `false` steht, zeigen die Formulare keine Preise und die Vorlage druckt „Entwurf“.
- Suchmaschinen-Grundlagen und Barrierefreiheit sind in jedem Paket enthalten, auch im kleinsten. Nie als Zusatz verkaufen.
- Nur anbieten, was der Baukasten heute kann. Alles andere ist eine Wunschfunktion und wird einzeln geprüft.
- Kein „bester Preis“ und kein „günstigster Anbieter“, das müsste man beweisen. „Festpreis“ stimmt.
- Eine Aktion wie „Black Friday Deals“ steht unter `aktion` in `angebot/preise.json`. Sie erscheint nur im Zeitraum und nur mit echtem Nachlass auf den normalen Preis.
- Heutige Kosten des Kunden dienen nur dem Vergleich. Alle zahlen für dieselbe Leistung denselben Preis.
- Keinen Platz bei Google versprechen und keine vollständige Barrierefreiheit bescheinigen.

## 10. 🤝 Empfehlungen und Neuigkeiten
- Der Kunde gibt den Text selbst weiter. Nie nach Kontaktdaten anderer Personen fragen und sie nie anschreiben.
- Die Belohnung gibt es für einen neuen Kunden, nie für eine gute Bewertung. Wer empfiehlt, sagt dazu, dass er etwas bekommt.
- Neuigkeiten nur nach eigenem Häkchen und Bestätigung per E-Mail. Das Häkchen ist nie vorausgewählt.

## 11. 🌍 Sprachen
- Deutsch ist die Vorlage. `node pruefen.js` meldet fehlende Texte in anderen Sprachen. Ⓟ
- Eine neue Sprache geht erst online, wenn ein Mensch sie gegengelesen hat, der sie gut spricht.
