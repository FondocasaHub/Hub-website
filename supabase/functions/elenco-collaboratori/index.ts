// Edge Function "elenco-collaboratori"
// Elenco dei collaboratori attivi dell'Area Agenti, per gli automatismi fuori dall'Area (survey trimestrali
// su Google Apps Script): chi entra o esce dall'Area Agenti entra o esce da sé anche da lì.
// Protetta da chiave: header "x-chiave" uguale al secret ELENCO_CHIAVE (impostato in Supabase → Edge Functions → Secrets).
// Stesse regole del riepilogo serale (riepilogo-giornata): ricevono agenti e manager attivi con un team, escluso lo
// Store Manager; manager di riferimento = Team Manager attivo del team, altrimenti (o per il TM stesso) lo Store Manager.
// Risposta: { direzione: { nome, email }, collaboratori: [{ nome, email, team, livello, manager: { nome, email } }] }

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const chiave = Deno.env.get("ELENCO_CHIAVE");
  if (!chiave || req.headers.get("x-chiave") !== chiave) return risposta({ errore: "Non autorizzato" }, 401);
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: profili, error } = await db.from("profiles").select("id, nome, email, ruolo, team, livello").eq("attivo", true);
    if (error) throw error;
    const persona = (p: any) => ({ nome: p.nome || p.email, email: p.email });
    const sm = (profili ?? []).find((p) => p.livello === "store_manager");
    const managerDi = (p: any) => {
      const tm = (profili ?? []).find((m) => m.ruolo === "manager" && m.team && m.team === p.team && m.id !== p.id);
      return tm ?? (sm && sm.id !== p.id ? sm : null);
    };
    const collaboratori = (profili ?? [])
      .filter((p) => ["agente", "manager"].includes(p.ruolo) && p.team && p.livello !== "store_manager" && p.email)
      .sort((a, b) => (a.team || "").localeCompare(b.team || "") || (a.nome || "").localeCompare(b.nome || ""))
      .map((p) => ({ ...persona(p), team: p.team, livello: p.livello, manager: managerDi(p) ? persona(managerDi(p)) : (sm ? persona(sm) : null) }));
    return risposta({ direzione: sm ? persona(sm) : null, collaboratori });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
