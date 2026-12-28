// Edge Function "notifica-sondaggio" (28/12/2026) — NON ANCORA PUBBLICATA.
// Ogni 15 minuti (pg_cron "notifica-sondaggio-15m"), dalle 8 alle 20 di Roma, avvisa chi deve richiamare un cliente:
// il Team Manager del consulente e lo Store Manager; se il giudizio riguarda un Team Manager, solo lo Store Manager.
// I destinatari li decide customer_care_avvisi. Nell'email non ci sono voti o risposte: si leggono in Sondaggi clienti.
// Va pubblicata con "Verify JWT" DISATTIVATO. Chiamata: { "azione": "controlla" }.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { avviso, inOrario, type Riga } from "./testo.ts";
import { mandaEmail } from "../_shared/email.ts";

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
      const dest = [r.team_manager, r.store_manager].filter((x): x is string => !!x);
      if (!dest.length) continue;
      // Si segna prima di mandare: meglio un avviso in meno che lo stesso avviso ogni 15 minuti.
      const { data: preso, error: e } = await db.from("sondaggi").update({ avvisato_il: new Date().toISOString() }).eq("id", r.id).is("avvisato_il", null).select("id");
      if (e) throw e;
      if (!preso?.length) continue;
      const { oggetto, html } = avviso(r);
      try {
        await mandaEmail(dest, oggetto, html, "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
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
