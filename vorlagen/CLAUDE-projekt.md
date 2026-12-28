# Projektkontext

> Diese Datei liest der Agent vor jeder Arbeit. Angaben zum Betrieb stehen in `firma.json`.

## 🎯 Was dieses Projekt ist
Statische Website eines Betriebs, gebaut aus `firma.json`. Der Ordner `website/`
wird erzeugt und nie von Hand geändert.

## 🗣️ Sprache und Ton
- Anrede: Sie. Sachlich und freundlich, kurze Sätze.
- Keine Paragrafen in Rechtstexten nennen.

## 📚 Pflichtlektüre
- `docs/STANDARDS.md`, `DATENREGELN.md`, `docs/LAYOUT.md`, `docs/AGENTEN.md`, `docs/LOCATOR.md`

## 📏 Regeln
- Fehlt eine Angabe: nachfragen, nie erfinden. Das gilt besonders für Preise, Bewertungen und Siegel.
- Keine neuen Abhängigkeiten ohne Rückfrage.
- Jede inhaltliche Änderung durchläuft das Trio aus `docs/AGENTEN.md`.

## ⌨️ Befehle
- `node bauen.js` baut die Website
- `node pruefen.js` prüft sie. Erst veröffentlichen, wenn dort „Keine Fehler gefunden“ steht.
