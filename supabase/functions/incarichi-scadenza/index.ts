// Edge Function "incarichi-scadenza" (21/12/2026, deciso da Nicola)
// Riceve dal Mac le fotografie settimanali degli annunci delle altre agenzie (Immobiliare.it e Idealista, siti pubblici)
// e le registra con la funzione SQL scadenze_registra: gli immobili online da almeno 5 mesi vengono assegnati per rating
// a un consulente del canale "scadenze", e restano sempre suoi; ribassi, nuove agenzie e annunci spariti diventano
// aggiornamenti dello stesso lead.
// Pubblica: verify_jwt disattivato, protetta da una chiave (l'hash è qui sotto, la chiave è solo sul Mac in ~/.cervello).
// Il corpo arriva come testo JSON (richiesta semplice dal browser, senza preflight).
//
// Chiamate:
//   { "token", "azione": "registra", "portale": "immobiliare"|"idealista", "annunci": [...], "prova": bool }
//       prova = true non scrive niente e restituisce quanti nuovi e aggiornamenti ci sarebbero per consulente.
//   { "token", "azione": "email", "dal": ISO, "prova": bool }
//       manda a ogni consulente UNA email con gli immobili nuovi e gli aggiornamenti dal momento "dal",
//       e allo store manager un riepilogo. Lavora a blocchi di LOTTO consulenti e richiama sé stessa.
//       prova = true manda tutto SOLO a info@fondocasahub.com.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const HASH = "19f28fcb42feab0c71712242c986635bf8805936b61a1cf0546f52795da72dc7";
const CONOSCENZA = "info@fondocasahub.com";
const STORE = "na.vomero@fondocasa.it";
const PAGINA = "https://www.fondocasahub.com/area-agenti/lead";
const LOTTO = 3;
const MAX = 40;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };

const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json", ...CORS } });
const aziendale = (e?: string | null) => (e && /@fondocasa\.it$/i.test(e) ? e.toLowerCase() : null);
const sha = async (t: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const euro = (n: unknown) => (n == null ? "" : Number(n).toLocaleString("it-IT") + " €");
const dataIt = (d?: string | null) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "");

type Lead = { id: number; user_id: string; creato_il: string; cliente_zona: string | null; dettagli: Record<string, unknown> | null; stato: string };
type Evento = { lead_id: number; nota: string; creato_il: string };

function emailConsulente(nome: string, nuovi: Lead[], agg: { lead: Lead; note: string[] }[], avviso = "") {
  const td = "padding:4px 6px;border-bottom:1px solid #E8E2DA;font-size:13px";
  // Gmail taglia le email oltre ~100 KB: in email al massimo MAX immobili, i più vicini alla scadenza (online da meno tempo).
  const ordinati = [...nuovi].sort((a, b) => String(b.dettagli?.online_dal ?? "").localeCompare(String(a.dettagli?.online_dal ?? "")));
  const mostrati = ordinati.slice(0, MAX);
  const altri = nuovi.length - mostrati.length;
  const righeNuovi = mostrati.map((l) => {
    const d = l.dettagli ?? {};
    return `<tr><td style="${td}">${esc(d.zona ?? l.cliente_zona)}</td><td style="${td}">${esc(d.titolo)}</td><td style="${td}">${esc(euro(d.prezzo))}</td>`
      + `<td style="${td}">${esc(dataIt(d.online_dal as string))}</td><td style="${td}">${esc(d.agenzia)}</td>`
      + `<td style="${td}"><a href="${esc(d.link)}">annuncio</a> · <a href="${PAGINA}/${l.id}">lead</a></td></tr>`;
  }).join("");
  const righeAgg = agg.slice(0, MAX).map(({ lead, note }) => {
    const d = lead.dettagli ?? {};
    return `<tr><td style="${td}">${esc(d.titolo)}<br><span style="color:#5E5148">${esc(d.zona ?? lead.cliente_zona)}</span></td><td style="${td}">${note.map(esc).join("<br>")}</td>`
      + `<td style="${td};white-space:nowrap"><a href="${PAGINA}/${lead.id}" style="color:#B08A2E">lead</a></td></tr>`;
  }).join("");
  const th = "text-align:left;padding:6px 8px;font-size:12px;color:#5E5148;border-bottom:2px solid #B08A2E";
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5;max-width:760px">
${avviso ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px">${avviso}</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">${esc(nome)}, i tuoi incarichi in scadenza</p>
<p style="margin:0 0 12px">Sono immobili di altre agenzie online da almeno 5 mesi: l'incarico sta per scadere. Ogni immobile resta <strong>tuo</strong>: ricevi qui ogni aggiornamento (ribassi, cambio di agenzia, annuncio sparito) e sei tu a seguirlo fino in fondo. Passa a un collega solo se dopo 30 giorni non ha ancora uno stato.</p>
<ol style="margin:0 0 16px;padding-left:20px">
<li>Apri l'annuncio e individua palazzo e proprietario (portiere, vicini, lettera della via, conoscenze di zona).</li>
<li>Prima di contattare il proprietario verifica che l'immobile sia ancora con l'agenzia: non si contatta un proprietario con un incarico in corso per farlo recedere.</li>
<li>Segna ogni passo nel lead dell'Area Agenti (chiamato, appuntamento, valutazione, incarico, follow up o KO) con una nota: è così che si aggiorna l'immobile.</li>
</ol>
${nuovi.length ? `<p style="margin:16px 0 6px;font-weight:bold;color:#0A1628">Nuovi immobili assegnati a te (${nuovi.length})</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%"><tr><th style="${th}">Zona</th><th style="${th}">Immobile</th><th style="${th}">Prezzo</th><th style="${th}">Online dal</th><th style="${th}">Agenzia</th><th style="${th}"></th></tr>${righeNuovi}</table>${altri > 0 ? `<p style="margin:8px 0 0">E altri <strong>${altri}</strong> immobili assegnati a te, online da più tempo: li trovi tutti in <a href="${PAGINA}">«I miei lead»</a> dell'Area Agenti.</p>` : ""}` : ""}
${agg.length ? `<p style="margin:20px 0 6px;font-weight:bold;color:#0A1628">Aggiornamenti dei tuoi immobili (${agg.length})</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%"><tr><th style="${th}">Immobile</th><th style="${th}">Novità</th><th style="${th}"></th></tr>${righeAgg}</table>${agg.length > MAX ? `<p style="margin:8px 0 0">E altri ${agg.length - MAX} aggiornamenti in «I miei lead» dell'Area Agenti.</p>` : ""}` : ""}
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica dell'Area Agenti di FC Punto Hub, dagli annunci pubblici di Immobiliare.it e Idealista. "Online dal" è una stima: la data del primo annuncio trovato per quell'immobile.</p></div>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const body = JSON.parse(await req.text() || "{}");
    if (!body.token || (await sha(String(body.token))) !== HASH) return risposta({ errore: "Non autorizzato" }, 401);
    const prova = body.prova === true;
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (body.azione === "registra") {
      if (!["immobiliare", "idealista"].includes(body.portale) || !Array.isArray(body.annunci)) return risposta({ errore: "Dati non validi" }, 400);
      const { data, error } = await db.rpc("scadenze_registra", { p_portale: body.portale, p_annunci: body.annunci, p_soglia_mesi: 5, p_prova: prova });
      if (error) throw error;
      const righe = (data ?? []) as { user_id: string; tipo: string }[];
      const { data: persone } = await db.from("profiles").select("id, nome");
      const nomeDi = (id: string) => (persone ?? []).find((p) => p.id === id)?.nome ?? id;
      const perConsulente: Record<string, Record<string, number>> = {};
      for (const r of righe) {
        const n = nomeDi(r.user_id);
        perConsulente[n] ??= {};
        perConsulente[n][r.tipo] = (perConsulente[n][r.tipo] ?? 0) + 1;
      }
      const conta = (t: string) => righe.filter((r) => r.tipo === t).length;
      return risposta({ ok: true, prova, portale: body.portale, annunci: body.annunci.length, nuovi: conta("nuovo"), aggiornamenti: conta("aggiornamento"), riassegnati: conta("riassegnato"), perConsulente });
    }

    if (body.azione === "email") {
      const dal = String(body.dal ?? "");
      if (!/^\d{4}-\d{2}-\d{2}T/.test(dal)) return risposta({ errore: "Manca dal" }, 400);
      const fatti: string[] = Array.isArray(body.fatti) ? body.fatti : [];
      const { data: nuovi } = await db.from("lead_assegnazioni").select("id, user_id, creato_il, cliente_zona, dettagli, stato")
        .eq("canale", "scadenze").gte("creato_il", dal).order("id");
      const { data: eventi } = await db.from("lead_eventi").select("lead_id, nota, creato_il, lead_assegnazioni!inner(canale)")
        .eq("lead_assegnazioni.canale", "scadenze").is("autore", null).gte("creato_il", dal).order("id");
      const idsNuovi = new Set((nuovi ?? []).map((l) => l.id));
      const idsAgg = [...new Set((eventi ?? []).map((e) => e.lead_id))].filter((id) => !idsNuovi.has(id));
      const { data: leadAgg } = idsAgg.length
        ? await db.from("lead_assegnazioni").select("id, user_id, creato_il, cliente_zona, dettagli, stato").in("id", idsAgg)
        : { data: [] as Lead[] };
      const { data: persone } = await db.from("profiles").select("id, nome, email, team, livello, attivo");
      const utenti = [...new Set([...(nuovi ?? []).map((l) => l.user_id), ...(leadAgg ?? []).map((l) => l.user_id)])].sort();
      const daFare = utenti.filter((u) => !fatti.includes(u));
      const blocco = daFare.slice(0, LOTTO);
      const esiti: unknown[] = [];
      for (const u of blocco) {
        const p = (persone ?? []).find((x) => x.id === u);
        const miei = ((nuovi ?? []) as Lead[]).filter((l) => l.user_id === u);
        const agg = ((leadAgg ?? []) as Lead[]).filter((l) => l.user_id === u)
          .map((lead) => ({ lead, note: ((eventi ?? []) as Evento[]).filter((e) => e.lead_id === lead.id).map((e) => e.nota) }));
        const dest = aziendale(p?.email) ?? STORE;
        const oggetto = `${prova ? "[PROVA] " : ""}Incarichi in scadenza: ${miei.length} nuovi${agg.length ? ` e ${agg.length} aggiornamenti` : ""} per ${p?.nome ?? "te"}`;
        try {
          await mandaEmail(prova ? [CONOSCENZA] : [dest], oggetto,
            emailConsulente(p?.nome ?? "", miei, agg, prova ? `<strong>PROVA</strong> – nell'invio vero questa email andrebbe a: ${esc(dest)}.` : ""));
          esiti.push({ a: p?.nome, nuovi: miei.length, agg: agg.length, ok: true });
        } catch (e) {
          esiti.push({ a: p?.nome, ok: false, errore: String((e as Error)?.message ?? e).slice(0, 200) });
        }
      }
      const nuoviFatti = [...fatti, ...blocco];
      const restano = daFare.length - blocco.length;
      if (restano > 0) {
        const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/incarichi-scadenza`;
        const prossimo = fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ ...body, fatti: nuoviFatti }) }).catch(() => null);
        // @ts-ignore EdgeRuntime esiste nel runtime di Supabase
        if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(prossimo); else await prossimo;
      } else {
        // riepilogo allo store manager, una sola email
        const store = (persone ?? []).filter((p) => p.livello === "store_manager" && p.attivo !== false).map((p) => aziendale(p.email)).filter(Boolean) as string[];
        const righe = utenti.map((u) => {
          const p = (persone ?? []).find((x) => x.id === u);
          const n = (nuovi ?? []).filter((l) => l.user_id === u).length;
          const a = (leadAgg ?? []).filter((l) => l.user_id === u).length;
          return `<tr><td style="padding:4px 12px 4px 0">${esc(p?.nome)}</td><td style="padding:4px 12px">${esc(p?.team ?? "")}</td><td style="padding:4px 12px;text-align:right">${n}</td><td style="padding:4px 12px;text-align:right">${a}</td></tr>`;
        }).join("");
        const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5">
${prova ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px"><strong>PROVA</strong> – nell'invio vero questa email andrebbe a: ${esc(store.join(", ") || STORE)}.</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">Incarichi in scadenza: riepilogo dello store</p>
<p>Totale: ${(nuovi ?? []).length} immobili nuovi assegnati e ${(leadAgg ?? []).length} immobili con aggiornamenti.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><th style="text-align:left">Consulente</th><th style="text-align:left;padding:0 12px">Team</th><th style="padding:0 12px">Nuovi</th><th style="padding:0 12px">Aggiornati</th></tr>${righe}</table>
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica dell'Area Agenti di FC Punto Hub.</p></div>`;
        await mandaEmail(prova ? [CONOSCENZA] : (store.length ? store : [STORE]),
          `${prova ? "[PROVA] " : ""}Incarichi in scadenza: ${(nuovi ?? []).length} nuovi, ${(leadAgg ?? []).length} aggiornati`, html).catch(() => null);
      }
      return risposta({ ok: true, prova, consulenti: utenti.length, inviati_ora: esiti, restano });
    }
    return risposta({ errore: "Azione non valida" }, 400);
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
