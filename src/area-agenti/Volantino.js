// Volantino da stampare (Open House, Appena acquisito, Prezzo ribassato, Venduto) — 17/12/2026.
// Pensato per consumare poco inchiostro: fondo bianco, nessuna campitura, solo linee sottili navy e oro;
// l'unica parte piena è la foto (facoltativa in bianco e nero). Formati: A4 oppure due A5 su un A4 da tagliare.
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
  const dett = [d.mq && `${d.mq} mq`, d.locali && `${d.locali} locali`, d.bagni && `${d.bagni} ${d.bagni === "1" ? "bagno" : "bagni"}`];
  let pill, blocco, cta, msg;
  if (d.tipo === "openhouse") {
    pill = "OPEN HOUSE"; cta = "Prenota la tua visita";
    if (d.prezzo) dett.push(`€ ${d.prezzo}`);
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
<img class="foto" src="__FOTO__" alt=""><div class="dett">${dett.filter(Boolean).map(esc).join("  ·  ")}</div>
<div class="blocco">${blocco}</div>${punti.length ? `<ul>${punti.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
<div class="cta"><div><b>${cta}</b><span>WhatsApp ${esc(tel)} · Tel. 081 18653202</span></div><div class="qr">${qrSvg(`https://wa.me/${numero}?text=${encodeURIComponent(msg)}`)}<small>INQUADRA E SCRIVICI</small></div></div>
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
.foto{width:100%;height:70mm;object-fit:cover;margin-top:5mm;border:.3mm solid #0A1628}.a5 .foto{height:50mm;margin-top:3mm}
.bn .foto{filter:grayscale(1)}
.dett{font-size:13pt;margin-top:4mm;letter-spacing:.03em;white-space:pre}.a5 .dett{font-size:10pt;margin-top:2.5mm}
.blocco{border:.5mm solid #C9A84C;padding:3.5mm 10mm;margin-top:5mm;text-align:center;min-width:110mm}.a5 .blocco{padding:2.2mm 6mm;margin-top:3mm;min-width:90mm}
.grande{font-size:24pt;font-weight:700;letter-spacing:.04em}.a5 .grande{font-size:17pt}
.sotto{font-size:13pt;font-weight:500}.a5 .sotto{font-size:10pt}
.barrato{text-decoration:line-through;text-decoration-color:#C9A84C}
ul{list-style:none;margin:3.5mm 0 4mm;font-size:12pt;line-height:1.6}
ul li::before{content:"✓";color:#C9A84C;font-weight:700;margin-right:3mm}
.cta{margin-top:auto;width:100%;border:.3mm solid #0A1628;border-radius:3mm;display:flex;align-items:center;justify-content:space-between;gap:4mm;padding:4mm 6mm}.a5 .cta{padding:2.5mm 4mm}
.cta b{display:block;font-size:15pt;font-weight:600}.cta span{font-size:12pt}.a5 .cta b{font-size:11pt}.a5 .cta span{font-size:9.5pt}
.qr{text-align:center;font-size:7.5pt;letter-spacing:.06em}.qr svg{width:24mm;height:24mm;display:block;margin:0 auto 1mm}.a5 .qr svg{width:17mm;height:17mm}
.cons{width:100%;margin-top:3mm;display:flex;align-items:center;gap:4mm;font-size:11pt;padding:0 2mm}.a5 .cons{font-size:8.5pt;margin-top:2mm;gap:3mm}
.cons-et{border:.3mm solid #C9A84C;border-radius:10mm;padding:.6mm 3mm;font-size:7.5pt;letter-spacing:.18em;font-weight:600;white-space:nowrap}.a5 .cons-et{font-size:6.2pt;padding:.4mm 2mm}
.piede{width:100%;margin-top:4mm;border-top:.4mm solid #C9A84C;padding-top:3mm;text-align:center}.a5 .piede{margin-top:3mm;padding-top:2mm}
.piede img{width:118mm}.a5 .piede img{width:88mm}
.piede p{font-size:7.5pt;margin-top:1.8mm;color:#3a4558}.a5 .piede p{font-size:6.2pt}
@media screen{body{background:#e9ecf1}.pag{background:#fff;margin:10px auto;box-shadow:0 2px 10px rgba(0,0,0,.15)}}`;

export function stampaVolantino(d, foto, { formato = "a4", biancoNero = false } = {}, cons = {}) {
  const w = window.open("", "_blank");
  if (!w) return false;
  const src = foto ? fotoDati(foto) : "";
  const pagina = formato === "a5x2"
    ? `<div class="pag oriz"><div class="a5">${contenuto(d, { a5: true }, cons)}</div><div class="taglio"></div><div class="a5">${contenuto(d, { a5: true }, cons)}</div></div>`
    : `<div class="pag">${contenuto(d, { a5: false }, cons)}</div>`;
  w.document.write(`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Volantino — ${esc(d.titolo || "immobile")}</title>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body class="${biancoNero ? "bn" : ""}">${pagina.split("__FOTO__").join(src)}
<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))).then(()=>setTimeout(()=>window.print(),300))</script></body></html>`);
  w.document.close();
  return true;
}
