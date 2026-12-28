/* Formular „Angebot anfragen“. Sendet nichts, speichert nichts: Es schreibt eine E-Mail, die der Kunde selbst abschickt. */
(function () {
  "use strict";
  var f = document.getElementById("anfrage"), P = ANGEBOT.preise, T = ANGEBOT.sprachen[f.dataset.sprache], R = RECHNEN;
  var $ = function (id) { return document.getElementById(id); }, geld = function (n) { return R.geld(n, P, T.locale); };
  var MAIL = "andre.schwarz1@t-online.de", fertig = $("fertig");
  function rabattTag() { return P.freigegeben ? R.berlin(new Date()).tag : ""; }
  function setze(k, o) { return T[k].replace(/\{(\w+)\}/g, function (_, n) { return o[n]; }); }
  function paket() { return P.pakete.find(function (p) { return p.id === f.elements.paket.value; }); }
  function standorte() { return Math.min(Math.max(parseInt(f.elements.standorte.value, 10) || 1, 1), 10); }
  function auswahl() {
    var x = {}, e = paket().enthalten; if (standorte() > 1) x.standort = standorte() - 1;
    f.querySelectorAll("[data-extra]").forEach(function (d) {
      var id = d.dataset.extra, menge = $("m-" + id);
      if (d.querySelector("input").checked) x[id] = (e[id] || 0) + (menge ? Math.max(parseInt(menge.value, 10) || 1, 1) : 1);
    });
    return { paket: paket().id, extras: x, abo: f.elements.abo.value, websites: Math.min(Math.max(parseInt(f.elements.websites.value, 10) || 1, 1), 10) };
  }
  function mal(r) { return r.websites > 1 ? r.websites + " × " : ""; }
  function rabattText(r) { return T["aktion." + r.aktion.id] + " (" + R.stufen(r, T) + ")"; }
  function name(z) { return (z.menge > 1 ? z.menge + " × " : "") + T[z.art + "." + z.id]; }
  function zeige() {
    var e = paket().enthalten;
    f.querySelectorAll("[data-extra]").forEach(function (d) { // im Paket enthaltene Einzelstücke sperren, Zählbares bleibt erweiterbar
      var id = d.dataset.extra, box = d.querySelector("input"), menge = d.querySelector(".menge"), drin = e[id] || 0, voll = drin && !menge;
      if (voll) box.checked = false;
      box.disabled = !!voll; d.classList.toggle("ist-drin", !!voll);
      var hinweis = d.querySelector(".enthalten"); hinweis.hidden = !drin; hinweis.textContent = T.enthalten + (drin > 1 ? ": " + drin : "");
      if (menge) menge.hidden = !box.checked;
    });
    var r = R.rechne(P, auswahl(), rabattTag()), ul = $("summe-liste"), zeile = function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }; ul.textContent = "";
    if (r.websites > 1) zeile(T["je.website"] + ":");
    r.zeilen.forEach(function (z) { var li = document.createElement("li"); li.textContent = name(z) + (P.freigegeben ? ": " + geld(z.summe) : ""); ul.appendChild(li); });
    if (r.websites > 1) zeile(setze("mal.websites", { n: r.websites }) + (P.freigegeben ? ": " + geld(r.regulaer) : ""));
    if (r.nachlass) zeile(rabattText(r) + ": −" + geld(r.nachlass));
    if (r.abo) zeile(mal(r) + T["abo." + r.abo.id] + (P.freigegeben ? ": " + geld(r.monatlich) + " " + T.monat : ""));
    $("summe-preis").textContent = P.freigegeben ? T.einmalig + ": " + geld(r.einmalig) + (r.monatlich ? " · " + T.monatlich + ": " + geld(r.monatlich) : "") : T["preis.folgt"];
  }
  if (P.freigegeben) f.querySelectorAll("[data-preis]").forEach(function (s) {
    var t = s.dataset.preis.split(":"), liste = { paket: P.pakete, extra: P.extras, abo: P.abos }[t[0]];
    s.textContent = geld(liste.find(function (x) { return x.id === t[1]; }).preis) + (t[0] === "abo" ? " " + T.monat : "");
  });
  // Beginnt oder endet eine Aktion, rechnet das Formular sofort neu und verwirft eine alte Vorschau.
  document.addEventListener("rabattwechsel", function () { fertig.hidden = true; zeige(); });
  function pruefe() {
    var erstes = null;
    ["betrieb", "person", "email"].forEach(function (n) {
      var i = f.elements[n], w = i.value.trim(), ok = n === "email" ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(w) : !!w;
      $("e-" + n).hidden = ok; if (ok) i.removeAttribute("aria-invalid"); else { i.setAttribute("aria-invalid", "true"); erstes = erstes || i; }
    });
    $("gesamtfehler").hidden = !erstes; return erstes;
  }
  function text() {
    var v = function (n) { return f.elements[n].value.trim(); }, a = auswahl(), r = R.rechne(P, a, rabattTag()), z = [T["mail.anrede"], ""];
    var ohneStern = function (k) { return T[k].replace(/\s*[*(].*$/, ""); };
    z.push(ohneStern("betrieb") + ": " + v("betrieb"), ohneStern("person") + ": " + v("person"), ohneStern("email") + ": " + v("email"));
    if (v("telefon")) z.push(ohneStern("telefon") + ": " + v("telefon"));
    z.push(T["branche." + v("branche")], ohneStern("standorte").replace("?", "") + ": " + standorte(), "");
    if (r.websites > 1) z.push(T["je.website"] + ":");
    r.zeilen.forEach(function (x) { z.push("- " + name(x)); }); if (r.websites > 1) z.push("- " + setze("mal.websites", { n: r.websites }) + (P.freigegeben ? ": " + geld(r.regulaer) : "")); if (r.nachlass) z.push("- " + rabattText(r) + ": −" + geld(r.nachlass));
    if (r.abo) z.push("- " + mal(r) + T["abo." + r.abo.id]);
    if (P.freigegeben) z.push($("summe-preis").textContent);
    if (v("wunsch")) z.push("", T.wunsch + ": " + v("wunsch"));
    if (v("heute")) z.push(T["mail.heute"] + ": " + v("heute"));
    if (v("termin")) z.push(T["mail.termin"] + ": " + v("termin"));
    z.push("", T["mail.empfehlen"] + ": " + T[f.elements.empfehlen.checked ? "ja" : "nein"], T["mail.infos"] + ": " + T[f.elements.infos.checked ? "ja" : "nein"]);
    z.push("", T["mail.code"] + ":", R.schreibe(a, f.dataset.sprache));
    return z.join("\n");
  }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault(); var falsch = pruefe(); if (falsch) return falsch.focus();
    var t = text(); $("vorschau").textContent = t; $("kopiert").textContent = "";
    $("oeffnen").href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(T["mail.betreff"] + ": " + f.elements.betrieb.value.trim()) + "&body=" + encodeURIComponent(t.replace(/\n/g, "\r\n"));
    fertig.hidden = false; fertig.focus();
  });
  // Nach jeder Änderung alte Vorschau ausblenden, damit nie ein veralteter Text gesendet wird.
  f.addEventListener("input", function () { fertig.hidden = true; if (!$("gesamtfehler").hidden) pruefe(); zeige(); });
  $("kopieren").addEventListener("click", function () {
    var markiere = function () { getSelection().selectAllChildren($("vorschau")); $("kopiert").textContent = T.markiert; };
    if (!navigator.clipboard) return markiere();
    navigator.clipboard.writeText($("vorschau").textContent).then(function () { $("kopiert").textContent = T.kopiert; }, markiere);
  });
  var b = new URLSearchParams(location.search).get("branche"); if (b && T["branche." + b]) f.elements.branche.value = b;
  zeige();
})();
