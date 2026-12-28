/* Rechnet Angebote. Läuft im Browser und in Node. Eine Rechnung für Formular und Angebotsvorlage. */
(function (wurzel) {
  "use strict";
  // Datum und Sekunde des Tages in Berlin, egal wo der Besucher sitzt
  function berlin(jetzt) {
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(jetzt).forEach(function (t) { o[t.type] = t.value; });
    return { tag: o.year + "-" + o.month + "-" + o.day, sekunde: +o.hour * 3600 + +o.minute * 60 + +o.second };
  }
  function plusTage(tag, n) { return new Date(Date.parse(tag + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10); }
  // Laufende Aktion oder null. Nach dem letzten Tag, 23:59:59 Uhr, gibt es keine mehr.
  function aktion(preise, tag) {
    var a = (preise.aktionen || []).find(function (x) { return tag && tag >= x.von && tag <= x.bis; });
    return a ? { id: a.id, einfuehrung: !!a.einfuehrung, staffel: a.staffel, bis: a.bis, danach: plusTage(a.bis, 1) } : null;
  }
  // Rabattsatz der n-ten Website. Der letzte Wert der Staffel gilt für alle weiteren.
  function satz(staffel, n) { return staffel[Math.min(n, staffel.length) - 1]; }
  // Sekunden bis zum Ende der Aktion
  function rest(akt, jetzt) { var b = berlin(jetzt); return Math.max((Date.parse(akt.danach) - Date.parse(b.tag)) / 1000 - b.sekunde, 0); }
  var HOECHSTENS = 10;
  // auswahl: { paket, extras: {id: menge}, abo, websites }. Enthaltene Mengen kosten nichts. Die Zeilen gelten je Website.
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
    var n = Math.min(Math.max(Math.floor(auswahl.websites || 1), 1), HOECHSTENS), akt = aktion(preise, tag), je = zeilen.reduce(function (s, z) { return s + z.summe; }, 0), punkte = 0;
    if (akt) for (var i = 1; i <= n; i++) punkte += satz(akt.staffel, i);
    var nachlass = Math.round(je * punkte / 100);
    return { paket: paket, zeilen: zeilen, frei: frei, abo: abo, aktion: akt, websites: n, je: je, nachlass: nachlass, regulaer: je * n, einmalig: je * n - nachlass, monatlich: abo ? abo.preis * n : 0 };
  }
  // Code ohne persönliche Angaben, z. B. W1|de|basis|stellen:1,ratgeber:2|pflege|3 (letztes Feld: Zahl der Websites, fehlt bei einer)
  function schreibe(a, sprache) {
    var x = Object.keys(a.extras || {}).filter(function (k) { return a.extras[k] > 0; }).map(function (k) { return k + ":" + a.extras[k]; }).join(",");
    return ["W1", sprache, a.paket, x || "-", a.abo || "-"].concat(a.websites > 1 ? a.websites : []).join("|");
  }
  function lies(text, preise) {
    var m = /W1\|([a-z-]{2,8})\|([a-z]+)\|([a-z0-9:,]+|-)\|([a-z]+|-)(?:\|(\d{1,2}))?/.exec(text || "");
    if (!m || !preise.pakete.some(function (p) { return p.id === m[2]; })) return null;
    var extras = {};
    if (m[3] !== "-") m[3].split(",").forEach(function (t) {
      var k = t.split(":"), x = preise.extras.find(function (e) { return e.id === k[0]; });
      if (x) extras[k[0]] = Math.min(Math.max(parseInt(k[1], 10) || 0, 0), x.max);
    });
    return { sprache: m[1], paket: m[2], extras: extras, abo: preise.abos.some(function (a) { return a.id === m[4]; }) ? m[4] : "", websites: Math.min(Math.max(+m[5] || 1, 1), HOECHSTENS) };
  }
  function geld(betrag, preise, locale) {
    return new Intl.NumberFormat(locale, { style: "currency", currency: preise.waehrung, minimumFractionDigits: betrag % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(betrag);
  }
  // Welche Stufen in dieser Bestellung gelten, z. B. „1. Website: 10 %, 2. Website: 15 %“. Nie mit Plus, das sähe nach einer Summe aus.
  function stufen(r, T) {
    var s = r.aktion.staffel, setze = function (k, n, p) { return T[k].replace("{n}", n).replace("{p}", p); };
    if (s.length < 2) return setze("aktion.stufe.alle", 1, s[0]);
    return s.slice(0, r.websites).map(function (p, i) { return setze(i === s.length - 1 && r.websites > s.length ? "aktion.stufe.ab" : "aktion.stufe", i + 1, p); }).join(", ");
  }
  var api = { stufen: stufen, berlin: berlin, rest: rest, plusTage: plusTage, aktion: aktion, satz: satz, rechne: rechne, schreibe: schreibe, lies: lies, geld: geld };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else wurzel.RECHNEN = api;
})(this);
