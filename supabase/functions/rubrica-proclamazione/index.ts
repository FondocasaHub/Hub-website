// Edge Function "rubrica-proclamazione" — Rubrica HUB 24 "La rubrica di [Nome Cognome]" (Regolamento 2027).
// Il 1° del mese alle 9 di Roma proclama il collaboratore più disciplinato del mese appena chiuso
// (funzione SQL rubrica_proclama, supabase/area-agenti-rubrica-hub24.sql) e manda l'email di avviso:
//   al vincitore, al suo Team Manager di riferimento e allo Store Manager (info@fondocasahub.com per conoscenza).
// Pubblica anche un avviso in Area Agenti (tabella avvisi) per tutti i collaboratori e, dal 17/12/2026, manda a tutti l'email di avviso.
//
// Chiamate:
//   { "azione": "proclama" }                  dal cron: parte solo se a Roma è il giorno 1 e sono le 9.
//   { "azione": "prova", "mese": "AAAA-MM" }  calcola il vincitore SENZA salvare nulla e manda l'email solo a
//                                             info@fondocasahub.com con i destinatari veri in cima.
// Secrets già presenti: BREVO_SMTP_USER / BREVO_SMTP_PASS; SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY automatici.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, invia } from "../_shared/email.ts";

const CONOSCENZA = "info@fondocasahub.com";
const MITTENTE = "FondoCasa Hub - Area Agenti <info@fondocasahub.com>";
const PAGINA = "https://www.fondocasahub.com/area-agenti/giornata";
const ORA = 9;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (c: unknown, status = 200) =>
  new Response(JSON.stringify(c), { status, headers: { ...cors, "Content-Type": "application/json" } });

function adessoRoma() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { anno: Number(p.year), mese: Number(p.month), giorno: Number(p.day), ora: Number(p.hour) };
}
const nomeMese = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" });
const num = (v: unknown) => (v === null || v === undefined ? "—" : Number(v).toLocaleString("it-IT", { maximumFractionDigits: 1 }));
const ETICHETTA_RUOLO: Record<string, string> = { listing: "Listing Agent", buyer: "Buyer Agent", credito: "Consulente del credito" };

// deno-lint-ignore no-explicit-any
function email(p: { mese: string; vincitore: any; punteggio: number | null; destinatario: string; avvisoProva?: string }) {
  const { mese, vincitore: v } = p;
  const titolo = v ? `La rubrica di ${esc(v.nome)}` : "Nessun vincitore questo mese";
  const intro = v
    ? `<strong>${esc(v.nome)}</strong> (${esc(ETICHETTA_RUOLO[v.ruolo_rubrica] ?? v.ruolo_rubrica)} · ${esc(v.team ?? "")}) è il collaboratore più disciplinato dell'Hub di <strong>${esc(nomeMese(mese))}</strong> con <strong>${num(p.punteggio)} punti su 100</strong>.`
    : `Per ${esc(nomeMese(mese))} nessun collaboratore ha tutti i requisiti del regolamento (art. 3): la rubrica del mese non viene assegnata.`;
  const voci = v ? [
    ["CRM Vendilo", v.p_crm, 20], ["La mia giornata", v.p_giornata, 20], ["Contatti giornalieri", v.p_contatti, 20],
    ["Produttività di ruolo", v.p_ruolo, 25], ["Rating agente", v.p_rating, 15],
  ].map(([k, punti, max]) => `<tr><td style="padding:7px 10px;border-bottom:1px solid #E6DFD2">${k}</td><td style="padding:7px 10px;border-bottom:1px solid #E6DFD2;text-align:right;font-weight:bold">${punti === null || punti === undefined ? "non conta" : num(punti)}</td><td style="padding:7px 10px;border-bottom:1px solid #E6DFD2;text-align:right">${max}</td></tr>`).join("") : "";
  const tabella = v ? `<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:14px">
<tr style="background:#0A1628;color:#FCFDFD"><th align="left" style="padding:8px 10px">Voce</th><th align="right" style="padding:8px 10px">Punti</th><th align="right" style="padding:8px 10px">Su</th></tr>${voci}</table>` : "";
  const passi = v ? `<p style="margin:14px 0 6px;font-weight:bold;color:#0A1628">I prossimi passi</p>
<ol style="margin:0 0 0 18px;padding:0;font-size:14px;line-height:1.55">
<li>Entro 24 ore il Team Manager o lo Store Manager possono annullare la proclamazione solo per anomalie nei dati.</li>
<li>Entro 2 giorni il vincitore consegna foto professionale e articolo (1.500–2.500 battute) su un tema del suo ruolo: può farsi aiutare da Chirone.</li>
<li>La rubrica esce nel primo numero utile di HUB 24 del mese e viene rilanciata sui social. Nel box "Il mio mese in numeri" solo indicatori di attività, mai provvigioni o fatturato.</li></ol>` : "";
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFDF9;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 4px;color:#C9A84C;font-size:12px;letter-spacing:2px;font-weight:bold">HUB 24 · RUBRICA DEL MESE</td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 18px;color:#FCFDFD;font-size:20px;font-weight:bold">${titolo}</td></tr>
${p.avvisoProva ? `<tr><td style="padding:12px 20px;background:#FFF4D6;font-size:13px">${p.avvisoProva}</td></tr>` : ""}
<tr><td style="padding:16px 20px 10px;font-size:15px;line-height:1.5">Ciao ${esc(p.destinatario)},<br>${intro}</td></tr>
<tr><td style="padding:0 20px 8px">${tabella}${passi}</td></tr>
<tr><td style="padding:10px 20px 18px;font-size:13px;line-height:1.5;color:#5B6577">Punteggio calcolato in automatico dall'Area Agenti secondo il Regolamento 2027 della rubrica HUB 24.<br><a href="${PAGINA}" style="color:#B08A2E;font-weight:bold">Apri "La mia giornata"</a> per vedere il dettaglio.</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · Email automatica dall'Area Agenti.</td></tr>
</table></div>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const prova = body.azione === "prova";
    if (!prova && body.azione !== "proclama") return risposta({ errore: "Azione non valida" }, 400);
    const ora = adessoRoma();
    if (!prova && !(ora.giorno === 1 && ora.ora === ORA)) return risposta({ ok: true, saltato: `a Roma è il ${ora.giorno}, ore ${ora.ora}` });

    // Mese da proclamare: quello appena chiuso (o quello indicato nella prova).
    let mese: string;
    if (prova && /^\d{4}-\d{2}$/.test(body.mese ?? "")) mese = `${body.mese}-01`;
    else {
      const d = new Date(Date.UTC(ora.anno, ora.mese - 2, 1));
      mese = d.toISOString().slice(0, 10);
    }

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: imp } = await db.from("rubrica_impostazioni").select("attiva_dal").eq("id", 1).maybeSingle();
    if (!prova && imp?.attiva_dal && mese < imp.attiva_dal) return risposta({ ok: true, saltato: `regolamento attivo dal ${imp.attiva_dal}` });

    // Proclamazione: nella prova si calcola senza salvare (classifica con la visibilità dello Store Manager).
    // deno-lint-ignore no-explicit-any
    let proc: any;
    if (prova) {
      const { data: sm } = await db.from("profiles").select("id").eq("livello", "store_manager").eq("attivo", true).maybeSingle();
      const { data: cl, error } = await db.rpc("rubrica_classifica_come", { p_mese: mese, p_utente: sm?.id });
      if (error) throw error;
      const { data: prec } = await db.from("rubrica_proclamazioni").select("vincitore, annullata_il")
        .eq("mese", new Date(Date.UTC(Number(mese.slice(0, 4)), Number(mese.slice(5, 7)) - 2, 1)).toISOString().slice(0, 10)).maybeSingle();
      // deno-lint-ignore no-explicit-any
      const v = (cl ?? []).find((c: any) => c.ammesso && (!prec || prec.annullata_il || c.user_id !== prec.vincitore));
      proc = { mese, vincitore: v?.user_id ?? null, punteggio: v?.totale ?? null, classifica: cl ?? [], email_inviata_il: null };
    } else {
      const { data, error } = await db.rpc("rubrica_proclama", { p_mese: mese });
      if (error) throw error;
      proc = data;
      if (proc.email_inviata_il) return risposta({ ok: true, gia_inviata: proc.email_inviata_il });
    }

    const { data: profili, error: e1 } = await db.from("profiles").select("id, nome, email, ruolo, team, livello, attivo").eq("attivo", true);
    if (e1) throw e1;
    const storeManager = (profili ?? []).find((p) => p.livello === "store_manager");
    // deno-lint-ignore no-explicit-any
    const vincitore = (proc.classifica ?? []).find((c: any) => c.user_id === proc.vincitore) ?? null;
    const profiloV = (profili ?? []).find((p) => p.id === proc.vincitore);
    const teamManager = profiloV ? (profili ?? []).find((m) => m.ruolo === "manager" && m.team && m.team === profiloV.team && m.id !== profiloV.id) : null;

    const destinatari = [profiloV, teamManager, storeManager].filter((x, i, a) => x?.email && a.findIndex((y) => y?.email === x.email) === i);
    const esiti: unknown[] = [];
    for (const d of destinatari) {
      const oggetto = vincitore
        ? `La rubrica di ${vincitore.nome} - collaboratore più disciplinato di ${nomeMese(mese)}`
        : `Rubrica HUB 24 di ${nomeMese(mese)}: nessun vincitore`;
      const html = email({
        mese, vincitore, punteggio: proc.punteggio, destinatario: (d!.nome || "").split(" ")[0] || "collega",
        avvisoProva: prova ? `<strong>PROVA</strong> – nell'invio vero questa email andrebbe a: ${esc(d!.email)}. Nessuna proclamazione è stata salvata.` : undefined,
      });
      try {
        await invia({ from: MITTENTE, to: prova ? [CONOSCENZA] : [d!.email], cc: prova ? undefined : [CONOSCENZA],
          replyTo: storeManager?.email ?? CONOSCENZA, subject: (prova ? "[PROVA] " : "") + oggetto, html });
        esiti.push({ a: d!.email, ok: true });
      } catch (e) {
        esiti.push({ a: d!.email, ok: false, errore: String((e as Error)?.message ?? e).slice(0, 300) });
      }
      if (prova) break; // nella prova basta un esempio
    }
    // Nessun vincitore: avvisa comunque lo Store Manager.
    if (!destinatari.length && storeManager?.email && !prova) {
      try {
        await invia({ from: MITTENTE, to: [storeManager.email], cc: [CONOSCENZA], subject: `Rubrica HUB 24 di ${nomeMese(mese)}: nessun vincitore`,
          html: email({ mese, vincitore: null, punteggio: null, destinatario: (storeManager.nome || "").split(" ")[0] }) });
        esiti.push({ a: storeManager.email, ok: true });
      } catch (e) { esiti.push({ a: storeManager.email, ok: false, errore: String(e).slice(0, 300) }); }
    }
    if (!prova) {
      // deno-lint-ignore no-explicit-any
      const ok = esiti.filter((e: any) => e.ok).length;
      await db.from("rubrica_proclamazioni").update({ email_inviata_il: new Date().toISOString(), email_esito: JSON.stringify(esiti).slice(0, 2000) }).eq("mese", mese);
      if (vincitore) {
        // Dal 17/12/2026 (deciso da Nicola): la comunicazione va a tutti i ruoli e parte sempre l'email a tutti.
        const titolo = `La rubrica di ${vincitore.nome} su HUB 24`;
        const testo = `${vincitore.nome} è il collaboratore più disciplinato di ${nomeMese(mese)} con ${num(proc.punteggio)} punti su 100 e firma la rubrica del mese su HUB 24. Complimenti! Il tuo punteggio del mese in corso è in "La mia giornata".`;
        const { data: avv } = await db.from("avvisi").insert({
          titolo, testo, ruoli: ["admin", "manager", "agente", "credito", "staff"], autore: "Area Agenti",
        }).select("id").single();
        const tutti = [...new Set((profili ?? []).map((p) => (p.email || "").trim().toLowerCase()).filter((e) => e.includes("@")))];
        if (avv && tutti.length) {
          const link = `https://www.fondocasahub.com/area-agenti/comunicazioni/${avv.id}`;
          const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#14213D;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFDF9;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">Nuova comunicazione <span style="color:#C9A84C;font-weight:normal">· Area Agenti</span></td></tr>
<tr><td style="padding:18px 20px;font-size:14px;line-height:1.55">
<p style="margin:0 0 10px">Ciao,<br>è stata pubblicata una nuova comunicazione nell'Area Agenti.</p>
<p style="margin:0 0 6px;font-size:16px;font-weight:bold">${esc(titolo)}</p>
<p style="margin:0">${esc(testo)}</p>
<p style="margin:20px 0 4px"><a href="${link}" style="display:inline-block;background:#C9A84C;color:#0A1628;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:6px">Apri nell'Area Agenti</a></p>
</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · Email automatica dall'Area Agenti: non rispondere a questo messaggio.</td></tr>
</table></div>`;
          let inviate = 0;
          for (let i = 0; i < tutti.length; i += 50) {
            const blocco = tutti.slice(i, i + 50);
            try {
              await invia({ from: MITTENTE, to: [CONOSCENZA], bcc: blocco, subject: `Nuova comunicazione: ${titolo}`, html });
              inviate += blocco.length;
            } catch (e) { esiti.push({ a: "comunicazione a tutti", ok: false, errore: String(e).slice(0, 300) }); }
          }
          if (inviate) await db.from("avvisi").update({ email_inviata_il: new Date().toISOString(), email_destinatari: inviate }).eq("id", avv.id);
        }
      }
      return risposta({ ok: true, mese, vincitore: vincitore?.nome ?? null, email_ok: ok, esiti });
    }
    return risposta({ ok: true, prova: true, mese, vincitore: vincitore?.nome ?? null, punteggio: proc.punteggio, esiti });
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
