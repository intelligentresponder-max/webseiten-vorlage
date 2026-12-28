# 🧭 Locator: Welche Datei bei welcher Aufgabe?

| Aufgabe | Laden |
|---|---|
| Neue Website für einen Betrieb | `skills/neue-website/SKILL.md`, `vorlagen/fragebogen.md`, `vorlagen/firma-leer.json` |
| Text, Preis oder Öffnungszeit ändern | nur `firma.json`, danach bauen und prüfen |
| Farbe ändern | `firma.json`, Feld `farbe` |
| Aussehen ändern | `docs/LAYOUT.md`, `teile/stil.css` |
| Neue Regel oder Zweifel, was erlaubt ist | `docs/STANDARDS.md` |
| Preis, Paket, Zusatz oder Betreuung ändern | `angebot/preise.json`, danach `node sprachen.js` und `node angebot/test.js` |
| Rabatt anlegen oder ändern | `docs/RABATT.md`, `aktionen` in `angebot/preise.json`, danach `node sprachen.js` |
| Text im Angebot oder Formular ändern, neue Sprache | `angebot/sprachen/`, danach `node sprachen.js` |
| Angebot für einen Kunden schreiben | `angebot.html` im Browser öffnen, Kundenmail einfügen |
| Empfehlungen und Newsletter | `vorlagen/empfehlung.md`, `vorlagen/infokanal.md` |
| Verkaufsstrecke Autowäsche | `autopflege.html`, `anfrage.html`, `demos/autowaesche.json` |
| Neue Seitenart | `bauen.js` |
| Neue Prüfregel nach einem Fehler | `pruefen.js`, dann Notiz in `docs/AGENTEN.md` |
| Neues Icon | `teile/icons.js` |
