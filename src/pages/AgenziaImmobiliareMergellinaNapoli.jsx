import QuartiereLandingPage from "../components/QuartiereLandingPage";
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../utils/prezziMergellina";

/*
 * Landing "agenzia immobiliare a Napoli, Mergellina".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareMergellinaNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Mergellina"
      slug="mergellina"
      heroEyebrow="Agenzia Immobiliare a Napoli, Mergellina"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Mergellina</span>.</>}
      heroSubtitle="Compra o vendi casa a Mergellina con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Chiaia", "Posillipo", "Vomero", "Fuorigrotta", "Arenella"]}
      nearbyAreas={[
        { name: "Chiaia", slug: "chiaia" },
        { name: "Posillipo", slug: "posillipo" },
        { name: "Vomero", slug: "vomero" },
        { name: "Fuorigrotta", slug: "fuorigrotta" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a Mergellina, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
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
        "Mergellina è il quartiere affacciato sul golfo che collega il lungomare di Chiaia alla collina di Posillipo, stretto tra il porticciolo turistico, piazza Sannazaro e la stazione della funicolare che sale verso il Vomero. La sua posizione, a pochi passi dalla Villa Comunale e dal lungomare di via Caracciolo, ne fa una delle zone più richieste sia da chi cerca la residenza principale con vista mare sia da chi investe in un immobile da destinare alla locazione turistica, complice anche la presenza dell'approdo degli aliscafi per le isole del golfo.",
        "Il patrimonio immobiliare è composto in buona parte da palazzine residenziali degli anni '30-'60, spesso con balconi e affacci sul golfo verso Capri e Posillipo, insieme a qualche edificio più signorile verso il confine con Chiaia. Non mancano piccoli condomini più moderni nelle traverse interne, mentre gli immobili con vista mare diretta su via Caracciolo e via Mergellina restano i più ricercati e i più cari della zona. Come altrove a Napoli, lo stato dell'edificio, il piano e l'affaccio incidono sul valore più della semplice metratura.",
        "Sul fronte dei prezzi, a Mergellina una media sola dice poco: i valori cambiano molto tra le vie a ridosso del mare e quelle più interne verso Piedigrotta. Per questo partiamo dalle vendite vicino a tre strade simbolo del quartiere, che trovi nella tabella con fonte e data.",
        "La domanda arriva sia da acquirenti napoletani che cercano la vicinanza al mare e ai collegamenti con Vomero e Posillipo, sia da chi investe in immobili da destinare alla locazione turistica, vista l'attrattività del lungomare e del porticciolo. Prima di procedere con un investimento a scopo locativo è comunque opportuno verificare la normativa comunale e condominiale aggiornata, che negli ultimi anni ha introdotto vincoli più stringenti in diverse aree della città.",
        "Per chi vende un immobile a Mergellina, conviene controllare provenienza, planimetria e titoli edilizi prima di pubblicare l'annuncio: trattandosi spesso di edifici datati, nel tempo possono essersi accumulate piccole difformità catastali che è meglio sanare prima della trattativa, per non rallentare il rogito.",
      ]}
      priceTableTitle={TITOLO_PREZZI}
      priceTableHeaders={["Vendite", "Metà centrale delle vendite"]}
      priceTableNote={NOTA_PREZZI}
      priceTable={PREZZI.map(([via, vendite, fascia]) => ({ via, tipico: String(vendite), massimo: fascia }))}
      faq={[
        {
          q: "Quanto vale un appartamento a Mergellina?",
          a: "Dipende molto dalla strada, dallo stato, dal piano e dalla vista sul golfo. Nelle compravendite di appartamenti degli ultimi 24 mesi la metà centrale delle vendite va da 3.175 a 5.253 €/mq vicino a via Mergellina (18 vendite), da 3.175 a 5.318 €/mq vicino a via Sannazaro (18) e da 3.247 a 4.369 €/mq vicino a via Piedigrotta (30). Fonte: euromq, compravendite, dati rilevati il 20 dicembre 2026. Sono valori indicativi: per la tua casa servono un sopralluogo e il controllo dei documenti.",
        },
        {
          q: "Mergellina è adatta per un investimento locativo?",
          a: "Sì, per la forte attrattività turistica del lungomare e del porticciolo, ma è opportuno verificare la normativa comunale e condominiale aggiornata sugli affitti brevi prima di acquistare a scopo di investimento.",
        },
        {
          q: "Come si raggiunge Mergellina dal Vomero e da Posillipo?",
          a: "Mergellina è collegata al Vomero dalla funicolare omonima ed è il punto di passaggio naturale verso la collina di Posillipo, oltre che verso Chiaia lungo il lungomare di via Caracciolo.",
        },
        {
          q: "Da dove partono gli aliscafi per Capri e le isole del golfo?",
          a: "Dal porticciolo di Mergellina, uno dei punti di riferimento del quartiere insieme a piazza Sannazaro e alla Villa Comunale.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Mergellina | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Mergellina, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valutazioni su dati reali di mercato. Richiedi una consulenza.",
      }}
    />
  );
}
