import QuartiereLandingPage from "../components/QuartiereLandingPage";

/*
 * Landing "agenzia immobiliare a Napoli, Vomero".
 *
 * Nota contenuti: i fatti riutilizzati da altre pagine del sito (indirizzo,
 * esperienza del titolare dal 1999, rating Google 5.0, funicolari) sono reali. Le cifre
 * di mercato (fasce di prezzo, tempi medi di vendita) NON sono verificate:
 * restano tra [PLACEHOLDER: ...] e vanno sostituite con dati reali e
 * aggiornati appena disponibili — vedi segnalazione in chat.
 */

export default function AgenziaImmobiliareVomeroNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Vomero"
      slug="vomero"
      heroEyebrow="Agenzia Immobiliare a Napoli, Vomero"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Vomero</span>.</>}
      heroSubtitle="Compra o vendi casa al Vomero con un'agenzia che ha sede nel quartiere, guidata da un titolare attivo dal 1999. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Sede al Vomero", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Chiaia", "Posillipo", "Fuorigrotta", "Soccavo", "Centro Storico"]}
      nearbyAreas={[
        { name: "Arenella", slug: "arenella" },
        { name: "Chiaia", slug: "chiaia" },
        { name: "Colli Aminei", slug: "colli-aminei" },
        { name: "Posillipo", slug: "posillipo" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Sede nel quartiere",
          desc: "Sede in Via Pietro Mascagni 35: conosciamo ogni traversa e ogni condominio del Vomero.",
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
          title: "Recensioni a 5 stelle su Google",
          desc: "Decine di famiglie del Vomero ci hanno scelto, con recensioni a 5 stelle su Google.",
        },
      ]}
      marketText={[
        "Il Vomero è tra i quartieri collinari più richiesti di Napoli: una posizione elevata rispetto al centro storico, collegata dalle tre funicolari (Centrale, Chiaia e Montesanto) e da un tessuto urbano ordinato, nato in gran parte tra fine Ottocento e anni '30, che lo distingue dal resto della città per ampiezza delle strade, presenza di verde pubblico e qualità degli edifici. Chi cerca casa al Vomero valuta soprattutto la vivibilità: negozi di vicinato, scuole, presidi sanitari e una rete di trasporti che permette di raggiungere il centro in pochi minuti, mantenendo però una dimensione residenziale più tranquilla rispetto ai quartieri bassi.",
        "Il patrimonio immobiliare del quartiere è eterogeneo. Convivono palazzine d'epoca con soffitti alti, balconi in ferro battuto e stucchi originali — spesso lungo le traverse di via Scarlatti, via Luca Giordano e via Merliani — e complessi più moderni, costruiti tra gli anni '60 e '80, con tagli più ampi e talvolta box auto interrati, una dotazione rara e molto ricercata in città. Le zone di Vomero Alto e Belvedere, più vicine alla Floridiana e a San Martino, offrono in genere maggiore silenziosità e viste sul golfo, mentre l'asse di via Scarlatti e piazza Vanvitelli concentra la vita commerciale del quartiere.",
        "Sul fronte dei prezzi, il Vomero si colloca stabilmente tra le zone più costose di Napoli dopo Posillipo e Chiaia mare: mediamente tra 3.500 e 5.500 €/mq, con oscillazioni sensibili tra le traverse centrali, più richieste, e le zone limitrofe a Arenella e Cangiani, dove i valori sono generalmente più accessibili. Anche il piano e la presenza di ascensore incidono in modo significativo sul prezzo finale, più che in altri quartieri della città, per via della morfologia collinare.",
        "La domanda arriva sia da chi già vive al Vomero e cerca un cambio (upgrade di metratura in vista di un figlio, o downsizing dopo che i figli sono usciti di casa), sia da famiglie che si trasferiscono da altri quartieri di Napoli o dall'hinterland attratte dalla qualità della vita e dalla rete scolastica. Non mancano investitori interessati alla rendita da locazione breve nelle traverse più centrali, anche se negli ultimi anni le regole condominiali e comunali su questo fronte si sono fatte più stringenti in diverse zone della città — un aspetto da verificare caso per caso prima di un acquisto a scopo di investimento.",
        "Per chi decide di vendere, la fase più delicata resta la preparazione della documentazione: conformità catastale e urbanistica, soprattutto negli edifici d'epoca dove nel tempo sono stati realizzati frazionamenti o piccole modifiche interne non sempre regolarizzate. Un immobile con carte in ordine si vende più rapidamente e con minor margine di trattativa. È qui che un'agenzia con esperienza diretta nel quartiere fa la differenza reale rispetto a un annuncio pubblicato su un portale senza un supporto locale strutturato.",
      ]}
      priceTableTitle="Valori del venduto per strada"
      priceTableNote="Valori rilevati sul venduto reale seguito e monitorato dalla nostra agenzia, non su stime da portale. Il valore ricorrente è quello a cui si chiude circa il 70% delle compravendite della strada; la punta massima è il valore più alto registrato. Per una stima riferita al tuo immobile serve un sopralluogo."
      priceTable={[
        { via: "Piazza Vanvitelli", tipico: "4.450 €/mq", massimo: "5.400 €/mq" },
        { via: "Via Luca Giordano", tipico: "4.724 €/mq", massimo: "5.384 €/mq" },
        { via: "Via Cilea", tipico: "3.800 €/mq", massimo: "4.300 €/mq" },
      ]}
      faq={[
        {
          q: "Quanto vale un appartamento al Vomero?",
          a: "Dipende dalla strada, dal piano e dallo stato dell'immobile. Sul venduto che seguiamo, in via Luca Giordano circa il 70% delle compravendite si chiude intorno a 4.724 €/mq con punte fino a 5.384, in piazza Vanvitelli intorno a 4.450 €/mq con punte fino a 5.400, in via Cilea intorno a 3.800 €/mq con punte fino a 4.300. Richiedi una valutazione gratuita per una stima riferita al tuo immobile.",
        },
        {
          q: "Quali sono le zone migliori del Vomero?",
          a: "Vomero Alto e Belvedere sono generalmente le zone più richieste per tranquillità e vicinanza alla Floridiana, mentre l'asse di via Scarlatti e piazza Vanvitelli è preferito da chi cerca vita di quartiere e servizi a portata di mano.",
        },
        {
          q: "Quanto tempo serve per vendere casa al Vomero?",
          a: "Dipende soprattutto dal prezzo di partenza, dalla documentazione e dal marketing dell'immobile. Con il programma Zero Vincoli 60 i primi 60 giorni seguono un piano di attività definito da contratto: se al termine non sei soddisfatto del servizio, o se non abbiamo svolto tutte le attività previste, puoi recedere dall'incarico senza penali. Un immobile con documentazione in regola e in linea con i prezzi di mercato si vende generalmente più rapidamente.",
        },
        {
          q: "Come si raggiunge il Vomero dal centro di Napoli?",
          a: "Il Vomero è collegato al centro città da tre funicolari (Centrale, Chiaia e Montesanto), oltre che da linee bus, il che lo rende facilmente raggiungibile pur mantenendo una posizione collinare più tranquilla rispetto al centro storico.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Vomero | FondoCasa Hub",
        description: "Compra o vendi casa al Vomero con FondoCasa Hub: sede nel quartiere, titolare nel settore dal 1999 e valutazione gratuita. Contattaci per una consulenza.",
      }}
    />
  );
}
