// Dati della pagina /hub24/prezzi-case-chiaia.
// Prezzi per strada: stessa fonte della landing (src/utils/prezziChiaia.js).
// Riepilogo calcolato sulle stesse 21 compravendite euromq rilevate il 3/12/2026.
// Niente tabella per superficie: solo 2 vendite fino a 80 mq.
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../../../src/utils/prezziChiaia.js";

export default {
  slug: "chiaia",
  nome: "Chiaia",
  alQuartiere: "a Chiaia",
  delQuartiere: "di Chiaia",
  landing: "/agenzia-immobiliare-chiaia-napoli",
  rilevatoIl: "2026-12-03",
  uscita: "2026-12-20",
  pubblicato: "2026-12-03",
  aggiornato: "2026-12-03",
  periodo: "da gennaio 2025 a settembre 2026",
  prezzi: PREZZI,
  titoloPrezzi: TITOLO_PREZZI,
  notaPrezzi: NOTA_PREZZI,
  vendite: 21,
  centrale: "4.820",
  prezzoCentrale: "680.000",
  mqCentrale: "143",
  scala: [1000, 9000],
  passo: 2000,
  descrizione: "Quanto costa una casa a Chiaia: 21 vendite 2025-2026 strada per strada. Via dei Mille 5.820 €/mq, Riviera di Chiaia 4.560, via Crispi 2.930.",
  risposta: "Nelle 21 vendite di appartamenti che abbiamo rilevato a Chiaia, da gennaio 2025 a settembre 2026, il valore centrale è 4.820 euro al metro quadro, ma cambia molto da una strada all'altra.",
  titoloBlocco: "Chiaia, da 2.930 a 5.820 euro al metro quadro: i prezzi di vendita strada per strada",
  testoStrade: "In via dei Mille il valore centrale è 5.820 €/mq, sulla Riviera di Chiaia 4.560 e in via Francesco Crispi 2.930. Anche nella stessa strada le distanze sono grandi: in via Crispi la vendita più bassa è a 1.570 €/mq e la più alta a 7.360. Le vendite sono poche, 5 in via dei Mille e 6 sulla Riviera: prendi questi valori come un'indicazione.",
  // zona, quotazione media 2025, vendite 2025 (Statistiche regionali 2026 Campania)
  omi: [
    ["Fascia costiera di pregio", "4.917 €/mq", "32 (+7,7%)"],
    ["Chiaia pregiata", "4.708 €/mq", "70 (+43,2%)"],
    ["Chiaia alta", "4.033 €/mq", "62 (-6,8%)"],
    ["Chiaia panoramica", "3.972 €/mq", "137 (+6,1%)"],
    ["Chiaia antica", "2.906 €/mq", "71 (-42,7%)"],
  ],
  colonnaOmi: "Quotazione media 2025",
  fonteOmi: "<a href=\"https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/pubblicazioni/statistiche-regionali\" rel=\"noopener\">Statistiche regionali 2026 Campania</a>, anno 2025",
  titoloOmi: "Quotazioni medie ufficiali e numero di vendite in cinque zone di Chiaia e del lungomare",
  notaOmi: "Le zone dell'Agenzia non seguono i confini dei quartieri né quelli delle nostre tre strade.",
};
