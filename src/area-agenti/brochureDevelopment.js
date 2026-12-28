// Brochure HUB Development 2027 personalizzata (Nicola, 28/12/2026): sulla copertina i dati del costruttore,
// nella pagina contatti il consulente con il suo QR. Parte dalla brochure originale senza i contatti generici
// (public/area-documenti/hub-development-brochure-2027-base.pdf, pagine A4 di 594,96 × 841,92 punti).
// Il QR apre /development/nome-cognome: il lead Costruttori va a quel consulente (lead_consulente_brochure).
import qrcode from "qrcode-generator";
import { codiceConsulente } from "./lettereDati.js";

export const linkBrochure = (nome) => `https://www.fondocasahub.com/development/${codiceConsulente(nome)}`;
// Come nell'automazione Make dei lead Costruttori: il Team Nigido fa capo allo Store Manager.
const TEAM_MANAGER = { "Team Esposito": "Vincenzo Esposito" };
const STORE_MANAGER = "Nicola Nigido";
const FILE = ["hub-development-brochure-2027-base.pdf", "Jost-Regular.ttf", "Jost-SemiBold.ttf", "PlayfairDisplay-SemiBold.ttf"];

export async function caricaRisorse(base = "/area-documenti/") {
  return Promise.all(FILE.map(async (f) => {
    const r = await fetch(base + f);
    if (!r.ok) throw new Error("Non riesco a caricare la brochure. Riprova tra poco.");
    return new Uint8Array(await r.arrayBuffer());
  }));
}

export async function creaBrochure([pdf, regolare, semi, serif], d) {
  const [{ PDFDocument, rgb }, fontkit] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit").then((m) => m.default || m)]);
  const doc = await PDFDocument.load(pdf);
  doc.registerFontkit(fontkit);
  const [R, S, P] = await Promise.all([regolare, semi, serif].map((f) => doc.embedFont(f, { subset: true })));
  const colore = (h) => rgb(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
  const NAVY = colore("#0A1628"), ORO = colore("#C9A84C"), BIANCO = colore("#FCFDFD");
  // Solo caratteri presenti nei font, spazi normali.
  const noti = new Set(R.getCharacterSet());
  const testo = (v) => [...String(v || "").replace(/\s+/g, " ").trim()].filter((c) => noti.has(c.codePointAt(0))).join("");
  const righe = (t, font, corpo, largo, max) => {
    const out = [""];
    for (const p of t.split(" ")) {
      const prova = out[out.length - 1] ? `${out[out.length - 1]} ${p}` : p;
      if (font.widthOfTextAtSize(prova, corpo) <= largo || !out[out.length - 1]) out[out.length - 1] = prova;
      else out.push(p);
    }
    return out.length <= max && out.every((r) => font.widthOfTextAtSize(r, corpo) <= largo) ? out : null;
  };
  // Riduce il corpo finché il testo sta nello spazio; al minimo, taglia.
  const adatta = (v, font, corpo, minimo, largo, max = 1) => {
    const t = testo(v);
    for (let c = corpo; c >= minimo; c -= 0.5) { const r = righe(t, font, c, largo, max); if (r) return { r, c }; }
    let s = t; while (s && !righe(`${s}…`, font, minimo, largo, max)) s = s.slice(0, -1).trim();
    return { r: righe(`${s}…`, font, minimo, largo, max) || [""], c: minimo };
  };
  const H = 841.92;

  /* Copertina: riquadro con i dati del costruttore */
  const cop = doc.getPage(0);
  const dati = [d.impresa && [d.impresa, P, 24, 15, 2, BIANCO, 1.2], d.referente && [`Alla cortese attenzione di ${d.referente}`, R, 13, 10, 1, BIANCO, 1.45],
    d.indirizzo && [d.indirizzo, R, 13, 10, 2, BIANCO, 1.45]].filter(Boolean).map(([v, f, c, m, n, col, i]) => ({ ...adatta(v, f, c, m, 321, n), f, col, i }));
  if (dati.length) {
    const alto = 46 + dati.reduce((s, x) => s + x.r.length * x.c * x.i, 0) + (dati.length - 1) * 4 + 14;
    const cima = 470; // distanza dal bordo alto del lato inferiore del riquadro
    cop.drawRectangle({ x: 57, y: H - cima, width: 361, height: alto, color: NAVY, opacity: 0.92 });
    cop.drawRectangle({ x: 57, y: H - cima + alto, width: 361, height: 2, color: ORO });
    let y = H - cima + alto - 28;
    cop.drawText("Presentazione preparata per", { x: 77, y, size: 12, font: S, color: ORO });
    y -= 10;
    for (const x of dati) { for (const r of x.r) { y -= x.c * x.i; cop.drawText(r, { x: 77, y: y + x.c * 0.2, size: x.c, font: x.f, color: x.col }); } y -= 4; }
  }

  /* Pagina contatti: consulente e responsabili */
  const con = doc.getPage(doc.getPageCount() - 1);
  const link = linkBrochure(d.nome).replace("https://www.", "");
  const sinistra = [["Il tuo riferimento", d.nome, S, 17], ["Cellulare", d.cellulare], ["Email", d.email], ["Pagina dedicata", link]];
  const tm = TEAM_MANAGER[d.team];
  const destra = [tm && tm !== d.nome && ["Team Manager", tm], d.nome !== STORE_MANAGER && ["Store Manager", STORE_MANAGER],
    ["Ufficio", "081 18653202"], ["Sede", "Via Pietro Mascagni 35, Napoli"]].filter(Boolean);
  const riga = (x, i, largo, [etichetta, valore, font = R, corpo = 14.5]) => {
    const cima = 255.8 + i * 72.9;
    con.drawText(etichetta, { x, y: H - cima - 28, size: 13.5, font: S, color: ORO });
    const v = adatta(valore, font, corpo, 9, largo);
    con.drawText(v.r[0], { x, y: H - cima - 51, size: v.c, font, color: BIANCO });
  };
  sinistra.forEach((v, i) => riga(57, i, 264, v));
  destra.forEach((v, i) => riga(341, i, 197, v));

  /* QR personale sopra quello generico (riquadro 442,5–538,5 × 624–720,8) */
  con.drawRectangle({ x: 443.5, y: H - 719.8, width: 94, height: 94.8, color: rgb(1, 1, 1) });
  const q = qrcode(0, "M"); q.addData(linkBrochure(d.nome)); q.make();
  const n = q.getModuleCount(), lato = 84 / n;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!q.isDark(r, c)) continue;
    let f = c; while (f + 1 < n && q.isDark(r, f + 1)) f++;
    con.drawRectangle({ x: 448.5 + c * lato, y: H - 630.4 - (r + 1) * lato, width: (f - c + 1) * lato + 0.05, height: lato + 0.05, color: NAVY });
    c = f;
  }
  doc.setTitle(`HUB Development – Brochure 2027${d.impresa ? ` per ${testo(d.impresa)}` : ""}`);
  doc.setAuthor(testo(d.nome));
  return doc.save();
}

export const nomeFile = (d) => `HUB_Development_2027_Brochure_${codiceConsulente(d.nome)}${d.impresa ? `_${codiceConsulente(d.impresa).slice(0, 40)}` : ""}.pdf`;
