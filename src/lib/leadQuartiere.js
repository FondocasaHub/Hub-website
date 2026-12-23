// Invio del modulo "Richiedi valutazione" delle landing di quartiere.
//
// Passa sempre dal nostro /api/lead-valutazione (stesso dominio del sito, quindi
// nessun problema di CORS) invece che dal browser dritto al webhook Make: così
// sappiamo con certezza se l'invio è davvero riuscito, e ogni tentativo resta
// comunque in Supabase (tabella moduli_tentativi) anche quando Make fallisce.
//
// Il campo trappola (bot quasi certo) blocca davvero l'invio a Make/Brevo, ma lo
// decide il server: qui lo segnaliamo soltanto. Il tempo minimo dall'apertura
// pagina non blocca più nulla, è solo un dato di controllo (vedi utils/antispam).
import { trappolaCompilata, invioTroppoVeloce } from "../utils/antispam";

export async function inviaRichiestaQuartiere(payload) {
  const botConfermato = trappolaCompilata();
  const sospettoBot = botConfermato || invioTroppoVeloce();
  try {
    const r = await fetch("/api/lead-valutazione", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, sospetto_bot: sospettoBot, bot_confermato: botConfermato }),
    });
    if (!r.ok) return { ok: false };
    const dati = await r.json().catch(() => ({}));
    return { ok: dati.ok !== false };
  } catch {
    return { ok: false };
  }
}
