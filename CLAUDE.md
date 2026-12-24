# Webseiten-Vorlage – Projektkontext

> Diese Datei liest der Agent vor jeder Arbeit im Projekt.

## 👤 Wer ich bin
- Name: André Schwarz
- Vorhaben: ASGlobal (André Schwarz Global)
- Rolle: Texter und Entwickler
- Kontakt: siehe `impressum.html`

## 🎯 Was dieses Projekt ist
Eine Vorlage für Websites kleiner Betriebe. Eine Datei (`firma.json`) wird ausgefüllt, daraus entsteht die
komplette Website. Dazu gehören eine Landingpage und ein Handbuch für Interessierte sowie zwei Demos mit
erfundenen Betrieben. Entstanden aus den Erfahrungen im Repo `topwash`. Texte, Fotos und Logos von dort
gehören dem Betreiber und werden hier nicht verwendet.

## 🗣️ Sprache und Ton
- Anrede: Sie. Sachlich und freundlich, kurze Sätze, Fachwörter erklären.
- Rechtstexte nennen keine Paragrafen.
- Jede Überschrift im Handbuch bekommt ein Icon, jedes Bild einen beschreibenden Alt-Text.

## 🗂️ Projektstruktur
- `index.html`, `handbuch.html`, `seite.css`: Landingpage und Handbuch, von Hand gepflegt
- `bauen.js`, `pruefen.js`, `neues-projekt.js`, `teile/`: das Werkzeug
- `demos/`: Eingabedateien der Demos. `demo-fahrrad/` und `demo-baeckerei/` sind erzeugt, nie von Hand ändern
- `vorlagen/`: leere `firma.json`, Fragebogen, Projekt-`CLAUDE.md`
- `skills/neue-website/`: Ablauf für den Agenten

## 📚 Pflichtlektüre (vor jeder Änderung)
- `DATENREGELN.md`, `docs/LAYOUT.md`, `docs/AGENTEN.md`, `docs/LOCATOR.md`

## 🤝 Agenten-Trio (verbindlich)
1. Datenschutz-Agent, prüft gegen `DATENREGELN.md`
2. Branding-Agent, prüft gegen `docs/LAYOUT.md`
3. Review-Agent, prüft Inhalt und Technik

## 📏 Regeln
- Keine neuen Abhängigkeiten ohne Rückfrage. Bisher: keine einzige.
- Keine echten Daten in Beispielen. Telefonnummern der Demos stammen aus dem Bereich, der für erfundene
  Nummern reserviert ist (069 90009xxx), E-Mail-Adressen enden auf `.example`.
- Für jeden Kunden ein eigenes Projekt mit `node neues-projekt.js <name>`, nie in diesem Ordner.

## ⌨️ Befehle
- `node bauen.js demos/fahrrad.json` und `node bauen.js demos/baeckerei.json`
- `node pruefen.js` prüft alles inklusive Demos
- `node neues-projekt.js <name>` legt ein Kundenprojekt an
