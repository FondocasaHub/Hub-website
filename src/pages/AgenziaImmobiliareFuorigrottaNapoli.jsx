import QuartiereLandingPage from "../components/QuartiereLandingPage";

/*
 * Landing "agenzia immobiliare a Napoli, Fuorigrotta".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareFuorigrottaNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Fuorigrotta"
      slug="fuorigrotta"
      heroEyebrow="Agenzia Immobiliare a Napoli, Fuorigrotta"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Fuorigrotta</span>.</>}
      heroSubtitle="Compra o vendi casa a Fuorigrotta con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Vomero", "Chiaia", "Posillipo", "Arenella", "Colli Aminei"]}
      nearbyAreas={[
        { name: "Posillipo", slug: "posillipo" },
        { name: "Chiaia", slug: "chiaia" },
        { name: "Vomero", slug: "vomero" },
        { name: "Colli Aminei", slug: "colli-aminei" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a Fuorigrotta, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
        },
        {
          icon: "📊",
          title: "Valutazioni su dati reali",
          desc: "Confrontiamo il tuo immobile con le vendite comparabili effettive della zona, non con stime generiche da portale.",
        },
        {
          icon: "🤝",
          title: "Un solo interlocutore",
          desc: "Immobiliare, mutuo e assicurazione seguiti dallo stesso team, dalla valutazione fino al rogito.",
        },
        {
          icon: "⭐",
          title: "Recensioni verificate 5/5",
          desc: "Clienti in tutta Napoli ci hanno scelto, con recensioni verificate a 5 stelle su Google.",
        },
      ]}
      marketText={[
        "Fuorigrotta è uno dei quartieri più estesi e popolosi di Napoli Ovest, sviluppatosi soprattutto nel secondo dopoguerra dopo l'apertura della galleria che dà il nome al quartiere e che lo collega a Chiaia e Mergellina. È la sede di alcuni dei principali poli cittadini — la Mostra d'Oltremare, lo Stadio Diego Armando Maradona, Città della Scienza e la Città Universitaria — che ne fanno una zona vivace e ben servita, pur restando prevalentemente residenziale. La grande estensione del quartiere fa sì che al suo interno convivano zone molto diverse tra loro per carattere e livello dei servizi, un aspetto da considerare attentamente in fase di ricerca.",
        "Il patrimonio immobiliare è costituito in larga parte da palazzine e condomini costruiti tra gli anni '50 e '80, con tagli generalmente familiari e una buona disponibilità di box auto rispetto ad altre zone della città, complice l'impianto urbanistico più moderno e pianificato rispetto al centro storico. Le zone intorno a via Terracina, via Leopardi e piazzale Tecchio sono tra le più richieste per la vicinanza ai servizi e ai collegamenti. Non mancano interventi più recenti di riqualificazione urbana, che negli ultimi anni hanno interessato alcune aree del quartiere migliorandone la dotazione di spazi verdi e servizi pubblici.",
        "Sul fronte dei prezzi, Fuorigrotta si posiziona in una fascia media per gli standard di Napoli, generalmente più accessibile rispetto a Vomero, Chiaia e Posillipo. A incidere di più sono lo stato dell'immobile e la distanza dai poli universitari e dallo stadio. La presenza di collegamenti rapidi verso il centro — Cumana e Metro Linea 6 — è un fattore che incide positivamente sul valore degli immobili più vicini alle stazioni.",
        "La domanda arriva da un pubblico eterogeneo: famiglie che cercano un buon rapporto qualità-prezzo restando ben collegate al centro, studenti e famiglie di studenti fuori sede vista la vicinanza alla Città Universitaria, e chi lavora nella zona ospedaliera e nei poli fieristici della zona. Il mercato degli affitti è storicamente attivo, il che rende Fuorigrotta interessante anche per chi valuta un acquisto a scopo di investimento locativo, in particolare nelle zone più vicine alle stazioni della Cumana e della Metro Linea 6.",
        "Per chi vende casa a Fuorigrotta, la preparazione documentale riguarda soprattutto la conformità catastale degli edifici del dopoguerra, spesso oggetto nel tempo di piccole modifiche interne. Un immobile con carte in ordine e un prezzo allineato al mercato si posiziona meglio rispetto alla concorrenza di annunci nella stessa zona, particolarmente numerosi vista l'estensione del quartiere.",
      ]}
      priceTableTitle="Valori del venduto per zona"
      priceTableNote="Fonte: euromq. Valori indicativi, pubblicati qui ad agosto 2026 e in corso di aggiornamento. Non sostituiscono la valutazione del singolo immobile: per una stima riferita al tuo serve un sopralluogo."
      priceTable={[
        { via: "Piazzale Tecchio (zona stadio Maradona)", tipico: "2.900 €/mq", massimo: "3.200 €/mq" },
        { via: "Via Giulio Cesare", tipico: "2.866 €/mq", massimo: "3.166 €/mq" },
        { via: "Via Consalvo", tipico: "2.500 €/mq", massimo: "3.100 €/mq" },
      ]}
      faq={[
        {
          q: "Quanto vale un appartamento a Fuorigrotta?",
          a: "Fuorigrotta è generalmente più accessibile rispetto a Vomero, Chiaia e Posillipo. Secondo i dati euromq, come valori indicativi, in piazzale Tecchio siamo intorno a 2.900 €/mq con punte fino a 3.200, in via Giulio Cesare intorno a 2.866 €/mq con punte fino a 3.166, in via Consalvo intorno a 2.500 €/mq con punte fino a 3.100. Richiedi una valutazione gratuita per una stima riferita al tuo immobile.",
        },
        {
          q: "Fuorigrotta è una buona zona per investire in affitto?",
          a: "Sì, per la vicinanza alla Città Universitaria e ai poli fieristici e sportivi il mercato degli affitti è storicamente attivo, ma è opportuno verificare domanda e normativa aggiornata prima di acquistare a scopo di investimento.",
        },
        {
          q: "Quanto tempo serve per vendere casa a Fuorigrotta?",
          a: "Dipende soprattutto dal prezzo di partenza, dalla documentazione e dal marketing dell'immobile. Con Zero Vincoli 60, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei valutati dal nostro team vendita, pubblichiamo l'annuncio entro 15 giorni dalla firma e dopo 60 giorni dalla pubblicazione puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni. Un immobile con carte in regola e prezzo di mercato si vende generalmente più rapidamente.",
        },
        {
          q: "Come si raggiunge Fuorigrotta dal centro di Napoli?",
          a: "Fuorigrotta è collegata al centro dalla ferrovia Cumana e dalla Metro Linea 6, oltre che da diverse linee bus attraverso la galleria che dà il nome al quartiere verso Mergellina e Chiaia.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Fuorigrotta | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Fuorigrotta, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e conoscenza del quartiere. Richiedi una valutazione gratuita.",
      }}
    />
  );
}
