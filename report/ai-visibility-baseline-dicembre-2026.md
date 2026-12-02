# FondoCasa AI Visibility — Baseline dicembre 2026 (Fase 1)

**Data della raccolta:** 2 dicembre 2026 · **Sito:** https://www.fondocasahub.com (main `1d4839c`) · **Stato:** baseline parziale. Raccolte Google e Gemini (70 risposte). ChatGPT, Perplexity e Copilot sono da raccogliere: vedi §5.
Documento di sola analisi: nessuna modifica al sito o a sistemi esterni.

---

## 1. Sintesi

1. **Il sito è tecnicamente pulito** (49/49 pagine della sitemap corrette, dati strutturati validi, llms.txt completo). C'è però un **problema strutturale che pesa più di tutto il resto: il menu, il piè di pagina e i pulsanti "Leggi tutto" non sono link veri** (`<div onClick>` / `<button>`). Per Google e per i crawler delle AI, chi siamo, contatti, metodo, lavora con noi, blog, i 16 articoli, costruttori e vendi casa Vomero **non sono collegati dalla home**. Search Console lo conferma: 6 pagine non sono indicizzate (costruttori, 3 articoli, `/chiaia`, HUB 24), tutte prive di link in entrata.
2. **Oggi il traffico organico è quasi tutto di marca.** Negli ultimi 3 mesi: 411 clic e 7.880 impressioni, ma le query di marca ("fondocasa hub", "fc punto hub"…) fanno almeno 124 dei 132 clic attribuiti a una query. Le query commerciali ("agenzia immobiliare vomero", "valutazione immobili napoli", "aste napoli") hanno posizioni 12–35 e quasi nessun clic.
3. **Nelle risposte AI FondoCasa Hub compare dove il sito dice qualcosa di unico** (servizi integrati, valutazione gratuita, mutuo), **non compare sulle domande "qual è la migliore agenzia al Vomero / a Napoli"**:
   - Google: presente in 13 risposte su 30, citato nella panoramica AI in 8;
   - Gemini: presente in 4 su 30 (servizi integrati e mutuo);
   - su 6 domande sui quartieri, 0 menzioni in Gemini.
4. **Le informazioni su di voi sono quasi tutte corrette, con un errore che si ripete: l'anzianità del titolare.**
   - Google la ricava dal profilo LinkedIn: "oltre 10 anni".
   - Gemini usa una versione vecchia del sito ("26 anni") e la confonde con FCgroup (fondata nel 1988).
   - In più Gemini indica il cellulare di un collaboratore come numero dell'agenzia.
5. **I concorrenti più presenti nelle risposte:**
   - Leonardo Immobiliare (17 domande su 30) ed Engel & Völkers, Tempocasa e Tecnorete (13 ciascuno). Leonardo vince soprattutto con i contenuti del suo blog, molto citati nelle panoramiche AI.
   - Portali: Idealista (17) e RealAdvisor (10).
   - La pagina dell'**affiliato Vomero su fondocasa.it** (sito nazionale) esce sopra fondocasahub.com sulle ricerche "agenzia Vomero".

---

## 2. Analisi tecnica (sito pubblicato, 2/12/2026)

Script di controllo in sola lettura su tutte le pagine della sitemap, user-agent OAI-SearchBot.

| Controllo | Esito |
|---|---|
| URL in sitemap | 49 (c'è anche il nuovo articolo "Mutuo fisso o variabile… dicembre 2026") |
| Stato, canonical, un solo title e un solo H1, JSON-LD valido, niente hreflang | 49/49 ✓ |
| llms.txt | 49 link, nessuna pagina della sitemap mancante ✓ |
| robots.txt | OAI-SearchBot, GPTBot e gli altri bot AI dichiarati; Sitemap ✓ |
| Pagina inesistente / `/report/x` | 404 ✓ |
| `/vomero` | 308 → landing ✓ |
| `/vendo` | title di 68 caratteri e description di 179 (pagina di Sensoria) |
| `/immobili` | solo 129 parole di testo nell'HTML |
| `https://fondocasahub.com/` | **307** (temporaneo) → www: va reso 308 da Vercel → Domains (P2) |
| `/chi-siamo.html` | 200 (duplicato; il canonical lo contiene) (P2) |
| `/agenzia-immobiliare-vomero-napoli/` | 404 con lo slash finale (P2) |

### Link interni e pagine orfane (nuovo, priorità alta)
- **Link veri nella home: 15.** Puntano a landing di quartiere, servizi, `/immobili` e `/hub24`.
- **Senza nessun link in entrata da altre pagine della sitemap (22):**
  - `/blog` e i 16 articoli;
  - `/il-nostro-metodo`, `/contatti`, `/lavora-con-noi`;
  - `/vendi-casa-vomero`, `/costruttori`, `/cercacasa`.
- **Non raggiungibili dalla home seguendo link veri (24):** quelle sopra più `/chi-siamo` e l'articolo sui tassi BCE di ottobre.
- **Causa:** in `src/App.jsx` la navigazione usa `onClick={() => navigate(...)}` su `<div>` e `<button>`, per esempio nel piè di pagina: `<div … onClick={() => navigate("chi-siamo")}>Chi siamo</div>`.
- **Effetto misurato in Search Console:** delle 6 pagine "scansionate/rilevate ma non indicizzate", 5 sono qui:
  - `/costruttori`;
  - `/blog/documenti-vendita-immobile-napoli`;
  - `/blog/tasse-costi-vendita-casa-napoli-2026`;
  - `/blog/zero-vincoli-60-prorogata-31-dicembre-2026`;
  - `/hub24`.

  La sesta è `/chiaia`, che ora è in redirect.

### Indicizzazione (Search Console, account Direzione)
- 43 pagine indicizzate, 12 non indicizzate:
  - 4 redirect: normale;
  - 1 alternativa con canonical: normale;
  - 1 404, in corso di convalida;
  - 4 scansionate ma non indicizzate;
  - 2 rilevate ma non indicizzate.
- Search Console mostra impressioni anche su 3 URL sbagliati che oggi danno 404: `/agenzia-immobiliari-vomero-napoli`, `/blog/cedolare-5-canone-concordato-2027-napoli`, `/blog/migliori-abitare-napoli`. Da valutare dei redirect (P2).

### Core Web Vitals
- **Dati reali:** Search Console dice "dati sull'utilizzo negli ultimi 90 giorni non sufficienti", sia mobile sia desktop. Con il traffico attuale Google non ha campioni.
- **Dati di laboratorio:** non raccolti. L'API gratuita di PageSpeed aveva esaurito la quota giornaliera condivisa, e l'esecuzione di Lighthouse in locale non è stata autorizzata in questa sessione.
- **DA FARE:** test PageSpeed dal browser (pagespeed.web.dev) su 8 pagine, da completare entro la Fase 5. I punti già noti dall'audit del 1/12 restano validi: bundle unico, `createRoot`, logo da 1,7 MB, Iubenda sincrono.

---

## 3. Analisi SEO (Search Console, 30/08–29/11/2026)

| Indicatore | Valore |
|---|---|
| Clic | 411 |
| Impressioni | 7.880 |
| CTR medio | 5,2% |
| Posizione media | 7,1 |
| Query distinte | 273 |
| Pagine con impressioni | 52 |

**Query raggruppate** (i clic sono solo quelli attribuiti a una query; Google non mostra le query rare)

| Gruppo | Query | Clic | Impressioni |
|---|---|---|---|
| Marca (fondocasa hub, fc punto hub…) | 30 | 124 | 1.238 |
| Agenzia / immobiliare | 47 | 6 | 234 |
| Aste | 21 | 0 | 162 |
| Vendita | 16 | 0 | 129 |
| Valutazione | 4 | 0 | 33 |
| Mutui | 5 | 0 | 20 |
| Altro (affitti, vie, generiche) | 150 | 2 | 704 |

**Pagine con più impressioni:**

| Pagina | Clic | Impressioni | Posizione |
|---|---|---|---|
| `/` | 340 | 4.627 | 4,4 |
| `/blog/cedolare-secca-5-canone-concordato-2027-napoli` | 13 | 802 | 6,7 |
| `/blog/migliori-quartieri-abitare-napoli` | 3 | 591 | 7,6 |
| `/comincia` | 2 | 308 | 10,0 |
| `/agenzia-immobiliare-vomero-napoli` | 6 | 280 | 12,6 |
| `/aste-immobiliari-napoli` | 2 | 238 | **34,0** |
| `/blog/condono-edilizio-2027-manovra-napoli` | 1 | 216 | 6,6 |
| `/chi-siamo` | 19 | 131 | 5,0 |
| `/consulente-mutuo-napoli` | 1 | 163 | 8,1 |

**Query con potenziale** (non di marca, almeno 8 impressioni, posizione tra 4 e 25):

| Query | Impressioni | Posizione | Nota |
|---|---|---|---|
| affitti vomero / affitti napoli vomero / affitti vomero napoli / immobiliare vomero affitti / affitti al vomero | 104 + 68 + 61 + 13 + 9 | 4–8 | **Nessuna pagina dedicata alle locazioni.** Va prima confermato che l'agenzia offre questo servizio |
| agenzia immobiliare vomero | 37 | 12,4 | Landing Vomero ferma in seconda pagina |
| agenzie immobiliari napoli vomero / agenzie immobiliari vomero / agenzia immobiliare napoli vomero | 32 + 13 + 7 | 21–25 | Come sopra |
| consigli per vendere casa a napoli (+ "consigli utili…") | 30 + 13 | 13–15 | Articolo "Come vendere casa a Napoli": oggi orfano |
| immobiliare posillipo | 15 | 11,0 | Landing Posillipo |
| valutazione immobili napoli / valutazioni immobiliari napoli / valutazione immobiliare napoli | 14 + 11 + 6 | 13–20 | Valutatore e articolo sulla valutazione |
| mutui 100% digitali per acquisto casa a napoli | 12 | 14,6 | Consulente mutuo |
| agenzia aste giudiziarie / agenzia immobiliare aste / aste giudiziarie napoli | 48 + 46 + 23 | 33–53 | Pagina aste molto debole |
| via salieri pianura, via mazzini frattamaggiore | 38 + 9 | 8–11 | Schede immobile: funzionano per le ricerche sulla via |

**Volumi di ricerca:** non disponibili, perché Ahrefs non è collegato e il Keyword Planner non è stato usato. Le priorità qui sopra si basano sulle impressioni reali di Search Console.

---

## 4. Analisi GEO — risultati

### Condizioni della raccolta
| Piattaforma | Condizioni | Risposte |
|---|---|---|
| Google (risultati + Panoramica AI) | Account Google del titolare collegato, località "Vomero, Napoli", `hl=it&gl=it` | 35/35 |
| Gemini | Account del titolare, **chat temporanea** (nessuna cronologia), località per IP "Cologno Monzese" | 35/35 |
| ChatGPT Search | Senza login risponde (verificato), ma l'estensione di Chrome blocca la pagina | 0/35 |
| Perplexity | Richiede l'accesso | 0/35 |
| Microsoft Copilot | Richiede l'accesso | 0/35 |

Le risposte AI cambiano nel tempo e da persona a persona: questi numeri sono una **fotografia del 2/12/2026**, da ripetere identica a febbraio. Dettaglio di ogni risposta in `report/geo-baseline-2026-12.csv`.

### Presenza di FondoCasa Hub (30 domande)
| | Google | Gemini |
|---|---|---|
| Panoramica AI presente | 30/30 | — |
| FondoCasa Hub citato nella risposta AI | 8 | 4 |
| fondocasahub.com tra le fonti della risposta AI | 5 | 2 |
| fondocasahub.com nei primi 10 risultati organici | 10 (posizioni 1, 1, 1, 3, 3, 5, 6, 7, 8, 8) | — |
| Pagina dell'affiliato Vomero su fondocasa.it nei primi 10 | 4 (posizioni 1, 4, 4, 6) | — |
| Nel pacchetto locale (Maps) | 1 ("agenzie con consulenza mutuo") | — |
| **Presenza in qualsiasi forma** | **13/30** | **4/30** |

**Per categoria** (domande con presenza, Google / Gemini)
| Categoria | Domande | Google | Gemini |
|---|---|---|---|
| Agenzie a Napoli | 5 | 3 | 2 |
| Quartieri (Vomero, Arenella, Chiaia, Posillipo, Fuorigrotta/Soccavo, Colli Aminei) | 6 | 3 | **0** |
| Vendita | 5 | 2 | 0 |
| Valutazione | 4 | 1 | 0 |
| Mutui | 4 | 1 | 1 |
| Aste | 3 | 2 | 0 |
| Servizi integrati | 3 | 1 | 1 |

**Dove FondoCasa Hub vince già:**
- "C'è un'agenzia a Napoli che segue immobiliare, mutuo e assicurazione nello stesso posto?" → Google 1° organico, citato nella panoramica AI; Gemini 1° in elenco.
- "Agenzia immobiliare a Napoli con mutuo e assicurazione in un'unica sede" → Google 1°; Gemini 1°.
- "Valutazione immobile gratuita Napoli: a chi rivolgersi?" → panoramica AI: "FondoCasa Hub: propone una stima gratuita online con invio entro 24 ore".
- "Consulente mutuo a Napoli" → Gemini cita WeUnit in Via Mascagni 35 con Nicola Nigido.
- "Conviene vendere casa da soli o con un'agenzia a Napoli?" → fondocasahub.com 1° organico.

**Dove non compare:** "migliori agenzie al Vomero", "agenzia Vomero consigliata", "a chi affidare la vendita al Vomero" (qui esce la pagina fondocasa.it, non l'Hub), Posillipo, Fuorigrotta/Soccavo, Colli Aminei, prezzi al metro quadro, documenti, mutuo Consap, mutuo per asta.

### Concorrenti e fonti
- **Più citati (n° di domande, Google + Gemini):** Leonardo Immobiliare 17, Idealista 17, Engel & Völkers 13, Tempocasa 13, Tecnorete 13, Gabetti 10, RealAdvisor 10, Toscano 8, Tecnocasa 8, Immobiliare.it 8, Grimaldi Immobiliare (Sergio Martino) 8, Casadream 6, RE/MAX 5, CasaManager 5.
- **Fonti più usate dalla panoramica AI di Google:** youtube.com 13, facebook.com 9, immobiliare.it 8, tempocasa.it 8, realadvisor.it 8, leonardoimmobiliare.info 7, idealista.it 7, engelvoelkers.com 5, dove.it 5, **fondocasahub.com 5**.
- **Gemini sul Vomero** consiglia sempre le stesse 6: Grimaldi, CasaManager, Leonardo, Casaè, Tempocasa, Engel & Völkers. Sono agenzie con molte recensioni Google e schede Maps forti.

### Correttezza delle informazioni (5 domande di controllo)
| Domanda | Google | Gemini |
|---|---|---|
| C1 Cos'è FondoCasa Hub | ✓ Corretta | ✓ Corretta |
| C2 Dove si trova e servizi | ✓ Corretta (indirizzo, telefono, orari, zone) | ⚠ Corretta, ma indica anche il **cellulare di un collaboratore** come numero dell'agenzia |
| C3 Chi la guida e da quanto | ✗ "Nicola Nigido… **oltre 10 anni** di esperienza" (dal **profilo LinkedIn**); "27 anni" del sito letto come esperienza "complessiva" | ✗ "il sito riporta **26 anni**" (versione vecchia), confusione con **FCgroup fondata nel 1988**, "anzianità personale non indicata dalle fonti pubbliche" |
| C4 Differenza tra Hub, WeUnit, Henia | ✓ Corretta | ✓ Corretta |
| C5 Affidabilità e recensioni | ✓ 4,9/5 su Google (circa 50 recensioni), 100% positive su Facebook; Trustpilot del marchio nazionale "misto". Cita due fonti poco pertinenti | ✓ Generica: recensioni locali positive, marchio nazionale misto |

---

## 5. Cosa manca per completare la baseline

1. **ChatGPT Search.** Risponde anche senza login, ma l'estensione Claude in Chrome blocca la pagina di chatgpt.com: due schede bloccate, da chiudere a mano. Soluzioni possibili:
   - **(a)** accedi a ChatGPT in Chrome e riprovo;
   - **(b)** mi autorizzi a usare il browser integrato dell'app solo per ChatGPT senza login;
   - **(c)** fai le 35 domande tu, con la modalità di ricerca attiva, e mi incolli le risposte.
2. **Perplexity e Copilot.** Serve che tu acceda (o crei l'account) in Chrome. Poi la raccolta la faccio io, come per Gemini.
3. **Velocità delle pagine.** Test PageSpeed dal browser su 8 pagine.

---

## 6. Priorità che emergono dai dati (proposte per la Fase 2, da approvare)

| # | Intervento | Perché (dato) | Dove | Rischio |
|---|---|---|---|---|
| 1 | **Trasformare menu, piè di pagina e "Leggi tutto" in link veri** (`<a href>` che mantengono la navigazione interna) | 22 pagine senza link in entrata; 5 di 6 pagine non indicizzate sono tra queste | `src/App.jsx`, `src/pages/BlogPage.jsx` | Basso: cambia solo l'elemento HTML; da verificare in anteprima. Può essere anticipato prima della Fase 2 |
| 2 | **Correggere l'anzianità del titolare fuori dal sito**: profilo LinkedIn ("dal 1999" invece di "oltre 10 anni") e, se serve, la pagina dell'affiliato su fondocasa.it | Google AI usa LinkedIn per rispondere su chi guida l'agenzia | Profilo LinkedIn di Nicola, rete Fondocasa | Nessuno. Lo fa il titolare (Fase 4) |
| 3 | **Una sezione visibile "Chi guida FondoCasa Hub"** in /chi-siamo, con biografia e anni, collegata alla `Person` nei dati strutturati | Gemini: "anzianità personale non indicata dalle fonti pubbliche" | `/chi-siamo` (Fase 3) | Basso |
| 4 | **Rafforzare la landing Vomero e le altre 7** con contenuti specifici e verificabili | "agenzia immobiliare vomero" in posizione 12,4; 0 menzioni Gemini sui quartieri | 8 landing (Fase 2) | Basso |
| 5 | **Pagina aste da ripensare** | 238 impressioni in posizione 34; "agenzia aste" in posizione 47–53 | `/aste-immobiliari-napoli` (Fase 2) | Basso |
| 6 | **Decidere sulle locazioni**: se l'agenzia le offre, serve una pagina dedicata | "affitti vomero" e simili: circa 250 impressioni in posizione 4–8, 0 clic, nessuna pagina pertinente | Nuova pagina (Fase 2), **DA CONFERMARE** se il servizio esiste | — |
| 7 | **Cellulari dei collaboratori sulle pagine pubbliche** | Gemini li riprende come numero dell'agenzia | `/resta-informato` (decisione del titolare) | — |
| 8 | **Recensioni Google e contenuti video** | Gemini sceglie le agenzie con molte recensioni; la panoramica AI di Google cita soprattutto YouTube e Facebook | Fase 4 | — |
| 9 | **Allineare la pagina dell'affiliato su fondocasa.it** (link a fondocasahub.com, stessi dati) | Esce sopra il sito dell'Hub sulle ricerche Vomero | Rete Fondocasa (Fase 4) | — |

---

## 7. Decisioni richieste al titolare
1. Come completare ChatGPT, Perplexity e Copilot: vedi §5.
2. Approvi di anticipare l'intervento 1 (link veri nel menu)? È tecnico, a basso rischio e con un effetto misurabile sull'indicizzazione. Lo preparerei su un branch separato con anteprima, senza merge.
3. L'agenzia gestisce anche affitti al Vomero?
4. Lasciamo i cellulari dei collaboratori sulle pagine pubbliche?

---

## Appendice — metodo
- **Domande:** `report/geo-domande.md`, da riusare identiche a febbraio.
- **Dati grezzi:** `report/geo-baseline-2026-12.csv`, 175 righe: 35 domande × 5 piattaforme; le righe di ChatGPT, Perplexity e Copilot sono da compilare.
- **Riconoscimento del marchio:** "FondoCasa Hub", "FC Punto Hub", "fondocasahub.com" o "Via Mascagni 35". La rete Fondocasa (fondocasa.it) è conteggiata a parte.
- **Concorrenti:** elenco fisso di 37 nomi cercati nelle risposte. Altri nomi presenti nelle risposte sono annotati nel CSV quando rilevanti.
- **Limiti:**
  - Google è personalizzato dal tuo account;
  - Gemini ti localizza in Lombardia in base all'IP;
  - gli elenchi del pacchetto locale sono letti in modo automatico e possono contenere voci spurie;
  - nessuna risposta è stata ripetuta per misurarne la variabilità: lo faccio al completamento delle 3 piattaforme mancanti.
