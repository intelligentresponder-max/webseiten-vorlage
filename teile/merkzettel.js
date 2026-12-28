/* Merkzettel: rechnet Paket und Zusatzleistungen zusammen. Bleibt im Browser, nichts wird gesendet oder gespeichert. */
(function () {
  "use strict";
  var f = document.getElementById("merkzettel");
  if (!f) return;
  f.hidden = false;
  function zeige() {
    var namen = [], cent = 0;
    f.querySelectorAll("input:checked").forEach(function (e) { namen.push(e.dataset.name); cent += +e.value; });
    document.getElementById("zettel-text").textContent = namen.join(" + ");
    document.getElementById("zettel-summe").textContent = (cent / 100).toFixed(2).replace(".", ",") + " €";
  }
  f.addEventListener("change", zeige);
  f.addEventListener("submit", function (e) { e.preventDefault(); });
  document.getElementById("zettel-drucken").addEventListener("click", function () {
    document.body.classList.add("druckt-zettel"); window.print();
  });
  addEventListener("afterprint", function () { document.body.classList.remove("druckt-zettel"); });
  zeige();
})();
