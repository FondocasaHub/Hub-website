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
      alsoServesAreas={["Vomero", "Chiaia", "Posillipo", "Arenella", "Fuorigrotta"]}
      nearbyAreas={[
        { name: "Chiaia", slug: "chiaia" },
        { name: "Posillipo", slug: "posillipo" },
        { name: "Vomero", slug: "vomero" },
        { name: "Arenella", slug: "arenella" },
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
        "Mergellina è il quartiere affacciato sul mare tra Chiaia e Posillipo, riconoscibile dal porticciolo con l'approdo degli aliscafi per Capri, Ischia e Procida, dalla passeggiata di via Caracciolo e da piazza Sannazaro. È uno dei punti di riferimento della vita serale napoletana, con ristoranti di pesce, locali storici e un lungomare tra i più frequentati della città, ma resta anche uno snodo di collegamento: da qui parte la funicolare di Mergellina, che sale fino al Vomero in pochi minuti.",
        "Il patrimonio immobiliare è composto in prevalenza da palazzi dei primi del Novecento e del dopoguerra lungo via Mergellina e via Caracciolo, spesso con vista mare sul golfo e su Posillipo, accanto a qualche edificio più recente nelle traverse verso l'interno. Gli affacci sul mare e i piani alti pesano molto sul valore, più che in altre zone della città: due appartamenti nello stesso palazzo possono avere prezzi anche molto diversi a seconda del lato e del piano.",
        "Sul fronte dei prezzi, a Mergellina il range è ampio quanto a Chiaia: conta il palazzo, l'affaccio, il piano e lo stato della casa. Per questo partiamo dalle vendite vicino a due riferimenti del quartiere, che trovi nella tabella con fonte e data.",
        "La domanda arriva sia da chi cerca la residenza principale con vista mare o funicolare a due passi, sia da chi investe in un immobile da destinare alla locazione turistica, vista la vicinanza al porto degli aliscafi e al lungomare. Prima di procedere con un investimento a scopo locativo resta comunque opportuno verificare la normativa comunale e condominiale aggiornata sugli affitti brevi.",
        "Per chi vende un immobile a Mergellina, trattandosi spesso di palazzi storici vicini alla costa, conviene verificare in anticipo eventuali vincoli paesaggistici legati alla fascia costiera, oltre alla provenienza, alla planimetria e ai titoli edilizi: lo stesso controllo documentale che consigliamo prima di pubblicare l'annuncio in ogni zona di Napoli.",
      ]}
      priceTableTitle={TITOLO_PREZZI}
      priceTableHeaders={["Vendite", "Metà centrale delle vendite"]}
      priceTableNote={NOTA_PREZZI}
      priceTable={PREZZI.map(([via, vendite, fascia]) => ({ via, tipico: String(vendite), massimo: fascia }))}
      faq={[
        {
          q: "Quanto vale un appartamento a Mergellina?",
          a: "Dipende molto dalla strada, dallo stato, dal piano e dalla vista mare. Nelle compravendite di appartamenti degli ultimi 24 mesi la metà centrale delle vendite va da 4.200 a 5.510 €/mq vicino a via Mergellina (12 vendite) e da 3.180 a 5.320 €/mq vicino a piazza Sannazaro (18). Fonte: euromq, compravendite, dati rilevati il 20 dicembre 2026. Sono valori indicativi: per la tua casa servono un sopralluogo e il controllo dei documenti.",
        },
        {
          q: "Mergellina è considerata parte di Chiaia?",
          a: "Amministrativamente Mergellina rientra nella municipalità di Chiaia, ma è un quartiere riconoscibile a sé, con un'identità propria legata al porticciolo degli aliscafi, al lungomare e alla funicolare.",
        },
        {
          q: "Mergellina è adatta per un investimento locativo?",
          a: "Sì, per la vicinanza al porto degli aliscafi e al lungomare, ma è opportuno verificare la normativa comunale e condominiale aggiornata sugli affitti brevi prima di acquistare a scopo di investimento.",
        },
        {
          q: "Come si raggiunge Mergellina dal Vomero e dal resto di Napoli?",
          a: "Mergellina è collegata al Vomero dalla funicolare omonima, oltre che da diverse linee bus, ed è raggiungibile a piedi da Chiaia lungo via Caracciolo in pochi minuti.",
        },
        {
          q: "Quanto tempo serve per vendere casa a Mergellina?",
          a: "Dipende soprattutto dal prezzo di partenza, dalla documentazione e dal marketing dell'immobile. Con Zero Vincoli 60, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei valutati dal nostro team vendita, pubblichiamo l'annuncio entro 15 giorni dalla firma e dopo 60 giorni dalla pubblicazione puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni. Un immobile con carte in regola e prezzo in linea con il mercato si vende generalmente più rapidamente.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, Mergellina | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona Mergellina, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valutazioni su dati reali di mercato. Richiedi una consulenza.",
        // Manca ancora un'immagine dedicata a Mergellina in public/images/og/:
        // riusiamo quella di Chiaia (quartiere confinante) per evitare un'anteprima
        // rotta sui social. Da sostituire quando sarà pronta una og-image propria.
        ogImage: "https://www.fondocasahub.com/images/og/quartiere-chiaia.jpg",
      }}
    />
  );
}
