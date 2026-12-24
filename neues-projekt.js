#!/usr/bin/env node
"use strict";
/* Legt neben diesem Ordner ein neues, eigenständiges Website-Projekt an.
   Aufruf:  node neues-projekt.js mein-betrieb */
const fs = require("fs");
const path = require("path");
const name = process.argv[2] || "";
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error('Bitte einen Namen aus kleinen Buchstaben, Ziffern und Bindestrichen angeben.\nBeispiel: node neues-projekt.js mein-betrieb');
  process.exit(1);
}
const ziel = path.join(__dirname, "..", name);
if (fs.existsSync(ziel)) { console.error(`Abgebrochen: ${ziel} gibt es schon. Es wurde nichts verändert.`); process.exit(1); }
fs.mkdirSync(path.join(ziel, "bilder"), { recursive: true });
for (const d of ["bauen.js", "pruefen.js", "teile", "schriften", "vorlagen", "skills", "docs", "DATENREGELN.md", ".gitignore", ".nojekyll"])
  fs.cpSync(path.join(__dirname, d), path.join(ziel, d), { recursive: true });
fs.copyFileSync(path.join(__dirname, "vorlagen", "firma-leer.json"), path.join(ziel, "firma.json"));
fs.copyFileSync(path.join(__dirname, "vorlagen", "CLAUDE-projekt.md"), path.join(ziel, "CLAUDE.md"));
fs.copyFileSync(path.join(__dirname, "vorlagen", "start.svg"), path.join(ziel, "bilder", "start.svg"));
fs.writeFileSync(path.join(ziel, "README.md"), `# ${name}\n\nWebsite, gebaut mit der Webseiten-Vorlage.\n\n1. \`firma.json\` ausfüllen\n2. \`node bauen.js\`\n3. \`node pruefen.js\`\n`);
console.log(`Neues Projekt angelegt: ${ziel}\n\nSo geht es weiter:\n  cd "${ziel.replace(/\\/g, "/")}"\n  firma.json öffnen und jedes [hier eintragen] ersetzen\n  node bauen.js\n  node pruefen.js`);
