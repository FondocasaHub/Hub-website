/*
 * Rubrica "I prezzi dei quartieri" di HUB 24.
 *
 * Uso: node scripts/hub24-prezzi/genera.mjs vomero
 *
 * Legge scripts/hub24-prezzi/quartieri/<slug>.mjs e scrive:
 *  - public/hub24/prezzi-case-<slug>.html       pagina permanente, indicizzabile
 *  - scripts/hub24-prezzi/blocchi/<uscita>-<slug>.html   sezione da inserire nel numero della domenica
 *
 * I file generati non si correggono a mano: si correggono i dati o questo script. Vedi README.md.
 */
import fs from "node:fs";
import { SITE, ORG_ID, ORG_AUTORE, TITOLARE, TITOLARE_ID } from "../../src/config/azienda.js";

const slug = process.argv[2];
if (!slug) throw new Error("Indica il quartiere, es. node scripts/hub24-prezzi/genera.mjs vomero");
const q = (await import(`./quartieri/${slug}.mjs`)).default;

const QUARTIERI = [["Vomero", "vomero"], ["Arenella", "arenella"], ["Chiaia", "chiaia"], ["Posillipo", "posillipo"], ["Fuorigrotta", "fuorigrotta"], ["Colli Aminei", "colli-aminei"], ["Soccavo", "soccavo"], ["Centro Storico", "centro-storico"]];
const URL = `${SITE}/hub24/prezzi-case-${q.slug}`;
const IMG = `${SITE}/images/hub24/prezzi-case-${q.slug}.jpg`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (s) => Number(String(s).replace(/[^\d]/g, ""));
const it = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const NUMERI = { 2: "due", 3: "tre", 4: "quattro", 5: "cinque" };
const somma = (r) => r[1] + r[2];
const PARTENZA = { quartiere: "Vomero", dal: "dal Vomero", uscita: "2026-12-06" };
const prima = q.nome === PARTENZA.quartiere;
const conE = (a) => a.join(", ").replace(/, ([^,]*)$/, " e $1");

const strade = q.prezzi.map(([via, v25, v26, centrale, intervallo]) => {
  const [min, max] = intervallo.split("–").map(num);
  return { via, v25, v26, centrale, intervallo, med: num(centrale), min, max };
});
if (q.prezzi.reduce((t, r) => t + somma(r), 0) !== q.vendite) throw new Error("Le vendite per strada non fanno il totale");
if (q.fasce && q.fasce.reduce((t, r) => t + r[1], 0) !== q.vendite) throw new Error("Le vendite per superficie non fanno il totale");
const alta = [...strade].sort((a, b) => b.med - a.med)[0];
const elenco = strade.map((s) => `${s.via} ${s.centrale}`).join(", ").replace(/, ([^,]*)$/, " e $1");

const TITLE = `Prezzi case ${q.nome}: €/mq delle vendite reali | HUB 24`;
const DESC = q.descrizione || `Quanto costa una casa ${q.alQuartiere}: ${q.vendite} vendite ${q.periodo}, valore centrale ${q.centrale} €/mq. Prezzi strada per strada e per superficie.`;
const RISPOSTA = q.risposta || `Nelle ${q.vendite} vendite di appartamenti che abbiamo rilevato ${q.alQuartiere}, ${q.periodo}, il valore centrale è ${q.centrale} euro al metro quadro: metà delle case è stata venduta sopra e metà sotto.`;

const OMI_E = q.colonnaOmi ? "valori medi" : "intervalli";

const FAQ = [
  [`Quanto costa al metro quadro una casa ${q.alQuartiere}?`, `${RISPOSTA} Per strada: ${elenco}. Sono valori indicativi: il prezzo di una casa dipende anche da piano, affaccio, stato e documenti.`],
  [`Qual è la strada più cara ${q.alQuartiere} tra quelle analizzate?`, q.faqStrada || `Nel nostro campione è ${alta.via}, con un valore centrale di ${alta.centrale} su ${alta.v25 + alta.v26} vendite. Abbiamo analizzato ${NUMERI[strade.length] || strade.length} strade con i palazzi vicini: non è una classifica di tutto il quartiere.`],
  ["Perché i prezzi di vendita sono diversi da quelli degli annunci?", "L'annuncio riporta il prezzo richiesto dal proprietario. Il prezzo di vendita è quello scritto nell'atto, dopo la trattativa. Anche le quotazioni OMI sono un'altra cosa: sono " + OMI_E + " per zona calcolati dall'Agenzia delle Entrate."],
  ["Posso usare questi valori per stabilire il prezzo della mia casa?", "Solo come primo riferimento. Nella stessa strada la differenza tra la vendita più bassa e la più alta è molto ampia. Per una valutazione servono un sopralluogo e il controllo dei documenti."],
  ["Quando escono i prezzi degli altri quartieri?", `${prima ? `La rubrica parte con il numero di HUB 24 di domenica ${it(q.uscita)}.` : `La rubrica è partita ${PARTENZA.dal} con il numero di HUB 24 di domenica ${it(PARTENZA.uscita)}.`} Ogni domenica è dedicata a un quartiere di Napoli. Per riceverla basta iscriversi gratis a HUB 24.`],
];

const ld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${URL}#articolo`,
      headline: `Prezzi delle case ${q.alQuartiere}: quanto si vende davvero, strada per strada`,
      description: DESC,
      image: IMG,
      datePublished: q.pubblicato,
      dateModified: q.aggiornato,
      inLanguage: "it-IT",
      mainEntityOfPage: URL,
      author: { "@type": "Person", "@id": TITOLARE_ID, name: TITOLARE, url: `${SITE}/chi-siamo` },
      publisher: ORG_AUTORE,
      isPartOf: { "@type": "Periodical", name: "HUB 24", url: `${SITE}/hub24`, publisher: { "@id": ORG_ID } },
      about: { "@type": "Place", name: `${q.nome}, Napoli`, address: { "@type": "PostalAddress", addressLocality: "Napoli", addressRegion: "Campania", addressCountry: "IT" } },
      temporalCoverage: "2025-01/2026-09",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [["Home", `${SITE}/`], ["HUB 24", `${SITE}/hub24`], [`Prezzi case ${q.nome}`, URL]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
    },
    { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: FAQ.map(([d, r]) => ({ "@type": "Question", name: d, acceptedAnswer: { "@type": "Answer", text: r } })) },
  ],
};

// Grafico: per ogni strada la linea va dalla vendita più bassa alla più alta, il punto è il valore centrale.
const [MIN, MAX] = q.scala || [2000, 7000];
const PASSO = q.passo || 1000;
const TACCHE = Array.from({ length: (MAX - MIN) / PASSO + 1 }, (_, i) => MIN + i * PASSO);
if (strade.some((s) => s.min < MIN || s.max > MAX)) throw new Error("Il grafico non contiene tutti i valori: allargare la scala");
const x = (v) => (((v - MIN) / (MAX - MIN)) * 100).toFixed(2);
const grafico = `<figure class="graf" aria-label="Dal valore più basso al più alto per strada, con il valore centrale">
  <figcaption>Euro al metro quadro: la linea va dalla vendita più bassa alla più alta, il punto è il valore centrale</figcaption>
${strade.map((s) => `  <div class="riga" tabindex="0" title="${esc(`${s.via}: da ${s.intervallo}, valore centrale ${s.centrale}`)}"><span class="via">${esc(s.via)}</span><span class="asse"><i class="lin" style="left:${x(s.min)}%;right:${(100 - x(s.max)).toFixed(2)}%"></i><i class="pun" style="left:${x(s.med)}%"></i><b style="left:${x(s.med)}%">${esc(s.centrale.replace(" €/mq", ""))}</b></span></div>`).join("\n")}
  <div class="riga scala" aria-hidden="true"><span class="via"></span><span class="asse">${TACCHE.map((v) => `<em style="left:${x(v)}%">${v.toLocaleString("it-IT", { useGrouping: "always" })}</em>`).join("")}</span></div>
</figure>`;

const tabStrade = `<div class="tbl"><table>
<caption>${esc(q.titoloPrezzi)}</caption>
<thead><tr><th scope="col">Strada</th><th scope="col">Vendite 2025</th><th scope="col">Vendite 2026</th><th scope="col">Valore centrale</th><th scope="col">Dal più basso al più alto</th></tr></thead>
<tbody>${strade.map((s) => `<tr><th scope="row">${esc(s.via)}</th><td>${s.v25}</td><td>${s.v26}</td><td><strong>${esc(s.centrale)}</strong></td><td>${esc(s.intervallo)}</td></tr>`).join("")}</tbody>
</table></div>`;

const css = `*,*::before,*::after{box-sizing:border-box}
:root{--paper:#F5E1CF;--paper-2:#EFD3BC;--ink:#1B1714;--ink-soft:#5A4D44;--rule:#C9A88E;--navy:#0A1628;--gold:#C9A15A;--accent:#9C2F1C;
--f-display:"Libre Caslon Display","Libre Caslon Text",Georgia,serif;--f-head:"Libre Caslon Text",Georgia,serif;--f-body:"Source Serif 4",Georgia,serif;--f-ui:"IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--f-body);font-size:18px;line-height:1.6}
.wrap{max-width:900px;margin:0 auto;padding-left:max(18px,env(safe-area-inset-left,0px));padding-right:max(18px,env(safe-area-inset-right,0px))}
a{color:inherit}:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.testa{background:var(--navy);color:var(--paper)}
.testa .wrap{padding-block:16px;display:flex;justify-content:space-between;align-items:center;gap:14px;font-family:var(--f-ui);font-size:15px}
.testa img{height:42px;width:auto;display:block}.testa a.isc{border:1.5px solid var(--gold);color:var(--gold);padding:8px 14px;text-decoration:none;font-weight:600;white-space:nowrap}
.apre{background:var(--navy);color:var(--paper);padding-block:18px 44px}
.bric{font-family:var(--f-ui);font-size:14px;margin:0 0 22px}
.kick{font-family:var(--f-ui);font-weight:600;font-size:14px;color:var(--gold);margin:0 0 10px}
h1{font-family:var(--f-display);font-weight:400;font-size:clamp(38px,7vw,66px);line-height:1.04;margin:0 0 18px;color:#fff;text-wrap:balance}
.lead{font-family:var(--f-head);font-size:clamp(18px,2.4vw,21px);line-height:1.5;margin:0 0 12px;max-width:62ch}
.data{font-family:var(--f-ui);font-size:14px;margin:16px 0 0;color:#D9C6B5}
.num{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--ink);font-family:var(--f-ui)}
.num div{padding:22px 14px;border-left:1px solid var(--rule)}.num div:first-child{border-left:0;padding-left:0}
.num strong{display:block;font-family:var(--f-head);font-size:clamp(23px,4.4vw,36px);line-height:1.15}.num span{font-size:15px;color:var(--ink-soft);line-height:1.35;display:block;margin-top:4px}
section{padding-block:38px;border-bottom:1px solid var(--ink)}
h2{font-family:var(--f-head);font-size:clamp(25px,3.8vw,34px);line-height:1.15;margin:0 0 14px;text-wrap:balance}
h3{font-family:var(--f-head);font-size:20px;line-height:1.3;margin:0 0 6px}
p{margin:0 0 14px;max-width:68ch}.nota{font-family:var(--f-ui);font-size:14.5px;line-height:1.5;color:var(--ink-soft);max-width:80ch}
.tbl{overflow-x:auto;margin:18px 0 14px}table{width:100%;border-collapse:collapse;font-family:var(--f-ui);font-size:16px;font-variant-numeric:tabular-nums}
caption{text-align:left;font-weight:600;padding-bottom:10px}th,td{text-align:left;padding:11px 10px 11px 0;border-bottom:1px solid var(--rule);vertical-align:top}
thead th{font-size:14px;color:var(--ink-soft);border-bottom:1.5px solid var(--ink)}tbody th{font-weight:600}
.graf{margin:24px 0 6px;font-family:var(--f-ui)}.graf figcaption{font-size:15px;font-weight:600;margin-bottom:14px}
.riga{display:grid;grid-template-columns:150px 1fr;align-items:center;gap:16px}.via{font-size:16px}
.asse{position:relative;height:58px;display:block;margin-right:20px}.lin,.pun{position:absolute;top:36px}
.lin{height:4px;margin-top:-2px;background:var(--navy);opacity:.35;border-radius:2px}
.pun{width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--navy);box-shadow:0 0 0 2px var(--paper)}
.asse b{position:absolute;top:2px;transform:translateX(-50%);font-size:16px;font-weight:600}.riga:hover .lin,.riga:focus .lin{opacity:.7}
.scala .asse{height:26px;border-top:1px solid var(--rule)}.scala em{position:absolute;top:4px;transform:translateX(-50%);font-style:normal;font-size:13px;color:var(--ink-soft)}
.tre{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-top:20px}.tre p{font-size:16.5px;margin:0}
.serie{background:var(--navy);color:var(--paper);border:0}.serie h2{color:#fff}.serie .nota{color:#D9C6B5}
.serie ul{list-style:none;display:flex;flex-wrap:wrap;gap:10px;padding:0;margin:18px 0 24px;font-family:var(--f-ui);font-size:16px}
.serie li{border:1px solid rgba(201,161,90,.5);padding:8px 14px}.serie li.ora{background:var(--gold);color:var(--navy);font-weight:600;border-color:var(--gold)}
.bt{display:inline-block;padding:13px 20px;font-family:var(--f-ui);font-weight:600;font-size:17px;text-decoration:none;background:var(--navy);color:#fff;margin:0 10px 10px 0}
.bt.oro{background:var(--gold);color:var(--navy)}.bt.vuoto{background:none;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.faq div{border-top:1px solid var(--rule);padding:18px 0 6px}
footer{padding-block:24px 36px;font-family:var(--f-ui);font-size:14px;color:var(--ink-soft)}footer p{margin:0 0 6px}
@media (max-width:680px){body{font-size:17px}.tre{grid-template-columns:1fr;gap:18px}.num{grid-template-columns:1fr}.num div,.num div:first-child{padding:14px 0;border-left:0;border-top:1px solid var(--rule)}.num div:first-child{border-top:0}
.riga{grid-template-columns:1fr;gap:0;margin-bottom:6px}.scala .via{display:none}.asse{margin-inline:18px}
.strade thead{display:none}.strade tbody tr{display:block;border-bottom:1px solid var(--rule);padding:12px 0}.strade tbody th,.strade tbody td{display:flex;justify-content:space-between;gap:14px;border:0;padding:3px 0;text-align:right}.strade tbody th{font-size:18px;text-align:left}.strade td::before{content:attr(data-e);color:var(--ink-soft);text-align:left}}`;

// Sul telefono le righe della tabella diventano schede: ogni cella porta con sé la propria etichetta.
const conEtichette = (html, et) => html.replace('class="tbl"', 'class="tbl strade"').replace(/<tr><th scope="row">.*?<\/tr>/g, (r) => { let i = 0; return r.replace(/<td>/g, () => `<td data-e="${et[i++]}">`); });

const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Pagina generata da scripts/hub24-prezzi/genera.mjs: non correggerla a mano. -->
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${URL}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="FondoCasa Hub">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="${esc(`Prezzi delle case ${q.alQuartiere}, strada per strada`)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${URL}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="article:published_time" content="${q.pubblicato}">
<meta property="article:modified_time" content="${q.aggiornato}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=IBM+Plex+Sans+Condensed:wght@400;500;600&display=swap">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>
${css}
</style>
</head>
<body>
<header class="testa"><div class="wrap"><a href="/" aria-label="FondoCasa Hub, home"><img src="/images/logo-hub-bianco.png" alt="HUB Immobiliare Creditizio Assicurativo"></a><a class="isc" href="/hub24">Ricevi HUB 24 gratis</a></div></header>
<main>
<div class="apre"><div class="wrap">
  <nav class="bric" aria-label="Percorso"><a href="/">Home</a> › <a href="/hub24">HUB 24</a> › Prezzi case ${esc(q.nome)}</nav>
  <p class="kick">HUB 24, i prezzi dei quartieri</p>
  <h1>Prezzi delle case ${esc(q.alQuartiere)}: quanto si vende davvero</h1>
  <p class="lead">${esc(RISPOSTA)}</p>
  <p class="lead">Sono prezzi di vendita, non quelli richiesti negli annunci. Qui sotto li trovi strada per strada.</p>
  <p class="data">Dati rilevati il <time datetime="${q.rilevatoIl}">${it(q.rilevatoIl)}</time>. Di <a href="/chi-siamo">${esc(TITOLARE)}</a>, FondoCasa Hub, nel settore immobiliare e creditizio dal 1999.</p>
</div></div>
<div class="wrap">
  <div class="num">
    <div><strong>${q.centrale} €/mq</strong><span>valore centrale delle ${q.vendite} vendite</span></div>
    <div><strong>${q.prezzoCentrale} €</strong><span>prezzo centrale di un appartamento venduto</span></div>
    <div><strong>${q.mqCentrale} mq</strong><span>superficie centrale degli appartamenti venduti</span></div>
  </div>
  <section>
    <h2>Quanto costa una casa ${esc(q.alQuartiere)}, strada per strada?</h2>
    <p>${esc(q.testoStrade || `Tra le ${NUMERI[strade.length] || strade.length} strade analizzate il valore centrale più alto è in ${alta.via.replace(/^Via/, "via").replace(/^Piazza/, "piazza")}: ${alta.centrale}. In ogni strada, però, le vendite più basse e quelle più alte sono molto lontane tra loro.`)}</p>
    ${grafico}
    ${conEtichette(tabStrade, ["Vendite 2025", "Vendite 2026", "Valore centrale", "Dal più basso al più alto"])}
    <p class="nota">${esc(q.notaPrezzi)}</p>
  </section>
${q.fasce ? `  <section>
    <h2>Le case piccole costano di più al metro quadro?</h2>
    <p>${esc(q.testoFasce || "Nel nostro campione sì. Gli appartamenti fino a 80 mq hanno il valore centrale più alto, quelli oltre 120 mq il più basso. Il prezzo totale, invece, cresce con la superficie.")}</p>
    <div class="tbl"><table>
      <caption>Le stesse ${q.vendite} vendite, divise per superficie</caption>
      <thead><tr><th scope="col">Superficie</th><th scope="col">Vendite</th><th scope="col">Valore centrale</th></tr></thead>
      <tbody>${q.fasce.map(([f, n, v]) => `<tr><th scope="row">${esc(f)}</th><td>${n}</td><td><strong>${esc(v)}</strong></td></tr>`).join("")}</tbody>
    </table></div>
    <p class="nota">Con ${conE(q.fasce.map((r) => r[1]))} vendite per gruppo è un'indicazione, non una regola: contano anche strada, piano e stato della casa.</p>
  </section>
` : ""}  <section>
    <h2>Vendite, quotazioni e annunci: perché i numeri sono diversi</h2>
    <p>Chi cerca i prezzi ${esc(q.delQuartiere)} trova cifre che non coincidono. Misurano tre cose diverse.</p>
    <div class="tre">
      <div><h3>Prezzi di vendita</h3><p>Quelli scritti negli atti. Sono i ${q.centrale} €/mq di questa pagina, su ${q.vendite} vendite.</p></div>
      <div><h3>Quotazioni OMI</h3><p>${OMI_E[0].toUpperCase() + OMI_E.slice(1)} per zona dell'Agenzia delle Entrate. Non sono il prezzo di una singola casa.</p></div>
      <div><h3>Prezzi degli annunci</h3><p>${q.annunci ? `Quanto chiede chi vende: ${q.annunci.valore} €/mq a ${q.annunci.mese} secondo Immobiliare.it, <a href="${q.annunci.file}">citato in HUB 24 n. ${q.annunci.numero}</a>.` : "Quanto chiede chi vende, prima della trattativa. Il prezzo scritto nell'atto può essere diverso."}</p></div>
    </div>
    ${conEtichette(`<div class="tbl"><table>
      <caption>${esc(q.titoloOmi || `Quotazioni ufficiali e numero di vendite nelle zone ${q.delQuartiere} e dintorni`)}</caption>
      <thead><tr><th scope="col">Zona dell'Agenzia delle Entrate</th><th scope="col">${q.colonnaOmi || "Quotazione, 1° semestre 2026"}</th><th scope="col">Abitazioni vendute nel 2025</th></tr></thead>
      <tbody>${q.omi.map(([z, v, n]) => `<tr><th scope="row">${esc(z)}</th><td>${esc(v)}</td><td>${esc(n)}</td></tr>`).join("")}</tbody>
    </table></div>`, ["Quotazione", "Vendute nel 2025"])}
    <p class="nota">Fonte: Agenzia delle Entrate, Osservatorio del Mercato Immobiliare: ${q.fonteOmi || `<a href="https://www1.agenziaentrate.gov.it/servizi/Consultazione/ricerca.htm" rel="noopener">quotazioni del 1° semestre 2026</a> per abitazioni civili in stato normale e <a href="https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/pubblicazioni/statistiche-regionali" rel="noopener">Statistiche regionali 2026 Campania</a>`}. Tra parentesi la variazione sul 2024. Le vendite sono transazioni normalizzate: mezza casa venduta conta 0,5. ${esc(q.notaOmi || "Le zone comprendono anche una parte dell'Arenella.")}</p>
  </section>
  <section>
    <h2>Che cosa significa per te</h2>
    <div class="tre" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      <div><h3>Se vuoi vendere</h3><p>Parti dalle vendite della tua strada, poi guarda che cosa rende la tua casa diversa: piano, ascensore, affaccio, stato, documenti. Un prezzo preso dagli annunci può portarti fuori strada.</p></div>
      <div><h3>Se vuoi comprare</h3><p>Confronta il prezzo richiesto con le vendite vicine e chiedi che cosa giustifica la differenza. Verifica il budget prima delle visite, anche con un <a href="/consulente-mutuo-napoli">consulente per il mutuo</a>.</p></div>
    </div>
    <p style="margin-top:26px"><a class="bt" href="/valuta-il-tuo-immobile">Chiedi una valutazione gratuita</a><a class="bt vuoto" href="${q.landing}">Vendere e comprare ${esc(q.alQuartiere)}</a></p>
  </section>
</div>
<section class="serie"><div class="wrap">
  <h2>Ogni domenica un quartiere di Napoli</h2>
  <p>${prima ? `Si parte ${PARTENZA.dal}, con il numero di domenica ${it(q.uscita)}. Nelle settimane successive HUB 24 pubblica` : `La rubrica è partita ${PARTENZA.dal}. I prezzi ${esc(q.delQuartiere)} escono con il numero di domenica ${it(q.uscita)}. Nelle altre settimane HUB 24 pubblica`} i prezzi degli altri quartieri, con lo stesso metodo: vendite reali, numero di casi, fonte e data.</p>
  <ul>${QUARTIERI.map(([n, s]) => { const f = fs.existsSync(`public/hub24/prezzi-case-${s}.html`); return s === q.slug ? `<li class="ora" aria-current="page">${n}</li>` : `<li>${f ? `<a href="/hub24/prezzi-case-${s}">${n}</a>` : n}</li>`; }).join("")}</ul>
  <p><a class="bt oro" href="/hub24">Iscriviti gratis a HUB 24</a></p>
  <p class="nota">Una email ogni domenica mattina. Ti disiscrivi quando vuoi.</p>
</div></section>
<div class="wrap"><section class="faq" id="domande">
  <h2>Domande frequenti sui prezzi ${esc(q.delQuartiere)}</h2>
${FAQ.map(([d, r]) => `  <div><h3>${esc(d)}</h3><p>${esc(r)}</p></div>`).join("\n")}
</section></div>
</main>
<footer class="wrap">
  <p><strong>FC Punto Hub Srl</strong> · Via Pietro Mascagni 35, 80128 Napoli · Tel. 081 18653202 · WhatsApp 392 457 9047</p>
  <p><a href="/">fondocasahub.com</a> · <a href="/hub24">HUB 24</a> · <a href="/contatti">Contatti</a> · <a href="https://www.iubenda.com/privacy-policy/40741385" target="_blank" rel="noopener">Privacy</a></p>
  <p>Contenuto informativo: non è una perizia né una promessa di prezzo.</p>
</footer>
</body>
</html>
`;
fs.writeFileSync(`public/hub24/prezzi-case-${q.slug}.html`, pagina);

// Sezione per il numero della domenica: usa le classi già presenti nel modello di HUB 24.
// Già usciti: i quartieri con un blocco datato prima di questo numero.
const usciti = QUARTIERI.filter(([, s]) => fs.readdirSync("scripts/hub24-prezzi/blocchi").some((f) => f.endsWith(`-${s}.html`) && f.slice(0, 10) < q.uscita));
const blocco = `<!-- prezzi-quartieri:inizio (generato da scripts/hub24-prezzi/genera.mjs) -->
<section class="page" id="prezzi">
  <div class="page-label"><b>I prezzi dei quartieri</b><span>${esc(q.nome)}</span></div>
  <div class="grid">
    <article class="c7">
      <p class="kicker">${prima ? "Nuova rubrica" : "Ogni domenica un quartiere"}</p>
      <h2>${esc(q.titoloBlocco || `${q.nome}, ${q.centrale} euro al metro quadro: i prezzi di vendita strada per strada`)}</h2>
      <p>${esc(RISPOSTA)}</p>
      <div class="tbl"><table>
        <thead><tr><th>Strada e palazzi vicini</th><th>Vendite</th><th>Valore centrale</th></tr></thead>
        <tbody>${strade.map((s) => `<tr><td>${esc(s.via)}</td><td>${s.v25 + s.v26}</td><td class="n">${esc(s.centrale)}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="note">Elaborazione FondoCasa Hub su ${q.vendite} compravendite rilevate con euromq il ${it(q.rilevatoIl)}. È un campione. Valori indicativi, non sono una promessa di prezzo.</p>
    </article>
    <aside class="c5 vr">
      <div class="box">
        <h3>Ogni domenica un quartiere</h3>
        <p>${prima ? `Da oggi HUB 24 pubblica ogni settimana i prezzi di vendita di un quartiere di Napoli. Si comincia ${PARTENZA.dal}.` : `HUB 24 pubblica ogni settimana i prezzi di vendita di un quartiere di Napoli. Già usciti: ${conE(usciti.map(([n, s]) => `<a href="${SITE}/hub24/prezzi-case-${s}">${n}</a>`))}.`} Seguiranno ${conE(QUARTIERI.filter((r) => r[1] !== q.slug && !usciti.includes(r)).map(([n]) => n))}.</p>
        <p><a href="${URL}"><strong>Tutti i prezzi ${esc(q.delQuartiere)}: intervalli${q.fasce ? ", superfici" : ""} e quotazioni ufficiali</strong></a></p>
      </div>
    </aside>
  </div>
</section>
<!-- prezzi-quartieri:fine -->
`;
fs.writeFileSync(`scripts/hub24-prezzi/blocchi/${q.uscita}-${q.slug}.html`, blocco);
console.log(`title ${TITLE.length} caratteri, description ${DESC.length}`);
