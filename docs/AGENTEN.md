# 🤝 Agenten-Trio

Jede inhaltliche Änderung durchläuft drei Prüfungen nacheinander. Findet eine etwas, wird erst korrigiert.

## 1. 🔒 Datenschutz
- Steht etwas aus „Verboten“ (`DATENREGELN.md`) in einer Datei?
- Lädt eine Seite beim Öffnen Inhalte von fremden Servern?
- Sind Personen oder Kennzeichen auf Fotos erkennbar?

## 2. 🎨 Branding
- Passt alles zu `docs/LAYOUT.md`? Handy (360 Pixel) und Computer ansehen.
- Einheitliche Anrede, verständliche Knöpfe, Alt-Texte vorhanden?

## 3. 🔍 Review
- `node bauen.js` und `node pruefen.js` ohne Fehler?
- Ist jede Zahl, jedes Siegel, jede Bewertung belegt? Unbelegtes streichen.
- Stimmen Preise und Öffnungszeiten mit der Angabe des Betriebs überein?

## 📝 Audit-Notizen
| Datum | Fund | Gelöst durch |
|---|---|---|
| 24.12.2026 | Datenschutz: Entwurf enthielt keine Kundendaten, Texte oder Fotos aus `topwash`; Demos nur mit erfundenen Angaben | keine Änderung nötig |
| 24.12.2026 | Branding: Menü-Knopf war auch am Computer sichtbar, zweiter Knopf im Startbereich schlecht lesbar | `teile/stil.css`, `seite.css` |
| 24.12.2026 | Review: PDF druckte Tabellen in der Handy-Ansicht | Regel gilt nur noch am Bildschirm |
