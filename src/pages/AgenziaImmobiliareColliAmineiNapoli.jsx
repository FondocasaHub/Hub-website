import QuartiereLandingPage from "../components/QuartiereLandingPage";

/*
 * Landing "agenzia immobiliare a Napoli, Colli Aminei".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareColliAmineiNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Colli Aminei"
      slug="colli-aminei"
      heroEyebrow="Agenzia Immobiliare a Napoli, Colli Aminei"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Colli Aminei</span>.</>}
      heroSubtitle="Compra o vendi casa ai Colli Aminei con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Vomero", "Chiaia", "Posillipo", "Fuorigrotta", "Arenella", "San Carlo all'Arena"]}
      nearbyAreas={[
        { name: "Arenella", slug: "arenella" },
        { name: "Vomero", slug: "vomero" },
        { name: "Chiaia", slug: "chiaia" },
        { name: "Fuorigrotta", slug: "fuorigrotta" },
        { name: "San Carlo all'Arena", slug: "san-carlo-all-arena" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche ai Colli Aminei, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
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
        "Colli Aminei è un quartiere collinare del settore settentrionale di Napoli, sviluppato prevalentemente a partire dagli anni '60-'70, noto soprattutto per la vicinanza ai due principali poli ospedalieri della città, il Cardarelli e il Monaldi. Questa collocazione, unita alla presenza della fermata Colli Aminei della Metro Linea 1, lo rende un quartiere ben collegato sia verso il centro sia verso la tangenziale, pur mantenendo un carattere prevalentemente residenziale e tranquillo. La vicinanza a Capodimonte e al suo parco offre inoltre un accesso al verde raro da trovare in altre zone della città con la stessa comodità di collegamenti.",
        "Il patrimonio immobiliare è composto in gran parte da condomini di medie e grandi dimensioni, spesso con ascensore e box auto, caratteristiche diffuse per via dell'epoca di costruzione più recente rispetto ai quartieri storici della città. I tagli disponibili sono generalmente familiari, con una buona presenza di trilocali e quadrilocali adatti a chi cerca spazio senza allontanarsi troppo dal centro cittadino. La pianificazione urbanistica più razionale rispetto ai quartieri storici si traduce spesso anche in strade più ampie e una migliore disponibilità di parcheggio, un aspetto molto apprezzato da chi si trasferisce da zone più dense della città.",
        "Sul fronte dei prezzi, i Colli Aminei si collocano in una fascia media per Napoli, generalmente più accessibile rispetto a Vomero, Chiaia e Posillipo. A incidere di più sono lo stato dell'immobile e la distanza dalla stazione della metropolitana. La vicinanza alla fermata della metropolitana e ai poli ospedalieri sono tra i fattori che incidono maggiormente sulla domanda e quindi sul valore degli immobili della zona.",
        "La domanda arriva soprattutto da famiglie che lavorano nella zona ospedaliera o negli uffici limitrofi, e da chi cerca un buon collegamento metro verso il centro mantenendo prezzi più accessibili rispetto alle zone collinari più centrali. È inoltre un quartiere di interesse per chi investe in immobili da destinare alla locazione a personale sanitario o universitario, vista la vicinanza ai grandi ospedali cittadini e la buona disponibilità di mezzi pubblici su gomma e su ferro.",
        "Per chi vende casa ai Colli Aminei, la documentazione richiesta riguarda soprattutto la regolarità catastale e urbanistica dei condomini più datati. Un immobile ben posizionato rispetto alla fermata metro e con documentazione in ordine si distingue rapidamente dalla concorrenza, in una zona dove il collegamento ai trasporti pesa molto sulle scelte degli acquirenti. Anche lo stato delle parti comuni del condominio — ascensore, facciata, impianti — incide in modo significativo sulla velocità di vendita, più che in edifici di pregio dove prevale il valore della singola unità.",
      ]}
      priceTableTitle="Valori del venduto per strada"
      priceTableNote="Fonte: euromq. Valori indicativi, pubblicati qui ad agosto 2026 e in corso di aggiornamento. Non sostituiscono la valutazione del singolo immobile: per una stima riferita al tuo serve un sopralluogo."
      priceTable={[
        { via: "Via Nicolardi", tipico: "2.898 €/mq", massimo: "3.300 €/mq" },
        { via: "Viale Colli Aminei", tipico: "2.864 €/mq", massimo: "3.157 €/mq" },
        { via: "Viale Farnese", tipico: "2.800 €/mq", massimo: "3.200 €/mq" },
      ]}
      faq={[
        {
          q: "Quanto vale un appartamento ai Colli Aminei?",
          a: "I Colli Aminei sono generalmente più accessibili rispetto a Vomero, Chiaia e Posillipo. Secondo i dati euromq, come valori indicativi, in via Nicolardi siamo intorno a 2.898 €/mq con punte fino a 3.300, in viale Colli Aminei intorno a 2.864 €/mq con punte fino a 3.157, in viale Farnese intorno a 2.800 €/mq con punte fino a 3.200. Richiedi una valutazione gratuita per una stima riferita al tuo immobile.",
        },
        {
          q: "I Colli Aminei sono ben collegati al centro di Napoli?",
          a: "Sì, grazie alla fermata Colli Aminei della Metro Linea 1, che collega rapidamente il quartiere sia al centro città sia alla tangenziale.",
        },
        {
          q: "Quanto tempo serve per vendere casa ai Colli Aminei?",
          a: "Dipende soprattutto dal prezzo di partenza, dalla documentazione e dal marketing dell'immobile. Con Zero Vincoli 60, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei valutati dal nostro team vendita, pubblichiamo l'annuncio entro 15 giorni dalla firma e dopo 60 giorni dalla pubblicazione puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni. La vicinanza alla metro tende a facilitare la vendita rispetto a zone meno servite.",
        },
        {
          q: "Perché i Colli Aminei sono richiesti da chi lavora in ambito sanitario?",
          a: "Per la vicinanza diretta ai due principali ospedali di Napoli, il Cardarelli e il Monaldi, che rende il quartiere una scelta pratica per chi vi lavora o studia in ambito medico.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Colli Aminei | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Colli Aminei, con FondoCasa Hub: CEO e fondatore nel settore dal 1999, al servizio del quartiere. Richiedi una valutazione gratuita.",
      }}
    />
  );
}
