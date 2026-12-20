// Prezzi per strada di Chiaia: unica fonte per /agenzia-immobiliare-chiaia-napoli e /hub24/prezzi-case-chiaia.
// Dati euromq (compravendite di appartamenti) rilevati il 18/12/2026, gli stessi della sezione del numero di HUB 24
// del 20/12 (scripts/hub24-prezzi/blocchi/2026-12-20-chiaia.html). Ultimi 24 mesi, massimo 30 atti per area (i più recenti),
// entro 200 metri da via dei Mille 65 ed entro 250 metri da piazza dei Martiri e da via Mergellina.
// La fascia è la metà centrale delle vendite: va dalla mediana dei €/mq della metà più bassa a quella della metà più alta.
// euromq non dà un valore centrale unico per strada: qui non se ne scrive nessuno.
// Colonne: strada, vendite (atti), metà centrale delle vendite, annunci di case ristrutturate (mediana, prezzo richiesto; null se non disponibile).
export const PREZZI = [
  ["Via dei Mille", 19, "3.440 – 7.470 €/mq", null],
  ["Piazza dei Martiri", 25, "3.670 – 6.500 €/mq", "6.340 €/mq"],
  ["Via Mergellina", 12, "4.200 – 5.510 €/mq", "6.590 €/mq"],
];

export const RILEVATO_IL = "2026-12-18";

export const TITOLO_PREZZI = "Appartamenti venduti negli ultimi 24 mesi vicino a tre strade di Chiaia";

export const NOTA_PREZZI = "Fonte: euromq, compravendite di appartamenti degli ultimi 24 mesi rilevate il 18 dicembre 2026, entro 200 metri da via dei Mille ed entro 250 metri da piazza dei Martiri e via Mergellina (massimo 30 atti per area, i più recenti). La metà centrale delle vendite esclude i casi più bassi e più alti: va dal valore centrale della metà più bassa a quello della metà più alta del campione. Gli atti non dicono lo stato delle case: la parte bassa riguarda in genere case da ristrutturare, quella alta case ristrutturate, ai piani alti o con affaccio. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
