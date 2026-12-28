// Lettere ai proprietari degli incarichi in scadenza: indirizzo dall'annuncio, codice del QR e HTML da stampare.
// Il codice (nome-cognome) deve restare uguale a quello di lead_consulente_lettera (supabase/area-agenti-qr-lettera-2026-12-27.sql).
import qrcode from "qrcode-generator";

export const codiceConsulente = (nome) => String(nome || "").trim().toLowerCase()
  .replace(/[àáèéìíòóùú]/g, (c) => ({ à: "a", á: "a", è: "e", é: "e", ì: "i", í: "i", ò: "o", ó: "o", ù: "u", ú: "u" }[c]))
  .replace(/[^a-z]+/g, "-").replace(/^-+|-+$/g, "");
export const linkLettera = (nome) => `https://www.fondocasahub.com/lettera/${codiceConsulente(nome)}`;

const CIVICO = /^[,\s]+(\d+(?:\s?[/-]?\s?[a-z0-9]{1,3})?)(?=\s*(?:,|$))/i;
export const haCivico = (indirizzo) => /[,\s]\d+(?:\s?[/-]?\s?[a-z0-9]{1,3})?\s*$/i.test(indirizzo || "");
const maiuscola = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Via dai dati dell'annuncio, civico dal titolo («Trilocale in Via Villanova, 30, Posillipo, Napoli»), zona dalla parte che segue.
export function indirizzoAnnuncio(l) {
  const d = l.dettagli || {};
  const titolo = String(d.titolo || "");
  const via = String(d.via || "").trim().replace(/^.*\sin\s(?=(?:via|viale|corso|piazza|vico|largo|salita)\s)/i, "").replace(/[\s,]*s\.?\s?n\.?\s?c\.?$/i, "");
  let indirizzo = via, zona = "";
  for (const v of [via, via.replace(/\bS\.\s?/g, "San "), via.replace(/\bS\.\s?/g, "Santa ")]) {
    const i = v ? titolo.toLowerCase().indexOf(v.toLowerCase()) : -1;
    if (i < 0) continue;
    const dopo = titolo.slice(i + v.length);
    const m = haCivico(via) ? null : CIVICO.exec(dopo);
    if (m) indirizzo = `${v} ${m[1]}`;
    zona = (m ? dopo.slice(m[0].length) : dopo).replace(/^[^,]*,/, "").split(",").map((x) => x.trim()).filter((x) => x && !/^(napoli|s\.?n\.?c\.?|\d+.*)$/i.test(x))[0] || "";
    break;
  }
  zona = (zona || String(l.cliente_zona || "").split(",")[0]).split(/\s[-–]\s/)[0].trim().replace(/^zona\s+/i, "");
  return { indirizzo: maiuscola(indirizzo), zona };
}

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const qrSvg = (testo) => {
  const q = qrcode(0, "M"); q.addData(testo); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
};
const dataIT = (iso) => (iso ? new Date(`${iso}T12:00`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) : "");
const riga = (n) => `<span class="vuota" style="width:${n}mm"></span>`;

// Con il nome del proprietario la lettera deve dire da dove arriva (dati non raccolti presso l'interessato).
export const FONTI_NOME = [["visura", "Visura catastale"], ["annuncio", "Annuncio pubblicato online"], ["diretto", "Me lo ha dato il proprietario"]];
const DA_DOVE = { visura: "Abbiamo ricavato il suo nome dai registri catastali.", annuncio: "Abbiamo ricavato il suo nome dall’annuncio pubblicato online.", diretto: "Il suo nome ci è stato dato da lei." };

// indirizzo = immobile in vendita; invio e citta = dove spedire, se diverso.
function lettera({ indirizzo, zona, nome, cellulare, proprietario, fonte, invio, citta }, data) {
  const altrove = invio && invio !== indirizzo;
  const luogo = citta ? `${zona && !altrove ? `${esc(zona)}, ` : ""}${esc(citta)}` : `${zona ? `${esc(zona)}, ` : indirizzo ? "" : `${riga(40)}, `}Napoli`;
  const codice = codiceConsulente(nome);
  return `<section class="pag">
<header><img src="/images/logo-hub-bianco.png" alt="HUB Immobiliare Creditizio Assicurativo"><div><b>FC Punto Hub</b><br><span>Via Pietro Mascagni 35, Vomero – Napoli</span></div></header>
<main>
<div class="testa"><div>${proprietario ? `Alla cortese attenzione di<br><strong>${esc(proprietario)}</strong><br>` : "Al proprietario dell’appartamento in vendita<br>"}${proprietario ? esc(invio || indirizzo) : `<strong>${invio || indirizzo ? esc(invio || indirizzo) : riga(80)}</strong>`}<br>${luogo}</div><div class="data">Napoli, ${data ? esc(dataIT(data)) : riga(30)}</div></div>
<h1>Casa sua è in vendita da qualche mese. Vale la pena fare il punto.</h1>
<p>Gentile ${proprietario ? esc(proprietario) : "proprietario"},</p>
<p>sono ${esc(nome)}${zona ? ` e seguo la zona ${esc(zona)} per` : " di"} FC Punto Hub. Ho visto online l’annuncio del suo appartamento${altrove && indirizzo ? ` in ${esc(indirizzo)}` : ""}. Quando una vendita si allunga, di solito conviene ricontrollare tre cose:</p>
<div class="tre"><div><b>Il prezzo</b>Confrontato con le case vendute in zona, non solo con gli annunci.</div><div><b>La presentazione</b>Foto, video e descrizione: decidono chi chiede di visitarla.</div><div><b>Chi la visita</b>Capire prima se può comprare e se può ottenere il mutuo.</div></div>
<p>Le offro una valutazione gratuita e senza impegno, con i dati della sua zona. Se vuole riceverla mi chiami, oppure inquadri il codice.</p>
<p>Se ha un incarico in corso con un’altra agenzia, questa lettera non è un invito a interromperlo: può conservarla per quando sarà libero di scegliere.</p>
<div class="firma"><div>Cordiali saluti,<div class="spazio"></div><strong>${esc(nome)}</strong><br>Cellulare ${esc(cellulare)}<br>Ufficio 081 1865 3202</div>
<div class="codice"><div><strong>Valutazione gratuita</strong><br>fondocasahub.com/lettera/<br>${esc(codice)}</div><div class="qr">${qrSvg(linkLettera(nome))}</div></div></div>
<p class="nota">${proprietario ? `${DA_DOVE[fonte] || ""} Usiamo i suoi dati solo per questa proposta. Se non vuole ricevere altre lettere o vuole farli cancellare, scriva a na.vomero@fondocasa.it.` : "Questa lettera è indirizzata all’immobile in vendita e non riporta il nome del proprietario. Se non vuole ricevere altre lettere, scriva a na.vomero@fondocasa.it indicando via e civico."}</p>
</main>
<footer><img src="/images/piedino-lettera.png" alt="Il nostro gruppo: Fondocasa, weunit.it, Henia"><div>FC PUNTO HUB S.R.L. · Sede operativa Via Pietro Mascagni 35, Napoli · P.IVA 01924140096<br>PEC fcpuntohub@pec.it · na.vomero@fondocasa.it · +39 081 18653202</div></footer>
</section>`;
}

const CSS = `@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#E9E6E0;font-family:Jost,sans-serif;font-size:17px;line-height:1.5;color:#0A1628}
.pag{width:794px;height:1121px;margin:0 auto 16px;background:#fff;display:flex;flex-direction:column;overflow:hidden;break-after:page}.pag:last-of-type{break-after:auto}
@media print{body{background:#fff}.pag{margin:0}}
header{background:#0A1628;border-bottom:4px solid #C9A84C;padding:16px 72px;display:flex;align-items:center;justify-content:space-between;color:#C9A84C;text-align:right;font-size:16px}
header img{width:97px;height:106px;object-fit:contain}header b{font:600 26px/1.25 "Playfair Display",serif;color:#FCFDFD}
main{flex:1;padding:28px 72px 18px;display:flex;flex-direction:column;gap:13px}p{margin:0}
.testa{display:flex;justify-content:space-between;gap:32px}.testa strong{font-weight:600}.data{white-space:nowrap}
h1{margin:6px 0 4px;font:600 31px/1.25 "Playfair Display",serif;text-wrap:balance}
.tre{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;border-top:1px solid #C9A84C;border-bottom:1px solid #C9A84C;padding:12px 0;font-size:16px;line-height:1.4}.tre b{display:block;font-size:18px;line-height:1.5}
.firma{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:24px}.firma strong{font-size:19px}.spazio{height:38px}
.codice{display:flex;align-items:center;gap:16px;text-align:right;font-size:16px;line-height:1.35}.codice strong{font-size:16px}.qr{width:108px;height:108px;flex:none}.qr svg{display:block;width:100%;height:100%}
.nota{font-size:12.5px;line-height:1.4;color:#4A5261}.vuota{display:inline-block;border-bottom:1px solid #0A1628;height:1em}
footer{background:#0A1628;border-top:2px solid #C9A84C;color:#FCFDFD;padding:14px 72px 16px;text-align:center;font-size:12px;line-height:1.4}footer img{display:block;width:400px;height:30px;object-fit:contain;margin:0 auto 8px}`;

export const htmlLettere = (lettere, data, conStampa = true) => `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=794"><title>Lettere ai proprietari (${lettere.length})</title>
<base href="${typeof window === "undefined" ? "/" : window.location.origin + "/"}">
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Playfair+Display:wght@600&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${lettere.map((l) => lettera(l, data)).join("")}
${conStampa ? `<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))).then(()=>setTimeout(()=>window.print(),300))</script>` : ""}</body></html>`;

// Apre le lettere in una nuova finestra con la stampa del browser (Stampa o «Salva come PDF»).
export function stampaLettere(lettere, data) {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(htmlLettere(lettere, data));
  w.document.close();
  return true;
}
