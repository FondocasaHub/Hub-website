// Edge Function "notifica-sondaggio" (28/12/2026)
// Ogni 15 minuti (pg_cron "notifica-sondaggio-15m"), dalle 8 alle 20 di Roma, avvisa chi deve richiamare un cliente:
// il Team Manager del consulente, con lo store e lo Store Manager in copia; se il giudizio riguarda un Team Manager, solo lo Store Manager.
// I destinatari li decidono customer_care_avvisi e copia() in testo.ts. Nell'email non ci sono voti o risposte: si leggono in Sondaggi clienti.
// Va pubblicata con "Verify JWT" DISATTIVATO. Chiamata: { "azione": "controlla" }.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { avviso, copia, inOrario, type Riga } from "./testo.ts";
import { invia } from "../_shared/email.ts";

const risposta = (c: unknown, status = 200) =>
  new Response(JSON.stringify(c), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  try {
    const { azione } = await req.json().catch(() => ({}));
    if (azione !== "controlla") return risposta({ errore: "Azione non valida" }, 400);
    if (!inOrario(new Date())) return risposta({ ok: true, fuori_orario: true });
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.rpc("customer_care_avvisi");
    if (error) throw error;
    let inviati = 0;
    for (const r of (data ?? []) as Riga[]) {
      // Chiama il Team Manager. In copia lo store e lo Store Manager; se il giudizio riguarda un responsabile, o manca il consulente, solo lo Store Manager.
      const a = r.team_manager ?? r.store_manager;
      if (!a) continue;
      const { data: s, error: es } = await db.from("sondaggi").select("user_id").eq("id", r.id).single();
      if (es) throw es;
      const { data: c, error: ec } = s.user_id ? await db.from("profiles").select("ruolo").eq("id", s.user_id).maybeSingle() : { data: null, error: null };
      if (ec) throw ec;
      const cc = copia(r, c?.ruolo);
      // Si segna prima di mandare: meglio un avviso in meno che lo stesso avviso ogni 15 minuti.
      const { data: preso, error: e } = await db.from("sondaggi").update({ avvisato_il: new Date().toISOString() }).eq("id", r.id).is("avvisato_il", null).select("id");
      if (e) throw e;
      if (!preso?.length) continue;
      const { oggetto, html } = avviso(r, cc.length > 0);
      try {
        await invia({ from: "FondoCasa Hub - Area Agenti <info@fondocasahub.com>", to: a, cc, subject: oggetto, html });
        inviati++;
      } catch (err) {
        await db.from("sondaggi").update({ avvisato_il: null }).eq("id", r.id);
        throw err;
      }
    }
    return risposta({ ok: true, inviati });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
