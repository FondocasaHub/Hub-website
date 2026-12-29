// scripts/prerender-ssr-pages.mjs
// Vero prerender (SSR) per le pagine standalone SEO (landing di quartiere,
// strumento di valutazione, ecc.): a differenza di postbuild.js (che
// sostituisce solo title/meta/canonical via regex su una copia di
// dist/index.html), questo script renderizza davvero ciascun componente
// React a stringa — H1, sezioni, form, footer — e inietta anche i tag
// <head> gestiti da react-helmet-async (title, meta, canonical, og/twitter)
// e il JSON-LD specifico della pagina. Il file statico generato in dist/
// contiene quindi contenuto reale, non solo un <div id="root"> vuoto in
// attesa del bundle JS.
//
// Esegue con esbuild (già dipendenza di Vite) per bundlare
// scripts/ssr-pages-entry.jsx in un modulo CJS eseguibile da Node, senza
// dover passare da una build SSR completa di Vite.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const distDir = path.join(__dirname, '..', 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('[prerender-ssr-pages] ERRORE: dist/index.html non trovato. Esegui prima "vite build".');
  process.exit(1);
}

// Slug -> tipi JSON-LD attesi nel proprio blocco pagina (usato solo per la
// validazione del report finale, non incide sul rendering).
export const SSR_PAGES = [
  { slug: 'agenzia-immobiliare-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-vomero-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-arenella-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-chiaia-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-mergellina-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-posillipo-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-fuorigrotta-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-colli-aminei-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-centro-storico-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-soccavo-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-bagnoli-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'agenzia-immobiliare-san-carlo-all-arena-napoli', expectTypes: ['WebPage', 'Service', 'FAQPage'] },
  { slug: 'valuta-il-tuo-immobile', expectTypes: ['Service', 'BreadcrumbList'] },
  // Le vecchie pagine /vomero, /chiaia, /posillipo, /centro-storico sono
  // reindirizzate alle landing corrispondenti: non vanno piu' prerenderizzate.
  // La home: template e output coincidono (dist/index.html), quindi title,
  // description, canonical e og restano quelli gia' presenti nel file.
  { slug: 'index', contentOnly: true, expectTypes: ['RealEstateAgent', 'WebSite'] },
  // Costruttori ha title, description, canonical e JSON-LD dentro Helmet:
  // puo' usare il percorso standard, che porta quei tag nell'HTML statico.
  { slug: 'costruttori', expectTypes: ['RealEstateAgent', 'FAQPage'] },
  // Queste tre hanno Helmet senza canonical: si parte dal file di
  // postbuild.js, che il canonical ce l'ha, e si inietta solo il contenuto.
  { slug: 'zero-vincoli-60', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'consulente-mutuo-napoli', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'affitti-vomero-napoli', contentOnly: true, expectTypes: ['Service', 'FAQPage', 'BreadcrumbList'] },
  { slug: 'aste-immobiliari-napoli', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'ristruttura-e-rivendi', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'il-nostro-metodo', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'vendi-casa-vomero', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  // Pagine istituzionali e funnel: title e canonical arrivano da postbuild.js
  { slug: 'chi-siamo', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'comincia', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'contatti', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  { slug: 'lavora-con-noi', contentOnly: true, expectTypes: ['RealEstateAgent'] },
  // Blog: l'elenco e i 19 articoli, ognuno col proprio BlogPosting
  { slug: 'blog', contentOnly: true, expectTypes: ['Blog'] },
  { slug: 'blog-come-vendere-casa-napoli-guida-completa', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-tasse-costi-vendita-casa-napoli-2026', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-trovare-agente-immobiliare-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-documenti-vendita-immobile-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-tassi-bce-giugno-2026-mutui', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-prezzi-case-napoli-2026', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-valutazione-immobile-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-acquisto-prima-casa-napoli-guida', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-mutuo-prima-casa-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-migliori-quartieri-abitare-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-vendere-casa-senza-agenzia-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-zero-vincoli-60-prorogata-31-dicembre-2026', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-bce-ferma-tassi-ottobre-2026-cosa-cambia-mutui-napoli', contentOnly: true, expectTypes: ['BlogPosting'] },
  { slug: 'blog-cedolare-secca-5-canone-concordato-2027-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-condono-edilizio-2027-manovra-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-mutuo-fisso-o-variabile-rialzo-bce-dicembre-2026-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-condono-pratiche-pendenti-silenzio-assenso-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-prezzo-reale-rogito-sanzioni-plusvalenza-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-bce-tassi-2-75-rata-mutuo-surroga-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },
  { slug: 'blog-bonus-casa-2027-cosa-cambia-napoli', contentOnly: true, expectTypes: ['BlogPosting', 'FAQPage'] },

];

function bundleEntry() {
  const outfile = path.join(__dirname, '.ssr-pages-entry.cjs');
  esbuild.buildSync({
    entryPoints: [path.join(__dirname, 'ssr-pages-entry.jsx')],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node18',
    jsx: 'automatic',
    // React/ReactDOM/react-helmet-async devono girare nello stesso Node
    // process che li usa: le lasciamo esterne e le risolve require() dal
    // node_modules del progetto invece di bundlarle.
    external: ['react', 'react-dom', 'react-dom/server', 'react-helmet-async'],
    logLevel: 'silent',
  });
  return outfile;
}

function stripExistingSeoTags(html, { stripGlobalFaqPage }) {
  let out = html
    .replace(/\s*<title>[^<]*<\/title>/, '')
    .replace(/\s*<meta name="title"[^>]*\/>/, '')
    .replace(/\s*<meta name="description"[^>]*\/>/, '')
    .replace(/\s*<meta name="robots"[^>]*\/>/, '')
    .replace(/\s*<link rel="canonical"[^>]*\/>/, '')
    .replace(/\s*<meta property="og:[^"]*"[^>]*\/>/g, '')
    .replace(/\s*<meta property="twitter:[^"]*"[^>]*\/>/g, '')
    .replace(/\s*<meta name="twitter:[^"]*"[^>]*\/>/g, '')
    // WebPage della home: solo in dist/index.html (vedi postbuild.js)
    .replace(/\s*<script type="application\/ld\+json" id="ld-home-webpage">[\s\S]*?<\/script>/, '');

  if (stripGlobalFaqPage) {
    // Il FAQPage globale (domande generiche sul sito) non deve comparire
    // insieme al FAQPage specifico della pagina sulla stessa URL — Google
    // Rich Results considera ambiguo avere due entità FAQPage sulla stessa
    // pagina. Lo rimuoviamo solo quando la pagina ha già il proprio FAQPage.
    out = out.replace(/\s*<script type="application\/ld\+json">\s*\{\s*"@context": "https:\/\/schema\.org",\s*"@type": "FAQPage"[\s\S]*?<\/script>/, '');
  }
  return out;
}

function injectContent(html, contentHtml) {
  return html.replace(
    /<div id="root">[\s\S]*?<\/div>/,
    `<div id="root">${contentHtml}</div>`
  );
}

function main() {
  const entryFile = bundleEntry();
  const { renderSsrPage } = require(entryFile);

  const template = fs.readFileSync(templatePath, 'utf8');
  const report = [];

  for (const { slug, expectTypes, contentOnly } of SSR_PAGES) {
    const { contentHtml, title, meta, link, script } = renderSsrPage(slug);
    const pageOwnFaqPage = /"@type"\s*:\s*"FAQPage"/.test(script);

    let html = stripExistingSeoTags(template, { stripGlobalFaqPage: pageOwnFaqPage });
    // Inserisce i tag Helmet (title/meta/link) subito prima di </head>,
    // e il JSON-LD della pagina subito dopo (rimane comunque dentro <head>).
    html = html.replace('</head>', `${title}\n${meta}\n${link}\n</head>`);
    html = html.replace('</head>', `${script}\n</head>`);
    html = injectContent(html, contentHtml);

    const outPath = path.join(distDir, `${slug}.html`);
    if (contentOnly) {
      if (!fs.existsSync(outPath)) {
        console.error(`[prerender-ssr-pages] ERRORE: ${slug}.html non trovato: postbuild.js deve girare prima.`);
        process.exit(1);
      }
      html = injectContent(fs.readFileSync(outPath, 'utf8'), contentHtml);
    }
    fs.writeFileSync(outPath, html, 'utf8');

    // Validazione strutturale minima: H1 presente, meta description non
    // vuota, ogni @type atteso presente tra i blocchi JSON-LD, JSON valido.
    const hasH1 = /<h1[^>]*>.*?<\/h1>/s.test(contentHtml);
    const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/);
    const hasDesc = !!descMatch && descMatch[1].trim().length > 0;
    const ldJsonBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(m => m[1]);
    const foundTypes = new Set();
    const jsonErrors = [];
    for (const block of ldJsonBlocks) {
      try {
        const parsed = JSON.parse(block);
        const items = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of items) {
          const types = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
          types.forEach(t => foundTypes.add(t));
          if (types.includes('FAQPage')) {
            if (!Array.isArray(item.mainEntity) || item.mainEntity.length === 0) {
              jsonErrors.push('FAQPage.mainEntity è vuoto o mancante');
            } else {
              item.mainEntity.forEach((q, i) => {
                if (!q.name) jsonErrors.push(`FAQPage.mainEntity[${i}] senza "name"`);
                if (!q.acceptedAnswer || !q.acceptedAnswer.text) jsonErrors.push(`FAQPage.mainEntity[${i}] senza "acceptedAnswer.text"`);
              });
            }
          }
        }
      } catch (e) {
        jsonErrors.push(`JSON-LD non valido: ${e.message}`);
      }
    }
    const missingTypes = expectTypes.filter(t => !foundTypes.has(t));

    report.push({
      slug,
      hasH1,
      hasDesc,
      ldJsonCount: ldJsonBlocks.length,
      missingTypes,
      jsonErrors,
    });
  }

  fs.unlinkSync(entryFile);

  console.log('\n[prerender-ssr-pages] Report validazione:\n');
  let anyError = false;
  for (const r of report) {
    const ok = r.hasH1 && r.hasDesc && r.missingTypes.length === 0 && r.jsonErrors.length === 0;
    const status = ok ? '✓' : '✗';
    if (!ok) anyError = true;
    console.log(`${status} dist/${r.slug}.html — H1:${r.hasH1} desc:${r.hasDesc} ld+json:${r.ldJsonCount} tipi:${[...new Set(r.missingTypes)].length ? 'mancano ' + r.missingTypes.join(',') : 'ok'}`);
    if (r.jsonErrors.length) {
      r.jsonErrors.forEach(e => console.log(`   ⚠️  ${e}`));
    }
  }
  console.log(`\n[prerender-ssr-pages] Generati ${report.length} file HTML con contenuto reale + JSON-LD in dist/`);
  if (anyError) {
    console.error('\n[prerender-ssr-pages] ATTENZIONE: una o più pagine hanno fallito la validazione (vedi sopra).');
    process.exit(1);
  }
}

main();
