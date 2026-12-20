# HUB 24, rubrica "I prezzi dei quartieri"

Ogni domenica un quartiere di Napoli: prezzi di vendita strada per strada, con numero di vendite, fonte e data.

    node scripts/hub24-prezzi/genera.mjs vomero

Crea la pagina permanente `public/hub24/prezzi-case-<slug>.html` e la sezione per il numero della domenica
`scripts/hub24-prezzi/blocchi/<data uscita>-<slug>.html`. Non si correggono a mano: si correggono i dati in
`quartieri/<slug>.mjs` o lo script.

## Inserire la sezione nel numero della domenica
Se in `blocchi/` c'è un file con la data del numero, copiarlo così com'è in `public/hub24/AAAA-MM-GG.html`, subito dopo la
chiusura della sezione `#napoli`, e aggiungere `<li><a href="#prezzi">Prezzi</a></li>` al menu. Se il numero è stato copiato
dal precedente, togliere prima la vecchia sezione tra `prezzi-quartieri:inizio` e `prezzi-quartieri:fine`.
Se non c'è un file con quella data, nel numero non si scrive nessun prezzo di quartiere.

## Aggiungere un quartiere
1. Rilevare le compravendite (anno in corso e precedente, appartamenti) nelle strade scelte. Mai civici o nomi.
2. Creare `quartieri/<slug>.mjs` sul modello di `vomero.mjs`. Valore centrale = mediana dei €/mq, arrotondata alla decina.
3. Lanciare lo script, rilanciarlo per i quartieri già pubblicati (aggiorna i link tra le pagine).
4. Aggiungere il rewrite in `vercel.json`, la pagina in `public/sitemap.xml` e in `public/llms.txt`, il link nella landing del
   quartiere e nella sezione "I prezzi dei quartieri" di `public/hub24/index.html`.
5. Creare l'immagine `public/images/hub24/prezzi-case-<slug>.jpg` (1200x630).
6. `npm run build`, controllo della pagina su computer e telefono, pubblicazione solo con l'ok del titolare.

Regole: niente promesse di prezzo, niente tempi di vendita, sempre numero di vendite, periodo, fonte e limiti.

## Chiaia
La pagina `public/hub24/prezzi-case-chiaia.html` non è generata da `genera.mjs`: i dati euromq del 18/12/2026 danno per ogni
strada la metà centrale delle vendite (fascia) e non un valore centrale. Dati in `src/utils/prezziChiaia.js`, gli stessi del
blocco `blocchi/2026-12-20-chiaia.html`. Se cambiano i dati, si aggiornano insieme pagina, landing e `public/llms.txt`.
