// Edge Function "lead-riepilogo-settimanale" (10/12/2026)
// Email del lunedì sui lead assegnati nella settimana appena conclusa (richiesta di Nicola del 10/12/2026).
//   * a ogni agente con lead nella settimana o lead ancora aperti da lavorare: i SUOI numeri;
//   * a ogni team manager attivo: la tabella del SUO team;
//   * Nicola (admin) li vede in Jarvis, non riceve email da qui.
// Solo indirizzi @fondocasa.it di profili attivi. Numeri da public.lead_riepilogo_settimana (vedi area-agenti-lead-settimana.sql).
// Va deployata con "Verify JWT" DISATTIVATO (la chiama pg_cron). Chiamate:
//   { "azione": "prova" }   manda SOLO a info@fondocasahub.com tutte le email che partirebbero, con i destinatari veri in testa.
//   { "azione": "esegui" }  manda le email vere. Opzionale: "dal"/"al" (AAAA-MM-GG); di default la settimana lun–dom appena finita.
// Secrets: BREVO_SMTP_USER / BREVO_SMTP_PASS; SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono automatici.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const CONOSCENZA = "info@fondocasahub.com";
const PAGINA = "https://www.fondocasahub.com/area-agenti/lead";

type Agente = {
  userId: string; nome: string; team: string; ricevuti: number; listing: number; buyer: number; mutuo: number;
  nuovo: number; chiamato: number; appuntamento: number; valutazione: number; incarico: number; followUp: number; ko: number;
  persiPerRiassegnazione: number; ricevutiDaRiassegnazione: number; daLavorare: number; followUpScaduti: number;
};
type Riepilogo = { dal: string; al: string; agenti: Agente[] };

const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
const aziendale = (e?: string | null) => (e && /@fondocasa\.it$/i.test(e) ? e.toLowerCase() : null);
const gm = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
const lavorati = (a: Agente) => a.chiamato + a.appuntamento + a.valutazione + a.incarico + a.followUp + a.ko;
const appunt = (a: Agente) => a.appuntamento + a.valutazione + a.incarico;

// Settimana lun–dom appena finita, a Roma.
function settimanaScorsa() {
  const oggi = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Rome" }));
  const lun = new Date(oggi);
  lun.setDate(oggi.getDate() - ((oggi.getDay() + 6) % 7) - 7);
  const dom = new Date(lun);
  dom.setDate(lun.getDate() + 6);
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { dal: iso(lun), al: iso(dom) };
}

const td = (v: unknown, r = true) => `<td style="padding:6px 8px;border-bottom:1px solid #E8E2D8;${r ? "text-align:right;" : ""}">${v}</td>`;
const th = (v: string, r = true) => `<th style="padding:6px 8px;border-bottom:2px solid #C9A84C;font-size:12px;color:#5E5148;${r ? "text-align:right;" : "text-align:left;"}">${v}</th>`;

function cornice(titolo: string, dentro: string, avviso = "") {
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5;max-width:640px">
${avviso ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px">${avviso}</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">${esc(titolo)}</p>
${dentro}
<p style="margin:16px 0 12px"><a href="${PAGINA}" style="color:#B08A2E;font-weight:bold">Apri «I miei lead» nell'Area Agenti</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica del lunedì dall'Area Agenti di FC Punto Hub. Lo stato è quello segnato in «I miei lead»: aggiornalo ogni volta che senti il cliente.</p></div>`;
}

function htmlAgente(a: Agente, r: Riepilogo, avviso = "") {
  const riga = (k: string, v: unknown) => `<tr><td style="padding:4px 16px 4px 0;color:#5E5148">${esc(k)}</td><td style="padding:4px 0;font-weight:bold">${v}</td></tr>`;
  const allarmi: string[] = [];
  if (a.daLavorare) allarmi.push(`Hai <strong>${a.daLavorare}</strong> lead ancora senza stato: chiamali oggi, dopo 12 ore di apertura dello store passano a un collega.`);
  if (a.followUpScaduti) allarmi.push(`Hai <strong>${a.followUpScaduti}</strong> follow up con la data del richiamo già passata.`);
  if (a.persiPerRiassegnazione) allarmi.push(`${a.persiPerRiassegnazione} lead ti sono stati tolti perché non avevi segnato lo stato entro 12 ore di apertura dello store.`);
  return cornice(`I tuoi lead della settimana ${gm(r.dal)}–${gm(r.al)}`, `
<p style="margin:0 0 12px">Ciao ${esc(a.nome.split(" ")[0])}, ecco i lead del sito che hai ricevuto la settimana scorsa e a che punto sono oggi.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">
${riga("Lead ricevuti", a.ricevuti)}
${riga("Vendo casa / Cerca casa / Mutuo", `${a.listing} / ${a.buyer} / ${a.mutuo}`)}
${riga("Lavorati (almeno uno stato)", lavorati(a))}
${riga("Appuntamenti", appunt(a))}
${riga("Incarichi", a.incarico)}
${riga("In follow up", a.followUp)}
${riga("KO", a.ko)}
${a.ricevutiDaRiassegnazione ? riga("Ricevuti da un collega (12 ore)", a.ricevutiDaRiassegnazione) : ""}
</table>
${allarmi.length ? `<p style="margin:0 0 12px;background:#FDECEC;padding:10px 12px">${allarmi.join("<br>")}</p>` : `<p style="margin:0 0 12px">Nessun lead in sospeso: ottimo lavoro.</p>`}`, avviso);
}

function htmlTeam(team: string, righe: Agente[], r: Riepilogo, avviso = "") {
  const tot = (f: (a: Agente) => number) => righe.reduce((s, a) => s + f(a), 0);
  const corpo = righe.map((a) => `<tr>${td(esc(a.nome), false)}${td(a.ricevuti)}${td(lavorati(a))}${td(appunt(a))}${td(a.incarico)}${td(a.ko)}${td(a.daLavorare ? `<strong style="color:#C0392B">${a.daLavorare}</strong>` : 0)}${td(a.followUpScaduti ? `<strong style="color:#C0392B">${a.followUpScaduti}</strong>` : 0)}${td(a.persiPerRiassegnazione)}</tr>`).join("");
  return cornice(`Lead del ${team} · settimana ${gm(r.dal)}–${gm(r.al)}`, `
<p style="margin:0 0 12px">${tot((a) => a.ricevuti)} lead assegnati al team la settimana scorsa, ${tot(lavorati)} lavorati, ${tot(appunt)} appuntamenti, ${tot((a) => a.incarico)} incarichi. Oggi ci sono ${tot((a) => a.daLavorare)} lead senza stato e ${tot((a) => a.followUpScaduti)} follow up scaduti.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;margin:0 0 12px;width:100%">
<tr>${th("Agente", false)}${th("Ricevuti")}${th("Lavorati")}${th("Appunt.")}${th("Incarichi")}${th("KO")}${th("Senza stato")}${th("Follow up scaduti")}${th("Persi 12 ore")}</tr>
${corpo}</table>`, avviso);
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "esegui") return risposta({ errore: "Azione non valida" }, 400);
    const { dal, al } = body.dal && body.al ? { dal: String(body.dal), al: String(body.al) } : settimanaScorsa();
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data, error } = await db.rpc("lead_riepilogo_settimana", { p_dal: dal, p_al: al });
    if (error) throw error;
    const r = data as Riepilogo;
    const { data: profili, error: e2 } = await db.from("profiles").select("id, email, ruolo, team, attivo").eq("attivo", true);
    if (e2) throw e2;
    const emailDi = new Map((profili ?? []).map((p) => [p.id, aziendale(p.email)]));

    const invii: { a: string[]; oggetto: string; html: (avviso: string) => string }[] = [];
    for (const a of r.agenti) {
      const dest = emailDi.get(a.userId);
      if (!dest || (!a.ricevuti && !a.daLavorare && !a.followUpScaduti && !a.persiPerRiassegnazione)) continue;
      invii.push({ a: [dest], oggetto: `I tuoi lead della settimana ${gm(dal)}–${gm(al)}`, html: (av) => htmlAgente(a, r, av) });
    }
    for (const m of (profili ?? []).filter((p) => p.ruolo === "manager" && p.team && aziendale(p.email))) {
      const righe = r.agenti.filter((a) => a.team === m.team);
      if (!righe.length) continue;
      invii.push({ a: [aziendale(m.email)!], oggetto: `Lead del ${m.team}: settimana ${gm(dal)}–${gm(al)}`, html: (av) => htmlTeam(m.team, righe, r, av) });
    }

    const esiti: unknown[] = [];
    for (const i of invii) {
      try {
        const invia = () => mandaEmail(prova ? [CONOSCENZA] : i.a, `${prova ? "[PROVA] " : ""}${i.oggetto}`,
          i.html(prova ? `<strong>PROVA</strong>: nell'invio vero questa email andrebbe a ${esc(i.a.join(", "))}.` : ""));
        // Brevo a volte risponde "454 Temporary authentication failure": secondo tentativo dopo 5 secondi.
        await invia().catch(async () => { await new Promise((ok) => setTimeout(ok, 5000)); await invia(); });
        esiti.push({ a: i.a, ok: true });
      } catch (e) {
        const errore = String((e as Error)?.message ?? e).slice(0, 300);
        console.error("lead-riepilogo-settimanale invio fallito:", i.a, errore);
        esiti.push({ a: i.a, ok: false, errore });
      }
    }
    return risposta({ ok: true, prova, dal, al, email: invii.length, esiti });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
