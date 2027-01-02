// scripts/postbuild.js  (ES Module — package.json ha "type": "module")
// Genera un file HTML statico per ogni route SEO con i meta tag corretti.
// Viene eseguito automaticamente dopo "npm run build" (script postbuild).
// Vercel serve questi file staticamente dal CDN — nessuna Lambda necessaria.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PAGE_META = {
  'chi-siamo': {
    title: 'Team Immobiliare Vomero Napoli | FondoCasa Hub',
    desc: 'Scopri il team FondoCasa Hub: 21 professionisti e collaboratori tra immobiliare, credito, legale, marketing e amministrazione, al Vomero di Napoli.',
    canonical: 'https://www.fondocasahub.com/chi-siamo'
  },
  'il-nostro-metodo': {
    title: 'Metodo dei 7 Pilastri per Vendere Casa | FondoCasa Hub',
    desc: 'Vendi casa senza sorprese con il Metodo dei 7 Pilastri: due diligence, marketing dedicato e gestione di mutuo e assicurazione. Scopri come funziona.',
    canonical: 'https://www.fondocasahub.com/il-nostro-metodo'
  },
  'contatti': {
    title: 'Contatti Agenzia Immobiliare Vomero | FondoCasa Hub',
    desc: 'Vieni in Via Pietro Mascagni 35 al Vomero o scrivici: rispondiamo entro 24 ore lavorative. Aperti lun-ven 9-19, sab 9:30-13. Richiedi una consulenza gratuita.',
    canonical: 'https://www.fondocasahub.com/contatti'
  },
  'comincia': {
    title: 'Valutazione Gratuita Immobile Napoli | FondoCasa Hub',
    desc: 'Richiedi la valutazione gratuita del tuo immobile a Napoli: analisi di mercato precisa e risposta entro 24 ore lavorative dal team FondoCasa Hub. Inizia subito.',
    canonical: 'https://www.fondocasahub.com/comincia'
  },
  'lavora-con-noi': {
    title: 'Lavora con Noi: Agenti Immobiliari Napoli | FondoCasa Hub',
    desc: 'Cerchi lavoro nel settore immobiliare a Napoli? Candidati come agente, consulente creditizio o assicurativo nel team FondoCasa Hub. Posizioni aperte.',
    canonical: 'https://www.fondocasahub.com/lavora-con-noi'
  },
  'privacy': {
    title: 'Informativa sulla Privacy | FondoCasa Hub',
    desc: "Scopri come FondoCasa Hub tratta i tuoi dati personali nel rispetto del GDPR: raccolta, uso e conservazione delle informazioni. Leggi l'informativa completa.",
    canonical: 'https://www.fondocasahub.com/privacy'
  },
  'cookie': {
    title: 'Cookie Policy del Sito | FondoCasa Hub',
    desc: 'Informazioni sui cookie tecnici e di terze parti utilizzati dal sito fondocasahub.com e su come gestire le tue preferenze. Consulta i dettagli completi.',
    canonical: 'https://www.fondocasahub.com/cookie'
  },
  'note-legali': {
    title: 'Note Legali e Dati Societari | FondoCasa Hub',
    desc: "Informazioni societarie, condizioni d'uso e avvertenze legali di FC Punto Hub Srl, titolare del sito FondoCasa Hub. Consulta tutti i dettagli societari.",
    canonical: 'https://www.fondocasahub.com/note-legali'
  },
  'blog': {
    title: 'Blog Immobiliare Napoli | FondoCasa Hub',
    desc: 'Guide pratiche su casa, mutui e mercato immobiliare a Napoli: consigli per vendere, comprare o scegliere il quartiere giusto. Leggi gli articoli del blog.',
    canonical: 'https://www.fondocasahub.com/blog'
  },
  'vendi-casa-vomero': {
    title: 'Vendi Casa al Vomero Napoli | FondoCasa Hub',
    desc: 'Vuoi vendere casa al Vomero? FondoCasa Hub offre valutazione gratuita e un piano di marketing dedicato, con un titolare nel settore dal 1999. Contattaci.',
    canonical: 'https://www.fondocasahub.com/vendi-casa-vomero'
  },
  'affitti-vomero-napoli': {
    title: 'Affitti al Vomero e a Napoli | FondoCasa Hub',
    desc: 'Affitti di case e locali commerciali al Vomero e a Napoli: FondoCasa Hub segue la locazione dalla promozione dell\'immobile alla firma del contratto.',
    canonical: 'https://www.fondocasahub.com/affitti-vomero-napoli'
  },
  'aste-immobiliari-napoli': {
    title: 'Aste Immobiliari Napoli: Assistenza Completa | FondoCasa Hub',
    desc: "Vuoi comprare casa all'asta, a Napoli o in un'altra città d'Italia? Ti aiutiamo a scegliere l'immobile, leggere perizia e avviso, verificare il mutuo e preparare l'offerta.",
    canonical: 'https://www.fondocasahub.com/aste-immobiliari-napoli'
  },
  'ristruttura-e-rivendi': {
    title: 'Ristruttura e Rivendi Casa a Napoli | FondoCasa Hub',
    desc: 'Valorizza il tuo immobile prima di venderlo: con aziende partner lo ristrutturiamo e lo mettiamo in vendita, senza costi di ristrutturazione a tuo carico.',
    canonical: 'https://www.fondocasahub.com/ristruttura-e-rivendi'
  },
  'consulente-mutuo-napoli': {
    title: 'Consulente Mutuo Napoli | FondoCasa Hub',
    desc: 'Confronta il miglior mutuo a Napoli con WeUnit (OAM M28): prequalifica gratuita tra oltre 20 banche, delibera media in 20 giorni. Prima casa, under 36, surroga.',
    canonical: 'https://www.fondocasahub.com/consulente-mutuo-napoli'
  },
  'partner-weunit': {
    title: 'Diventa Partner FondoCasa Hub | Riservato ai collaboratori WeUnit',
    desc: 'Sei un collaboratore WeUnit? Diventa partner di FondoCasa Hub: 20% sulla provvigione lato venditore per ogni incarico segnalato, oppure entra nel team FC Punto Hub.',
    canonical: 'https://www.fondocasahub.com/partner-weunit',
    image: 'https://www.fondocasahub.com/images/og-partner-weunit.jpg',
    imageAlt: 'Diventa Partner FondoCasa Hub — 20% lato venditore, riservato ai collaboratori WeUnit',
    robots: 'noindex, follow'
  },
  'costruttori': {
    title: 'Commercializzazione cantieri in tutta Italia | HUB Development',
    desc: 'FondoCasa Hub Costruttori affianca imprese edili e sviluppatori in tutta Italia: analisi del progetto, marketing, vendita delle unità e supporto sul mutuo.',
    canonical: 'https://www.fondocasahub.com/costruttori',
    image: 'https://www.fondocasahub.com/images/og-costruttori.jpg',
    imageAlt: 'HUB Development – commercializzazione cantieri in tutta Italia'
  },
  'zero-vincoli-60': {
    title: 'Zero Vincoli 60: Vendi Casa Senza Vincoli | FondoCasa Hub',
    desc: "Vendi casa a Napoli con Zero Vincoli 60: metodo e processo garantiti da capitolato e recesso senza penali dopo 60 giorni. 100 nuovi posti per il 2027.",
    canonical: 'https://www.fondocasahub.com/zero-vincoli-60',
    image: 'https://www.fondocasahub.com/images/og-zero-vincoli-60.jpg',
    imageAlt: 'Zero Vincoli 60 di FondoCasa Hub: vendi casa a Napoli senza vincoli, recesso senza penali dopo 60 giorni'
  },
  'blog-come-vendere-casa-napoli-guida-completa': {
    title: 'Come Vendere Casa a Napoli: Guida Completa | FondoCasa Hub',
    desc: 'Guida completa per vendere casa a Napoli: preparazione, annuncio, gestione delle visite e chiusura della trattativa. I consigli pratici di FondoCasa Hub.',
    canonical: 'https://www.fondocasahub.com/blog/come-vendere-casa-napoli-guida-completa'
  },
  'blog-tasse-costi-vendita-casa-napoli-2026': {
    title: 'Tasse e Costi per Vendere Casa a Napoli 2026 | FondoCasa Hub',
    desc: "Plusvalenza, imposta di registro, agenzia e notaio: scopri quanto costa davvero vendere casa a Napoli nel 2026 e quanto ti resta in tasca. Leggi l'analisi.",
    canonical: 'https://www.fondocasahub.com/blog/tasse-costi-vendita-casa-napoli-2026'
  },
  'blog-trovare-agente-immobiliare-napoli': {
    title: 'Come Trovare un Agente Immobiliare a Napoli | FondoCasa Hub',
    desc: 'Quali domande fare e cosa controllare per scegliere un agente immobiliare serio a Napoli. La guida di FondoCasa Hub per non sbagliare la scelta giusta.',
    canonical: 'https://www.fondocasahub.com/blog/trovare-agente-immobiliare-napoli'
  },
  'blog-documenti-vendita-immobile-napoli': {
    title: 'Documenti per Vendere Casa a Napoli | FondoCasa Hub',
    desc: "La checklist completa dei documenti necessari per vendere un immobile a Napoli, dal rogito all'APE. Scopri come prepararli con la guida di FondoCasa Hub.",
    canonical: 'https://www.fondocasahub.com/blog/documenti-vendita-immobile-napoli'
  },
  'blog-tassi-bce-giugno-2026-mutui': {
    title: "Tassi BCE 2026: Effetto sui Mutui a Napoli | FondoCasa Hub",
    desc: "Come l'aumento dei tassi BCE di giugno 2026 impatta le rate dei mutui a Napoli. Analisi e consigli pratici del team FondoCasa Hub per orientarti meglio.",
    canonical: 'https://www.fondocasahub.com/blog/tassi-bce-giugno-2026-mutui'
  },
  'blog-prezzi-case-napoli-2026': {
    title: 'Prezzi delle Case a Napoli nel 2026 | FondoCasa Hub',
    desc: 'Analisi aggiornata dei prezzi al metro quadro per quartiere a Napoli: Vomero, Chiaia, Posillipo e non solo. Scopri i valori di mercato con FondoCasa Hub.',
    canonical: 'https://www.fondocasahub.com/blog/prezzi-case-napoli-2026'
  },
  'blog-valutazione-immobile-napoli': {
    title: 'Come si Valuta un Immobile a Napoli | FondoCasa Hub',
    desc: "Comparativo di mercato, stato dell'immobile e altri criteri: scopri come viene calcolato il valore di una casa a Napoli con la guida di FondoCasa Hub.",
    canonical: 'https://www.fondocasahub.com/blog/valutazione-immobile-napoli'
  },
  'blog-acquisto-prima-casa-napoli-guida': {
    title: 'Comprare la Prima Casa a Napoli: Guida 2026 | FondoCasa Hub',
    desc: 'Dalla ricerca al rogito: tutto quello che devi sapere per comprare la prima casa a Napoli. La guida passo dopo passo di FondoCasa Hub per non sbagliare.',
    canonical: 'https://www.fondocasahub.com/blog/acquisto-prima-casa-napoli-guida'
  },
  'blog-mutuo-prima-casa-napoli': {
    title: 'Mutuo Prima Casa a Napoli: la Guida | FondoCasa Hub',
    desc: 'Tassi, requisiti e documenti per ottenere il mutuo prima casa a Napoli. La guida aggiornata di WeUnit e FondoCasa Hub per scegliere la banca giusta.',
    canonical: 'https://www.fondocasahub.com/blog/mutuo-prima-casa-napoli'
  },
  'blog-migliori-quartieri-abitare-napoli': {
    title: 'Migliori Quartieri dove Abitare a Napoli | FondoCasa Hub',
    desc: 'Vomero, Posillipo, Chiaia o Centro Storico? Confronto tra i quartieri di Napoli per qualità della vita. Scopri quale scegliere con la guida di FondoCasa Hub.',
    canonical: 'https://www.fondocasahub.com/blog/migliori-quartieri-abitare-napoli'
  },
  'blog-vendere-casa-senza-agenzia-napoli': {
    title: 'Vendere Casa senza Agenzia a Napoli | FondoCasa Hub',
    desc: "Vendita privata o tramite agenzia? Costi, rischi e opportunità per chi vuole vendere casa a Napoli senza intermediari. Leggi l'analisi di FondoCasa Hub.",
    canonical: 'https://www.fondocasahub.com/blog/vendere-casa-senza-agenzia-napoli'
  },
  'blog-zero-vincoli-60-prorogata-31-dicembre-2026': {
    title: 'Zero Vincoli 60: 100 nuovi posti per il 2027 | HUB Napoli',
    desc: 'Vendi casa a Napoli senza restare vincolato: Zero Vincoli 60 ha 100 nuovi posti per il 2027. Recesso senza penali dopo 60 giorni.',
    canonical: 'https://www.fondocasahub.com/blog/zero-vincoli-60-prorogata-31-dicembre-2026'
  },
  'blog-bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli': {
    title: 'BCE ferma al 2,50% a ottobre: cosa cambia per i mutui',
    desc: 'Il 29 ottobre la BCE ha confermato i tassi al 2,50%. Cosa significa per chi vuole acquistare casa a Napoli con il mutuo. Analisi WeUnit + HUB.',
    canonical: 'https://www.fondocasahub.com/blog/bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli',
    image: 'https://www.fondocasahub.com/images/blog/bce-ottobre-2026.jpg',
    imageAlt: 'BCE Francoforte - decisione tassi ottobre 2026 e impatto sui mutui per acquisto casa a Napoli'
  },
  'blog-cedolare-secca-5-canone-concordato-2027-napoli': {
    title: 'Cedolare 5% canone concordato 2027: cosa cambia a Napoli',
    desc: 'Dal 2027 la cedolare sul canone concordato potrebbe scendere al 5%, all\'1% con inquilino under 36. Chi ne beneficia, quanto si risparmia e cosa cambia a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/cedolare-secca-5-canone-concordato-2027-napoli',
    image: 'https://www.fondocasahub.com/images/blog/cedolare-secca-5-canone-concordato-2027-napoli.jpg',
    imageAlt: 'Copertina: cedolare secca al 5% sul canone concordato 2027, cosa cambia a Napoli'
  },
  'blog-condono-edilizio-2027-manovra-napoli': {
    title: 'Condono edilizio 2027: cosa cambia a Napoli',
    desc: 'Condono edilizio nella Manovra 2027: pratiche pendenti, riapertura del 2003 e piccole difformità. Cosa è solo proposta e cosa vale oggi per chi vende a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/condono-edilizio-2027-manovra-napoli',
    image: 'https://www.fondocasahub.com/images/blog/condono-edilizio-2027-manovra-napoli.jpg',
    imageAlt: 'Copertina: condono edilizio 2027 nella Manovra, cosa cambia per chi vende casa a Napoli'
  },
  'blog-mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli': {
    title: 'Mutuo fisso o variabile? Il rialzo BCE di dicembre',
    desc: 'La BCE verso il rialzo al 2,75% il 17 dicembre: quanto sale la rata del variabile, quanto costa il fisso e cosa conviene a chi compra casa a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli',
    image: 'https://www.fondocasahub.com/images/blog/mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli.jpg',
    imageAlt: 'Copertina: mutuo fisso o variabile prima del rialzo BCE di dicembre 2026, cosa conviene a Napoli'
  },
  'blog-condono-pratiche-pendenti-silenzio-assenso-napoli': {
    title: 'Condono, pratiche pendenti: silenzio-assenso e costi',
    desc: 'Condono e pratiche pendenti: cosa prevede il testo depositato alla Camera, quanto si paga, quando scatta il silenzio-assenso e cosa cambia a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/condono-pratiche-pendenti-silenzio-assenso-napoli',
    image: 'https://www.fondocasahub.com/images/blog/condono-pratiche-pendenti-silenzio-assenso-napoli.jpg',
    imageAlt: 'Copertina: condono, pratiche pendenti, il silenzio-assenso e quanto si paga'
  },
  'blog-prezzo-reale-rogito-sanzioni-plusvalenza-napoli': {
    title: 'Prezzo nel rogito: sanzioni fino al 100% dal 2027',
    desc: 'Chi dichiara nel rogito meno di quanto incassa e paga la plusvalenza al 26% rischia dal 2027 sanzioni fino al 100%. Cosa cambia a Napoli e un esempio.',
    canonical: 'https://www.fondocasahub.com/blog/prezzo-reale-rogito-sanzioni-plusvalenza-napoli',
    image: 'https://www.fondocasahub.com/images/blog/prezzo-reale-rogito-sanzioni-plusvalenza-napoli.jpg',
    imageAlt: 'Copertina: prezzo nel rogito, sanzioni fino al 100% a chi lo dichiara più basso'
  },
  'blog-bce-tassi-2-75-rata-mutuo-surroga-napoli': {
    title: 'BCE al 2,75%: rata del mutuo e surroga a Napoli',
    desc: 'La BCE porta i depositi al 2,75% dal 23 dicembre: quanto sale la rata del mutuo variabile, cosa succede al fisso e quando conviene la surroga a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/bce-tassi-2-75-rata-mutuo-surroga-napoli',
    image: 'https://www.fondocasahub.com/images/blog/bce-tassi-2-75-rata-mutuo-surroga-napoli.jpg',
    imageAlt: 'Copertina: BCE al 2,75%, quanto sale la rata del mutuo e quando conviene la surroga'
  },
  'blog-bonus-casa-2027-cosa-cambia-napoli': {
    title: 'Bonus casa 2027: 50% sulla prima casa, cosa cambia a Napoli',
    desc: 'Bonus casa 2027: 50% sulla prima casa e 36% sulle altre fino a 96.000 euro, bonus mobili senza elettrodomestici e più tempo per la prima casa a Napoli.',
    canonical: 'https://www.fondocasahub.com/blog/bonus-casa-2027-cosa-cambia-napoli',
    image: 'https://www.fondocasahub.com/images/blog/bonus-casa-2027-cosa-cambia-napoli.jpg',
    imageAlt: 'Copertina: Bonus casa 2027, 50% sulla prima casa, cosa cambia a Napoli'
  }
};

const distDir = path.join(__dirname, '..', 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('[postbuild] ERRORE: dist/index.html non trovato.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');
let count = 0;

// Il blocco JSON-LD WebPage della home (id="ld-home-webpage") vale solo per la
// home: nelle altre pagine dichiarerebbe url "/" e nome della home.
const HOME_WEBPAGE_LD = /\s*<script type="application\/ld\+json" id="ld-home-webpage">[\s\S]*?<\/script>/;

for (const [slug, meta] of Object.entries(PAGE_META)) {
  let html = template
    .replace(HOME_WEBPAGE_LD, '')
    .replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/g, `$1${meta.desc}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/g, `$1${meta.canonical}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/g, `$1${meta.title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/g, `$1${meta.desc}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/g, `$1${meta.canonical}$2`)
    .replace(/(<meta property="twitter:url" content=")[^"]*(")/g, `$1${meta.canonical}$2`)
    .replace(/(<meta property="twitter:title" content=")[^"]*(")/g, `$1${meta.title}$2`)
    .replace(/(<meta property="twitter:description" content=")[^"]*(")/g, `$1${meta.desc}$2`);
  // Immagine di condivisione specifica della pagina (facoltativa)
  if (meta.image) {
    html = html
      .replace(/(<meta property="og:image" content=")[^"]*(")/g, `$1${meta.image}$2`)
      .replace(/(<meta property="og:image:alt" content=")[^"]*(")/g, `$1${meta.imageAlt}$2`)
      .replace(/(<meta property="twitter:image" content=")[^"]*(")/g, `$1${meta.image}$2`);
  }
  // Robots specifico della pagina (facoltativo, es. landing riservate in noindex)
  if (meta.robots) {
    html = html.replace(/(<meta name="robots" content=")[^"]*(")/g, `$1${meta.robots}$2`);
  }

  const outPath = path.join(distDir, `${slug}.html`);
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`[postbuild] ✓ dist/${slug}.html — ${meta.title}`);
  count++;
}

console.log(`[postbuild] Generati ${count} file HTML statici in dist/`);
