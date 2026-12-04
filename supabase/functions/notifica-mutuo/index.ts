// Edge Function "notifica-mutuo" (01/12/2026)
// Chiamata dalla scheda immobile quando un acquirente è "da finanziare": avvisa il consulente del credito
// della scheda e lo Store Manager. Una sola email per acquirente (acquirenti_immobile.notifica_mutuo_il).
// Agisce con il token di chi la chiama (regole RLS). Secrets: BREVO_SMTP_USER e BREVO_SMTP_PASS.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const AREA = "https://www.fondocasahub.com/area-agenti/immobili";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { id } = await req.json();
    const url = Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co";
    const chiave = Deno.env.get("SUPABASE_ANON_KEY") ?? "sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT";
    const db = createClient(url, chiave, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });

    const { data: a } = await db.from("acquirenti_immobile").select("id, nome, stato, note, immobile_id, notifica_mutuo_il").eq("id", id).maybeSingle();
    if (!a) return risposta({ errore: "Acquirente non trovato" }, 404);
    if (a.notifica_mutuo_il || a.stato !== "da finanziare") return risposta({ ok: true, non_serve: true });
    const { data: i } = await db.from("immobili").select("id, indirizzo, riferimento_vendilo, team").eq("id", a.immobile_id).maybeSingle();
    if (!i) return risposta({ errore: "Immobile non trovato" }, 404);

    const { data: destinatari } = await db.rpc("destinatari_notifica_mutuo", { aid: a.id });
    const dest: string[] = destinatari ?? [];
    if (!dest.length) return risposta({ errore: "Nessun consulente del credito sulla scheda" }, 422);

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">Acquirente da finanziare</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.5">
<strong>${esc(a.nome)}</strong> è interessato a:<br>
<strong>${esc(i.indirizzo)}</strong><br>
Riferimento Vendilo <strong>${esc(i.riferimento_vendilo)}</strong> · ${esc(i.team)}<br>
${a.note ? `Note della Buyer: ${esc(a.note)}<br>` : ""}<br>
Contatta l'acquirente per la verifica del mutuo e registra l'esito nella scheda.<br><br>
<a href="${AREA}/${i.id}" style="display:inline-block;background:#0A1628;color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Apri la scheda immobile</a>
</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli</td></tr>
</table></div>`;

    await mandaEmail(dest, `Acquirente da finanziare - ${i.riferimento_vendilo} - ${i.indirizzo}`.slice(0, 150), html,
      "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
    await db.rpc("segna_notifica_mutuo", { aid: a.id });
    return risposta({ ok: true });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
