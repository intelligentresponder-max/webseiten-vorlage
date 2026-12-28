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
const dk = P.aktionen.find((x) => x.id === "dreikoenig"), wert = (tag) => R.rechne(P, { paket: "basis", extras: { ratgeber: 1 }, abo: "" }, tag);
for (const t of ["2026-12-27", "2027-01-07", "", undefined]) a.equal(wert(t).nachlass, 0, "kein Rabatt am " + t);
for (const [t, p] of Object.entries(dk.tage)) { a.equal(wert(t).nachlass, Math.round(wert("").einmalig * p / 100)); a.equal(wert(t).regulaer, wert("").einmalig); }
// Letzte Sekunde in Berlin gilt noch, die nächste nicht mehr. Der Besucher kann überall sitzen.
const z = (iso) => R.berlin(new Date(iso)), akt = R.aktion(P, "2027-01-06");
a.deepEqual(z("2027-01-06T22:59:59Z"), { tag: "2027-01-06", sekunde: 86399 }); a.equal(z("2027-01-06T23:00:00Z").tag, "2027-01-07"); a.equal(R.aktion(P, z("2027-01-06T23:00:00Z").tag), null);
a.equal(R.rest(akt, new Date("2027-01-06T22:59:59Z")), 1); a.equal(R.rest(akt, new Date("2027-01-06T23:00:00Z")), 0); a.equal(R.rest(R.aktion(P, "2027-01-05"), new Date("2027-01-05T23:00:00Z")), 86400);
const x = { paket: "basis", extras: { standort: 2, ratgeber: 1 }, abo: "pflegeplus" }, ohneTag = { sprache: "en", ...x, tag: "" };
a.deepEqual(R.lies("Text davor " + R.schreibe(x, "en") + "\nText danach", P), ohneTag);
a.equal(R.lies(R.schreibe(x, "en", "2026-12-28"), P).tag, "2026-12-28");
a.equal(R.lies("kein Code", P), null); a.equal(R.lies("W1|de|fremd|-|-", P), null);
// Plus muss günstiger sein als Basis mit denselben Zusätzen, sonst lohnt sich das Paket nicht.
a.ok(preis(P.pakete, "plus") < r("basis", P.pakete.find((p) => p.id === "plus").enthalten).einmalig);
console.log("Angebotsrechner: alle Prüfungen bestanden.");
