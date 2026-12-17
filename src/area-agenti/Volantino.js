// Volantino da stampare (Open House, Appena acquisito, Prezzo ribassato, Venduto) — 17/12/2026.
// Pensato per consumare poco inchiostro: fondo bianco, nessuna campitura, solo linee sottili navy e oro;
// l'unica parte piena è la foto (facoltativa in bianco e nero). Formati: A4 oppure due A5 su un A4 da tagliare.
// Nel riquadro di prenotazione: consulenza mutuo gratuita in sede con WeUnit (non sul volantino Venduto).
// Foto verticale (accanto alle caratteristiche) oppure orizzontale (a tutta larghezza), a scelta dell'agente.
// Spazio con i recapiti del consulente (nome, cellulare, email), precompilati dalla firma email se già impostata.
// Si apre in una nuova finestra con la stampa del browser (Stampa o "Salva come PDF").
import qrcode from "qrcode-generator";

const WHATSAPP_STORE = "392 457 9047";
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dataLunga = (iso) => (iso ? new Date(iso + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) : "");

function qrSvg(testo) {
  const q = qrcode(0, "M"); q.addData(testo); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace(/fill="#000000"/g, 'fill="#0A1628"');
}

// Foto ridimensionata in JPEG: la finestra di stampa resta leggera anche con foto da 10 MB.
function fotoDati(img) {
  const max = 1800, r = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const c = document.createElement("canvas");
  c.width = Math.round((img.naturalWidth || img.width) * r); c.height = Math.round((img.naturalHeight || img.height) * r);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.86);
}

export function contenuto(d, { a5 }, cons = {}) {
  const tel = d.telefono || WHATSAPP_STORE;
  const titolo = d.titolo || "Titolo dell'immobile";
  // Caratteristiche come riquadri "numero grande + etichetta"; il prezzo a parte, ben visibile
  const dett = [d.mq && [d.mq, "MQ"], d.locali && [d.locali, d.locali === "1" ? "LOCALE" : "LOCALI"], d.bagni && [d.bagni, d.bagni === "1" ? "BAGNO" : "BAGNI"]].filter(Boolean);
  let prezzo = "";
  let pill, blocco, cta, msg;
  if (d.tipo === "openhouse") {
    pill = "OPEN HOUSE"; cta = "Prenota la tua visita";
    if (d.prezzo) prezzo = `€ ${d.prezzo}`;
    blocco = `<div class="grande">${esc((dataLunga(d.data) || "data").toUpperCase())}</div><div class="sotto">${d.dalle && d.alle ? `dalle ${esc(d.dalle)} alle ${esc(d.alle)} · ` : ""}prenotazione obbligatoria</div>`;
    msg = `Vorrei prenotare la visita all'Open House: ${titolo}${d.zona ? ` (${d.zona})` : ""}`;
  } else if (d.tipo === "acquisito") {
    pill = "IN VENDITA"; cta = "Richiedi informazioni e visita";
    blocco = `<div class="grande">${d.prezzo ? `€ ${esc(d.prezzo)}` : "NUOVO IN VENDITA"}</div><div class="sotto">In esclusiva FC Punto Hub</div>`;
    msg = `Vorrei informazioni sull'immobile: ${titolo}${d.zona ? ` (${d.zona})` : ""}`;
  } else if (d.tipo === "ribassato") {
    pill = "PREZZO RIBASSATO"; cta = "Prenota la visita";
    blocco = `<div class="grande">€ ${esc(d.prezzo || "…")}</div><div class="sotto">invece di <span class="barrato">€ ${esc(d.prezzoVecchio || "…")}</span></div>`;
    msg = `Vorrei visitare l'immobile a prezzo ribassato: ${titolo}${d.zona ? ` (${d.zona})` : ""}`;
  } else {
    pill = "VENDUTO"; cta = "Vuoi vendere casa? Valutazione gratuita";
    blocco = `<div class="grande">${d.giorni ? `VENDUTO IN ${esc(d.giorni)} GIORNI` : "VENDUTO"}</div><div class="sotto">Grazie per la fiducia!</div>`;
    msg = "Vorrei una valutazione gratuita della mia casa";
  }
  const numero = tel.replace(/\D/g, "").replace(/^(?!39)/, "39");
  const punti = a5 ? [] : (d.punti || "").split("\n").map((r) => r.trim()).filter(Boolean).slice(0, 4);
  return `<img class="logo" src="${location.origin}/images/logo-hub-navy.png" alt="FC Punto Hub"><div class="firma">FC PUNTO HUB · VOMERO</div><div class="riga"></div>
<div class="pill">${pill}</div><h1>${esc(titolo)}</h1>${d.zona ? `<div class="zona">${esc(d.zona)}</div>` : ""}
<div class="corpo"><img class="foto" src="__FOTO__" alt=""><div class="info">${dett.length ? `<div class="dett">${dett.map(([v, l]) => `<div><b>${esc(v)}</b><small>${l}</small></div>`).join("")}</div>` : ""}${prezzo ? `<div class="prezzo"><small>PREZZO</small><b>${esc(prezzo)}</b></div>` : ""}
<div class="blocco">${blocco}</div>${punti.length ? `<ul>${punti.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</div></div>
<div class="cta"><div><b>${cta}</b><span>WhatsApp ${esc(tel)} · Tel. 081 18653202</span>${d.tipo !== "venduto" ? `<em class="mutuo">Mutuo? Consulenza gratuita in sede con <strong>WeUnit</strong></em>` : ""}</div><div class="qr">${qrSvg(`https://wa.me/${numero}?text=${encodeURIComponent(msg)}`)}<small>INQUADRA E SCRIVICI</small></div></div>
${cons.nome || cons.cell || cons.email ? `<div class="cons"><span class="cons-et">IL TUO CONSULENTE</span><span><b>${esc(cons.nome || "")}</b>${[cons.cell && `Cell. ${esc(cons.cell)}`, cons.email && esc(cons.email)].filter(Boolean).map((x) => ` · ${x}`).join("")}</span></div>` : ""}
<div class="piede"><img src="${location.origin}/images/loghi-partner-navy.png" alt="Fondocasa · weunit.it · Henia"><p>FC Punto Hub Srl · Via Pietro Mascagni 35, 80128 Napoli · fondocasahub.com</p></div>`;
}

export const CSS = `@page{size:A4;margin:0}@page orizz{size:A4 landscape;margin:0}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Jost,Arial,sans-serif;color:#0A1628;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pag{width:210mm;height:297mm;padding:12mm 14mm 9mm;display:flex;flex-direction:column;align-items:center;overflow:hidden}
.pag.oriz{page:orizz;width:297mm;height:210mm;padding:0;flex-direction:row}
.a5{width:148.5mm;height:210mm;padding:8mm 10mm 6mm;display:flex;flex-direction:column;align-items:center;overflow:hidden}
.taglio{width:0;height:210mm;border-left:.3mm dashed #9aa3b2}
.logo{height:24mm}.a5 .logo{height:19mm}
.firma{font-size:8pt;letter-spacing:.32em;font-weight:500;margin-top:2mm}
.riga{width:40mm;border-top:.5mm solid #C9A84C;margin:3mm 0}.a5 .riga{margin:2.5mm 0}
.pill{border:.4mm solid #C9A84C;border-radius:20mm;padding:1.3mm 6mm;font-weight:600;letter-spacing:.25em;font-size:11pt}.a5 .pill{font-size:9pt}
h1{font-family:"Playfair Display",Georgia,serif;font-size:27pt;line-height:1.1;text-align:center;margin-top:3.5mm}.a5 h1{font-size:20pt;margin-top:2.5mm}
.zona{font-size:13pt;font-weight:500;margin-top:2mm;letter-spacing:.04em}.a5 .zona{font-size:10.5pt}
.corpo{display:flex;gap:7mm;width:100%;margin-top:5mm;align-items:stretch}.a5 .corpo{gap:4mm;margin-top:3mm}
.foto{width:90mm;height:128mm;flex:none;object-fit:cover;border:.3mm solid #0A1628}.a5 .foto{width:60mm;height:78mm}
.bn .foto{filter:grayscale(1)}
.info{flex:1;display:flex;flex-direction:column;justify-content:center;min-width:0}
.dett{display:flex;gap:2.5mm}.dett>div{flex:1;border:.3mm solid #C9A84C;border-radius:2mm;text-align:center;padding:2.5mm 1mm 2mm}.a5 .dett{gap:1.5mm}.a5 .dett>div{padding:1.5mm .5mm 1.2mm}
.dett b{display:block;font-size:22pt;font-weight:700;line-height:1}.dett small{display:block;font-size:8pt;letter-spacing:.2em;font-weight:500;margin-top:1.2mm}.a5 .dett b{font-size:14pt}.a5 .dett small{font-size:6pt;letter-spacing:.12em;margin-top:.8mm}
.prezzo{margin-top:4mm;text-align:center;border-bottom:.3mm solid #C9A84C;padding-bottom:2.5mm}.a5 .prezzo{margin-top:2.5mm;padding-bottom:1.5mm}
.prezzo small{display:block;font-size:8pt;letter-spacing:.3em;font-weight:500}.prezzo b{display:block;font-size:24pt;font-weight:700;letter-spacing:.02em}.a5 .prezzo small{font-size:6pt}.a5 .prezzo b{font-size:15pt}
.blocco{border:.5mm solid #C9A84C;padding:3.5mm 4mm;margin-top:6mm;text-align:center}.a5 .blocco{padding:2mm 2mm;margin-top:3mm}
.grande{font-size:19pt;font-weight:700;letter-spacing:.03em;line-height:1.15}.a5 .grande{font-size:12.5pt}
.sotto{font-size:11.5pt;font-weight:500;margin-top:1mm}.a5 .sotto{font-size:8.5pt}
.barrato{text-decoration:line-through;text-decoration-color:#C9A84C}
ul{list-style:none;margin:6mm 0 0;font-size:11.5pt;line-height:1.5}ul li{margin-bottom:1.5mm;padding-left:6mm;text-indent:-6mm}
ul li::before{content:"✓";color:#C9A84C;font-weight:700;margin-right:3mm}
.cta{margin-top:auto;width:100%;border:.3mm solid #0A1628;border-radius:3mm;display:flex;align-items:center;justify-content:space-between;gap:4mm;padding:4mm 6mm}.a5 .cta{padding:2.5mm 4mm}
.cta b{display:block;font-size:15pt;font-weight:600}.cta span{font-size:12pt}.a5 .cta b{font-size:11pt}.a5 .cta span{font-size:9.5pt}
.qr{text-align:center;font-size:7.5pt;letter-spacing:.06em}.qr svg{width:24mm;height:24mm;display:block;margin:0 auto 1mm}.a5 .qr svg{width:17mm;height:17mm}
.cons{width:100%;margin-top:3mm;display:flex;align-items:center;gap:4mm;font-size:11pt;padding:0 2mm}.a5 .cons{font-size:8.5pt;margin-top:2mm;gap:3mm}
.cons-et{border:.3mm solid #C9A84C;border-radius:10mm;padding:.6mm 3mm;font-size:7.5pt;letter-spacing:.18em;font-weight:600;white-space:nowrap}.a5 .cons-et{font-size:6.2pt;padding:.4mm 2mm}
.piede{width:100%;margin-top:4mm;border-top:.4mm solid #C9A84C;padding-top:3mm;text-align:center}.a5 .piede{margin-top:3mm;padding-top:2mm}
.piede img{width:118mm}.a5 .piede img{width:88mm}
.piede p{font-size:7.5pt;margin-top:1.8mm;color:#3a4558}.a5 .piede p{font-size:6.2pt}
.of .corpo{flex-direction:column;align-items:center;gap:0;margin-top:4mm}.of .foto{width:100%;height:62mm}.of .a5 .foto{height:40mm}
.of .info{width:100%;flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:stretch;column-gap:3mm}
.of .dett{flex:0 0 108mm;margin-top:4mm}.of .a5 .dett{flex:0 0 76mm;margin-top:2.5mm}
.of .prezzo{flex:0 0 58mm;margin-top:4mm;border:.3mm solid #C9A84C;border-radius:2mm;padding:2.5mm 1mm 2mm;display:flex;flex-direction:column;justify-content:center}.of .a5 .prezzo{flex:0 0 40mm;margin-top:2.5mm;padding:1.5mm .5mm}
.of .prezzo b{font-size:21pt}.of .a5 .prezzo b{font-size:13pt}
.of .blocco{flex:0 0 150mm;margin-top:4mm}.of .a5 .blocco{flex:0 0 110mm;margin-top:2.5mm}
.of ul{flex:0 0 100%;display:grid;justify-content:center;margin-top:3mm}
.mutuo{display:block;font-style:normal;font-size:10.5pt;margin-top:2mm;padding-top:1.6mm;border-top:.3mm solid #C9A84C}.a5 .mutuo{font-size:8pt;margin-top:1.2mm;padding-top:1mm}
@media screen{body{background:#e9ecf1}.pag{background:#fff;margin:10px auto;box-shadow:0 2px 10px rgba(0,0,0,.15)}}`;

export function stampaVolantino(d, foto, { formato = "a4", biancoNero = false, fotoOrizzontale = false } = {}, cons = {}) {
  const w = window.open("", "_blank");
  if (!w) return false;
  const src = foto ? fotoDati(foto) : "";
  const pagina = formato === "a5x2"
    ? `<div class="pag oriz"><div class="a5">${contenuto(d, { a5: true }, cons)}</div><div class="taglio"></div><div class="a5">${contenuto(d, { a5: true }, cons)}</div></div>`
    : `<div class="pag">${contenuto(d, { a5: false }, cons)}</div>`;
  w.document.write(`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino — ${esc(d.titolo || "immobile")}</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body class="${[biancoNero && "bn", fotoOrizzontale && "of"].filter(Boolean).join(" ")}">${pagina.split("__FOTO__").join(src)}
<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))).then(()=>setTimeout(()=>window.print(),300))</script></body></html>`);
  w.document.close();
  return true;
}
