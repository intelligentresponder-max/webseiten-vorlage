/* Rechnet Angebote. Läuft im Browser und in Node. Eine Rechnung für Formular und Angebotsvorlage. */
(function (wurzel) {
  "use strict";
  // Aktion gilt nur im eingetragenen Zeitraum. tag als JJJJ-MM-TT
  function aktion(preise, tag) {
    var a = preise.aktion; return a && a.prozent > 0 && tag && tag >= a.von && tag <= a.bis ? a : null;
  }
  // auswahl: { paket, extras: {id: menge}, abo }. Enthaltene Mengen kosten nichts.
  function rechne(preise, auswahl, tag) {
    var paket = preise.pakete.find(function (p) { return p.id === auswahl.paket; }) || preise.pakete[0];
    var zeilen = [{ art: "paket", id: paket.id, menge: 1, einzel: paket.preis, summe: paket.preis }], frei = [];
    preise.extras.forEach(function (x) {
      var enthalten = paket.enthalten[x.id] || 0, menge = Math.min(Math.max(Math.floor((auswahl.extras || {})[x.id] || 0), 0), x.max);
      if (enthalten) frei.push({ id: x.id, menge: enthalten });
      var zahlen = Math.max(menge - enthalten, 0);
      if (zahlen) zeilen.push({ art: "extra", id: x.id, menge: zahlen, einzel: x.preis, summe: zahlen * x.preis });
    });
    var abo = preise.abos.find(function (a) { return a.id === auswahl.abo; }) || null;
    var akt = aktion(preise, tag), nachlass = akt ? Math.round(paket.preis * akt.prozent / 100) : 0;
    return { paket: paket, zeilen: zeilen, frei: frei, abo: abo, aktion: akt, nachlass: nachlass, einmalig: zeilen.reduce(function (s, z) { return s + z.summe; }, 0) - nachlass, monatlich: abo ? abo.preis : 0 };
  }
  // Code ohne persönliche Angaben, z. B. W1|de|basis|stellen:1,ratgeber:2|pflege
  function schreibe(a, sprache) {
    var x = Object.keys(a.extras || {}).filter(function (k) { return a.extras[k] > 0; }).map(function (k) { return k + ":" + a.extras[k]; }).join(",");
    return ["W1", sprache, a.paket, x || "-", a.abo || "-"].join("|");
  }
  function lies(text, preise) {
    var m = /W1\|([a-z-]{2,8})\|([a-z]+)\|([a-z0-9:,]+|-)\|([a-z]+|-)/.exec(text || "");
    if (!m || !preise.pakete.some(function (p) { return p.id === m[2]; })) return null;
    var extras = {};
    if (m[3] !== "-") m[3].split(",").forEach(function (t) {
      var k = t.split(":"), x = preise.extras.find(function (e) { return e.id === k[0]; });
      if (x) extras[k[0]] = Math.min(Math.max(parseInt(k[1], 10) || 0, 0), x.max);
    });
    return { sprache: m[1], paket: m[2], extras: extras, abo: preise.abos.some(function (a) { return a.id === m[4]; }) ? m[4] : "" };
  }
  function geld(betrag, preise, locale) {
    return new Intl.NumberFormat(locale, { style: "currency", currency: preise.waehrung, minimumFractionDigits: betrag % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(betrag);
  }
  var api = { aktion: aktion, rechne: rechne, schreibe: schreibe, lies: lies, geld: geld };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else wurzel.RECHNEN = api;
})(this);
