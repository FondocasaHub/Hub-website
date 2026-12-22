import QuartiereLandingPage from "../components/QuartiereLandingPage";
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../utils/prezziChiaia";

/*
 * Landing "agenzia immobiliare a Napoli, Chiaia".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareChiaiaNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="Chiaia"
      slug="chiaia"
      heroEyebrow="Agenzia Immobiliare a Napoli, Chiaia"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">Chiaia</span>.</>}
      heroSubtitle="Compra o vendi casa a Chiaia con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Vomero", "Posillipo", "Mergellina", "Fuorigrotta", "Arenella", "Colli Aminei"]}
      nearbyAreas={[
        { name: "Mergellina", slug: "mergellina" },
        { name: "Posillipo", slug: "posillipo" },
        { name: "Vomero", slug: "vomero" },
        { name: "Fuorigrotta", slug: "fuorigrotta" },
        { name: "Arenella", slug: "arenella" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a Chiaia, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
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
        "Chiaia è uno dei quartieri più prestigiosi e centrali di Napoli, affacciato sul lungomare e delimitato dalla Riviera di Chiaia, da via dei Mille e da Piazza dei Martiri. La sua posizione — a ridosso del mare, della Villa Comunale e a pochi passi dal centro storico e dal Vomero, con cui è collegata dalla funicolare di Chiaia — la rende una delle zone più richieste sia per chi cerca la residenza principale sia per chi investe in un immobile da valorizzare. La concentrazione di boutique, gallerie d'arte, ristoranti e uffici professionali ne fa anche uno dei quartieri più vivi durante la giornata, oltre che uno dei più eleganti della città.",
        "Il patrimonio immobiliare è in larga parte composto da palazzi signorili di fine Ottocento e primo Novecento, con soffitti alti, decorazioni d'epoca e affacci prestigiosi lungo strade come via Filangieri, via Carlo Poerio e i vicoli intorno a Piazza dei Martiri. Non mancano edifici più moderni, soprattutto verso Mergellina, mentre le zone di via Bisignano e via Belledonne alle Riviere, cuore della vita serale del quartiere, restano tra le più vivaci e frequentate della città. Molti di questi palazzi sono sottoposti a vincoli architettonici o di tutela, un aspetto che va sempre verificato prima di pianificare ristrutturazioni importanti.",
        "Sul fronte dei prezzi, a Chiaia una media sola dice poco: i valori cambiano molto da una strada all'altra e anche dentro la stessa strada. Contano il palazzo, il piano, l'ascensore, l'affaccio e lo stato della casa. Per questo partiamo dalle vendite vicino a tre strade simbolo del quartiere, che trovi nella tabella con fonte e data.",
        "La domanda arriva sia da acquirenti napoletani di fascia alta sia da chi investe in immobili da destinare alla locazione turistica o residenziale, vista la forte attrattività turistica e commerciale della zona. Prima di procedere con un investimento a scopo locativo è comunque opportuno verificare la normativa comunale e condominiale aggiornata, che negli ultimi anni ha introdotto vincoli più stringenti in diverse aree della città. Non mancano infine acquirenti stranieri, attratti dalla combinazione di centralità, mare e patrimonio storico che rende Chiaia difficilmente paragonabile ad altre zone della città.",
        "Per chi vende un immobile a Chiaia, la documentazione storica dell'edificio richiede spesso un'attenzione particolare, trattandosi in molti casi di palazzi vincolati o con vincoli paesaggistici legati alla vicinanza al lungomare. Per questo conviene controllare provenienza, planimetria, titoli edilizi e vincoli prima di pubblicare l'annuncio.",
      ]}
      priceTableTitle={TITOLO_PREZZI}
      priceTableHeaders={["Vendite", "Metà centrale delle vendite"]}
      priceTableNote={<>{NOTA_PREZZI} Il dettaglio è in <a href="/hub24/prezzi-case-chiaia" style={{ color: "#C9A15A" }}>prezzi delle case a Chiaia su HUB 24</a>.</>}
      priceTable={PREZZI.map(([via, vendite, fascia]) => ({ via, tipico: String(vendite), massimo: fascia }))}
      faq={[
        {
          q: "Quanto vale un appartamento a Chiaia?",
          a: "Dipende molto dalla strada, dallo stato, dal piano e dalla vista. Nelle compravendite di appartamenti degli ultimi 24 mesi la metà centrale delle vendite va da 3.440 a 7.470 €/mq vicino a via dei Mille (19 vendite), da 3.670 a 6.500 €/mq vicino a piazza dei Martiri (25) e da 4.200 a 5.510 €/mq vicino a via Mergellina (12). Fonte: euromq, compravendite, dati rilevati il 18 dicembre 2026. Sono valori indicativi: per la tua casa servono un sopralluogo e il controllo dei documenti.",
        },
        {
          q: "Qual è la differenza tra Chiaia e Riviera di Chiaia?",
          a: "Chiaia è il quartiere nel suo complesso, mentre la Riviera di Chiaia è il viale che costeggia la Villa Comunale verso il mare. Il valore di una casa sulla Riviera dipende molto dal palazzo, dal piano e dall'affaccio.",
        },
        {
          q: "Chiaia è adatta per un investimento locativo?",
          a: "Sì, per la forte attrattività turistica, ma è opportuno verificare la normativa comunale e condominiale aggiornata sugli affitti brevi prima di acquistare a scopo di investimento.",
        },
        {
          q: "Come si raggiunge Chiaia dal Vomero?",
          a: "Chiaia è collegata al Vomero dalla funicolare omonima, oltre che da diverse linee bus, ed è raggiungibile a piedi dal centro storico in pochi minuti lungo via Toledo e i quartieri limitrofi.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Chiaia | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Chiaia, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valutazioni su dati reali di mercato. Richiedi una consulenza.",
      }}
    />
  );
}
