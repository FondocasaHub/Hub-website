// Edge Function "contatti" — la porta dei contatti di FC (30/11/2026, proposta Sensoria).
// Pubblica: va deployata con "Verify JWT" DISATTIVATO (la chiamano le pagine pubbliche e ManyChat).
// Tabella: supabase/contatti.sql (da eseguire prima). Spiegazione per Nico: SENSORIA.md, sezione 8.
//
// Secrets: BREVO_SMTP_USER / BREVO_SMTP_PASS (già presenti per hub24-newsletter);
//          CONTATTI_CHIAVE   chiave condivisa con ManyChat (azioni verifica, richiamami, stop, social);
//          CONTATTI_SALE     facoltativo, per l'impronta dell'IP usata nel limite di invii;
//          AVVISI_IMMOBILI   facoltativo, email in più (separate da virgola) per i contatti dei siti degli immobili;
//          WHATSAPP_AUTOMATICO="si" quando ManyChat manda il PDF da solo (allora niente email «mandate il PDF»);
//          BREVO_API_KEY     facoltativo: con STOP la persona viene messa nella lista nera delle email anche in Brevo.
//
// Azioni (POST, JSON oppure form):
//   richiedi    pagina dei regali (/vendo): nome, numero, caselle → riga in «contatti»
//   verifica    ManyChat WhatsApp, quando arriva «Ciao, mandami la lista…»: abbina il numero al modulo, risponde con il PDF [chiave]
//   richiamami  ManyChat WhatsApp, la persona risponde SÌ a «vuoi che ti chiamiamo?»: diventa da chiamare     [chiave]
//   stop        ManyChat WhatsApp, la persona scrive STOP: revoca qui, in HUB 24 (email e WhatsApp) e in Brevo [chiave]
//   sito        modulo dei siti degli immobili (al posto di FC 7 sul server di Sensoria); senza «azione» basta «immobile»
//   social      ManyChat Instagram/Facebook, parola di un immobile (al posto di FC 8)                         [chiave]
//
// La porta divide in due (Jgio, 30/11/2026):
//   marketing   = consenso WhatsApp e/o email: HUB 24, novità e proposte (l'email passa dal doppio opt-in di HUB 24);
//   da_chiamare = ha CHIESTO di essere richiamato (valutazione, modulo di un immobile, numero lasciato in chat, SÌ).
// Chi ha chiesto solo il regalo riceve il regalo e basta: niente email, WhatsApp o chiamate commerciali.
// Prove: nome o stato con «prova», "prova": "si", una pagina o un'origine fuori da fondocasahub.com, oppure un modulo
// (richiedi, sito) arrivato senza intestazione Origin, cioè non da un browser → si salva, nessun avviso e niente Make.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { esc, avvisoInterno, mandaEmail } from "../_shared/email.ts";

const SITO = "https://www.fondocasahub.com";
const NOTIFICHE = "na.vomero@fondocasa.it";
// Stessi webhook Make del sito (src/components/ContactForms.jsx): finiscono in Brevo come gli altri contatti.
const MAKE_VENDITORI = "https://hook.eu1.make.com/7fqc30vc6gfaqi4vgsi9neyrwijpxg1d";
const MAKE_ACQUIRENTI = "https://hook.eu1.make.com/lkvlgk1e2yr78s3o2nt2l24h2qbt8f56";

// I regali. Per aggiungerne uno: PDF in public/<regalo>/ e una riga qui (e la parola in ManyChat).
// messaggio = quello che la pagina scrive su WhatsApp; frase = come lo riconosce la porta se ManyChat non dice il regalo.
const REGALI: Record<string, { titolo: string; pdf: string; interessi: string[]; messaggio: string; frase: RegExp }> = {
  vendo: {
    titolo: "Vendere casa da solo a Napoli: la lista completa", pdf: `${SITO}/vendo/lista-vendere-casa-napoli.pdf`, interessi: ["vendere"],
    messaggio: "Ciao, mandami la lista per vendere casa.", frase: /mandami la lista|lista per vendere/i,
  },
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-chiave",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const testo = (v: unknown, max = 120) => String(v ?? "").trim().slice(0, max);
const vero = (v: unknown) => v === true || ["true", "si", "sì", "1", "on", "yes"].includes(String(v ?? "").toLowerCase());
const emailValida = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
// Cellulare o fisso italiano, o estero in formato +CC…; restituisce E.164 oppure "".
const normalizzaTelefono = (t: string) => {
  let n = t.replace(/[\s().\-\/]/g, "");
  if (n.startsWith("00")) n = "+" + n.slice(2);
  if (/^3\d{8,9}$/.test(n) || /^0\d{5,10}$/.test(n)) n = "+39" + n;
  return /^\+\d{8,15}$/.test(n) ? n : "";
};
const consensi = (wa: boolean, email: boolean) =>
  [wa && "WhatsApp", email && "email (da confermare)"].filter(Boolean).join(" + ") || "nessuno: niente marketing";

async function leggiCorpo(req: Request): Promise<Record<string, unknown>> {
  const t = await req.text();
  try { return JSON.parse(t); } catch { return Object.fromEntries(new URLSearchParams(t)); }
}

async function impronta(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (!ip) return null;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode((Deno.env.get("CONTATTI_SALE") ?? "fc-contatti") + ip));
  return [...new Uint8Array(d)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const chiaveOk = (req: Request, body: Record<string, unknown>) => {
  const k = Deno.env.get("CONTATTI_CHIAVE");
  return !!k && (req.headers.get("x-chiave") === k || body.chiave === k);
};

const eProva = (req: Request, body: Record<string, unknown>, azione: string) => {
  const origine = req.headers.get("origin") ?? "";
  const pagina = String(body.pagina ?? "");
  return /prova/i.test(String(body.nome ?? "")) || /prova/i.test(String(body.stato ?? "")) || vero(body.prova) ||
    (!!origine && !/(^|\.)fondocasahub\.com$/.test(origine.replace(/^https?:\/\//, ""))) ||
    (/^https?:\/\//.test(pagina) && !/^https?:\/\/(www\.)?fondocasahub\.com\//.test(pagina)) ||
    (["richiedi", "sito"].includes(azione) && !origine); // i moduli veri arrivano sempre da un browser
};

const utmDa = (b: Record<string, unknown>) => {
  const u: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (b[k]) u[k] = testo(b[k], 80);
  return Object.keys(u).length ? u : null;
};

const postaMake = (url: string, dati: Record<string, unknown>) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dati) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return risposta({ errore: "Metodo non consentito" }, 405);
  try {
    const body = await leggiCorpo(req);
    const azione = String(body.azione ?? (body.immobile || body.codice ? "sito" : ""));
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const ora = new Date().toISOString();
    const dieciMinuti = new Date(Date.now() - 10 * 60e3).toISOString();
    const prova = eProva(req, body, azione);
    const ip_hash = await impronta(req);

    // Più di 5 invii in 10 minuti dallo stesso indirizzo: fermo (solo per i moduli delle pagine).
    const troppi = async () => {
      if (!ip_hash) return false;
      const { count } = await db.from("contatti").select("id", { count: "exact", head: true })
        .eq("ip_hash", ip_hash).gte("creato_il", dieciMinuti);
      return (count ?? 0) >= 5;
    };
    // Stesso numero per la stessa cosa entro 10 minuti: è un doppione, non si lavora due volte.
    const doppione = async (campo: string, valore: string, telefono: string) => {
      const { data } = await db.from("contatti").select("id")
        .eq("telefono", telefono).eq(campo, valore).gte("creato_il", dieciMinuti)
        .order("id", { ascending: false }).limit(1).maybeSingle();
      return data;
    };

    /* ---------- pagina dei regali ---------- */
    if (azione === "richiedi") {
      if (body.sito || body["indirizzo-web"]) return risposta({ ok: true }); // campi esca: bot
      const regalo = testo(body.regalo ?? body.documento, 30).toLowerCase();
      const R = REGALI[regalo];
      if (!R) return risposta({ errore: "Regalo sconosciuto" }, 400);
      const nome = testo(body.nome, 80);
      const telefono = normalizzaTelefono(testo(body.telefono, 30));
      if (!nome || !telefono) return risposta({ errore: "Servono nome e numero WhatsApp" }, 400);
      const cWa = vero(body.consenso_whatsapp), cEmail = vero(body.consenso_email), valutazione = vero(body.valutazione);
      const email = cEmail ? testo(body.email, 200).toLowerCase() : "";
      if (cEmail && !emailValida(email)) return risposta({ errore: "Controlla l'email" }, 400);
      if (await troppi()) return risposta({ errore: "Troppi invii: riprova tra qualche minuto" }, 429);
      const gia = await doppione("regalo", regalo, telefono);
      if (gia) return risposta({ ok: true, doppione: true });
      const zona = valutazione ? testo(body.zona, 120) : "";
      const agente = testo(body.agente, 30).toLowerCase();
      const { error } = await db.from("contatti").insert({
        fonte: "regalo", canale: "sito", regalo, nome, telefono, email: email || null, zona: zona || null,
        consenso_whatsapp_il: cWa ? ora : null, consenso_email_il: cEmail ? ora : null, testo_consensi: testo(body.versione_testi, 40) || null,
        da_chiamare: valutazione, agente: agente || null, utm: utmDa(body), pagina: testo(body.pagina, 200) || null, ip_hash, prova,
      });
      if (error) throw error;
      if (!prova) {
        const lavori: Promise<unknown>[] = [];
        if (valutazione) {
          lavori.push(mandaEmail([NOTIFICHE], `Da chiamare: valutazione gratuita (regalo ${regalo.toUpperCase()})`,
            avvisoInterno("Ha chiesto di essere richiamato per una valutazione", [
              ["Nome", nome], ["Cellulare", telefono], ["Casa", zona], ["Regalo", R.titolo], ["Marketing", consensi(cWa, cEmail)],
            ], "Ha chiesto lui la chiamata: si chiama anche se non ha dato il consenso al marketing.")));
          lavori.push(postaMake(MAKE_VENDITORI, {
            categoria: "Vendi casa", origine: `regalo-${regalo}`, nome, email: email || "—", telefono, indirizzo_immobile: zona || "—",
            note: `Regalo ${regalo.toUpperCase()} · chiede la valutazione · consenso marketing: ${cWa || cEmail ? "sì" : "no"}`,
            marketing_consent: cWa || cEmail ? "Sì" : "No", budget: "—", mq: "—", _subject: "Vendi casa (regalo) – HUB Napoli",
          }));
        } else if (Deno.env.get("WHATSAPP_AUTOMATICO") !== "si") {
          lavori.push(mandaEmail([NOTIFICHE], `Regalo ${regalo.toUpperCase()}: mandare il PDF su WhatsApp`,
            avvisoInterno(`Quando ${nome} scrive su WhatsApp «${R.messaggio}» dal ${telefono}, rispondete con il PDF`, [
              ["Nome", nome], ["Cellulare", telefono], ["Marketing", consensi(cWa, cEmail)],
            ], `PDF: <a href="${R.pdf}">${esc(R.titolo)}</a>. Non è da chiamare: ha chiesto solo il regalo.`)));
        }
        if (cEmail) {
          // Doppio opt-in di HUB 24. Interessi «caldi» solo se ha chiesto la chiamata: senza, nessun avviso di richiamo.
          lavori.push(fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/hub24-newsletter`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              azione: "iscrivi", email, nome, telefono, consenso: true, consenso_offerte: true, consenso_whatsapp: cWa,
              interessi: valutazione ? R.interessi : [], agente, origine: `regalo-${regalo}`,
            }),
          }));
        }
        await Promise.allSettled(lavori);
      }
      return risposta({ ok: true, prova });
    }

    /* ---------- WhatsApp (ManyChat) ---------- */
    if (azione === "verifica" || azione === "richiamami" || azione === "stop") {
      if (!chiaveOk(req, body)) return risposta({ errore: "Non autorizzato" }, 401);
      const tel = normalizzaTelefono(testo(body.telefono, 30));

      if (azione === "stop") {
        // STOP vale per tutto il marketing di FC (revisione di Nico, 30/11): qui, in HUB 24 e, se c'è la chiave, in Brevo.
        if (!tel) return risposta({ errore: "Manca il numero" }, 400);
        const filtro = `telefono.eq.${tel},telefono_whatsapp.eq.${tel}`;
        const { data: righe } = await db.from("contatti").select("email").or(filtro);
        await db.from("contatti").update({ revocato_il: ora }).or(filtro).is("revocato_il", null); // i consensi restano come storico
        const { data: iscritti } = await db.from("hub24_iscritti").select("email").eq("telefono", tel);
        const email = [...new Set([...(righe ?? []), ...(iscritti ?? [])].map((r) => String(r.email ?? "").toLowerCase()).filter(Boolean))];
        // HUB 24: disiscrizione diretta nella tabella (la richiesta viene da WhatsApp, cioè dal numero stesso: niente
        // email di conferma, che serve solo al modulo pubblico di /hub24) e consensi WhatsApp/offerte tolti.
        const fuori = { stato: "disiscritto", disiscritto_il: ora, consenso_whatsapp_il: null, consenso_offerte_il: null };
        await db.from("hub24_iscritti").update(fuori).eq("telefono", tel);
        if (email.length) await db.from("hub24_iscritti").update(fuori).in("email", email);
        // Brevo: lista nera delle email per quel contatto (le liste e le automazioni di Brevo non gli scrivono più)
        const chiaveBrevo = Deno.env.get("BREVO_API_KEY");
        if (chiaveBrevo) await Promise.allSettled(email.map((e) => fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(e)}`, {
          method: "PUT", headers: { "Content-Type": "application/json", "api-key": chiaveBrevo }, body: JSON.stringify({ emailBlacklisted: true }),
        })));
        return risposta({ ok: true, email_disiscritte: email.length, brevo: !!chiaveBrevo });
      }

      if (azione === "richiamami") {
        if (!tel) return risposta({ errore: "Manca il numero" }, 400);
        const { data: ultimo } = await db.from("contatti").select("id, nome, regalo, zona")
          .or(`telefono.eq.${tel},telefono_whatsapp.eq.${tel}`).order("id", { ascending: false }).limit(1).maybeSingle();
        if (ultimo) await db.from("contatti").update({ da_chiamare: true }).eq("id", ultimo.id);
        else await db.from("contatti").insert({ fonte: "whatsapp", canale: "whatsapp", nome: testo(body.nome, 80) || null, telefono_whatsapp: tel, whatsapp_verificato_il: ora, da_chiamare: true, prova });
        if (!prova) await mandaEmail([NOTIFICHE], "Da chiamare: ha risposto SÌ su WhatsApp",
          avvisoInterno("Ha chiesto di essere richiamato (risposta SÌ su WhatsApp)", [
            ["Nome", ultimo?.nome ?? testo(body.nome, 80)], ["Cellulare", tel], ["Regalo", ultimo?.regalo], ["Casa", ultimo?.zona],
          ]));
        return risposta({ ok: true });
      }

      // verifica: arriva «Ciao, mandami la lista…» → si abbina al modulo SOLO dal numero (la persona scrive dal numero che
      // ha lasciato; niente codici). ManyChat manda "regalo" (es. "vendo"); se manca, si riconosce dalla frase.
      if (!tel) return risposta({ errore: "Manca il numero" }, 400);
      const msg = testo(body.testo ?? body.messaggio, 300);
      const regalo = (testo(body.regalo, 30) || Object.keys(REGALI).find((k) => REGALI[k].frase.test(msg)) || "").toLowerCase();
      const R = REGALI[regalo];
      if (!R) return risposta({ ok: true, trovato: false, regalo: null });
      const settimana = new Date(Date.now() - 7 * 86400e3).toISOString();
      const { data: riga } = await db.from("contatti").select("id, nome, consenso_whatsapp_il, da_chiamare")
        .eq("fonte", "regalo").eq("regalo", regalo).eq("telefono", tel).gte("creato_il", settimana)
        .order("id", { ascending: false }).limit(1).maybeSingle();
      if (riga) {
        await db.from("contatti").update({ telefono_whatsapp: tel, whatsapp_verificato_il: ora, regalo_inviato_il: ora }).eq("id", riga.id);
      } else {
        // ha scritto senza passare dal modulo (o da un altro numero): il regalo lo riceve, ma senza consensi
        await db.from("contatti").insert({ fonte: "whatsapp", canale: "whatsapp", regalo, nome: testo(body.nome, 80) || null, telefono_whatsapp: tel, whatsapp_verificato_il: ora, regalo_inviato_il: ora, prova });
      }
      return risposta({
        ok: true, trovato: !!riga, regalo, titolo: R.titolo, pdf: R.pdf, nome: riga?.nome ?? null,
        consenso_whatsapp: !!riga?.consenso_whatsapp_il, da_chiamare: !!riga?.da_chiamare,
      });
    }

    /* ---------- siti degli immobili (era FC 7) ---------- */
    if (azione === "sito") {
      if (body["indirizzo-web"]) return risposta({ ok: true }); // campo esca
      const nome = testo(body.nome, 80), telefono = normalizzaTelefono(testo(body.telefono, 30));
      if (!nome || !telefono) return risposta({ errore: "Servono nome e telefono" }, 400);
      if (String(body.privacy ?? "") !== "letta" && !vero(body.privacy)) return risposta({ errore: "Serve la presa visione della privacy" }, 400);
      if (await troppi()) return risposta({ errore: "Troppi invii: riprova tra qualche minuto" }, 429);
      const immobile = testo(body.codice || body.immobile, 80);
      if (await doppione("immobile", immobile, telefono)) return risposta({ ok: true, doppione: true });
      // Limite per numero (revisione di Nico): più di 3 contatti dallo stesso telefono in 24 ore non si lavorano.
      const { count: oggi } = await db.from("contatti").select("id", { count: "exact", head: true })
        .eq("telefono", telefono).eq("fonte", "sito-immobile").gte("creato_il", new Date(Date.now() - 86400e3).toISOString());
      if ((oggi ?? 0) >= 3) return risposta({ ok: true, limite: true });
      const email = emailValida(testo(body.email, 200)) ? testo(body.email, 200).toLowerCase() : null;
      const risposte: Record<string, string> = {};
      for (const k of ["quando", "vendere", "entro_vendita", "mutuo", "categoria", "temperatura", "compravendita", "titolo_pagina", "stato", "slug"])
        if (body[k]) risposte[k] = testo(body[k], 200);
      if (body.immobile && body.codice) risposte.slug = testo(body.immobile, 80);
      const { error } = await db.from("contatti").insert({
        fonte: "sito-immobile", canale: "sito", immobile, nome, telefono, email, risposte, da_chiamare: true,
        utm: utmDa(body), pagina: testo(body.pagina, 200) || null, ip_hash, prova,
      });
      if (error) throw error;
      if (!prova) {
        const extra = (Deno.env.get("AVVISI_IMMOBILI") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
        await Promise.allSettled([
          mandaEmail([NOTIFICHE, ...extra], testo(body.oggetto, 160) || `Contatto dal sito: ${immobile}`,
            avvisoInterno(`Da chiamare: contatto dal sito dell'immobile ${immobile}`, [
              ["Nome", nome], ["Telefono", telefono], ["Email", email], ["Immobile", risposte.titolo_pagina ?? immobile],
              ["Quando vuole comprare", risposte.quando], ["Deve vendere", risposte.vendere], ["Entro", risposte.entro_vendita],
              ["Mutuo", risposte.mutuo], ["Temperatura", risposte.temperatura], ["Pagina", body.pagina],
            ])),
          postaMake(MAKE_ACQUIRENTI, {
            categoria: "Cerca casa", origine: "sito-immobile", marketing_consent: "No", nome, email: email ?? "—", telefono,
            note: [risposte.titolo_pagina ?? immobile, risposte.temperatura, risposte.quando && `quando: ${risposte.quando}`,
              risposte.mutuo && `mutuo: ${risposte.mutuo}`, risposte.vendere && `deve vendere: ${risposte.vendere}`, body.pagina,
              // «Fonte: …» fa finire il lead tra quelli «Da campagna» nell'Area Agenti (src/area-agenti/fonteLead.js)
              body.utm_source && `Fonte: ${testo(body.utm_source, 80)}`, body.utm_campaign && `Campagna: ${testo(body.utm_campaign, 80)}`].filter(Boolean).join(" · "),
            budget: "—", mq: "—", indirizzo_immobile: immobile, _subject: `Cerca casa (${immobile}) – HUB Napoli`,
          }),
        ]);
      }
      return risposta({ ok: true, prova });
    }

    /* ---------- ManyChat Instagram / Facebook (era FC 8) ---------- */
    if (azione === "social") {
      if (!chiaveOk(req, body)) return risposta({ errore: "Non autorizzato" }, 401);
      const parola = testo(body.parola, 40).toUpperCase();
      if (!parola) return risposta({ errore: "Manca la parola" }, 400);
      const canale = testo(body.canale, 20).toLowerCase() || "instagram";
      const telefono = normalizzaTelefono(testo(body.telefono, 30)) || null;
      const email = emailValida(testo(body.email, 200)) ? testo(body.email, 200).toLowerCase() : null;
      const nome = testo(body.nome, 80) || testo(body.username, 80) || null;
      const { error } = await db.from("contatti").insert({
        fonte: "social", canale, parola, nome, telefono, email, da_chiamare: !!telefono,
        risposte: { username: testo(body.username, 80), manychat_id: testo(body.manychat_id, 40) }, prova,
      });
      if (error) throw error;
      if (!prova && (telefono || email)) {
        await Promise.allSettled([
          mandaEmail([NOTIFICHE], `${telefono ? "Da chiamare" : "Contatto"}: ${parola} da ${canale}`,
            avvisoInterno(`${parola}: ha lasciato ${telefono ? "il numero" : "l'email"} su ${canale}`, [
              ["Nome", nome], ["Telefono", telefono], ["Email", email], ["Profilo", body.username], ["Parola", parola],
            ])),
          postaMake(MAKE_ACQUIRENTI, {
            categoria: "Cerca casa", origine: `social-${canale}`, marketing_consent: "No", nome: nome ?? "—", email: email ?? "—", telefono: telefono ?? "—",
            note: `Parola ${parola} su ${canale}`, budget: "—", mq: "—", indirizzo_immobile: parola, _subject: `Cerca casa (${parola}) – HUB Napoli`,
          }),
        ]);
      }
      return risposta({ ok: true, prova });
    }

    return risposta({ errore: "Azione sconosciuta" }, 400);
  } catch (e) {
    console.error("contatti:", e);
    return risposta({ errore: "Errore interno" }, 500);
  }
});
