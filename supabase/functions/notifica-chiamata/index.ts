// Edge Function "notifica-chiamata" (31/12/2026)
// Chiamata dalla sezione Presidi quando chi è di turno registra una telefonata: manda una email per ogni lead nato
// dalla chiamata (acquisto, vendita, mutuo). Destinatari e copie li decide presidio_chiamata_da_notificare
// (supabase/area-agenti-presidio-chiamate-2026-12-31.sql). Agisce con il token di chi la chiama.
// Ripeterla non manda doppioni: ogni email partita viene segnata. Secrets: gli stessi di _shared/email.ts.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, invia } from "../_shared/email.ts";

const PAGINA = "https://www.fondocasahub.com/area-agenti/lead";
const MITTENTE = "FondoCasa Hub - Area Agenti <info@fondocasahub.com>";
const TITOLI: Record<string, string> = { acquisto: "Nuovo acquirente dal presidio", vendita: "Nuovo venditore dal presidio", mutuo: "Nuovo lead mutuo dal presidio" };
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Invio = { tipo: string; lead_id: number; assegnato: string; a: string[]; cc: string[] };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { id } = await req.json();
    const url = Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co";
    const chiave = Deno.env.get("SUPABASE_ANON_KEY") ?? "sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT";
    const db = createClient(url, chiave, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: c, error } = await db.rpc("presidio_chiamata_da_notificare", { p_id: id });
    if (error) return risposta({ errore: error.message }, 400);
    if (!c) return risposta({ errore: "Chiamata non trovata" }, 404);

    const riga = (k: string, v: unknown) =>
      v ? `<tr><td style="padding:4px 12px 4px 0;color:#5E5148;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>` : "";
    const errori: string[] = [];
    for (const i of c.invii as Invio[]) {
      const a = i.a.length ? i.a : i.cc;
      const cc = i.a.length ? i.cc.filter((x) => !i.a.includes(x)) : [];
      const titolo = TITOLI[i.tipo] ?? "Nuovo lead dal presidio";
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${esc(titolo)}</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.5">
Il lead è di <strong>${esc(i.assegnato)}</strong>: chiama il cliente e segna lo stato in «I miei lead». Chi è in copia riceve l'email per conoscenza.<br><br>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">
${riga("Cliente", `<strong>${esc(c.cliente)}</strong>`)}
${riga("Telefono", `<a href="tel:${esc(c.telefono)}">${esc(c.telefono)}</a>`)}
${riga("Email", esc(c.email))}
${riga("Immobile", c.immobile ? esc(c.immobile) + (c.fuori_elenco ? " (non in elenco)" : "") : "")}
${riga("Listing agent", esc(c.listing))}
${riga("Vuole acquistare", c.acquista ? "Sì" : "No")}
${riga("Deve vendere", c.vende ? "Sì" : "No")}
${riga("Casa da vendere", esc(c.casa_da_vendere))}
${riga("Deve fare il mutuo", c.mutuo ? "Sì" : "No")}
${riga("Note", esc(c.note).replace(/\n/g, "<br>"))}
${riga("Raccolta da", esc(c.raccolta_da))}
</table>
<a href="${PAGINA}/${i.lead_id}" style="display:inline-block;background:#0A1628;color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Apri il lead</a>
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Dati del cliente riservati: non inoltrare.</p>
</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli</td></tr>
</table></div>`;
      try {
        if (a.length) await invia({ from: MITTENTE, to: a, cc, subject: `${titolo}: ${c.cliente}`.slice(0, 150), html });
        const { error: e } = await db.rpc("presidio_chiamata_notificata", { p_id: id, p_tipo: i.tipo });
        if (e) console.error("email partita ma non segnata:", id, i.tipo, e.message);
      } catch (e) {
        console.error("notifica-chiamata invio fallito:", id, i.tipo, String((e as Error)?.message ?? e).slice(0, 300));
        errori.push(i.tipo);
      }
    }
    return errori.length ? risposta({ errore: `Email non partite: ${errori.join(", ")}` }, 502) : risposta({ ok: true });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
