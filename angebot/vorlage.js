/* Angebotsvorlage: liest die Kundenmail, rechnet und schreibt das Angebot in jeder Sprache aus angebot/sprachen/.
   Alles bleibt im Fenster: kein Senden, kein Speichern. Text nur über textContent. */
(function () {
  "use strict";
  var P = ANGEBOT.preise, S = ANGEBOT.sprachen, DE = S.de, R = RECHNEN, $ = function (id) { return document.getElementById(id); };
  var blatt = $("blatt");
  function el(tag, text, klasse) { var n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (klasse) n.className = klasse; return n; }
  function mit(eltern) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) eltern.appendChild(arguments[i]); return eltern; }
  function zahl(t) { t = String(t).trim().replace(/[^\d.,-]/g, ""); if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else t = t.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", "."); return Math.max(parseFloat(t) || 0, 0); }
  function option(sel, wert, text) { var o = el("option", text); o.value = wert; sel.appendChild(o); }
  ANGEBOT.codes.forEach(function (c) { option($("w-sprache"), c, S[c].name); });
  P.pakete.forEach(function (p) { option($("w-paket"), p.id, DE["paket." + p.id]); });
  option($("w-abo"), "", DE["abo.keins"]); P.abos.forEach(function (a) { option($("w-abo"), a.id, DE["abo." + a.id]); });
  P.extras.forEach(function (x) {
    var d = el("div", undefined, "feld"), l = el("label", DE["extra." + x.id]), i = el("input"); i.type = "number"; i.min = 0; i.max = x.max; i.value = 0; i.id = "x-" + x.id; l.htmlFor = i.id; $("w-extras").appendChild(mit(d, l, i));
  });
  var heute = new Date(), iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  $("w-datum").value = iso(heute); $("w-nr").value = heute.getFullYear() + "-001"; $("w-paket").value = "basis";

  function auswahl() {
    var x = {}, e = P.pakete.find(function (p) { return p.id === $("w-paket").value; }).enthalten;
    P.extras.forEach(function (k) { x[k.id] = Math.max(parseInt($("x-" + k.id).value, 10) || 0, e[k.id] || 0); });
    return { paket: $("w-paket").value, extras: x, abo: $("w-abo").value };
  }
  function setzeText(T, k, o) { return T[k].replace(/\{(\w+)\}/g, function (_, n) { return o[n]; }); }
  // Ist die Aktion am Tag des Angebots schon vorbei, gilt der reguläre Preis.
  function rabattTag() { var t = $("w-rabatttag").value, akt = R.aktion(P, t); return akt && $("w-datum").value <= akt.bis ? t : ""; }
  function zeichne() {
    var c = $("w-sprache").value, T = S[c], a = auswahl(), r = R.rechne(P, a, rabattTag()), geld = function (n) { return R.geld(n, P, T.locale); };
    var tag = function (v, plus) { if (!v) return "–"; var t = v.split("-"), d = new Date(+t[0], t[1] - 1, +t[2] + (plus || 0)); return d.toLocaleDateString(T.locale, { day: "2-digit", month: "long", year: "numeric" }); };
    var kunde = $("w-kunde").value.trim(), betrieb = kunde.split("\n")[0] || "", rabatt = zahl($("w-rabatt").value), wp = zahl($("w-wunschpreis").value), wunsch = $("w-wunsch").value.trim();
    var liste = function (k, o, art) { var u = el(art || "ul"); T[k].forEach(function (t) { u.appendChild(el("li", t.replace(/\{(\w+)\}/g, function (_, n) { return (o || {})[n]; }))); }); return u; };
    var block = function (titel) { var d = el("div", undefined, "block"); d.appendChild(el("h3", titel)); for (var i = 1; i < arguments.length; i++) if (arguments[i]) d.appendChild(arguments[i]); return d; };
    blatt.textContent = ""; blatt.lang = c; blatt.dir = T.richtung;
    document.title = T["a.titel"] + " " + $("w-nr").value + (betrieb ? " " + betrieb : "");
    if (!P.freigegeben) blatt.appendChild(el("p", T["a.entwurf"], "entwurf"));
    blatt.appendChild(mit(el("div", undefined, "kopf"), el("p", "ASGlobal", "marke"), el("h2", T["a.titel"]), el("p", setzeText(T, "a.untertitel", { b: betrieb || T["a.betrieb"] }))));
    var karten = el("dl", undefined, "karten");
    [[T["a.nr"], $("w-nr").value || "–"], [T["a.datum"], tag($("w-datum").value)], [T["a.gueltig"], tag($("w-datum").value, P.gueltigTage)]].forEach(function (k) { karten.appendChild(mit(el("div"), el("dt", k[0]), el("dd", k[1]))); });
    blatt.appendChild(karten);
    blatt.appendChild(mit(el("div", undefined, "parteien"), mit(el("div"), el("h4", T["a.fuer"]), el("p", kunde || "–")), mit(el("div"), el("h4", T["a.von"]), el("p", "André Schwarz, ASGlobal\nAm Lausberg 8\n60435 Frankfurt am Main\nandre.schwarz1@t-online.de"))));
    mit(blatt, el("p", T["a.anrede"]), el("p", T["a.einleitung"]));

    // Lange Tabellen dürfen umbrechen, kurze bleiben dank „block“ zusammen.
    var tabelle = function (titel, zeilen, summeText, summe) {
      var t = el("table"), kopf = el("tr"), b = el("tbody");
      [[T["a.leistung"], ""], [T.anzahl, "zahl"], [T["a.einzel"], "zahl einzel"], [T["a.gesamt"], "zahl"]].forEach(function (k) { var th = el("th", k[0], k[1]); th.scope = "col"; kopf.appendChild(th); });
      zeilen.forEach(function (z) { var td = el("td", z[0]); if (z[1]) td.appendChild(el("small", z[1])); b.appendChild(mit(el("tr"), td, el("td", z[2], "zahl"), el("td", z[3], "zahl einzel"), el("td", z[4], "zahl"))); });
      var th = el("th", summeText); th.scope = "row"; var fuss = mit(el("tr"), th, el("td"), el("td", "", "einzel"), el("td", geld(summe), "zahl"));
      mit(t, mit(el("thead"), kopf), b, mit(el("tfoot"), fuss)); blatt.appendChild(block(titel, t));
    };
    var zeilen = r.zeilen.map(function (z) {
      var text = z.art === "paket" ? T["paket." + z.id + ".text"] + " " + T["runden." + r.paket.runden] + "." : T["extra." + z.id + ".text"];
      return [T[z.art + "." + z.id], text, String(z.menge), geld(z.einzel), geld(z.summe)];
    });
    if (r.frei.length) zeilen.splice(1, 0, [T.enthalten, r.frei.map(function (x) { return (x.menge > 1 ? x.menge + " × " : "") + T["extra." + x.id]; }).join(", "), "", "", geld(0)]);
    if (wunsch) zeilen.push([T["a.wunsch"], wunsch, "1", geld(wp), geld(wp)]);
    if (r.nachlass && wunsch) r.nachlass = Math.round((r.regulaer + wp) * r.aktion.prozent / 100); // auch die Wunschfunktion ist eine einmalige Leistung
    var summe = r.regulaer - r.nachlass + (wunsch ? wp : 0); rabatt = Math.min(rabatt, summe);
    if (r.nachlass) zeilen.push([T["aktion." + r.aktion.id], setzeText(T, "aktion.zeile", { p: r.aktion.prozent }), "", "", "−" + geld(r.nachlass)]);
    if (rabatt) zeilen.push([T["a.rabatt"], "", "", "", "−" + geld(rabatt)]);
    tabelle(T["a.einmalig"], zeilen, T["a.summe"], summe - rabatt);
    if (r.nachlass) { // Bedingungen stehen direkt beim Preis, nicht im Kleingedruckten
      var regeln = liste("aktion.regeln.liste", { b: tag(r.aktion.bis) });
      blatt.appendChild(block(T["aktion.regeln"], el("p", T["a.regulaer"] + ": " + geld(summe + r.nachlass)), regeln));
    }
    if (r.abo) tabelle(T["a.laufend"], [[T["abo." + r.abo.id], setzeText(T, "abo." + r.abo.id + ".text", { m: r.abo.minuten }), "1", geld(r.abo.preis), geld(r.abo.preis)]], T["a.summe.monat"], r.abo.preis);
    blatt.appendChild(el("p", T["a.steuer"]));
    var alt = zahl($("w-heute").value); if (alt) blatt.appendChild(el("p", setzeText(T, "a.vergleich", { alt: geld(alt), neu: geld(r.monatlich) })));

    blatt.appendChild(block(T.standard, mit(el("div", undefined, "drei"), mit(el("div"), el("h4", T["standard.seo"]), liste("standard.seo.liste")), mit(el("div"), el("h4", T["standard.bf"]), liste("standard.bf.liste")), mit(el("div"), el("h4", T["standard.mehr"]), liste("standard.mehr.liste"))), el("p", T["standard.grenze"])));
    blatt.appendChild(block(T["a.nicht"], liste("a.nicht.liste", { s: geld(P.stundensatz) })));
    blatt.appendChild(block(T["a.ablauf"], liste("a.ablauf.liste", null, "ol"), $("w-fertig").value ? el("p", setzeText(T, "a.termin", { d: tag($("w-fertig").value) })) : null));
    blatt.appendChild(block(T["a.zahlung"], el("p", setzeText(T, r.nachlass ? "a.zahlung.rabatt" : "a.zahlung.text", { p: P.anzahlungProzent }))));
    if ($("w-empfehlung").checked) blatt.appendChild(block(T["a.empfehlung"], el("p", setzeText(T, "a.empfehlung.text", { n: P.empfehlung.hoechstens, m: P.empfehlung.beratungMinuten }))));
    blatt.appendChild(block(T["a.zusage"], el("p", T["a.zusage.text"]), mit(el("div", undefined, "unterschrift"), el("span", T["a.ort"]), el("span", T["a.unterschrift"]))));
  }
  function liesMail() {
    var t = $("w-mail").value, m = $("w-meldung"); if (!t.trim()) { m.textContent = ""; return; }
    var a = R.lies(t, P);
    if (!a) { m.textContent = "Kein Angebots-Code gefunden. Bitte unten von Hand auswählen."; return; }
    var T = S[a.sprache] || DE; if (S[a.sprache]) $("w-sprache").value = a.sprache;
    $("w-rabatttag").value = a.tag; $("w-paket").value = a.paket; $("w-abo").value = a.abo; P.extras.forEach(function (x) { $("x-" + x.id).value = a.extras[x.id] || 0; });
    // Zeilen „Bezeichnung: Wert“ in der Sprache des Kunden lesen
    var wert = function (k) { var n = T[k].replace(/\s*[*(].*$/, "") + ":", z = t.split(/\r?\n/).find(function (x) { return x.trim().indexOf(n) === 0; }); return z ? z.trim().slice(n.length).trim() : ""; };
    $("w-kunde").value = [wert("betrieb"), wert("person"), wert("email")].filter(Boolean).join("\n");
    $("w-heute").value = wert("mail.heute"); $("w-fertig").value = /^\d{4}-\d\d-\d\d$/.test(wert("mail.termin")) ? wert("mail.termin") : ""; $("w-wunsch").value = wert("wunsch"); $("w-wunschpreis").value = ""; $("w-rabatt").value = "";
    m.textContent = "Übernommen: " + DE["paket." + a.paket] + ", Sprache " + T.name + "." + (wert("wunsch") ? " Achtung: Die Wunschfunktion braucht noch einen Preis." : "") + (R.aktion(P, a.tag) && !rabattTag() ? " Der Rabatt ist abgelaufen, es gilt der reguläre Preis." : rabattTag() ? " Rabatt vom " + a.tag.split("-").reverse().join(".") + ": Bitte mit dem Datum der E-Mail vergleichen." : "") + " Bitte die Adresse ergänzen und alles prüfen.";
  }
  $("w-mail").addEventListener("input", liesMail);
  $("w").addEventListener("input", zeichne); $("w").addEventListener("submit", function (e) { e.preventDefault(); });
  $("w-druck").addEventListener("click", function () {
    if ($("w-wunsch").value.trim() && !zahl($("w-wunschpreis").value)) { $("w-meldung").textContent = "Bitte zuerst einen Preis für die Wunschfunktion eintragen oder das Feld leeren."; $("w-wunschpreis").focus(); return; }
    window.print();
  });
  zeichne();
})();
