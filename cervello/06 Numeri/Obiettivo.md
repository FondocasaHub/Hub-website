---
tipo: numeri
aggiornato: 2026-10-23
responsabile: Broker
---
# Obiettivo dell'anno

Obiettivi 2027 dalle one to one (dettaglio in [[Obiettivi 2027]]): **176 incarichi, 969.000 € di
provvigioni** e 3.000.000 € di mutui erogati (vendite da confermare). Totali in `_config/parametri.json`.

## Cosa serve a settimana
Calcolato da `node _strumenti/obiettivo.mjs` con i tassi di conversione dei parametri:

<!-- obiettivo:inizio -->
Non ancora calcolato: lancia `obiettivo` con l'export di Vendilo in `_fonti/vendilo/attivita.csv`.
<!-- obiettivo:fine -->

## Come leggere
- **Ritmo**: quanto avremmo dovuto fare a oggi se l'anno fosse lineare.
- **Scarto**: fatto − ritmo. Negativo = siamo indietro.
- **Serve a settimana da oggi**: (obiettivo − fatto) / settimane rimaste.
- I tassi di conversione iniziali sono stime: dopo 3 mesi si sostituiscono con quelli veri di Vendilo
  (lo script li calcola e li mostra nella colonna "tasso reale").
