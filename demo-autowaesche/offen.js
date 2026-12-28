/* Zeigt "Jetzt geöffnet" oder "Zurzeit geschlossen", immer nach deutscher Uhrzeit. */
(function () {
  "use strict";
  var t = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).forEach(function (p) { t[p.type] = p.value; });
  var tag = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(t.weekday);
  var jetzt = +t.hour * 60 + +t.minute, datum = t.month + "-" + t.day;
  document.querySelectorAll("[data-zeiten]").forEach(function (e) {
    var d = JSON.parse(e.dataset.zeiten);
    var zu = d.zu.indexOf(datum) > -1 || d.zu.indexOf(t.year + "-" + datum) > -1;
    var heute = d.tage[tag];
    var offen = !zu && heute && jetzt >= heute[0] && jetzt < heute[1];
    var hh = function (m) { return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); };
    e.textContent = offen ? "Jetzt geöffnet bis " + hh(heute[1]) + " Uhr"
      : !zu && heute && jetzt < heute[0] ? "Öffnet heute um " + hh(heute[0]) + " Uhr" : "Zurzeit geschlossen";
    e.className = "status " + (offen ? "status--offen" : "status--zu");
  });
})();
