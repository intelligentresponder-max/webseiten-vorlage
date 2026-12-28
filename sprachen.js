#!/usr/bin/env node
"use strict";
/* Baut aus angebot/sprachen/*.json je Sprache ein Formular und die Angebotsvorlage.
   Neue Sprache: de.json kopieren, z. B. als fr.json, übersetzen, dann: node sprachen.js
   Prüfen ohne Schreiben: node sprachen.js --pruefen */
const fs = require("fs"), path = require("path");
const icon = (n) => require("./teile/icons.js").icon(n).replace(/^<svg[^>]*>/, '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">');
const ORDNER = path.join(__dirname, "angebot"), ADRESSE = "https://intelligentresponder-max.github.io/webseiten-vorlage/", MAIL = "andre.schwarz1@t-online.de";
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lade = (d) => JSON.parse(fs.readFileSync(path.join(ORDNER, d), "utf8"));
const datei = (c) => (c === "de" ? "angebot-anfragen.html" : `angebot-anfragen-${c}.html`);

function laden() {
  const codes = fs.readdirSync(path.join(ORDNER, "sprachen")).filter((d) => d.endsWith(".json")).map((d) => d.slice(0, -5)).sort((a, b) => (a === "de" ? -1 : b === "de" ? 1 : a === "en" ? -1 : b === "en" ? 1 : a.localeCompare(b)));
  return { codes, sprachen: Object.fromEntries(codes.map((c) => [c, lade(`sprachen/${c}.json`)])), preise: lade("preise.json") };
}
function fehlt({ codes, sprachen, preise }) {
  const f = [], soll = sprachen.de, werte = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
  for (const c of codes) {
    const s = sprachen[c];
    for (const k of Object.keys(soll)) {
      if (s[k] === undefined || s[k] === "" || Array.isArray(soll[k]) !== Array.isArray(s[k])) f.push(`${c}.json: „${k}“ fehlt`);
      else if (Array.isArray(soll[k]) ? soll[k].length !== s[k].length || soll[k].some((x, i) => werte(x) !== werte(s[k][i])) : werte(soll[k]) !== werte(s[k])) f.push(`${c}.json: „${k}“ hat andere Platzhalter oder eine andere Länge als de.json`);
    }
    for (const k of Object.keys(s)) if (!(k in soll)) f.push(`${c}.json: „${k}“ gibt es in de.json nicht`);
  }
  for (const [art, liste] of [["paket", preise.pakete], ["extra", preise.extras], ["abo", preise.abos]]) for (const x of liste) {
    if (!(`${art}.${x.id}` in soll)) f.push(`preise.json: ${art} „${x.id}“ hat keinen Text`);
    if (!(x.preis >= 0)) f.push(`preise.json: ${art} „${x.id}“ hat keinen gültigen Preis`);
  }
  for (const a of preise.aktionen) {
    if (!(`aktion.${a.id}` in soll)) f.push(`preise.json: Aktion „${a.id}“ hat keinen Text`);
    if (![a.von, a.bis].every((t) => /^\d{4}-\d\d-\d\d$/.test(t)) || a.von > a.bis) f.push(`preise.json: Aktion „${a.id}“ hat keinen gültigen Zeitraum`);
    if (!Array.isArray(a.staffel) || !a.staffel.length || !a.staffel.every((p, i) => p > 0 && p < 100 && (!i || p >= a.staffel[i - 1]))) f.push(`preise.json: Aktion „${a.id}“ hat keine gültige Staffel`);
    if (preise.aktionen.some((b) => b !== a && b.von <= a.bis && a.von <= b.bis)) f.push(`preise.json: Aktion „${a.id}“ überschneidet sich mit einer anderen`);
  }
  return f;
}

const kasten = (c, s, regeln) => `<div class="aktion" data-rabatt="${c}" hidden><p class="aktion-name" data-teil="name"></p><p data-teil="text"></p><ul class="staffel" data-teil="staffel"></ul><p data-teil="danach"></p><p class="aktion-uhr" data-teil="noch"></p>${regeln ? `<details><summary>${h(s["aktion.regeln"])}</summary><ul data-teil="regeln"></ul></details>` : ""}</div>`;

function formular(c, { codes, sprachen, preise }) {
  const s = sprachen[c], t = (k) => h(s[k]), url = ADRESSE + datei(c);
  const setze = (k, o) => h(s[k].replace(/\{(\w+)\}/g, (_, n) => o[n]));
  const liste = (k) => `<ul>${s[k].map((x) => `<li>${h(x)}</li>`).join("")}</ul>`;
  const feld = (name, k, typ, rest = "") => `<div class="feld"><label for="f-${name}">${t(k)}</label><input id="f-${name}" name="${name}" type="${typ}"${rest}></div>`;
  const pflicht = (name, k, typ, fehler, auto) => `<div class="feld"><label for="f-${name}">${t(k)}</label><input id="f-${name}" name="${name}" type="${typ}" autocomplete="${auto}" required aria-describedby="e-${name}"><p class="feldfehler" id="e-${name}" hidden>${t(fehler)}</p></div>`;
  const wahl = (typ, name, wert, titel, text, preis, an) => `<label class="wahlfeld wahlfeld--hoch"><input type="${typ}" name="${name}" value="${wert}"${an ? " checked" : ""}><span><b>${titel}</b>${preis ? ` <span class="preis" data-preis="${preis}"></span>` : ""}<br><span class="leise">${text}</span></span></label>`;
  const kopf = (i, k) => `<h2>${icon(i)}${t(k)}</h2>`;
  return `<!DOCTYPE html>
<html lang="${c}" dir="${s.richtung}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t("seite.titel")}</title>
<meta name="description" content="${t("seite.text")}">
<link rel="canonical" href="${url}">
${codes.map((x) => `<link rel="alternate" hreflang="${x}" href="${ADRESSE + datei(x)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${ADRESSE + datei("en")}">
${preise.freigegeben ? "" : '<meta name="robots" content="noindex">\n'}<meta property="og:type" content="website">
<meta property="og:locale" content="${s.locale.replace("-", "_")}">
<meta property="og:title" content="${t("seite.titel")}">
<meta property="og:description" content="${t("seite.text")}">
<meta property="og:url" content="${url}">
<link rel="icon" href="symbol.svg" type="image/svg+xml">
<link rel="stylesheet" href="seite.css">
</head>
<body>
<!-- Erzeugt mit node sprachen.js. Nicht von Hand ändern, sondern angebot/sprachen/${c}.json oder angebot/preise.json. -->
<a class="sprung" href="#inhalt">${t("sprung")}</a>
<header class="oben"><div class="breite"><strong><a href="index.html">${t("marke")}</a></strong><a href="index.html#demos">${t("menue.demos")}</a><nav class="sprachen" aria-label="${t("sprachwahl")}">${codes.map((x) => `<a href="${datei(x)}" lang="${x}" hreflang="${x}"${x === c ? ' aria-current="page"' : ""}>${h(sprachen[x].name)}</a>`).join("")}</nav></div></header>
<main id="inhalt">
<section class="buchkopf"><div class="breite breite--buch"><h1>${t("kopf.h1")}</h1><p>${t("kopf.text")}</p><p class="klein">${t("kopf.sprache")}</p></div></section>
<section class="abschnitt"><div class="breite breite--buch">
<noscript><p>${t("ohnejs")} <a href="mailto:${MAIL}">${MAIL}</a>.</p></noscript>
<form id="anfrage" class="anfrage anfrage--angebot" novalidate data-sprache="${c}">
<section>${kopf("werkzeug", "s1")}<div class="paar">${pflicht("betrieb", "betrieb", "text", "fehler.feld", "organization")}${pflicht("person", "person", "text", "fehler.feld", "name")}${pflicht("email", "email", "email", "fehler.mail", "email")}${feld("telefon", "telefon", "tel", ' autocomplete="tel"')}
<div class="feld"><label for="f-branche">${t("branche")}</label><select id="f-branche" name="branche">${["auto", "handwerk", "salon", "praxis", "laden", "gastro", "andere"].map((b) => `<option value="${b}">${t("branche." + b)}</option>`).join("")}</select></div>
${feld("standorte", "standorte", "number", ' min="1" max="10" value="1" inputmode="numeric"')}</div></section>
${kasten(c, s, true)}
<section>${kopf("preis", "s2")}<p>${t("s2.text")}</p><fieldset><legend class="nurleser">${t("s2")}</legend>${preise.pakete.map((p) => wahl("radio", "paket", p.id, t("paket." + p.id), `${t("paket." + p.id + ".text")} ${t("runden." + p.runden)}.`, "paket:" + p.id, p.id === "basis")).join("\n")}</fieldset>
<div class="feld"><label for="f-websites">${t("websites")}</label><input id="f-websites" name="websites" type="number" min="1" max="10" value="1" inputmode="numeric" aria-describedby="h-websites"><p class="leise" id="h-websites">${t("websites.text")}</p></div>
<div class="erkenntnis"><h3>${icon("schild")}${t("standard")}</h3><div class="drei"><div><h4>${t("standard.seo")}</h4>${liste("standard.seo.liste")}</div><div><h4>${t("standard.bf")}</h4>${liste("standard.bf.liste")}</div><div><h4>${t("standard.mehr")}</h4>${liste("standard.mehr.liste")}</div></div><p class="leise">${t("standard.grenze")}</p></div></section>
<section>${kopf("haken", "s3")}<p>${t("s3.text")}</p><fieldset><legend class="nurleser">${t("s3")}</legend>${preise.extras.filter((x) => x.id !== "standort").map((x) => `<div class="extra" data-extra="${x.id}">${wahl("checkbox", "extra", x.id, t("extra." + x.id), t(`extra.${x.id}.text`), "extra:" + x.id)}${x.max > 1 ? `<div class="menge" hidden><label for="m-${x.id}">${t("anzahl")}<span class="nurleser">: ${t("extra." + x.id)}</span></label><input id="m-${x.id}" type="number" min="1" max="${x.max}" value="1" inputmode="numeric"></div>` : ""}<p class="enthalten" hidden>${t("enthalten")}</p></div>`).join("\n")}</fieldset>
<div class="feld"><label for="f-wunsch">${t("wunsch")}</label><p class="leise" id="h-wunsch">${t("wunsch.text")}</p><textarea id="f-wunsch" name="wunsch" rows="3" maxlength="800" aria-describedby="h-wunsch"></textarea></div></section>
<section>${kopf("uhr", "s4")}<p>${t("s4.text")}</p><fieldset><legend class="nurleser">${t("s4")}</legend>${wahl("radio", "abo", "", t("abo.keins"), t("abo.keins.text"), "", true)}${preise.abos.map((a) => wahl("radio", "abo", a.id, t("abo." + a.id), setze(`abo.${a.id}.text`, { m: a.minuten }), "abo:" + a.id)).join("\n")}</fieldset></section>
<section>${kopf("ort", "s5")}<div class="paar"><div class="feld"><label for="f-heute">${t("heute")}</label><input id="f-heute" name="heute" type="text" inputmode="decimal" aria-describedby="h-heute"><p class="leise" id="h-heute">${t("heute.text")}</p></div>${feld("termin", "termin", "date")}</div></section>
<section>${kopf("mail", "s6")}<fieldset class="einspaltig"><legend class="nurleser">${t("s6")}</legend>${wahl("checkbox", "empfehlen", "ja", t("empfehlen"), setze("empfehlen.text", { n: preise.empfehlung.hoechstens, m: preise.empfehlung.beratungMinuten }))}${wahl("checkbox", "infos", "ja", t("infos"), t("infos.text"))}</fieldset></section>
<section class="summe" aria-labelledby="summe-titel"><h2 id="summe-titel">${t("summe")}</h2><ul id="summe-liste"></ul><p id="summe-preis" role="status"></p><p class="leise">${t("steuer")} ${t("agb.text")} <a href="agb.html" hreflang="de">${t("agb")}</a>.</p><button class="knopf knopf--voll" type="submit">${t("knopf")}</button><p class="feldfehler" id="gesamtfehler" role="alert" hidden>${t("fehler")}</p></section>
</form>
<div class="erkenntnis" id="fertig" hidden tabindex="-1"><h2>${icon("mail")}${t("fertig")}</h2><p>${t("fertig.text")}</p><pre id="vorschau" tabindex="0"></pre><div class="reihe"><a class="knopf knopf--voll" id="oeffnen" href="mailto:${MAIL}">${t("oeffnen")}</a><button class="knopf knopf--rand" type="button" id="kopieren">${t("kopieren")}</button></div><p role="status" id="kopiert"></p><p>${t("kein.programm")} ${MAIL}.</p></div>
<h2 class="abstand">${icon("schild")}${t("daten")}</h2><p>${t("daten.text")} <a href="datenschutz.html" hreflang="de">${t("datenschutz")}</a>.</p>
</div></section>
</main>
<footer class="fuss"><div class="breite"><p>© 2026 André Schwarz, ASGlobal</p><nav aria-label="${t("rechtliches")}"><a href="index.html">${t("menue.start")}</a><a href="agb.html" hreflang="de">${t("agb")}</a><a href="impressum.html" hreflang="de">${t("impressum")}</a><a href="datenschutz.html" hreflang="de">${t("datenschutz")}</a></nav></div></footer>
<script src="angebot/daten.js"></script>
<script src="angebot/rechnen.js"></script>
<script src="angebot/rabatt.js"></script>
<script src="angebot/formular.js"></script>
</body>
</html>
`;
}

function dateien(alles) {
  const { codes, sprachen, preise } = alles, aus = new Map();
  const oeffentlich = preise.freigegeben ? preise : { ...preise, hinweis: "Preise sind ein Vorschlag und noch nicht freigegeben." };
  aus.set("angebot/daten.js", `/* Erzeugt mit node sprachen.js. Nicht von Hand ändern. */\nvar ANGEBOT = ${JSON.stringify({ preise: oeffentlich, codes, sprachen }).replace(/</g, "\\u003c")};\n`);
  for (const c of codes) aus.set(datei(c), formular(c, alles));
  const start = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const karten = codes.map((c) => { const s = sprachen[c]; return `<div lang="${c}" dir="${s.richtung}"><h3>${icon("mail")}${h(s["landing.titel"])}</h3><p>${h(s["landing.text"])}</p><div class="reihe"><a class="knopf knopf--voll" href="${datei(c)}" hreflang="${c}">${h(s["landing.knopf"])}</a></div></div>`; }).join("\n");
  aus.set("index.html", start.replace(/(<!-- sprachen:anfang -->)[\s\S]*?(<!-- sprachen:ende -->)/, (_, a, b) => `${a}\n${karten}\n${b}`).replace(/(<!-- rabatt:anfang -->)[\s\S]*?(<!-- rabatt:ende -->)/, (_, a, b) => a + kasten("de", sprachen.de, false) + b));
  // Rabatt-Bedingungen stehen nur in den Sprachdateien. Die AGB übernehmen sie, damit beide immer gleich sind.
  const de = sprachen.de, dk = preise.aktionen.find((a) => a.id === "dreikoenig"), datum = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("de-DE", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  const setze = (x, o) => h(x.replace(/\{(\w+)\}/g, (_, n) => o[n]));
  const stufen = dk.staffel.map((p, i) => `<li>${setze(de[i === dk.staffel.length - 1 ? "aktion.stufe.ab" : "aktion.stufe"], { n: i + 1, p })}</li>`).join("");
  const regeln = `<p>Zeitraum: ${datum(dk.von)} bis ${datum(dk.bis)}, 23:59:59 Uhr Berliner Zeit. Danach gelten die regulären Preise.</p><ul>${stufen}</ul><h3>${icon("haken")}Bedingungen</h3><ul>${de["aktion.regeln.liste"].map((x) => `<li>${setze(x, { b: datum(dk.bis) })}</li>`).join("")}</ul>`;
  aus.set("agb.html", fs.readFileSync(path.join(__dirname, "agb.html"), "utf8").replace(/(<!-- rabatt-agb:anfang -->)[\s\S]*?(<!-- rabatt-agb:ende -->)/, (_, a, b) => a + regeln + b));
  return aus;
}
function pruefe() {
  const alles = laden(), f = fehlt(alles);
  if (!f.length) for (const [d, t] of dateien(alles)) { const p = path.join(__dirname, d); if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== t) f.push(`${d} ist veraltet. Bitte node sprachen.js ausführen`); }
  return f;
}
module.exports = { pruefe };
if (require.main === module) {
  if (process.argv.includes("--pruefen")) { const f = pruefe(); console.log(f.length ? "- " + f.join("\n- ") : "Sprachen vollständig."); process.exit(f.length ? 1 : 0); }
  const alles = laden(), f = fehlt(alles);
  if (f.length) { console.error("Bitte zuerst beheben:\n- " + f.join("\n- ")); process.exit(1); }
  for (const [d, t] of dateien(alles)) fs.writeFileSync(path.join(__dirname, d), t);
  console.log(`${alles.codes.length} Sprachen gebaut: ${alles.codes.join(", ")}. Preise ${alles.preise.freigegeben ? "freigegeben" : "noch nicht freigegeben, Formulare zeigen keine Preise"}.`);
}
