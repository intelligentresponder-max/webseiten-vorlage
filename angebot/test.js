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
const mit = { ...P, aktion: { name: "T", von: "2027-11-22", bis: "2027-11-29", prozent: 10 } }, akt = (t) => R.rechne(mit, { paket: "basis", extras: { ratgeber: 1 }, abo: "" }, t);
a.equal(akt("2027-11-21").nachlass, 0); a.equal(akt("2027-11-30").nachlass, 0); a.equal(akt(undefined).nachlass, 0);
a.equal(akt("2027-11-22").nachlass, Math.round(preis(P.pakete, "basis") / 10), "Rabatt nur auf das Paket"); a.equal(akt("2027-11-29").einmalig, akt("2027-12-01").einmalig - akt("2027-11-29").nachlass);
const x = { paket: "basis", extras: { standort: 2, ratgeber: 1 }, abo: "pflegeplus" };
a.deepEqual(R.lies("Text davor " + R.schreibe(x, "en") + "\nText danach", P), { sprache: "en", ...x });
a.equal(R.lies("kein Code", P), null); a.equal(R.lies("W1|de|fremd|-|-", P), null);
// Plus muss günstiger sein als Basis mit denselben Zusätzen, sonst lohnt sich das Paket nicht.
a.ok(preis(P.pakete, "plus") < r("basis", P.pakete.find((p) => p.id === "plus").enthalten).einmalig);
console.log("Angebotsrechner: alle Prüfungen bestanden.");
