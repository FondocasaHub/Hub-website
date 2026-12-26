// Edge Function "make-sorveglianza" — avviso quando uno scenario Make si spegne (richiesta di Nicola del 20/12/2026).
// Ogni 15 minuti (pg_cron "make-sorveglianza-15m") legge lo stato degli scenari del team Make 1713907 con l'API di Make
// e lo confronta con l'ultimo stato salvato in public.make_sorveglianza. Manda un'email allo Store Manager
// (info@fondocasahub.com in copia) SOLO quando qualcosa cambia:
//   - uno scenario attivo si spegne (anche per errori ripetuti: è il caso del 6-9/12/2026);
//   - uno scenario diventa non valido;
//   - uno scenario inizia ad avere richieste in coda (esecuzioni incomplete);
//   - e, nella stessa email, quando uno torna a posto.
// Al primo giro salva solo la fotografia, senza email. Non modifica niente in Make.
//
// Chiamate:
//   { "azione": "controlla" }  dal cron.
//   { "azione": "prova" }      legge lo stato e manda l'elenco SOLO a info@fondocasahub.com, senza salvare nulla.
// Secret: MAKE_API_TOKEN (token API di Make, scope scenarios:read, creato da Nicola: non è scritto in nessun file).
// Senza il secret la funzione non fa niente e lo dice. BREVO_SMTP_USER / BREVO_SMTP_PASS già presenti.
// Pubblicata in Supabase il 20/12/2026 (versione 1), con _shared/email.ts.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, mandaEmail } from "../_shared/email.ts";

const TEAM = 1713907;
const API = "https://eu1.make.com/api/v2";
const CONOSCENZA = "info@fondocasahub.com";
const LINK = (id: number) => `https://eu1.make.com/${TEAM}/scenarios/${id}/edit`;

const risposta = (c: unknown, status = 200) =>
  new Response(JSON.stringify(c), { status, headers: { "Content-Type": "application/json" } });

type Stato = { scenario_id: number; nome: string; attivo: boolean; invalido: boolean; coda: number; cambiato_il?: string };

async function leggiScenari(token: string): Promise<Stato[]> {
  const tutti: Stato[] = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const r = await fetch(`${API}/scenarios?teamId=${TEAM}&pg[limit]=100&pg[offset]=${offset}`, {
      headers: { Authorization: `Token ${token}` },
    });
    if (!r.ok) throw new Error(`API Make ${r.status}: ${(await r.text()).slice(0, 200)}`);
    // deno-lint-ignore no-explicit-any
    const j: any = await r.json();
    // deno-lint-ignore no-explicit-any
    const pagina = (j.scenarios ?? []).map((s: any) => ({
      scenario_id: Number(s.id), nome: String(s.name ?? s.id), attivo: Boolean(s.isActive),
      invalido: Boolean(s.isinvalid), coda: Number(s.dlqCount ?? 0) || 0,
    }));
    tutti.push(...pagina);
    if (pagina.length < 100) break;
  }
  return tutti;
}

function html(righe: { s: Stato; cosa: string; grave: boolean }[], prova = false) {
  const voci = righe.map(({ s, cosa, grave }) =>
    `<tr><td style="padding:8px 10px;border-bottom:1px solid #E6DFD2;color:${grave ? "#B42318" : "#1E7B34"};font-weight:bold">${esc(cosa)}</td>` +
    `<td style="padding:8px 10px;border-bottom:1px solid #E6DFD2"><a href="${LINK(s.scenario_id)}" style="color:#0A1628">${esc(s.nome)}</a></td></tr>`).join("");
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFDF9;border-radius:10px;overflow:hidden">
<tr><td style="background:#0A1628;padding:16px 20px;color:#FCFDFD;font-size:18px;font-weight:bold">${prova ? "[PROVA] " : ""}Avviso scenari Make</td></tr>
<tr><td style="padding:16px 20px 8px;font-size:14px;line-height:1.5">${prova ? "Prova della sorveglianza: questo è lo stato attuale degli scenari, nessun avviso vero." : "Uno o più scenari Make hanno cambiato stato. Finché uno scenario dei moduli è spento, le richieste del sito non arrivano a nessuno."}</td></tr>
<tr><td style="padding:0 20px 12px"><table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:14px">${voci}</table></td></tr>
<tr><td style="padding:4px 20px 18px;font-size:12px;color:#5B6577">Controllo automatico ogni 15 minuti (funzione make-sorveglianza). Se lo hai spento tu di proposito, ignora questa email. Per riattivarlo: apri lo scenario in Make, controlla l'errore nella cronologia e riaccendilo.</td></tr>
</table></div>`;
}

// Moduli del sito che Make non ha ricevuto (moduli_tentativi, esito errore_make): il cliente ha visto l'errore,
// ma i suoi dati ci sono. Una sola email allo store con i recapiti da richiamare (27/12/2026).
async function avvisaModuliFalliti() {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await db.from("moduli_tentativi")
    .select("id, creato_il, pagina, categoria, cliente_nome, cliente_telefono, cliente_email, zona, messaggio")
    .eq("esito", "errore_make").is("avvisato_il", null).order("id").limit(50);
  if (error) throw error;
  if (!data?.length) return;
  const td = "padding:6px 8px;border-bottom:1px solid #E6DFD2;font-size:13px;vertical-align:top";
  const righe = data.map((r) => `<tr><td style="${td}">${esc(new Date(r.creato_il).toLocaleString("it-IT", { timeZone: "Europe/Rome" }))}<br>${esc(r.categoria ?? r.pagina)}</td>`
    + `<td style="${td}"><b>${esc(r.cliente_nome)}</b><br>${esc(r.cliente_telefono)}<br>${esc(r.cliente_email)}</td><td style="${td}">${esc(r.zona)}<br>${esc(r.messaggio)}</td></tr>`).join("");
  await mandaEmail(["na.vomero@fondocasa.it", CONOSCENZA], `Da richiamare: ${data.length === 1 ? "una richiesta del sito non è entrata" : `${data.length} richieste del sito non sono entrate`} nelle automazioni`,
    `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;max-width:700px"><p style="font-size:18px;font-weight:bold;color:#0A1628">Richieste del sito da richiamare a mano</p>
<p>L'automazione non ha risposto: il cliente ha visto un errore e la richiesta non è nel registro dei lead. Se ha riprovato, potresti trovarlo già lì.</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2">${righe}</table></div>`, "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
  await db.from("moduli_tentativi").update({ avvisato_il: new Date().toISOString() }).in("id", data.map((r) => r.id));
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "controlla") return risposta({ errore: "Azione non valida" }, 400);
    if (!prova) await avvisaModuliFalliti().catch((e) => console.error("moduli non inviati:", String(e?.message ?? e).slice(0, 300)));
    const token = Deno.env.get("MAKE_API_TOKEN");
    if (!token) return risposta({ ok: true, saltato: "manca il secret MAKE_API_TOKEN" });

    const ora = await leggiScenari(token);
    if (prova) {
      const righe = ora.map((s) => ({ s, grave: !s.attivo || s.invalido || s.coda > 0,
        cosa: s.invalido ? "non valido" : !s.attivo ? "spento" : s.coda > 0 ? `${s.coda} in coda` : "attivo" }));
      await mandaEmail([CONOSCENZA], "[PROVA] Sorveglianza scenari Make", html(righe, true), "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
      return risposta({ ok: true, prova: true, scenari: righe.map((r) => `${r.s.nome}: ${r.cosa}`) });
    }

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: prima, error: e0 } = await db.from("make_sorveglianza").select("*");
    if (e0) throw e0;
    const prec = new Map((prima ?? []).map((p: Stato) => [Number(p.scenario_id), p]));
    const primoGiro = prec.size === 0;

    const eventi: { s: Stato; cosa: string; grave: boolean }[] = [];
    for (const s of ora) {
      const p = prec.get(s.scenario_id);
      if (!p) continue; // scenario nuovo: si registra e basta
      if (p.attivo && !s.attivo) eventi.push({ s, cosa: "si è spento", grave: true });
      if (!p.invalido && s.invalido) eventi.push({ s, cosa: "è diventato non valido", grave: true });
      if (p.coda === 0 && s.coda > 0) eventi.push({ s, cosa: `ha ${s.coda} richieste in coda`, grave: true });
      if (!p.attivo && s.attivo) eventi.push({ s, cosa: "è di nuovo attivo", grave: false });
      if (p.coda > 0 && s.coda === 0) eventi.push({ s, cosa: "non ha più richieste in coda", grave: false });
    }

    const adesso = new Date().toISOString();
    const righe = ora.map((s) => {
      const p = prec.get(s.scenario_id);
      const cambiato = !p || p.attivo !== s.attivo || p.invalido !== s.invalido || (p.coda > 0) !== (s.coda > 0);
      // cambiato_il va scritto in tutte le righe: se manca solo in alcune, il salvataggio in blocco lo mette a null,
      // la colonna è obbligatoria e il giro fallisce prima dell'avviso (successo dal 20 al 25/12/2026).
      return { ...s, visto_il: adesso, cambiato_il: cambiato ? adesso : p!.cambiato_il };
    });
    const { error: e1 } = await db.from("make_sorveglianza").upsert(righe, { onConflict: "scenario_id" });
    if (e1) throw e1;

    let inviata = false;
    if (eventi.some((e) => e.grave) || eventi.length) {
      const { data: sm } = await db.from("profiles").select("email").eq("livello", "store_manager").eq("attivo", true);
      const dest = [...(sm ?? []).map((x) => x.email).filter((x: string) => x?.includes("@")), CONOSCENZA];
      const gravi = eventi.filter((e) => e.grave).length;
      const oggetto = gravi ? `Avviso Make: ${gravi === 1 ? `"${eventi.find((e) => e.grave)!.s.nome}" ${eventi.find((e) => e.grave)!.cosa}` : `${gravi} scenari da controllare`}` : "Make: scenari di nuovo a posto";
      await mandaEmail(dest, oggetto, html(eventi), "FondoCasa Hub - Area Agenti <info@fondocasahub.com>");
      inviata = true;
    }
    return risposta({ ok: true, primoGiro, scenari: ora.length, eventi: eventi.map((e) => `${e.s.nome}: ${e.cosa}`), email: inviata });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
