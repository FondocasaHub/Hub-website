import { useEffect, useState } from "react";
import TelefonoInternazionale from "../components/TelefonoInternazionale";
import { Helmet } from "react-helmet-async";
import { Trappola, sembraBot } from '../utils/antispam';
import { conCampagna } from "../lib/campagna.js";
import { inviaModulo } from "../lib/inviaModulo.js";
import { ANNO_INIZIO_TITOLARE, DATA_COSTITUZIONE_TESTO, ORG_REF, RAGIONE_SOCIALE, SITE, TEAM, TITOLARE } from '../config/azienda';


const styles = `
  /* Font caricato da index.html (link preconnect+stylesheet), non più via @import qui */

  .c-root { font-family: 'Jost', sans-serif; background: #0A1628; color: #F8F8F8; overflow-x: hidden; -webkit-font-smoothing: antialiased; }

  /* NAV */
  .c-nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 11px 48px; background: rgba(10,22,40,0.92); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(201,168,76,0.2); }
  .c-nav-logo { display: block; line-height: 0; }
  .c-nav-logo img { display: block; }
  .c-nav-badge { font-size: 0.7rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(248,248,248,0.6); border: 1px solid rgba(201,168,76,0.2); padding: 4px 12px; border-radius: 2px; }
  .c-nav-cta, .c-btn-primary, .c-btn-secondary { text-align: center; }
  .c-nav-cta { background: #C9A84C; color: #0A1628; font-family: 'Jost', sans-serif; font-weight: 600; font-size: 0.8rem; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; padding: 10px 24px; border-radius: 2px; transition: background 0.2s; }
  .c-nav-cta:hover { background: #E2C97E; }

  /* HERO */
  .c-hero { min-height: 100vh; padding-top: 61px; display: grid; grid-template-columns: 1fr 1fr; position: relative; overflow: hidden; }
  .c-hero-bg { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 80% at 70% 50%, rgba(201,168,76,0.06) 0%, transparent 70%), linear-gradient(135deg, #0A1628 0%, #0d1f3a 100%); }
  .c-hero-grid { position: absolute; inset: 0; opacity: 0.04; background-image: linear-gradient(#C9A84C 1px, transparent 1px), linear-gradient(90deg, #C9A84C 1px, transparent 1px); background-size: 60px 60px; }
  .c-hero-left { position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: center; padding: 80px 64px 80px 80px; }
  .c-hero-eyebrow { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: #C9A84C; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
  .c-hero-eyebrow::before { content: ''; display: block; width: 32px; height: 1px; background: #C9A84C; }
  .c-hero-title { font-family: 'Playfair Display', serif; font-size: clamp(2.6rem, 4vw, 3.8rem); font-weight: 900; line-height: 1.12; margin-bottom: 28px; }
  .c-hero-title .accent { color: #C9A84C; }
  .c-hero-sub { font-size: 1.05rem; font-weight: 400; line-height: 1.7; color: rgba(248,248,248,0.78); margin-bottom: 44px; max-width: 480px; }
  .c-hero-btns { display: flex; gap: 16px; flex-wrap: wrap; }
  .c-btn-primary { background: #C9A84C; color: #0A1628; font-family: 'Jost', sans-serif; font-weight: 700; font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase; padding: 16px 36px; border-radius: 2px; text-decoration: none; transition: background 0.2s; display: inline-flex; align-items: center; gap: 10px; }
  .c-btn-primary:hover { background: #E2C97E; }
  .c-btn-secondary { border: 1px solid rgba(201,168,76,0.2); color: #F8F8F8; font-family: 'Jost', sans-serif; font-weight: 600; font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase; padding: 16px 36px; border-radius: 2px; text-decoration: none; transition: border-color 0.2s, color 0.2s; display: inline-flex; align-items: center; gap: 10px; }
  .c-btn-secondary:hover { border-color: #C9A84C; color: #C9A84C; }
  .c-hero-right { position: relative; z-index: 2; display: flex; align-items: center; justify-content: center; padding: 80px 80px 80px 40px; }
  .c-hero-logo { width: 230px; height: auto; margin-bottom: 32px; }
  .c-film-video { display: block; width: 100%; max-width: 1080px; height: auto; aspect-ratio: 16/9; background: #000; border: 1px solid rgba(201,168,76,0.25); margin: 24px 0 16px; }
  .c-tempi { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 2px; margin-bottom: 24px; }
  .c-tempi > div { background: #0A1628; padding: 28px; border-top: 2px solid #C9A84C; }
  .c-tempi strong { font-size: 1.2rem; font-weight: 600; color: #C9A84C; }
  .c-tempi p { margin-top: 8px; font-size: 0.98rem; line-height: 1.6; color: rgba(248,248,248,0.78); }

  .c-listino { width: 100%; max-width: 820px; border-collapse: collapse; margin-bottom: 24px; font-size: 1rem; }
  .c-listino th, .c-listino td { text-align: left; font-weight: 400; padding: 14px 0; border-bottom: 1px solid rgba(201,168,76,0.2); }
  .c-listino th:last-child, .c-listino td:last-child { text-align: right; white-space: nowrap; padding-left: 20px; }
  .c-listino thead th { font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(248,248,248,0.6); }
  .c-listino tfoot th, .c-listino tfoot td { font-weight: 600; font-size: 1.1rem; }
  .c-listino tfoot .c-listino-zero th, .c-listino tfoot .c-listino-zero td { color: #C9A84C; font-size: 1.3rem; }

  /* SECTIONS */
  .c-section { padding: 100px 80px; }
  .c-section-dark { background: #1E2D45; }
  .c-eyebrow { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: #C9A84C; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; }
  .c-eyebrow::before { content: ''; display: block; width: 24px; height: 1px; background: #C9A84C; }
  .c-title { font-family: 'Playfair Display', serif; font-size: clamp(1.8rem, 3vw, 2.8rem); font-weight: 700; line-height: 1.2; margin-bottom: 16px; }
  .c-sub { font-size: 1.05rem; font-weight: 400; line-height: 1.7; color: rgba(248,248,248,0.78); max-width: 640px; margin-bottom: 56px; }

  /* PROBLEMA */
  .c-prob-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 2px; margin-bottom: 48px; }
  .c-prob-card { background: #0A1628; padding: 36px 32px; border-left: 3px solid transparent; transition: border-color 0.3s; }
  .c-prob-card:hover { border-color: #C9A84C; }
  .c-prob-icon { width: 40px; height: 40px; border-radius: 2px; background: rgba(201,168,76,0.15); border: 1px solid rgba(201,168,76,0.2); display: flex; align-items: center; justify-content: center; margin-bottom: 20px; font-size: 1.1rem; }
  .c-prob-card h3 { font-family: 'Playfair Display', serif; font-size: 1.15rem; font-weight: 600; margin-bottom: 12px; }
  .c-prob-card p { font-size: 0.95rem; line-height: 1.65; color: rgba(248,248,248,0.75); }
  .c-quote { border-left: 3px solid #C9A84C; padding: 20px 28px; background: rgba(201,168,76,0.15); border-radius: 0 2px 2px 0; }
  .c-quote p { font-family: 'Playfair Display', serif; font-size: 1.05rem; font-style: italic; }

  /* MARKETING */
  .c-mkt-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 2px; margin-bottom: 48px; }
  .c-mkt-card { background: #0A1628; padding: 36px 28px; border-top: 3px solid transparent; transition: border-color 0.3s; }
  .c-mkt-card:hover { border-color: #C9A84C; }
  .c-mkt-num { font-family: 'Playfair Display', serif; font-size: 2.5rem; font-weight: 900; color: rgba(201,168,76,0.2); margin-bottom: 16px; line-height: 1; }
  .c-mkt-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 10px; }
  .c-mkt-card p { font-size: 0.95rem; line-height: 1.6; color: rgba(248,248,248,0.75); }

  /* PREQUALIFICA */
  .c-pre-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }
  .c-steps { display: flex; flex-direction: column; }
  .c-step { display: grid; grid-template-columns: 48px 1fr; gap: 24px; padding-bottom: 36px; position: relative; }
  .c-step:not(:last-child)::before { content: ''; position: absolute; left: 23px; top: 52px; bottom: 0; width: 1px; background: rgba(201,168,76,0.2); }
  .c-step-num { width: 48px; height: 48px; border: 1px solid #C9A84C; display: flex; align-items: center; justify-content: center; font-family: 'Playfair Display', serif; font-size: 1rem; font-weight: 700; color: #C9A84C; flex-shrink: 0; background: #0A1628; position: relative; z-index: 1; }
  .c-step h3 { font-size: 1rem; font-weight: 600; margin-bottom: 8px; padding-top: 12px; }
  .c-step p { font-size: 0.95rem; line-height: 1.6; color: rgba(248,248,248,0.75); }
  /* CONSULENZA / FORM */
  .c-cons-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }
  .c-benefit { display: flex; align-items: flex-start; gap: 18px; padding: 20px 0; border-bottom: 1px solid rgba(201,168,76,0.2); }
  .c-benefit:last-child { border-bottom: none; }
  .c-benefit-icon { width: 44px; height: 44px; background: rgba(201,168,76,0.15); border: 1px solid rgba(201,168,76,0.2); border-radius: 2px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0; }
  .c-benefit h4 { font-size: 0.95rem; font-weight: 600; margin-bottom: 4px; }
  .c-benefit p { font-size: 0.95rem; color: rgba(248,248,248,0.75); line-height: 1.5; }
  .c-form-wrap { background: rgba(30,45,69,0.7); border: 1px solid rgba(201,168,76,0.2); padding: 44px 40px; backdrop-filter: blur(10px); }
  .c-form-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; font-weight: 700; margin-bottom: 6px; }
  .c-form-note { font-size: 0.82rem; color: rgba(248,248,248,0.6); margin-bottom: 28px; }
  .c-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .c-form-full { grid-column: span 2; }
  .c-field { display: flex; flex-direction: column; gap: 6px; }
  .c-field label { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(248,248,248,0.6); }
  .c-field input, .c-field select, .c-field textarea { background: rgba(10,22,40,0.6); border: 1px solid rgba(201,168,76,0.2); color: #F8F8F8; font-family: 'Jost', sans-serif; font-size: 0.9rem; padding: 13px 16px; border-radius: 2px; outline: none; transition: border-color 0.2s; width: 100%; }
  .c-field select { appearance: none; cursor: pointer; }
  .c-field textarea { resize: vertical; min-height: 90px; }
  .c-field input:focus, .c-field select:focus, .c-field textarea:focus { border-color: #C9A84C; }
  .c-field input::placeholder, .c-field textarea::placeholder { color: rgba(248,248,248,0.3); }
  .c-privacy { font-size: 0.75rem; color: rgba(248,248,248,0.6); margin-top: 14px; line-height: 1.5; }
  .c-errore { font-size: 0.9rem; line-height: 1.5; color: #ffb4a8; margin-top: 14px; }
  .c-errore a { color: #C9A84C; }
  .c-privacy a { color: #C9A84C; }
  .c-btn-submit { width: 100%; background: #C9A84C; color: #0A1628; font-family: 'Jost', sans-serif; font-weight: 700; font-size: 0.88rem; letter-spacing: 0.12em; text-transform: uppercase; border: none; cursor: pointer; padding: 18px; margin-top: 18px; border-radius: 2px; transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px; }
  .c-btn-submit:hover { background: #E2C97E; }
  .c-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  .c-success { text-align: center; padding: 40px 20px; }
  .c-success-icon { width: 64px; height: 64px; background: #C9A84C; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; margin: 0 auto 20px; }
  .c-success h3 { font-family: 'Playfair Display', serif; font-size: 1.4rem; margin-bottom: 12px; }
  .c-success p { font-size: 0.9rem; color: rgba(248,248,248,0.6); line-height: 1.6; }

  /* FOOTER */
  .c-footer { background: #060e1a; padding: 40px 80px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; border-top: 1px solid rgba(201,168,76,0.2); }
  .c-footer-brand { display: block; }
  #consulenza { scroll-margin-top: 24px; }
  .c-footer-info { font-size: 0.78rem; color: rgba(248,248,248,0.6); line-height: 1.6; }

  /* BREADCRUMB */
  .c-crumb { font-size: 0.78rem; color: rgba(248,248,248,0.7); margin-bottom: 28px; }
  .c-crumb a { color: #C9A84C; text-decoration: none; }

  /* INDICE SERVIZI (hero) */
  .c-index { width: 100%; max-width: 440px; list-style: none; border: 1px solid rgba(201,168,76,0.2); background: rgba(30,45,69,0.7); }
  .c-index li + li { border-top: 1px solid rgba(201,168,76,0.2); }
  .c-index a { display: flex; gap: 20px; align-items: baseline; padding: 22px 28px; color: #F8F8F8; text-decoration: none; transition: background 0.2s; }
  .c-index a:hover { background: rgba(201,168,76,0.1); }
  .c-index span { font-family: 'Playfair Display', serif; font-weight: 700; color: #C9A84C; }

  /* CINQUE AREE */
  .c-area { display: grid; grid-template-columns: 1fr 2fr; gap: 48px; padding: 36px 0; border-top: 1px solid rgba(201,168,76,0.2); scroll-margin-top: 80px; }
  .c-area h3 { font-family: 'Playfair Display', serif; font-size: 1.35rem; font-weight: 700; line-height: 1.3; }
  .c-area h3 span { display: block; color: #C9A84C; font-size: 0.95rem; margin-bottom: 8px; }
  .c-area-items { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 12px 32px; }
  .c-area-items li { font-size: 0.95rem; line-height: 1.5; color: rgba(248,248,248,0.8); padding-left: 18px; position: relative; }
  .c-area-items li::before { content: ''; position: absolute; left: 0; top: 0.6em; width: 7px; height: 1px; background: #C9A84C; }

  /* SQUADRA */
  .c-team-grid { display: grid; grid-template-columns: repeat(5,1fr); gap: 2px; }
  .c-team-card { background: #0A1628; padding: 28px 24px; }
  .c-team-card h3 { font-size: 1rem; font-weight: 600; color: #C9A84C; margin-bottom: 8px; }
  .c-team-card p { font-size: 0.88rem; line-height: 1.55; color: rgba(248,248,248,0.7); }
  .c-link { color: #C9A84C; }
  .c-note { font-size: 0.85rem; line-height: 1.6; color: rgba(248,248,248,0.7); max-width: 720px; }

  /* FAQ */
  .c-faq { max-width: 860px; }
  .c-faq details { border-top: 1px solid rgba(201,168,76,0.2); }
  .c-faq details:last-child { border-bottom: 1px solid rgba(201,168,76,0.2); }
  .c-faq summary { cursor: pointer; padding: 22px 0; font-size: 1.05rem; font-weight: 600; }
  .c-faq h3 { display: inline; font: inherit; }
  .c-faq p { padding: 0 0 24px; font-size: 0.95rem; line-height: 1.7; color: rgba(248,248,248,0.75); }

  /* REVEAL */
  .c-reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.6s ease, transform 0.6s ease; }
  .c-reveal.visible { opacity: 1; transform: translateY(0); }

  @media (max-width: 900px) {
    .c-nav { padding: 8px 20px; gap: 16px; }
    .c-nav-cta { padding: 10px 16px; font-size: 0.72rem; }
    .c-title br { display: none; }
    .c-hero-btns a { width: 100%; justify-content: center; }
    .c-footer-info { text-align: center !important; }
    .c-nav-badge { display: none; }
    .c-section { padding: 72px 24px; }
    .c-hero { grid-template-columns: 1fr; }
    .c-hero-left { padding: 56px 24px 32px; }
    .c-hero-right { padding: 0 24px 56px; }
    .c-hero { min-height: 0; }
    .c-pre-inner, .c-cons-inner { grid-template-columns: 1fr; gap: 48px; }
    .c-mkt-grid, .c-prob-grid, .c-area, .c-team-grid { grid-template-columns: 1fr; }
    .c-area { gap: 20px; }
    .c-area-items { grid-template-columns: 1fr; }
    .c-form-grid { grid-template-columns: 1fr; }
    .c-form-full { grid-column: span 1; }
    .c-footer { padding: 32px 24px; flex-direction: column; text-align: center; }
  }
  @media (prefers-reduced-motion: reduce) {
    .c-reveal { opacity: 1; transform: none; transition: none; }
  }
`;

const URL_PAGINA = `${SITE}/costruttori`;
const TITOLO = "Commercializzazione cantieri in tutta Italia | HUB Development";
const DESCRIZIONE = "FondoCasa Hub Costruttori affianca imprese edili e sviluppatori in tutta Italia: analisi del progetto, marketing, vendita delle unità e supporto sul mutuo.";

// Le condizioni economiche (percentuale, durata dell'esclusiva) non vanno pubblicate
// finché non c'è la validazione legale. La maturazione sì (decisione del titolare, 20/12/2026):
// la provvigione è dovuta all'accettazione della proposta di acquisto (art. 1755 c.c.).
const AREE = [
  { id: "analisi", titolo: "Analisi e acquisizione del cantiere", voci: ["Analisi dell'iniziativa immobiliare", "Numero e caratteristiche delle unità", "Mercato di riferimento", "Concorrenza nella zona", "Posizionamento commerciale", "Piano preliminare di commercializzazione"] },
  { id: "prodotto", titolo: "Costruzione del prodotto commerciale", voci: ["Nome del progetto", "Rendering e presentazioni", "Fotografie e video", "Brochure commerciale", "Schede delle singole unità", "Listino concordato con il costruttore"] },
  { id: "marketing", titolo: "Marketing e generazione dei contatti", voci: ["Landing page dedicata al cantiere", "Campagne Meta e Google", "Portali immobiliari in posizione premium", "Database clienti FondoCasa Hub", "Campagne di remarketing", "Video e contenuti social"] },
  { id: "vendita", titolo: "Commercializzazione e vendita", voci: ["Gestione dei contatti", "Qualificazione degli acquirenti", "Organizzazione degli appuntamenti", "Visite in cantiere e showroom", "Gestione delle trattative", "Raccolta e gestione delle proposte", "Assistenza nella compravendita"] },
  { id: "credito", titolo: "Supporto creditizio", voci: ["Analisi preliminare della sostenibilità finanziaria", "Prequalifica dei potenziali acquirenti", "Consulenza sul mutuo", "Accompagnamento nella richiesta di finanziamento", "Coordinamento con il costruttore"] },
];

// Metodo HUB Development: 10 fasi (manuale del costruttore, ed. 20/12/2026).
const METODO = [
  ["Primo confronto", "Ci racconti progetto, obiettivi e criticità. Ricevi l'elenco dei documenti che servono."],
  ["Analisi", "Studiamo prodotto, zona, compravendite e progetti concorrenti. Ricevi una scheda con punti di forza, rischi e prezzi di mercato."],
  ["Posizionamento e proposta", "Definiamo target, listino consigliato, piano pagamenti e piano di lancio in una proposta scritta."],
  ["Incarico in esclusiva", "Unità, durata, compenso, obblighi e report sono scritti nel contratto, prima di iniziare."],
  ["Contenuti", "Prepariamo video, render animati, foto e schede delle unità. Li approvi tu prima dell'uscita."],
  ["Lancio e campagne", "Pubblichiamo la pagina del cantiere e gli annunci, poi avviamo Google e Meta."],
  ["Gestione dei contatti", "Rispondiamo, qualifichiamo gli interessati, fissiamo le visite e registriamo tutto."],
  ["Rete di vendita", "Attiviamo gli agenti e coordiniamo le trattative. Accetti o rifiuti tu ogni proposta."],
  ["Credito", "Prequalifichiamo gli acquirenti che hanno bisogno di un mutuo."],
  ["Report e decisioni", "Ogni lunedì ricevi i numeri; ogni mese ci incontriamo per decidere le correzioni."],
];

// Obiettivi di servizio, non garanzie: la nota sotto la griglia va sempre mostrata.
const TEMPI = [
  ["7 giorni lavorativi", "Analisi del progetto, dai documenti completi"],
  ["+3 giorni lavorativi", "Proposta di commercializzazione scritta"],
  ["Entro 10 giorni lavorativi", "Pagina del cantiere e annunci online, dopo la firma"],
  ["Entro 15 giorni lavorativi", "Avvio delle campagne, dopo la firma"],
  ["Entro 24 ore lavorative", "Primo richiamo di ogni contatto"],
  ["Ogni lunedì", "Report con contatti, visite, proposte e campagne"],
];

// Costi sostenuti da FC Punto Hub in cambio dell'esclusiva (titolare, 25/12/2026, dopo il confronto
// con il legale). Percentuale del compenso e durata dell'incarico restano fuori dalla pagina.
const PACCHETTO = [
  ["Analisi di mercato, posizionamento e proposta", 1500],
  ["Video del progetto dai render", 599],
  ["Racconto del cantiere in video", 790],
  ["3 reel per i social", 237],
  ["Riprese con il drone, mezza giornata", 250],
  ["Schede delle unità e piano pagamenti", 300],
  ["Pagina dedicata al cantiere", 1000],
  ["Annunci sui portali in posizione premium", 400],
  ["Campagne Google e Meta, 3 mesi (importo indicativo)", 3600],
  ["Gestione dei contatti e report, 3 mesi", 900],
];
const euro = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ".")} €`;
const TOTALE_PACCHETTO = euro(PACCHETTO.reduce((t, [, n]) => t + n, 0));

const FAQ = [
  ["Di cosa si occupa FondoCasa Hub Costruttori?", "È HUB Development, la divisione di FondoCasa Hub dedicata a imprese edili, costruttori e sviluppatori. Segue la commercializzazione di interi cantieri: analisi del progetto, materiali di vendita, marketing, gestione degli acquirenti e supporto sul mutuo."],
  ["In quali zone lavorate?", "Su tutto il territorio nazionale. La sede è a Napoli, in Via Pietro Mascagni 35, al Vomero."],
  ["L'incarico è in esclusiva?", "Sì, in esclusiva sull'intero intervento. Così listino, disponibilità e trattative hanno un solo riferimento commerciale. Durata e condizioni sono definite nel contratto d'incarico. La provvigione di mediazione è dovuta all'accettazione della proposta di acquisto, quando l'affare è concluso (art. 1755 del Codice civile)."],
  ["Quando conviene coinvolgervi?", "Anche prima di mettere in vendita le unità. In quella fase si possono preparare con più calma posizionamento, listino e materiali. Possiamo analizzare anche un cantiere già avviato o con unità ancora disponibili."],
  ["Come verificate la capacità di spesa degli acquirenti?", "Con un'analisi preliminare della sostenibilità finanziaria e, se serve un mutuo, con una prequalifica. È un'indicazione e non un'approvazione: la decisione sul finanziamento spetta sempre alla banca."],
  ["Come vengo aggiornato sull'andamento delle vendite?", "Ogni lunedì con un report: contatti arrivati, visite, proposte, unità riservate e andamento delle campagne. Una volta al mese ci incontriamo per rivedere i risultati e decidere le correzioni. Avrai anche un'area riservata per verificare l'avanzamento del lavoro e delle vendite."],
  ["Chi approva prezzi, testi e immagini?", "Il costruttore. HUB Development propone ed esegue, ma prezzi, testi, render e uscite partono solo dopo la tua approvazione scritta."],
  ["Quali informazioni servono per presentare un cantiere?", "Per iniziare bastano la località, il numero di unità previste e lo stato del progetto. Planimetrie, capitolato, titoli edilizi e listino, se già disponibili, si vedono durante l'analisi."],
];

const JSON_LD = [
    {
      "@type": "Service",
      "@id": `${URL_PAGINA}#servizio`,
      name: "FondoCasa Hub Costruttori",
      serviceType: "Commercializzazione di cantieri e nuove costruzioni",
      description: DESCRIZIONE,
      provider: ORG_REF,
      areaServed: { "@type": "Country", name: "Italia" },
      audience: { "@type": "BusinessAudience", audienceType: "Imprese edili, costruttori e sviluppatori immobiliari" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Servizi per i costruttori",
        itemListElement: AREE.map((a) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: a.titolo } })),
      },
      url: URL_PAGINA,
    },
    {
      "@type": "FAQPage",
      "@id": `${URL_PAGINA}#faq`,
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Costruttori", item: URL_PAGINA },
      ],
    },
].map((x) => ({ "@context": "https://schema.org", ...x }));

export default function Costruttori() {
  const [form, setForm] = useState({ nome:"", telefono:"", email:"", cantiere:"", unita:"", zona:"", messaggio:"", marketing:false });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  useEffect(() => {
    // inject styles
    const style = document.createElement("style");
    style.textContent = styles;
    document.head.appendChild(style);

    // scroll reveal
    const reveals = document.querySelectorAll(".c-reveal");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1 }
    );
    reveals.forEach(r => obs.observe(r));

    // App riporta la pagina in cima al caricamento: con un'ancora nel link
    // (es. /costruttori#consulenza dalle email) si torna alla sezione richiesta
    const ancora = window.location.hash.slice(1);
    const vaiAllaSezione = () => document.getElementById(ancora)?.scrollIntoView({ behavior: "instant" });
    const timer = ancora ? setTimeout(vaiAllaSezione, 150) : null;

    return () => { clearTimeout(timer); document.head.removeChild(style); obs.disconnect(); };
  }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.nome || !form.telefono || !form.email) {
      alert("Compila i campi obbligatori: Nome, Telefono ed Email.");
      return;
    }
    if (sembraBot()) { setStatus("success"); return; }
    setStatus("sending");
    try {
      const inviato = await inviaModulo("costruttori", { source: "landing-costruttori", ...form, messaggio: conCampagna(form.messaggio), marketing_consent: form.marketing ? "Sì" : "No", timestamp: new Date().toISOString() });
      if (!inviato) throw new Error("Errore nell'invio del form");
      setStatus("success");
    } catch {
      setStatus("error"); // i dati scritti restano nel modulo: chi compila può riprovare
    }
  };

  return (
    <div className="c-root">
      <Helmet>
        <title>{TITOLO}</title>
        <meta name="description" content={DESCRIZIONE} />
        <link rel="canonical" href={URL_PAGINA} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL_PAGINA} />
        <meta property="og:title" content={TITOLO} />
        <meta property="og:description" content={DESCRIZIONE} />
        <meta property="og:image" content={`${SITE}/images/og-costruttori.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="HUB Development – commercializzazione cantieri in tutta Italia" />
        <meta property="og:locale" content="it_IT" />
        <meta property="og:site_name" content="FondoCasa Hub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITOLO} />
        <meta name="twitter:description" content={DESCRIZIONE} />
        <meta name="twitter:image" content={`${SITE}/images/og-costruttori.jpg`} />
        <meta name="robots" content="index, follow" />
        {JSON_LD.map((x) => <script key={x["@type"]} type="application/ld+json">{JSON.stringify(x)}</script>)}
      </Helmet>

      {/* NAV */}
      <nav className="c-nav" aria-label="Costruttori">
        <a href="/" className="c-nav-logo"><img src="/images/logo-hub-inline.png" alt="FondoCasa Hub, torna alla home" width="52" height="51" /></a>
        <span className="c-nav-badge">Costruttori</span>
        <a href="#consulenza" className="c-nav-cta">Presenta il cantiere</a>
      </nav>

      {/* HERO */}
      <section className="c-hero">
        <div className="c-hero-bg" />
        <div className="c-hero-grid" />
        <div className="c-hero-left">
          <p className="c-crumb"><a href="/">Home</a> / Costruttori</p>
          <img className="c-hero-logo" src="/images/logo-hub-development.png" alt="HUB Development" width="835" height="320" />
          <p className="c-hero-eyebrow">FondoCasa Hub Costruttori</p>
          <h1 className="c-hero-title">
            Il partner commerciale per la vendita <span className="accent">dei tuoi progetti immobiliari.</span>
          </h1>
          <p className="c-hero-sub" style={{ marginBottom: 18 }}>
            Realizzare un cantiere è un investimento importante. Commercializzarlo richiede competenze, organizzazione e una strategia precisa.
          </p>
          <p className="c-hero-sub" style={{ marginBottom: 18 }}>
            FondoCasa Hub mette a disposizione dei costruttori una divisione dedicata alla promozione e alla commercializzazione di nuove iniziative immobiliari.
          </p>
          <p className="c-hero-sub">
            Uniamo competenze immobiliari, marketing digitale, strumenti tecnologici e consulenza creditizia per accompagnare il progetto lungo tutto il percorso commerciale.
          </p>
          <div className="c-hero-btns">
            <a href="#consulenza" className="c-btn-primary">Presenta il tuo cantiere</a>
            <a href="#consulenza" className="c-btn-secondary">Richiedi una consulenza</a>
          </div>
        </div>
        <div className="c-hero-right">
          <ol className="c-index" aria-label="Le cinque aree di servizio">
            {AREE.map((a, i) => (
              <li key={a.id}><a href={`#${a.id}`}><span>{i + 1}</span> {a.titolo}</a></li>
            ))}
          </ol>
        </div>
      </section>

      {/* FILM */}
      <section className="c-section c-film" id="film">
        <div className="c-eyebrow">HUB Development</div>
        <h2 className="c-title">Dalla visione alla vendita.</h2>
        <video className="c-film-video" controls playsInline preload="none" poster="/costruttori/film-hub-development.webp" width="1280" height="720" aria-label="Film di presentazione di HUB Development, 28 secondi">
          <source src="/costruttori/film-hub-development.mp4" type="video/mp4" />
        </video>
        <p className="c-note">Immagini realizzate con l'intelligenza artificiale a scopo illustrativo: non ritraggono un cantiere reale.</p>
      </section>

      {/* LA DIVISIONE */}
      <section className="c-section c-section-dark c-reveal">
        <div className="c-eyebrow">La divisione</div>
        <h2 className="c-title">Una divisione dedicata solo <br/>a costruttori e sviluppatori.</h2>
        <p className="c-sub" style={{ marginBottom: 20 }}>
          HUB Development è la divisione di FondoCasa Hub per i costruttori. Lavora su tutto il territorio nazionale con imprese edili, costruttori e sviluppatori. Non segue il singolo appartamento da rivendere: segue la commercializzazione dell'intero cantiere, con incarico in esclusiva.
        </p>
        <p className="c-sub" style={{ marginBottom: 0 }}>
          Entriamo nel progetto dall'analisi iniziale e restiamo fino alla compravendita delle singole unità.
        </p>
      </section>

      {/* PERCHÉ */}
      <section className="c-section c-reveal">
        <div className="c-eyebrow">Perché FondoCasa Hub</div>
        <h2 className="c-title">Un cantiere non si vende <br/>come un singolo appartamento.</h2>
        <p className="c-sub">Ci sono più unità, un listino da governare e acquirenti che scelgono qualcosa che spesso non è ancora finito.</p>
        <div className="c-prob-grid" style={{ marginBottom: 0 }}>
          {[
            ["Un solo riferimento", "Analisi, marketing, visite, trattative e credito sono coordinati dalla stessa squadra. Tu hai un solo interlocutore."],
            ["Un piano prima degli annunci", "Si parte da mercato, concorrenza e posizionamento. La pubblicazione sui portali è solo uno dei passaggi."],
            ["Acquirenti qualificati", "Raccogliamo esigenze e capacità di spesa prima delle visite, per concentrare il tempo su chi può essere interessato davvero."],
            ["Informazioni chiare", "Ogni lunedì un report riepiloga contatti, visite, proposte e campagne. Ogni mese c'è un incontro di revisione."],
          ].map(([t, d]) => (
            <div key={t} className="c-prob-card" style={{ background: "#1E2D45" }}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {/* CINQUE AREE */}
      <section className="c-section c-section-dark" id="servizi">
        <div className="c-eyebrow">I servizi</div>
        <h2 className="c-title" style={{ marginBottom: 48 }}>Cinque aree di servizio, <br/>un solo percorso.</h2>
        {AREE.map((a, i) => (
          <div key={a.id} id={a.id} className="c-area">
            <h3><span>{i + 1}</span> {a.titolo}</h3>
            <ul className="c-area-items">{a.voci.map((v) => <li key={v}>{v}</li>)}</ul>
          </div>
        ))}
        <p className="c-note">Le attività comprese nel singolo incarico si scelgono in base al progetto e sono elencate nel contratto.</p>
      </section>

      {/* METODO */}
      <section className="c-section c-reveal" id="metodo">
        <div className="c-eyebrow">Il metodo</div>
        <h2 className="c-title" style={{ marginBottom: 48 }}>Dal primo incontro <br/>alla vendita delle unità.</h2>
        <ol className="c-steps" style={{ listStyle: "none", maxWidth: 760 }}>
          {METODO.map(([t, d], i) => (
            <li key={t} className="c-step">
              <div className="c-step-num">{i + 1}</div>
              <div><h3>{t}</h3><p>{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      {/* TEMPI */}
      <section className="c-section c-section-dark" id="tempi">
        <div className="c-eyebrow">I tempi</div>
        <h2 className="c-title" style={{ marginBottom: 40 }}>Sai sempre cosa succede, <br/>e quando.</h2>
        <div className="c-tempi">
          {TEMPI.map(([t, d]) => <div key={d}><strong>{t}</strong><p>{d}</p></div>)}
        </div>
        <p className="c-note">Sono obiettivi di servizio, calcolati da quando documenti e materiali sono completi. Non sono garanzie di vendita.</p>
      </section>

      {/* AREA RISERVATA DEL COSTRUTTORE */}
      <section className="c-section" id="area-riservata">
        <div className="c-eyebrow">Area riservata</div>
        <h2 className="c-title">Il tuo cantiere, <br/>sempre sotto controllo.</h2>
        <p className="c-sub">Con l'incarico avrai un'area riservata dove verificare lo stato di avanzamento del nostro lavoro e delle vendite.</p>
        <div className="c-prob-grid" style={{ marginBottom: 0 }}>
          {[
            ["Avanzamento del lavoro", "Le attività concluse, quelle in corso e i prossimi passi: contenuti, pubblicazioni e campagne."],
            ["Avanzamento delle vendite", "Le unità disponibili, riservate e vendute, con contatti, visite e proposte."],
          ].map(([t, d]) => (
            <div key={t} className="c-prob-card" style={{ background: "#1E2D45" }}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {/* KIT DEL CANTIERE */}
      <section className="c-section c-section-dark" id="kit">
        <div className="c-eyebrow">Il kit del cantiere</div>
        <h2 className="c-title">{TOTALE_PACCHETTO} di servizi. <br/>Li sosteniamo noi.</h2>
        <p className="c-sub" style={{ marginBottom: 32 }}>Con l'incarico in esclusiva sul cantiere, i costi dei primi 3 mesi di commercializzazione sono a carico nostro. HUB Development è pagata solo con il compenso previsto dall'incarico.</p>
        <table className="c-listino">
          <thead><tr><th scope="col">Servizio</th><th scope="col">Listino, IVA esclusa</th></tr></thead>
          <tbody>{PACCHETTO.map(([v, n]) => <tr key={v}><td>{v}</td><td>{euro(n)}</td></tr>)}</tbody>
          <tfoot>
            <tr><th scope="row">Valore totale</th><td>{TOTALE_PACCHETTO}</td></tr>
            <tr className="c-listino-zero"><th scope="row">A tuo carico con l'esclusiva</th><td>0 €</td></tr>
          </tfoot>
        </table>
        <p className="c-note">Prezzi di listino IVA esclusa, soggetti a conferma nell'incarico, dove sono scritte attività e condizioni. Il budget delle campagne lo definisce il nostro marketing e può variare in base ai risultati. Sono esclusi il compenso e i premi delle polizze assicurative.</p>
      </section>

      {/* MARKETING E TECNOLOGIA */}
      <section className="c-section c-reveal">
        <div className="c-eyebrow">Marketing e tecnologia</div>
        <h2 className="c-title">Marketing immobiliare <br/>per imprese edili.</h2>
        <p className="c-sub">Chi compra su progetto deve poter capire che cosa acquista. Per questo i materiali vengono prima delle campagne.</p>
        <div className="c-mkt-grid" style={{ marginBottom: 0 }}>
          {[
            ["Far vedere il progetto", "Rendering, fotografie, video e schede delle unità raccontano spazi, finiture e contesto."],
            ["Raggiungere gli acquirenti", "Landing page del cantiere, campagne Meta e Google, annunci in posizione premium su Immobiliare.it, Idealista, Casa.it e Subito, e contatti del nostro database che hanno dato il consenso."],
            ["Seguire ogni contatto", "Richieste, appuntamenti, visite e proposte vengono registrati, così si vede da dove arrivano i contatti e a che punto sono."],
          ].map(([t, d]) => (
            <div key={t} className="c-mkt-card" style={{ background: "#1E2D45" }}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {/* CREDITO */}
      <section className="c-section c-section-dark c-reveal">
        <div className="c-eyebrow">Consulenza creditizia</div>
        <h2 className="c-title">Il mutuo si affronta prima, <br/>non a trattativa chiusa.</h2>
        <p className="c-sub" style={{ marginBottom: 20 }}>
          Gli acquirenti interessati possono chiedere un'analisi preliminare della sostenibilità finanziaria e una prequalifica. La consulenza sul mutuo è curata con WeUnit, mediazione creditizia iscritta all'OAM con il numero M28. Se vuoi sapere come funziona, leggi la pagina sul <a className="c-link" href="/consulente-mutuo-napoli">consulente per il mutuo a Napoli</a>.
        </p>
        <p className="c-note">La prequalifica è un'indicazione preliminare e non garantisce il finanziamento. La decisione finale spetta alla banca. L'acquirente resta libero di rivolgersi alla banca o al consulente che preferisce.</p>
      </section>

      {/* COPERTURE */}
      <section className="c-section" id="coperture">
        <div className="c-eyebrow">Coperture assicurative</div>
        <h2 className="c-title">Fideiussione e polizza <br/>decennale postuma.</h2>
        <p className="c-sub" style={{ marginBottom: 20 }}>Per gli immobili da costruire il D.Lgs. 122/2005 prevede tutele a favore di chi compra. Se non sono già attive, puoi chiedere un preventivo a Henia, il broker assicurativo del nostro gruppo.</p>
        <p className="c-note">I premi si pagano alla compagnia e non rientrano nel servizio di commercializzazione. Gli obblighi del singolo progetto si verificano con il notaio.</p>
      </section>

      {/* ORGANIZZAZIONE */}
      <section className="c-section c-section-dark c-reveal">
        <div className="c-eyebrow">Organizzazione e competenze</div>
        <h2 className="c-title">Chi lavora al tuo progetto.</h2>
        <p className="c-sub">
          FondoCasa Hub riunisce {TEAM.totale} professionisti e collaboratori. Il CEO e fondatore, {TITOLARE}, opera nel settore immobiliare e creditizio dal {ANNO_INIZIO_TITOLARE}; la società {RAGIONE_SOCIALE} è stata costituita il {DATA_COSTITUZIONE_TESTO}. <a className="c-link" href="/chi-siamo">Scopri chi siamo</a>.
        </p>
        <div className="c-team-grid">
          {[
            ["Direzione", "Rapporti con i costruttori e acquisizione dei cantieri."],
            ["Team commerciale", "Acquirenti, visite e trattative."],
            ["Marketing", "Campagne, contenuti, foto e video."],
            ["Credito", "Prequalifica e consulenza finanziaria."],
            ["Area legale", "Verifica degli incarichi e della documentazione."],
          ].map(([t, d]) => (
            <div key={t} className="c-team-card"><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="c-section" id="domande">
        <div className="c-eyebrow">Domande frequenti</div>
        <h2 className="c-title" style={{ marginBottom: 40 }}>Vendere un cantiere: <br/>le domande dei costruttori.</h2>
        <div className="c-faq">
          {FAQ.map(([q, a]) => (
            <details key={q}><summary><h3>{q}</h3></summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      {/* CONSULENZA / FORM — modulo e invio invariati */}
      <section className="c-section c-section-dark" id="consulenza">
        <div className="c-eyebrow">Parliamo del tuo cantiere</div>
        <h2 className="c-title">Presenta il tuo cantiere.</h2>
        <div className="c-cons-inner">
          <div>
            <p style={{fontSize:"1rem",lineHeight:1.7,color:"rgba(248,248,248,0.75)",marginBottom:"32px"}}>Raccontaci il progetto. Nel primo incontro guardiamo insieme:</p>
            {[
              ["Il progetto", "Località, numero e tipologia delle unità, stato dei lavori."],
              ["Il mercato", "Domanda nella zona, nuove costruzioni concorrenti e acquirenti a cui rivolgersi."],
              ["Il percorso commerciale", "Materiali da preparare, canali da usare e passaggi successivi."],
            ].map(([t, d]) => (
              <div key={t} className="c-benefit"><div><h3 style={{fontSize:"0.95rem",fontWeight:600,marginBottom:4}}>{t}</h3><p>{d}</p></div></div>
            ))}
          </div>

          <div className="c-form-wrap">
            {status === "success" ? (
              <div className="c-success">
                <div className="c-success-icon">✓</div>
                <h3>Richiesta inviata!</h3>
                <p>Il nostro team della Divisione Cantieri ti contatterà entro 24 ore lavorative per organizzare la consulenza gratuita.</p>
                <br/>
                <p style={{fontSize:"0.8rem",color:"#C9A84C"}}>Controlla la tua email — ti abbiamo inviato una conferma.</p>
              </div>
            ) : (
              <>
                <h3 className="c-form-title">Richiedi la tua consulenza</h3>
                <p className="c-form-note">Compila il form — ti richiamiamo entro 24 ore lavorative.</p>
                <div className="c-form-grid">
                  <div className="c-field"><label>Nome e Cognome *</label><input value={form.nome} onChange={set("nome")} placeholder="Mario Rossi"/></div>
                  <div className="c-field"><label>Telefono *</label><TelefonoInternazionale value={form.telefono} onChange={set("telefono")} placeholder="333 000 0000"/></div>
                  <div className="c-field c-form-full"><label>Email *</label><input type="email" value={form.email} onChange={set("email")} placeholder="mario@costruzioni.it"/></div>
                  <div className="c-field c-form-full"><label>Nome del Cantiere / Progetto</label><input value={form.cantiere} onChange={set("cantiere")} placeholder="es. Residenza Le Torri"/></div>
                  <div className="c-field"><label>Numero di Unità</label>
                    <select value={form.unita} onChange={set("unita")}>
                      <option value="">Seleziona...</option>
                      <option>1–5 unità</option><option>6–15 unità</option><option>16–30 unità</option><option>Oltre 30 unità</option>
                    </select>
                  </div>
                  <div className="c-field"><label>Zona / Comune</label><input value={form.zona} onChange={set("zona")} placeholder="es. Napoli – Vomero"/></div>
                  <div className="c-field c-form-full"><label>Messaggio (opzionale)</label><textarea value={form.messaggio} onChange={set("messaggio")} placeholder="Raccontaci brevemente il tuo progetto..."/></div>
                </div>
                <label className="c-privacy" style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
                  <input type="checkbox" checked={form.marketing} onChange={(e) => setForm((f) => ({ ...f, marketing: e.target.checked }))} style={{ marginTop: 2, accentColor: "#C9A84C" }} />
                  <span>Voglio ricevere novità e proposte di FCpuntoHUB per email e WhatsApp (facoltativo).</span>
                </label>
                <p className="c-privacy">Inviando il modulo ci chiedi di ricontattarti: usiamo i tuoi dati solo per questa richiesta. <a href="/privacy">Privacy Policy</a></p>
                <Trappola />
                {status === "error" && (
                  <p className="c-errore" role="alert">Invio non riuscito. Riprova tra poco oppure chiamaci allo <a href="tel:+3908118653202">081 18653202</a>.</p>
                )}
                <button className="c-btn-submit" onClick={handleSubmit} disabled={status==="sending"}>
                  {status==="sending" ? "⏳ Invio in corso..." : "→ Richiedi Consulenza Gratuita"}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="c-footer">
        <div>
          <img className="c-footer-brand" src="/images/logo-hub-inline.png" alt="FondoCasa Hub" width="64" height="62" loading="lazy" />
          <div className="c-footer-info" style={{marginTop:"8px"}}>FondoCasa Hub Costruttori<br/>Il partner commerciale dei tuoi progetti immobiliari.</div>
        </div>
        <div className="c-footer-info" style={{textAlign:"right"}}>
          {RAGIONE_SOCIALE} · Via Pietro Mascagni 35, Vomero – Napoli<br/>
          fondocasahub.com | WeUnit – OAM M28
        </div>
      </footer>
    </div>
  );
}
