// Prezzi di mercato per quartiere: unica fonte per la home (sezione "Dove operiamo" e FAQ) e per gli articoli del blog
// "prezzi-case-napoli-2026" e "migliori-quartieri-abitare-napoli".
// Dati euromq (compravendite di appartamenti, dagli atti) rilevati il 20/12/2026 con lo strumento emq_data:
// ultimi 24 mesi, massimo 30 atti per area (i più recenti), entro 250 metri dall'indirizzo indicato.
// La fascia è la metà centrale delle vendite: va dalla mediana dei €/mq della metà più bassa a quella della metà più alta.
// Valori riportati come restituiti da euromq, senza arrotondamenti e senza la rivalutazione stimata.
// Chiaia e Mergellina sono riprese da prezziChiaia.js (stesso metodo, rilevazione del 18/12/2026).
// Posillipo è ripreso da prezziPosillipo.js (rilevazione del 2/1/2027, entro 300 o 700 metri, valori arrotondati alla decina).
// Sotto i 5 atti il dato va presentato come indicativo: oggi nessuna area è sotto quella soglia.
import { PREZZI as PREZZI_CHIAIA, RILEVATO_IL as RILEVATO_CHIAIA } from "./prezziChiaia";
import { PREZZI as PREZZI_POSILLIPO, RILEVATO_IL as RILEVATO_POSILLIPO } from "./prezziPosillipo";
import { PREZZI as PREZZI_BAGNOLI, RILEVATO_IL as RILEVATO_BAGNOLI } from "./prezziBagnoli";
import { PREZZI as PREZZI_SAN_CARLO_ALL_ARENA, RILEVATO_IL as RILEVATO_SAN_CARLO_ALL_ARENA } from "./prezziSanCarloAllArena";

export const RILEVATO_IL = "2026-12-20";

const chiaia = (strada) => {
  const riga = PREZZI_CHIAIA.find((r) => r[0] === strada);
  return { strada, atti: riga[1], fascia: riga[2], rilevato: RILEVATO_CHIAIA };
};

const posillipo = (strada) => {
  const riga = PREZZI_POSILLIPO.find((r) => r[0] === strada);
  return { strada, atti: riga[1], fascia: riga[2], rilevato: RILEVATO_POSILLIPO };
};

const bagnoli = (strada) => {
  const riga = PREZZI_BAGNOLI.find((r) => r[0] === strada);
  return { strada, atti: riga[1], fascia: riga[2], rilevato: RILEVATO_BAGNOLI };
};

const sanCarloAllArena = (strada) => {
  const riga = PREZZI_SAN_CARLO_ALL_ARENA.find((r) => r[0] === strada);
  return { strada, atti: riga[1], fascia: riga[2], rilevato: RILEVATO_SAN_CARLO_ALL_ARENA };
};

// indirizzo = punto di partenza della ricerca euromq (raggio 250 m)
export const ZONE = {
  vomero: [
    { strada: "Via Alessandro Scarlatti", indirizzo: "Via Alessandro Scarlatti 100", atti: 30, fascia: "3.947 – 5.324 €/mq", rilevato: RILEVATO_IL },
    { strada: "Via Luca Giordano", indirizzo: "Via Luca Giordano 50", atti: 26, fascia: "3.864 – 5.512 €/mq", rilevato: RILEVATO_IL },
  ],
  arenella: [
    { strada: "Via Domenico Fontana", indirizzo: "Via Domenico Fontana 100", atti: 26, fascia: "2.267 – 3.375 €/mq", rilevato: RILEVATO_IL },
  ],
  chiaia: [chiaia("Via dei Mille"), chiaia("Piazza dei Martiri")],
  mergellina: [chiaia("Via Mergellina")],
  posillipo: [posillipo("Via Posillipo"), posillipo("Via Orazio"), posillipo("Marechiaro")],
  fuorigrotta: [
    { strada: "Viale Augusto", indirizzo: "Viale Augusto 50", atti: 30, fascia: "2.115 – 3.011 €/mq", rilevato: RILEVATO_IL },
    { strada: "Piazzale Tecchio", indirizzo: "Piazzale Vincenzo Tecchio 1", atti: 13, fascia: "2.788 – 3.107 €/mq", rilevato: RILEVATO_IL },
  ],
  "colli-aminei": [
    { strada: "Viale Colli Aminei", indirizzo: "Viale Colli Aminei 20", atti: 30, fascia: "1.761 – 2.788 €/mq", rilevato: RILEVATO_IL },
  ],
  "centro-storico": [
    { strada: "Via dei Tribunali", indirizzo: "Via dei Tribunali 100", atti: 30, fascia: "1.477 – 2.619 €/mq", rilevato: RILEVATO_IL },
    { strada: "Via Toledo", indirizzo: "Via Toledo 200", atti: 30, fascia: "1.776 – 2.889 €/mq", rilevato: RILEVATO_IL },
  ],
  soccavo: [
    { strada: "Via Epomeo", indirizzo: "Via Epomeo 100", atti: 30, fascia: "1.958 – 2.625 €/mq", rilevato: RILEVATO_IL },
  ],
  bagnoli: [bagnoli("Via Diocleziano"), bagnoli("Viale Campi Flegrei")],
  "san-carlo-all-arena": [sanCarloAllArena("Piazza Carlo III"), sanCarloAllArena("Via Santa Maria ai Monti")],
};

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const dataEstesa = (iso) => {
  const [a, m, g] = iso.split("-").map(Number);
  return `${g} ${MESI[m - 1]} ${a}`;
};

// Fonte da scrivere vicino a ogni numero
export const fonte = (rilevato = RILEVATO_IL) =>
  `Fonte: EuroMQ, compravendite degli ultimi 24 mesi, rilevazione del ${dataEstesa(rilevato)}`;

// Riga breve: "Via Epomeo: 1.958 – 2.625 €/mq (30 atti)"
export const riga = (r) => `${r.strada}: ${r.fascia} (${r.atti} atti)`;

export const NOTA_METODO =
  "Le fasce sono la metà centrale delle compravendite di appartamenti nell'area intorno alla strada indicata (entro 250 metri; per Chiaia e Mergellina entro 200-250 metri, per Posillipo entro 300-700 metri): vanno dal valore centrale della metà più bassa a quello della metà più alta ed escludono i casi estremi. Gli atti non dicono lo stato delle case: la parte bassa riguarda in genere case da ristrutturare, quella alta case ristrutturate o ai piani alti. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
