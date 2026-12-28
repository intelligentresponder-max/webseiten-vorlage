"use strict";
// Aufruf: node angebot/test.js
const a = require("assert"), R = require("./rechnen.js"), P = require("./preise.json");
const preis = (l, id) => l.find((x) => x.id === id).preis, r = (paket, extras, abo) => R.rechne(P, { paket, extras, abo });
a.equal(r("start", {}).einmalig, preis(P.pakete, "start"));
a.equal(r("basis", { texte: 1 }).einmalig, preis(P.pakete, "basis"), "Enthaltenes kostet nichts");
a.equal(r("plus", { standort: 4 }).einmalig, preis(P.pakete, "plus") + 2 * preis(P.extras, "standort"), "nur zusätzliche Standorte kosten");
a.equal(r("start", { ratgeber: 99 }).einmalig, preis(P.pakete, "start") + 10 * preis(P.extras, "ratgeber"), "Obergrenze gilt");
a.equal(r("start", { ratgeber: -3 }).einmalig, preis(P.pakete, "start"), "keine negativen Mengen");
a.equal(r("basis", {}, "pflege").monatlich, preis(P.abos, "pflege")); a.equal(r("basis", {}, "gibtsnicht").monatlich, 0);
const x = { paket: "basis", extras: { standort: 2, ratgeber: 1 }, abo: "pflegeplus" };
a.deepEqual(R.lies("Text davor " + R.schreibe(x, "en") + "\nText danach", P), { sprache: "en", ...x });
a.equal(R.lies("kein Code", P), null); a.equal(R.lies("W1|de|fremd|-|-", P), null);
// Plus muss günstiger sein als Basis mit denselben Zusätzen, sonst lohnt sich das Paket nicht.
a.ok(preis(P.pakete, "plus") < r("basis", P.pakete.find((p) => p.id === "plus").enthalten).einmalig);
console.log("Angebotsrechner: alle Prüfungen bestanden.");
