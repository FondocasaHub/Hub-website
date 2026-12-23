import QuartiereLandingPage from "../components/QuartiereLandingPage";
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../utils/prezziSanCarloAllArena";

/*
 * Landing "agenzia immobiliare a Napoli, San Carlo all'Arena".
 * Vedi nota contenuti in AgenziaImmobiliareVomeroNapoli.jsx: le cifre di
 * mercato non verificate restano tra [PLACEHOLDER: ...].
 */

export default function AgenziaImmobiliareSanCarloAllArenaNapoli() {
  return (
    <QuartiereLandingPage
      quartiere="San Carlo all'Arena"
      slug="san-carlo-all-arena"
      heroEyebrow="Agenzia Immobiliare a Napoli, San Carlo all'Arena"
      heroTitle={<>Agenzia immobiliare a Napoli,<br/>zona <span className="accent">San Carlo all'Arena</span>.</>}
      heroSubtitle="Compra o vendi casa a San Carlo all'Arena con un'agenzia guidata dal CEO e fondatore attivo dal 1999 sul mercato immobiliare di Napoli. Valutazione gratuita e servizio integrato immobiliare, mutuo e assicurazione."
      heroPills={["Esperienza dal 1999", "Valutazione gratuita", "Via Pietro Mascagni 35"]}
      alsoServesAreas={["Colli Aminei", "Centro Storico", "Vomero", "Arenella", "Chiaia"]}
      nearbyAreas={[
        { name: "Colli Aminei", slug: "colli-aminei" },
        { name: "Centro Storico", slug: "centro-storico" },
        { name: "Vomero", slug: "vomero" },
        { name: "Arenella", slug: "arenella" },
      ]}
      whyUsPoints={[
        {
          icon: "🏠",
          title: "Esperienza dal 1999 sul mercato di Napoli",
          desc: "Dalla sede di Via Pietro Mascagni 35 seguiamo compravendite anche a San Carlo all'Arena, con il metodo costruito sull'esperienza del CEO e fondatore, nel settore dal 1999.",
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
        "San Carlo all'Arena è uno dei trenta quartieri di Napoli, a nord del centro storico, tra la Sanità, Capodimonte e Colli Aminei. Il suo cuore è piazza Carlo III, dominata dal Real Albergo dei Poveri, uno dei più grandi edifici settecenteschi d'Europa, mentre verso sud il quartiere sfuma in via Foria, affacciata sull'Orto Botanico e sul Museo Archeologico Nazionale, al confine con il centro storico. È un quartiere prevalentemente residenziale e popolare, con un buon equilibrio tra vivibilità, servizi di prossimità e collegamenti verso il resto della città.",
        "Il patrimonio immobiliare è misto: lungo le arterie principali come piazza Carlo III e via Foria si trovano palazzi ottocenteschi di taglio più signorile, mentre nelle traverse e verso Miano e Capodimonte prevalgono edifici residenziali del dopoguerra, spesso con tagli medi adatti a famiglie. Il quartiere è attraversato anche da corso Amedeo di Savoia Duca d'Aosta, l'arteria che sale verso la collina di Capodimonte e il suo museo, uno dei punti di riferimento più noti della zona.",
        "Sul fronte dei prezzi, a San Carlo all'Arena i valori cambiano molto da una strada all'altra: contano il palazzo, il piano, l'ascensore e la vicinanza a piazza Carlo III o alla stazione Museo della Linea 1. Per questo partiamo dalle vendite vicino a due strade del quartiere, che trovi nella tabella con fonte e data.",
        "La domanda arriva soprattutto da chi cerca la prima casa a un prezzo più accessibile rispetto al centro storico o al Vomero, restando comunque ben collegato: la stazione Museo della metropolitana Linea 1 è a pochi passi da piazza Carlo III, e il quartiere è servito anche da diverse linee bus verso Centro Storico, Colli Aminei e Capodimonte. Non manca l'interesse di chi investe in piccoli tagli vicino alla fermata della metro, per la locazione a studenti e lavoratori.",
        "Per chi vende un immobile a San Carlo all'Arena, trattandosi spesso di edifici con più decenni di storia, conviene verificare con attenzione provenienza, planimetria e conformità edilizia prima di pubblicare l'annuncio, oltre allo stato dell'impiantistica nei palazzi più datati.",
      ]}
      priceTableTitle={TITOLO_PREZZI}
      priceTableHeaders={["Vendite", "Metà centrale delle vendite"]}
      priceTableNote={NOTA_PREZZI}
      priceTable={PREZZI.map(([via, vendite, fascia]) => ({ via, tipico: String(vendite), massimo: fascia }))}
      faq={[
        {
          q: "Quanto vale un appartamento a San Carlo all'Arena?",
          a: "Dipende molto dalla strada, dallo stato, dal piano e dalla vicinanza a piazza Carlo III o alla stazione Museo. Nelle compravendite di appartamenti degli ultimi 24 mesi la metà centrale delle vendite va da 1.345 a 2.178 €/mq vicino a piazza Carlo III (25 vendite) e da 875 a 2.037 €/mq vicino a via Santa Maria ai Monti (7 vendite, dato indicativo). Fonte: euromq, compravendite, dati rilevati il 23 dicembre 2026. Sono valori indicativi: per la tua casa servono un sopralluogo e il controllo dei documenti.",
        },
        {
          q: "San Carlo all'Arena e la Sanità sono lo stesso quartiere?",
          a: "No, sono due dei trenta quartieri di Napoli, confinanti: la Sanità si trova più a sud-ovest, verso il centro storico, mentre San Carlo all'Arena si estende da piazza Carlo III verso Capodimonte e Colli Aminei. Vengono talvolta confusi perché entrambi fanno parte della stessa area a nord del centro storico.",
        },
        {
          q: "San Carlo all'Arena è adatta per chi cerca la prima casa?",
          a: "Sì, è generalmente tra le zone con prezzi più accessibili rispetto al centro storico o al Vomero, con il vantaggio della stazione Museo della metropolitana Linea 1 a pochi passi da piazza Carlo III.",
        },
        {
          q: "Come si raggiunge San Carlo all'Arena dal resto di Napoli?",
          a: "Il quartiere è servito dalla stazione Museo della Linea 1 della metropolitana e da diverse linee bus, con collegamenti diretti verso il centro storico, Colli Aminei e la collina di Capodimonte tramite corso Amedeo di Savoia Duca d'Aosta.",
        },
      ]}
      seo={{
        title: "Agenzia Immobiliare a Napoli, San Carlo all'Arena | FondoCasa Hub",
        description: "Compra o vendi casa a Napoli, zona San Carlo all'Arena, con FondoCasa Hub: CEO e fondatore nel settore dal 1999 e valutazioni su dati reali di mercato. Richiedi una consulenza.",
      }}
    />
  );
}
