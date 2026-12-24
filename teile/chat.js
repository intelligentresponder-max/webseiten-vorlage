/* Antwort-Assistent: regelbasiert, ohne KI-Dienst, ohne Server, ohne gespeicherte Daten.
   Die Antworten kommen aus chat-daten.js und werden beim Bauen aus firma.json erzeugt. */
(function () {
  "use strict";
  var skript = document.currentScript;
  // Die Seiten liegen in verschiedenen Ordnern. "basis" macht jeden Link von jeder Seite aus richtig.
  var BASIS = (skript && skript.dataset.basis) || "";
  var D = window.CHAT_DATEN;
  if (!D) return;

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;   // nie innerHTML: Eingaben bleiben immer reiner Text
    return e;
  }
  function woerter(s) { return s.toLowerCase().split(/[^a-zäöüß0-9]+/).filter(Boolean); }
  function finde(eingabe) {
    var w = woerter(eingabe), bestes = null, max = 0;
    D.themen.forEach(function (t) {
      var punkte = 0;
      // Ein Stichwort zählt nur am Wortanfang: "bar" trifft "Barzahlung", aber nicht "erreichbar".
      t.stichworte.forEach(function (s) {
        if (w.some(function (x) { return x.indexOf(s) === 0; })) punkte++;
      });
      if (punkte > max) { max = punkte; bestes = t; }
    });
    return bestes;
  }

  var knopf = el("button", "chat-knopf", "Fragen?");
  knopf.type = "button";
  knopf.setAttribute("aria-expanded", "false");
  knopf.setAttribute("aria-controls", "chat-fenster");
  var fenster = el("section", "chat-fenster");
  fenster.id = "chat-fenster";
  fenster.hidden = true;
  fenster.setAttribute("aria-label", "Antwort-Assistent");
  var kopf = el("div", "chat-kopf");
  kopf.appendChild(el("strong", "", D.titel));
  var zu = el("button", "chat-zu", "Schließen");
  zu.type = "button";
  kopf.appendChild(zu);
  var verlauf = el("div", "chat-verlauf");
  verlauf.setAttribute("aria-live", "polite");
  var vorschlaege = el("div", "chat-vorschlaege");
  var form = el("form", "chat-form");
  var feld = el("input");
  feld.type = "text"; feld.id = "chat-feld"; feld.autocomplete = "off";
  feld.placeholder = "Frage eingeben";
  feld.setAttribute("aria-label", "Ihre Frage");
  var senden = el("button", "knopf knopf--voll", "Fragen");
  senden.type = "submit";
  form.appendChild(feld); form.appendChild(senden);
  [kopf, verlauf, vorschlaege, form].forEach(function (x) { fenster.appendChild(x); });

  function sage(thema) {
    var b = el("p", "chat-blase", thema.text);
    if (thema.link) {
      b.appendChild(document.createTextNode(" "));
      var a = el("a", "", thema.linktext);
      a.href = /^(tel:|https:)/.test(thema.link) ? thema.link : BASIS + thema.link;
      b.appendChild(a);
    }
    verlauf.appendChild(b);
    verlauf.scrollTop = verlauf.scrollHeight;
  }
  function frage(text, thema) {
    verlauf.appendChild(el("p", "chat-blase chat-blase--ich", text));
    sage(thema || finde(text) || D.unbekannt);
  }
  D.themen.slice(0, 4).forEach(function (t) {
    var b = el("button", "", t.name);
    b.type = "button";
    b.addEventListener("click", function () { frage(t.name, t); });
    vorschlaege.appendChild(b);
  });
  function schalte(auf) {
    fenster.hidden = !auf; knopf.hidden = auf;
    knopf.setAttribute("aria-expanded", String(auf));
    if (auf) { if (!verlauf.firstChild) sage({ text: D.begruessung }); feld.focus(); } else knopf.focus();
  }
  knopf.addEventListener("click", function () { schalte(true); });
  zu.addEventListener("click", function () { schalte(false); });
  fenster.addEventListener("keydown", function (e) { if (e.key === "Escape") schalte(false); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = feld.value.trim();
    if (t) frage(t);
    feld.value = "";
  });
  document.body.appendChild(knopf);
  document.body.appendChild(fenster);
})();
