"use strict";
// Aus EINER Markenfarbe entstehen alle Abstufungen. Ist die Farbe zu hell für weiße Schrift,
// wird sie für Knöpfe so lange abgedunkelt, bis der Kontrast mindestens 4,5 : 1 beträgt.
const zuRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const zuHex = (r) => "#" + r.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const mische = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function helligkeit(rgb) {
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const kontrastZuWeiss = (rgb) => 1.05 / (helligkeit(rgb) + 0.05);
function palette(hex) {
  let basis = zuRgb(hex);
  const schwarz = [8, 12, 20], weiss = [255, 255, 255];
  while (kontrastZuWeiss(basis) < 4.5) basis = mische(basis, schwarz, 0.05);
  return {
    "--marke-50": zuHex(mische(basis, weiss, 0.93)),
    "--marke-100": zuHex(mische(basis, weiss, 0.84)),
    "--marke-300": zuHex(mische(basis, weiss, 0.52)),
    "--marke-600": zuHex(basis),
    "--marke-700": zuHex(mische(basis, schwarz, 0.22)),
    "--marke-900": zuHex(mische(basis, schwarz, 0.62))
  };
}
module.exports = { palette };
