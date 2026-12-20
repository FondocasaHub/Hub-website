import QuartiereLandingPage from "../components/QuartiereLandingPage";

/*
 * Landing "agenzia immobiliare a Napoli, Soccavo".
 * I valori al mq della tabella provengono dai dati del venduto forniti
 * dall'agenzia (via dell'Epomeo, via Giustiniano, via Piave): non sono
 * stime da portale e non vanno modificati senza una nuova rilevazione.
 */

export default function AgenziaImmobiliareSoccavoNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Soccavo"
      slug="soccavo"
      heroEyebrow="Agenzia Immobiliare a Napoli, Soccavo"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Soccavo</span>.</>}
      heroSubtitle="Compra o vendi casa a Soccavo con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato di Napoli. Valutazione gratuita su dati reali del venduto e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Vomero", "Chiaia", "Posillipo", "Arenella", "Fuorigrotta", "Colli Aminei", "Centro Storico"]}
      nearbyAreas={[
        { name: "Fuorigrotta", slug: "fuorigrotta" },
        { name: "Vomero", slug: "vomero" },
        { name: "Arenella", slug: "arenella" },
        { name: "Posillipo", slug: "posillipo" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a Soccavo, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
        },
        {
          icon: "📊",
          title: "Valutazioni sul venduto reale",
          desc: "A Soccavo il valore cambia sensibilmente da una strada all'altra: confrontiamo il tuo immobile con le vendite effettive della tua via, non con medie di quartiere.",
        },
        {
          icon: "🏦",
          title: "Mutuo seguito internamente",
          desc: "A Soccavo molti acquirenti comprano la prima casa con un mutuo: confrontiamo le offerte di oltre 20 banche e seguiamo la pratica fino all'erogazione.",
        },
        {
          icon: "🤝",
          title: "Un solo interlocutore",
          desc: "Immobiliare, mutuo e assicurazione seguiti dallo stesso team, dalla valutazione fino al rogito.",
        },
      ]}
      marketText={[
        "Soccavo è un quartiere residenziale di Napoli ovest, che insieme a Pianura forma la Municipalità 9. È cresciuto soprattutto tra gli anni Sessanta e Ottanta e il suo patrimonio immobiliare è fatto in larga parte di palazzine e condomini di quel periodo, con tagli regolari, spesso con ascensore, balconi e in molti casi box o posto auto: caratteristiche che a Napoli non sono affatto scontate e che pesano parecchio nella scelta di chi compra.",
        "La domanda arriva soprattutto da chi cerca la prima casa. Il rapporto tra superficie e prezzo qui è tra i più favorevoli della città: con il budget che al Vomero basta per un bilocale, a Soccavo si acquista un appartamento familiare. Per questo il quartiere intercetta molte giovani coppie e famiglie che si spostano dalle zone collinari cercando più metri quadri, restando comunque dentro Napoli e vicino a Fuorigrotta.",
        "I collegamenti sono uno dei punti di forza: la linea Circumflegrea collega Soccavo al centro e alla zona flegrea, e la vicinanza a Fuorigrotta e alla tangenziale rende il quartiere comodo anche per chi si sposta in auto. Il commercio di vicinato è concentrato lungo gli assi principali, a partire da via dell'Epomeo, che resta anche la strada con i valori più alti del quartiere.",
        "Per chi vende a Soccavo la variabile decisiva è quasi sempre lo stato dell'immobile e del condominio: appartamenti ristrutturati, piani alti serviti da ascensore e stabili con parti comuni in ordine si collocano vicino alle punte massime, mentre gli immobili da rimettere a nuovo restano nella fascia bassa. Prima di definire il prezzo verifichiamo sempre conformità catastale e urbanistica, così da non trovarci sorprese quando la trattativa è già avviata.",
      ]}
      priceTableTitle="Valori del venduto per strada"
      priceTableNote="Fonte: euromq. Valori indicativi, pubblicati qui ad agosto 2026 e in corso di aggiornamento. Non sostituiscono la valutazione del singolo immobile: per una stima riferita al tuo serve un sopralluogo."
      priceTable={[
        { via: "Via dell'Epomeo", tipico: "2.365 €/mq", massimo: "2.765 €/mq" },
        { via: "Via Piave", tipico: "2.100 €/mq", massimo: "2.700 €/mq" },
        { via: "Via Giustiniano", tipico: "1.979 €/mq", massimo: "2.379 €/mq" },
      ]}
      faq={[
        {
          q: "Quanto vale un appartamento a Soccavo?",
          a: "Dipende dalla strada e dallo stato dell'immobile. Secondo i dati euromq, come valori indicativi, in via dell'Epomeo siamo intorno a 2.365 €/mq con punte fino a 2.765, in via Piave intorno a 2.100 €/mq con punte fino a 2.700, in via Giustiniano intorno a 1.979 €/mq con punte fino a 2.379. Per una stima sul tuo immobile serve un sopralluogo: richiedi una valutazione gratuita.",
        },
        {
          q: "Conviene comprare casa a Soccavo?",
          a: "È una delle zone di Napoli con il miglior rapporto tra metri quadri e prezzo: a parità di budget si acquista un appartamento sensibilmente più grande rispetto alle zone collinari, restando ben collegati al centro e a Fuorigrotta. È la ragione per cui il quartiere è molto richiesto da chi compra la prima casa.",
        },
        {
          q: "Perché tra una strada e l'altra il prezzo cambia così tanto?",
          a: "Perché a Soccavo pesano molto la posizione rispetto agli assi principali, l'anno di costruzione dello stabile, la presenza di ascensore e posto auto e lo stato delle parti comuni. Via dell'Epomeo, che è l'asse commerciale del quartiere, esprime valori più alti rispetto alle strade più interne.",
        },
        {
          q: "Quanto tempo serve per vendere casa a Soccavo?",
          a: "Dipende soprattutto dal prezzo di partenza e dallo stato dell'immobile. Con Zero Vincoli 60, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei valutati dal nostro team vendita, pubblichiamo l'annuncio entro 15 giorni dalla firma e dopo 60 giorni dalla pubblicazione puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Soccavo | FondoCasa Hub",
        description: "Compra o vendi casa a Soccavo, Napoli, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valori del venduto reale per strada. Richiedi una consulenza gratuita.",
      }}
    />
  );
}
