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
| 24.12.2026 | Datenschutz: Entwurf enthielt keine Kundendaten, Texte oder Fotos echter Betriebe; Demos nur mit erfundenen Angaben | keine Änderung nötig |
| 24.12.2026 | Branding: Menü-Knopf war auch am Computer sichtbar, zweiter Knopf im Startbereich schlecht lesbar | `teile/stil.css`, `seite.css` |
| 24.12.2026 | Review: PDF druckte Tabellen in der Handy-Ansicht | Regel gilt nur noch am Bildschirm |
| 28.12.2026 | Datenschutz: Zwischenstand der Autowäsche-App enthielt Paketnamen und Preise eines echten Betriebs | Neuer erfundener Betrieb mit eigenen Paketen und Preisen |
| 28.12.2026 | Review: Zwischenstand warb mit einem Zertifikat, das es nicht gibt, und meldete eine Reservierung, die niemand bekam | Beides entfernt, Merkzettel sagt klar „keine Reservierung“, Regeln 1 und 2 in `docs/STANDARDS.md` |
| 28.12.2026 | Review: Demos trugen `noindex`, standen aber in ihrer Sitemap | `bauen.js`, neue Prüfregel in `pruefen.js` |
| 28.12.2026 | Datenschutz: Idee, Kunden nach zehn Kontakten zu fragen, hätte Daten Dritter ohne deren Ja gesammelt | Kunde gibt den Text selbst weiter, Regel 10 in `docs/STANDARDS.md` |
| 28.12.2026 | Review: Barrierefreiheit vor dem Versprechen getestet, 8 Seiten in 2 Breiten ohne automatischen Fund (axe-core, WCAG 2.2 AA) | Formulierung „gebaut nach den Regeln“, keine Bescheinigung |
