# Fase 2A — Internal linking, Affitti e Chi siamo: consegna

*2 dicembre 2026 · branch `ai-visibility-phase-2a` · PR https://github.com/FondocasaHub/Hub-website/pull/131 · **nessun merge, nessun deploy in produzione***

## 1. Sintesi
- **Link interni.** Menu desktop, menu mobile, logo, piè di pagina, pulsanti della home, schede e "Leggi →" del blog sono ora link HTML veri (`<a href>`). La navigazione interna senza ricaricare la pagina resta com'era. Ctrl/Cmd+clic e il tasto centrale aprono una nuova scheda.
- **Risultato nell'HTML prerenderizzato:**
  - pagine senza link in entrata: **da 22 a 0**;
  - pagine irraggiungibili dalla home: **da 24 a 0**;
  - link in entrata per pagina: media **da 9,9 a 18,4**, mediana **da 1 a 30**;
  - profondità massima dalla home: **2 clic**.
- **robots.txt.** Tolta solo la riga non standard `LLM: …/llms.txt`. Tutto il resto è invariato; llms.txt resta raggiungibile.
- **Nuova pagina `/affitti-vomero-napoli`.** Prerenderizzata, con JSON-LD `Service`, `FAQPage` e `BreadcrumbList`. È in sitemap e in llms.txt, e il piè di pagina la collega da tutte le pagine.
- **/chi-siamo.** Nuova sezione "Chi guida FondoCasa Hub" (Nicola Nigido, dal 1999; Srl costituita il 28/05/2025) con la tabella della composizione del team, 14+2+1+2+2 = 21.
- **Dati centralizzati.** La home mostrava ancora **"26 anni" di esperienza** e **"10 professionisti"**. Sono gli stessi dati vecchi che ChatGPT ripete. Ora si leggono da `src/config/azienda.js`: "1999" e "21".
- **Invariati:** moduli, endpoint, payload, Make, Brevo, Supabase, Area Agenti, Google Ads e Analytics.

## 2. File modificati
| File | Modifica |
|---|---|
| `src/components/NavLink.jsx` (nuovo) | Link interno vero: `<a href>` + `navigate()` sul click normale, comportamento nativo con i tasti modificatori |
| `src/config/routes.js` (nuovo) | `PAGE_URLS`, spostato da `App.jsx` per condividerlo con NavLink; aggiunta la nuova pagina |
| `src/pages/AffittiVomeroNapoli.jsx` (nuovo) | Pagina affitti |
| `src/App.jsx` | Link veri in: logo, menu desktop e mobile (con `aria-current`), pulsanti hero, schede servizi, pulsante Divisione Cantieri, CTA finale, "Torna alla home", piè di pagina. Nel piè di pagina 4 voci nuove: Cerca casa, Contatti, Vendere casa al Vomero, Affitti. Indietro/avanti gestiti anche su `/blog/<slug>`. Rotta della pagina affitti. Sezione "Chi guida". Numeri della home da `azienda.js` |
| `src/pages/BlogPage.jsx` | Ogni articolo ha un URL `/blog/<slug>` con link veri (titolo, "Leggi →", "Torna al blog"); gestione di indietro/avanti; CTA come link; in fondo a ogni articolo "Altri articoli" (i 3 successivi) |
| `src/config/azienda.js` | `DATA_COSTITUZIONE`, `DATA_COSTITUZIONE_TESTO`, `TITOLARE_ID` |
| `public/robots.txt` | Tolta la riga `LLM:` |
| `public/sitemap.xml`, `public/llms.txt` | Aggiunta `/affitti-vomero-napoli` |
| `scripts/postbuild.js`, `scripts/ssr-pages-entry.jsx`, `scripts/prerender-ssr-pages.mjs`, `vercel.json` | Registrazione e prerender della pagina affitti (stesso schema della pagina aste) |

**Non toccati:** `src/components/ContactForms.jsx`, `src/utils/antispam*`, `src/area-agenti/`, `api/`, gli endpoint e la configurazione di tracciamento. Il diff contro `main` non contiene nessuna riga con `fetch(`, webhook, Make, Brevo, Supabase o FormData.

## 3. Test
| Test | Esito |
|---|---|
| `npm ci` | exit 0 |
| `npm run build` | exit 0; validazione del prerender ✓ su tutte le pagine (72 righe ✓, nessun ✗) |
| Grafo dei link sull'HTML prerenderizzato (`dist/`) | 50 pagine, 0 orfane, 0 irraggiungibili |
| Menu mobile (anteprima locale, browser integrato) | il clic su "Il nostro metodo" apre la pagina senza ricaricare, chiude il menu e aggiorna il titolo |
| Menu desktop | Blog → `/blog`; Chi siamo → `/chi-siamo` con voce attiva (`aria-current`); stile invariato |
| Blog | scheda articolo → `/blog/<slug>`; indietro → `/blog`; avanti → articolo |
| Piè di pagina | "Affitti" → `/affitti-vomero-napoli` (1 H1, titolo corretto) |
| Ctrl/Cmd+clic | non intercettati: nuova scheda come da browser |
| Console | nessun errore |
| Moduli | /contatti: modulo presente (7 campi, "Invia richiesta"); file dei moduli non modificati; **nessun invio a Make** |
| robots.txt in `dist/` | uguale a `public/`, 0 righe `LLM:`; OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, anthropic-ai, PerplexityBot, Google-Extended, Disallow e Sitemap presenti |
| sitemap.xml / llms.txt in `dist/` | 50 URL / 50 link; la nuova pagina c'è in entrambi |
| Dati vecchi in `dist/*.html` | 0 occorrenze di "26 anni", "10 professionisti", "18 professionisti", "21 dipendenti", `numberOfEmployees` |

## 4. Link interni prima e dopo
Misurati sull'HTML prerenderizzato, cioè quello che leggono i crawler senza eseguire JavaScript. "Link in entrata" conta le pagine diverse che linkano l'URL. "—" indica una pagina non raggiungibile dalla home.

**Un link non vuol dire indicizzazione:** l'effetto su Google va verificato in Search Console nelle prossime settimane.

| URL | Link in entrata prima | Link in entrata dopo | Profondità dalla home prima | Profondità dopo |
|---|---|---|---|---|
| `/` | 13 | 41 | 0 | 0 |
| `/affitti-vomero-napoli` | nuova | 30 | — | 1 |
| `/agenzia-immobiliare-arenella-napoli` | 36 | 37 | 1 | 1 |
| `/agenzia-immobiliare-centro-storico-napoli` | 30 | 31 | 1 | 1 |
| `/agenzia-immobiliare-chiaia-napoli` | 36 | 37 | 1 | 1 |
| `/agenzia-immobiliare-colli-aminei-napoli` | 33 | 34 | 1 | 1 |
| `/agenzia-immobiliare-fuorigrotta-napoli` | 34 | 35 | 1 | 1 |
| `/agenzia-immobiliare-posillipo-napoli` | 36 | 37 | 1 | 1 |
| `/agenzia-immobiliare-soccavo-napoli` | 30 | 31 | 1 | 1 |
| `/agenzia-immobiliare-vomero-napoli` | 37 | 38 | 1 | 1 |
| `/aste-immobiliari-napoli` | 29 | 30 | 1 | 1 |
| `/blog` | 0 | 30 | — | 1 |
| `/cercacasa` | 0 | 31 | — | 1 |
| `/chi-siamo` | 1 | 30 | — | 1 |
| `/comincia` | 3 | 30 | 2 | 1 |
| `/consulente-mutuo-napoli` | 29 | 30 | 1 | 1 |
| `/contatti` | 0 | 30 | — | 1 |
| `/costruttori` | 0 | 30 | — | 1 |
| `/hub24` | 30 | 31 | 1 | 1 |
| `/il-nostro-metodo` | 0 | 30 | — | 1 |
| `/immobili` | 30 | 31 | 1 | 1 |
| `/lavora-con-noi` | 0 | 30 | — | 1 |
| `/ristruttura-e-rivendi` | 29 | 30 | 1 | 1 |
| `/valuta-il-tuo-immobile` | 29 | 30 | 1 | 1 |
| `/vendi-casa-vomero` | 0 | 30 | — | 1 |
| `/vendo` | 12 | 12 | 2 | 2 |
| `/zero-vincoli-60` | 2 | 30 | 1 | 1 |
| `/immobili/SH-11_parco-desiree-curti` | 1 | 1 | 2 | 2 |
| `/immobili/SH-2_baffi-napoli` | 1 | 1 | 2 | 2 |
| `/immobili/SH-3_redi-giugliano` | 1 | 1 | 2 | 2 |
| `/immobili/SH-4_de-matha-poggioreale` | 1 | 1 | 2 | 2 |
| `/immobili/SH-5_mazzini-frattamaggiore` | 1 | 1 | 2 | 2 |
| `/immobili/SH-6_salieri-pianura` | 1 | 1 | 2 | 2 |
| `/immobili/SH-7_diaz-portici` | 1 | 1 | 2 | 2 |
| `/blog/acquisto-prima-casa-napoli-guida` | 0 | 4 | — | 2 |
| `/blog/bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli` | 1 | 5 | — | 2 |
| `/blog/cedolare-secca-5-canone-concordato-2027-napoli` | 0 | 5 | — | 2 |
| `/blog/come-vendere-casa-napoli-guida-completa` | 0 | 4 | — | 2 |
| `/blog/condono-edilizio-2027-manovra-napoli` | 0 | 4 | — | 2 |
| `/blog/documenti-vendita-immobile-napoli` | 0 | 4 | — | 2 |
| `/blog/migliori-quartieri-abitare-napoli` | 0 | 4 | — | 2 |
| `/blog/mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli` | 0 | 4 | — | 2 |
| `/blog/mutuo-prima-casa-napoli` | 0 | 4 | — | 2 |
| `/blog/prezzi-case-napoli-2026` | 0 | 4 | — | 2 |
| `/blog/tasse-costi-vendita-casa-napoli-2026` | 0 | 4 | — | 2 |
| `/blog/tassi-bce-giugno-2026-mutui` | 0 | 4 | — | 2 |
| `/blog/trovare-agente-immobiliare-napoli` | 0 | 4 | — | 2 |
| `/blog/valutazione-immobile-napoli` | 0 | 4 | — | 2 |
| `/blog/vendere-casa-senza-agenzia-napoli` | 0 | 4 | — | 2 |
| `/blog/zero-vincoli-60-prorogata-31-dicembre-2026` | 0 | 4 | — | 2 |
**Pagine ancora orfane: nessuna.** Le schede `/immobili/<slug>` ricevono 1 link (da `/immobili`), come prima: dipendono dal flusso Sensoria e non sono state toccate.

## 5. Test robots.txt
- **Prima:** riga 38 `LLM: https://www.fondocasahub.com/llms.txt`, direttiva non standard, punteggio SEO di Lighthouse 92.
- **Dopo:** riga rimossa. Differenze con il file precedente: solo quella riga (`diff`).
- Restano:
  - `User-agent: *`, con Allow e i 5 Disallow;
  - le regole per AhrefsBot e SemrushBot;
  - il gruppo dei bot AI con i suoi Disallow;
  - `Sitemap:`.
- `/llms.txt` è sempre servito (file in `dist/`, 50 link).
- Il punteggio di Lighthouse si potrà rimisurare solo dopo la pubblicazione.

## 6. Test SEO — /affitti-vomero-napoli e /chi-siamo
| Controllo | /affitti-vomero-napoli | /chi-siamo |
|---|---|---|
| Title | Affitti al Vomero e a Napoli \| FondoCasa Hub (44 caratteri) | Team Immobiliare Vomero Napoli \| FondoCasa Hub (invariato) |
| Description | 148 caratteri, residenziali e commerciali, senza promesse | 21 professionisti e collaboratori… (invariata) |
| Canonical | https://www.fondocasahub.com/affitti-vomero-napoli | https://www.fondocasahub.com/chi-siamo |
| H1 | 1: "Affitti al Vomero e a Napoli: i servizi di FondoCasa Hub" | 1 |
| JSON-LD | entità globale `#organizzazione` + `Service` (provider = `#organizzazione`) + `FAQPage` (5 domande, identiche al testo visibile) + `BreadcrumbList` | entità globale + `AboutPage` (about `#organizzazione`, mentions `#nicola-nigido`) |
| Entità duplicate | nessuna | nessuna: la persona resta quella di `index.html` (`founder`), richiamata per `@id` |
| Breadcrumb visibile | Home › Affitti al Vomero e a Napoli | — |
| Link interni in uscita | 8 landing di quartiere, Il nostro metodo, Contatti, Valuta il tuo immobile, articolo sulla cedolare secca, home | — |
| Link in entrata | 30 (piè di pagina) | 30 (prima 1) |
| Sitemap / llms.txt | sì / sì (sezione Servizi) | sì / sì |

**Sezioni della pagina affitti:**
1. introduzione;
2. affittare un immobile;
3. cercare casa in affitto;
4. zone servite (8, con link);
5. metodo;
6. documentazione e verifiche: APE, dati catastali, registrazione all'Agenzia delle Entrate, canone libero o concordato;
7. le 5 FAQ richieste;
8. contatti e CTA: Contatti, telefono, WhatsApp. Nessun modulo nuovo.

**Non contiene** canoni, rendimenti, tempi, provvigioni, disponibilità o garanzie. Dice che la registrazione del contratto è un servizio a pagamento a parte e che la gestione continuativa non è offerta.

## 7. Nuova composizione del team (su /chi-siamo e in tutto il sito)
| Area | Numero |
|---|---|
| Area immobiliare | 14 |
| Marketing | 2 |
| Area legale | 1 |
| Consulenza del credito | 2 |
| Area amministrativa | 2 |
| **Totale professionisti e collaboratori** | **21** |

- **Testo:** «Nicola Nigido è l'amministratore di FC Punto Hub Srl e lavora nel settore immobiliare e creditizio dal 1999. FC Punto Hub Srl è stata costituita il 28 maggio 2025. FondoCasa Hub è il progetto gestito dalla società… L'esperienza dal 1999 è quella professionale del suo amministratore; la società è più recente.»
- **Regole rispettate:** mai "dipendenti", nessun `numberOfEmployees`.
- **Coerenza dei dati, tutti allineati a 21 / 1999 / 28/05/2025:** `azienda.js`, Chi siamo, home, Vomero, blog, `postbuild.js`, llms.txt e JSON-LD.

## 8. Problemi aperti
1. **Perimetro del servizio affitti: confermato dal titolare il 2/12/2026.**
   - **Nessuna gestione continuativa** (incasso canoni, manutenzioni): la pagina ora lo dice in modo esplicito.
   - **Registrazione del contratto:** la segue l'agenzia, come **servizio a pagamento a parte**. È indicata nella pagina, nelle FAQ, nel JSON-LD e in llms.txt, senza importi.
   - **Tipi di locazione:** residenziali e commerciali. La pagina cita entrambi: abitazioni e locali commerciali, contratto abitativo o commerciale. Gli affitti brevi o turistici non sono citati.
2. **Il menu in alto non è nell'HTML prerenderizzato.** Il prerender include contenuto e piè di pagina, ma non la barra di navigazione. I crawler senza JavaScript vedono i link del piè di pagina (sufficienti per 0 orfane); il menu lo vedono dopo il rendering. Portarlo nel prerender è un intervento separato.
3. **Link "privacy policy" nel consenso dei moduli.** È ancora uno `<span>` cliccabile: non l'ho toccato perché sta dentro il modulo.
4. **Vecchie pagine `/vomero`, `/chiaia`, `/posillipo`, `/centro-storico`.** Hanno ancora pulsanti `<button>`, ma sono reindirizzate da `vercel.json` alle landing: non vengono servite.
5. **`/vendi-casa-vomero` ora è collegata dal piè di pagina.** Se è una landing riservata alle campagne a pagamento, si toglie con una riga.
6. **Anteprima Vercel protetta da login:** il controllo visivo sull'anteprima lo fa il titolare.

## 9. Rischi
- **Navigazione:** tutti i link interni ora sono `<a>`. Testati menu desktop e mobile, piè di pagina, blog e indietro/avanti. Rischio residuo: pagine o percorsi non provati a mano (ad esempio le landing standalone, che però non sono state modificate).
- **Blog:** prima l'apertura di un articolo non cambiava l'URL; ora sì. Effetto: si può condividere e salvare il link dell'articolo e GA4 vede un URL diverso. Il tracciamento non è stato modificato.
- **Testi della pagina affitti:** il perimetro è confermato (punto 8.1); resta la rilettura finale del titolare prima del merge.

## 10. Procedura di rollback
- **Prima del merge:** basta non unire la PR 131, oppure chiuderla. La produzione non è mai stata toccata.
- **Dopo il merge:** `git revert -m 1 <commit di merge>` su un branch dedicato, PR e merge. Vercel ripubblica la versione precedente. In alternativa, dalla dashboard di Vercel, "Promote" del deploy precedente.
- **Rollback parziale:**
  - robots.txt: ripristinare la riga;
  - pagina affitti: togliere la rotta da `vercel.json`, `App.jsx`, `routes.js`, `ssr-pages-entry.jsx`, `prerender-ssr-pages.mjs`, `postbuild.js`, sitemap e llms.txt;
  - link: `NavLink` si può sostituire con lo `<span onClick>` di prima, file per file.
