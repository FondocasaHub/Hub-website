// Edge Function "codice-cantiere": manda al costruttore il codice per entrare in /area-costruttore.
// Pubblica: va deployata con "Verify JWT" DISATTIVATO (la chiama chi non è ancora entrato).
// Secrets già presenti: BREVO_SMTP_USER / BREVO_SMTP_PASS. Tabelle: migrazione area_costruttore_cantieri.
//
// Risponde sempre allo stesso modo, così nessuno può scoprire quali email sono abilitate.
// Il codice parte solo se l'email è tra gli accessi attivi di un cantiere aperto (o chiuso da non più di 30 giorni).
// Limite: un codice al minuto e cinque all'ora per email, contati nel registro del cantiere.
// Body: { email: string }

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const corpoEmail = (codice: string) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F4F2EB;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px"><img src="https://www.fondocasahub.com/images/logo-hub-development.png" width="150" alt="HUB Development" style="display:block;width:150px;height:auto;border:0"></td></tr>
<tr><td style="padding:24px 22px;font-size:15px;line-height:1.55">
<p style="margin:0 0 12px">Buongiorno,<br>ecco il codice per entrare nell'area del tuo cantiere:</p>
<p style="margin:18px 0;text-align:center;font-size:32px;font-weight:bold;letter-spacing:6px">${esc(codice)}</p>
<p style="margin:0">Scrivilo nella pagina da cui l'hai chiesto. Vale una sola volta e per poco tempo. Non darlo a nessuno: noi non te lo chiederemo mai. Se non l'hai chiesto tu, ignora questa email.</p>
<p style="margin:14px 0 0;font-size:13px;color:#55607A">Come usiamo i tuoi dati: <a href="https://www.fondocasahub.com/area-costruttore?informativa" style="color:#0A1628">informativa privacy</a>.</p>
</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · 081 18653202</td></tr>
</table></div>`;

async function manda(email: string) {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: accessi, error } = await db.from("cantiere_accessi")
    .select("id, cantiere_id, cantieri(fine_incarico)").eq("email", email).eq("attivo", true);
  if (error) throw error;
  const limite = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  // deno-lint-ignore no-explicit-any
  const accesso = (accessi ?? []).find((a: any) => !a.cantieri?.fine_incarico || a.cantieri.fine_incarico >= limite);
  if (!accesso) return;

  const ids = accessi!.map((a) => `accesso ${a.id}`);
  const { data: recenti, error: errR } = await db.from("cantiere_registro").select("quando")
    .eq("azione", "codice").in("dettaglio", ids).gte("quando", new Date(Date.now() - 3600000).toISOString());
  if (errR) throw errR;
  if (recenti!.length >= 5 || recenti!.some((r) => Date.now() - Date.parse(r.quando) < 60000)) return;
  const { error: errI } = await db.from("cantiere_registro")
    .insert({ cantiere_id: accesso.cantiere_id, azione: "codice", dettaglio: `accesso ${accesso.id}` });
  if (errI) throw errI;

  // Primo ingresso: si crea l'accesso. Se esiste già, l'errore è atteso e si va avanti.
  const { error: errC } = await db.auth.admin.createUser({ email, email_confirm: true });
  if (errC && !/already|registered|exists/i.test(errC.message)) throw errC;
  const { data: link, error: errL } = await db.auth.admin.generateLink({ type: "magiclink", email });
  if (errL) throw errL;
  await mandaEmail([email], "Il tuo codice per entrare nell'area del cantiere", corpoEmail(link.properties.email_otp), "HUB Development <info@fondocasahub.com>");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { email } = await req.json().catch(() => ({}));
  const pulita = String(email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(pulita) || pulita.length > 200) return risposta({ errore: "Email non valida" }, 400);
  // In secondo piano: anche il tempo di risposta è uguale per tutti.
  // @ts-ignore EdgeRuntime esiste solo su Supabase
  EdgeRuntime.waitUntil(manda(pulita).catch((e) => console.error("codice-cantiere", e?.message ?? e)));
  return risposta({ ok: true });
});
