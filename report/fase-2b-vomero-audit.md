# Fase 2B — Audit della landing "Agenzia Immobiliare Vomero"

- **Pagina:** https://www.fondocasahub.com/agenzia-immobiliare-vomero-napoli
- **Data dell'audit:** 3 dicembre 2026
- **Branch:** `ai-visibility-phase-2b-vomero` (da `main` `88b85a3`)
- **Stato:** solo analisi. Nessuna riga della pagina è stata modificata. La riscrittura parte dopo le risposte del titolare (sezione 8).

Legenda: **[D]** dato misurato o letto · **[I]** ipotesi, da verificare.

---

## 1. Conclusioni

1. **Per "agenzia immobiliare vomero" Google mostra soprattutto la home, non la landing. [D]** Home: 30 impressioni, posizione 9,1, 3 clic. Landing: 7 impressioni, posizione 25,1, 0 clic. Il 12,4 usato come riferimento è la media delle due pagine.
2. **Nessuna ricerca di chi vende compare in Search Console. [D]** Le query visibili con "vomero" riguardano affitti (63%), agenzie (23%) e case da comprare (12%).
3. **La pagina contiene numeri e affermazioni senza fonte. [D]** Il più delicato è la tabella dei prezzi per strada.
4. **C'è un errore sul territorio. [D]** "Vomero Alto" è descritto vicino alla Floridiana e a San Martino. Per l'Agenzia delle Entrate è la zona di via Castellino, Parco Omodeo e via Fontana, dalla parte dell'Arenella.
5. **La pagina non cita la metropolitana. [D]** Mancano le stazioni Vanvitelli e Quattro Giornate della linea 1.
6. **La pagina è isolata dai servizi. [D]** Nessun link a Chi siamo, Vendi casa Vomero, Valuta il tuo immobile, Affitti, Mutuo, Aste, Contatti o blog.
7. **La base tecnica è buona. [D]** PageSpeed SEO è salito da 92 a 100 dopo la Fase 2A.

---

## 2. Elementi SEO attuali [D]

| Elemento | Valore | Giudizio |
|---|---|---|
| Stato HTTP | 200, index/follow | Corretto |
| Title | `Agenzia Immobiliare a Napoli, Vomero \| FondoCasa Hub` | Unico, ma "Vomero" è in fondo |
| Description | `Compra o vendi casa al Vomero con FondoCasa Hub: sede nel quartiere, titolare nel settore dal 1999 e valutazione gratuita. Contattaci per una consulenza.` | Corretta. Cita prima chi compra, mentre la priorità è chi vende |
| Canonical | l'URL della pagina | Corretto |
| H1 | `Agenzia immobiliare a Napoli, zona Vomero.` | Uno solo |
| HTML prerenderizzato | Sì | Corretto |
| Parole | circa 1.020 | — |
| Immagini nel corpo | Nessuna (solo quella per i social, `quartiere-vomero.jpg`) | Nessun alt da valutare |
| Breadcrumb | Solo nei dati strutturati | Non visibile nella pagina |

**H2 attuali**
1. Il mercato immobiliare a Vomero
2. Perché scegliere noi a Vomero
3. Le domande più comuni su Vomero
4. Valutazione gratuita senza impegno
5. Operiamo anche in altri quartieri di Napoli

"A Vomero" è un errore: si dice "al Vomero". Nasce dal componente comune alle otto landing, che inserisce il nome del quartiere dopo "a".

**Gerarchia:** PageSpeed segnala titoli non in ordine (un livello saltato) e un contrasto di colore insufficiente.

**Testo completo:** è nel file `src/pages/AgenziaImmobiliareVomeroNapoli.jsx` al commit `88b85a3`. Le parti da cambiare sono nella sezione 5.

### Dati strutturati (JSON-LD)

| Tipo | Stato |
|---|---|
| Organizzazione `https://www.fondocasahub.com/#organizzazione` | Presente, una sola entità |
| WebSite, WebPage, BreadcrumbList | Presenti |
| Service | Presente, il fornitore è `#organizzazione` |
| FAQPage | 4 domande. Le risposte compaiono nella pagina solo dopo il clic: nell'HTML di partenza non ci sono |

Nella nuova versione le risposte devono stare nell'HTML anche da chiuse (per esempio con `details`/`summary`).

### Link interni

| Direzione | Situazione |
|---|---|
| In entrata | Da 38 pagine su 50, home compresa. Testo quasi sempre "Agenzia immobiliare a Vomero" |
| In uscita | `/`, `/vendo`, `/privacy`, 4 landing di quartiere, telefono |
| Mancanti | Chi siamo, Vendi casa Vomero, Valuta il tuo immobile, Affitti Vomero, Consulente mutuo Napoli, Aste, Contatti, blog |

La pagina usa menu e footer propri, non quelli del sito.

### CTA e moduli
- Pulsanti: "Valutazione Gratuita", "Scopri il mercato", "Chiama 081 18653202".
- Modulo di valutazione, con antispam e consenso marketing facoltativo.
- Riquadro "Scarica la lista completa per vendere casa a Napoli".

Moduli, destinazioni e dati inviati **non saranno toccati**.

---

## 3. Prestazioni — PageSpeed Insights [D]

| | Mobile 2/12 | Mobile 3/12 | Desktop 2/12 | Desktop 3/12 |
|---|---|---|---|---|
| Prestazioni | 64 | **72** | 98 | **90** |
| Accessibilità | 94 | 94 | — | 94 |
| Best practice | 96 | 96 | — | 96 |
| SEO | 92 | **100** | 92 | **100** |
| LCP (contenuto principale) | 6,0 s | 6,0 s | 0,9 s | 0,9 s |
| Tempo di blocco (TBT) | 240 ms | 60 ms | — | 240 ms |
| Spostamenti (CLS) | 0 | 0 | — | 0,006 |

- Sono prove di laboratorio singole: differenze di qualche punto tra un giorno e l'altro sono normali. Mancano dati di utenti reali, perché il traffico è basso.
- **SEO a 100:** è l'effetto della rimozione della riga `LLM:` da robots.txt.
- **L'elemento indicato come LCP su mobile è un paragrafo del banner dei cookie** (`p.iub-p`, iubenda). Riscrivere il testo quindi non migliorerà molto quel valore. Intervenire sul banner è fuori dal perimetro: lo segnalo per la fase sulla velocità.

---

## 4. Search Console [D]

Proprietà `https://www.fondocasahub.com/`, ricerca web, 31 agosto – 30 novembre 2026, sola lettura.

### 4.1 La landing
**7 clic, 285 impressioni, CTR 2,5%, posizione media 12,5.**

| Query | Clic | Impressioni | Posizione |
|---|---|---|---|
| agenzie immobiliari napoli vomero | 0 | 30 | 26,4 |
| agenzia immobiliare vomero | 0 | 7 | 25,1 |
| agenzie immobiliari vomero | 0 | 7 | 33,4 |
| fondocasa hub | 0 | 7 | 9,0 |
| hub immobiliare | 0 | 5 | 27,6 |
| agenzia immobiliare napoli vomero | 0 | 4 | 26,8 |
| honua immobiliare | 0 | 2 | 43,5 |
| fondocasa hub napoli | 0 | 1 | 10,0 |
| immobiliare vomero | 0 | 1 | 10,0 |
| hub agenzia immobiliare | 0 | 1 | 11,0 |

La tabella ha 11 righe; l'undicesima (1 impressione) non è stata letta. Le query visibili coprono circa 65 impressioni su 285: le altre, compresi tutti i 7 clic, sono nascoste da Google per riservatezza. **Non sappiamo quindi quali ricerche abbiano portato i 7 clic.**

### 4.2 Le query indicate nel brief, su tutto il sito

| Query | Clic | Impressioni | Posizione |
|---|---|---|---|
| agenzia immobiliare vomero | 3 | 38 | 12,5 |
| agenzia immobiliare vomero napoli | 0 | 6 | 7,0 |
| immobiliare vomero | 0 | 3 | 14,3 |
| vendere casa vomero | nessun dato | — | — |
| agenzia per vendere appartamento vomero | nessun dato | — | — |
| valutazione casa vomero | nessun dato | — | — |
| consulenza immobiliare vomero | nessun dato | — | — |

"Nessun dato" significa che il sito non è comparso, o che è comparso troppo poco per essere mostrato. Non vuol dire che nessuno cerchi quelle parole. I volumi di ricerca non sono stimati.

### 4.3 Chi riceve "agenzia immobiliare vomero"

| Pagina | Clic | Impressioni | Posizione |
|---|---|---|---|
| Home | 3 | 30 | 9,1 |
| Landing Vomero | 0 | 7 | 25,1 |
| `/vomero` (vecchio indirizzo, ora reindirizzato) | 0 | 1 | 27,0 |

**[I]** Google considera la home più pertinente: l'azienda ha sede al Vomero e la home raccoglie la maggior parte dei segnali. La landing deve quindi dire qualcosa che la home non dice. Spostare le impressioni dalla home alla landing non è di per sé un guadagno: conta la somma delle due.

### 4.4 Tutte le query con "vomero" (27 visibili, 425 impressioni, 4 clic)

| Intento | Impressioni | Quota | Esempi e posizione |
|---|---|---|---|
| Affitti | 269 | 63% | affitti vomero 6,1 · affitti napoli vomero 5,5 |
| Agenzia | 96 | 23% | agenzia immobiliare vomero 12,5 · agenzie immobiliari napoli vomero 24,8 |
| Case da comprare | 50 | 12% | casa vendita vomero napoli 3,1 |
| Altro | 10 | 2% | vomero 55,0 |
| **Vendere o valutare la propria casa** | **0** | **0%** | — |

Raggruppamento fatto a mano sulle 27 query. La home riceve 372 di queste impressioni, la landing 49.

**Indicazione:** `/affitti-vomero-napoli`, pubblicata e inviata a Google il 2 dicembre, risponde all'intento più grande. La landing Vomero non deve inseguire gli affitti: un paragrafo e un link bastano.

### 4.5 Rischio di sovrapposizione con `/vendi-casa-vomero`
- 0 clic, 9 impressioni, posizione 10,6: oggi non c'è concorrenza misurabile. **[D]**
- Le due pagine hanno però la stessa tabella dei prezzi e domande simili. **[D]**
- **Distinzione proposta:** la landing risponde a "quale agenzia scegliere al Vomero, chi siete, cosa fate"; `/vendi-casa-vomero` a "come vendo casa, passo per passo". La landing riassume il percorso e rimanda all'altra.
- `/vendi-casa-vomero` è fuori dal perimetro: se il titolare corregge la tabella dei prezzi, andrebbe corretta anche lì, con un'autorizzazione a parte.

---

## 5. Contenuti da correggere, togliere o confermare

| # | Testo attuale | Problema | Proposta se non arrivano conferme |
|---|---|---|---|
| 1 | Tabella "Valori del venduto per strada": Vanvitelli 4.450/5.400, Luca Giordano 4.724/5.384, Cilea 3.800/4.300 €/mq | Nessun periodo, nessun numero di vendite, nessun documento. Il commento nel codice dice che le cifre di mercato non sono verificate | Togliere |
| 2 | "circa il 70% delle compravendite" si chiude a quel valore | Statistica non documentata | Togliere |
| 3 | "mediamente tra 3.500 e 5.500 €/mq" | Nessuna fonte | Sostituire con i valori OMI, oppure togliere |
| 4 | "27+ Anni di esperienza" | Sembra riferito all'agenzia | "Titolare nel settore dal 1999" |
| 5 | "conosciamo ogni traversa e ogni condominio" | Assoluto non dimostrabile | Togliere |
| 6 | "Decine di famiglie del Vomero ci hanno scelto, con recensioni a 5 stelle" | Il numero non ha fonte; la media nota è 4,9 su 32 recensioni, non 5 | Togliere, oppure citare media, numero e data |
| 7 | "Vomero Alto e Belvedere, più vicine alla Floridiana e a San Martino" | In contrasto con la classificazione OMI (sezione 6) | Correggere |
| 8 | "Quali sono le zone migliori del Vomero?" | Giudizio senza fonte | Sostituire con la descrizione delle aree |
| 9 | "tra le zone più costose di Napoli dopo Posillipo e Chiaia mare" | Nessuna fonte | Togliere |
| 10 | "un immobile con carte in ordine si vende più rapidamente e con minor margine di trattativa" | Promessa implicita sui tempi | "Avere i documenti pronti aiuta a evitare sorprese in trattativa" |
| 11 | "un consulente ti risponde entro 24 ore" / "24 ore lavorative" | Due versioni diverse nella stessa pagina | Confermare, altrimenti togliere |
| 12 | "Verifica documentale gratuita" | Servizio da confermare | Confermare, altrimenti togliere |
| 13 | Programma Zero Vincoli 60 | Scade il 31 dicembre 2026, secondo il blog del sito | Togliere dalla landing, o confermare la proroga |
| 14 | "seguiti dallo stesso team" per immobiliare, mutuo e assicurazione | Confonde tre realtà distinte | FondoCasa Hub, WeUnit e Henia con ruoli separati |
| 15 | Domanda, investitori, affitti brevi, regole più stringenti | Nessuna fonte | Togliere |
| 16 | Trasporti: solo funicolari e bus | Manca la metropolitana | Aggiungere la linea 1 |
| 17 | "Confrontiamo il tuo immobile con le vendite comparabili effettive" | Va confermato il metodo | Confermare |

---

## 6. Territorio verificato

### Inquadramento
- Il Vomero è un quartiere di Napoli. Con l'Arenella forma la Municipalità 5. Fonte: [Comune di Napoli](https://www.comune.napoli.it/municipalita/municipalita-5/), pagina aggiornata il 18/11/2026.
- Confina con Arenella a nord, Soccavo e Fuorigrotta a ovest, Chiaia a sud, Montecalvario e Avvocata a est. Fonte: [Wikipedia, Vomero](https://it.wikipedia.org/wiki/Vomero).
- **La sede di via Pietro Mascagni è nel quartiere Vomero.** Fonte: [OpenStreetMap](https://www.openstreetmap.org), consultata il 3/12/2026.

### Aree indicate nel brief

| Area | Esiste? | Dove | Uso consigliato |
|---|---|---|---|
| Vanvitelli | Sì | Vomero. Stazione Vanvitelli, linea 1 | Sì |
| Via Scarlatti / via Luca Giordano | Sì | Vomero. Tratti pedonali. OMI B26 | Sì |
| San Martino | Sì | Vomero, confine est. OMI B26, insieme a Scarlatti e Giordano | Sì |
| Quattro Giornate | Sì | Vomero. Stazione Quattro Giornate. OMI B25 | Sì |
| Via Cilea | Sì | Vomero, prosecuzione di via Scarlatti. OMI B25 | Sì |
| Via Aniello Falcone | Sì | Vomero, fino al confine con Chiaia. Zona OMI **da verificare** sulla mappa | Sì, senza valori |
| Vomero Alto | Sì, ma non come quartiere | OMI C29: via Castellino, Parco Omodeo, via Fontana, via Cavallino, via Gigante, via San Domenico. Via Castellino e via Gigante risultano nel quartiere Arenella | Solo se spiegato bene |
| Vomero Centro | Nessuna fonte trovata | Modo di dire, non una zona definita | No |
| Arenella (Medaglie d'Oro, Rione Alto) | Sì | Altro quartiere, stessa Municipalità | Solo come zona vicina, con link alla landing Arenella |

Fonti: [OMI, Agenzia delle Entrate](https://www1.agenziaentrate.gov.it/servizi/Consultazione/ricerca.htm); Wikipedia: [via Scarlatti](https://it.wikipedia.org/wiki/Via_Alessandro_Scarlatti), [via Aniello Falcone](https://it.wikipedia.org/wiki/Via_Aniello_Falcone), [piazza Vanvitelli](https://it.wikipedia.org/wiki/Piazza_Vanvitelli), [Arenella](https://it.wikipedia.org/wiki/Arenella_(Napoli)); OpenStreetMap per i quartieri delle vie.

**Queste aree non dimostrano che l'agenzia vi lavori:** la copertura la conferma il titolare.

### Trasporti
- Metropolitana linea 1: Vanvitelli e Quattro Giornate.
- Funicolari: Centrale (piazza Fuga), Chiaia (via Cimarosa), Montesanto (Morghen).
- Fonte: pagine di Wikipedia indicate sopra. Le pagine ANM non si sono aperte (chiedono l'accesso): la conferma ufficiale resta da fare prima della pubblicazione.

### Valori OMI, 1° semestre 2026 — residenziale, stato conservativo normale

| Zona OMI | Abitazioni civili, vendita | Abitazioni economiche, vendita | Abitazioni signorili, vendita | Abitazioni civili, affitto al mese |
|---|---|---|---|---|
| **B26** San Martino, via Luca Giordano, via Scarlatti | 3.800–5.900 €/mq | 2.600–4.000 | 4.900–7.600 | 11,1–17,2 €/mq |
| **B25** Piazza Medaglie d'Oro, via Cilea, piazza Quattro Giornate | 3.000–4.600 €/mq | 2.000–3.100 | 3.500–5.300 | 9,5–14,5 €/mq |
| **C29** Vomero Alto, via Castellino, Parco Omodeo… | 2.950–4.500 €/mq | 1.950–3.000 | non presente | 9,4–14,2 €/mq |

**Fonte:** Agenzia delle Entrate, Banca dati delle quotazioni immobiliari, Napoli, 1° semestre 2026, consultata il 3/12/2026. Valori riferiti alla superficie lorda.

**Limiti da scrivere sempre accanto:** sono intervalli per zona e tipologia, non il prezzo di una casa. Piano, stato, affaccio, ascensore e documenti possono portare fuori dall'intervallo. La B25 comprende anche una parte dell'Arenella. Non sostituiscono una valutazione sull'immobile.

I valori per strada oggi pubblicati cadono dentro gli intervalli OMI della loro zona, ma questo non li documenta: restano da confermare.

---

## 7. Vincolo tecnico per la riscrittura
- `QuartiereLandingPage.jsx` è usato da tutte le otto landing. Modificarlo cambierebbe le altre sette, che sono fuori dal perimetro.
- **Proposta:** una pagina dedicata per il Vomero, con lo stesso modulo e gli stessi dati inviati. Dopo l'approvazione diventerà il modello per le altre.
- `src/pages/VomeroPage.jsx` è una vecchia pagina non più raggiungibile (`/vomero` reindirizza alla landing), ma contiene prezzi senza fonte e un'agenzia duplicata nei dati strutturati. Nessun effetto sul pubblico: se ne può proporre la rimozione a parte.

---

## 8. Informazioni mancanti — da chiedere al titolare

La colonna "Se non rispondi" dice cosa farò: nessuna lacuna sarà riempita con dati inventati.

### A. Servono per scrivere

| # | Domanda | Se non rispondi |
|---|---|---|
| 1 | **Prezzi per strada:** da quali vendite vengono i valori di Vanvitelli, Luca Giordano e Cilea? Servono periodo, numero di vendite e documento | Tolgo la tabella |
| 2 | **Valori OMI:** va bene pubblicare gli intervalli dell'Agenzia delle Entrate, con fonte e limiti? | Nessun prezzo nella pagina |
| 3 | **Aree seguite davvero:** Vanvitelli, Scarlatti/Giordano, San Martino, Quattro Giornate, Cilea, Aniello Falcone, Vomero Alto. Quali sì e quali no? | Descrivo le aree come territorio, senza dire che le copriamo tutte |
| 4 | **Cosa fate per chi vende:** foto professionali, planimetria, video, open house, portali, cartello, selezione degli acquirenti, resoconto delle visite. Cosa è compreso sempre? | Solo le nove fasi generali del brief |
| 5 | **Verifica dei documenti:** la fate sempre? È gratuita? Chi la svolge (interno, tecnico esterno)? | Tolgo "gratuita" e parlo di aiuto a raccogliere i documenti |
| 6 | **Valutazione:** è sempre gratuita? Con sopralluogo? In quanto tempo arriva? Come la calcolate? | "Valutazione gratuita", senza tempi né metodo |
| 7 | **Tempo di risposta:** 24 ore o 24 ore lavorative? È rispettato? | Tolgo l'indicazione |
| 8 | **Zero Vincoli 60:** continua dopo il 31 dicembre 2026? | Non lo cito |

### B. Migliorano la pagina, ma non la bloccano

| # | Domanda | Se non rispondi |
|---|---|---|
| 9 | **Persona di riferimento per il Vomero:** possiamo indicarla, con il suo consenso? | Cito solo il titolare |
| 10 | **Casi reali:** 1–3 vendite al Vomero, anonime, con documenti e tua autorizzazione (tipologia, area, difficoltà, cosa avete fatto, esito) | Nessun caso |
| 11 | **Recensioni Google:** possiamo scrivere media, numero e data? L'ultimo dato noto è 4,9 su 32 recensioni | Non le cito |
| 12 | **Foto vere:** sede, squadra, quartiere, con diritto d'uso | Uso le immagini già nel sito |
| 13 | **Domande dei clienti:** quali sono le tre domande o paure più frequenti di chi vende al Vomero? | Uso le otto domande del brief |
| 14 | **Orari e appuntamenti:** orari della sede, visita a domicilio, videochiamata | Solo indirizzo e telefono |

---

## 9. Dopo le risposte
1. Testo completo della nuova pagina, con l'H1 e le nove sezioni del brief.
2. Pagina dedicata, link ai servizi, domande leggibili nell'HTML, dati strutturati con l'entità esistente.
3. Prova in anteprima su computer e telefono, senza invii dal modulo.
4. `report/fase-2b-vomero-consegna.md` e PR "Fase 2B — Landing Agenzia Immobiliare Vomero", aperta e **non unita**.

**Confronto prima/dopo:** valori di partenza 7 clic, 285 impressioni e posizione 12,5 per la landing; per "agenzia immobiliare vomero", 38 impressioni e posizione 12,5 su tutto il sito. Va letto insieme alla home. Con numeri così piccoli servono almeno 4–8 settimane prima di parlare di tendenza.

## 10. Non fatto e non verificato
- Pagine ufficiali ANM: non accessibili.
- Zona OMI di via Aniello Falcone: da leggere sulla mappa.
- Volumi di ricerca: non disponibili in Search Console e non stimati.
- Dati per computer e telefono: Search Console mostra solo 66 impressioni su 285, troppo poche per un confronto.
- Nessun invio di prova dai moduli. Nessuna modifica a sito, Make, Brevo, Supabase, Google Ads, Analytics o Google Business Profile.
