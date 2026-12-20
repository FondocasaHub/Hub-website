// Testi delle landing servizi. Ogni FAQ qui è visibile in pagina e finisce
// identica nel markup FAQPage.

export const ASTE = {
  slug: 'aste-immobiliari-napoli',
  servizio: 'Servizio Aste immobiliari',
  title: 'Aste Immobiliari Napoli: Assistenza Completa | FondoCasa Hub',
  desc: "Vuoi comprare casa all'asta, a Napoli o in un'altra città d'Italia? Ti aiutiamo a scegliere l'immobile, leggere perizia e avviso, verificare il mutuo e preparare l'offerta.",
  descrizioneSchema: "Assistenza nell'acquisto di immobili all'asta in tutta Italia, con sede a Napoli: selezione dell'immobile, verifiche legali e tecniche, mutuo per l'asta e accompagnamento fino al decreto di trasferimento.",
  occhiello: 'Servizio Aste · Sede a Napoli, aste in tutta Italia',
  areaServed: { '@type': 'Country', 'name': 'Italia' },
  h1: "Aste immobiliari a Napoli: dall'immobile giusto all'aggiudicazione",
  sottotitolo: "Selezioniamo l'immobile adatto a te e, con il nostro team legale, ti seguiamo in tutto il percorso di acquisto all'asta, anche con mutuo. Seguiamo aste in tutta Italia, con sede a Napoli.",
  intro: [
    "Comprare casa all'asta può far risparmiare, ma solo se si sa cosa si sta comprando. Perizia del tribunale, stato di occupazione, abusi edilizi, spese condominiali arretrate, tempi del saldo prezzo: ogni dettaglio dell'avviso di vendita può cambiare la convenienza dell'acquisto.",
    "Con il Servizio Aste di FondoCasa Hub non sei solo. Il nostro responsabile aste individua gli immobili in linea con le tue esigenze e il tuo budget, il team legale guidato dall'avv. Carlo Mosca verifica atti e rischi, e i consulenti del credito WeUnit preparano il mutuo prima che tu faccia l'offerta. Un unico interlocutore, dalla prima ricerca al decreto di trasferimento.",
    { prima: "Se pensi di comprare con un mutuo, parti dalla verifica della tua finanziabilità con il nostro ", link: { testo: "consulente per il mutuo a Napoli", href: "/consulente-mutuo-napoli", pagina: "consulente-mutuo-napoli" }, dopo: ": la facciamo prima di scegliere l'asta, perché i termini per il saldo sono fissati nell'avviso di vendita." },
  ],
  titoloPassi: "Come ti seguiamo nell'acquisto all'asta",
  passi: [
    { t: "Ricerca e selezione", d: "Seguiamo le aste giudiziarie in tutta Italia, con sede a Napoli, e ti proponiamo solo gli immobili coerenti con zona, metratura e budget." },
    { t: "Verifiche legali e tecniche", d: "Il team legale analizza avviso di vendita, perizia e ordinanza; con i nostri tecnici controlliamo conformità, occupazione e oneri a carico dell'acquirente." },
    { t: "Mutuo per l'asta", d: "WeUnit verifica la tua finanziabilità e prepara la pratica con la banca prima dell'offerta, per preparare il saldo nei termini dell'avviso." },
    { t: "Offerta e aggiudicazione", d: "Ti assistiamo nella preparazione dell'offerta e della cauzione e nella partecipazione all'asta, anche in modalità telematica." },
    { t: "Dopo l'aggiudicazione", d: "Ti accompagniamo nel saldo prezzo, nel decreto di trasferimento e nei passaggi per la liberazione e la consegna dell'immobile." },
  ],
  titoloPerche: "Perché affidarti a FondoCasa Hub per un'asta",
  perche: [
    { t: "Team legale interno.", d: "Le verifiche sugli atti della procedura sono seguite da avvocati, non lasciate al caso." },
    { t: "Mutuo verificato prima dell'offerta.", d: "Con WeUnit confrontiamo oltre 20 banche e prepariamo il finanziamento prima dell'offerta." },
    { t: "Conoscenza del mercato.", d: "Leggiamo i valori del venduto nella zona dell'immobile: confrontiamo il prezzo base con le vendite disponibili nella zona." },
    { t: "Un solo interlocutore.", d: "Ricerca, verifiche, mutuo e post-aggiudicazione coordinati dallo stesso Hub." },
  ],
  faq: [
    { q: "Si può comprare casa all'asta con il mutuo?", a: "Sì. Esistono mutui pensati per l'acquisto all'asta: la banca valuta il tuo profilo e l'immobile prima dell'offerta ed eroga al momento del saldo prezzo. Con WeUnit prepariamo la pratica in anticipo, perché i termini per il saldo sono fissati nell'avviso di vendita e vanno rispettati." },
    { q: "Quanto bisogna versare per partecipare a un'asta?", a: "Per presentare l'offerta si versa una cauzione, in genere pari ad almeno il 10% del prezzo offerto, secondo quanto indicato nell'avviso di vendita. In caso di mancata aggiudicazione la cauzione viene restituita." },
    { q: "Posso offrire meno del prezzo base?", a: "Di norma sì: nelle vendite giudiziarie è ammessa un'offerta minima inferiore fino a un quarto rispetto al prezzo base, salvo diverse indicazioni dell'avviso. Valutiamo con te se e quanto conviene scendere." },
    { q: "Cosa succede se l'immobile è occupato?", a: "La liberazione dell'immobile segue le regole della procedura e i tempi possono variare. Per questo verifichiamo lo stato di occupazione prima dell'offerta e ti spieghiamo cosa aspettarti dopo l'aggiudicazione." },
    { q: "Ipoteche e pignoramenti restano sull'immobile?", a: "Con il decreto di trasferimento il giudice ordina la cancellazione di ipoteche e pignoramenti. Restano invece da verificare altri oneri, come eventuali spese condominiali arretrate o irregolarità urbanistiche: il nostro team li controlla prima dell'offerta." },
    { q: "Quanto costa il Servizio Aste?", a: "Il compenso si stabilisce in sede, in base all'immobile e al servizio richiesto, prima di iniziare." },
  ],
  ctaTitolo: "Vuoi comprare casa all'asta, a Napoli o nel resto d'Italia?",
  ctaTesto: "Raccontaci cosa cerchi e con quale budget: ti diciamo quali aste valgono la pena e come finanziarle.",
};

export const RISTRUTTURA = {
  slug: 'ristruttura-e-rivendi',
  servizio: 'Ristruttura e rivendi',
  title: 'Ristruttura e Rivendi Casa a Napoli | FondoCasa Hub',
  desc: 'Valorizza il tuo immobile prima di venderlo: con aziende partner lo ristrutturiamo e lo mettiamo in vendita, senza costi di ristrutturazione a tuo carico.',
  descrizioneSchema: "Servizio di valorizzazione immobiliare a Napoli: ristrutturazione eseguita da aziende partner e messa in vendita dell'immobile, senza costi di ristrutturazione a carico del proprietario alle condizioni del contratto di partnership.",
  occhiello: 'Ristruttura e rivendi · Napoli',
  h1: 'Ristruttura e rivendi: il tuo immobile, al suo massimo valore',
  sottotitolo: 'Con aziende di ristrutturazione partner trasformiamo il tuo immobile, lo rendiamo più appetibile e lo mettiamo in vendita, senza costi di ristrutturazione a tuo carico.*',
  intro: [
    "Una casa datata o da ristrutturare si vende più lentamente e a un prezzo più basso: chi compra sconta i lavori, l'incertezza sui costi e i tempi. Al Vomero, ad esempio, un immobile da ristrutturare passa di mano in media con uno sconto del 25-35% rispetto a uno già rinnovato.",
    "Con Ristruttura e rivendi colmiamo questa distanza. Valutiamo il tuo immobile così com'è e dopo i lavori, progettiamo l'intervento con i nostri tecnici e lo facciamo eseguire da aziende di ristrutturazione partner. A lavori finiti il nostro team marketing lo presenta al meglio e lo mettiamo in vendita con il metodo HUB.",
  ],
  titoloPassi: 'Come funziona Ristruttura e rivendi',
  passi: [
    { t: 'Doppia valutazione', d: "Stimiamo il valore dell'immobile allo stato attuale e dopo la ristrutturazione, sui dati del venduto reale della zona." },
    { t: 'Progetto e rendering', d: "Architetti e geometri definiscono l'intervento; con rendering realizzati anche con l'IA vedi in anticipo il risultato." },
    { t: 'Lavori con aziende partner', d: 'I lavori sono eseguiti da aziende di ristrutturazione selezionate, coordinate dal nostro team tecnico, senza costi di ristrutturazione a tuo carico.*' },
    { t: 'Marketing e vendita', d: 'Foto, video, drone, virtual tour e campagne mirate: il tuo immobile rinnovato arriva agli acquirenti giusti, già prequalificati per il mutuo.' },
  ],
  titoloPerche: 'Perché scegliere Ristruttura e rivendi',
  perche: [
    { t: 'Nessun anticipo per i lavori.', d: 'Non devi trovare né anticipare il budget della ristrutturazione.*' },
    { t: 'Un immobile più appetibile.', d: 'Una casa pronta da abitare attira più acquirenti, anche chi cerca con il mutuo e non ha liquidità per i lavori.' },
    { t: 'Un solo regista.', d: 'Valutazione, progetto, lavori e vendita coordinati dallo stesso Hub, con Manager e Store Manager che controllano tempi e procedure.' },
    { t: 'Documenti in ordine.', d: 'Pratiche edilizie e verifiche documentali seguite dai nostri tecnici, per una compravendita senza sorprese.' },
  ],
  faq: [
    { q: 'Devo anticipare i costi della ristrutturazione?', a: 'No. I lavori sono eseguiti da aziende partner senza costi di ristrutturazione a tuo carico, alle condizioni previste dal contratto di partnership che ti illustriamo prima di iniziare.' },
    { q: 'Chi esegue i lavori?', a: 'Aziende di ristrutturazione partner selezionate da FondoCasa Hub, coordinate dai nostri architetti e geometri che seguono progetto, pratiche e andamento del cantiere.' },
    { q: 'Quali immobili sono adatti a Ristruttura e rivendi?', a: "Appartamenti datati, case ereditate o immobili da rimodernare in cui il valore dopo i lavori giustifica l'intervento. Lo verifichiamo con la doppia valutazione, caso per caso." },
    { q: 'Chi si occupa di permessi e pratiche edilizie?', a: 'Il nostro team tecnico: verifica la conformità urbanistica e catastale e gestisce le pratiche necessarie prima dei lavori.' },
    { q: 'Quando viene messo in vendita l’immobile?', a: 'A lavori conclusi, oppure già durante il cantiere con i rendering del progetto, secondo la strategia che concordiamo insieme.' },
  ],
  nota: '* Ristruttura e rivendi: alle condizioni previste dal contratto di partnership.',
  ctaTitolo: 'Vuoi sapere quanto può valere la tua casa ristrutturata?',
  ctaTesto: "Richiedi la doppia valutazione: ti mostriamo il valore attuale e quello dopo i lavori.",
};
