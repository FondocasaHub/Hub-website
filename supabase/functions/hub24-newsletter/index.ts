// Edge Function "hub24-newsletter" — newsletter del settimanale HUB 24 (30/10/2026)
// Pubblica: va deployata con "Verify JWT" DISATTIVATO (la chiama la pagina pubblica /hub24).
// Invia con l'API di Brevo (secret BREVO_API_KEY, vedi _shared/email.ts; senza, ripiega sul vecchio SMTP con
// BREVO_SMTP_USER / BREVO_SMTP_PASS); HUB24_CHIAVE
// è facoltativo e serve solo per il reinvio forzato di un numero. SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono già
// disponibili in ogni Edge Function.
//
// Azioni (POST JSON):
//   { azione: "iscrivi", email, nome, consenso: true }  → crea/aggiorna l'iscritto "in_attesa" e
//                                                         manda l'email di conferma (doppio opt-in)
//   (da /resta-informato anche: telefono, interessi[], consenso_whatsapp, consenso_offerte, agente — facoltativi)
//   { azione: "conferma", token }                       → attiva l'iscrizione e manda il benvenuto
//                                                         con l'ultimo numero
//   { azione: "disiscrivi", email | token }             → disiscrive
//   { azione: "riepilogo", giorni? }                    → solo conteggi: iscritti attivi, nuovi confermati e
//                                                         richieste in attesa degli ultimi N giorni (7),
//                                                         disiscritti, destinatari degli ultimi invii
//   { azione: "invia" }                                 → manda l'ultimo numero di index.json agli
//                                                         iscritti attivi che non l'hanno ancora ricevuto,
//                                                         a blocchi di 2 (ogni blocco avvia il successivo);
//                                                         risposta: { ok, numero, inviate, totale, falliti, rimanenti }
//                                                         Richiede la tabella di supabase/hub24-newsletter-invii-a-blocchi.sql
//   { azione: "prova" }                                 → manda l'ultimo numero SOLO all'indirizzo del secret
//                                                         HUB24_PROVA_EMAIL (LOTTO copie, oggetto "[PROVA]"),
//                                                         per verificare un blocco intero. Non tocca registro
//                                                         destinatari né hub24_invii.
//   { azione: "ricorda", giorni? }                      → rimanda il link di conferma a chi è "in_attesa" da
//                                                         almeno N giorni (minimo e predefinito 2), UNA sola volta
//                                                         per iscritto (colonna ricordato_il), a blocchi di 2 che
//                                                         si avviano a catena. Non tocca consenso_il.
//                                                         Richiede supabase/hub24-newsletter-promemoria.sql
//                                                         Con secondo: true usa il testo "Ultimo invito" (secondo e ultimo
//                                                         promemoria, dopo aver azzerato ricordato_il a mano).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { invia } from "../_shared/email.ts";

const SITO = "https://www.fondocasahub.com";
const PAGINA = `${SITO}/hub24`;
const MITTENTE = "HUB 24 · FondoCasa Hub <info@fondocasahub.com>";
const CANALE = "https://whatsapp.com/channel/0029Vb9MtnQJZg4AIaaEiH1Y"; // Canale WhatsApp HUB 24 (18/11/2026)

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const risposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const emailValida = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;

type Numero = { numero: number; data: string; file: string; pdf?: string; titolo: string; sommario?: string };

async function ultimoNumero(): Promise<Numero | null> {
  const r = await fetch(`${SITO}/hub24/index.json`, { headers: { "cache-control": "no-cache" } });
  if (!r.ok) return null;
  const l: Numero[] = await r.json();
  return [...l].sort((a, b) => (a.data < b.data ? 1 : -1))[0] ?? null;
}

const dataLunga = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

const bottone = (href: string, testo: string, pieno = true) =>
  `<a href="${href}" style="display:inline-block;margin:4px 8px 4px 0;padding:12px 20px;border-radius:4px;font-weight:bold;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:15px;${
    pieno ? "background:#C9A15A;color:#0A1628" : "border:2px solid #0A1628;color:#0A1628"
  }">${testo}</a>`;

function layout(contenuto: string, piede: string) {
  return `<div style="background:#F5E1CF;padding:24px 12px;font-family:Georgia,'Times New Roman',serif;color:#1B1714">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FBF0E6">
<tr><td style="background:#0A1628;padding:22px 24px;text-align:center">
<div style="font-size:42px;color:#ffffff;letter-spacing:1px">HUB <span style="color:#C9A15A">24</span></div>
<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#F5E1CF;letter-spacing:2px;text-transform:uppercase;margin-top:4px">Il settimanale dell'Hub · Napoli Vomero</div>
</td></tr>
<tr><td style="padding:24px 24px 8px;font-size:16px;line-height:1.55">${contenuto}</td></tr>
<tr><td style="padding:14px 24px 20px;border-top:1px solid #E3C9B3;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#5E5148;line-height:1.5">
FC Punto Hub Srl · Via Pietro Mascagni 35, 80128 Napoli · Tel. 081 18653202 · WhatsApp 392 457 9047<br>${piede}</td></tr>
</table></div>`;
}

// Invio delle email: _shared/email.ts (API di Brevo dal 13/12/2026). Fino al n. 8 l'email la costruivamo noi
// (denomailer + SMTP di Brevo) e su Hotmail/Outlook la versione solo testo arrivava illeggibile.

// Pagina /resta-informato (17/11/2026)
const NOTIFICHE = "na.vomero@fondocasa.it";
const INTERESSI = ["vendere", "comprare", "mutuo", "prestito", "investire", "affittare", "aste"];
const INTERESSI_CALDI = ["vendere", "mutuo", "prestito", "aste"];
// Chi sceglie le aste viene segnalato anche al responsabile aste (24/11/2026)
const RESP_ASTE = "dipinto";
const ETICHETTE: Record<string, string> = {
  vendere: "Vendere un immobile", comprare: "Comprare casa", mutuo: "Mutuo", prestito: "Prestito",
  investire: "Investimenti immobiliari", affittare: "Affittare / mettere a reddito", aste: "Aste immobiliari",
};
// Agenti con link personale /resta-informato?a=<codice> (17/11/2026). Tenere allineato con la pagina.
// L'iscritto resta all'agente che l'ha portato per primo; l'avviso dei contatti caldi va a lui e all'ufficio.
const AGENTI: Record<string, { nome: string; email: string }> = {
  nigido: { nome: "Nicola Nigido", email: "nicola.nigido@fondocasa.it" },
  mosca: { nome: "Carlo Mosca", email: "carlo.mosca@fondocasa.it" },
  esposito: { nome: "Vincenzo Esposito", email: "vincenzo.esposito@fondocasa.it" },
  dipinto: { nome: "Vincenzo Di Pinto", email: "vincenzo.dipinto@fondocasa.it" },
  misuraca: { nome: "Annalisa Misuraca", email: "annalisa.misuraca@fondocasa.it" },
  rausa: { nome: "Leonardo Rausa", email: "leonardo.rausa@fondocasa.it" },
  chiocca: { nome: "Angela Chiocca", email: "angela.chiocca@fondocasa.it" },
  cappiello: { nome: "Sonia Cappiello", email: "sonia.cappiello@fondocasa.it" },
  spavone: { nome: "Angela Spavone", email: "angela.spavone@fondocasa.it" },
  caiazzo: { nome: "Alessandro Caiazzo", email: "alessandro.caiazzo@fondocasa.it" },
  ausiello: { nome: "Antonio Ausiello", email: "antonio.ausiello@fondocasa.it" },
  margarido: { nome: "Federica Margarido", email: "federica.margarido@fondocasa.it" },
  lionetti: { nome: "Monica Lionetti", email: "monica.lionetti@fondocasa.it" },
  pasquariello: { nome: "Paola Pasquariello", email: "paola.pasquariello@fondocasa.it" },
  grimaldi: { nome: "Rita Grimaldi", email: "rita.grimaldi@fondocasa.it" },
  sciva: { nome: "Roberto Sciva", email: "roberto.sciva@fondocasa.it" },
  conson: { nome: "Salvatore Conson", email: "salvatore.conson@fondocasa.it" },
};
// Cellulare italiano o estero in formato +CC…; restituisce E.164 oppure "" se non valido.
const normalizzaTelefono = (t: string) => {
  let n = t.replace(/[\s().\-\/]/g, "");
  if (n.startsWith("00")) n = "+" + n.slice(2);
  if (/^3\d{8,9}$/.test(n)) n = "+39" + n;
  return /^\+\d{8,15}$/.test(n) ? n : "";
};

// Email per blocco. 08/11/2026: la vecchia versione si fermava ("CPU Time exceeded") dopo 4 email;
// con 2 per esecuzione resta un ampio margine. Ogni blocco avvia il successivo.
const LOTTO = 2;

const htmlNumero = (n: Numero, token: string) =>
  layout(
    `<p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#9C2F1C">Numero ${n.numero} · ${dataLunga(n.data)}</p>
<p style="margin:0 0 10px;font-size:24px;font-weight:bold;line-height:1.2">${esc(n.titolo)}</p>
${n.sommario ? `<p style="margin:0 0 14px">${esc(n.sommario)}</p>` : ""}
<p style="margin:16px 0 20px">${bottone(`${SITO}/hub24/${n.file}`, "Leggi il numero")}${n.pdf ? bottone(`${SITO}/hub24/${n.pdf}`, "Scarica il PDF", false) : ""}</p>
<p style="margin:0 0 12px;font-size:15px">Vuoi sapere quanto vale oggi la tua casa o quale mutuo puoi ottenere? Rispondi a questa email o scrivici su WhatsApp al 392 457 9047.</p>
<p style="margin:0 0 12px;font-size:14px">HUB 24 anche su WhatsApp: <a href="${CANALE}" style="color:#0A1628;font-weight:bold">segui il canale</a>.</p>`,
    `Ricevi HUB 24 perché ti sei iscritto su fondocasahub.com/hub24. Per non riceverlo più: <a href="${PAGINA}?disiscrivi=${token}" style="color:#5E5148">disiscriviti</a>.`,
  );

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return risposta({ errore: "Metodo non consentito" }, 405);
  try {
    const body = await req.json();
    const azione = String(body.azione ?? "");
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    /* ---------- iscrizione (doppio opt-in) ---------- */
    if (azione === "iscrivi") {
      const email = String(body.email ?? "").trim().toLowerCase();
      const nome = String(body.nome ?? "").trim().slice(0, 80);
      if (!emailValida(email)) return risposta({ errore: "Indirizzo email non valido" }, 400);
      if (body.consenso !== true) return risposta({ errore: "Serve il consenso al trattamento dei dati" }, 400);
      if (body.sito) return risposta({ ok: true }); // campo trappola anti-bot

      // 17/11/2026 — pagina /resta-informato: cellulare, interessi e consensi facoltativi separati.
      // Dalla pagina /hub24 questi campi non arrivano e restano come sono.
      const extra: Record<string, unknown> = {};
      const ora = new Date().toISOString();
      if (body.telefono !== undefined) {
        const tel = normalizzaTelefono(String(body.telefono ?? ""));
        if (body.telefono && !tel) return risposta({ errore: "Numero di cellulare non valido" }, 400);
        extra.telefono = tel;
      }
      if (Array.isArray(body.interessi)) extra.interessi = body.interessi.map(String).filter((i: string) => INTERESSI.includes(i));
      if (body.consenso_whatsapp !== undefined) {
        if (body.consenso_whatsapp === true && !extra.telefono) return risposta({ errore: "Per WhatsApp serve il numero di cellulare" }, 400);
        extra.consenso_whatsapp_il = body.consenso_whatsapp === true ? ora : null;
      }
      if (body.consenso_offerte !== undefined) extra.consenso_offerte_il = body.consenso_offerte === true ? ora : null;
      const agente = String(body.agente ?? "").toLowerCase();

      const { data: esistente } = await db.from("hub24_iscritti").select("id, stato, token, agente").eq("email", email).maybeSingle();
      // Primo agente che porta il contatto: non si sovrascrive.
      if (AGENTI[agente] && !esistente?.agente) extra.agente = agente;
      if (esistente?.stato === "attivo") {
        // Già iscritto: aggiorna solo i dati nuovi (cellulare, interessi, consensi) senza rifare la conferma.
        if (Object.keys(extra).length) await db.from("hub24_iscritti").update({ ...extra, ...(nome ? { nome } : {}) }).eq("id", esistente.id);
        return risposta({ ok: true, gia_iscritto: true });
      }
      let token = esistente?.token;
      if (esistente) {
        // Nuova richiesta = nuovo consenso: il promemoria potrà ripartire (ricordato_il azzerato).
        await db.from("hub24_iscritti").update({ nome: nome || null, stato: "in_attesa", consenso_il: new Date().toISOString(), disiscritto_il: null, ricordato_il: null, origine: body.origine ?? "pagina-hub24", ...extra }).eq("id", esistente.id);
      } else {
        const { data, error } = await db.from("hub24_iscritti").insert({ email, nome: nome || null, origine: body.origine ?? "pagina-hub24", ...extra }).select("token").single();
        if (error) return risposta({ errore: "Iscrizione non riuscita, riprova tra poco" }, 500);
        token = data.token;
      }
      const link = `${PAGINA}?conferma=${token}`;
      const html = layout(
        `<p style="margin:0 0 12px">Ciao${nome ? " " + esc(nome) : ""},</p>
<p style="margin:0 0 12px">grazie per esserti iscritto a HUB 24. Per ricevere la copia gratuita ogni domenica mattina conferma il tuo indirizzo:</p>
<p style="margin:18px 0">${bottone(link, "Confermo l'iscrizione")}</p>
<p style="margin:0 0 12px;font-size:14px;color:#5E5148">Se non hai chiesto tu l'iscrizione, ignora questa email: senza conferma non riceverai nulla.</p>`,
        "Hai ricevuto questa email perché il tuo indirizzo è stato inserito nel modulo di iscrizione su fondocasahub.com/hub24.",
      );
      await invia({ from: MITTENTE, to: email, subject: "Conferma la tua iscrizione a HUB 24", html });
      return risposta({ ok: true });
    }

    /* ---------- conferma ---------- */
    if (azione === "conferma") {
      const token = String(body.token ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(token)) return risposta({ errore: "Link di conferma non valido" }, 400);
      const { data: isc } = await db.from("hub24_iscritti").select("id, email, nome, stato, telefono, interessi, consenso_whatsapp_il, consenso_offerte_il, origine, agente").eq("token", token).maybeSingle();
      if (!isc) return risposta({ errore: "Link di conferma non valido o scaduto" }, 404);
      if (isc.stato === "attivo") return risposta({ ok: true, gia_confermato: true });
      await db.from("hub24_iscritti").update({ stato: "attivo", confermato_il: new Date().toISOString(), disiscritto_il: null }).eq("id", isc.id);
      // Contatto caldo (vuole vendere, un mutuo o un prestito) e consenso alle proposte: avvisa l'ufficio.
      const caldi = (isc.interessi ?? []).filter((i: string) => INTERESSI_CALDI.includes(i));
      if (caldi.length && isc.consenso_offerte_il) {
        try {
          await invia({
            from: MITTENTE,
            to: [...new Set([NOTIFICHE, AGENTI[isc.agente]?.email, caldi.includes("aste") ? AGENTI[RESP_ASTE].email : ""].filter(Boolean) as string[])],
            subject: (`Contatto caldo${AGENTI[isc.agente] ? " di " + AGENTI[isc.agente].nome : ""}: ${caldi.map((i: string) => ETICHETTE[i]).join(", ")}`),
            html: (layout(
              `<p style="margin:0 0 12px"><strong>Nuovo iscritto confermato che chiede di essere ricontattato.</strong></p>
<p style="margin:0 0 6px">Nome: ${esc(isc.nome || "-")}<br>Email: ${esc(isc.email)}<br>Cellulare: ${esc(isc.telefono || "-")}<br>
Interessi: ${esc((isc.interessi ?? []).map((i: string) => ETICHETTE[i] ?? i).join(", "))}<br>
WhatsApp: ${isc.consenso_whatsapp_il ? "sì" : "no"} · Agente: ${esc(AGENTI[isc.agente]?.nome || "-")} · Origine: ${esc(isc.origine || "-")}</p>`,
              "Notifica interna di FC Punto Hub: non inoltrare.",
            )),
          });
        } catch (_) { /* la conferma vale comunque: la notifica non deve bloccarla */ }
      }
      const n = await ultimoNumero();
      const ultimo = n
        ? `<p style="margin:16px 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#9C2F1C">Intanto leggi l'ultimo numero · ${dataLunga(n.data)}</p>
<p style="margin:0 0 8px;font-size:20px;font-weight:bold;line-height:1.25">${esc(n.titolo)}</p>
${n.sommario ? `<p style="margin:0 0 12px">${esc(n.sommario)}</p>` : ""}
<p style="margin:14px 0">${bottone(`${SITO}/hub24/${n.file}`, "Leggi online")}${n.pdf ? bottone(`${SITO}/hub24/${n.pdf}`, "Scarica il PDF", false) : ""}</p>`
        : "";
      const html = layout(
        `<p style="margin:0 0 12px">Ciao${isc.nome ? " " + esc(isc.nome) : ""}, benvenuto in HUB 24.</p>
<p style="margin:0 0 12px">Da questa domenica riceverai alle 8 il settimanale dell'Hub: tassi e mutui, mercato immobiliare in Italia e a Napoli, fisco sugli affitti, tecnologia e le novità dello store.</p>${ultimo}
<p style="margin:16px 0 8px;font-size:15px">Preferisci WhatsApp? Segui il nostro canale: ogni domenica il nuovo numero, e nessuno vede il tuo numero.</p>
<p style="margin:0 0 12px">${bottone(CANALE, "Segui il canale WhatsApp", false)}</p>`,
        `Per non ricevere più HUB 24: <a href="${PAGINA}?disiscrivi=${token}" style="color:#5E5148">disiscriviti</a>.`,
      );
      await invia({ from: MITTENTE, to: isc.email, subject: "Benvenuto in HUB 24", html });
      return risposta({ ok: true });
    }

    /* ---------- disiscrizione ---------- */
    if (azione === "disiscrivi") {
      const token = String(body.token ?? "");
      const email = String(body.email ?? "").trim().toLowerCase();
      // Con il codice (il link in fondo a ogni email): disiscrizione subito.
      if (/^[0-9a-f-]{36}$/i.test(token)) {
        await db.from("hub24_iscritti").update({ stato: "disiscritto", disiscritto_il: new Date().toISOString() }).eq("token", token);
        return risposta({ ok: true });
      }
      // Con la sola email (modulo di /hub24?disiscrivi): 30/11/2026, revisione di Nico. Non si disiscrive subito, perché
      // chiunque potrebbe disiscrivere un indirizzo non suo: si manda all'indirizzo stesso il link con il codice.
      if (!emailValida(email)) return risposta({ errore: "Indica l'indirizzo email da disiscrivere" }, 400);
      const { data: isc } = await db.from("hub24_iscritti").select("token, stato").eq("email", email).maybeSingle();
      if (isc && isc.stato !== "disiscritto") {
        try {
          // 27/12/2026: chiamava smtp(), oggettoMime() e corpo(), tolte il 13/12 con il passaggio a _shared/email.ts:
          // l'errore restava nascosto e l'email di conferma non sarebbe mai partita.
          await invia({
            from: MITTENTE, to: email, subject: "Conferma la disiscrizione da HUB 24",
            html: layout(
              `<p style="margin:0 0 12px">Hai chiesto di non ricevere più HUB 24. Per confermare premi il bottone qui sotto.</p>
<p style="margin:16px 0 20px">${bottone(`${PAGINA}?disiscrivi=${isc.token}`, "Conferma la disiscrizione")}</p>
<p style="margin:0 0 12px;font-size:14px">Se non l'hai chiesto tu, ignora questa email: resti iscritto.</p>`,
              "Ricevi questa email perché da fondocasahub.com/hub24 è stata chiesta la disiscrizione di questo indirizzo.",
            ),
          });
        } catch (e) { console.error("disiscrizione HUB 24, email non inviata:", String((e as Error)?.message ?? e).slice(0, 300)); /* la risposta resta uguale */ }
      }
      return risposta({ ok: true, conferma: true }); // risposta uguale anche se l'indirizzo non c'era
    }

    /* ---------- riepilogo (solo numeri aggregati, nessun indirizzo) ---------- */
    if (azione === "riepilogo") {
      const giorni = Math.min(Math.max(Number(body.giorni) || 7, 1), 31);
      const da = new Date(Date.now() - giorni * 86400000).toISOString();
      const conta = async (q: any) => { const { count } = await q; return count ?? 0; };
      const base = () => db.from("hub24_iscritti").select("id", { count: "exact", head: true });
      const n = await ultimoNumero();
      const { data: invii } = await db.from("hub24_invii").select("numero, data_numero, destinatari, inviato_il").order("numero", { ascending: false }).limit(3);
      const ricevuto = n ? await conta(db.from("hub24_invii_destinatari").select("email", { count: "exact", head: true }).eq("numero", n.numero)) : 0;
      return risposta({
        giorni,
        iscritti_attivi: await conta(base().eq("stato", "attivo")),
        nuovi_confermati: await conta(base().gte("confermato_il", da)),
        nuove_richieste_in_attesa: await conta(base().eq("stato", "in_attesa").gte("consenso_il", da)),
        in_attesa_totali: await conta(base().eq("stato", "in_attesa")),
        in_attesa_da_ricordare: await conta(base().eq("stato", "in_attesa").is("ricordato_il", null).lt("consenso_il", new Date(Date.now() - 2 * 86400000).toISOString())),
        disiscritti: await conta(base().gte("disiscritto_il", da)),
        ultimo_numero: n ? { numero: n.numero, data: n.data, ricevuto_da: ricevuto, completato: (invii ?? []).some((i) => i.numero === n.numero) } : null,
        invii: invii ?? [],
      });
    }

    /* ---------- invio settimanale ---------- */
    if (azione === "invia") {
      // Nessuna chiave necessaria: si invia solo l'ultimo numero già pubblicato su index.json e una sola
      // volta per numero. Il reinvio forzato richiede il secret HUB24_CHIAVE (facoltativo).
      if (body.forza && (!Deno.env.get("HUB24_CHIAVE") || body.chiave !== Deno.env.get("HUB24_CHIAVE"))) return risposta({ errore: "Reinvio forzato non autorizzato" }, 403);
      const n = await ultimoNumero();
      if (!n) return risposta({ errore: "index.json non raggiungibile" }, 502);
      const { data: gia } = await db.from("hub24_invii").select("numero").eq("numero", n.numero).maybeSingle();
      if (gia && !body.forza) return risposta({ ok: true, gia_inviato: true, numero: n.numero });

      const { data: iscritti, error } = await db.from("hub24_iscritti").select("email, token").eq("stato", "attivo");
      if (error) return risposta({ errore: error.message }, 500);
      // Chi ha già ricevuto questo numero (anche da un tentativo interrotto): non lo riceve di nuovo.
      const { data: giaRicevuto, error: errGia } = await db.from("hub24_invii_destinatari").select("email").eq("numero", n.numero);
      if (errGia) return risposta({ errore: `Registro destinatari non disponibile (eseguire supabase/hub24-newsletter-invii-a-blocchi.sql): ${errGia.message}` }, 500);
      const visti = new Set<string>((giaRicevuto ?? []).map((r) => r.email));
      const giaInviate = visti.size;
      const mancanti = (iscritti ?? []).filter((i) => !visti.has(i.email) && visti.add(i.email));
      const completa = async (totale: number) =>
        db.from("hub24_invii").upsert({ numero: n.numero, data_numero: n.data, destinatari: totale, inviato_il: new Date().toISOString() });
      if (!mancanti.length) {
        await completa(giaInviate);
        return risposta({ ok: true, numero: n.numero, inviate: 0, totale: giaInviate, rimanenti: 0 });
      }
      // Un blocco per esecuzione: inviare tutta la lista in una volta superava i limiti di risorse
      // della funzione (WORKER_RESOURCE_LIMIT, 08/11/2026). Il blocco successivo parte da solo (vedi sotto).
      const destinatari = mancanti.slice(0, LOTTO);
      const oggetto = `HUB 24 n. ${n.numero} - ${n.titolo}`.slice(0, 150);
      // Un'email per iscritto (come benvenuto e conferma, che arrivano regolarmente) invece di un unico invio in Ccn,
      // con il link personale di disiscrizione.
      let inviate = 0;
      const falliti: string[] = [];
      let errore = "";
      for (const d of destinatari) {
        const html = htmlNumero(n, d.token);
        try {
          await invia({ from: MITTENTE, to: d.email, subject: oggetto, html });
          inviate++;
          console.log("hub24-newsletter inviata:", n.numero, d.email.replace(/^(.).*@/, "$1***@"));
          // Segnato subito: se la funzione si ferma più avanti, questo iscritto non riceve doppioni.
          const { error: errReg } = await db.from("hub24_invii_destinatari").upsert({ numero: n.numero, email: d.email });
          if (errReg) console.error("hub24-newsletter registro non aggiornato:", d.email, errReg.message);
        } catch (e) {
          falliti.push(d.email);
          errore = String((e as Error)?.message ?? e).slice(0, 300);
          console.error("hub24-newsletter invio fallito:", d.email, errore);
        }
      }
      const rimanenti = mancanti.length - destinatari.length;
      const totale = giaInviate + inviate;
      if (!rimanenti && !falliti.length) await completa(totale);
      // Blocco successivo: la funzione richiama se stessa in background, solo se questo blocco ha
      // spedito qualcosa (se l'SMTP non funziona si ferma e lo segnala, invece di girare a vuoto).
      if (rimanenti && inviate) {
        const url = `${Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co"}/functions/v1/hub24-newsletter`;
        const prossimo = fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ azione: "invia" }) })
          .catch((e) => console.error("hub24-newsletter blocco successivo non avviato:", String(e)));
        // deno-lint-ignore no-explicit-any
        const rt = (globalThis as any).EdgeRuntime;
        if (rt?.waitUntil) rt.waitUntil(prossimo);
      }
      return risposta({ ok: inviate > 0 || (!falliti.length && !rimanenti), numero: n.numero, inviate, totale, falliti: falliti.length, rimanenti, ...(errore ? { errore } : {}) });
    }

    /* ---------- promemoria di conferma (una sola volta per iscritto) ---------- */
    if (azione === "ricorda") {
      // Minimo 2 giorni: chi si è appena iscritto ha già l'email di conferma e non va disturbato
      // (la funzione è pubblica: anche chiamata da altri, non può anticipare i promemoria).
      const giorni = Math.min(Math.max(Number(body.giorni) || 2, 2), 60);
      const prima = new Date(Date.now() - giorni * 86400000).toISOString();
      const { data: daRicordare, error } = await db.from("hub24_iscritti")
        .select("id, email, nome, token, consenso_il")
        .eq("stato", "in_attesa").is("ricordato_il", null).lt("consenso_il", prima)
        .order("consenso_il", { ascending: true });
      if (error) return risposta({ errore: `Promemoria non disponibile (eseguire supabase/hub24-newsletter-promemoria.sql): ${error.message}` }, 500);
      const lista = daRicordare ?? [];
      if (!lista.length) return risposta({ ok: true, inviate: 0, rimanenti: 0 });

      const blocco = lista.slice(0, LOTTO);
      let inviate = 0;
      const falliti: string[] = [];
      let errore = "";
      // secondo: true → "ultimo invito" (20/12/2026), mandato una volta a chi aveva già avuto il primo promemoria
      // (ricordato_il azzerato a mano prima dell'invio).
      const secondo = body.secondo === true;
      const n = secondo ? await ultimoNumero().catch(() => null) : null;
      for (const d of blocco) {
        const link = `${PAGINA}?conferma=${d.token}`;
        const html = secondo
          ? layout(
            `<p style="margin:0 0 12px">Ciao${d.nome ? " " + esc(d.nome) : ""},</p>
<p style="margin:0 0 12px">qualche settimana fa hai chiesto di ricevere HUB 24, il settimanale gratuito dell'Hub, ma l'iscrizione non è ancora confermata.${n ? ` È uscito il n. ${esc(String(n.numero))}: <strong>${esc(n.titolo)}</strong>. Senza conferma non ti arriva.` : " Senza conferma la copia della domenica non ti arriva."}</p>
<p style="margin:18px 0">${bottone(link, "Confermo l'iscrizione")}</p>
<p style="margin:0 0 12px;font-size:14px;color:#5E5148">Questo è l'ultimo invito: se non ti interessa, ignora questa email e non ti scriveremo più.</p>`,
            "Hai ricevuto questa email perché il tuo indirizzo è stato inserito nel modulo di iscrizione su fondocasahub.com/hub24.",
          )
          : layout(
          `<p style="margin:0 0 12px">Ciao${d.nome ? " " + esc(d.nome) : ""},</p>
<p style="margin:0 0 12px">il ${dataLunga(String(d.consenso_il).slice(0, 10))} hai chiesto di ricevere HUB 24, il settimanale gratuito dell'Hub, ma l'iscrizione non risulta ancora confermata. Senza conferma la copia della domenica non ti arriva.</p>
<p style="margin:0 0 12px">Basta un clic:</p>
<p style="margin:18px 0">${bottone(link, "Confermo l'iscrizione")}</p>
<p style="margin:0 0 12px;font-size:15px">Se il link della prima email non funzionava, usa questo: è stato corretto.</p>
<p style="margin:0 0 12px;font-size:14px;color:#5E5148">Se non ti interessa più, ignora questa email: è l'unico promemoria che ti mandiamo e senza conferma non riceverai nulla.</p>`,
          "Hai ricevuto questa email perché il tuo indirizzo è stato inserito nel modulo di iscrizione su fondocasahub.com/hub24.",
        );
        try {
          await invia({ from: MITTENTE, to: d.email, subject: secondo ? "Ultimo invito: HUB 24 ti aspetta" : "Manca un clic per ricevere HUB 24", html });
          inviate++;
          console.log("hub24-newsletter promemoria:", d.email.replace(/^(.).*@/, "$1***@"));
        } catch (e) {
          falliti.push(d.email);
          errore = String((e as Error)?.message ?? e).slice(0, 300);
          console.error("hub24-newsletter promemoria fallito:", d.email, errore);
        }
        // Segnato anche se fallisce: un indirizzo che rimbalza non deve far girare la catena all'infinito.
        const { error: errReg } = await db.from("hub24_iscritti").update({ ricordato_il: new Date().toISOString() }).eq("id", d.id);
        if (errReg) console.error("hub24-newsletter ricordato_il non aggiornato:", d.email, errReg.message);
      }
      const rimanenti = lista.length - blocco.length;
      if (rimanenti && inviate) {
        const url = `${Deno.env.get("SUPABASE_URL") ?? "https://iymxkvrgkhfaqcyxjsyz.supabase.co"}/functions/v1/hub24-newsletter`;
        const prossimo = fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ azione: "ricorda", giorni, ...(secondo ? { secondo: true } : {}) }) })
          .catch((e) => console.error("hub24-newsletter promemoria successivo non avviato:", String(e)));
        // deno-lint-ignore no-explicit-any
        const rt = (globalThis as any).EdgeRuntime;
        if (rt?.waitUntil) rt.waitUntil(prossimo);
      }
      return risposta({ ok: inviate > 0, inviate, falliti: falliti.length, rimanenti, ...(errore ? { errore } : {}) });
    }

    /* ---------- prova: un blocco intero mandato solo all'indirizzo di prova ---------- */
    if (azione === "prova") {
      const a = (Deno.env.get("HUB24_PROVA_EMAIL") ?? "").trim().toLowerCase();
      if (!emailValida(a)) return risposta({ errore: "Secret HUB24_PROVA_EMAIL mancante o non valido" }, 500);
      const n = await ultimoNumero();
      if (!n) return risposta({ errore: "index.json non raggiungibile" }, 502);
      const { data: isc } = await db.from("hub24_iscritti").select("token").eq("email", a).maybeSingle();
      const oggetto = `[PROVA] HUB 24 n. ${n.numero} - ${n.titolo}`.slice(0, 150);
      const inizio = Date.now();
      let inviate = 0;
      let errore = "";
      try {
        for (let i = 0; i < LOTTO; i++) {
          await invia({ from: MITTENTE, to: a, subject: oggetto, html: htmlNumero(n, isc?.token ?? "") });
          inviate++;
        }
      } catch (e) {
        errore = String((e as Error)?.message ?? e).slice(0, 300);
      }
      return risposta({ ok: inviate === LOTTO, numero: n.numero, inviate, lotto: LOTTO, ms: Date.now() - inizio, ...(errore ? { errore } : {}) });
    }

    return risposta({ errore: "Azione non riconosciuta" }, 400);
  } catch (e) {
    return risposta({ errore: String((e as Error)?.message ?? e) }, 500);
  }
});
