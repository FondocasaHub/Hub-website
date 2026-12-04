// Email via Brevo SMTP per le funzioni del sito (30/11/2026).
// Copia degli aiuti di hub24-newsletter (stessi accorgimenti di codifica, vedi i commenti lì: corpo in base64 con la
// riga di servizio, HTML in 7bit, punto a inizio riga raddoppiato, oggetto in RFC 2047). hub24-newsletter resta com'è.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

export const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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

export const corpo = (html: string) => {
  const testo = html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, "$2: $1")
    .replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|div|tr)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, "\n\n").trim();
  return {
    mimeContent: [
      { mimeType: 'text/plain; charset="utf-8"', content: b64(testo), transferEncoding: "base64" },
      { mimeType: 'text/html; charset="utf-8"', content: html7bit(html), transferEncoding: "7bit" },
    ],
  };
};

export function smtp() {
  return new SMTPClient({
    connection: {
      hostname: "smtp-relay.brevo.com", port: 465, tls: true,
      auth: { username: Deno.env.get("BREVO_SMTP_USER")!, password: Deno.env.get("BREVO_SMTP_PASS")! },
    },
  });
}

export const oggettoMime = (testo: string) => {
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
  const s = smtp();
  try {
    await s.send({ from: mittente, to: dest, subject: oggettoMime(oggetto), ...corpo(html) });
  } finally {
    await s.close();
  }
}
