#!/usr/bin/env node
"use strict";
/* Prüft eine gebaute Website auf Fehler, die in echten Projekten schon passiert sind.
   Aufruf:  node pruefen.js            (dieser Ordner)
            node pruefen.js demo-fahrrad */
const fs = require("fs");
const path = require("path");
const ordner = path.resolve(process.argv[2] || ".");
const UEBERSPRINGEN = new Set(["node_modules", ".git", "teile", "vorlagen", "skills", "docs", "demos"]);
const dateien = [];
(function lauf(o) {
  for (const e of fs.readdirSync(o, { withFileTypes: true })) {
    if (UEBERSPRINGEN.has(e.name)) continue;
    const p = path.join(o, e.name);
    if (e.isDirectory()) lauf(p); else dateien.push(p);
  }
})(ordner);
const fehler = [], hinweise = [];
const kurz = (p) => path.relative(ordner, p).replace(/\\/g, "/");
const melde = (p, t) => fehler.push(`${kurz(p)}: ${t}`);
const klar = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const inhalt = new Map(dateien.filter((p) => /\.(html|css|js|json|txt|xml|md|svg)$/.test(p)).map((p) => [p, fs.readFileSync(p, "utf8")]));
const seiten = [...inhalt.keys()].filter((p) => p.endsWith(".html"));
if (!seiten.length) { console.error(`In ${ordner} liegen keine fertigen Seiten. Zuerst bauen: node bauen.js`); process.exit(1); }
const titel = new Map();

for (const [p, t] of inhalt) {
  const eigenesSkript = /(^|\/)(pruefen|bauen|neues-projekt)\.js$/.test(kurz(p));
  if (eigenesSkript || p.endsWith(".md")) continue;
  if (/\[hier eintragen/i.test(t) || (p.endsWith(".html") && /lorem ipsum/i.test(t))) melde(p, "Platzhalter steht noch im Text");
  if (/(ghp_|github_pat_|sk-[A-Za-z0-9]{8}|sk_live_|AIza)[A-Za-z0-9_-]{16,}|BEGIN [A-Z ]*PRIVATE KEY/.test(t)) melde(p, "enthält vermutlich einen geheimen Zugangsschlüssel. Sofort entfernen und beim Dienst sperren");
}
for (const p of dateien) if (/^\.env/.test(path.basename(p))) melde(p, "Datei mit Zugangsdaten gehört nicht ins Projekt");

for (const p of seiten) {
  const t = inhalt.get(p), fehlerseite = path.basename(p) === "404.html";
  if (!/<html[^>]+lang="/.test(t)) melde(p, "Sprache fehlt (lang)");
  if (!/name="viewport"/.test(t)) melde(p, "viewport fehlt, Seite wird am Handy winzig");
  const ti = klar((/<title>([^<]*)<\/title>/.exec(t) || [])[1] || "");
  const be = klar((/name="description" content="([^"]*)"/.exec(t) || [])[1] || "");
  if (!ti) melde(p, "Seitentitel fehlt");
  if (!be) melde(p, "Beschreibung für Suchmaschinen fehlt");
  if (ti.length > 60) melde(p, `Seitentitel hat ${ti.length} Zeichen, höchstens 60`);
  if (be.length > 155) melde(p, `Beschreibung hat ${be.length} Zeichen, höchstens 155`);
  if (titel.has(ti)) melde(p, `gleicher Seitentitel wie ${titel.get(ti)}`); else titel.set(ti, kurz(p));
  const h1 = (t.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) melde(p, `${h1} Hauptüberschriften (h1), richtig ist genau eine`);
  for (const [bild] of t.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(bild)) melde(p, "Bild ohne Alt-Text");
    if (!/\bwidth="/.test(bild) || !/\bheight="/.test(bild)) melde(p, "Bild ohne Breite und Höhe, Seite springt beim Laden");
  }
  for (const [, j] of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const o = JSON.parse(j);
      if (JSON.stringify(o).includes('"aggregateRating"')) hinweise.push(`${kurz(p)}: enthält Sterne-Bewertungen. Nur mit belegbaren, aktuellen Zahlen veröffentlichen`);
    } catch { melde(p, "Suchmaschinen-Daten (JSON-LD) sind fehlerhaft"); }
  }
  for (const [m] of t.matchAll(/<(?:script|img|iframe|source|video)\b[^>]*\bsrc="(?:https?:)?\/\/[^"]+"|<link\b[^>]*rel="(?:stylesheet|preconnect|preload)"[^>]*href="(?:https?:)?\/\/[^"]+"/g))
    melde(p, "lädt beim Öffnen Inhalte von einem fremden Anbieter: " + m.slice(0, 90));
  for (const [, ziel] of t.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    if (ziel === "") { melde(p, "leerer Link"); continue; }
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(ziel)) continue;
    if (/^\//.test(ziel) && !fehlerseite) { melde(p, `Link beginnt mit "/", klappt in Unterordnern nicht: ${ziel}`); continue; }
    const [d, anker] = klar(ziel).split("#");
    let voll = d ? path.resolve(path.dirname(p), decodeURIComponent(d.split("?")[0])) : p;
    if (fs.existsSync(voll) && fs.statSync(voll).isDirectory()) voll = path.join(voll, "index.html");
    if (!fs.existsSync(voll)) melde(p, `kaputter Link: ${ziel}`);
    else if (anker && voll.endsWith(".html") && !new RegExp(`\\bid="${anker.replace(/[^\w-]/g, "\\$&")}"`).test(fs.readFileSync(voll, "utf8"))) melde(p, `Sprungziel fehlt: ${ziel}`);
  }
  if (/ec\.europa\.eu\/consumers\/odr/.test(t)) melde(p, "Link zur abgeschalteten EU-Streitschlichtungs-Plattform");
}
for (const [p, t] of inhalt) if (p.endsWith(".css") && /@import|url\(["']?https?:/.test(t)) melde(p, "Stylesheet lädt fremde Inhalte");
for (const p of dateien) if (/\.(jpe?g|png|webp|gif)$/i.test(p) && fs.statSync(p).size > 500 * 1024) hinweise.push(`${kurz(p)}: Bild ist größer als 500 KB`);
if (!seiten.some((p) => path.basename(p) === "impressum.html")) melde(path.join(ordner, "impressum.html"), "Impressum fehlt");
if (!seiten.some((p) => path.basename(p) === "datenschutz.html")) melde(path.join(ordner, "datenschutz.html"), "Datenschutzseite fehlt");

console.log(`${seiten.length} Seiten geprüft in ${ordner}`);
if (hinweise.length) console.log(`\nHinweise (${hinweise.length}):\n- ` + hinweise.join("\n- "));
if (fehler.length) { console.log(`\nFehler (${fehler.length}):\n- ` + fehler.join("\n- ")); process.exit(1); }
console.log("Keine Fehler gefunden.");
