import QuartiereLandingPage from "../components/QuartiereLandingPage";
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../utils/prezziBagnoli";

/*
 * Landing "agenzia immobiliare a Napoli, Bagnoli".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareBagnoliNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Bagnoli"
      slug="bagnoli"
      heroEyebrow="Agenzia Immobiliare a Napoli, Bagnoli"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Bagnoli</span>.</>}
      heroSubtitle="Compra o vendi casa a Bagnoli con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Fuorigrotta", "Soccavo", "Posillipo", "Vomero", "Chiaia"]}
      nearbyAreas={[
        { name: "Fuorigrotta", slug: "fuorigrotta" },
        { name: "Posillipo", slug: "posillipo" },
        { name: "Soccavo", slug: "soccavo" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a Bagnoli, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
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
        "Bagnoli è il quartiere costiero di Napoli ovest, affacciato sul golfo di Pozzuoli tra Coroglio e Fuorigrotta, noto per aver ospitato fino alla fine degli anni Novanta lo stabilimento siderurgico Italsider. Dopo la dismissione della fabbrica, l'area è al centro di un lungo percorso di bonifica e rigenerazione urbana che include il futuro Parco di Bagnoli-Coroglio sull'ex area industriale, mentre restano già oggi punti di riferimento consolidati come la Città della Scienza, il lido e gli spazi balneari verso Nisida. È un quartiere con un'identità in trasformazione, scelto sia da chi cerca prezzi più accessibili rispetto al resto della costa napoletana sia da chi guarda al potenziale di valorizzazione legato ai futuri interventi pubblici.",
        "Il patrimonio immobiliare di Bagnoli è composto in prevalenza da palazzine residenziali degli anni '60-'80 lungo le arterie principali come via Diocleziano e viale Campi Flegrei, con tagli medi adatti a famiglie e un buon rapporto tra spazio e prezzo rispetto ad altre zone della città. Non mancano edifici più recenti nelle traverse verso la collina di Posillipo e alcune soluzioni con vista mare nella parte più prossima alla costa, generalmente più ricercate e con prezzi superiori alla media del quartiere.",
        "Sul fronte dei prezzi, a Bagnoli i valori variano parecchio da una strada all'altra: contano la vicinanza al mare, il piano, l'ascensore e lo stato della casa. Per questo partiamo dalle vendite vicino a due strade simbolo del quartiere, che trovi nella tabella con fonte e data.",
        "La domanda arriva soprattutto da chi cerca la prima casa a un prezzo più contenuto rispetto a Vomero, Chiaia o Posillipo, restando comunque bene collegato al resto della città tramite la linea 2 della metropolitana (stazione Bagnoli) e la Cumana. Non manca l'interesse di chi osserva con attenzione l'evoluzione del progetto di riqualificazione dell'ex area Italsider, che nei prossimi anni potrebbe incidere sui valori immobiliari della zona.",
        "Per chi vende un immobile a Bagnoli, trattandosi in molti casi di edifici degli anni '60-'80, conviene verificare con attenzione la conformità edilizia e lo stato dell'impiantistica prima di pubblicare l'annuncio, oltre a controllare provenienza e planimetria.",
      ]}
      priceTableTitle={TITOLO_PREZZI}
      priceTableHeaders={["Vendite", "Metà centrale delle vendite"]}
      priceTableNote={NOTA_PREZZI}
      priceTable={PREZZI.map(([via, vendite, fascia]) => ({ via, tipico: String(vendite), massimo: fascia }))}
      faq={[
        {
          q: "Quanto vale un appartamento a Bagnoli?",
          a: "Dipende molto dalla strada, dallo stato, dal piano e dalla vicinanza al mare. Nelle compravendite di appartamenti degli ultimi 24 mesi la metà centrale delle vendite va da 2.290 a 2.591 €/mq vicino a via Diocleziano (8 vendite) e da 1.486 a 2.360 €/mq vicino a viale Campi Flegrei (26). Fonte: euromq, compravendite, dati rilevati il 20 dicembre 2026. Sono valori indicativi: per la tua casa servono un sopralluogo e il controllo dei documenti.",
        },
        {
          q: "Cosa sta cambiando a Bagnoli con la riqualificazione dell'ex Italsider?",
          a: "L'area dell'ex stabilimento siderurgico è interessata da un percorso di bonifica e rigenerazione urbana che prevede un grande parco pubblico sul lungomare. I tempi di realizzazione sono quelli tipici di un grande intervento pubblico: prima di valutare un acquisto a scopo di investimento legato a questo progetto conviene verificare lo stato di avanzamento aggiornato.",
        },
        {
          q: "Bagnoli è adatta per chi cerca la prima casa?",
          a: "Sì, è generalmente tra le zone con i prezzi più accessibili della fascia costiera di Napoli ovest, con buoni collegamenti verso il centro grazie alla metropolitana Linea 2 e alla Cumana.",
        },
        {
          q: "Come si raggiunge Bagnoli dal resto di Napoli?",
          a: "Bagnoli è servita dalla stazione Bagnoli della Linea 2 della metropolitana e dalla Cumana, oltre che da diverse linee bus; è a pochi minuti da Fuorigrotta e collegata alla collina di Posillipo.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Bagnoli | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Bagnoli, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valutazioni su dati reali di mercato. Richiedi una consulenza.",
      }}
    />
  );
}
