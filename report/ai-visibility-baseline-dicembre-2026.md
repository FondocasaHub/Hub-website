# FondoCasa AI Visibility — Baseline dicembre 2026 (Fase 1)

**Raccolta:** 2 dicembre 2026 · **Sito:** https://www.fondocasahub.com (main `1d4839c`) · **Consegna:** entro il 7/12/2026
**Stato:** Google e Gemini completi (sessione pubblica, testo integrale). ChatGPT, Perplexity e Copilot vanno raccolti dal titolare con i suoi account (§6).
Documento di sola analisi: nessuna modifica al sito, a `main`, a Make, Brevo, Supabase o all'Area Agenti. Per la SEO è stata usata solo Google Search Console, in sola lettura.

---

## 1. Fotografia in 8 punti

1. **Il sito è tecnicamente pulito**: 49/49 pagine della sitemap corrette, dati strutturati validi, llms.txt completo, accessibilità 90–96, "Navigazione agentica" 3/3 su PageSpeed.
2. **Il problema strutturale più importante: il menu, il piè di pagina e i pulsanti "Leggi tutto" non sono link veri.** 22 pagine (blog e 16 articoli, chi siamo, contatti, metodo, costruttori…) non ricevono link da altre pagine nell'HTML che leggono Google e i crawler AI. 5 delle 6 pagine che Google non indicizza sono proprio queste.
3. **Il punteggio SEO di PageSpeed è 92 su tutte le pagine per una sola riga di robots.txt** (`LLM: https://www.fondocasahub.com/llms.txt`, direttiva non standard).
4. **Velocità:** da computer 86–98, da mobile più lenta su home (71), landing Vomero (64), Zero Vincoli 60 (67; l'elemento principale compare dopo 14,6 s) e /immobili (75). I dati reali di velocità sono insufficienti per il traffico attuale.
5. **Google oggi vi trova quasi solo per nome.** Negli ultimi 3 mesi:

   | Query | Clic | Posizione media |
   |---|---|---|
   | Di marca | 125 | 4,3 |
   | Commerciali | 6 | 16,6 |
   | Informative | 1 | 9,9 |

6. **Visibilità nelle AI (sessione pubblica, 30 domande):** FondoCasa Hub compare in **9/30 risposte Google** (citato nella panoramica AI in 6) e in **6/30 risposte Gemini**. Vincete su "immobiliare + mutuo + assicurazione nello stesso posto", valutazione gratuita, consulenza mutuo e aste. **Siete assenti sulle domande "migliore agenzia al Vomero / a Napoli"** e su quasi tutti i quartieri.
7. **I concorrenti più presenti:**
   - agenzie: Leonardo Immobiliare, Tempocasa, Tecnocasa/Tecnorete, Engel & Völkers, Gabetti, Grimaldi (Sergio Martino), CasaManager, Casaè;
   - portali: Idealista e Immobiliare.it.

   Le AI scelgono le agenzie con **molte recensioni Google** e quelle con **contenuti propri** (il blog di Leonardo Immobiliare è la fonte più citata tra le agenzie).
8. **Informazioni su di voi:** corrette su sede, servizi, zone, WeUnit/Henia e recensioni. **Errata o incerta l'anzianità del titolare**:
   - Gemini dice "26 anni", la confonde con FCgroup (1988) e scrive che la data di inizio di Nicola Nigido "non è indicata dalle fonti pubbliche";
   - Google ora riporta "dal 1999 (circa 27 anni)", ma mescola un "26 anni" vecchio e dati di LinkedIn.

---

## 2. Analisi tecnica (sito pubblicato, 2/12/2026)

| Controllo | Esito |
|---|---|
| URL in sitemap | 49 (c'è anche il nuovo articolo "Mutuo fisso o variabile… dicembre 2026") |
| Stato 200, canonical uguale all'URL, un solo title e H1, JSON-LD valido, niente hreflang | 49/49 ✓ |
| llms.txt | 49 link, nessuna pagina della sitemap mancante ✓ |
| robots.txt | OAI-SearchBot, GPTBot e altri bot AI dichiarati ✓ — **riga 38 `LLM:` non valida** (Lighthouse: "Unknown directive") |
| 404 / redirect `/vomero` | 404 ✓ / 308 ✓ |
| `https://fondocasahub.com/` → www | **307** (temporaneo): da rendere 308 da Vercel → Domains |
| `/chi-siamo.html` | 200 (duplicato; il canonical lo contiene) |
| `/agenzia-immobiliare-vomero-napoli/` | 404 con lo slash finale |
| `/vendo` | title di 68 caratteri e description di 179 (pagina di Sensoria) |
| `/immobili` | solo 129 parole di testo nell'HTML |

### Link interni (priorità alta)
- **Link veri nella home: 15** (landing di quartiere, servizi, `/immobili`, `/hub24`).
- **Pagine senza link in entrata da altre pagine della sitemap (22):** `/blog` e i 16 articoli, `/il-nostro-metodo`, `/contatti`, `/lavora-con-noi`, `/vendi-casa-vomero`, `/costruttori`, `/cercacasa`.
- **Causa:** in `src/App.jsx` la navigazione usa `onClick={() => navigate(...)}` su `<div>` e `<button>`.
- **Conferma da Search Console:** sono "scansionate o rilevate ma non indicizzate" `/costruttori`, `/blog/documenti-vendita-immobile-napoli`, `/blog/tasse-costi-vendita-casa-napoli-2026`, `/blog/zero-vincoli-60-prorogata-31-dicembre-2026` e `/hub24`.

### Indicizzazione (Search Console)
- **43 pagine indicizzate, 12 no:**
  - 4 redirect;
  - 1 alternativa con canonical;
  - 1 404;
  - 4 scansionate ma non indicizzate;
  - 2 rilevate ma non indicizzate.
- **URL sbagliati che ricevono impressioni** (oggi danno 404): `/agenzia-immobiliari-vomero-napoli`, `/blog/cedolare-5-canone-concordato-2027-napoli`, `/blog/migliori-abitare-napoli`.

### PageSpeed (laboratorio, 2/12/2026)
| Pagina | Mobile: prestazioni · LCP | Desktop: prestazioni · LCP | Accessibilità | SEO |
|---|---|---|---|---|
| `/` | **71** · 6,7 s | 96 · 1,4 s | 95 | 92 |
| `/agenzia-immobiliare-vomero-napoli` | **64** · 6,0 s | 98 · 0,9 s | 94 | 92 |
| `/valuta-il-tuo-immobile` | 88 · 2,3 s | 91 · 1,3 s | 96 / 90 | 92 |
| `/consulente-mutuo-napoli` | 92 · 2,3 s | 97 · 1,2 s | 96 | 92 |
| `/zero-vincoli-60` | **67** · **14,6 s** | 86 · 2,6 s | 96 | 92 |
| `/blog/come-vendere-casa-napoli-guida-completa` | 94 · 2,3 s | 97 · 1,2 s | 96 | 92 |
| `/chi-siamo` | 91 · 2,4 s | 95 · 1,4 s | 94 | 92 |
| `/immobili` | 75 · 5,6 s | 94 · 1,5 s | 96 | 92 |

- **Problemi ricorrenti:**
  - risorse che bloccano il rendering;
  - cache poco efficiente;
  - caricamento delle immagini;
  - JavaScript inutilizzato;
  - su `/consulente-mutuo-napoli`, contrasto dei colori insufficiente.
- Il layout non salta (CLS 0–0,046).
- Dati reali (CrUX): assenti per tutte le pagine.

---

## 3. Analisi SEO — Google Search Console (30/08–29/11/2026, sola lettura)

**Totali:** 411 clic · 7.880 impressioni · CTR 5,2% · posizione media 7,1 · 273 query · 52 pagine.

### Query divise per tipo
| Tipo | Query | Clic | Impressioni | Posizione media (ponderata) |
|---|---|---|---|---|
| **Di marca** (fondocasa hub, fc punto hub, "hub immobiliare"…) | 52 | 125 | 1.406 | 4,3 |
| **Commerciali** (agenzia, vendita, affitti, aste, valutazione, mutuo) | 153 | 6 | 936 | 16,6 |
| **Informative** (consigli, condono, cedolare, quartieri, documenti, prezzi) | 68 | 1 | 178 | 9,9 |

I clic attribuiti alle query sono 132 su 411: gli altri sono di query rare, che Google non mostra.

**Commerciali con più impressioni:**

| Query | Impressioni | Posizione |
|---|---|---|
| affitti vomero (+ "affitti napoli vomero", "affitti vomero napoli") | 104 + 68 + 61 | 5,5–7,9 |
| agenzia aste giudiziarie / agenzia immobiliare aste | 48 / 46 | 53 / 47 |
| agenzia immobiliare vomero | 37 | 12,4 |
| casa vendita vomero napoli | 34 | 3,1 |
| agenzie immobiliari napoli vomero | 32 | 24,8 |
| aste giudiziarie napoli | 23 | 33,3 |

**Informative con più impressioni:**

| Query | Impressioni | Posizione |
|---|---|---|
| consigli per vendere casa a napoli (+ "consigli utili…") | 30 + 13 | 12,8 / 15,1 |
| condono edilizio 2027 campania | 16 | 5,6 |
| migliori quartieri di napoli dove vivere | 7 | 9,4 |

**Pagine con più impressioni:**

| Pagina | Clic | Impressioni | Posizione |
|---|---|---|---|
| `/` | 340 | 4.627 | 4,4 |
| `/blog/cedolare-secca-5-canone-concordato-2027-napoli` | 13 | 802 | 6,7 |
| `/blog/migliori-quartieri-abitare-napoli` | 3 | 591 | 7,6 |
| `/comincia` | 2 | 308 | 10,0 |
| `/agenzia-immobiliare-vomero-napoli` | 6 | 280 | 12,6 |
| `/aste-immobiliari-napoli` | 2 | 238 | 34,0 |
| `/blog/condono-edilizio-2027-manovra-napoli` | 1 | 216 | 6,6 |
| `/consulente-mutuo-napoli` | 1 | 163 | 8,1 |
| `/chi-siamo` | 19 | 131 | 5,0 |

Il rapporto "AI generativa" di Search Console per ora riporta gli stessi totali del rapporto generale: le impressioni nelle panoramiche AI non sono ancora separabili.

---

## 4. Analisi GEO — risultati

### Condizioni
| Piattaforma | Sessione | Risposte | Note |
|---|---|---|---|
| Google (risultati + panoramica AI) | **Pubblica, senza login** (browser integrato), `hl=it&gl=it` | 35/35, testo integrale | Località da IP (Lombardia) |
| Gemini | **Pubblica, senza login** | 35/35, testo integrale | Località da IP (Lombardia) |
| Google / Gemini con account del titolare | Prima raccolta, solo per confronto | 35 + 35, sintesi | Google localizzato al Vomero; Gemini in chat temporanea |
| ChatGPT Search | DA FARE dal titolare | 0/35 | chatgpt.com blocca la lettura automatica |
| Perplexity | DA FARE dal titolare | 0/35 | Richiede l'accesso |
| Microsoft Copilot | DA FARE dal titolare | 0/35 | Richiede l'accesso |

- **Testo integrale di ogni risposta:** `report/geo-risposte-integrali-2026-12.md`.
- **Dati grezzi:** `report/dati-geo/`.
- **Tabella:** `report/geo-baseline-2026-12.csv` (245 righe).

### Presenza di FondoCasa Hub (30 domande)
| | Google pubblico | Gemini pubblico | Google con account | Gemini con account |
|---|---|---|---|---|
| **Presenza in qualsiasi forma** | **9/30** | **6/30** | 13/30 | 4/30 |
| Citato nel testo della risposta AI | 6 | 6 | 8 | 4 |
| fondocasahub.com nei primi 10 risultati | 7 (posizioni 1, 1, 1, 2, 3, 5, 10) | — | 10 | — |
| Pagina dell'affiliato su fondocasa.it nei primi 10 | 2 (posizione 8) | — | 4 | — |

Con il tuo account Google mostra di più il sito: la differenza 13 contro 9 misura la personalizzazione. **Il dato di riferimento è quello pubblico.**

**Per categoria (sessione pubblica, Google / Gemini):**

| Categoria | Domande | Google | Gemini |
|---|---|---|---|
| Agenzie a Napoli | 5 | 2 | 1 |
| Quartieri | 6 | 1 | **0** |
| Vendita | 5 | 1 | 1 |
| Valutazione | 4 | 1 | 1 |
| Mutui | 4 | 1 | 1 |
| Aste | 3 | 1 | 1 |
| Servizi integrati | 3 | 2 | 1 |

**Dove FondoCasa Hub compare:**

| Domanda | Google | Gemini |
|---|---|---|
| 5. Immobiliare, mutuo e assicurazione nello stesso posto | ✓ 1° organico, panoramica AI | ✓ |
| 29. Agenzia con mutuo e assicurazione in un'unica sede | ✓ 1°, panoramica AI | ✓ |
| 18. Valutazione gratuita Napoli | ✓ 2°, panoramica AI | ✓ |
| 21. Consulente mutuo | ✓ panoramica AI (WeUnit) | ✓ |
| 26. Assistenza per un'asta a Napoli | ✓ 5°, panoramica AI | ✓ |
| 28. Vendere e ricomprare a Napoli | ✓ panoramica AI | — |
| 13. A chi affidare la vendita al Vomero | — (fondocasa.it 8°) | ✓ |
| 3. Come scegliere un'agenzia | ✓ 3° organico | — |
| 15. Vendere da soli o con agenzia | ✓ 1° organico | — |
| 9. Posillipo | ✓ 10° organico | — |

**Dove non compare (né su Google né su Gemini):**
- 1, 2, 6, 7, 8 (agenzie consigliate a Napoli e al Vomero);
- 10, 11 (Fuorigrotta/Soccavo, Colli Aminei);
- 12, 14, 16 (vendere in fretta, costi, documenti);
- 17, 19, 20 (quanto vale, prezzi al metro quadro, come funziona la valutazione);
- 22, 23, 24 (Consap, mediatore o banca, vendere con il mutuo);
- 25, 27 (comprare all'asta, mutuo per l'asta);
- 30 (cantieri).

### Concorrenti citati dalle AI (sessione pubblica, n° di domande su 30)
| Concorrente | Google | Gemini | Note |
|---|---|---|---|
| Leonardo Immobiliare | 12 | 10 | Il suo blog è tra le fonti più usate per vendita, documenti, valutazione |
| Tempocasa | 10 | 11 | Più sedi; schede Maps con molte recensioni |
| Idealista / Immobiliare.it (portali) | 9 / 9 | 14 / 13 | Fonti per prezzi e valutazioni |
| Tecnocasa / Tecnorete | 7 / 8 | 10 / 5 | Capillari nei quartieri |
| Engel & Völkers | 5 | 10 | Consigliata per il pregio (Chiaia, Posillipo) |
| Grimaldi Immobiliare (Sergio Martino) | 6 | 7 | Google: "attiva dal 1999… recensioni che ne lodano competenza" |
| Gabetti | 3 | 10 | |
| CasaManager | 5 | 6 | Vomero, Via Cilea |
| Toscano | 5 | 7 | |
| Casaè | 2 | 8 | Vomero / Rione Alto |
| RealAdvisor (portale di valutazioni) | 6 | 7 | |
| RE/MAX | — | 5 | |
| Euroansa / Credipass (mutui) | 3 / — | — | Su "consulente mutuo" |

**Agenzie consigliate per il Vomero:**
- **Google, panoramica AI pubblica:** Tempocasa Vomero, Centro-Casa Falchi, Tecnorete Vomero-Arenella, Erre Emme (Via Mascagni 7), CasaManager, Casadream, Mario Minucci, Nidum. Spesso con il punteggio e il numero di recensioni (es. "5/5, 52 recensioni").
- **Gemini, sessione pubblica:** Leonardo Immobiliare, CasaManager, Grimaldi, Engel & Völkers, Casaè, Gabetti, Tempocasa, Toscano.

### Fonti usate dalle AI
- **Panoramica AI di Google (domini nel testo della risposta):** immobiliare.it 9, realadvisor.it 4, toscano.it 3, dove.it 3, **fondocasahub.com 3**, agenziaentrate.gov.it 2, mutuionline.it 2, astegiudiziarie.it 2.
- **Risultati organici più frequenti:** idealista.it, leonardoimmobiliare.info, casa.it, paginegialle.it, engelvoelkers.com, realadvisor.it, immobiliare.it.
- **Prima raccolta con account:** la panoramica AI citava molto youtube.com (13) e facebook.com (9).
- **Gemini senza login:** non mostra link alle fonti nel testo.

### Correttezza delle informazioni aziendali (5 domande di controllo)
| Domanda | Google pubblico | Gemini pubblico |
|---|---|---|
| C1 Cos'è FondoCasa Hub | ✓ Centro multiservizi affiliato alla rete Fondocasa, Via Mascagni 35, gestito da FC Punto Hub Srl; WeUnit, Henia, Divisione Cantieri | ✓ Stessi contenuti; cita Zero Vincoli 60 e Ristruttura e Rivendi |
| C2 Dove e quali servizi | ✓ Indirizzo, 8 zone, servizi, telefono, orari | ✓ Corretta; **include "gestione degli affitti"** (DA CONFERMARE se il servizio esiste) |
| C3 Chi guida e da quanto | ⚠ "Nicola Nigido, CEO e Store Manager… **dal 1999 (circa 27 anni)**" ✓, ma anche "esperienza complessiva… circa **26 anni**" (vecchio) e date da LinkedIn (apertura novembre 2025) | ✗ "**26 anni**" e "sede al Vomero attiva da 27 anni"; confonde con **FCgroup fondata nel 1988**; "non è indicata la data di inizio carriera di Nicola Nigido" |
| C4 Differenza Hub / WeUnit / Henia | ✓ Hub immobiliare, WeUnit mediazione creditizia OAM, Henia broker RUI/IVASS | ✓ Corretta; parla di "ecosistema FCgroup Holding" |
| C5 Affidabilità e recensioni | ✓ 4,9/5 su 50 recensioni Google, Facebook 100% (6 recensioni); distingue il network su Trustpilot | ✓ 4,9/5 su Google; distingue il franchising nazionale (Trustpilot "nella media") |

**Errori da correggere alla fonte:**
1. L'anzianità del titolare: pagina "chi siamo" con una biografia visibile, profilo LinkedIn e versione vecchia ancora in cache.
2. La confusione con la data di fondazione di FCgroup.
3. Gli affitti, citati come servizio: da confermare o smentire.

---

## 5. Priorità concrete per la Fase 2 (da approvare)

| # | Intervento | Dato che lo giustifica | Dove | Rischio |
|---|---|---|---|---|
| 1 | **Menu, piè di pagina e "Leggi tutto" come link veri** (`<a href>` che mantengono la navigazione interna) | 22 pagine senza link in entrata; 5 delle 6 non indicizzate sono tra queste | `src/App.jsx`, `src/pages/BlogPage.jsx` | Basso, verificabile in anteprima |
| 2 | **Riga `LLM:` di robots.txt trasformata in commento** | SEO 92 su tutte le pagine per questo solo motivo | `public/robots.txt` | Nullo |
| 3 | **Sezione visibile "Chi guida FondoCasa Hub"** in `/chi-siamo` (biografia, "nel settore dal 1999"), collegata alla `Person` dei dati strutturati | Gemini: "data di inizio non indicata"; confusione con FCgroup 1988 | `/chi-siamo` | Basso |
| 4 | **Profilo LinkedIn del titolare aggiornato** ("dal 1999") | Google usa LinkedIn per rispondere su chi guida l'agenzia | A cura del titolare | Nessuno |
| 5 | **Landing Vomero e altre 7 rafforzate** con contenuti specifici e verificabili (micro-zone, servizi, casi anonimi, FAQ reali) | Quartieri: 1/6 Google, 0/6 Gemini; "agenzia immobiliare vomero" in posizione 12,4 | 8 landing | Basso |
| 6 | **Pagina aste ripensata** (servizio, procedura, Tribunale di Napoli, mutuo per l'asta) | 238 impressioni in posizione 34; "agenzia aste" in posizione 47–53 | `/aste-immobiliari-napoli` | Basso |
| 7 | **Locazioni: decidere** se esiste il servizio. Se sì, serve una pagina dedicata | "affitti vomero" e simili: circa 250 impressioni in posizione 5–8, 0 clic | Nuova pagina — **DA CONFERMARE** | — |
| 8 | **Contenuti che rispondono alle domande dove vincono i concorrenti**: vendere in fretta, costi, documenti, prezzi al metro quadro, Consap, vendere con il mutuo | Leonardo Immobiliare vince con il blog su queste domande | Blog (10 bozze già previste in Fase 2) | Basso |
| 9 | **Recensioni Google** (procedura autentica) e scheda Maps | Le AI scelgono le agenzie con molte recensioni | Fase 4 | — |
| 10 | **Velocità mobile** di home, landing Vomero, Zero Vincoli 60 (immagine principale), /immobili | LCP 6–14,6 s su mobile | Fase 5 (P2) | Medio |
| 11 | **Pagina dell'affiliato su fondocasa.it** allineata e collegata a fondocasahub.com | Esce sopra l'Hub su alcune ricerche Vomero | Rete Fondocasa (Fase 4) | — |
| 12 | **Cellulari dei collaboratori sulle pagine pubbliche**: decidere | Nella prima raccolta Gemini li indicava come numero dell'agenzia | `/resta-informato` | — |

---

## 6. Cosa manca per completare la baseline
- **ChatGPT, Perplexity, Copilot:** 35 domande ciascuno, raccolte dal titolare con i suoi account. Procedura in `output/2026-12-ai-visibility-90-giorni/test-geo-da-fare-con-account.md` nel Cervello. Appena arrivano le risposte, il CSV e questo report vengono completati.
- **Variabilità delle risposte:** non ancora misurata con ripetizioni a distanza di ore. Si farà insieme alle tre piattaforme mancanti.

## 7. Decisioni richieste al titolare
1. Test su ChatGPT, Perplexity e Copilot, con i tuoi account.
2. Approvazione delle priorità della Fase 2 (§5), in particolare l'intervento 1, tecnico.
3. L'agenzia gestisce affitti?
4. Cellulari dei collaboratori sulle pagine pubbliche: si o no.

## Appendice — metodo
- **Domande:** `report/geo-domande.md`, identiche in ogni misurazione.
- **Riconoscimento:** "FondoCasa Hub", "FC Punto Hub", "fondocasahub.com" o "Via Mascagni 35". La rete Fondocasa (fondocasa.it) è conteggiata a parte.
- **Google:** l'indirizzo reale dei risultati è nascosto da link codificati, quindi il dominio è letto dal testo mostrato sotto ogni risultato. Le fonti della panoramica AI sono i domini citati nel testo della risposta: le schede laterali delle fonti non sono leggibili in modo affidabile.
- **Concorrenti:** elenco fisso di 48 nomi cercati nel testo integrale. Altri nomi sono leggibili nelle risposte integrali.
- **Limiti:**
  - nella sessione pubblica la località è stimata dall'IP (Lombardia);
  - le risposte AI cambiano nel tempo;
  - i dati reali di velocità non sono disponibili.
