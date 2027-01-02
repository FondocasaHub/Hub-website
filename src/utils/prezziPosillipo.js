// Prezzi per zona di Posillipo: unica fonte per /agenzia-immobiliare-posillipo-napoli e per la riga Posillipo della home.
// Dati euromq (compravendite di appartamenti) rilevati il 2/1/2027 con lo strumento emq_data, gli stessi della sezione del
// numero di HUB 24 del 3/1/2027 (scripts/hub24-prezzi/blocchi/2027-01-03-posillipo.html).
// Ultimi 24 mesi, massimo 30 atti per area (i più recenti), entro 300 metri da via Orazio 80 ed entro 700 metri da
// via Posillipo 200 e da via Marechiaro 50: con 300 metri lì c'erano solo 2 atti.
// La fascia è la metà centrale delle vendite: va dalla mediana dei €/mq della metà più bassa a quella della metà più alta,
// arrotondata alla decina. euromq non dà un valore centrale unico per strada: qui non se ne scrive nessuno.
// Colonne: zona, vendite (atti), metà centrale delle vendite.
export const PREZZI = [
  ["Via Posillipo", 27, "3.010 – 5.110 €/mq"],
  ["Via Orazio", 21, "3.340 – 5.230 €/mq"],
  ["Marechiaro", 10, "3.330 – 4.840 €/mq"],
];

export const RILEVATO_IL = "2027-01-02";

export const TITOLO_PREZZI = "Appartamenti venduti negli ultimi 24 mesi in tre zone di Posillipo";

export const NOTA_PREZZI = "Fonte: euromq, compravendite di appartamenti degli ultimi 24 mesi rilevate il 2 gennaio 2027, entro 300 metri da via Orazio ed entro 700 metri da via Posillipo e da via Marechiaro, dove gli atti vicini sono pochi: l'area comprende anche altre strade (massimo 30 atti per area, i più recenti). La metà centrale delle vendite esclude i casi più bassi e più alti: va dal valore centrale della metà più bassa a quello della metà più alta del campione; valori arrotondati alla decina. Gli atti non dicono lo stato delle case: la parte bassa riguarda in genere case da ristrutturare, quella alta case ristrutturate, ai piani alti o con affaccio. Non sono quotazioni OMI né prezzi di annunci e non sono vendite concluse da FondoCasa Hub. Sono valori indicativi: non sostituiscono la valutazione del singolo immobile e non sono una promessa di prezzo.";
