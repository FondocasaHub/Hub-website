// Email delle funzioni del sito.
// Dal 13/12/2026 si invia con l'API transazionale di Brevo (POST /v3/smtp/email): gli passiamo HTML e testo e
// l'email (MIME) la costruisce Brevo. Prima la costruivamo noi con denomailer sull'SMTP di Brevo, con una serie
// di accorgimenti (base64 con riga di servizio, HTML in 7bit, punto raddoppiato, oggetto RFC 2047) che non sono
// bastati: il 13/12 HUB 24 n. 8 è arrivato illeggibile su Hotmail/Outlook (versione solo testo rovinata).
// Secret: BREVO_API_KEY (chiave API v3 di Brevo). Se manca, si usa ancora il vecchio invio SMTP
// (BREVO_SMTP_USER / BREVO_SMTP_PASS), così le email non si fermano, ma con il vecchio difetto su Outlook.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

export const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Messaggio = {
  from: string; // "Nome <indirizzo>" oppure solo l'indirizzo
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  subject: string; // in chiaro: accenti e simboli vanno bene
  html: string;
};

// Versione solo testo ricavata dall'HTML (link come "testo: indirizzo").
export const testoDaHtml = (html: string) =>
  html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, "$2: $1")
    .replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|div|tr)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&nbsp;/g, " ").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&").replace(/[ \t]+\n/g, "\n").replace(/\n\s*\n+/g, "\n\n").trim();

const lista = (v?: string | string[]) => (v === undefined ? [] : Array.isArray(v) ? v : [v]).map((x) => x.trim()).filter(Boolean);
const indirizzo = (v: string) => {
  const m = v.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].trim() || undefined, email: m[2].trim() } : { email: v.trim() };
};

async function inviaApi(chiave: string, m: Messaggio) {
  const to = lista(m.to);
  if (!to.length) throw new Error("Nessun destinatario");
  const corpo: Record<string, unknown> = {
    sender: indirizzo(m.from),
    to: to.map(indirizzo),
    subject: m.subject.replace(/\s+/g, " ").trim(),
    htmlContent: m.html,
    textContent: testoDaHtml(m.html),
  };
  if (lista(m.cc).length) corpo.cc = lista(m.cc).map(indirizzo);
  if (lista(m.bcc).length) corpo.bcc = lista(m.bcc).map(indirizzo);
  if (m.replyTo) corpo.replyTo = indirizzo(m.replyTo);
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": chiave, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify(corpo),
  });
  if (!r.ok) throw Object.assign(new Error(`Brevo ${r.status}: ${(await r.text()).slice(0, 300)}`), { stato: r.status });
}

/* ---------- Riserva: vecchio invio SMTP, usato solo se manca BREVO_API_KEY ---------- */
const b64 = (testo: string) => {
  const bytes = new TextEncoder().encode(testo);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return "\r\n" + btoa(" ".repeat(56) + "\n" + bin).replace(/.{76}/g, "$&\r\n");
};
const html7bit = (html: string) =>
  html.replace(/[^\x00-\x7F]/gu, (c) => `&#${c.codePointAt(0)};`)
    .split(/\r?\n/)
    .flatMap((riga) => {
      const pezzi: string[] = [];
      while (riga.length > 900) {
        let i = riga.lastIndexOf(" ", 900);
        if (i < 1) i = 900;
        pezzi.push(riga.slice(0, i));
        riga = riga.slice(i);
      }
      pezzi.push(riga);
      return pezzi;
    })
    .map((riga) => (riga.startsWith(".") ? "." + riga : riga))
    .join("\r\n");
const oggettoMime = (testo: string) => {
  testo = testo.replace(/\s+/g, " ").trim();
  const primo = testo.search(/[^\x20-\x7E]/);
  if (primo < 0) return testo;
  const taglio = testo.lastIndexOf(" ", primo) + 1;
  const enc = new TextEncoder();
  const pezzi: string[] = [];
  let pezzo = "";
  for (const ch of Array.from(testo.slice(taglio))) {
    if (enc.encode(pezzo + ch).length > 45) { pezzi.push(pezzo); pezzo = ""; }
    pezzo += ch;
  }
  if (pezzo) pezzi.push(pezzo);
  const b = (t: string) => btoa(String.fromCharCode(...enc.encode(t)));
  return (testo.slice(0, taglio) || " ") + pezzi.map((t) => `=?utf-8?B?${b(t)}?=`).join("\r\n ");
};
async function inviaSmtp(m: Messaggio) {
  const s = new SMTPClient({
    connection: {
      hostname: "smtp-relay.brevo.com", port: 465, tls: true,
      auth: { username: Deno.env.get("BREVO_SMTP_USER")!, password: Deno.env.get("BREVO_SMTP_PASS")! },
    },
  });
  try {
    await s.send({
      from: m.from, to: lista(m.to), cc: lista(m.cc).length ? lista(m.cc) : undefined, bcc: lista(m.bcc).length ? lista(m.bcc) : undefined,
      replyTo: m.replyTo, subject: oggettoMime(m.subject),
      mimeContent: [
        { mimeType: 'text/plain; charset="utf-8"', content: b64(testoDaHtml(m.html)), transferEncoding: "base64" },
        { mimeType: 'text/html; charset="utf-8"', content: html7bit(m.html), transferEncoding: "7bit" },
      ],
    });
  } finally {
    try { await s.close(); } catch (_) { /* connessione già chiusa */ }
  }
}

// Manda un'email. Lancia un errore se Brevo non la accetta.
// Se l'API rifiuta la chiave (401/403: chiave errata o IP non autorizzato in Brevo, 13/12/2026) si ripiega sul
// vecchio SMTP, così conferme, benvenuti e HUB 24 partono comunque; nei log resta l'errore da sistemare.
export async function invia(m: Messaggio) {
  const chiave = Deno.env.get("BREVO_API_KEY");
  if (chiave) {
    try {
      return await inviaApi(chiave, m);
    } catch (e) {
      const stato = (e as { stato?: number }).stato;
      if (stato !== 401 && stato !== 403) throw e;
      console.error("API di Brevo non autorizzata, invio con il vecchio SMTP:", String((e as Error).message).slice(0, 200));
    }
  } else {
    console.warn("BREVO_API_KEY mancante: invio con il vecchio SMTP (testo illeggibile su Outlook/Hotmail)");
  }
  await inviaSmtp(m);
}

// Avviso interno semplice (navy e oro del sito), per l'ufficio.
export function avvisoInterno(titolo: string, righe: [string, unknown][], nota = "") {
  const tab = righe.filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5E5148;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`)
    .join("");
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1B1714;font-size:15px;line-height:1.5">
<p style="margin:0 0 12px;font-size:18px;font-weight:bold;color:#0A1628">${esc(titolo)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px">${tab}</table>
${nota ? `<p style="margin:0 0 12px">${nota}</p>` : ""}
<p style="margin:16px 0 0;font-size:12px;color:#5E5148">Notifica interna di FC Punto Hub (porta dei contatti): non inoltrare.</p></div>`;
}

export async function mandaEmail(a: string[], oggetto: string, html: string, mittente = "FC Punto Hub <info@fondocasahub.com>") {
  const dest = [...new Set(a.filter(Boolean))];
  if (!dest.length) return;
  await invia({ from: mittente, to: dest, subject: oggetto, html });
}
