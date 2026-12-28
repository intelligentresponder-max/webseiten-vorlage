# 🧱 Webseiten-Vorlage

Eine Datei ausfüllen, eine komplette Website bekommen. Für kleine Betriebe mit einem oder mehreren Standorten.

- 🏠 Landingpage: https://intelligentresponder-max.github.io/webseiten-vorlage/
- 📘 Handbuch: https://intelligentresponder-max.github.io/webseiten-vorlage/handbuch.html
- 🚲 Demo Fahrradwerkstatt: https://intelligentresponder-max.github.io/webseiten-vorlage/demo-fahrrad/
- 🥖 Demo Bäckerei: https://intelligentresponder-max.github.io/webseiten-vorlage/demo-baeckerei/
- 🚗 Demo Autowäsche: https://intelligentresponder-max.github.io/webseiten-vorlage/demo-autowaesche/

## 🧲 Verkaufsstrecke Autowäsche (Entwurf, `noindex`)
`autopflege.html` (Interesse) → `demo-autowaesche/` (ausprobieren) → `anfrage.html` (fertige E-Mail). Ohne Server, ohne Cookies.

## 🚀 Schnellstart (braucht nur Node.js)

```bash
node neues-projekt.js mein-betrieb
cd ../mein-betrieb
# firma.json öffnen und ausfüllen
node bauen.js
node pruefen.js
```

## 🗂️ Aufbau

| Pfad | Zweck |
|---|---|
| `firma.json` (im neuen Projekt) | alle Angaben zum Betrieb |
| `bauen.js` | macht daraus die Website |
| `pruefen.js` | findet Fehler vor der Veröffentlichung |
| `neues-projekt.js` | legt ein eigenständiges Projekt an |
| `teile/` | Aussehen, Icons, Farben, Antwort-Assistent |
| `vorlagen/` | leere `firma.json`, Fragebogen |
| `docs/STANDARDS.md` | verbindliche Regeln, soweit möglich von `pruefen.js` kontrolliert |
| `skills/`, `docs/`, `CLAUDE.md` | Anleitung für KI-Agenten |

Schriften: Source Sans 3 und Oswald, freie Lizenz, Lizenztexte in `schriften/`.
