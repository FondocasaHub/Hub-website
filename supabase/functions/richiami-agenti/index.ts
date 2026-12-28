// Edge Function "richiami-agenti" (29/12/2026): Roberto avvisa ogni agente dei dati mancanti, con scadenza e solleciti.
// Una email al giorno a testa, alle 10 di Roma nei giorni lavorativi. Tabelle e regole: supabase/area-agenti-richiami.sql.
// Va pubblicata con "Verify JWT" DISATTIVATO. { "azione": "invia" } dal cron; { "azione": "prova" } manda tutto SOLO a info@fondocasahub.com
// e funziona soltanto finché richiami_config.prova_fino è nel futuro.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { aRoma, posta, type Voce } from "./testo.ts";
import { invia } from "../_shared/email.ts";

const risposta = (c: unknown, status = 200) => new Response(JSON.stringify(c), { status, headers: { "Content-Type": "application/json" } });
const MITTENTE = "Roberto - FondoCasa Hub <info@fondocasahub.com>";

Deno.serve(async (req) => {
  try {
    const { azione } = await req.json().catch(() => ({}));
    if (azione !== "invia" && azione !== "prova") return risposta({ errore: "Azione non valida" }, 400);
    const prova = azione === "prova", { giorno, ora } = aRoma(new Date());
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: c, error: e0 } = await db.from("richiami_config").select("attivo,dal,prova_fino").single();
    if (e0) throw e0;
    if (prova ? !(c.prova_fino && new Date(c.prova_fino) > new Date()) : !c.attivo || ora !== 10 || giorno < c.dal) return risposta({ ok: true, niente: true });
    if (!prova) {
      const { data: lav, error } = await db.rpc("richiami_lavorativo", { g: giorno });
      if (error) throw error;
      if (!lav) return risposta({ ok: true, niente: true });
    }
    const { error: e1 } = await db.rpc("richiami_aggiorna", { oggi: giorno });
    if (e1) throw e1;
    const { data: voci, error: e2 } = await db.rpc("richiami_elenco", { oggi: giorno });
    if (e2) throw e2;
    const { data: capi, error: e3 } = await db.from("profiles").select("nome,email,team,ruolo,livello").eq("attivo", true).in("ruolo", ["manager", "admin"]);
    if (e3) throw e3;
    const nicola = capi.find((p) => p.livello === "store_manager")?.email ?? "";
    const manager = capi.filter((p) => p.ruolo === "manager" && p.team && /@fondocasa\.it$/i.test(p.email));
    let inviati = 0, errori = 0;
    for (const m of posta(voci as Voce[], manager, nicola, giorno)) {
      if (prova) {
        await invia({ from: MITTENTE, to: "info@fondocasahub.com", subject: `PROVA · ${m.oggetto}`, html: m.html });
        inviati++;
        continue;
      }
      // Si segna prima di mandare: niente doppioni se la funzione riparte.
      const { data: preso, error } = await db.from("richiami_invii").upsert({ giorno, destinatario: m.chiave }, { onConflict: "giorno,destinatario", ignoreDuplicates: true }).select("destinatario");
      if (error) throw error;
      if (!preso?.length) continue;
      let ok = true;
      try { await invia({ from: MITTENTE, to: m.a, cc: m.cc, subject: m.oggetto, html: m.html }); inviati++; }
      catch (err) { ok = false; errori++; console.error((err as Error)?.message); }
      await db.from("richiami_invii").update({ esito: ok ? "inviato" : "errore" }).eq("giorno", giorno).eq("destinatario", m.chiave);
      if (ok && m.ids.length) await db.rpc("richiami_avvisati", { p_ids: m.ids, oggi: giorno });
    }
    return risposta({ ok: !errori, inviati, errori }, errori ? 500 : 200);
  } catch (e) {
    console.error(e);
    return risposta({ errore: "Invio non riuscito" }, 500);
  }
});
