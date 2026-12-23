// Prezzi per strada di San Carlo all'Arena: unica fonte per /agenzia-immobiliare-san-carlo-all-arena-napoli.
// Dati euromq (compravendite di appartamenti, dagli atti) rilevati il 23/12/2026 con lo strumento emq_data.
// Ultimi 24 mesi, massimo 30 atti per area (i più recenti), entro 250 metri da piazza Carlo III
// e da via Santa Maria ai Monti.
// La fascia è la metà centrale delle vendite: va dalla mediana dei €/mq della metà più bassa a quella della metà più alta.
// euromq non dà un valore centrale unico per strada: qui non se ne scrive nessuno.
// Colonne: strada, vendite (atti), metà centrale delle vendite, annunci di case ristrutturate (mediana, prezzo richiesto; null se non disponibile).
export const PREZZI = [
  ["Piazza Carlo III", 25, "1.345 – 2.178 €/mq", "2.495 €/mq"],
  ["Via Santa Maria ai Monti", 7, "875 – 2.037 €/mq", null],
];

export const RILEVATO_IL = "2026-12-23";

export const TITOLO_PREZZI = "Appartamenti venduti negli ultimi 24 mesi vicino a due strade di San Carlo all'Arena";

export const NOTA_PREZZI = "Fonte: euromq, compravendite di appartamenti degli ultimi 24 mesi rilevate il 23 dicembre 2026, entro 250 metri da piazza Carlo III e da via Santa Maria ai Monti (massimo 30 atti per area, i più recenti; per via Santa Maria ai Monti il campione è di 7 atti, quindi il dato va letto come indicativo). La metà centrale delle vendite esclude i casi più bassi e più alti: va dal valore centrale della metà più bassa a quello della metà più alta del campione. Gli atti non dicono lo stato delle case: la parte bassa riguarda in genere case da ristrutturare, quella alta case ristrutturate o con affaccio migliore. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
