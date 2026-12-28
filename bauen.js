#!/usr/bin/env node
"use strict";
/* Baut aus einer firma.json eine komplette statische Website.
   Aufruf:  node bauen.js                      (nimmt firma.json in diesem Ordner)
            node bauen.js demos/fahrrad.json   (nimmt eine andere Datei)
   Braucht nur Node.js, keine Zusatzpakete. */
const fs = require("fs");
const path = require("path");
const { icon } = require("./teile/icons");
const { palette } = require("./teile/farben");

const WURZEL = __dirname;
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const TAGE_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

class Abbruch extends Error {}
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tel = (n) => "tel:" + String(n).replace(/[^\d+]/g, "").replace(/^0(?!0)/, "+49");
const jsonLd = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 1).replace(/</g, "\\u003c")}\n</script>`;
const slug = (s) => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const adresse = (a) => `${a.strasse}, ${a.plz} ${a.ort}`;

function liesFirma(datei) {
  let roh;
  try { roh = fs.readFileSync(datei, "utf8"); }
  catch { throw new Abbruch(`Datei nicht gefunden: ${datei}\n  Tipp: vorlagen/firma-leer.json kopieren und als firma.json speichern.`); }
  let f;
  try { f = JSON.parse(roh.replace(/^\uFEFF/, "")); }
  catch (e) {
    const pos = /position (\d+)/.exec(e.message);
    const zeile = pos ? roh.slice(0, +pos[1]).split("\n").length : "?";
    throw new Abbruch(`${path.basename(datei)} hat einen Schreibfehler in oder kurz vor Zeile ${zeile}.\n  Meist fehlt ein Komma, ein Anführungszeichen oder eine Klammer.\n  Genaue Meldung: ${e.message}`);
  }
  const fehlt = [];
  const braucht = (pfad) => { let o = f; for (const k of pfad.split(".")) o = o?.[k]; if (o === undefined || o === "" || (Array.isArray(o) && !o.length)) fehlt.push(pfad); };
  ["name", "branche", "farbe", "adresseImNetz", "ausgabe", "start.titel", "start.text", "start.bild", "start.bildtext", "standorte", "ablauf", "pakete", "fragen",
    "anbieter.name", "anbieter.strasse", "anbieter.plz", "anbieter.ort", "anbieter.email", "anbieter.telefon", "hoster"].forEach(braucht);
  if (fehlt.length) throw new Abbruch(`In ${path.basename(datei)} fehlen Angaben:\n  - ${fehlt.join("\n  - ")}`);
  if (!/^#[0-9a-f]{6}$/i.test(f.farbe)) throw new Abbruch(`"farbe" muss so aussehen: "#1a6b4f" (Raute und sechs Zeichen). Eingetragen ist: ${f.farbe}`);
  if (!/^https:\/\/.+\/$/.test(f.adresseImNetz)) throw new Abbruch(`"adresseImNetz" muss mit https:// beginnen und mit / enden.`);
  f.standorte.forEach((s) => {
    for (const k of ["name", "strasse", "plz", "ort", "telefon", "zeiten"]) if (!s[k]) throw new Abbruch(`Beim Standort "${s.name || "ohne Namen"}" fehlt "${k}".`);
    s.slug = slug(s.name); s.tage = wochentage(s.zeiten, s.name);
  });
  (f.ratgeber || []).forEach((r) => { r.slug = slug(r.titel); });
  // Merkzettel: nur wenn Zusatzleistungen eingetragen sind. Dafür braucht jeder Preis eine klare Zahl.
  if (f.zusatz?.length) [...f.pakete, ...f.zusatz].forEach((p) => {
    const z = /^(\d{1,5})(?:,(\d\d))? €$/.exec(p.preis || "");
    if (!z) throw new Abbruch(`Für den Merkzettel muss der Preis bei "${p.name}" so aussehen: "49 €" oder "8,90 €". Eingetragen ist: ${p.preis}`);
    p.cent = +z[1] * 100 + +(z[2] || 0);
  });
  return f;
}

// "Mo-Fr": "09:00-18:00" -> sieben Einträge [540, 1080] oder null
function wochentage(zeiten, wo) {
  const tage = Array(7).fill(null);
  for (const [spanne, wert] of Object.entries(zeiten)) {
    const [von, bis = von] = spanne.split(/[-–]/).map((t) => TAGE.indexOf(t.trim()));
    const u = /^(\d\d):(\d\d)[-–](\d\d):(\d\d)$/.exec(wert.replace(/\s/g, ""));
    if (von < 0 || bis < von || (!u && wert !== "geschlossen")) throw new Abbruch(`Öffnungszeit beim Standort "${wo}" nicht lesbar: "${spanne}": "${wert}"\n  Richtig ist zum Beispiel: "Mo-Fr": "09:00-18:00" oder "So": "geschlossen"`);
    if (u) for (let i = von; i <= bis; i++) tage[i] = [+u[1] * 60 + +u[2], +u[3] * 60 + +u[4]];
  }
  return tage;
}

function baue(dateiFirma) {
  const f = liesFirma(dateiFirma);
  const ziel = path.resolve(path.dirname(dateiFirma), f.ausgabe);
  const bilderQuelle = path.join(path.dirname(dateiFirma), "bilder");
  const erste = f.standorte[0], einer = f.standorte.length === 1;
  const ablage = new Map();

  const menue = [
    ["index.html", "Start"], ["preise.html", "Preise"],
    [einer ? `standorte/${erste.slug}.html` : "standorte.html", einer ? "Anfahrt" : "Standorte"],
    ["faq.html", "Fragen"],
    ...(f.ratgeber?.length ? [["ratgeber.html", "Ratgeber"]] : []),
    ...(f.jobs?.length ? [["jobs.html", "Jobs"]] : [])
  ];

  const zeitenListe = (s) => `<dl class="zeiten">${Object.entries(s.zeiten).map(([t, z]) => `<dt>${h(t.replace("-", "–"))}</dt><dd>${h(z === "geschlossen" ? z : z.replace("-", "–") + " Uhr")}</dd>`).join("")}</dl>`;
  const status = (s) => `<p class="status" data-zeiten='${h(JSON.stringify({ tage: s.tage, zu: f.geschlossenAm || [] }))}'></p>`;
  const route = (s) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.name} ${adresse(s)}`)}`;
  const betriebLd = (s) => ({
    "@type": f.schemaTyp || "LocalBusiness", name: einer ? f.name : `${f.name} ${s.name}`, url: `${f.adresseImNetz}standorte/${s.slug}.html`, telephone: tel(s.telefon).slice(4),
    address: { "@type": "PostalAddress", streetAddress: s.strasse, postalCode: s.plz, addressLocality: s.ort, addressCountry: "DE" },
    openingHoursSpecification: s.tage.map((t, i) => t && { "@type": "OpeningHoursSpecification", dayOfWeek: TAGE_EN[i], opens: uhr(t[0]), closes: uhr(t[1]) }).filter(Boolean)
  });
  const uhr = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

  function seite(datei, { titel, text, inhalt, ld = [], still = false }) {
    const b = "../".repeat(datei.split("/").length - 1);
    const url = f.adresseImNetz + (datei === "index.html" ? "" : datei);
    const lokal = (s) => s.replace(/(href|src)="@\//g, `$1="${b}`);
    ablage.set(datei, lokal(`<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(titel)}</title>
<meta name="description" content="${h(text)}">
<link rel="canonical" href="${h(url)}">
${f.demo || still ? '<meta name="robots" content="noindex">\n' : ""}<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="${h(f.name)}">
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(text)}">
<meta property="og:url" content="${h(url)}">
${f.vorschaubild ? `<meta property="og:image" content="${h(f.adresseImNetz + "bilder/" + f.vorschaubild)}">\n<meta name="twitter:card" content="summary_large_image">\n` : ""}<link rel="icon" href="@/symbol.svg" type="image/svg+xml">
<link rel="stylesheet" href="@/farben.css">
<link rel="stylesheet" href="@/stil.css">
${ld.map((o) => jsonLd({ "@context": "https://schema.org", ...o })).join("\n")}
</head>
<body>
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
${f.demo ? `<div class="demo-hinweis">Demo: Dieser Betrieb ist erfunden. <a href="${h(f.demo)}">Zur Vorlage</a></div>\n` : ""}<header class="kopf"><div class="breite">
<a class="marke" href="@/index.html">${h(f.name)}</a>
<button class="knopf menue-knopf" type="button" aria-expanded="false" aria-controls="menue">Menü</button>
<nav class="menue" id="menue" aria-label="Hauptmenü">
${menue.map(([l, t]) => `<a href="@/${l}"${l === datei ? ' aria-current="page"' : ""}>${t}</a>`).join("\n")}
<a class="knopf knopf--voll" href="${tel(erste.telefon)}">${icon("telefon")}${h(erste.telefon)}</a>
</nav></div></header>
<main id="inhalt">
${inhalt}
</main>
<footer class="fuss"><div class="breite">
<p>© ${new Date().getFullYear()} ${h(f.anbieter.name)}</p>
<nav aria-label="Rechtliches">${[["preise.html", "Preise"], ["faq.html", "Fragen"], ["impressum.html", "Impressum"], ["datenschutz.html", "Datenschutz"]].map(([l, t]) => `<a href="@/${l}">${t}</a>`).join("")}</nav>
</div></footer>
<nav class="leiste" aria-label="Schnellzugriff"><a href="${tel(erste.telefon)}">${icon("telefon")}Anrufen</a><a href="@/${einer ? `standorte/${erste.slug}.html` : "standorte.html"}">${icon("ort")}${einer ? "Anfahrt" : "Standorte"}</a></nav>
<script>(function(){var k=document.querySelector(".menue-knopf"),m=document.getElementById("menue");k.addEventListener("click",function(){k.setAttribute("aria-expanded",String(m.classList.toggle("offen")))})})();</script>
<script src="@/offen.js"></script>
<script src="@/chat-daten.js"></script>
<script src="@/chat.js" data-basis="${b}"></script>
</body>
</html>
`));
  }

  // Auf der Startseite wechseln sich weiße und getönte Abschnitte ab, auch wenn freiwillige fehlen.
  const wechsel = (...teile) => teile.filter((t) => t && t[1]).map(([id, inhalt], i) => abschnitt(inhalt, i % 2 === 1, id)).join("\n");
  const abschnitt = (inhalt, getoent, id) => `<section class="abschnitt${getoent ? " abschnitt--getoent" : ""}"${id ? ` id="${id}"` : ""}><div class="breite">\n${inhalt}\n</div></section>`;
  const ueber = (ic, t, text) => `<h2>${icon(ic)}${h(t)}</h2>${text ? `<p>${h(text)}</p>` : ""}`;
  const kopfzeile = (t, text) => `<h1>${h(t)}</h1>${text ? `<p>${h(text)}</p>` : ""}`;
  const paketKarten = `<div class="raster">${f.pakete.map((p) => `<article class="karte${p.tipp ? " karte--tipp" : ""}">${p.tipp ? `<span class="tipp">${h(p.tipp)}</span>` : ""}<h3>${h(p.name)}</h3><p class="betrag">${h(p.preis)}</p>${p.text ? `<p>${h(p.text)}</p>` : ""}<ul>${p.leistungen.map((l) => `<li>${h(l)}</li>`).join("")}</ul><a class="knopf ${p.tipp ? "knopf--voll" : "knopf--rand"}" href="${tel(erste.telefon)}">Anrufen und anfragen</a></article>`).join("\n")}</div>`;
  const standortKarten = `<div class="raster">${f.standorte.map((s) => `<article class="karte">${icon("ort")}<h3>${h(s.name)}</h3><p>${h(adresse(s))}</p>${status(s)}${zeitenListe(s)}<div class="reihe"><a class="knopf knopf--rand" href="@/standorte/${s.slug}.html">Anfahrt und Kontakt</a></div></article>`).join("\n")}</div>`;
  const frageListe = (liste) => liste.map((q) => `<details><summary>${h(q.frage)}</summary><p>${h(q.antwort)}</p></details>`).join("\n");

  // ---- Startseite
  seite("index.html", {
    titel: f.start.seitentitel || `${f.name} – ${f.branche}`, text: f.start.suchtext || f.start.text,
    ld: [einer ? betriebLd(erste) : { "@type": "Organization", name: f.name, url: f.adresseImNetz, department: f.standorte.map(betriebLd) }],
    inhalt: `<section class="held"><div class="breite"><div>
<h1>${h(f.start.titel)}</h1><p>${h(f.start.text)}</p>
${f.start.punkte?.length ? `<ul>${f.start.punkte.map((p) => `<li>${icon("haken")}${h(p)}</li>`).join("")}</ul>` : ""}
<div class="reihe"><a class="knopf knopf--weiss" href="${tel(erste.telefon)}">${icon("telefon")}Jetzt anrufen</a><a class="knopf knopf--rand" href="@/preise.html">Preise ansehen</a></div>
</div><img src="@/bilder/${h(f.start.bild)}" width="640" height="480" alt="${h(f.start.bildtext)}" fetchpriority="high"></div></section>
${wechsel(
  ["standorte", ueber("ort", einer ? "So finden Sie uns" : "Unsere Standorte") + standortKarten],
  ["ablauf", ueber("schritte", f.ablaufTitel || "So läuft es ab") + `<ol class="ablauf">${f.ablauf.map((s) => `<li><h3>${h(s.titel)}</h3><p>${h(s.text)}</p></li>`).join("")}</ol>`],
  ["preise", ueber("preis", "Preise") + paketKarten],
  f.vorteile?.length && ["vorteile", ueber("stern", f.vorteileTitel || "Darauf können Sie sich verlassen") + `<div class="raster">${f.vorteile.map((v) => `<div>${icon(v.icon)}<h3>${h(v.titel)}</h3><p>${h(v.text)}</p></div>`).join("")}</div>`],
  f.hinweise?.length && ["hinweise", ueber("achtung", f.hinweiseTitel || "Bitte beachten") + `<ul class="hinweise">${f.hinweise.map((x) => `<li>${icon("haken")}<span>${h(x)}</span></li>`).join("")}</ul>`],
  ["fragen", ueber("frage", "Häufige Fragen") + frageListe(f.fragen.slice(0, 4)) + `<div class="reihe"><a class="knopf knopf--rand" href="@/faq.html">Alle Fragen lesen</a></div>`]
)}`
  });

  // ---- Preise
  const leistungen = [...new Set(f.pakete.flatMap((p) => p.leistungen))];
  seite("preise.html", {
    titel: `Preise – ${f.name}`, text: `Alle Preise von ${f.name} im Überblick: ${f.pakete.map((p) => `${p.name} ${p.preis}`).join(", ")}.`,
    inhalt: abschnitt(kopfzeile("Preise und Leistungen", f.preisHinweis) + paketKarten) + (f.vergleich === false ? "" :
      abschnitt(ueber("haken", "Im Vergleich") + `<div class="tabelle" tabindex="0" role="region" aria-label="Vergleichstabelle"><table><thead><tr><th scope="col">Leistung</th>${f.pakete.map((p) => `<th scope="col">${h(p.name)}</th>`).join("")}</tr></thead><tbody>${leistungen.map((l) => `<tr><th scope="row">${h(l)}</th>${f.pakete.map((p) => `<td>${p.leistungen.includes(l) ? "Ja" : "–"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, true)) + (!f.zusatz?.length ? "" :
      abschnitt(ueber("tuete", "Ihr Merkzettel", "Stellen Sie Ihre Wäsche zusammen und zeigen Sie den Zettel vor Ort. Das ist keine Reservierung, es wird nichts gesendet.") + `<form class="merkzettel" id="merkzettel" hidden>
<fieldset><legend>Paket</legend>${f.pakete.map((p, i) => `<label><input type="radio" name="paket" value="${p.cent}" data-name="${h(p.name)}"${i ? "" : " checked"}><span>${h(p.name)}</span><b>${h(p.preis)}</b></label>`).join("")}</fieldset>
<fieldset><legend>Dazu</legend>${f.zusatz.map((p) => `<label><input type="checkbox" name="zusatz" value="${p.cent}" data-name="${h(p.name)}"><span>${h(p.name)}</span><b>${h(p.preis)}</b></label>`).join("")}</fieldset>
<div class="zettel"><p role="status" id="zettel-text"></p><p class="betrag" id="zettel-summe"></p><button class="knopf knopf--rand" type="button" id="zettel-drucken">Zettel drucken</button></div>
</form>`, true, "merkzettel-bereich") + '<script src="@/merkzettel.js"></script>')
  });

  // ---- Standorte
  if (!einer) seite("standorte.html", { titel: `Standorte – ${f.name}`, text: `${f.name} an ${f.standorte.length} Standorten: ${f.standorte.map((s) => s.name).join(", ")}. Adressen, Öffnungszeiten und Anfahrt.`, inhalt: abschnitt(kopfzeile("Unsere Standorte") + standortKarten) });
  f.standorte.forEach((s) => seite(`standorte/${s.slug}.html`, {
    titel: `${einer ? f.name : `${f.name} ${s.name}`} – Anfahrt`, text: `${adresse(s)}: Öffnungszeiten, Telefon und Anfahrt.`, ld: [betriebLd(s)],
    inhalt: abschnitt(`${kopfzeile(einer ? "Anfahrt und Kontakt" : `${f.name} ${s.name}`, s.text)}
<div class="raster"><div>${ueber("uhr", "Öffnungszeiten")}${status(s)}${zeitenListe(s)}</div>
<div>${ueber("ort", "Adresse")}<p>${h(s.strasse)}<br>${h(s.plz)} ${h(s.ort)}</p><p>Telefon: <a href="${tel(s.telefon)}">${h(s.telefon)}</a></p>
<div class="reihe"><a class="knopf knopf--voll" href="${tel(s.telefon)}">${icon("telefon")}Anrufen</a><a class="knopf knopf--rand" href="${h(route(s))}" target="_blank" rel="noopener noreferrer">Route in Google Maps</a></div></div></div>`)
  }));

  // ---- Fragen
  seite("faq.html", {
    titel: `Häufige Fragen – ${f.name}`, text: `Antworten auf ${f.fragen.length} häufige Fragen an ${f.name}.`,
    ld: [{ "@type": "FAQPage", mainEntity: f.fragen.map((q) => ({ "@type": "Question", name: q.frage, acceptedAnswer: { "@type": "Answer", text: q.antwort } })) }],
    inhalt: abschnitt(`<div class="text">${kopfzeile("Häufige Fragen")}${frageListe(f.fragen)}</div>`)
  });

  // ---- Ratgeber
  if (f.ratgeber?.length) {
    seite("ratgeber.html", { titel: `Ratgeber – ${f.name}`, text: `Tipps und Wissen von ${f.name}.`, inhalt: abschnitt(kopfzeile("Ratgeber") + `<div class="raster">${f.ratgeber.map((r) => `<article class="karte">${icon("buch")}<h3>${h(r.titel)}</h3><p>${h(r.kurz)}</p><div class="reihe"><a class="knopf knopf--rand" href="@/ratgeber/${r.slug}.html">${h(r.linktext || "Beitrag lesen")}</a></div></article>`).join("")}</div>`) });
    f.ratgeber.forEach((r) => seite(`ratgeber/${r.slug}.html`, {
      titel: r.titel, text: r.kurz, ld: [{ "@type": "Article", headline: r.titel, description: r.kurz, author: { "@type": "Organization", name: f.name } }],
      inhalt: abschnitt(`<article class="text">${kopfzeile(r.titel, r.kurz)}${r.abschnitte.map((a) => ueber(a.icon || "buch", a.titel) + a.absaetze.map((t) => `<p>${h(t)}</p>`).join("")).join("")}</article>`)
    }));
  }

  // ---- Jobs (bewusst ohne JobPosting-Daten: die verlangen ein echtes Veröffentlichungsdatum)
  if (f.jobs?.length) seite("jobs.html", {
    titel: `Jobs – ${f.name}`, text: `Offene Stellen bei ${f.name}: ${f.jobs.map((j) => j.titel).join(", ")}.`,
    inhalt: abschnitt(kopfzeile("Arbeiten bei uns") + f.jobs.map((j) => `<article class="text abschnitt">${ueber("team", j.titel, j.text)}<h3>Ihre Aufgaben</h3><ul>${j.aufgaben.map((x) => `<li>${h(x)}</li>`).join("")}</ul><h3>Das bringen Sie mit</h3><ul>${j.profil.map((x) => `<li>${h(x)}</li>`).join("")}</ul><p>Bewerbung an <a href="mailto:${h(f.anbieter.email)}">${h(f.anbieter.email)}</a></p></article>`).join(""))
  });

  // ---- Rechtstexte (ohne Paragrafen, damit Gesetzesänderungen sie nicht veralten lassen)
  const a = f.anbieter;
  const block = (t, ...abs) => `<h2>${h(t)}</h2>${abs.map((x) => `<p>${x}</p>`).join("")}`;
  const demoRecht = f.demo ? "<p><strong>Muster:</strong> Alle Angaben auf dieser Seite sind erfunden.</p>" : "";
  seite("impressum.html", {
    titel: `Impressum – ${f.name}`, text: `Anbieterkennzeichnung von ${f.name}.`, still: true,
    inhalt: abschnitt(`<div class="text">${kopfzeile("Impressum")}${demoRecht}
${block("Anbieter", `${h(a.name)}<br>${h(a.strasse)}<br>${h(a.plz)} ${h(a.ort)}`, a.vertreten ? `Vertreten durch: ${h(a.vertreten)}` : "")}
${block("Kontakt", `Telefon: <a href="${tel(a.telefon)}">${h(a.telefon)}</a><br>E-Mail: <a href="mailto:${h(a.email)}">${h(a.email)}</a>`)}
${a.register ? block("Register", h(a.register)) : ""}${a.steuer ? block("Umsatzsteuer", h(a.steuer)) : ""}
${a.redaktion ? block("Verantwortlich für den Inhalt", h(a.redaktion)) : ""}
${a.schlichtung ? block("Verbraucherstreitbeilegung", h(a.schlichtung)) : ""}</div>`.replace(/<p><\/p>/g, ""))
  });
  seite("datenschutz.html", {
    titel: `Datenschutz – ${f.name}`, text: `Welche Daten beim Besuch dieser Website verarbeitet werden.`, still: true,
    inhalt: abschnitt(`<div class="text">${kopfzeile("Datenschutz")}${demoRecht}
${block("Verantwortlich", `${h(a.name)}, ${h(a.strasse)}, ${h(a.plz)} ${h(a.ort)}, <a href="mailto:${h(a.email)}">${h(a.email)}</a>`)}
${block("Aufruf der Website", `Diese Website liegt bei: ${h(f.hoster)}. Beim Aufruf verarbeitet der Anbieter technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Seite und Browsertyp, damit die Seite sicher ausgeliefert werden kann. Grundlage ist unser berechtigtes Interesse an einem sicheren Betrieb.`)}
${block("Keine Cookies, keine Statistik", "Diese Website setzt keine Cookies und verwendet keine Statistik- oder Werbedienste. Schriften und Bilder liegen auf derselben Adresse wie die Website selbst.")}
${block("Antwort-Assistent", "Der Assistent „Fragen?“ arbeitet vollständig in Ihrem Browser. Ihre Eingaben werden weder übertragen noch gespeichert.")}
${block("Links zu anderen Anbietern", "Links wie „Route in Google Maps“ öffnen eine fremde Website. Daten gehen erst dorthin, wenn Sie den Link anklicken. Danach gelten die Regeln des jeweiligen Anbieters.")}
${block("Kontakt per Telefon oder E-Mail", "Wenn Sie uns anrufen oder schreiben, verwenden wir Ihre Angaben nur, um Ihr Anliegen zu bearbeiten. Wir löschen sie, sobald sie dafür nicht mehr gebraucht werden und keine gesetzliche Aufbewahrungspflicht besteht.")}
${block("Ihre Rechte", "Sie können Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Übertragung Ihrer Daten verlangen und der Verarbeitung widersprechen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren.")}</div>`)
  });
  ablage.set("404.html", `<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Seite nicht gefunden – ${h(f.name)}</title><meta name="description" content="Diese Seite gibt es nicht."><meta name="robots" content="noindex"><style>body{font:1.1rem/1.6 system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.25rem}</style></head><body><h1>Diese Seite gibt es nicht</h1><p>Vielleicht wurde sie verschoben.</p><p><a href="${h(f.adresseImNetz)}">Zur Startseite von ${h(f.name)}</a></p></body></html>\n`);

  // ---- Hilfsdateien
  const sichtbar = [...ablage.keys()].filter((d) => !/^(404|impressum|datenschutz)/.test(d));
  // Entwürfe und Demos bleiben aus der Suche: keine Sitemap, denn alle Seiten tragen "noindex".
  if (!f.demo) ablage.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sichtbar.map((d) => `<url><loc>${h(f.adresseImNetz + (d === "index.html" ? "" : d))}</loc></url>`).join("\n")}\n</urlset>\n`);
  ablage.set("robots.txt", `User-agent: *\nAllow: /\n${f.demo ? "" : `Sitemap: ${f.adresseImNetz}sitemap.xml\n`}`);
  ablage.set("llms.txt", `# ${f.name}\n\n> ${f.start.text}\n\n## Standorte\n${f.standorte.map((s) => `- ${s.name}: ${adresse(s)}, Telefon ${s.telefon}, ${Object.entries(s.zeiten).map(([t, z]) => `${t} ${z}`).join(", ")}`).join("\n")}\n\n## Preise\n${f.pakete.map((p) => `- ${p.name}: ${p.preis} (${p.leistungen.join(", ")})`).join("\n")}\n`);
  ablage.set("farben.css", `/* automatisch erzeugt aus "farbe" in firma.json */\n:root{${Object.entries(palette(f.farbe)).map(([k, v]) => `${k}:${v}`).join(";")}}\n`);
  ablage.set("symbol.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${palette(f.farbe)["--marke-600"]}"/><text x="32" y="44" font-family="Arial,sans-serif" font-size="36" font-weight="700" text-anchor="middle" fill="#fff">${h([...f.name][0])}</text></svg>\n`);
  const zeitText = f.standorte.map((s) => `${einer ? "" : s.name + ": "}${Object.entries(s.zeiten).map(([t, z]) => `${t} ${z}`).join(", ")}`).join(" | ");
  const fuerWoerter = (t) => String(t).toLowerCase();
  const chat = {
    titel: `${f.name}: Fragen?`, begruessung: "Guten Tag! Ich beantworte häufige Fragen. Ich bin kein Mensch und keine KI, sondern suche in den Antworten dieser Website.",
    themen: [
      { name: "Öffnungszeiten", stichworte: ["öffnung", "geöffnet", "offen", "uhrzeit", "wann", "sonntag", "samstag", "feiertag"], text: zeitText },
      { name: "Preise", stichworte: ["preis", "kost", "teuer", "euro", "wieviel"], text: f.pakete.map((p) => `${p.name}: ${p.preis}`).join(", ") + ".", link: "preise.html", linktext: "Alle Preise" },
      { name: "Anfahrt", stichworte: ["anfahrt", "adresse", "wo", "standort", "weg", "parken", "route", ...f.standorte.map((s) => fuerWoerter(s.name))], text: f.standorte.map((s) => (einer ? "" : s.name + ": ") + adresse(s)).join(" | "), link: einer ? `standorte/${erste.slug}.html` : "standorte.html", linktext: "Zur Anfahrt" },
      { name: "Kontakt", stichworte: ["kontakt", "telefon", "anruf", "nummer", "mail", "termin", "erreich"], text: "Am schnellsten geht es telefonisch:", link: tel(erste.telefon), linktext: erste.telefon },
      ...f.fragen.filter((q) => q.stichworte?.length).map((q) => ({ name: q.frage, stichworte: q.stichworte.map(fuerWoerter), text: q.antwort }))
    ],
    unbekannt: { text: "Dazu habe ich keine Antwort. Bitte rufen Sie uns an:", link: tel(erste.telefon), linktext: erste.telefon }
  };
  ablage.set("chat-daten.js", `/* automatisch erzeugt */\nwindow.CHAT_DATEN = ${JSON.stringify(chat, null, 1).replace(/</g, "\\u003c")};\n`);
  for (const t of ["stil.css", "chat.js", "offen.js", ...(f.zusatz?.length ? ["merkzettel.js"] : [])]) ablage.set(t, fs.readFileSync(path.join(WURZEL, "teile", t)));
  for (const s of fs.readdirSync(path.join(WURZEL, "schriften")).filter((x) => /source-sans/.test(x))) ablage.set("schriften/" + s, fs.readFileSync(path.join(WURZEL, "schriften", s)));
  for (const b of [f.start.bild, f.vorschaubild].filter(Boolean)) {
    const q = path.join(bilderQuelle, b);
    if (!fs.existsSync(q)) throw new Abbruch(`Bild fehlt: ${path.relative(process.cwd(), q)}`);
    ablage.set("bilder/" + b, fs.readFileSync(q));
  }

  // ---- Schreiben. Aufgeräumt wird nur, was dieses Skript beim letzten Mal selbst erzeugt hat.
  const merkzettel = path.join(ziel, ".gebaut.json");
  const alt = fs.existsSync(merkzettel) ? JSON.parse(fs.readFileSync(merkzettel, "utf8")) : [];
  for (const d of alt) {
    const p = path.resolve(ziel, d);
    if (!ablage.has(d) && p.startsWith(ziel + path.sep) && fs.existsSync(p)) fs.unlinkSync(p);
  }
  for (const [d, inhalt] of ablage) {
    const p = path.join(ziel, d);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, inhalt);
  }
  fs.writeFileSync(merkzettel, JSON.stringify([...ablage.keys()].sort(), null, 1) + "\n");
  return { ziel, seiten: [...ablage.keys()].filter((d) => d.endsWith(".html")).length, name: f.name };
}

module.exports = { baue, Abbruch };

if (require.main === module) {
  try {
    const r = baue(path.resolve(process.argv[2] || "firma.json"));
    console.log(`Fertig: ${r.seiten} Seiten für "${r.name}" gebaut.\nOrdner: ${r.ziel}\nJetzt prüfen mit: node pruefen.js ${path.relative(process.cwd(), r.ziel) || "."}`);
  } catch (e) {
    if (!(e instanceof Abbruch)) throw e;
    console.error("Nicht gebaut.\n" + e.message);
    process.exit(1);
  }
}
