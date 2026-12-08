// Dati della pagina /hub24/prezzi-case-vomero.
// Prezzi per strada: stessa fonte della landing e di /vendi-casa-vomero (src/utils/prezziVomero.js).
// Riepilogo e fasce di superficie: calcolati sulle stesse 40 compravendite euromq rilevate il 3/12/2026.
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../../../src/utils/prezziVomero.js";

export default {
  slug: "vomero",
  nome: "Vomero",
  alQuartiere: "al Vomero",
  delQuartiere: "del Vomero",
  landing: "/agenzia-immobiliare-vomero-napoli",
  rilevatoIl: "2026-12-03",
  uscita: "2026-12-06",
  pubblicato: "2026-12-03",
  aggiornato: "2026-12-03",
  periodo: "da gennaio 2025 a settembre 2026",
  prezzi: PREZZI,
  titoloPrezzi: TITOLO_PREZZI,
  notaPrezzi: NOTA_PREZZI,
  vendite: 40,
  centrale: "4.360",
  prezzoCentrale: "460.000",
  mqCentrale: "108",
  // superficie, vendite, valore centrale €/mq
  fasce: [
    ["Fino a 80 mq", 8, "5.060 €/mq"],
    ["Da 81 a 120 mq", 15, "4.210 €/mq"],
    ["Oltre 120 mq", 17, "4.070 €/mq"],
  ],
  // Agenzia delle Entrate, OMI, 1° semestre 2026, abitazioni civili in stato normale; vendite 2025 (Statistiche regionali 2026)
  omi: [
    ["San Martino, via Luca Giordano, via Scarlatti", "3.800 – 5.900 €/mq", "158 (+2,4%)"],
    ["Piazza Medaglie d'Oro, via Cilea, piazza Quattro Giornate", "3.000 – 4.600 €/mq", "283 (-6,0%)"],
    ["Vomero Alto, via Castellino, Parco Omodeo, via Fontana, via San Domenico", "2.950 – 4.500 €/mq", "546 (+8,5%)"],
  ],
  // Prezzo richiesto negli annunci, già pubblicato in HUB 24 n. 6
  annunci: { valore: "4.797", mese: "ottobre 2026", numero: 6, file: "/hub24/2026-11-29.html" },
};
