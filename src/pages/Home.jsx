import React, { useEffect, useRef, useState } from "react";
import NavLink from "../components/NavLink";
import ContactForms from "../components/ContactForms";
import { urlDiPagina } from "../config/routes";
import { TEAM as TEAM_COMPOSIZIONE, ANNO_INIZIO_TITOLARE } from "../config/azienda";
import { TESTIMONIALS } from "../config/testimonials";
import { ZONE as PREZZI_ZONE, NOTA_METODO, dataEstesa } from "../utils/prezziQuartieri";

// Home di fondocasahub.com, grafica approvata da Nicola il 31/12/2026.
// Testi, link, moduli e dati sono quelli della home precedente: qui cambia solo l'aspetto.
// Il Golfo in apertura è un'illustrazione, non una foto.

const PLACE_ID = "ChIJ9QSKiKcJOxMRO3--jorfbQw";
const LINK_TUTTE = `https://search.google.com/local/reviews?placeid=${PLACE_ID}`;
const LINK_SCRIVI = `https://search.google.com/local/writereview?placeid=${PLACE_ID}`;

const CSS = `
.hb { font-family: 'Jost', 'Century Gothic', sans-serif; font-size: 17px; line-height: 1.6; color: #FCFDFD; background: #0A1628; overflow-x: clip; }
.hb a { color: inherit; text-decoration: none; }
.hb a:focus-visible, .hb button:focus-visible, .hb summary:focus-visible, .hb [tabindex]:focus-visible { outline: 2px solid #C9A84C; outline-offset: 4px; }
.hb .chiaro a:focus-visible, .hb .chiaro button:focus-visible, .hb .chiaro summary:focus-visible, .hb .chiaro [tabindex]:focus-visible { outline-color: #0A1628; }
.hb .dentro { max-width: 1320px; margin: 0 auto; padding: clamp(64px, 7vw, 100px) clamp(20px, 4vw, 48px); }
.hb .chiaro { background: #F5EFE4; color: #0A1628; }
.hb .sopra { margin: 0 0 8px; color: #C9A84C; font-weight: 500; }
.hb .chiaro .sopra { color: #7A5F1E; }
.hb h1, .hb h2, .hb .tit { font-family: 'Playfair Display', Georgia, serif; font-weight: 600; font-variant-numeric: lining-nums; }
.hb h2 { font-size: clamp(32px, 3.6vw, 50px); line-height: 1.1; }
.hb .testo { color: #C3CBD7; }
.hb .chiaro .testo { color: #3A465A; }
.hb .oro { display: inline-block; background: #C9A84C; color: #0A1628; font-weight: 600; font-size: 18px; padding: 17px 36px; transition: background .2s; }
.hb .oro:hover { background: #E0C373; }
.hb .linea { display: inline-block; font-size: 18px; padding: 16px 30px; background: rgba(10,22,40,.6); border: 1px solid rgba(252,253,253,.55); transition: background .2s, color .2s; }
.hb .linea:hover { background: #FCFDFD; color: #0A1628; }
.hb .scuro { display: inline-block; font-size: 18px; font-weight: 500; padding: 16px 34px; background: #0A1628; color: #FCFDFD; transition: background .2s, color .2s; }
.hb .scuro:hover { background: #FCFDFD; color: #0A1628; }
.hb summary { list-style: none; cursor: pointer; }
.hb summary::-webkit-details-marker { display: none; }
.hb .piu { flex: none; font-size: 28px; line-height: 1; font-weight: 300; transition: transform .2s; }
.hb details[open] .piu { transform: rotate(45deg); }
.hb ul.righe { list-style: none; }
.hb ul.righe li { padding: 11px 0; border-top: 1px solid rgba(252,253,253,.16); }

.hb .hero { position: relative; min-height: 880px; display: flex; flex-direction: column; }
.hb .foto, .hb .foto img { position: absolute; inset: 0; width: 100%; height: 100%; }
.hb .foto img { object-fit: cover; object-position: 70% 40%; }
.hb .velo { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10,22,40,.88) 0%, rgba(10,22,40,.66) 36%, rgba(10,22,40,0) 66%); }
.hb .hero-testo { position: relative; z-index: 2; flex: 1; width: 100%; max-width: 1320px; margin: 0 auto; padding: 168px clamp(20px, 4vw, 48px) 56px; display: flex; flex-direction: column; justify-content: center; }
.hb h1 { max-width: 860px; font-size: clamp(40px, 6vw, 84px); line-height: 1.04; letter-spacing: -.015em; text-wrap: balance; }
.hb .numeri { position: relative; z-index: 2; width: 100%; max-width: 1320px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 48px) 44px; }
.hb .numeri > div { border-top: 1px solid rgba(201,168,76,.6); padding-top: 26px; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 26px 36px; }

.hb .zv { background: #C9A84C; color: #0A1628; }
.hb .zv .dentro { padding-top: clamp(48px, 5vw, 72px); padding-bottom: clamp(48px, 5vw, 72px); display: flex; flex-wrap: wrap; align-items: center; gap: 32px 72px; }
.hb .zv h2 { flex: 1 1 440px; font-weight: 700; font-size: clamp(48px, 7.4vw, 108px); line-height: .94; letter-spacing: -.02em; }
.hb .zv a:focus-visible { outline-color: #0A1628; }

.hb .marchio { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 20px 28px; align-items: center; padding: 24px 0; border-top: 1px solid #CDBE9B; }
.hb .percorsi { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 0 56px; }
.hb .percorso { display: flex; flex-direction: column; gap: 10px; padding: 28px 0 32px; border-top: 1px solid rgba(201,168,76,.45); }
.hb .percorso span:last-child { color: #E0C373; font-weight: 500; text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1px; }
.hb .percorso:hover span:last-child { color: #FCFDFD; }

.hb .scorri { display: flex; align-items: flex-start; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.hb .scorri::-webkit-scrollbar { display: none; }
.hb .recensione { flex: 0 0 min(86%, 392px); scroll-snap-align: start; background: #FFFFFF; padding: 32px; display: flex; flex-direction: column; gap: 16px; }
.hb .sotto { font-weight: 500; text-decoration: underline; text-underline-offset: 6px; }
.hb .freccia { width: 50px; height: 50px; border: 1px solid #0A1628; background: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }

.hb .riga { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1.5fr) minmax(0, 1.2fr) 190px; align-items: center; gap: 28px; padding: 17px 0; border-top: 1px solid rgba(252,253,253,.16); transition: background .2s; }
.hb .riga:hover { background: rgba(201,168,76,.09); }
.hb .riga h3 { font-size: 23px; line-height: 1.2; }
.hb .riga h3 small { display: block; font-family: 'Jost', sans-serif; font-size: 14px; font-weight: 400; color: #A9B4C4; }

.hb .cantiere { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); align-items: stretch; background: #0E1D34; }
.hb .giornale { flex: 0 1 480px; min-width: 0; background: #F5E1CF; color: #1B1714; padding: 14px 14px 30px; font-family: Georgia, 'Times New Roman', serif; box-shadow: 14px 14px 0 #C9A84C; }

@media (max-width: 820px) {
  .hb .hero { min-height: 0; }
  .hb .hero-testo { padding-top: 136px; }
  .hb .foto img { object-position: 60% 0; }
  .hb .velo { background: linear-gradient(180deg, rgba(10,22,40,.6) 0%, rgba(10,22,40,.35) 55%, rgba(10,22,40,.82) 100%); }
  .hb .riga { grid-template-columns: minmax(0, 1fr) auto; row-gap: 10px; }
  .hb .rd { grid-column: 1 / -1; order: 3; }
  .hb .rb { grid-column: 1 / -1; order: 4; }
  .hb .giornale { flex-basis: 100%; box-shadow: 8px 8px 0 #C9A84C; }
}
@media (prefers-reduced-motion: reduce) { .hb * { transition: none !important; } }
`;

// Click normale: navigazione interna; ctrl/cmd/nuova scheda: comportamento del browser.
const interno = (vai) => (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  vai();
};

function Apertura({ navigate }) {
  const numeri = [
    // Dati da src/config/azienda.js: l'anno 1999 è dell'amministratore, non della società.
    [String(ANNO_INIZIO_TITOLARE), "L'anno in cui il CEO e fondatore ha iniziato nel settore immobiliare e creditizio"],
    ["3.500", "Famiglie assistite tra immobile, credito e assicurazione"],
    [String(TEAM_COMPOSIZIONE.totale), "Professionisti e collaboratori in 5 aree di competenza"],
    ["Napoli", "La nostra città, presidiata in ogni quartiere"],
  ];
  return (
    <section className="hero">
      <picture className="foto">
        <source media="(max-width: 820px)" srcSet="/images/home/golfo-telefono.webp" />
        <img src="/images/home/golfo.webp" alt="" width="2400" height="1400" />
      </picture>
      <div className="velo" />
      <div className="hero-testo">
        <p style={{ marginBottom: 20, fontWeight: 500, color: "#E0C373" }}>Hub Immobiliare, Creditizio, Assicurativo</p>
        <h1>Tre servizi.<br />Un solo punto di riferimento.</h1>
        <p style={{ marginTop: 28, maxWidth: 600, fontSize: 19, color: "#E4E8EE" }}>
          A Napoli, guidati da Nicola Nigido, nel settore dal 1999, riuniamo sotto lo stesso tetto vendita immobiliare, mediazione creditizia e consulenza assicurativa.
          Grazie a strumenti digitali innovativi e a un metodo strutturato, oggi operiamo con efficacia in <strong style={{ fontWeight: 600, color: "#FCFDFD" }}>tutta la città</strong>, dal Vomero al centro storico, da Chiaia al Vomero Alto, da Posillipo ai Camaldoli.
        </p>
        <div style={{ marginTop: 40, display: "flex", flexWrap: "wrap", gap: "14px 16px" }}>
          <NavLink to="comincia" navigate={navigate} className="oro">Comincia da qui</NavLink>
          <NavLink to="metodo" navigate={navigate} className="linea">Scopri il metodo</NavLink>
          <NavLink to="contatti" navigate={navigate} className="linea">Contattaci</NavLink>
        </div>
      </div>
      <div className="numeri">
        <div>
          {numeri.map(([valore, testo]) => (
            <div key={valore}>
              <div className="tit" style={{ fontSize: 40, lineHeight: 1 }}>{valore}</div>
              <div style={{ marginTop: 10, fontSize: 15, lineHeight: 1.45, color: "#D3D9E2" }}>{testo}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ZeroVincoli() {
  return (
    <section aria-label="Zero Vincoli 60" className="zv">
      <div className="dentro">
        <h2>Zero Vincoli 60</h2>
        <div style={{ flex: "1 1 400px" }}>
          <p style={{ marginBottom: 14, fontSize: 16, fontWeight: 600 }}>Dal 3 dicembre 2026, primi 100 clienti</p>
          <p style={{ fontSize: 21, lineHeight: 1.45 }}>
            Affidaci la vendita della tua casa. Dopo 60 giorni decidi tu. <strong style={{ fontWeight: 600 }}>Senza penali. Senza costi nascosti. Metodo e processo garantiti da capitolato.</strong>
          </p>
          <a href="/zero-vincoli-60" className="scuro" style={{ marginTop: 26 }}>Scopri l'offerta</a>
        </div>
      </div>
    </section>
  );
}

function TreBrand() {
  const marchi = [
    { src: "/images/marchi/fondocasa-trasparente.webp", alt: "Fondocasa consulenti immobiliari", w: 333, h: 75, largo: 190, t: "Immobiliare", d: "Vendita e acquisto in esclusiva" },
    { src: "/images/marchi/weunit.webp", alt: "WeUnit", w: 600, h: 122, largo: 176, t: "Creditizio", d: "Mediazione mutui e credito" },
    { src: "/images/marchi/henia.webp", alt: "Henia Insurance Broker", w: 569, h: 166, largo: 160, t: "Assicurativo", d: "Protezione del patrimonio" },
  ];
  return (
    <section className="chiaro">
      <div className="dentro" style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", gap: "48px 72px" }}>
        <img src="/images/home/sede.webp" alt="Interno della sede FondoCasa Hub al Vomero, con la reception e le postazioni" width="1300" height="867" loading="lazy"
          style={{ flex: "1 1 460px", minWidth: 0, width: "100%", height: "auto", minHeight: 320, maxHeight: 620, objectFit: "cover" }} />
        <div style={{ flex: "1 1 420px", minWidth: 0 }}>
          <p className="sopra">I tre pilastri di servizio</p>
          <h2>Tre brand. Un'unica regia.</h2>
          <p className="testo" style={{ margin: "20px 0 32px" }}>
            Tre marchi consolidati che collaborano sotto il tetto di HUB per offrirti un servizio integrato: <strong>Fondocasa</strong> per l'immobiliare, <strong>WeUnit</strong> per il credito, <strong>Henia</strong> per l'assicurativo.
          </p>
          {marchi.map((m) => (
            <div className="marchio" key={m.t}>
              <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading="lazy" style={{ width: "100%", maxWidth: m.largo, height: "auto" }} />
              <div>
                <h3 style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.3 }}>{m.t}</h3>
                <div className="testo">{m.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Percorsi({ navigate }) {
  const voci = [
    { title: "Vuoi vendere il tuo immobile?", desc: "Scopri il metodo dei 7 Pilastri e richiedi una valutazione gratuita.", cta: "Comincia", to: "comincia" },
    { title: "Quanto vale casa tua?", desc: "5 semplici domande e ricevi una stima reale, basata su vendite comparabili della tua zona, entro 24 ore lavorative.", cta: "Valuta il tuo immobile", to: "valuta-il-tuo-immobile" },
    { title: "Cerchi casa a Napoli?", desc: "Comincia da qui e ti facciamo trovare l'immobile giusto, con il mutuo già pronto.", cta: "Comincia", to: "comincia" },
    { title: "Vuoi conoscerci meglio?", desc: "Scopri chi siamo, il nostro team e perché 3.500 famiglie ci hanno scelto.", cta: "Chi siamo", to: "chi-siamo" },
    { title: "Vuoi lavorare con noi?", desc: "Ti formiamo, ti diamo gli strumenti, ti accompagniamo. Scopri la carriera in HUB.", cta: "Carriera", to: "carriera" },
    { title: "Sei un costruttore?", desc: "Una divisione dedicata alla commercializzazione del tuo cantiere in tutta Italia, dall'analisi del progetto alla vendita delle unità.", cta: "Scopri il servizio", to: "costruttori" },
  ];
  return (
    <section>
      <div className="dentro">
        <p className="sopra">Da dove vuoi cominciare?</p>
        <h2 style={{ marginBottom: 40 }}>Scegli il tuo percorso.</h2>
        <div className="percorsi">
          {voci.map((v) => (
            <a key={v.title} className="percorso" href={urlDiPagina(v.to)} onClick={interno(() => navigate(v.to))}>
              <h3 className="tit" style={{ fontSize: 25, lineHeight: 1.25 }}>{v.title}</h3>
              <span className="testo" style={{ flex: 1 }}>{v.desc}</span>
              <span>{v.cta}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stelle({ n, size }) {
  const piene = Math.round(n || 5);
  return (
    <div role="img" aria-label={`${String(n).replace(".", ",")} stelle su 5`} style={{ color: "#A17F22", fontSize: size, letterSpacing: 2, lineHeight: 1.1 }}>
      {"★★★★★".slice(0, piene)}<span style={{ opacity: 0.25 }}>{"★★★★★".slice(piene)}</span>
    </div>
  );
}

// Voto, totale e ultime 5 da /api/recensioni; senza risposta restano le testimonianze statiche, senza numeri.
function Recensioni() {
  const [dati, setDati] = useState(null);
  const [aperta, setAperta] = useState(null);
  const pista = useRef(null);
  useEffect(() => {
    let vivo = true;
    fetch("/api/recensioni")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (vivo && d && d.recensioni && d.recensioni.length) { setDati(d); setAperta(null); } })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);
  const lista = dati ? dati.recensioni : TESTIMONIALS.slice(0, 5);
  const voto = dati && dati.rating ? dati.rating.toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null;
  const scorri = (v) => {
    const el = pista.current;
    if (!el) return;
    const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: v * Math.min(412, el.clientWidth * 0.88), behavior: calma ? "auto" : "smooth" });
  };
  return (
    <section aria-label="Recensioni" className="chiaro">
      <div className="dentro">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "28px 48px", marginBottom: 40 }}>
          <div style={{ flex: "1 1 380px" }}>
            <p className="sopra">Dalle recensioni Google</p>
            <h2>Cosa dicono i nostri clienti</h2>
          </div>
          {voto ? (
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span className="tit" style={{ fontSize: 84, lineHeight: 0.8 }}>{voto}</span>
              <div>
                <Stelle n={dati.rating} size={24} />
                <div>su <strong>{dati.totale}</strong> recensioni Google</div>
              </div>
            </div>
          ) : <div style={{ fontWeight: 500 }}>Recensioni verificate su Google</div>}
        </div>
        <div className="scorri" ref={pista} tabIndex={0} role="group" aria-label="Recensioni, scorri in orizzontale">
          {lista.map((r, i) => {
            const testo = r.testo || "";
            const lunga = testo.length > 260;
            const mostrato = !lunga || aperta === i ? testo : testo.slice(0, 250).replace(/\s+\S*$/, "") + "…";
            return (
              <article className="recensione" key={i}>
                <Stelle n={r.rating} size={17} />
                {testo && <p style={{ fontSize: 18, lineHeight: 1.55 }}>{mostrato}</p>}
                {lunga && (
                  <button type="button" className="sotto" aria-expanded={aperta === i} onClick={() => setAperta(aperta === i ? null : i)}
                    style={{ alignSelf: "flex-start", background: "none", border: 0, padding: "8px 0", font: "500 16px Jost, sans-serif", color: "#7A5F1E", cursor: "pointer" }}>
                    {aperta === i ? "Chiudi" : "Leggi tutto"}
                  </button>
                )}
                <div style={{ borderTop: "1px solid #E3D9C2", paddingTop: 16, lineHeight: 1.4 }}>
                  <strong style={{ fontWeight: 600 }}>{r.nome}</strong>
                  <div style={{ fontSize: 15, color: "#55607A" }}>{r.quando || r.servizio}</div>
                </div>
              </article>
            );
          })}
        </div>
        <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 28px" }}>
          <div style={{ display: "flex", gap: 14 }}>
            <button type="button" className="freccia" aria-label="Recensioni precedenti" onClick={() => scorri(-1)}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#0A1628" strokeWidth="1.6"><path d="M12.5 4 6.5 10l6 6" /></svg>
            </button>
            <button type="button" className="freccia" aria-label="Recensioni successive" onClick={() => scorri(1)} style={{ background: "#0A1628" }}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#FCFDFD" strokeWidth="1.6"><path d="m7.5 4 6 6-6 6" /></svg>
            </button>
          </div>
          <a className="sotto" href={(dati && dati.linkTutte) || LINK_TUTTE} target="_blank" rel="noopener noreferrer">Leggi tutte le recensioni</a>
          <a className="sotto" href={(dati && dati.linkScrivi) || LINK_SCRIVI} target="_blank" rel="noopener noreferrer">Lascia una recensione</a>
        </div>
      </div>
    </section>
  );
}

const QUARTIERI = [
  { slug: "vomero", nome: "Vomero", desc: "Il quartiere residenziale più richiesto di Napoli. HUB ha sede qui, in Via Pietro Mascagni 35." },
  { slug: "arenella", nome: "Arenella", desc: "La collina a ridosso del Vomero: stessa qualità della vita, prezzi più accessibili." },
  { slug: "chiaia", nome: "Chiaia", desc: "Il quartiere più elegante di Napoli, tra Riviera e Via dei Mille." },
  { slug: "mergellina", nome: "Mergellina", desc: "Il lungomare tra Chiaia e Posillipo, porticciolo e funicolare per il Vomero." },
  { slug: "posillipo", nome: "Posillipo", desc: "Il segmento premium di Napoli: ville con vista mare e appartamenti esclusivi." },
  { slug: "fuorigrotta", nome: "Fuorigrotta", desc: "Napoli Ovest: Mostra d'Oltremare, stadio e Città della Scienza, ben collegata." },
  { slug: "colli-aminei", nome: "Colli Aminei", desc: "Zona residenziale a nord, vicino ai grandi ospedali e alla Metro Linea 1." },
  { slug: "centro-storico", nome: "Centro Storico", desc: "Patrimonio UNESCO: Decumani, San Domenico Maggiore e via Duomo. Valori diversi da strada a strada." },
  { slug: "soccavo", nome: "Soccavo", desc: "Napoli ovest, intorno a via Epomeo, ben collegata dalla Circumflegrea." },
  { slug: "bagnoli", nome: "Bagnoli", desc: "Il quartiere costiero in trasformazione, tra ex area Italsider, Città della Scienza e lungomare." },
  { slug: "san-carlo-all-arena", nome: "San Carlo all'Arena", desc: "A nord del centro storico, tra piazza Carlo III, via Foria e Capodimonte: stazione Museo della Linea 1 a pochi passi." },
];

// Barre: scala unica per tutti i quartieri, ricavata dalle fasce, così resta giusta quando i dati cambiano.
const estremi = (fascia) => (fascia.match(/\d[\d.]*/g) || []).slice(0, 2).map((x) => Number(x.replace(/\./g, "")));
const RIGHE = QUARTIERI.map((q) => {
  const venduto = PREZZI_ZONE[q.slug][0];
  const [min, max] = estremi(venduto.fascia);
  return { ...q, venduto, min, max };
});
const SCALA = Math.ceil(Math.max(...RIGHE.map((r) => r.max)) / 500) * 500;
const DATE = RIGHE.map((r) => r.venduto.rilevato).sort();

function DoveOperiamo({ navigate }) {
  const prima = DATE[0], ultima = DATE[DATE.length - 1];
  return (
    <section>
      <div className="dentro">
        <p className="sopra">Dove operiamo</p>
        <h2 style={{ maxWidth: 820, marginBottom: 12 }}>Agenzia immobiliare a Napoli: ogni quartiere, una competenza</h2>
        <p className="testo" style={{ marginBottom: 36 }}>Prezzi di vendita di appartamenti, non di annunci.</p>
        {RIGHE.map((r) => (
          <a key={r.slug} className="riga" href={`/agenzia-immobiliare-${r.slug}-napoli`} onClick={interno(() => navigate(`agenzia-immobiliare-${r.slug}-napoli`))}>
            <h3 className="tit"><small>Agenzia immobiliare a</small> {r.nome}</h3>
            <div className="rd testo" style={{ fontSize: 15.5, lineHeight: 1.45 }}>{r.desc}</div>
            <div className="rb">
              <div aria-hidden="true" style={{ position: "relative", height: 8, background: "rgba(252,253,253,.12)" }}>
                <div style={{ position: "absolute", top: 0, bottom: 0, background: "#C9A84C", left: `${(r.min / SCALA) * 100}%`, width: `${((r.max - r.min) / SCALA) * 100}%` }} />
              </div>
              <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.3, color: "#A9B4C4" }}>Venduto vicino a {r.venduto.strada}, {r.venduto.atti} atti</div>
            </div>
            <div style={{ textAlign: "right", fontSize: 18, fontWeight: 500, lineHeight: 1.2, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", color: "#E0C373" }}>{r.venduto.fascia}</div>
          </a>
        ))}
        <details style={{ borderTop: "1px solid rgba(252,253,253,.16)", paddingTop: 22 }}>
          <summary style={{ display: "inline-flex", alignItems: "center", gap: 12, fontWeight: 500, color: "#E0C373", padding: "8px 0" }}>
            <span className="piu" aria-hidden="true">+</span>Come leggere questi prezzi
          </summary>
          <p className="testo" style={{ marginTop: 12, maxWidth: 900, fontSize: 16 }}>{NOTA_METODO}</p>
        </details>
        <p style={{ marginTop: 14, fontSize: 14.5, color: "#A9B4C4" }}>
          {`Fonte: EuroMQ, compravendite degli ultimi 24 mesi, ${prima === ultima ? `rilevazione del ${dataEstesa(prima)}` : `rilevazioni dal ${dataEstesa(prima)} al ${dataEstesa(ultima)}`}. Valori indicativi, non sono una promessa di prezzo.`}
        </p>
      </div>
    </section>
  );
}

function Costruttori({ navigate }) {
  return (
    <section className="cantiere">
      <img src="/images/home/parco-desire.webp" alt="Render notturno del Parco Desirè, cantiere commercializzato da FondoCasa Hub" width="1400" height="876" loading="lazy"
        style={{ display: "block", width: "100%", height: "100%", minHeight: 300, objectFit: "cover", objectPosition: "78% 50%" }} />
      <div style={{ padding: "clamp(56px, 6vw, 92px) clamp(20px, 5vw, 80px)" }}>
        <p className="sopra">FondoCasa Hub Costruttori</p>
        <h2>Hai un cantiere da commercializzare?</h2>
        <p style={{ marginTop: 20, fontSize: 20, lineHeight: 1.5 }}>Il tuo progetto immobiliare merita una strategia di vendita dedicata.</p>
        <p className="testo" style={{ margin: "12px 0 28px" }}>FondoCasa Hub affianca imprese edili e costruttori nella commercializzazione di nuove iniziative immobiliari.</p>
        <p style={{ marginBottom: 10, fontWeight: 600, color: "#E0C373" }}>Mettiamo a disposizione:</p>
        <ul className="righe" style={{ fontSize: 16.5, lineHeight: 1.45 }}>
          <li>Analisi commerciale e posizionamento del progetto.</li>
          <li>Strategie di marketing e promozione.</li>
          <li>Produzione fotografica e video professionali.</li>
          <li>Campagne pubblicitarie mirate.</li>
          <li>Ricerca e gestione dei potenziali acquirenti.</li>
          <li>Consulenza creditizia per i clienti interessati all'acquisto.</li>
        </ul>
        <p className="testo" style={{ margin: "18px 0 28px" }}>Costruiamo insieme il percorso commerciale del tuo prossimo progetto.</p>
        <NavLink to="costruttori" navigate={navigate} className="oro">Presenta il tuo progetto</NavLink>
      </div>
    </section>
  );
}

function Domande({ faqs }) {
  return (
    <section className="chiaro" itemScope itemType="https://schema.org/FAQPage">
      <div className="dentro" style={{ display: "flex", flexWrap: "wrap", gap: "44px 80px" }}>
        <div style={{ flex: "1 1 320px", minWidth: 0 }}>
          <p className="sopra">Domande frequenti</p>
          <h2>Tutto quello che vuoi sapere su HUB e il mercato immobiliare a Napoli</h2>
          <p className="testo" style={{ margin: "24px 0 18px" }}>Non hai trovato risposta? Scrivici direttamente.</p>
          <a href="https://wa.me/393924579047" target="_blank" rel="noopener noreferrer" className="scuro">Scrivici su WhatsApp</a>
        </div>
        <div style={{ flex: "2 1 480px", minWidth: 0, borderBottom: "1px solid #CDBE9B" }}>
          {faqs.map((f) => (
            <details key={f.q} itemScope itemProp="mainEntity" itemType="https://schema.org/Question" style={{ borderTop: "1px solid #CDBE9B" }}>
              <summary style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, padding: "15px 0", fontSize: 18.5, fontWeight: 500, lineHeight: 1.35 }}>
                <span itemProp="name">{f.q}</span><span className="piu" aria-hidden="true" style={{ color: "#7A5F1E" }}>+</span>
              </summary>
              <div itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                <p itemProp="text" className="testo" style={{ padding: "0 48px 24px 0" }}>{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// Invito a HUB 24: l'ultimo numero arriva da /hub24/index.json dopo il caricamento, così il prerender resta statico.
function Hub24() {
  const [ultimo, setUltimo] = useState(null);
  useEffect(() => {
    let vivo = true;
    fetch("/hub24/index.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : []))
      .then((l) => { if (vivo && Array.isArray(l) && l.length) setUltimo([...l].sort((a, b) => (a.data < b.data ? 1 : -1))[0]); })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);
  const dataIt = (iso) => {
    try { return new Date(iso + "T12:00:00Z").toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }); } catch { return iso; }
  };
  return (
    <section id="hub24" aria-label="HUB 24, il settimanale gratuito">
      <div className="dentro" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "56px 88px" }}>
        <div style={{ flex: "1 1 420px", minWidth: 0 }}>
          <p className="sopra">Gratis, ogni domenica alle 8</p>
          <h2>HUB 24, il settimanale dell'Hub nella tua email</h2>
          <p className="testo" style={{ margin: "20px 0 22px", maxWidth: 560 }}>Casa, mutui, affitti e mercato immobiliare di Napoli spiegati in modo chiaro, con i dati verificati della settimana. Per chi vende, compra o affitta.</p>
          <ul className="righe" style={{ marginBottom: 32, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0 32px", maxWidth: 580 }}>
            <li>Tassi e mutui della settimana</li>
            <li>Mercato di Napoli e del Vomero</li>
            <li>Fisco su affitti brevi e lunghi</li>
            <li>Le novità dello store</li>
          </ul>
          <a className="oro" href="/hub24">Ricevilo gratis</a>
          <p style={{ marginTop: 16, fontSize: 15, color: "#A9B4C4" }}>Iscrizione in un minuto su fondocasahub.com/hub24. Ti disiscrivi quando vuoi.</p>
        </div>
        <a className="giornale" href={ultimo ? `/hub24/${ultimo.file}` : "/hub24"} aria-label={ultimo ? `Leggi HUB 24 numero ${ultimo.numero}` : "Scopri HUB 24"}>
          <div style={{ background: "#0A1628", color: "#F5E1CF", textAlign: "center", padding: "20px 14px 16px" }}>
            <div style={{ fontSize: 60, lineHeight: 1 }}>HUB <span style={{ color: "#C9A84C" }}>24</span></div>
            <div style={{ marginTop: 8, fontSize: 14, fontStyle: "italic", lineHeight: 1.4 }}>Il settimanale immobiliare, creditizio e assicurativo dell'Hub</div>
          </div>
          <div style={{ padding: "14px 14px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14, paddingBottom: 8, borderBottom: "3px double #1B1714" }}>
              <span>{ultimo ? `Numero ${ultimo.numero}` : "Ogni domenica"}</span>
              <span>{ultimo ? dataIt(ultimo.data) : "Napoli Vomero"}</span>
            </div>
            <div style={{ marginTop: 16, fontSize: 14, fontWeight: 700, color: "#9C2F1C" }}>Prima pagina</div>
            <div style={{ marginTop: 4, fontSize: 25, fontWeight: 700, lineHeight: 1.2 }}>{ultimo ? ultimo.titolo : "Le notizie su casa, credito e Napoli che contano davvero"}</div>
            {ultimo?.sommario && <p style={{ marginTop: 14, fontSize: 15.5, lineHeight: 1.5, color: "#4A3F37" }}>{ultimo.sommario}</p>}
            <div className="sotto" style={{ marginTop: 16, fontFamily: "Jost, sans-serif", fontWeight: 600, fontSize: 16 }}>{ultimo ? "Leggi l'ultimo numero" : "Scopri HUB 24"}</div>
          </div>
        </a>
      </div>
    </section>
  );
}

export default function Home({ navigate, faqs }) {
  return (
    <div className="hb">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Apertura navigate={navigate} />
      <ZeroVincoli />
      <ContactForms />
      <TreBrand />
      <Percorsi navigate={navigate} />
      <Recensioni />
      <DoveOperiamo navigate={navigate} />
      <Costruttori navigate={navigate} />
      <Domande faqs={faqs} />
      <Hub24 />
    </div>
  );
}
