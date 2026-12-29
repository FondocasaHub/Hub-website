// Entry point bundlato con esbuild da scripts/prerender-ssr-pages.mjs (Node,
// non passa da Vite). Renderizza a stringa ciascuna pagina standalone SEO
// (landing di quartiere, strumento di valutazione, ecc.) e restituisce sia
// l'HTML del contenuto sia i tag <head> gestiti da Helmet, così
// scripts/prerender-ssr-pages.mjs può iniettarli nel template statico.
import React from "react";
import ReactDOMServer from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";

import AgenziaImmobiliareNapoli from "../src/pages/AgenziaImmobiliareNapoli.jsx";
import AgenziaImmobiliareVomeroNapoli from "../src/pages/AgenziaImmobiliareVomeroNapoli.jsx";
import AgenziaImmobiliareArenellaNapoli from "../src/pages/AgenziaImmobiliareArenellaNapoli.jsx";
import AgenziaImmobiliareChiaiaNapoli from "../src/pages/AgenziaImmobiliareChiaiaNapoli.jsx";
import AgenziaImmobiliareMergellinaNapoli from "../src/pages/AgenziaImmobiliareMergellinaNapoli.jsx";
import AgenziaImmobiliarePosillipoNapoli from "../src/pages/AgenziaImmobiliarePosillipoNapoli.jsx";
import AgenziaImmobiliareFuorigrottaNapoli from "../src/pages/AgenziaImmobiliareFuorigrottaNapoli.jsx";
import AgenziaImmobiliareColliAmineiNapoli from "../src/pages/AgenziaImmobiliareColliAmineiNapoli.jsx";
import AgenziaImmobiliareCentroStoricoNapoli from "../src/pages/AgenziaImmobiliareCentroStoricoNapoli.jsx";
import AgenziaImmobiliareSoccavoNapoli from "../src/pages/AgenziaImmobiliareSoccavoNapoli.jsx";
import AgenziaImmobiliareBagnoliNapoli from "../src/pages/AgenziaImmobiliareBagnoliNapoli.jsx";
import AgenziaImmobiliareSanCarloAllArenaNapoli from "../src/pages/AgenziaImmobiliareSanCarloAllArenaNapoli.jsx";

// Pagine di quartiere "storiche": a differenza delle landing
// agenzia-immobiliare-*, non usano Helmet e ricevono props da App.jsx
// (navigate + palette). In prerender le props le passa PAGE_PROPS qui sotto.
// /vomero reindirizza (vercel.json) alla landing moderna da tempo: il suo
// componente e' stato rimosso, non e' piu' nella mappa qui sotto.
import ChiaiaPage from "../src/pages/ChiaiaPage.jsx";
import PosillpoPage from "../src/pages/PosillpoPage.jsx";
import CentroStoricoPage from "../src/pages/CentroStoricoPage.jsx";
import { COLORS } from "../src/config/colors.js";

// La home vive dentro App.jsx (componente HomePage) e riceve le stesse props
// delle pagine quartiere: navigate + palette.
import { HomePage, MetodoPage, ChiSiamoPage, CominciaQuiPage, ContactPage, CarrieraPage, Footer } from "../src/App.jsx";
import Costruttori from "../src/pages/Costruttori.jsx";
import ZeroVincoli60Page from "../src/ZeroVincoli60Page.jsx";
import ConsulenteMutuoNapoliPage from "../src/pages/ConsulenteMutuoNapoli.jsx";
import ServizioLanding from "../src/pages/ServizioLanding.jsx";
import { ASTE, RISTRUTTURA } from "../src/pages/serviziContenuti.js";
import VendiCasaVomeroPage from "../src/pages/VendiCasaVomero.jsx";
import BlogPage from "../src/pages/BlogPage.jsx";
import AffittiVomeroNapoli from "../src/pages/AffittiVomeroNapoli.jsx";
import ValutaIlTuoImmobile from "../src/pages/ValutaIlTuoImmobile.jsx";

const PAGES = {
  "agenzia-immobiliare-napoli": AgenziaImmobiliareNapoli,
  "agenzia-immobiliare-vomero-napoli": AgenziaImmobiliareVomeroNapoli,
  "agenzia-immobiliare-arenella-napoli": AgenziaImmobiliareArenellaNapoli,
  "agenzia-immobiliare-chiaia-napoli": AgenziaImmobiliareChiaiaNapoli,
  "agenzia-immobiliare-mergellina-napoli": AgenziaImmobiliareMergellinaNapoli,
  "agenzia-immobiliare-posillipo-napoli": AgenziaImmobiliarePosillipoNapoli,
  "agenzia-immobiliare-fuorigrotta-napoli": AgenziaImmobiliareFuorigrottaNapoli,
  "agenzia-immobiliare-colli-aminei-napoli": AgenziaImmobiliareColliAmineiNapoli,
  "agenzia-immobiliare-centro-storico-napoli": AgenziaImmobiliareCentroStoricoNapoli,
  "agenzia-immobiliare-soccavo-napoli": AgenziaImmobiliareSoccavoNapoli,
  "agenzia-immobiliare-bagnoli-napoli": AgenziaImmobiliareBagnoliNapoli,
  "agenzia-immobiliare-san-carlo-all-arena-napoli": AgenziaImmobiliareSanCarloAllArenaNapoli,
  "valuta-il-tuo-immobile": ValutaIlTuoImmobile,
  "chiaia": ChiaiaPage,
  "posillipo": PosillpoPage,
  "centro-storico": CentroStoricoPage,
  "index": HomePage,
  "costruttori": Costruttori,
  "zero-vincoli-60": ZeroVincoli60Page,
  "consulente-mutuo-napoli": ConsulenteMutuoNapoliPage,
  "affitti-vomero-napoli": AffittiVomeroNapoli,
  "aste-immobiliari-napoli": ServizioLanding,
  "ristruttura-e-rivendi": ServizioLanding,
  "il-nostro-metodo": MetodoPage,
  "vendi-casa-vomero": VendiCasaVomeroPage,
  "chi-siamo": ChiSiamoPage,
  "comincia": CominciaQuiPage,
  "contatti": ContactPage,
  "lavora-con-noi": CarrieraPage,
  "blog": BlogPage,
  "blog-come-vendere-casa-napoli-guida-completa": BlogPage,
  "blog-tasse-costi-vendita-casa-napoli-2026": BlogPage,
  "blog-trovare-agente-immobiliare-napoli": BlogPage,
  "blog-documenti-vendita-immobile-napoli": BlogPage,
  "blog-tassi-bce-giugno-2026-mutui": BlogPage,
  "blog-prezzi-case-napoli-2026": BlogPage,
  "blog-valutazione-immobile-napoli": BlogPage,
  "blog-acquisto-prima-casa-napoli-guida": BlogPage,
  "blog-mutuo-prima-casa-napoli": BlogPage,
  "blog-migliori-quartieri-abitare-napoli": BlogPage,
  "blog-vendere-casa-senza-agenzia-napoli": BlogPage,
  "blog-zero-vincoli-60-prorogata-31-dicembre-2026": BlogPage,
  "blog-bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli": BlogPage,
  "blog-cedolare-secca-5-canone-concordato-2027-napoli": BlogPage,
  "blog-condono-edilizio-2027-manovra-napoli": BlogPage,
  "blog-mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli": BlogPage,
  "blog-condono-pratiche-pendenti-silenzio-assenso-napoli": BlogPage,
  "blog-prezzo-reale-rogito-sanzioni-plusvalenza-napoli": BlogPage,
  "blog-bce-tassi-2-75-rata-mutuo-surroga-napoli": BlogPage,
  "blog-bonus-casa-2027-cosa-cambia-napoli": BlogPage,
};

// navigate() e' gestito da App.jsx lato client: in prerender e' un no-op,
// serve solo a non far esplodere il render degli onClick.
const noop = () => {};

// Le landing di quartiere hanno gia' un footer proprio: qui solo le altre.
const CON_FOOTER = new Set([
  'index', 'comincia', 'chi-siamo', 'contatti', 'lavora-con-noi',
  'chiaia', 'posillipo', 'centro-storico',
  'zero-vincoli-60', 'consulente-mutuo-napoli', 'vendi-casa-vomero',
  'aste-immobiliari-napoli', 'ristruttura-e-rivendi', 'il-nostro-metodo', 'affitti-vomero-napoli',
  'costruttori', 'valuta-il-tuo-immobile', 'blog',
  'blog-come-vendere-casa-napoli-guida-completa',
  'blog-tasse-costi-vendita-casa-napoli-2026',
  'blog-trovare-agente-immobiliare-napoli',
  'blog-documenti-vendita-immobile-napoli',
  'blog-tassi-bce-giugno-2026-mutui',
  'blog-prezzi-case-napoli-2026',
  'blog-valutazione-immobile-napoli',
  'blog-acquisto-prima-casa-napoli-guida',
  'blog-mutuo-prima-casa-napoli',
  'blog-migliori-quartieri-abitare-napoli',
  'blog-vendere-casa-senza-agenzia-napoli',
  'blog-zero-vincoli-60-prorogata-31-dicembre-2026',
  'blog-bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli',
  'blog-cedolare-secca-5-canone-concordato-2027-napoli',
  'blog-condono-edilizio-2027-manovra-napoli',
  'blog-mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli',
  'blog-condono-pratiche-pendenti-silenzio-assenso-napoli',
  'blog-prezzo-reale-rogito-sanzioni-plusvalenza-napoli',
  'blog-bce-tassi-2-75-rata-mutuo-surroga-napoli',
  'blog-bonus-casa-2027-cosa-cambia-napoli',
]);
const PAGE_PROPS = {
  "chiaia": { navigate: noop, colors: COLORS },
  "posillipo": { navigate: noop, colors: COLORS },
  "centro-storico": { navigate: noop, colors: COLORS },
  "index": { navigate: noop, colors: COLORS },
  // Costruttori non riceve props.
  "zero-vincoli-60": { navigate: noop, colors: COLORS },
  "consulente-mutuo-napoli": { navigate: noop, colors: COLORS },
  "affitti-vomero-napoli": { navigate: noop, colors: COLORS },
  "aste-immobiliari-napoli": { navigate: noop, colors: COLORS, dati: ASTE },
  "ristruttura-e-rivendi": { navigate: noop, colors: COLORS, dati: RISTRUTTURA },
  "il-nostro-metodo": { navigate: noop, colors: COLORS },
  "vendi-casa-vomero": { navigate: noop, colors: COLORS },
  "chi-siamo": { colors: COLORS },
  "comincia": { colors: COLORS },
  "contatti": { navigate: noop, colors: COLORS },
  "lavora-con-noi": { colors: COLORS },
  "blog": { navigate: noop, colors: COLORS },
  "blog-come-vendere-casa-napoli-guida-completa": { navigate: noop, colors: COLORS, initialSlug: "come-vendere-casa-napoli-guida-completa" },
  "blog-tasse-costi-vendita-casa-napoli-2026": { navigate: noop, colors: COLORS, initialSlug: "tasse-costi-vendita-casa-napoli-2026" },
  "blog-trovare-agente-immobiliare-napoli": { navigate: noop, colors: COLORS, initialSlug: "trovare-agente-immobiliare-napoli" },
  "blog-documenti-vendita-immobile-napoli": { navigate: noop, colors: COLORS, initialSlug: "documenti-vendita-immobile-napoli" },
  "blog-tassi-bce-giugno-2026-mutui": { navigate: noop, colors: COLORS, initialSlug: "tassi-bce-giugno-2026-mutui" },
  "blog-prezzi-case-napoli-2026": { navigate: noop, colors: COLORS, initialSlug: "prezzi-case-napoli-2026" },
  "blog-valutazione-immobile-napoli": { navigate: noop, colors: COLORS, initialSlug: "valutazione-immobile-napoli" },
  "blog-acquisto-prima-casa-napoli-guida": { navigate: noop, colors: COLORS, initialSlug: "acquisto-prima-casa-napoli-guida" },
  "blog-mutuo-prima-casa-napoli": { navigate: noop, colors: COLORS, initialSlug: "mutuo-prima-casa-napoli" },
  "blog-migliori-quartieri-abitare-napoli": { navigate: noop, colors: COLORS, initialSlug: "migliori-quartieri-abitare-napoli" },
  "blog-vendere-casa-senza-agenzia-napoli": { navigate: noop, colors: COLORS, initialSlug: "vendere-casa-senza-agenzia-napoli" },
  "blog-zero-vincoli-60-prorogata-31-dicembre-2026": { navigate: noop, colors: COLORS, initialSlug: "zero-vincoli-60-prorogata-31-dicembre-2026" },
  "blog-bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli": { navigate: noop, colors: COLORS, initialSlug: "bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli" },
  "blog-cedolare-secca-5-canone-concordato-2027-napoli": { navigate: noop, colors: COLORS, initialSlug: "cedolare-secca-5-canone-concordato-2027-napoli" },
  "blog-condono-edilizio-2027-manovra-napoli": { navigate: noop, colors: COLORS, initialSlug: "condono-edilizio-2027-manovra-napoli" },
  "blog-mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli": { navigate: noop, colors: COLORS, initialSlug: "mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli" },
  "blog-condono-pratiche-pendenti-silenzio-assenso-napoli": { navigate: noop, colors: COLORS, initialSlug: "condono-pratiche-pendenti-silenzio-assenso-napoli" },
  "blog-prezzo-reale-rogito-sanzioni-plusvalenza-napoli": { navigate: noop, colors: COLORS, initialSlug: "prezzo-reale-rogito-sanzioni-plusvalenza-napoli" },
  "blog-bce-tassi-2-75-rata-mutuo-surroga-napoli": { navigate: noop, colors: COLORS, initialSlug: "bce-tassi-2-75-rata-mutuo-surroga-napoli" },
  "blog-bonus-casa-2027-cosa-cambia-napoli": { navigate: noop, colors: COLORS, initialSlug: "bonus-casa-2027-cosa-cambia-napoli" },
};

export function renderSsrPage(slug) {
  const Component = PAGES[slug];
  if (!Component) throw new Error(`Pagina SSR sconosciuta: ${slug}`);

  const helmetContext = {};
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(
      HelmetProvider,
      { context: helmetContext },
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Component, PAGE_PROPS[slug] || undefined),
        CON_FOOTER.has(slug)
          ? React.createElement(Footer, { navigate: () => {}, colors: COLORS })
          : null,
      )
    )
  );
  const { helmet } = helmetContext;

  return {
    contentHtml: html,
    title: helmet.title.toString(),
    meta: helmet.meta.toString(),
    link: helmet.link.toString(),
    script: helmet.script.toString(),
  };
}

export const SSR_PAGE_SLUGS = Object.keys(PAGES);
