// Dati della pagina /hub24/prezzi-case-arenella.
// Prezzi per strada: stessa fonte della landing (src/utils/prezziArenella.js).
// Riepilogo e fasce di superficie: calcolati sulle stesse 35 compravendite euromq rilevate il 3/12/2026.
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../../../src/utils/prezziArenella.js";

export default {
  slug: "arenella",
  nome: "Arenella",
  alQuartiere: "all'Arenella",
  delQuartiere: "dell'Arenella",
  landing: "/agenzia-immobiliare-arenella-napoli",
  rilevatoIl: "2026-12-03",
  uscita: "2026-12-13",
  pubblicato: "2026-12-03",
  aggiornato: "2026-12-03",
  periodo: "da gennaio 2025 a settembre 2026",
  prezzi: PREZZI,
  titoloPrezzi: TITOLO_PREZZI,
  notaPrezzi: NOTA_PREZZI,
  vendite: 35,
  centrale: "3.330",
  prezzoCentrale: "370.000",
  mqCentrale: "102",
  scala: [1000, 5000],
  testoStrade: "Le tre strade hanno valori centrali molto vicini: da 3.280 €/mq in via Domenico Fontana a 3.380 €/mq in via San Giacomo dei Capri. La differenza vera è dentro la stessa strada, tra la vendita più bassa e la più alta.",
  faqStrada: "Nel nostro campione le tre strade sono quasi alla pari: via San Giacomo dei Capri 3.380 €/mq, via Piscicelli 3.340 €/mq e via Domenico Fontana 3.280 €/mq. Con 8, 9 e 18 vendite una differenza così piccola non basta per fare una classifica.",
  // superficie, vendite, valore centrale €/mq
  fasce: [
    ["Fino a 80 mq", 7, "3.380 €/mq"],
    ["Da 81 a 120 mq", 16, "3.410 €/mq"],
    ["Oltre 120 mq", 12, "3.130 €/mq"],
  ],
  testoFasce: "Nel nostro campione poco. Fino a 120 mq i valori sono quasi uguali; oltre i 120 mq il prezzo al metro quadro scende. Il prezzo totale, invece, cresce con la superficie.",
  // Agenzia delle Entrate, OMI, 1° semestre 2026, abitazioni civili in stato normale; vendite 2025 (Statistiche regionali 2026)
  omi: [
    ["Piazza Medaglie d'Oro, via Cilea, piazza Quattro Giornate", "3.000 – 4.600 €/mq", "283 (-6,0%)"],
    ["Vomero Alto, via Castellino, Parco Omodeo, via Fontana, via San Domenico", "2.950 – 4.500 €/mq", "546 (+8,5%)"],
  ],
  titoloOmi: "Quotazioni ufficiali e numero di vendite in due zone che comprendono parte dell'Arenella",
  notaOmi: "Le zone dell'Agenzia non seguono i confini dei quartieri: comprendono anche una parte del Vomero e possono non coprire tutta l'Arenella.",
};
