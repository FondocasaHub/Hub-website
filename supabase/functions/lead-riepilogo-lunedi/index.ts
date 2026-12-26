// Edge Function "lead-riepilogo-lunedi" (21/12/2026, richiesta di Nicola)
// Ogni lunedì alle 9 (ora di Roma) manda:
//   - allo Store Manager UNA email con i lead per consulente (tutto lo store, diviso per team)
//     e gli incarichi in scadenza per team;
//   - a ogni Team Manager (oggi Vincenzo Esposito) la stessa email ristretta al suo team.
// Per ogni riga: nuovi assegnati nella settimana, lavorati nella settimana, totale in carico, totale lavorati.
// Settimana = i 7 giorni prima dell'invio (lunedì 9:00 → lunedì 9:00), così entrano gli incarichi in scadenza
// letti dai portali la mattina stessa. Numeri da public.lead_riepilogo_lunedi (supabase/area-agenti-lead-riepilogo-lunedi.sql).
// Solo indirizzi @fondocasa.it: se lo Store Manager non ne ha uno, va alla casella dello store.
// Va deployata con "Verify JWT" DISATTIVATO (la chiama pg_cron "lead-riepilogo-lunedi", 7 e 8 UTC: parte solo alle 9 di Roma).
// Chiamate:
//   { "azione": "invia" }  dal cron: manda solo se a Roma è lunedì e sono le 9.
//   { "azione": "prova" }  manda SOLO a info@fondocasahub.com tutte le email, con i destinatari veri in testa.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const CONOSCENZA = "info@fondocasahub.com";
const STORE = "na.vomero@fondocasa.it";
const PAGINA = "https://www.fondocasahub.com/area-agenti/lead";
const TIPI: Record<string, string> = { listing: "venditori", privati: "privati", buyer: "acquirenti", mutuo: "mutuo", costruttori: "costruttori", lavora: "candidature", contatti: "contatti", partner: "partner WeUnit" };

type Riga = { user_id: string; nome: string; team: string; canale: string; nuovi: number; lavorati_settimana: number; totale: number; totale_lavorati: number; da_lavorare: number };
type Somma = { nuovi: number; lavorati_settimana: number; totale: number; totale_lavorati: number; da_lavorare: number };

const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
const aziendale = (e?: string | null) => (e && /@fondocasa\.it$/i.test(e) ? e.toLowerCase() : null);
const somma = (r: Riga[]): Somma => r.reduce((s, x) => ({
  nuovi: s.nuovi + x.nuovi, lavorati_settimana: s.lavorati_settimana + x.lavorati_settimana, totale: s.totale + x.totale,
  totale_lavorati: s.totale_lavorati + x.totale_lavorati, da_lavorare: s.da_lavorare + x.da_lavorare,
}), { nuovi: 0, lavorati_settimana: 0, totale: 0, totale_lavorati: 0, da_lavorare: 0 });
const perc = (s: Somma) => (s.totale ? Math.round((100 * s.totale_lavorati) / s.totale) + "%" : "—");
const colore = (s: Somma) => (!s.totale ? "#5B6577" : s.totale_lavorati / s.totale >= 0.7 ? "#2E7D4F" : s.totale_lavorati / s.totale >= 0.3 ? "#B08A2E" : "#B3261E");
const giorno = (d: Date) => d.toLocaleDateString("it-IT", { timeZone: "Europe/Rome", weekday: "short", day: "2-digit", month: "2-digit" });

function adessoRoma() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { giorno: p.weekday, ora: Number(p.hour) };
}

const TH = "padding:7px 6px;text-align:right;font-weight:normal;font-size:12px";
const TD = "padding:7px 6px;border-bottom:1px solid #E6DFD2;text-align:right";
const intestazione = (prima: string) => `<tr style="background:#0A1628;color:#FCFDFD"><th align="left" style="padding:7px 8px;font-size:12px">${prima}</th>`
  + `<th style="${TH}">Nuovi in settimana</th><th style="${TH}">Lavorati in settimana</th><th style="${TH}">Totale assegnati</th><th style="${TH}">Totale lavorati</th><th style="${TH}">Da lavorare</th></tr>`;
const celle = (s: Somma, grassetto = false) => `<td style="${TD}${grassetto ? ";font-weight:bold" : ""}">${s.nuovi}</td><td style="${TD}">${s.lavorati_settimana}</td>`
  + `<td style="${TD}">${s.totale}</td><td style="${TD};font-weight:bold;color:${colore(s)}">${s.totale_lavorati} <span style="font-weight:normal">(${perc(s)})</span></td>`
  + `<td style="${TD};color:${s.da_lavorare ? "#B3261E" : "#2E7D4F"}">${s.da_lavorare}</td>`;
const tabella = (righe: string) => `<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:13px;border-collapse:collapse">${righe}</table>`;

function sezioneLead(righe: Riga[], teams: string[]) {
  const lead = righe.filter((r) => r.canale !== "scadenze");
  if (!lead.length) return `<p>Nessun lead assegnato finora.</p>`;
  return teams.map((team) => {
    const delTeam = lead.filter((r) => r.team === team);
    if (!delTeam.length) return "";
    const persone = [...new Set(delTeam.map((r) => r.user_id))]
      .map((id) => ({ nome: delTeam.find((r) => r.user_id === id)!.nome, r: delTeam.filter((r) => r.user_id === id) }))
      .sort((a, b) => somma(b.r).nuovi - somma(a.r).nuovi || a.nome.localeCompare(b.nome));
    const corpo = persone.map(({ nome, r }) => {
      const dettaglio = r.filter((x) => x.totale).map((x) => `${TIPI[x.canale] ?? x.canale} ${x.nuovi}/${x.totale}`).join(" · ");
      return `<tr><td style="padding:7px 8px;border-bottom:1px solid #E6DFD2">${esc(nome)}<br><span style="color:#5B6577;font-size:11px">${esc(dettaglio)}</span></td>${celle(somma(r))}</tr>`;
    }).join("");
    return `<p style="margin:14px 0 6px;font-weight:bold;color:#0A1628">${esc(team)}</p>${tabella(intestazione("Consulente") + corpo
      + `<tr style="background:#F5EFE4"><td style="padding:7px 8px;font-weight:bold">Totale ${esc(team)}</td>${celle(somma(delTeam), true)}</tr>`)}`;
  }).join("");
}

function sezioneScadenze(righe: Riga[], teams: string[]) {
  const sc = righe.filter((r) => r.canale === "scadenze");
  if (!sc.length) return `<p>Nessun incarico in scadenza assegnato finora.</p>`;
  const corpo = teams.filter((t) => sc.some((r) => r.team === t))
    .map((t) => `<tr><td style="padding:7px 8px;border-bottom:1px solid #E6DFD2">${esc(t)}</td>${celle(somma(sc.filter((r) => r.team === t)))}</tr>`).join("");
  const totale = teams.length > 1 ? `<tr style="background:#F5EFE4"><td style="padding:7px 8px;font-weight:bold">Totale store</td>${celle(somma(sc), true)}</tr>` : "";
  return tabella(intestazione("Team") + corpo + totale);
}

function email(titolo: string, periodo: string, righe: Riga[], teams: string[], avviso = "") {
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;background:#FFFDF9;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${titolo}<br><span style="color:#C9A84C;font-weight:normal;font-size:13px">${esc(periodo)}</span></td></tr>
${avviso ? `<tr><td style="padding:12px 20px;background:#FFF4D6;font-size:13px">${avviso}</td></tr>` : ""}
<tr><td style="padding:16px 20px 4px;font-size:14px;line-height:1.5">
<p style="margin:0 0 6px;font-size:16px;font-weight:bold;color:#0A1628">Lead assegnati per consulente</p>
<p style="margin:0;font-size:12px;color:#5B6577">Venditori, privati, acquirenti, mutuo, costruttori, contatti e candidature. Sotto il nome: tipo nuovi in settimana / totale.</p>
${sezioneLead(righe, teams)}</td></tr>
<tr><td style="padding:18px 20px 4px;font-size:14px;line-height:1.5">
<p style="margin:0 0 6px;font-size:16px;font-weight:bold;color:#0A1628">Incarichi in scadenza per team</p>
${sezioneScadenze(righe, teams)}</td></tr>
<tr><td style="padding:14px 20px 18px;font-size:12px;line-height:1.5;color:#5B6577">
<strong>Lavorati in settimana:</strong> lead su cui il consulente ha segnato almeno un passo nei 7 giorni. <strong>Totale lavorati:</strong> lead con uno stato diverso da «da chiamare», con la percentuale sul totale (verde dal 70%, giallo dal 30%, rosso sotto). <strong>Da lavorare:</strong> ancora senza stato.<br>
<a href="${PAGINA}" style="color:#B08A2E;font-weight:bold">Apri i lead nell'Area Agenti</a></td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · Email automatica dall'Area Agenti.</td></tr>
</table></div>`;
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "invia") return risposta({ errore: "Azione non valida" }, 400);
    const r = adessoRoma();
    if (!prova && (r.giorno !== "Mon" || r.ora !== 9)) return risposta({ ok: true, saltato: `a Roma: ${r.giorno} ore ${r.ora}` });

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const al = new Date();
    const dal = new Date(al.getTime() - 7 * 86400000);
    const { data, error } = await db.rpc("lead_riepilogo_lunedi", { p_dal: dal.toISOString(), p_al: al.toISOString() });
    if (error) throw error;
    const righe = (data ?? []) as Riga[];
    const { data: profili } = await db.from("profiles").select("nome, email, ruolo, livello, team, attivo").eq("attivo", true);
    const tuttiTeam = [...new Set(righe.map((x) => x.team))].sort();
    const periodo = `dal ${giorno(dal)} al ${giorno(al)}`;

    const invii: { a: string; titolo: string; teams: string[] }[] = [];
    const store = (profili ?? []).find((p) => p.livello === "store_manager");
    invii.push({ a: aziendale(store?.email) ?? STORE, titolo: "Lead della settimana · tutto lo store", teams: tuttiTeam });
    for (const m of (profili ?? []).filter((p) => p.ruolo === "manager" && p.team && p.livello !== "store_manager")) {
      const a = aziendale(m.email);
      if (a) invii.push({ a, titolo: `Lead della settimana · ${m.team}`, teams: [m.team] });
    }

    const esiti: unknown[] = [];
    for (const i of invii) {
      const sue = righe.filter((x) => i.teams.includes(x.team));
      const sc = somma(sue.filter((x) => x.canale === "scadenze"));
      const ld = somma(sue.filter((x) => x.canale !== "scadenze"));
      const oggetto = `${prova ? "[PROVA] " : ""}${i.titolo}: ${ld.nuovi} lead nuovi, ${sc.nuovi} incarichi in scadenza nuovi`;
      const avviso = prova ? `<strong>PROVA</strong> – nell'invio vero questa email andrebbe a: ${esc(i.a)}.` : "";
      try {
        await mandaEmail(prova ? [CONOSCENZA] : [i.a], oggetto, email(esc(i.titolo), periodo, sue, i.teams, avviso));
        esiti.push({ a: i.a, ok: true });
      } catch (e) {
        esiti.push({ a: i.a, ok: false, errore: String((e as Error)?.message ?? e).slice(0, 300) });
      }
    }
    return risposta({ ok: true, prova, periodo, esiti });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
