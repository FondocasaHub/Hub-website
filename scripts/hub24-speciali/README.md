# HUB 24, pagine speciali già approvate

In `blocchi/` ci sono sezioni HTML complete (stile e immagini incorporati), approvate dal titolare, da inserire nel
numero della domenica con la stessa data nel nome del file. Si copiano così come sono, senza cambiare testi.

- `<data>-natale.html` (`<!-- natale:inizio -->` … `<!-- natale:fine -->`): pagina di auguri. Va subito PRIMA della
  fascia "Notizie dall'Hub" (`#hub`).
- `<data>-costruttori.html` (`<!-- costruttori:inizio -->` … `<!-- costruttori:fine -->`): pagina pubblicitaria
  intera "Speciale Costruttori". Prende il posto della mezza pagina pubblicitaria a rotazione: in quel numero
  NON si lancia `scripts/hub24-pubblicita/inserisci.py`, e se il numero copiato dal precedente contiene
  `id="pubblicita"`, quella sezione va tolta. La pagina costruttori va dove stava la pubblicità (dopo `#hub`).

- `<data>-recruiting.html` (`<!-- recruiting:inizio -->` … `<!-- recruiting:fine -->`): pagina intera "Lavora con noi".
  Va dopo la fascia "Notizie dall'Hub" (`#hub`) e prima della pagina pubblicitaria intera, se c'è.

Tutte le pagine speciali occupano una pagina A4 intera nel PDF (stile già incluso nel blocco): non lasciare spazi vuoti.

Se il numero viene copiato dal precedente, togliere prima eventuali blocchi speciali vecchi tra i commenti
`:inizio` e `:fine`. Dopo l'inserimento rigenerare il PDF e controllare che ogni pagina speciale stia su una
pagina sola.
