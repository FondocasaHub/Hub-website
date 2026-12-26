// Edge Function "giro-portali" (27/12/2026, chiesto da Nicola): il Mac legge i portali dei privati in 3 fasce
// al giorno e segna qui ogni giro; se una fascia passa senza un giro riuscito parte un avviso allo Store Manager.
// Tabella: public.giri_portali. Va pubblicata con "Verify JWT" DISATTIVATO (la chiamano il Mac e pg_cron).
// Chiamate:
//   { "azione": "giro", "esito": "ok"|"errore", "letti": n, "nuovi": n, "nota": "..." }  dal Mac, a ogni giro, anche senza annunci nuovi.
//   { "azione": "controlla" }  da pg_cron, ogni ora al minuto 45: lavora solo alla fine di una fascia, nei giorni di apertura.
//   { "azione": "stato" }      ultimo giro e fascia in corso, senza inviare niente.
// Finché il Mac non ha mandato il primo giro non parte nessun avviso.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

// Ora di inizio della fascia → ora in cui si controlla (Roma)
const FASCE = [{ inizio: 8, controllo: 9 }, { inizio: 13, controllo: 14 }, { inizio: 18, controllo: 19 }];
const DESTINATARI = ["fondocasahubnigido@gmail.com", "info@fondocasahub.com"];

const risposta = (c: unknown, status = 200) =>
  new Response(JSON.stringify(c), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" } });
const numero = (v: unknown) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.max(0, Math.min(100000, Math.round(Number(v)))) : null);
const quando = (d: string) => new Date(d).toLocaleString("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

function roma() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { giorno: `${p.year}-${p.month}-${p.day}`, ora: Number(p.hour), minuti: Number(p.minute) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return risposta({ ok: true });
  try {
    const body = JSON.parse((await req.text()) || "{}");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (body.azione === "giro") {
      const { error } = await db.from("giri_portali").insert({
        esito: body.esito === "ok" ? "ok" : "errore", letti: numero(body.letti), nuovi: numero(body.nuovi),
        nota: String(body.nota ?? "").slice(0, 200) || null,
      });
      if (error) throw error;
      return risposta({ ok: true });
    }

    const { data: ultimi, error } = await db.from("giri_portali").select("creato_il, esito, nota").order("id", { ascending: false }).limit(20);
    if (error) throw error;
    const ultimoOk = ultimi?.find((g) => g.esito === "ok");
    const adesso = roma();
    const fascia = FASCE.find((f) => f.controllo === adesso.ora);
    if (body.azione === "stato") return risposta({ ok: true, adesso, ultimo: ultimi?.[0] ?? null, ultimoRiuscito: ultimoOk?.creato_il ?? null, fascia: fascia ?? null });
    if (body.azione !== "controlla") return risposta({ errore: "Azione non valida" }, 400);
    if (!fascia) return risposta({ ok: true, saltato: "fuori fascia" });
    if (!ultimi?.length) return risposta({ ok: true, saltato: "il Mac non ha ancora mandato nessun giro" });
    const { data: chiuso, error: e1 } = await db.rpc("giorno_chiuso", { p_giorno: adesso.giorno });
    if (e1) throw e1;
    if (chiuso) return risposta({ ok: true, saltato: "store chiuso" });

    // Inizio della fascia: tanti minuti fa quanti ne sono passati dalle ore «inizio»
    const inizio = Date.now() - ((adesso.ora - fascia.inizio) * 60 + adesso.minuti) * 60e3;
    if (ultimoOk && new Date(ultimoOk.creato_il).getTime() >= inizio) return risposta({ ok: true, avviso: false });

    const fallito = ultimi.find((g) => g.esito === "errore" && new Date(g.creato_il).getTime() >= inizio);
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": Deno.env.get("BREVO_API_KEY") ?? "", "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "FondoCasa Hub - Area Agenti", email: "info@fondocasahub.com" },
        to: DESTINATARI.map((email) => ({ email })),
        subject: `Privati dai portali: controllo delle ${fascia.inizio} non fatto`,
        htmlContent: `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;font-size:15px;line-height:1.5;max-width:600px">
<p style="font-size:18px;font-weight:bold;color:#0A1628">Il controllo dei privati delle ${fascia.inizio}:00 non è riuscito</p>
<p>${fallito ? "Il Mac ha provato ma non ha potuto leggere i portali." : "Dal Mac non è arrivato nessun segnale."} Ultimo controllo riuscito: ${ultimoOk ? quando(ultimoOk.creato_il) : "nessuno finora"}.</p>
<p>Cosa controllare: Mac acceso e collegato a internet, app Claude aperta, Chrome aperto con l'accesso a ImmobiliarePro. Poi avvia a mano l'attività «Privati ImmobiliarePro → agenti».</p>
<p style="font-size:12px;color:#5B6577">Avviso automatico, al massimo uno per fascia, solo nei giorni di apertura.</p></div>`,
      }),
    });
    if (!r.ok) throw new Error(`Brevo ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return risposta({ ok: true, avviso: true });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
