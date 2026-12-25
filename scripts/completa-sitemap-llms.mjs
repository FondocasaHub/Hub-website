/*
 * Ultimo passo del postbuild: completa e verifica dist/sitemap.xml e
 * dist/llms.txt rispetto alle pagine che il sito serve davvero.
 *
 * public/sitemap.xml e public/llms.txt restano la fonte: li aggiornano
 * scripts/blog/aggiungi-articolo.mjs (articoli) e Sensoria (immobili, vedi
 * SENSORIA.md). Questo script non li tocca: lavora solo sulle copie in dist/.
 *
 * 1. Elenca le pagine indicizzabili: i rewrite statici di vercel.json, la home
 *    e le schede /immobili/<slug>/. Una pagina è indicizzabile se il file
 *    esiste, non ha "noindex" e il suo canonical è sul dominio. L'URL usato è
 *    quello del canonical della pagina.
 * 2. Sitemap: aggiunge le pagine indicizzabili che mancano (lastmod dalle date
 *    del JSON-LD della pagina, se ci sono) e segnala gli URL che non
 *    corrispondono a una pagina indicizzabile (redirect, 404, noindex).
 * 3. llms.txt: aggiunge in fondo, nella sezione "Altre pagine", ogni URL della
 *    sitemap non ancora citato, con title e meta description della pagina.
 *    Segnala i link di llms.txt che non portano a una pagina indicizzabile.
 *
 * Come enrich-static-pages.mjs non fa mai fallire il build: i problemi sono
 * avvisi nel log di Vercel.
 */
import fs from "node:fs";
import path from "node:path";
import { SITE } from "../src/config/azienda.js";

const DIST = path.resolve("dist");
const log = (...a) => console.log("[sitemap-llms]", ...a);
const warn = (...a) => console.warn("[sitemap-llms] ATTENZIONE:", ...a);

// Pagine servite ma da non mettere in sitemap anche senza noindex nel file.
const ESCLUSE = new Set(["/grazie", "/area-agenti", "/area-costruttore", "/resta-informato", "/recensione", "/privacy", "/cookie", "/note-legali"]);

const unesc = (s) =>
  s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const pick = (html, re) => {
  const m = html.match(re);
  return m ? unesc(m[1]).trim() : null;
};
const norm = (u) => u.replace(/\/$/, "") || "/";

function paginaDaFile(rel) {
  const file = path.join(DIST, rel);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  const html = fs.readFileSync(file, "utf8");
  const robots = pick(html, /<meta[^>]*name="robots"[^>]*content="([^"]*)"/) || "";
  const canonical = pick(html, /<link[^>]*rel="canonical"[^>]*href="([^"]*)"/);
  const title = pick(html, /<title[^>]*>([^<]*)<\/title>/);
  const desc = pick(html, /<meta[^>]*name="description"[^>]*content="([^"]*)"/);
  // Data più recente tra dateModified/datePublished dei JSON-LD della pagina
  const date = [...html.matchAll(/"date(?:Modified|Published)"\s*:\s*"(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]).sort().pop() || null;
  return { rel, html, noindex: /noindex/i.test(robots), canonical, title, desc, date };
}

function pagineIndicizzabili() {
  const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
  const out = new Map(); // url canonico normalizzato -> pagina
  const aggiungi = (route, rel) => {
    if (ESCLUSE.has(norm(route))) return;
    const p = paginaDaFile(rel);
    if (!p) return warn(`${route}: il rewrite punta a ${rel}, che non esiste in dist/`);
    if (p.noindex) return;
    if (!p.canonical || !p.canonical.startsWith(SITE)) return warn(`${route}: canonical mancante o fuori dominio (${p.canonical})`);
    out.set(norm(p.canonical), { ...p, url: p.canonical });
  };
  aggiungi("/", "index.html");
  for (const r of vercel.rewrites) {
    if (r.has || /[:(*]/.test(r.source)) continue; // solo route statiche
    if (!r.destination.endsWith(".html")) continue;
    aggiungi(r.source, r.destination.replace(/^\//, ""));
  }
  const dirImmobili = path.join(DIST, "immobili");
  if (fs.existsSync(dirImmobili)) {
    for (const slug of fs.readdirSync(dirImmobili)) {
      if (fs.existsSync(path.join(dirImmobili, slug, "index.html"))) aggiungi(`/immobili/${slug}/`, `immobili/${slug}/index.html`);
    }
  }
  return out;
}

function completaSitemap(pagine) {
  const file = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(file)) return warn("dist/sitemap.xml non trovato: controlla public/sitemap.xml"), [];
  let xml = fs.readFileSync(file, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const presenti = new Set(locs.map(norm));

  for (const loc of locs) {
    const p = pagine.get(norm(loc));
    if (!p) warn(`in sitemap ma non è una pagina indicizzabile (redirect, 404 o noindex): ${loc}`);
    else if (p.url !== loc) warn(`in sitemap con un URL diverso dal canonical: ${loc} → ${p.url}`);
  }

  const mancanti = [...pagine.values()].filter((p) => !presenti.has(norm(p.url)));
  if (mancanti.length) {
    const righe = mancanti
      .map((p) => `  <url>\n    <loc>${p.url}</loc>\n${p.date ? `    <lastmod>${p.date}</lastmod>\n` : ""}  </url>`)
      .join("\n");
    xml = xml.replace("</urlset>", `  <!-- Aggiunte in automatico da scripts/completa-sitemap-llms.mjs -->\n${righe}\n</urlset>`);
    fs.writeFileSync(file, xml);
    mancanti.forEach((p) => log(`sitemap: aggiunto ${p.url}`));
  }
  log(`sitemap: ${locs.length + mancanti.length} URL (${mancanti.length} aggiunti)`);
  return [...locs, ...mancanti.map((p) => p.url)];
}

function completaLlms(pagine, urlSitemap) {
  const file = path.join(DIST, "llms.txt");
  if (!fs.existsSync(file)) return warn("dist/llms.txt non trovato: controlla public/llms.txt");
  let txt = fs.readFileSync(file, "utf8");
  const citati = [...txt.matchAll(/\((https:\/\/www\.fondocasahub\.com[^)\s]*)\)/g)].map((m) => m[1]);
  const giaCitati = new Set(citati.map(norm));

  for (const u of citati) if (!pagine.has(norm(u))) warn(`llms.txt cita una pagina non indicizzabile: ${u}`);

  const daAggiungere = urlSitemap
    .filter((u) => !giaCitati.has(norm(u)) && pagine.has(norm(u)))
    .map((u) => pagine.get(norm(u)));
  if (daAggiungere.length) {
    const nome = (p) => (p.title || p.url).replace(/\s*[|·]\s*(FondoCasa Hub|HUB Napoli|FCpuntoHUB|FC Punto Hub Napoli)\s*$/, "");
    const righe = daAggiungere.map((p) => `- [${nome(p)}](${p.url})${p.desc ? `: ${p.desc}` : ""}`).join("\n");
    txt = `${txt.replace(/\s*$/, "")}\n\n## Altre pagine\n\n${righe}\n`;
    fs.writeFileSync(file, txt);
  }
  log(`llms.txt: ${citati.length + daAggiungere.length} link (${daAggiungere.length} aggiunti in "Altre pagine")`);
}

try {
  const pagine = pagineIndicizzabili();
  log(`${pagine.size} pagine indicizzabili trovate in dist/`);
  const urlSitemap = completaSitemap(pagine);
  completaLlms(pagine, urlSitemap);
} catch (e) {
  warn(`errore inatteso, sitemap e llms.txt restano quelli di public/: ${e.message}`);
}
