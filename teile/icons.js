"use strict";
// Alle Icons sind einfache Linien-SVGs (24 x 24). Name in firma.json eintragen, z. B. "icon": "werkzeug".
const PFADE = {
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  ort: '<path d="M12 21s-7-6.2-7-11.2A7 7 0 0 1 19 9.8C19 14.8 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/>',
  telefon: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>',
  haken: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  werkzeug: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.2L3.5 17.4a2.2 2.2 0 0 0 3.1 3.1l5.7-5.7a4 4 0 0 0 5.2-5.3l-2.6 2.6-2.6-.4-.4-2.6z"/>',
  blatt: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-13 14"/><path d="M5 21c1-5 4-9 9-11"/>',
  schild: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  preis: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.300"/>',
  stern: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',
  frage: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .8-1 1.700"/><path d="M12 16.500v.2"/>',
  team: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6"/><path d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>',
  buch: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2z"/><path d="M12 6v14"/>',
  achtung: '<path d="M12 4l9.500 16h-19z"/><path d="M12 10v4.500M12 17.200v.2"/>',
  schritte: '<path d="M4 19h5v-5h5V9h6"/><path d="M16.500 5.500L20 9l-3.500 3.500"/>',
  tuete: '<path d="M5 8h14l1 13H4z"/><path d="M8.500 8V7a3.500 3.500 0 0 1 7 0v1"/>',
  korn: '<path d="M12 21V8"/><path d="M12 8c-2-1.500-2-4 0-5.500 2 1.500 2 4 0 5.500zM12 13c-3 0-4.500-1.500-4.500-4.500 3 0 4.500 1.500 4.500 4.500zM12 13c3 0 4.500-1.500 4.500-4.500-3 0-4.500 1.500-4.500 4.500zM12 18c-3 0-4.500-1.500-4.500-4.500 3 0 4.500 1.500 4.500 4.500zM12 18c3 0 4.500-1.500 4.500-4.500-3 0-4.500 1.500-4.500 4.500z"/>',
  recht: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  akku: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M22 10.500v3M12 8.500l-3 4h4l-3 3.500"/>',
  karte: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'
};
function icon(name, klasse) {
  const p = PFADE[name] || PFADE.haken;
  return `<svg class="${klasse || "icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
}
module.exports = { icon, NAMEN: Object.keys(PFADE) };
