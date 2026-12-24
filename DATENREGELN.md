# Datenregeln für dieses Projekt

> Der Agent prüft jede Änderung und jeden neuen Inhalt gegen diese
> Liste, bevor er weiterarbeitet. Bei Zweifel: lieber weglassen und
> rückfragen.

## Erlaubt

- Allgemeine Firmeninformationen, die auf der Website stehen
- Fiktive Beispieldaten (Max Mustermann, Beispiel GmbH, 123,45 €)
- Vorlagen und Gerüste ohne Personenbezug
- Veröffentlichte Preise und Konditionen

## Verboten

- Echte Kunden- und Lieferantendaten
  - Namen, Adressen, E-Mails, Telefonnummern, Geburtsdaten
  - Interne Kundennummern, Vertragsnummern
  - Zahlungsdaten, Kontonummern, Steuernummern von Dritten
- Echte Rechnungen oder Angebote mit personenbezogenen Daten
- Interne Geschäftsinformationen
  - Einkaufspreise, Lieferantenkonditionen
  - Umsatzzahlen, Gewinnmargen
- Mitarbeiterdaten jeder Art
- Zugangsdaten
  - API-Schlüssel, Tokens, Passwörter
  - SSH-Schlüssel, `.env`-Dateien

## Screenshots und Bilder

- Vor dem Hochladen: Namen, Adressen, E-Mails, Telefonnummern schwärzen.
- Keine Bildschirmfotos von Mail- oder Messenger-Fenstern.
- Keine Fotos, auf denen Mitarbeiter erkennbar sind, ohne deren
  schriftliche Zustimmung.

## Tools und Dienste

- Jeder verbundene Dienst (MCP-Server, Connector) ist ein möglicher
  Datenweg zu Dritten. Vor dem Verbinden prüfen: welche Daten sendet er,
  wo liegen die Server, gibt es einen Auftragsverarbeitungsvertrag.
- Bei Diensten, die mit echten Personendaten arbeiten sollen, vorher
  mit dem Datenschutzbeauftragten klären.

## Vor jedem Speichern oder Senden

1. Steht unter „Verboten“ etwas davon in der Datei?
2. Sind Platzhalter `[hier eintragen]` noch im Text?
3. Wenn es rausgeht: ist der Empfänger wirklich richtig?

## Was tun bei Verstoß

- Datei sofort entfernen.
- Falls schon versandt oder veröffentlicht: Empfänger informieren und
  um Löschung bitten.
- Zugangsdaten bei Verdacht sofort beim Dienst zurückziehen und neu
  erstellen.
- Vorfall in `docs/AGENTEN.md` unter „Audit-Notizen“ eintragen, damit
  die Regel beim nächsten Rückblick verschärft werden kann.
