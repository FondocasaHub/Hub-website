// Edge Function "promemoria-questionari" (28/12/2026)
// Una email al giorno, alle 9 di Roma, finché i questionari trimestrali sono aperti: solo agenti attivi con casella @fondocasa.it.
// Fuori dalle finestre di testo.ts non fa nulla. La tabella promemoria_questionari impedisce il doppio invio nello stesso giorno.
// Va pubblicata con "Verify JWT" DISATTIVATO. Chiamata: { "azione": "ricorda" }.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { aRoma, finestra, promemoria } from "./testo.ts";
import { invia } from "../_shared/email.ts";

const risposta = (c: unknown, status = 200) =>
  new Response(JSON.stringify(c), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  try {
    const { azione } = await req.json().catch(() => ({}));
    if (azione !== "ricorda") return risposta({ errore: "Azione non valida" }, 400);
    const { giorno, ora } = aRoma(new Date());
    const f = finestra(giorno);
    if (!f || ora !== 9) return risposta({ ok: true, niente: true });
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await db.from("profiles").select("id,nome,email").eq("attivo", true).eq("ruolo", "agente").ilike("email", "%@fondocasa.it");
    if (error) throw error;
    let inviati = 0, errori = 0;
    for (const p of data ?? []) {
      // Si segna prima di mandare: chi è già segnato oggi non riceve una seconda email.
      const { data: preso, error: e } = await db.from("promemoria_questionari")
        .upsert({ giorno, profilo: p.id }, { onConflict: "giorno,profilo", ignoreDuplicates: true }).select("profilo");
      if (e) throw e;
      if (!preso?.length) continue;
      const { oggetto, html } = promemoria(p.nome ?? "", giorno, f);
      try {
        await invia({ from: "FondoCasa Hub - Area Agenti <info@fondocasahub.com>", to: p.email, subject: oggetto, html });
        inviati++;
      } catch (err) {
        errori++;
        console.error((err as Error)?.message);
        await db.from("promemoria_questionari").delete().eq("giorno", giorno).eq("profilo", p.id);
      }
    }
    return risposta({ ok: !errori, inviati, errori }, errori ? 500 : 200);
  } catch (e) {
    console.error(e);
    return risposta({ errore: "Invio non riuscito" }, 500);
  }
});
