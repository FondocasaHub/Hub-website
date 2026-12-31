import { Helmet } from "react-helmet-async";
import ModuloValutazioneQuartiere, { stiliModulo } from "../components/ModuloValutazioneQuartiere";
import RegaloVendo from "../components/RegaloVendo";
import GoogleReviews from "../components/GoogleReviews";
import { TESTIMONIALS } from "../config/testimonials";
import COLORS from "../config/colors";
import { ORG_REF, WEBSITE_ID, SITE, TEAM, FAMIGLIE_ASSISTITE, ANNO_INIZIO_TITOLARE, TITOLARE, RAGIONE_SOCIALE, DATA_COSTITUZIONE_TESTO } from "../config/azienda";
import { PREZZI, TITOLO_PREZZI, NOTA_PREZZI } from "../utils/prezziVomero";

/*
 * Landing "agenzia immobiliare Vomero" (Fase 2B, dicembre 2026).
 * Pagina dedicata: è il modello da far approvare prima di estenderlo alle altre
 * landing, che continuano a usare QuartiereLandingPage.jsx.
 *
 * Regole dei contenuti:
 *  - servizi per chi vende, 15 giorni, zone e origine dei prezzi: confermati dal
 *    titolare il 3/12/2026. Prezzi per strada: compravendite rilevate con euromq il 3/12/2026 (vedi utils/prezziVomero.js);
 *  - nessuna promessa di prezzo o di tempi di vendita, nessun costo o percentuale;
 *  - il 1999 è del titolare, non della società; mai "21 dipendenti";
 *  - territorio: fonti nel report/fase-2b-vomero-audit.md.
 * I testi delle FAQ sono gli stessi nella pagina e nel JSON-LD.
 */

const URL_PAGINA = `${SITE}/agenzia-immobiliare-vomero-napoli`;
const TITLE = "Agenzia Immobiliare Vomero, Napoli | FondoCasa Hub";
const DESC = "Agenzia immobiliare al Vomero, in Via Pietro Mascagni 35. Vendi casa con documenti verificati e un piano marketing completo. Valutazione gratuita.";
const OG_IMAGE = `${SITE}/images/og/quartiere-vomero.jpg`;
const PHONE = "+3908118653202";
const PHONE_DISPLAY = "081 18653202";

const PLACE_ID = "ChIJ9QSKiKcJOxMRO3--jorfbQw";
const URL_MAPPA = `https://www.google.com/maps/place/?q=place_id:${PLACE_ID}`;
const URL_RECENSIONI = `https://search.google.com/local/reviews?placeid=${PLACE_ID}`;

// Stessi orari di openingHoursSpecification in index.html: se cambiano, vanno aggiornati in entrambi.
const ORARI = [
  ["Da lunedì a venerdì", "9:00–19:00"],
  ["Sabato", "9:30–13:00"],
];

const CONFRONTO = [
  ["Su quali vendite si basa la valutazione?", "Chiedi strade, periodo e fonte. I prezzi degli annunci non sono prezzi di vendita."],
  ["Chi controlla i documenti, e quando?", "Le difformità catastali e urbanistiche è meglio trovarle prima della trattativa."],
  ["Quali attività sono comprese?", "Foto, video, portali, visite: fatti dare l'elenco."],
  ["In quali tempi vengono svolte?", "Noi realizziamo due diligence e piano marketing entro 15 giorni dalla firma dell'incarico. È un impegno sulle attività, non sui tempi di vendita."],
  ["Come puoi recedere?", "Leggi durata, condizioni e penali prima di firmare."],
];

const PASSI = [
  ["Confronto iniziale", "Ci racconti perché vendi, con quali tempi e che cosa ti preoccupa. Puoi farlo in agenzia o per telefono."],
  ["Analisi dell'immobile", "Vediamo la casa: piano, affaccio, stato, distribuzione, ascensore, pertinenze e condominio."],
  ["Valutazione", "Confrontiamo l'immobile con i prezzi reali di vendita della zona e ti spieghiamo come arriviamo al valore."],
  ["Verifica dei documenti", "Dopo l'incarico facciamo la due diligence urbanistica e catastale, per far emergere eventuali difformità prima della trattativa e non davanti al notaio."],
  ["Strategia di vendita", "Definiamo con te prezzo di partenza, tipo di acquirente e calendario delle attività."],
  ["Presentazione", "Foto, video, video a 360 gradi, riprese con drone dove consentite, reel e testo dell'annuncio."],
  ["Richieste e visite", "Pubblichiamo sui principali portali, contattiamo gli acquirenti già prequalificati della nostra banca dati e organizziamo visite e Open House."],
  ["Trattativa", "Ti presentiamo le proposte, ne valutiamo con te condizioni e solidità. La decisione resta sempre tua."],
  ["Fino al rogito", "Seguiamo i passaggi tra la proposta accettata e l'atto, insieme al notaio e alle altre figure coinvolte."],
];

const MARKETING = [
  ["Due diligence", "Controllo dei documenti urbanistici e catastali"],
  ["Foto e video", "Servizio fotografico, video e video a 360 gradi"],
  ["Drone e reel", "Riprese dall'alto dove consentite e contenuti brevi per i social"],
  ["Annuncio", "Testo e montaggio curati per l'immobile"],
  ["Portali", "Immobiliare.it, Idealista, Casa.it e altri portali principali"],
  ["Open House e banca dati", "Promozione dell'Open House e chiamate agli acquirenti prequalificati"],
];

// Agenzia delle Entrate, OMI, Statistiche regionali 2026 Campania, tabella 23 (NTN 2025 e variazione sul 2024).
// Per il 2026 l'Agenzia pubblica per ora solo il totale di Napoli: il dettaglio per zona va aggiunto quando esce.
const VENDITE_2025 = [
  ["San Martino, via Luca Giordano, via Scarlatti", "158", "+2,4%"],
  ["Piazza Medaglie d'Oro, via Cilea, piazza Quattro Giornate", "283", "-6,0%"],
  ["Vomero Alto, via Castellino, Parco Omodeo, via Fontana, via San Domenico", "546", "+8,5%"],
];

const AREE = [
  ["Piazza Vanvitelli, via Scarlatti e via Luca Giordano", "Il cuore commerciale del quartiere, con tratti pedonali e la stazione Vanvitelli della linea 1. Qui contano molto il piano, l'affaccio e lo stato dell'edificio."],
  ["San Martino", "La parte orientale, verso la Certosa e Castel Sant'Elmo. Vista e accessibilità possono cambiare da un palazzo all'altro: vanno valutate sul posto."],
  ["Quattro Giornate e via Cilea", "L'area occidentale, servita dalla stazione Quattro Giornate della linea 1. Ascensore, posto auto e spazi esterni sono tra le prime cose da verificare."],
  ["Via Aniello Falcone", "La strada panoramica che scende verso il confine con Chiaia. L'affaccio è un elemento da documentare bene già nella presentazione."],
];

const FAQ = [
  {
    q: "Come si vende un appartamento al Vomero?",
    a: "Si parte da un confronto e da una valutazione, poi si verificano i documenti, si prepara la presentazione dell'immobile e si gestiscono richieste, visite e trattativa fino al rogito. Con FondoCasa Hub la due diligence dei documenti e il piano marketing vengono realizzati entro 15 giorni dalla firma dell'incarico. I tempi di vendita dipendono invece dal mercato, dal prezzo e dall'immobile, e non possono essere garantiti.",
  },
  {
    q: "Come viene valutata una casa al Vomero?",
    a: "Guardiamo i prezzi reali di vendita della zona e li confrontiamo con le caratteristiche della tua casa: strada, piano, ascensore, affaccio, stato, pertinenze e situazione dei documenti. I prezzi reali di vendita sono diversi sia dalle quotazioni OMI, che sono intervalli per zona, sia dai prezzi richiesti negli annunci.",
  },
  {
    q: "Quanto vale una casa al Vomero?",
    a: `Dipende dalla strada e dalle condizioni dell'immobile. Nelle vendite reali rilevate con euromq il 3 dicembre 2026 il valore centrale va dai ${PREZZI[2][3]} di via Cilea ai ${PREZZI[1][3]} di via Luca Giordano (dati completi nella tabella più in alto in questa pagina). Per una stima sul tuo immobile serve un sopralluogo: la valutazione è gratuita.`,
  },
  {
    q: "Quanto tempo serve per vendere casa al Vomero?",
    a: "Dipende da zona, prezzo di partenza, documentazione e stato dell'immobile: non diamo una data garantita. Con Zero Vincoli 60, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei, i primi 60 giorni dalla pubblicazione dell'annuncio seguono un piano di attività definito da contratto: se al termine non sei soddisfatto del servizio, o se non abbiamo svolto tutte le attività previste, puoi recedere dall'incarico senza penali.",
  },
  {
    q: "Quali documenti servono per vendere casa?",
    a: "Di solito servono l'atto di provenienza, la visura e la planimetria catastale, i titoli edilizi, l'attestato di prestazione energetica (APE), i documenti d'identità e le informazioni sul condominio. Se ci sono un mutuo, una successione o una donazione servono anche i documenti relativi. L'elenco esatto dipende dall'immobile.",
  },
  {
    q: "Quanto costa affidarsi a un'agenzia immobiliare?",
    a: "Le condizioni economiche dipendono dall'incarico e dai servizi compresi. Te le illustriamo nel confronto iniziale e le trovi scritte nell'incarico, prima di firmare. La valutazione dell'immobile è gratuita.",
  },
  {
    q: "Posso vendere casa se ho ancora il mutuo?",
    a: "Sì. Nella maggior parte dei casi il debito residuo viene estinto al momento del rogito con una parte del prezzo, e l'ipoteca viene poi cancellata. In alternativa l'acquirente può subentrare nel mutuo, se la banca è d'accordo. È bene chiedere presto alla banca il conteggio del debito residuo.",
  },
  {
    q: "Chi compra può avere assistenza per il mutuo?",
    a: "Sì. Nella stessa sede opera WeUnit Spa, broker del credito che confronta oltre 20 banche: l'acquirente può fare la prequalifica creditizia direttamente in agenzia e confrontare le soluzioni di mutuo. La decisione sul finanziamento spetta sempre alla banca.",
  },
  {
    q: "FondoCasa Hub si occupa anche di affitti al Vomero?",
    a: "Sì, seguiamo locazioni residenziali e commerciali, dalla promozione dell'immobile alla firma del contratto. La registrazione del contratto è un servizio a pagamento a parte. Non offriamo la gestione continuativa dell'immobile.",
  },
];

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${URL_PAGINA}#pagina`,
    "url": URL_PAGINA,
    "name": TITLE,
    "description": DESC,
    "inLanguage": "it-IT",
    "isPartOf": { "@id": WEBSITE_ID },
    "about": ORG_REF,
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE}/` },
        { "@type": "ListItem", "position": 2, "name": "Agenzia immobiliare al Vomero", "item": URL_PAGINA },
      ],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Vendita e acquisto di case al Vomero, Napoli",
    "serviceType": "Intermediazione immobiliare",
    "url": URL_PAGINA,
    "provider": ORG_REF,
    "areaServed": [
      { "@type": "Place", "name": "Vomero, Napoli" },
      { "@type": "City", "name": "Napoli" },
    ],
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": FAQ.map(({ q, a }) => ({
    "@type": "Question",
    "name": q,
    "acceptedAnswer": { "@type": "Answer", "text": a },
  })),
};

const stili = `
  /* Font caricato da index.html (link preconnect+stylesheet), non più via @import qui */
  .v-root { font-family: 'Jost', sans-serif; background: #0A1628; color: #F8F8F8; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
  .v-root section[id] { scroll-margin-top: 80px; }
  .v-root a:focus-visible, .v-root summary:focus-visible, .v-root button:focus-visible { outline: 2px solid #E2C97E; outline-offset: 3px; }
  .v-nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 48px; background: rgba(10,22,40,0.95); border-bottom: 1px solid rgba(201,168,76,0.2); }
  .v-logo { font-family: 'Playfair Display', serif; font-size: 1.1rem; font-weight: 700; color: #C9A84C; text-decoration: none; }
  .v-logo span { color: #F8F8F8; font-weight: 400; }
  .v-nav-links { display: flex; gap: 26px; }
  .v-nav-links a { color: rgba(248,248,248,0.85); text-decoration: none; font-size: 0.92rem; }
  .v-nav-links a:hover { color: #E2C97E; }
  .v-btn { display: inline-block; padding: 15px 28px; border-radius: 2px; font-weight: 600; font-size: 0.95rem; text-decoration: none; border: 1px solid #C9A84C; }
  .v-btn-oro { background: #C9A84C; color: #0A1628; }
  .v-btn-oro:hover { background: #E2C97E; }
  .v-btn-vuoto { color: #F8F8F8; }
  .v-btn-vuoto:hover { color: #E2C97E; }
  .v-nav .v-btn { padding: 10px 20px; font-size: 0.88rem; white-space: nowrap; }
  .v-btns { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 32px; }
  .v-hero { padding: 130px 24px 80px; background: linear-gradient(135deg, #0A1628 0%, #0d1f3a 100%); }
  .v-hero-in { max-width: 1120px; margin: 0 auto; display: grid; grid-template-columns: 1.35fr 1fr; gap: 64px; align-items: center; }
  .v-hero img { width: 100%; height: auto; aspect-ratio: 760 / 807; object-fit: cover; border: 1px solid rgba(201,168,76,0.3); display: block; }
  .v-percorso { font-size: 0.88rem; color: rgba(248,248,248,0.8); margin-bottom: 24px; }
  .v-percorso a { color: #E2C97E; }
  .v-root h1 { font-family: 'Playfair Display', serif; font-size: clamp(2rem, 3.8vw, 3.2rem); font-weight: 700; line-height: 1.16; margin-bottom: 24px; }
  .v-root h2 { font-family: 'Playfair Display', serif; font-size: clamp(1.65rem, 2.8vw, 2.4rem); font-weight: 700; line-height: 1.22; margin-bottom: 20px; }
  .v-root h3 { font-size: 1.08rem; font-weight: 600; line-height: 1.4; margin-bottom: 8px; }
  .v-testo { font-size: 1.05rem; line-height: 1.75; color: rgba(248,248,248,0.86); margin-bottom: 18px; max-width: 760px; }
  .v-testo a, .v-nota a, .v-dati a { color: #E2C97E; }
  .v-sez { padding: 84px 24px; }
  .v-sez-chiara { background: #16243a; }
  .v-in { max-width: 1120px; margin: 0 auto; }
  .v-dati { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
  .v-dati li { border-top: 2px solid #C9A84C; padding-top: 16px; font-size: 0.96rem; line-height: 1.55; color: rgba(248,248,248,0.82); }
  .v-dati strong { display: block; color: #F8F8F8; font-size: 1.2rem; margin-bottom: 4px; }
  .v-sotto { font-size: 1.2rem; line-height: 1.5; color: #E2C97E; margin-bottom: 22px; }
  .v-sede { padding-top: 56px; padding-bottom: 56px; }
  .v-dati-3 { grid-template-columns: repeat(3, 1fr); }
  .v-passi { list-style: none; counter-reset: passo; padding: 0; margin: 36px 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px 40px; }
  .v-passi li { counter-increment: passo; }
  .v-passi li::before { content: counter(passo); display: block; font-family: 'Playfair Display', serif; font-size: 1.7rem; color: #C9A84C; margin-bottom: 6px; }
  .v-passi p, .v-griglia p { font-size: 0.98rem; line-height: 1.65; color: rgba(248,248,248,0.82); }
  .v-riquadro { border: 1px solid rgba(201,168,76,0.45); padding: 36px; margin-top: 12px; }
  .v-griglia { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px 36px; margin-top: 24px; }
  .v-griglia-2 { grid-template-columns: repeat(2, 1fr); }
  .v-griglia a { color: #E2C97E; }
  .v-tab { width: 100%; max-width: 760px; border-collapse: collapse; margin: 24px 0 16px; }
  .v-tab caption { text-align: left; font-weight: 600; padding-bottom: 10px; }
  .v-tab th, .v-tab td { text-align: left; padding: 13px 12px; border-bottom: 1px solid rgba(201,168,76,0.25); font-weight: 400; }
  .v-tab thead th { color: #E2C97E; font-weight: 600; font-size: 0.92rem; }
  .v-nota { font-size: 0.92rem; line-height: 1.65; color: rgba(248,248,248,0.78); max-width: 760px; margin-bottom: 18px; }
  .v-faq { max-width: 820px; }
  .v-faq details { border-bottom: 1px solid rgba(201,168,76,0.3); }
  .v-faq summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; gap: 20px; padding: 22px 0; }
  .v-faq summary::-webkit-details-marker { display: none; }
  .v-faq summary h3 { margin: 0; }
  .v-faq summary::after { content: '+'; color: #C9A84C; font-size: 1.5rem; line-height: 1; }
  .v-faq details[open] summary::after { content: '–'; }
  .v-faq details p { padding: 0 0 24px; line-height: 1.75; color: rgba(248,248,248,0.84); }
  .v-contatto { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }
  .v-zone { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
  .v-zone a { border: 1px solid rgba(201,168,76,0.45); padding: 9px 16px; color: #F8F8F8; text-decoration: none; font-size: 0.95rem; }
  .v-zone a:hover { color: #E2C97E; }
  .v-footer { background: #060e1a; padding: 44px 24px 110px; font-size: 0.92rem; line-height: 1.8; color: rgba(248,248,248,0.8); border-top: 1px solid rgba(201,168,76,0.2); }
  .v-footer .v-in { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 28px; }
  .v-footer a { color: #E2C97E; text-decoration: none; }
  .v-footer nav { display: flex; flex-wrap: wrap; gap: 6px 22px; max-width: 520px; }
  @media (max-width: 900px) {
    .v-nav { padding: 12px 20px; }
    .v-nav-links { display: none; }
    .v-hero { padding: 100px 20px 56px; }
    .v-hero-in, .v-contatto { grid-template-columns: 1fr; gap: 40px; }
    .v-hero img { aspect-ratio: 4 / 3; }
    .v-sez { padding: 60px 20px; }
    .v-dati, .v-passi, .v-griglia { grid-template-columns: 1fr 1fr; }
    .v-riquadro { padding: 26px 20px; }
  }
  @media (max-width: 600px) {
    .v-passi, .v-griglia, .v-griglia-2, .v-dati-3 { grid-template-columns: 1fr; }
    .v-btns .v-btn { width: 100%; text-align: center; }
    .v-tab th, .v-tab td { padding: 11px 6px; font-size: 0.92rem; }
  }
`;

export default function AgenziaImmobiliareVomeroNapoli() {
  return (
    <div className="v-root">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL_PAGINA} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL_PAGINA} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="FondoCasa Hub, agenzia immobiliare al Vomero, Napoli" />
        <meta property="og:locale" content="it_IT" />
        <meta property="og:site_name" content="FondoCasa Hub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="FondoCasa Hub" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      {/* Stili nell'HTML prerenderizzato: la pagina è già impaginata prima del JavaScript. */}
      <style dangerouslySetInnerHTML={{ __html: stili + stiliModulo }} />

      <header className="v-nav">
        <a href="/" className="v-logo">FondoCasa<span>Hub</span></a>
        <nav className="v-nav-links" aria-label="In questa pagina">
          <a href="#vendere">Vendere</a>
          <a href="#prezzi">Valutazione</a>
          <a href="#acquistare">Acquistare</a>
          <a href="#domande">Domande</a>
        </nav>
        <a href="#valutazione" className="v-btn v-btn-oro">Valuta casa</a>
      </header>

      <main>
        <section className="v-hero">
          <div className="v-hero-in">
            <div>
              <nav className="v-percorso" aria-label="Percorso">
                <a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Agenzia immobiliare al Vomero</span>
              </nav>
              <h1>Agenzia immobiliare al Vomero, Napoli</h1>
              <p className="v-sotto">Vendere e acquistare casa con FondoCasa Hub, in Via Pietro Mascagni 35</p>
              <p className="v-testo">
                FondoCasa Hub è un'agenzia immobiliare con sede al Vomero, in Via Pietro Mascagni 35. Aiuta i proprietari a vendere casa, con verifica dei documenti e un piano marketing completo, e chi cerca casa ad acquistarla.
              </p>
              <p className="v-testo">
                Nella stessa sede trovi anche la mediazione creditizia con WeUnit e la consulenza assicurativa con Henia. Lavoriamo al Vomero e in tutta Napoli.
              </p>
              <div className="v-btns">
                <a href="#valutazione" className="v-btn v-btn-oro">Richiedi una valutazione gratuita</a>
                <a href={`tel:${PHONE}`} className="v-btn v-btn-vuoto">Chiama {PHONE_DISPLAY}</a>
              </div>
            </div>
            <img src="/images/agenzia-vomero-ingresso-760.webp" width="760" height="807" fetchPriority="high" alt="Ingresso e vetrina dell'agenzia FondoCasa Hub in Via Pietro Mascagni 35 al Vomero, Napoli" />
          </div>
        </section>

        <section className="v-sez v-sez-chiara v-sede" id="sede">
          <div className="v-in">
            <h2>La nostra agenzia al Vomero</h2>
            <ul className="v-dati v-dati-3">
              <li><strong>Indirizzo</strong>FondoCasa Hub<br />Via Pietro Mascagni 35, 80128 Napoli<br /><a href={URL_MAPPA} target="_blank" rel="noopener noreferrer">Apri in Google Maps</a></li>
              <li><strong>Orari</strong>{ORARI.map(([g, o]) => <span key={g} style={{ display: "block" }}>{`${g}: ${o}`}</span>)}</li>
              <li><strong>Telefono</strong><a href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a><br /><a href={URL_RECENSIONI} target="_blank" rel="noopener noreferrer">Leggi le recensioni su Google</a></li>
            </ul>
          </div>
        </section>

        <section className="v-sez" id="vendere">
          <div className="v-in">
            <h2>Vendere casa al Vomero</h2>
            <p className="v-testo">
              Vendere bene significa arrivare alle visite con un prezzo motivato, i documenti controllati e una presentazione all'altezza della casa. Ecco come ti accompagniamo.
            </p>
            <ol className="v-passi">
              {PASSI.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
            <div className="v-riquadro">
              <h3>Che cosa facciamo entro 15 giorni dalla firma dell'incarico</h3>
              <p className="v-testo" style={{ marginBottom: 0 }}>
                I 15 giorni riguardano le attività che dipendono da noi, non il tempo necessario per vendere.
              </p>
              <div className="v-griglia">
                {MARKETING.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
              </div>
            </div>
            <p className="v-testo" style={{ marginTop: 32 }}>
              Vuoi approfondire? Leggi come lavoriamo quando devi <a href="/vendi-casa-vomero">vendere casa al Vomero</a>, la guida ai <a href="/blog/documenti-vendita-immobile-napoli">documenti per la vendita</a> e quella su <a href="/blog/tasse-costi-vendita-casa-napoli-2026">tasse e costi</a>.
            </p>
            <p className="v-testo">
              Con <a href="/zero-vincoli-60">Zero Vincoli 60</a>, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei, dopo 60 giorni dalla pubblicazione dell'annuncio puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni.
            </p>
          </div>
        </section>

        <section className="v-sez v-sez-chiara" id="prezzi">
          <div className="v-in">
            <h2>Quanto vale una casa al Vomero</h2>
            <p className="v-testo">
              Il valore dipende dalla strada, ma anche da piano, ascensore, affaccio, stato e documenti. Per questo partiamo dai prezzi a cui le case sono state davvero vendute, non da quelli richiesti negli annunci.
            </p>
            <table className="v-tab">
              <caption>{TITOLO_PREZZI}</caption>
              <thead><tr><th scope="col">Strada</th><th scope="col">Vendite rilevate</th><th scope="col">Valore centrale</th><th scope="col">Dal più basso al più alto</th></tr></thead>
              <tbody>
                {PREZZI.map(([via, v2025, v2026, centrale, intervallo]) => <tr key={via}><th scope="row">{via}</th><td>{`${v2025} nel 2025, ${v2026} nel 2026`}</td><td>{centrale}</td><td>{intervallo}</td></tr>)}
              </tbody>
            </table>
            <p className="v-nota">
              {NOTA_PREZZI}
            </p>
            <p className="v-testo">
              Vuoi il dettaglio per superficie e il confronto con le quotazioni ufficiali? Leggi <a href="/hub24/prezzi-case-vomero">i prezzi delle case al Vomero su HUB 24</a>.
            </p>
            <h3 style={{ marginTop: 40 }}>Quante case si vendono al Vomero</h3>
            <table className="v-tab">
              <caption>Abitazioni vendute nel 2025 nelle zone del Vomero e dintorni</caption>
              <thead><tr><th scope="col">Zona</th><th scope="col">Vendite 2025</th><th scope="col">Rispetto al 2024</th></tr></thead>
              <tbody>
                {VENDITE_2025.map(([zona, vendite, variazione]) => <tr key={zona}><th scope="row">{zona}</th><td>{vendite}</td><td>{variazione}</td></tr>)}
              </tbody>
            </table>
            <p className="v-testo">
              Nel 2026 i dati ufficiali per zona non sono ancora usciti. Per tutta Napoli, nei primi sei mesi dell'anno, le abitazioni vendute sono state 4.323: 2.087 nel primo trimestre e 2.236 nel secondo.
            </p>
            <p className="v-nota">
              Fonte: Agenzia delle Entrate, Osservatorio del Mercato Immobiliare, <a href="https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/pubblicazioni/statistiche-regionali" target="_blank" rel="noopener noreferrer">Statistiche regionali 2026 Campania</a> e <a href="https://www.agenziaentrate.gov.it/portale/statistiche-trimestrali-2026" target="_blank" rel="noopener noreferrer">statistiche trimestrali 2026</a>. Le vendite sono transazioni normalizzate: se si vende metà di una casa, conta 0,5. Le zone sono quelle dell'Agenzia e comprendono anche una parte dell'Arenella. Questi numeri riguardano tutto il mercato, non le vendite di FondoCasa Hub, e sono separati dai prezzi per strada qui sopra.
            </p>
            <p className="v-testo">
              La valutazione è gratuita. Puoi iniziare da qui sotto oppure dalla pagina <a href="/valuta-il-tuo-immobile">Valuta il tuo immobile</a>. Per capire il metodo, leggi <a href="/blog/valutazione-immobile-napoli">come si valuta una casa a Napoli</a>.
            </p>
          </div>
        </section>

        <section className="v-sez" id="acquistare">
          <div className="v-in">
            <h2>Acquistare casa al Vomero</h2>
            <p className="v-testo">
              Partiamo da quello che ti serve davvero: zona, spazi, piano, collegamenti e budget. Ti proponiamo gli immobili in linea con la ricerca, organizziamo le visite e ti aiutiamo a leggere le informazioni disponibili prima di fare una proposta.
            </p>
            <p className="v-testo">
              Se ti serve un finanziamento, è utile verificare il budget prima di iniziare le visite. Nella stessa sede trovi la prequalifica creditizia con WeUnit Spa, broker del credito che confronta oltre 20 banche: puoi farla direttamente in agenzia o approfondire con il nostro <a href="/consulente-mutuo-napoli">consulente per il mutuo a Napoli</a>.
            </p>
            <p className="v-testo">
              Seguiamo anche chi vuole acquistare tramite <a href="/aste-immobiliari-napoli">aste immobiliari a Napoli</a> e chi cerca <a href="/costruttori">nuove costruzioni</a>.
            </p>
            <p className="v-testo">
              Cerchi una casa in affitto o vuoi affittare la tua? Trovi tutto nella pagina dedicata agli <a href="/affitti-vomero-napoli">affitti al Vomero</a>.
            </p>
          </div>
        </section>

        <section className="v-sez v-sez-chiara">
          <div className="v-in">
            <h2>Immobiliare, mutuo e assicurazione nella stessa sede</h2>
            <p className="v-testo">Tre attività distinte, ciascuna con il proprio ruolo. Scegli tu se e quali utilizzare.</p>
            <div className="v-griglia">
              <div><h3>FondoCasa Hub</h3><p>Intermediazione immobiliare: vendita, acquisto e locazioni residenziali e commerciali.</p></div>
              <div><h3>WeUnit</h3><p>Broker del credito, con oltre 20 banche confrontate: prequalifica creditizia in sede per chi deve finanziare l'acquisto. L'approvazione del mutuo spetta alla banca.</p></div>
              <div><h3>Henia</h3><p>Consulenza assicurativa per la casa, il mutuo e la protezione della famiglia.</p></div>
            </div>
          </div>
        </section>

        <section className="v-sez">
          <div className="v-in">
            <h2>Il Vomero, zona per zona</h2>
            <p className="v-testo">
              Il Vomero è un quartiere collinare di Napoli e forma con l'Arenella la Municipalità 5. È servito dalla linea 1 della metropolitana, con le stazioni Vanvitelli e Quattro Giornate, e dalle funicolari Centrale, di Chiaia e di Montesanto.
            </p>
            <div className="v-griglia v-griglia-2">
              {AREE.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
            </div>
            <h3 style={{ marginTop: 44 }}>Lavoriamo in tutta Napoli</h3>
            <p className="v-testo">
              Vuoi il quadro completo di tutte le zone che seguiamo? Vai alla pagina <a href="/agenzia-immobiliare-napoli">Agenzia immobiliare a Napoli</a>.
            </p>
            <div className="v-zone">
              <a href="/agenzia-immobiliare-arenella-napoli">Arenella</a>
              <a href="/agenzia-immobiliare-colli-aminei-napoli">Colli Aminei</a>
              <a href="/agenzia-immobiliare-chiaia-napoli">Chiaia</a>
              <a href="/agenzia-immobiliare-mergellina-napoli">Mergellina</a>
              <a href="/agenzia-immobiliare-posillipo-napoli">Posillipo</a>
              <a href="/agenzia-immobiliare-fuorigrotta-napoli">Fuorigrotta</a>
              <a href="/agenzia-immobiliare-soccavo-napoli">Soccavo</a>
              <a href="/agenzia-immobiliare-centro-storico-napoli">Centro Storico</a>
              <a href="/agenzia-immobiliare-bagnoli-napoli">Bagnoli</a>
              <a href="/agenzia-immobiliare-san-carlo-all-arena-napoli">San Carlo all'Arena</a>
            </div>
          </div>
        </section>

        <section className="v-sez v-sez-chiara">
          <div className="v-in">
            <h2>Chi siamo</h2>
            <p className="v-testo">
              FondoCasa Hub è il progetto di {RAGIONE_SOCIALE}, società costituita il {DATA_COSTITUZIONE_TESTO} e amministrata da {TITOLARE}. Conosci le persone e la sede nella pagina <a href="/chi-siamo">Chi siamo</a>.
            </p>
            <ul className="v-dati" style={{ marginTop: 32 }}>
              <li><strong>Dal {ANNO_INIZIO_TITOLARE}</strong>{TITOLARE} lavora nel settore immobiliare e creditizio</li>
              <li><strong>{TEAM.totale} persone</strong>professionisti e collaboratori, di cui {TEAM.immobiliare} nell'area immobiliare</li>
              <li><strong>{FAMIGLIE_ASSISTITE} famiglie</strong>assistite tra immobile, credito e assicurazione</li>
              <li><strong>Al Vomero</strong>Via Pietro Mascagni 35, 80128 Napoli</li>
            </ul>
          </div>
        </section>

        <GoogleReviews colors={COLORS} dark fallback={TESTIMONIALS} titolo={<>Le parole dei <span style={{ color: COLORS.GOLD }}>nostri clienti</span></>} />

        <section className="v-sez v-sez-chiara" id="confronto">
          <div className="v-in">
            <h2>Agenzie immobiliari al Vomero: come confrontarle</h2>
            <p className="v-testo">
              Al Vomero lavorano molte agenzie. Prima di firmare un incarico, fai a tutte le stesse cinque domande e chiedi risposte scritte.
            </p>
            <ol className="v-passi" style={{ marginBottom: 0 }}>
              {CONFRONTO.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="v-sez" id="domande">
          <div className="v-in">
            <h2>Domande frequenti</h2>
            <div className="v-faq">
              {FAQ.map(({ q, a }) => (
                <details key={q}>
                  <summary><h3>{q}</h3></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <div style={{ padding: "0 20px" }}><RegaloVendo pagina="quartiere-Vomero" variante="scuro" /></div>

        <section className="v-sez" id="valutazione">
          <div className="v-in v-contatto">
            <div>
              <h2>Parliamo della tua casa</h2>
              <p className="v-testo">
                Raccontaci dove si trova l'immobile e che cosa vorresti fare. La valutazione è gratuita e non ti obbliga a darci l'incarico.
              </p>
              <p className="v-testo">
                Preferisci parlarne di persona? Siamo in Via Pietro Mascagni 35, al Vomero. Puoi chiamare lo <a href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a> o usare la pagina <a href="/contatti">Contatti</a>.
              </p>
            </div>
            <ModuloValutazioneQuartiere quartiere="Vomero" slug="vomero" />
          </div>
        </section>
      </main>

      <footer className="v-footer">
        <div className="v-in">
          <div>
            <strong>FondoCasa Hub</strong> · {RAGIONE_SOCIALE}<br />
            Via Pietro Mascagni 35, 80128 Napoli<br />
            <a href={`tel:${PHONE}`}>Tel. {PHONE_DISPLAY}</a> · WeUnit – OAM M28
          </div>
          <nav aria-label="Altre pagine">
            <a href="/">Home</a>
            <a href="/chi-siamo">Chi siamo</a>
            <a href="/vendi-casa-vomero">Vendi casa al Vomero</a>
            <a href="/affitti-vomero-napoli">Affitti</a>
            <a href="/consulente-mutuo-napoli">Mutui</a>
            <a href="/blog">Blog</a>
            <a href="/contatti">Contatti</a>
            <a href="/privacy">Privacy</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
