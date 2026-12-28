---
name: neue-website
description: Baut aus der Webseiten-Vorlage eine Website für einen Betrieb. Nutzen, wenn eine neue Kunden-Website angelegt oder eine firma.json ausgefüllt werden soll.
---

# 🧱 Neue Website bauen

1. Existiert noch kein Projekt: in der Vorlage `node neues-projekt.js <name>` ausführen und in den neuen Ordner wechseln.
2. `vorlagen/fragebogen.md` mit dem Nutzer durchgehen, in kleinen Blöcken. Fehlendes nachfragen, nie erfinden.
3. `firma.json` ausfüllen. Freiwillige Listen (`zusatz` für den Merkzettel, `vorteile`, `hinweise`, `ratgeber`, `jobs`) leer lassen, wenn nichts vorliegt.
4. Eigenes Bild nach `bilder/` legen und in `start.bild` eintragen. Alt-Text beschreibt, was zu sehen ist.
5. `node bauen.js`, dann `node pruefen.js`. Fehler beheben, bis „Keine Fehler gefunden“ erscheint.
6. Trio aus `docs/AGENTEN.md` durchführen.
7. Vor der Veröffentlichung: Der Betrieb bestätigt Preise, Zeiten, Telefonnummern und Rechtstexte schriftlich.

Fertige HTML-Seiten nie von Hand ändern. Beim nächsten Bauen wären die Änderungen weg.
