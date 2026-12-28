// Edge Function "notifica-presidio" (28/12/2026)
// Chiamata dalla sezione Presidi dopo una richiesta di scambio o una risposta: avvisa il collega, chi ha chiesto
// e, se lo scambio è accettato, i Team Manager (e lo Store Manager per i sabati). Una sola email per passaggio.
// Agisce con il token di chi la chiama: i destinatari li decide presidio_da_notificare. Secrets: BREVO_SMTP_USER e BREVO_SMTP_PASS.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const AREA = "https://www.fondocasahub.com/area-agenti/presidi";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
const giorno = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { id } = await req.json();
    const url = Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co";
    const chiave = Deno.env.get("SUPABASE_ANON_KEY") ?? "sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT";
    const db = createClient(url, chiave, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: s, error } = await db.rpc("presidio_da_notificare", { p_id: id });
    if (error) return risposta({ errore: error.message }, 400);
    if (!s || !s.destinatari?.length) return risposta({ ok: true, non_serve: true });

    const da = esc(s.da), a = esc(s.a), gDa = esc(giorno(s.giorno_da)), gA = esc(giorno(s.giorno_a));
    const [titolo, testo, bottone] = s.stato === "in attesa"
      ? ["Richiesta di scambio presidio", `<strong>${da}</strong> ti chiede di scambiare i turni.<br><br>Tu faresti <strong>${gDa}</strong>, ${da} farebbe <strong>${gA}</strong>.${s.nota ? `<br><br>Messaggio: ${esc(s.nota)}` : ""}`, "Accetta o rifiuta"]
      : s.stato === "accettato"
      ? ["Scambio presidio confermato", `${da} e ${a} si sono scambiati il turno.<br><br><strong>${gA}</strong>: ${da}<br><strong>${gDa}</strong>: ${a}`, "Vedi il calendario"]
      : ["Scambio presidio rifiutato", `${a} non può scambiare il turno.<br><br>Il tuo presidio resta <strong>${gDa}</strong>. Puoi chiedere a un altro collega.`, "Apri i presidi"];

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${titolo}</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.5">
${testo}<br><br>
<a href="${AREA}" style="display:inline-block;background:#0A1628;color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">${bottone}</a>
</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli</td></tr>
</table></div>`;
    await mandaEmail(s.destinatari, `${titolo} - ${s.da} / ${s.a}`.slice(0, 150), html, "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
    return risposta({ ok: true });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
