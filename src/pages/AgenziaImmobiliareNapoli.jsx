import { Helmet } from "react-helmet-async";
import ModuloValutazioneQuartiere, { stiliModulo } from "../components/ModuloValutazioneQuartiere";
import RegaloVendo from "../components/RegaloVendo";
import { ORG_REF, WEBSITE_ID, SITE, TEAM, FAMIGLIE_ASSISTITE, ANNO_INIZIO_TITOLARE, TITOLARE, RAGIONE_SOCIALE, DATA_COSTITUZIONE_TESTO } from "../config/azienda";

/*
 * Landing "agenzia immobiliare Napoli" (hub cittadino, dicembre 2026).
 * Pensata per il termine generico "agenzia immobiliare napoli" / "agente
 * immobiliare napoli": riprende la struttura e i fatti già approvati di
 * AgenziaImmobiliareVomeroNapoli.jsx (stesso modulo, stesso claim 15 giorni,
 * stessa Zero Vincoli 60), ma a livello cittadino, e collega tutte le 10
 * landing di quartiere per distribuire link equity.
 * Nessuna cifra di mercato city-wide: niente tabella prezzi qui, si rimanda
 * alle pagine di quartiere e a HUB 24.
 * Testi delle FAQ identici tra pagina e JSON-LD, come richiesto per le altre landing.
 */

const URL_PAGINA = `${SITE}/agenzia-immobiliare-napoli`;
const TITLE = "Agenzia Immobiliare a Napoli | FondoCasa Hub";
const DESC = "Agenzia immobiliare a Napoli con sede al Vomero: vendi o acquista casa con documenti verificati, piano marketing e valutazione gratuita. Mutuo e assicurazione nella stessa sede.";
const OG_IMAGE = `${SITE}/og-image.jpg`;
const PHONE = "+3908118653202";
const PHONE_DISPLAY = "081 18653202";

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

const QUARTIERI = [
  ["Vomero", "vomero", "La collina dove abbiamo sede, con piazza Vanvitelli, via Scarlatti e San Martino."],
  ["Arenella", "arenella", "Confina con il Vomero, tra via Cilea e i Colli Aminei."],
  ["Chiaia", "chiaia", "Il lungomare e le vie dello shopping, tra via dei Mille e piazza dei Martiri."],
  ["Posillipo", "posillipo", "La collina sul mare, tra ville, discesa a mare e Marechiaro."],
  ["Mergellina", "mergellina", "Il porticciolo e il lungomare tra Chiaia e Posillipo."],
  ["Fuorigrotta", "fuorigrotta", "La zona di Città della Scienza, Mostra d'Oltremare e dello stadio Maradona."],
  ["Colli Aminei", "colli-aminei", "Il quartiere collinare tra Arenella, Capodimonte e il Rione Alto."],
  ["Centro Storico", "centro-storico", "Il cuore di Napoli patrimonio UNESCO, tra Spaccanapoli e i Decumani."],
  ["Soccavo", "soccavo", "La zona tra Fuorigrotta e i Camaldoli, servita dalla linea 2 della metropolitana."],
  ["Bagnoli", "bagnoli", "Il litorale occidentale, tra il parco urbano e l'area in trasformazione dell'ex Italsider."],
];

const FAQ = [
  {
    q: "Come scegliere un'agenzia immobiliare a Napoli?",
    a: "Chiedi su quali vendite si basa la valutazione, chi controlla i documenti urbanistici e catastali, quali attività sono comprese nell'incarico e in quali tempi vengono svolte. Fatti mettere tutto per iscritto prima di firmare. Verifica anche se l'agenzia conosce davvero la zona specifica del tuo immobile, non solo la città in generale.",
  },
  {
    q: "FondoCasa Hub segue tutta Napoli o solo un quartiere?",
    a: "Abbiamo sede al Vomero, in Via Pietro Mascagni 35, e seguiamo compravendite in tutta la città: dal centro storico alle colline, dal mare alle zone occidentali. Trovi una pagina dedicata per Vomero, Arenella, Chiaia, Posillipo, Mergellina, Fuorigrotta, Colli Aminei, Centro Storico, Soccavo e Bagnoli.",
  },
  {
    q: "Come si vende un appartamento a Napoli?",
    a: "Si parte da un confronto e da una valutazione, poi si verificano i documenti, si prepara la presentazione dell'immobile e si gestiscono richieste, visite e trattativa fino al rogito. Con FondoCasa Hub la due diligence dei documenti e il piano marketing vengono realizzati entro 15 giorni dalla firma dell'incarico. I tempi di vendita dipendono invece dal mercato, dal prezzo e dall'immobile, e non possono essere garantiti.",
  },
  {
    q: "Come viene valutata una casa a Napoli?",
    a: "Guardiamo i prezzi reali di vendita della zona specifica e li confrontiamo con le caratteristiche della tua casa: strada, piano, ascensore, affaccio, stato, pertinenze e situazione dei documenti. A Napoli i valori cambiano molto da una strada all'altra dello stesso quartiere, per questo evitiamo medie cittadine generiche.",
  },
  {
    q: "Quali documenti servono per vendere casa a Napoli?",
    a: "Di solito servono l'atto di provenienza, la visura e la planimetria catastale, i titoli edilizi, l'attestato di prestazione energetica (APE), i documenti d'identità e le informazioni sul condominio. Se ci sono un mutuo, una successione o una donazione servono anche i documenti relativi. L'elenco esatto dipende dall'immobile.",
  },
  {
    q: "Quanto costa affidarsi a un'agenzia immobiliare?",
    a: "Le condizioni economiche dipendono dall'incarico e dai servizi compresi. Te le illustriamo nel confronto iniziale e le trovi scritte nell'incarico, prima di firmare. La valutazione dell'immobile è sempre gratuita.",
  },
  {
    q: "Posso vendere casa a Napoli se ho ancora il mutuo?",
    a: "Sì. Nella maggior parte dei casi il debito residuo viene estinto al momento del rogito con una parte del prezzo, e l'ipoteca viene poi cancellata. In alternativa l'acquirente può subentrare nel mutuo, se la banca è d'accordo. È bene chiedere presto alla banca il conteggio del debito residuo.",
  },
  {
    q: "Chi compra casa a Napoli può avere assistenza per il mutuo?",
    a: "Sì. Nella stessa sede opera WeUnit per la mediazione creditizia: l'acquirente può verificare il proprio budget e confrontare le soluzioni di mutuo prima ancora di iniziare le visite. La decisione sul finanziamento spetta sempre alla banca.",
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
        { "@type": "ListItem", "position": 2, "name": "Agenzia immobiliare a Napoli", "item": URL_PAGINA },
      ],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Vendita e acquisto di case a Napoli",
    "serviceType": "Intermediazione immobiliare",
    "url": URL_PAGINA,
    "provider": ORG_REF,
    "areaServed": [
      { "@type": "City", "name": "Napoli" },
      ...QUARTIERI.map(([nome]) => ({ "@type": "Place", "name": `${nome}, Napoli` })),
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
  .v-passi { list-style: none; counter-reset: passo; padding: 0; margin: 36px 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px 40px; }
  .v-passi li { counter-increment: passo; }
  .v-passi li::before { content: counter(passo); display: block; font-family: 'Playfair Display', serif; font-size: 1.7rem; color: #C9A84C; margin-bottom: 6px; }
  .v-passi p, .v-griglia p { font-size: 0.98rem; line-height: 1.65; color: rgba(248,248,248,0.82); }
  .v-riquadro { border: 1px solid rgba(201,168,76,0.45); padding: 36px; margin-top: 12px; }
  .v-griglia { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px 36px; margin-top: 24px; }
  .v-griglia-2 { grid-template-columns: repeat(2, 1fr); }
  .v-griglia a { color: #E2C97E; }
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
    .v-passi, .v-griglia, .v-griglia-2 { grid-template-columns: 1fr; }
    .v-btns .v-btn { width: 100%; text-align: center; }
  }
`;

export default function AgenziaImmobiliareNapoli() {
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
          <a href="#quartieri">Zone</a>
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
                <a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Agenzia immobiliare a Napoli</span>
              </nav>
              <h1>Agenzia immobiliare a Napoli: vendere e comprare casa con FondoCasa Hub</h1>
              <p className="v-testo">
                FondoCasa Hub è un'agenzia immobiliare con sede al Vomero, in Via Pietro Mascagni 35, attiva in tutta Napoli: dal centro storico alla collina, dal mare alle zone occidentali. Aiutiamo i proprietari a vendere casa, con verifica dei documenti e un piano marketing completo, e chi cerca casa ad acquistarla.
              </p>
              <p className="v-testo">
                Nella stessa sede trovi anche la mediazione creditizia con WeUnit e la consulenza assicurativa con Henia.
              </p>
              <div className="v-btns">
                <a href="#valutazione" className="v-btn v-btn-oro">Richiedi una valutazione gratuita</a>
                <a href={`tel:${PHONE}`} className="v-btn v-btn-vuoto">Chiama {PHONE_DISPLAY}</a>
              </div>
            </div>
            <img src="/images/agenzia-vomero-ingresso-760.webp" width="760" height="807" fetchPriority="high" alt="Ingresso e vetrina dell'agenzia FondoCasa Hub in Via Pietro Mascagni 35 al Vomero, Napoli" />
          </div>
        </section>

        <section className="v-sez" id="vendere">
          <div className="v-in">
            <h2>Vendere casa a Napoli</h2>
            <p className="v-testo">
              Vendere bene significa arrivare alle visite con un prezzo motivato, i documenti controllati e una presentazione all'altezza della casa. Ecco come ti accompagniamo, in qualsiasi zona della città.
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
              Vuoi approfondire? Leggi la guida ai <a href="/blog/documenti-vendita-immobile-napoli">documenti per la vendita</a>, quella su <a href="/blog/tasse-costi-vendita-casa-napoli-2026">tasse e costi</a> e come <a href="/blog/vendere-casa-senza-agenzia-napoli">valutare se vendere da solo o con un'agenzia</a>.
            </p>
            <p className="v-testo">
              Con <a href="/zero-vincoli-60">Zero Vincoli 60</a>, riservata ai primi 100 clienti a partire dal 3 dicembre 2026 e agli immobili idonei, dopo 60 giorni dalla pubblicazione dell'annuncio puoi recedere dall'incarico senza penali se non sei soddisfatto del servizio o se non abbiamo svolto le attività previste. Non è una garanzia di vendita in 60 giorni.
            </p>
          </div>
        </section>

        <section className="v-sez v-sez-chiara" id="acquistare">
          <div className="v-in">
            <h2>Acquistare casa a Napoli</h2>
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
              Cerchi un affitto al Vomero? C'è una <a href="/affitti-vomero-napoli">pagina dedicata agli affitti</a>. Seguiamo locazioni residenziali e commerciali anche nelle altre zone della città.
            </p>
          </div>
        </section>

        <section className="v-sez" id="quartieri">
          <div className="v-in">
            <h2>Le zone di Napoli che seguiamo</h2>
            <p className="v-testo">
              Napoli non è un mercato unico: i valori e le caratteristiche cambiano molto da un quartiere all'altro, e a volte da una strada all'altra. Per questo abbiamo una pagina dedicata a ciascuna delle zone in cui lavoriamo, con i prezzi reali di vendita rilevati via EuroMQ.
            </p>
            <div className="v-griglia v-griglia-2">
              {QUARTIERI.map(([nome, slug, desc]) => (
                <div key={slug}>
                  <h3><a href={`/agenzia-immobiliare-${slug}-napoli`}>Agenzia immobiliare a {nome}</a></h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
            <p className="v-testo" style={{ marginTop: 32 }}>
              Vuoi il dettaglio dei prezzi aggiornati zona per zona? Trovi le rilevazioni settimanali nell'archivio di <a href="/hub24">HUB 24</a>.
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
            <h2>Chi siamo</h2>
            <p className="v-testo">
              FondoCasa Hub è il progetto di {RAGIONE_SOCIALE}, società costituita il {DATA_COSTITUZIONE_TESTO} e amministrata da {TITOLARE}. Conosci le persone e la sede nella pagina <a href="/chi-siamo">Chi siamo</a>.
            </p>
            <ul className="v-dati" style={{ marginTop: 32 }}>
              <li><strong>Dal {ANNO_INIZIO_TITOLARE}</strong>{TITOLARE} lavora nel settore immobiliare e creditizio</li>
              <li><strong>{TEAM.totale} persone</strong>professionisti e collaboratori, di cui {TEAM.immobiliare} nell'area immobiliare</li>
              <li><strong>{FAMIGLIE_ASSISTITE} famiglie</strong>assistite tra immobile, credito e assicurazione</li>
              <li><strong>Sede al Vomero</strong>Via Pietro Mascagni 35, 80128 Napoli</li>
            </ul>
          </div>
        </section>

        <section className="v-sez v-sez-chiara" id="domande">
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

        <div style={{ padding: "0 20px" }}><RegaloVendo pagina="quartiere-Napoli" variante="scuro" /></div>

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
            <ModuloValutazioneQuartiere quartiere="Napoli" slug="napoli" />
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
            <a href="/agenzia-immobiliare-vomero-napoli">Vomero</a>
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
