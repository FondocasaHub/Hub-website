// Prezzi per strada di Chiaia: unica fonte per /agenzia-immobiliare-chiaia-napoli e /hub24/prezzi-case-chiaia.
// Compravendite di appartamenti (A/2 e A/3) rilevate con euromq il 3/12/2026, atti da gennaio 2025 a settembre 2026.
// Area: la strada e i palazzi entro circa 100 metri. Valore centrale = mediana dei €/mq; importi arrotondati alla decina.
// Criterio approvato dal titolare il 3/12/2026: fuori 2 vendite A/1, 13 A/4 e 3 registrazioni con un prezzo fuori scala.
// Colonne: strada, vendite 2025, vendite 2026, valore centrale, dal più basso al più alto.
export const PREZZI = [
  ["Via dei Mille", 4, 1, "5.820 €/mq", "5.470 – 7.520 €/mq"],
  ["Riviera di Chiaia", 5, 1, "4.560 €/mq", "3.040 – 8.160 €/mq"],
  ["Via Francesco Crispi", 8, 2, "2.930 €/mq", "1.570 – 7.360 €/mq"],
];

export const TITOLO_PREZZI = "Appartamenti venduti in tre strade di Chiaia e nei palazzi vicini, da gennaio 2025 a settembre 2026";

export const NOTA_PREZZI = "Fonte: elaborazione FondoCasa Hub su 21 compravendite di appartamenti (categorie A/2 e A/3) rilevate con il servizio euromq il 3 dicembre 2026, nelle strade indicate e nei palazzi entro circa 100 metri. Non sono contate 13 vendite di abitazioni popolari (A/4), 11 delle quali nell'area della Riviera di Chiaia, 2 di abitazioni signorili (A/1) e 3 registrazioni con un prezzo al metro quadro molto lontano dalle altre, che potrebbero comprendere più immobili. È un campione e può non comprendere tutte le vendite: gli ultimi mesi possono essere incompleti. Il valore centrale è quello che divide a metà le vendite: metà sopra, metà sotto. Non conosciamo lo stato delle singole case. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
