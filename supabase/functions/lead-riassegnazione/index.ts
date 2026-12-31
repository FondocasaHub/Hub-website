// Edge Function "lead-riassegnazione" (09/12/2026)
// Riassegna i lead del sito rimasti "nuovi" per 12 ore (deciso da Nicola il 09/12/2026) e avvisa per email.
// Pubblica: va deployata con "Verify JWT" DISATTIVATO (la chiama il cron "lead-riassegnazione-15m",
// vedi supabase/area-agenti-lead-riassegnazione.sql). Chiamarla in anticipo non fa danni: tocca solo lead già oltre le 12 ore.
//
// Chiamate:
//   { "azione": "esegui" }  riassegna e manda le email: al nuovo assegnatario, a chi lo aveva, ai loro team manager,
//                           per conoscenza a info@fondocasahub.com. Solo indirizzi @fondocasa.it attivi.
//   { "azione": "prova" }   non cambia nulla: manda SOLO a info@fondocasahub.com l'elenco di cosa farebbe adesso.
// 20/12/2026 (Nicola): i lead acquirenti (canale buyer, Cerca casa e siti immobile) NON si riassegnano.
//   Dopo 12 ore senza stato la buyer riceve un sollecito (in copia il suo team manager e info@), poi uno ogni 24 ore
//   finché lo stato resta "nuovo". Funzione SQL sollecita_lead_buyer, file supabase/area-agenti-lead-buyer-2026-12-20.sql.
// 21/12/2026 (Nicola): ore per canale (colonna lead_canali.ore_riassegnazione): campagne 12, privati 24, incarichi in scadenza 30 giorni (720 ore).
//   Gli incarichi in scadenza riassegnati vanno in UNA email per consulente che li riceve (possono essere decine insieme).
// Secrets: BREVO_SMTP_USER / BREVO_SMTP_PASS; SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono automatici.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const ORE = 12;
const CONOSCENZA = "info@fondocasahub.com";
const STORE = "na.vomero@fondocasa.it";
const PAGINA = "https://www.fondocasahub.com/area-agenti/lead";
const CANALI: Record<string, string> = { listing: "Venditore", buyer: "Acquirente", mutuo: "Mutuo", privati: "Privato", scadenze: "Incarico in scadenza", costruttori: "Costruttori", lavora: "Candidatura", contatti: "Contatti", partner: "Partner WeUnit", "presidio-vendita": "Venditore" };

const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
const aziendale = (e?: string | null) => (e && /@fondocasa\.it$/i.test(e) ? e.toLowerCase() : null);
const durata = (ore?: number | null) => { const h = ore ?? ORE; return h >= 48 && h % 24 === 0 ? `${h / 24} giorni` : `${h} ore`; };
// Dal 24/12/2026 le ore si contano solo nei giorni di apertura dello store (ore_aperte_da),
// tranne gli incarichi in scadenza, che restano a ore di calendario (lead_canali.solo_giorni_aperti).
const contate = (canale: string) => (canale === "scadenze" ? "" : " di apertura dello store");
const quando = (iso: string) =>
  new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

type Riga = {
  lead_id: number; canale: string; fonte: string | null; creato_il: string; cliente_nome: string | null;
  cliente_telefono: string | null; cliente_email: string | null; cliente_zona: string | null; messaggio: string | null;
  da_nome: string | null; da_email: string | null; da_team: string | null; a_nome: string | null; a_email: string | null; a_team: string | null;
  ore: number | null; dettagli: Record<string, unknown> | null;
};

function html(r: Riga, avviso = "") {
  const tel = (r.cliente_telefono ?? "").replace(/[^\d+]/g, "");
  const riga = (k: string, v: unknown) =>
    v ? `<tr><td style="padding:4px 12px 4px 0;color:#5E5148;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>` : "";
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5;max-width:600px">
${avviso ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px">${avviso}</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">Lead riassegnato a ${esc(r.a_nome)}</p>
<p style="margin:0 0 12px">${esc(r.da_nome)} non ha segnato nessuno stato in «I miei lead» entro ${durata(r.ore)}${contate(r.canale)} dall'assegnazione, quindi il lead passa a <strong>${esc(r.a_nome)}</strong>. Chiama il cliente subito e aggiorna lo stato il giorno stesso.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">
${riga("Tipo", esc(CANALI[r.canale] ?? r.canale))}
${riga("Arrivato il", esc(quando(r.creato_il)))}
${riga("Cliente", esc(r.cliente_nome))}
${riga("Telefono", tel ? `<a href="tel:${esc(tel)}">${esc(r.cliente_telefono)}</a>` : "")}
${riga("Email", esc(r.cliente_email))}
${riga("Zona", esc(r.cliente_zona))}
${riga("Messaggio", esc(r.messaggio).replace(/\n/g, "<br>"))}
${riga("Modulo", esc(r.fonte))}
</table>
<p style="margin:0 0 12px"><a href="${PAGINA}/${r.lead_id}" style="color:#B08A2E;font-weight:bold">Apri il lead nell'Area Agenti</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica dall'Area Agenti di FC Punto Hub: dati del cliente riservati, non inoltrare.</p></div>`;
}

type Sollecito = {
  lead_id: number; canale: string; fonte: string | null; creato_il: string; cliente_nome: string | null;
  cliente_telefono: string | null; cliente_email: string | null; cliente_zona: string | null; messaggio: string | null;
  a_nome: string | null; a_email: string | null; a_team: string | null; solleciti: number;
};

function htmlSollecito(r: Sollecito, avviso = "") {
  const tel = (r.cliente_telefono ?? "").replace(/[^\d+]/g, "");
  const riga = (k: string, v: unknown) =>
    v ? `<tr><td style="padding:4px 12px 4px 0;color:#5E5148;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>` : "";
  const volta = r.solleciti > 1 ? ` (sollecito n. ${r.solleciti})` : "";
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5;max-width:600px">
${avviso ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px">${avviso}</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">Da lavorare: ${esc(CANALI[r.canale] ?? r.canale)}${esc(volta)}</p>
<p style="margin:0 0 12px">${esc(r.a_nome)}, questo lead è assegnato a te e in «I miei lead» non ha ancora uno stato dopo ${ORE} ore${contate(r.canale)}. Chiama ${r.canale === "lavora" || r.canale === "partner" ? "il candidato" : "il cliente"} oggi e aggiorna lo stato (chiamato, appuntamento, follow up o KO). Il lead resta tuo: finché lo stato non cambia riceverai un promemoria al giorno.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">
${riga("Tipo", esc(CANALI[r.canale] ?? r.canale))}
${riga("Arrivato il", esc(quando(r.creato_il)))}
${riga("Cliente", esc(r.cliente_nome))}
${riga("Telefono", tel ? `<a href="tel:${esc(tel)}">${esc(r.cliente_telefono)}</a>` : "")}
${riga("Email", esc(r.cliente_email))}
${riga("Zona", esc(r.cliente_zona))}
${riga("Messaggio", esc(r.messaggio).replace(/\n/g, "<br>"))}
${riga("Modulo", esc(r.fonte))}
</table>
<p style="margin:0 0 12px"><a href="${PAGINA}/${r.lead_id}" style="color:#B08A2E;font-weight:bold">Apri il lead nell'Area Agenti</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica dall'Area Agenti di FC Punto Hub: dati del cliente riservati, non inoltrare.</p></div>`;
}

// Moduli del sito che Make non ha ricevuto (moduli_tentativi, esito errore_make): il cliente ha visto l'errore,
// ma i suoi dati ci sono. Una sola email allo store con i recapiti da richiamare (27/12/2026).
async function avvisaModuliFalliti() {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await db.from("moduli_tentativi")
    .select("id, creato_il, pagina, categoria, cliente_nome, cliente_telefono, cliente_email, zona, messaggio")
    .eq("esito", "errore_make").is("avvisato_il", null).order("id").limit(50);
  if (error) throw error;
  if (!data?.length) return;
  const td = "padding:6px 8px;border-bottom:1px solid #E6DFD2;font-size:13px;vertical-align:top";
  const righe = data.map((r) => `<tr><td style="${td}">${esc(new Date(r.creato_il).toLocaleString("it-IT", { timeZone: "Europe/Rome" }))}<br>${esc(r.categoria ?? r.pagina)}</td>`
    + `<td style="${td}"><b>${esc(r.cliente_nome)}</b><br>${esc(r.cliente_telefono)}<br>${esc(r.cliente_email)}</td><td style="${td}">${esc(r.zona)}<br>${esc(r.messaggio)}</td></tr>`).join("");
  await mandaEmail(["na.vomero@fondocasa.it", CONOSCENZA], `Da richiamare: ${data.length === 1 ? "una richiesta del sito non è entrata" : `${data.length} richieste del sito non sono entrate`} nelle automazioni`,
    `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;max-width:700px"><p style="font-size:18px;font-weight:bold;color:#0A1628">Richieste del sito da richiamare a mano</p>
<p>L'automazione non ha risposto: il cliente ha visto un errore e la richiesta non è nel registro dei lead. Se ha riprovato, potresti trovarlo già lì.</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2">${righe}</table></div>`, "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
  await db.from("moduli_tentativi").update({ avvisato_il: new Date().toISOString() }).in("id", data.map((r) => r.id));
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "esegui") return risposta({ errore: "Azione non valida" }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (!prova) await avvisaModuliFalliti().catch((e) => console.error("moduli non inviati:", String(e?.message ?? e).slice(0, 300)));
    const { data: righe, error } = await db.rpc("riassegna_lead_scaduti", { p_ore: ORE, p_solo_elenco: prova });
    if (error) throw error;
    const elenco = (righe ?? []) as Riga[];
    const { data: sol, error: errSol } = await db.rpc("sollecita_lead_buyer", { p_ore: ORE, p_solo_elenco: prova });
    if (errSol) throw errSol;
    const solleciti = (sol ?? []) as Sollecito[];
    if (!elenco.length && !solleciti.length) return risposta({ ok: true, prova, riassegnati: 0, solleciti: 0 });

    const { data: manager } = await db.from("profiles").select("email, team").eq("ruolo", "manager").eq("attivo", true);
    const managerDi = (team: string | null) =>
      (manager ?? []).filter((m) => team && m.team === team).map((m) => aziendale(m.email)).filter(Boolean) as string[];

    const esiti: unknown[] = [];
    // Incarichi in scadenza: una sola email per consulente che li riceve
    const scad = elenco.filter((r) => r.canale === "scadenze");
    for (const a_email of [...new Set(scad.map((r) => r.a_email))]) {
      const gruppo = scad.filter((r) => r.a_email === a_email);
      const g0 = gruppo[0];
      const dest = [aziendale(g0.a_email) ?? STORE, ...gruppo.map((r) => aziendale(r.da_email)), ...managerDi(g0.a_team),
        ...gruppo.flatMap((r) => managerDi(r.da_team)), CONOSCENZA].filter((x, i, a) => x && a.indexOf(x) === i) as string[];
      const td = "padding:4px 6px;border-bottom:1px solid #E8E2DA;font-size:13px";
      const righe = gruppo.slice(0, 40).map((r) => {
        const d = r.dettagli ?? {};
        return `<tr><td style="${td}">${esc(d.zona ?? r.cliente_zona)}</td><td style="${td}">${esc(d.titolo)}</td><td style="${td}">${esc(d.agenzia)}</td>`
          + `<td style="${td}">${esc(r.da_nome)}</td><td style="${td}"><a href="${esc(d.link)}">annuncio</a> · <a href="${PAGINA}/${r.lead_id}">lead</a></td></tr>`;
      }).join("");
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5;max-width:760px">
${prova ? `<p style="background:#FFF4D6;padding:10px 12px;font-size:13px"><strong>PROVA</strong> – nessuna modifica fatta. Nell'invio vero questa email andrebbe a: ${esc(dest.join(", "))}.</p>` : ""}
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">${gruppo.length} incarichi in scadenza passano a ${esc(g0.a_nome)}</p>
<p style="margin:0 0 12px">Chi li aveva non ha segnato nessuno stato in «I miei lead» entro ${durata(g0.ore)}, quindi passano a <strong>${esc(g0.a_nome)}</strong>. Da ora sono tuoi: segna uno stato su ciascuno entro ${durata(g0.ore)}, altrimenti passano al collega successivo. Una volta lavorati restano sempre tuoi.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%"><tr><th align="left">Zona</th><th align="left">Immobile</th><th align="left">Agenzia</th><th align="left">Era di</th><th></th></tr>${righe}</table>
${gruppo.length > 40 ? `<p>E altri ${gruppo.length - 40} in «I miei lead» dell'Area Agenti.</p>` : ""}
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Email automatica dall'Area Agenti di FC Punto Hub.</p></div>`;
      try {
        await mandaEmail(prova ? [CONOSCENZA] : dest, `${prova ? "[PROVA] " : ""}${gruppo.length} incarichi in scadenza passano a ${g0.a_nome}`, html);
        esiti.push({ scadenze: gruppo.length, a: g0.a_nome, ok: true });
      } catch (e) {
        esiti.push({ scadenze: gruppo.length, a: g0.a_nome, ok: false, errore: String((e as Error)?.message ?? e).slice(0, 300) });
      }
    }
    for (const r of elenco.filter((x) => x.canale !== "scadenze")) {
      const dest = [aziendale(r.a_email) ?? STORE, aziendale(r.da_email), ...managerDi(r.a_team), ...managerDi(r.da_team), CONOSCENZA]
        .filter((x, i, a) => x && a.indexOf(x) === i) as string[];
      const oggetto = `${prova ? "[PROVA] " : ""}Lead riassegnato a ${r.a_nome}: ${r.cliente_nome ?? "cliente"} (${CANALI[r.canale] ?? r.canale})`;
      try {
        await mandaEmail(prova ? [CONOSCENZA] : dest, oggetto,
          html(r, prova ? `<strong>PROVA</strong> – nessuna modifica fatta. Nell'invio vero questa email andrebbe a: ${esc(dest.join(", "))}.` : ""));
        esiti.push({ lead: r.lead_id, a: r.a_nome, ok: true });
      } catch (e) {
        const errore = String((e as Error)?.message ?? e).slice(0, 300);
        console.error("lead-riassegnazione invio fallito:", r.lead_id, errore);
        esiti.push({ lead: r.lead_id, a: r.a_nome, ok: false, errore });
      }
    }
    for (const r of solleciti) {
      const dest = [aziendale(r.a_email) ?? STORE, ...managerDi(r.a_team), CONOSCENZA]
        .filter((x, i, a) => x && a.indexOf(x) === i) as string[];
      const oggetto = `${prova ? "[PROVA] " : ""}Sollecito: ${CANALI[r.canale] ?? r.canale} senza stato, ${r.cliente_nome ?? "cliente"}`;
      try {
        await mandaEmail(prova ? [CONOSCENZA] : dest, oggetto,
          htmlSollecito(r, prova ? `<strong>PROVA</strong> – nessuna modifica fatta. Nell'invio vero questa email andrebbe a: ${esc(dest.join(", "))}.` : ""));
        esiti.push({ lead: r.lead_id, sollecito: r.solleciti, a: r.a_nome, ok: true });
      } catch (e) {
        const errore = String((e as Error)?.message ?? e).slice(0, 300);
        console.error("lead-riassegnazione sollecito fallito:", r.lead_id, errore);
        esiti.push({ lead: r.lead_id, sollecito: r.solleciti, a: r.a_nome, ok: false, errore });
      }
    }
    return risposta({ ok: true, prova, riassegnati: elenco.length, solleciti: solleciti.length, esiti });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
