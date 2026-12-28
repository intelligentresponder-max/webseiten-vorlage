/* Füllt jeden Kasten mit data-rabatt="de": Staffel, Restzeit, Bedingungen.
   Maßgeblich ist die Zeit in Berlin. Um 23:59:59 Uhr am letzten Tag verschwindet der Kasten ohne Neuladen. */
(function () {
  "use strict";
  var P = ANGEBOT.preise, R = RECHNEN, stand = null, kaesten = document.querySelectorAll("[data-rabatt]");
  function setze(s, o) { return s.replace(/\{(\w+)\}/g, function (_, n) { return o[n]; }); }
  function datum(tag, T) { var t = tag.split("-"); return new Date(+t[0], t[1] - 1, +t[2]).toLocaleDateString(T.locale, { day: "numeric", month: "long", year: "numeric" }); }
  function takt() {
    var jetzt = new Date(), akt = P.freigegeben ? R.aktion(P, R.berlin(jetzt).tag) : null, neu = akt ? akt.id : "";
    kaesten.forEach(function (k) {
      var T = ANGEBOT.sprachen[k.dataset.rabatt], teil = function (n) { return k.querySelector("[data-teil=" + n + "]"); };
      k.hidden = !akt; if (!akt) return;
      if (neu !== stand) {
        teil("name").textContent = T["aktion." + akt.id]; teil("text").textContent = T["aktion.text"]; teil("text").hidden = akt.staffel.length < 2;
        var st = teil("staffel"); st.textContent = ""; akt.staffel.forEach(function (p, i) { var li = document.createElement("li"), letzte = i === akt.staffel.length - 1; li.textContent = setze(T[akt.staffel.length < 2 ? "aktion.stufe.alle" : letzte ? "aktion.stufe.ab" : "aktion.stufe"], { n: i + 1, p: p }); st.appendChild(li); });
        teil("danach").textContent = setze(T[akt.einfuehrung ? "aktion.einfuehrung" : "aktion.danach"], { r: datum(akt.danach, T) });
        var ul = teil("regeln"); if (ul) { ul.textContent = ""; T["aktion.regeln.liste"].forEach(function (x) { var li = document.createElement("li"); li.textContent = setze(x, { b: datum(akt.bis, T) }); ul.appendChild(li); }); }
      }
      var s = R.rest(akt, jetzt), zwei = function (n) { return (n < 10 ? "0" : "") + n; };
      teil("noch").textContent = setze(T["aktion.noch"], { t: Math.floor(s / 86400), z: zwei(Math.floor(s % 86400 / 3600)) + ":" + zwei(Math.floor(s % 3600 / 60)) + ":" + zwei(Math.floor(s % 60)) });
    });
    if (stand !== null && neu !== stand) document.dispatchEvent(new Event("rabattwechsel"));
    stand = neu;
  }
  takt(); if (P.freigegeben) setInterval(takt, 1000);
})();
