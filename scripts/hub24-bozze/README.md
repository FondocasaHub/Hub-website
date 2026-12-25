# HUB 24, numeri già approvati dal titolare

Se in questa cartella c'è `<data>.html` con la data del numero della domenica, quel numero è già scritto e approvato
da Nico: NON si riscrive. Si copia così com'è in `public/hub24/<data>.html` e si fanno solo i passaggi di uscita:
PDF con `scripts/hub24-pdf.py`, immagine di condivisione, voce in `public/hub24/index.json`, anteprima di
`/hub24`, immagini social (Storia, Post Meta, Post LinkedIn, Reel), invio della newsletter.

- `2026-12-27.html`: n. 10, Speciale fine anno, approvato il 25/12/2026. Impaginato a fogli A4 fissi (classe
  `.foglio`, 1468 px): nel PDF devono risultare 10 pagine piene, con la riga legale in fondo a pagina 6.
  `misura.py <html>` controlla che nessun foglio trabocchi (margine >= 0). `build.py` e `contenuti.py` sono i
  sorgenti usati per generarlo (servono solo per correzioni).
- Verificare la mattina dell'uscita solo se il Senato ha già votato la Legge di Bilancio (voto atteso il 29/12):
  il numero esce prima del voto, quindi il testo "approvato dalla Camera" resta corretto.
