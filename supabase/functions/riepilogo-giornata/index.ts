// Edge Function "riepilogo-giornata"
// Ogni sera (lun-ven, 22:00 ora di Roma; fino al 30/11/2026 alle 21) manda a ogni collaboratore il riepilogo dei contatti del giorno
// presi da "La mia giornata" (produttivita_giorno). Chi non ha compilato riceve un sollecito.
// Dal 21/12/2026 (deciso da Nicola) non parte nei giorni di festa: festivi nazionali, San Gennaro (19/9, patrono di Napoli),
// vigilia di Natale (24/12) e San Silvestro (31/12). Nei conti della settimana e del mese i giorni di festa non contano come lavorativi.
// Dal 21/12/2026 (deciso da Nicola, per mandare meno email ai manager): niente più copie per ogni collaboratore.
//   - il collaboratore riceve solo il suo riepilogo;
//   - il Team Manager riceve UNA email: il suo riepilogo più la tabella del suo team;
//   - lo Store Manager riceve UNA email con la tabella di tutto lo store, divisa per team;
//   - niente copia a info@fondocasahub.com.
//
// Chiamate:
//   { "azione": "invia" }             dal cron (supabase/area-agenti-riepilogo-giornata.sql): parte solo se a Roma
//                                     sono le 22 di un giorno feriale, così il doppio orario del cron (ora legale
//                                     e solare) manda una sola volta.
//   { "azione": "prova", "data": "AAAA-MM-GG" }   manda tutte le email del giorno SOLO a info@fondocasahub.com,
//                                     con i destinatari veri scritti in cima: serve a controllare prima di attivare.
//   { "azione": "prova", "data": "AAAA-MM-GG", "soloManager": true }   come sopra, ma solo le email dei manager.
// Invio a blocchi di LOTTO email per esecuzione: con troppe email in una volta la funzione supera il tempo
// di CPU (29/11/2026, come hub24-newsletter l'8/11). Ogni blocco segna i destinatari in riepilogo_giornata_invii
// e avvia il successivo; un nuovo tentativo manda solo a chi manca, quindi niente doppioni.
// Usa i secrets già presenti: BREVO_SMTP_USER / BREVO_SMTP_PASS; SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono automatici.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const CONOSCENZA = "info@fondocasahub.com";
const MITTENTE = "FondoCasa Hub - Area Agenti <info@fondocasahub.com>";
const PAGINA = "https://www.fondocasahub.com/area-agenti/giornata";
const ORA_INVIO = 22; // scadenza dei dati della giornata: 22:00 (deciso da Nicola il 30/11/2026)
const LOTTO = 2;

// Stessi valori di src/area-agenti/produttivita.js (calcolatore di "La mia giornata").
const MINIMO_CONTATTI_HUB = 50;
const CONTATTI_BUYER = 50; // Buyer Agent: obiettivo fisso (deciso da Nicola il 28/12/2026)
// deno-lint-ignore no-explicit-any
const eBuyer = (p: any) => p.livello === "buyer" || (p.ruoli_extra ?? []).includes("buyer");
const PREDEFINITI = { obiettivo_annuo: 30000, provvigione_media: 3000, incarichi_per_vendita: 2, appuntamenti_per_incarico: 5, contatti_per_appuntamento: 80, giorni_mese: 22, mesi_anno: 11 };
const n = (v: unknown, riserva: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : riserva);
function contattiObiettivo(o: Record<string, unknown> | null) {
  const p = { ...PREDEFINITI, ...Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== null && v !== undefined)) } as Record<string, unknown>;
  const giorniAnno = n(p.giorni_mese, 22) * n(p.mesi_anno, 11);
  const vendite = Math.max(0, Number(p.obiettivo_annuo) || 0) / n(p.provvigione_media, 3000);
  const contatti = vendite * n(p.incarichi_per_vendita, 2) * n(p.appuntamenti_per_incarico, 5) * n(p.contatti_per_appuntamento, 80);
  return Math.max(Math.ceil(contatti / giorniAnno), MINIMO_CONTATTI_HUB);
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const intero = (v: number) => Math.round(v).toLocaleString("it-IT");

// Data e ora di Roma, senza dipendere dal fuso del server.
function adessoRoma() {
  const parti = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { data: `${parti.year}-${parti.month}-${parti.day}`, ora: Number(parti.hour) };
}
const giornoSettimana = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 domenica … 6 sabato
const piuGiorni = (iso: string, g: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + g * 86400000).toISOString().slice(0, 10);
const lunedi = (iso: string) => piuGiorni(iso, -((giornoSettimana(iso) + 6) % 7));

// Giorni di festa (21/12/2026): festivi nazionali, Pasquetta, San Gennaro, vigilia di Natale e San Silvestro.
const FESTE_FISSE = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "09-19", "11-01", "12-08", "12-24", "12-25", "12-26", "12-31"];
function pasqua(anno: number) { // algoritmo di Gauss (calendario gregoriano)
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anno}-${String(mese).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}
const festivo = (iso: string) => FESTE_FISSE.includes(iso.slice(5)) || iso === piuGiorni(pasqua(Number(iso.slice(0, 4))), 1);

function feriali(dal: string, al: string) {
  let c = 0;
  for (let d = dal; d <= al; d = piuGiorni(d, 1)) if (giornoSettimana(d) >= 1 && giornoSettimana(d) <= 5 && !festivo(d)) c++;
  return c;
}
const dataLunga = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

// Oggetto con accenti, "—" o virgolette curve: denomailer 1.6.0 lo codifica male (va a capo dentro
// l'intestazione) e Brevo chiude la connessione ("Error while in datamode"). Qui lo codifichiamo noi
// in base64 (RFC 2047), a pezzi di massimo 45 byte ripiegati su più righe. La parte iniziale resta in
// chiaro e non comincia mai con "=?", così denomailer non lo ricodifica.
const oggettoMime = (testo: string) => {
  testo = testo.replace(/\s+/g, " ").trim();
  const primo = testo.search(/[^\x20-\x7E]/);
  if (primo < 0) return testo;
  const taglio = testo.lastIndexOf(" ", primo) + 1;
  const enc = new TextEncoder();
  const pezzi: string[] = [];
  let pezzo = "";
  for (const ch of Array.from(testo.slice(taglio))) {
    if (enc.encode(pezzo + ch).length > 45) { pezzi.push(pezzo); pezzo = ""; }
    pezzo += ch;
  }
  if (pezzo) pezzi.push(pezzo);
  const b64 = (t: string) => btoa(String.fromCharCode(...enc.encode(t)));
  return (testo.slice(0, taglio) || " ") + pezzi.map((t) => `=?utf-8?B?${b64(t)}?=`).join("\r\n ");
};

// Corpo email in base64 (come in hub24-newsletter): con il quoted-printable di denomailer una riga
// che inizia con "." viene troncata dal server SMTP (es. "www.fondocasahub.com" → "wwwfondocasahub.com").
const b64Corpo = (testo: string) => {
  const bytes = new TextEncoder().encode(testo);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  // Riga vuota iniziale: denomailer non separa l'intestazione della parte MIME dal contenuto.
  // Riga di servizio (56 spazi + a capo = 57 byte = una riga base64 intera): nella consegna la prima
  // riga del corpo si perde (7/11/2026: "#14213D;background…" in cima a comunicazioni e HUB 24). Se si
  // perde questa, il contenuto resta intatto; se arriva, sono solo spazi.
  return "\r\n" + btoa(" ".repeat(56) + "\n" + bin).replace(/.{76}/g, "$&\r\n");
};
// Parte HTML in 7bit, NON in base64 (11/11/2026, come hub24-newsletter v11). Brevo, per contare le
// aperture, inserisce il suo HTML (<html><body> + pixel) nel corpo della parte HTML senza guardarne la
// codifica: con il base64 alcune app di posta mostravano caratteri illeggibili in cima. Qui l'HTML resta
// testo: caratteri non ASCII come entità (&#232;), righe sotto i 998 caratteri, punto iniziale raddoppiato.
const html7bit = (html: string) =>
  html.replace(/[^\x00-\x7F]/gu, (c) => `&#${c.codePointAt(0)};`)
    .split(/\r?\n/)
    .flatMap((riga) => {
      const pezzi: string[] = [];
      while (riga.length > 900) {
        let i = riga.lastIndexOf(" ", 900);
        if (i < 1) i = 900;
        pezzi.push(riga.slice(0, i));
        riga = riga.slice(i);
      }
      pezzi.push(riga);
      return pezzi;
    })
    .map((riga) => (riga.startsWith(".") ? "." + riga : riga))
    .join("\r\n");
const corpoMime = (html: string) => {
  const testo = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, "$2: $1")
    .replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|div|tr)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, "\n\n").trim();
  return {
    mimeContent: [
      { mimeType: 'text/plain; charset="utf-8"', content: b64Corpo(testo), transferEncoding: "base64" },
      { mimeType: 'text/html; charset="utf-8"', content: html7bit(html), transferEncoding: "7bit" },
    ],
  };
};

const colore = (fatto: number, obiettivo: number) => (fatto >= obiettivo ? "#2E7D4F" : fatto >= obiettivo * 0.7 ? "#B08A2E" : "#B3261E");
const percento = (fatto: number, obiettivo: number) => (obiettivo > 0 ? Math.round((fatto / obiettivo) * 100) + "%" : "—");
const riga = (etichetta: string, fatto: number, obiettivo: number, nota = "") =>
  `<tr><td style="padding:8px 10px;border-bottom:1px solid #E6DFD2">${etichetta}${nota ? `<br><span style="color:#5B6577;font-size:12px">${nota}</span>` : ""}</td>` +
  `<td style="padding:8px 10px;border-bottom:1px solid #E6DFD2;text-align:right;font-weight:bold;color:${colore(fatto, obiettivo)}">${intero(fatto)}</td>` +
  `<td style="padding:8px 10px;border-bottom:1px solid #E6DFD2;text-align:right">${intero(obiettivo)}</td>` +
  `<td style="padding:8px 10px;border-bottom:1px solid #E6DFD2;text-align:right;color:${colore(fatto, obiettivo)}">${percento(fatto, obiettivo)}</td></tr>`;

type Numeri = { nome: string; team: string; compilato: boolean; oggi: number; obiettivoGiorno: number; settimana: number; mese: number };

// Tabella di squadra per i manager: una riga per collaboratore, divisa per team.
function tabellaSquadra(righe: Numeri[], giorniSettimana: number, giorniMese: number) {
  const cella = (fatto: number, obiettivo: number) =>
    `<td style="padding:7px 8px;border-bottom:1px solid #E6DFD2;text-align:right;color:${colore(fatto, obiettivo)};font-weight:bold">${intero(fatto)}<span style="color:#5B6577;font-weight:normal"> / ${intero(obiettivo)}</span></td>`;
  const teams = [...new Set(righe.map((r) => r.team))].sort();
  return teams.map((team) => {
    const delTeam = righe.filter((r) => r.team === team).sort((a, b) => a.nome.localeCompare(b.nome));
    const mancanti = delTeam.filter((r) => !r.compilato).length;
    const corpo = delTeam.map((r) =>
      `<tr><td style="padding:7px 8px;border-bottom:1px solid #E6DFD2">${esc(r.nome)}${r.compilato ? "" : `<br><span style="color:#B3261E;font-size:12px;font-weight:bold">giornata non compilata</span>`}</td>` +
      cella(r.oggi, r.obiettivoGiorno) + cella(r.settimana, r.obiettivoGiorno * giorniSettimana) + cella(r.mese, r.obiettivoGiorno * giorniMese) + `</tr>`).join("\n");
    return `<p style="margin:14px 0 6px;font-weight:bold;color:#0A1628">${esc(team)} · ${delTeam.length - mancanti} su ${delTeam.length} hanno compilato</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:13px">
<tr style="background:#0A1628;color:#FCFDFD"><th align="left" style="padding:7px 8px">Collaboratore</th><th align="right" style="padding:7px 8px">Oggi</th><th align="right" style="padding:7px 8px">Settimana</th><th align="right" style="padding:7px 8px">Mese</th></tr>
${corpo}</table>`;
  }).join("\n");
}

function cornice(titolo: string, avvisoProva: string | undefined, contenuto: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFDF9;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${titolo}</td></tr>
${avvisoProva ? `<tr><td style="padding:12px 20px;background:#FFF4D6;font-size:13px">${avvisoProva}</td></tr>` : ""}
${contenuto}
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · wunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · Email automatica dall'Area Agenti.</td></tr>
</table></div>`;
}

const LEGENDA = `Verde: obiettivo raggiunto · giallo: oltre il 70% · rosso: sotto il 70%.`;

function emailPersonale(p: Numeri & { data: string; giorniSettimana: number; giorniMese: number; squadra?: string; avvisoProva?: string }) {
  const { nome, data, compilato, oggi, obiettivoGiorno, settimana, giorniSettimana, mese, giorniMese } = p;
  const intro = compilato
    ? `Ecco il riepilogo dei contatti di <strong>${esc(dataLunga(data))}</strong>, dal tuo diario "La mia giornata".`
    : `<strong style="color:#B3261E">Giornata non compilata.</strong> In "La mia giornata" non risultano dati per <strong>${esc(dataLunga(data))}</strong>. Inseriscili adesso: hai tempo fino a mezzanotte. Se domattina il diario di oggi manca, l'area riservata resta bloccata finché non lo completi, e quello che non è registrato non conta nei numeri della riunione e degli One to One.`;
  const tabella = `<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:14px">
<tr style="background:#0A1628;color:#FCFDFD"><th align="left" style="padding:8px 10px">Contatti</th><th align="right" style="padding:8px 10px">Fatti</th><th align="right" style="padding:8px 10px">Obiettivo</th><th align="right" style="padding:8px 10px">%</th></tr>
${riga("Oggi", oggi, obiettivoGiorno, obiettivoGiorno > MINIMO_CONTATTI_HUB ? `obiettivo personale; minimo HUB ${MINIMO_CONTATTI_HUB}` : `minimo HUB ${MINIMO_CONTATTI_HUB} al giorno`)}
${riga("Settimana (da lunedì)", settimana, obiettivoGiorno * giorniSettimana, `${giorniSettimana} ${giorniSettimana === 1 ? "giorno lavorativo" : "giorni lavorativi"}`)}
${riga("Mese (dal 1°)", mese, obiettivoGiorno * giorniMese, `${giorniMese} giorni lavorativi`)}
</table>`;
  const squadra = p.squadra
    ? `<tr><td style="padding:4px 20px 16px;font-size:14px"><p style="margin:6px 0 0;font-size:16px;font-weight:bold;color:#0A1628">Il tuo team oggi</p>${p.squadra}</td></tr>`
    : "";
  return cornice(`Riepilogo della giornata <span style="color:#C9A84C;font-weight:normal">· ${esc(nome)}</span>`, p.avvisoProva,
    `<tr><td style="padding:16px 20px;font-size:14px;line-height:1.5">${intro}</td></tr>
<tr><td style="padding:0 20px 16px">${tabella}</td></tr>
${squadra}
<tr><td style="padding:0 20px 18px;font-size:13px;line-height:1.5;color:#5B6577">${LEGENDA}<br><a href="${PAGINA}" style="color:#B08A2E;font-weight:bold">Apri "La mia giornata"</a> per aggiornare i dati (entro le 22:00 di ogni giorno).</td></tr>`);
}

function emailStore(p: { data: string; squadra: string; compilati: number; totale: number; avvisoProva?: string }) {
  return cornice(`Riepilogo dello store <span style="color:#C9A84C;font-weight:normal">· ${esc(dataLunga(p.data))}</span>`, p.avvisoProva,
    `<tr><td style="padding:16px 20px 4px;font-size:14px;line-height:1.5">Tutti i collaboratori in una sola email: <strong>${p.compilati} su ${p.totale}</strong> hanno compilato "La mia giornata". Contatti fatti / obiettivo.</td></tr>
<tr><td style="padding:0 20px 16px">${p.squadra}</td></tr>
<tr><td style="padding:0 20px 18px;font-size:13px;line-height:1.5;color:#5B6577">${LEGENDA}</td></tr>`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "invia") return risposta({ errore: "Azione non valida" }, 400);
    const adesso = adessoRoma();
    const data: string = (prova || body.continua) && /^\d{4}-\d{2}-\d{2}$/.test(body.data ?? "") ? body.data : adesso.data;
    // I blocchi successivi (continua) possono finire dopo le 22: valgono fino alle 23 dello stesso giorno.
    const orarioOk = data === adesso.data && (adesso.ora === ORA_INVIO || (body.continua && adesso.ora === ORA_INVIO + 1));
    if (!prova && (!orarioOk || giornoSettimana(data) === 0 || giornoSettimana(data) === 6))
      return risposta({ ok: true, saltato: `a Roma sono le ${adesso.ora} del ${adesso.data}` });
    if (!prova && festivo(data)) return risposta({ ok: true, saltato: `giorno di festa: ${data}` });

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: registro, error: errReg } = await db.from("riepilogo_giornata_invii").select("user_id").eq("data", data).eq("prova", prova);
    if (errReg) return risposta({ errore: `Registro non disponibile (eseguire supabase/area-agenti-riepilogo-giornata.sql): ${errReg.message}` }, 500);
    const giaInviati = new Set((registro ?? []).map((r) => r.user_id));
    const { data: profili, error } = await db.from("profiles").select("id, nome, email, ruolo, team, livello, ruoli_extra, attivo").eq("attivo", true);
    if (error) throw error;
    // deno-lint-ignore no-explicit-any
    const storeManager: any = (profili ?? []).find((p) => p.livello === "store_manager");
    // deno-lint-ignore no-explicit-any
    const eTeamManager = (p: any) => p.ruolo === "manager" && !!p.team;
    // Ricevono il riepilogo agenti e manager con un team; lo Store Manager riceve solo la tabella dello store.
    const collaboratori = (profili ?? []).filter((p) => ["agente", "manager"].includes(p.ruolo) && p.team && p.livello !== "store_manager" && p.email);
    // deno-lint-ignore no-explicit-any
    let destinatari: any[] = [...collaboratori, ...(storeManager?.email ? [{ ...storeManager, store: true }] : [])];
    if (prova && body.soloManager) destinatari = destinatari.filter((p) => p.store || eTeamManager(p));
    const mancanti = destinatari.filter((p) => !giaInviati.has(p.id));
    if (!mancanti.length) return risposta({ ok: true, data, prova, inviate: 0, rimanenti: 0 });
    const blocco = mancanti.slice(0, LOTTO);

    // Numeri di tutti i collaboratori: servono alle tabelle dei manager.
    const ids = collaboratori.map((p) => p.id);
    const inizioMese = `${data.slice(0, 8)}01`;
    const dal = [inizioMese, lunedi(data)].sort()[0];
    const [{ data: giorni }, { data: obiettivi }] = await Promise.all([
      db.from("produttivita_giorno").select("user_id, data, contatti").in("user_id", ids).gte("data", dal).lte("data", data),
      db.from("produttivita_obiettivi").select("*").in("user_id", ids),
    ]);
    const giorniSettimana = feriali(lunedi(data), data), giorniMese = feriali(inizioMese, data);
    // deno-lint-ignore no-explicit-any
    const numeri = (p: any): Numeri => {
      const miei = (giorni ?? []).filter((g) => g.user_id === p.id);
      const delGiorno = miei.find((g) => g.data === data);
      const somma = (da: string) => miei.filter((g) => g.data >= da).reduce((s, g) => s + (g.contatti || 0), 0);
      return {
        nome: p.nome || p.email, team: p.team || "Senza team", compilato: !!delGiorno, oggi: delGiorno?.contatti ?? 0,
        obiettivoGiorno: eBuyer(p) ? CONTATTI_BUYER : contattiObiettivo((obiettivi ?? []).find((o) => o.user_id === p.id) ?? null),
        settimana: somma(lunedi(data)), mese: somma(inizioMese),
      };
    };
    const tutti = collaboratori.map(numeri);
    const dataBreve = data.split("-").reverse().join("/");

    const smtp = new SMTPClient({
      connection: {
        hostname: "smtp-relay.brevo.com", port: 465, tls: true,
        auth: { username: Deno.env.get("BREVO_SMTP_USER")!, password: Deno.env.get("BREVO_SMTP_PASS")! },
      },
    });
    const esiti: unknown[] = [];
    let inviate = 0;
    for (const p of blocco) {
      const to = [p.email] as string[];
      const avvisoProva = prova ? `<strong>PROVA</strong> – nell'invio vero questa email andrebbe a: ${esc(to.join(", "))}.` : undefined;
      let oggetto: string, html: string, nome: string;
      if (p.store) {
        nome = p.nome || p.email;
        const compilati = tutti.filter((r) => r.compilato).length;
        oggetto = `Riepilogo dello store ${dataBreve}: ${compilati} su ${tutti.length} hanno compilato`;
        html = emailStore({ data, squadra: tabellaSquadra(tutti, giorniSettimana, giorniMese), compilati, totale: tutti.length, avvisoProva });
      } else {
        const mio = numeri(p);
        nome = mio.nome;
        const squadra = eTeamManager(p)
          ? tabellaSquadra(collaboratori.filter((c) => c.team === p.team && c.id !== p.id).map(numeri), giorniSettimana, giorniMese)
          : undefined;
        oggetto = mio.compilato
          ? `Riepilogo contatti ${dataBreve} - ${nome}: ${mio.oggi} su ${mio.obiettivoGiorno}${squadra ? " (con il tuo team)" : ""}`
          : `Giornata non compilata ${dataBreve} - ${nome}${squadra ? " (con il tuo team)" : ""}`;
        html = emailPersonale({ ...mio, data, giorniSettimana, giorniMese, squadra, avvisoProva });
      }
      try {
        await smtp.send({
          from: MITTENTE, to: prova ? [CONOSCENZA] : to,
          replyTo: storeManager?.email ?? CONOSCENZA, subject: oggettoMime((prova ? "[PROVA] " : "") + oggetto), ...corpoMime(html),
        });
        inviate++;
        esiti.push({ nome, to, ok: true });
      } catch (e) {
        const errore = String((e as Error)?.message ?? e).slice(0, 300);
        console.error("riepilogo-giornata invio fallito:", nome, errore);
        esiti.push({ nome, to, ok: false, errore });
      }
      // Segnato anche se fallisce: un indirizzo che rimbalza non deve far girare la catena all'infinito.
      const { error: e2 } = await db.from("riepilogo_giornata_invii")
        // deno-lint-ignore no-explicit-any
        .insert({ data, user_id: p.id, prova, esito: (esiti[esiti.length - 1] as any).ok ? "inviata" : "errore" });
      if (e2) console.error("riepilogo-giornata registro non aggiornato:", nome, e2.message);
    }
    try { await smtp.close(); } catch (_) { /* ignora */ }
    const rimanenti = mancanti.length - blocco.length;
    // Blocco successivo: la funzione richiama se stessa in background, solo se questo blocco ha spedito qualcosa.
    if (rimanenti && inviate) {
      const url = `${Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co"}/functions/v1/riepilogo-giornata`;
      const prossimo = fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ azione: body.azione, data, continua: true, soloManager: body.soloManager }) })
        .catch((e) => console.error("riepilogo-giornata blocco successivo non avviato:", String(e)));
      // deno-lint-ignore no-explicit-any
      const rt = (globalThis as any).EdgeRuntime;
      if (rt?.waitUntil) rt.waitUntil(prossimo);
    }
    return risposta({ ok: true, data, prova, inviate, rimanenti, esiti });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
