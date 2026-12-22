// Prezzi per strada di Mergellina: unica fonte per /agenzia-immobiliare-mergellina-napoli.
// Dati euromq (compravendite di appartamenti) rilevati il 20/12/2026 con lo strumento emq_data.
// Ultimi 24 mesi, massimo 30 atti per area (i più recenti), entro 250 metri da via Mergellina 50,
// da via Sannazaro 1 e da via Piedigrotta 20.
// La fascia è la metà centrale delle vendite: va dalla mediana dei €/mq della metà più bassa a quella della metà più alta.
// euromq non dà un valore centrale unico per strada: qui non se ne scrive nessuno.
// Colonne: strada, vendite (atti), metà centrale delle vendite, annunci di case ristrutturate (mediana, prezzo richiesto; null se non disponibile).
export const PREZZI = [
  ["Via Mergellina", 18, "3.175 – 5.253 €/mq", "6.295 €/mq"],
  ["Via Sannazaro", 18, "3.175 – 5.318 €/mq", "5.866 €/mq"],
  ["Via Piedigrotta", 30, "3.247 – 4.369 €/mq", null],
];

export const RILEVATO_IL = "2026-12-20";

export const TITOLO_PREZZI = "Appartamenti venduti negli ultimi 24 mesi vicino a tre strade di Mergellina";

export const NOTA_PREZZI = "Fonte: euromq, compravendite di appartamenti degli ultimi 24 mesi rilevate il 20 dicembre 2026, entro 250 metri da via Mergellina, via Sannazaro e via Piedigrotta (massimo 30 atti per area, i più recenti). La metà centrale delle vendite esclude i casi più bassi e più alti: va dal valore centrale della metà più bassa a quello della metà più alta del campione. Gli atti non dicono lo stato delle case: la parte bassa riguarda in genere case da ristrutturare, quella alta case ristrutturate, ai piani alti o con affaccio sul golfo. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
