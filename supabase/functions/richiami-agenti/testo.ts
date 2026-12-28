// Testi dei richiami di Roberto (29/12/2026). Funzioni pure: si provano con Node.
export type Voce = { id: number; user_id: string; nome: string; email: string; team: string | null; ruolo: string; tipo: string; testo: string; scadenza: string; ritardo: number; livello: number; avvisi: number; da_mandare: boolean };

export const aRoma = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { giorno: `${p.year}-${p.month}-${p.day}`, ora: Number(p.hour) };
};
const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const breve = (g: string) => new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${g}T12:00:00Z`));
const giorni = (n: number) => (n === 1 ? "1 giorno lavorativo" : `${n} giorni lavorativi`);
const cose = (n: number) => (n === 1 ? "1 dato" : `${n} dati`);
const ROSSO = "#B3261E", NAVY = "#0A1628", ORO = "#C9A84C";
const GIORNATA = "https://www.fondocasahub.com/area-agenti/giornata", VENDILO = "https://vendilo.agentestrategico.it";

const cornice = (titolo: string, corpo: string, prova = "") => `<div style="font-family:Arial,Helvetica,sans-serif;color:${NAVY};background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:${NAVY};padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:${NAVY};padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${titolo}</td></tr>
${prova ? `<tr><td style="padding:12px 20px;background:#FFF4D6;font-size:13px">${prova}</td></tr>` : ""}
<tr><td style="padding:20px;font-size:15px;line-height:1.5">${corpo}</td></tr>
<tr><td align="center" style="background:${NAVY};padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:${NAVY};padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli · Email automatica dall'Area Agenti</td></tr>
</table></div>`;

const COME: Record<string, string> = {
  proprietario: "Apri la scheda del proprietario in Vendilo e completa i dati. Se non ha un'email, scrivi «non ha email» nelle note.",
  mandato: "Apri l'incarico in Vendilo e inserisci la data di scadenza.",
  appuntamento: "Apri l'appuntamento in Vendilo e collega il cliente. Se non si è fatto, annullalo.",
  crm: "Registra in Vendilo le chiamate e le notizie che mancano, ognuna sulla scheda del suo contatto.",
};

export function emailAgente(voci: Voce[], oggi: string, prova = "") {
  const nome = esc(voci[0].nome.trim().split(/\s+/)[0]), livello = Math.max(...voci.map((v) => v.livello));
  const scaduti = voci.filter((v) => v.livello > 1), oggiStesso = voci.filter((v) => v.livello === 1 && v.scadenza <= oggi), dopo = voci.filter((v) => v.livello === 1 && v.scadenza > oggi);
  // Dal secondo sollecito (già avvisato e termine arrivato o passato) il tono diventa duro: Nicola, 29/12/2026.
  const ripetuti = voci.filter((v) => v.avvisi > 0 && v.scadenza <= oggi), duro = ripetuti.length > 0, volta = Math.max(0, ...ripetuti.map((v) => v.avvisi)) + 1;
  const gruppo = (titolo: string, l: Voce[], colore: string) => !l.length ? "" :
    `<p style="margin:18px 0 6px;font-weight:bold;color:${colore}">${titolo}</p><ul style="margin:0;padding-left:20px">${l.map((v) =>
      `<li style="margin:0 0 6px">${esc(v.testo)}${v.livello > 1 ? ` <strong style="color:${ROSSO}">(in ritardo di ${giorni(v.ritardo)})</strong>` : v.scadenza > oggi ? ` <strong>(entro ${breve(v.scadenza)})</strong>` : ""}</li>`).join("")}</ul>`;
  const aiuti = Object.keys(COME).filter((t) => voci.some((v) => v.tipo === t)).map((t) => `<li style="margin:0 0 6px">${COME[t]}</li>`).join("");
  const oggetto = duro ? `${volta === 2 ? "Secondo sollecito" : `Sollecito n. ${volta}`}: ${cose(ripetuti.length)} da sistemare oggi, senza altri rinvii`
    : scaduti.length ? `Termine superato: ${cose(scaduti.length)} da sistemare oggi`
    : oggiStesso.length ? `Da sistemare entro le 22:00 di oggi: ${cose(oggiStesso.length)}` : `Da completare in Vendilo: ${cose(dopo.length)}`;
  const capo = voci[0].ruolo === "manager" ? "lo Store Manager" : "il tuo Team Manager";
  const nota = livello === 3 ? `Il termine è passato da almeno 3 giorni lavorativi: ne sono informati ${capo}${voci[0].ruolo === "manager" ? "" : ", lo Store Manager"} e lo store.`
    : livello === 2 ? `Il termine è passato: ne è informato ${capo}.` : "Se il termine passa, viene informato " + capo + ".";
  const bottone = (url: string, t: string) => `<a href="${url}" style="display:inline-block;background:${NAVY};color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold;margin:0 8px 8px 0">${t}</a>`;
  const area = voci.some((v) => ["diario", "compito", "followup"].includes(v.tipo)), crm = voci.some((v) => COME[v.tipo]);
  return { oggetto, html: cornice(duro ? (volta === 2 ? "Secondo sollecito" : `Sollecito n. ${volta}`) : "Dati da sistemare", `${duro
    ? `${nome},<br><br><strong>ti ho già avvisato e i dati qui sotto non risultano ancora sistemati. Così non va bene.</strong> Aggiornare «La mia giornata» e Vendilo fa parte del lavoro di ogni giorno: un dato mancante falsa i tuoi numeri e quelli di tutto lo store.<br><br><strong>Sistema tutto entro le 22:00 di oggi.</strong> Non ci sono altri rinvii.`
    : `Ciao ${nome},<br><br>dal controllo di stamattina risultano dati mancanti a tuo nome. Vanno sistemati entro i termini indicati: da questi dati dipendono i tuoi numeri e quelli dello store.`}
${gruppo("Termine superato: sistemali subito", scaduti, ROSSO)}${gruppo("Entro le 22:00 di oggi", oggiStesso, duro ? ROSSO : NAVY)}${gruppo("Con scadenza", dopo, "#8A6D1F")}
${aiuti ? `<p style="margin:18px 0 6px;font-weight:bold">Come si fa</p><ul style="margin:0;padding-left:20px">${aiuti}</ul>` : ""}
<p style="margin:18px 0">${area ? bottone(GIORNATA, "Apri La mia giornata") : ""}${crm ? bottone(VENDILO, "Apri Vendilo") : ""}</p>
<p style="margin:0 0 14px;padding:10px 12px;border-left:3px solid ${livello > 1 ? ROSSO : ORO};background:#F5EFE4">${nota}</p>
Non devi rispondere: quando il dato è a posto, il richiamo si chiude al controllo successivo. ${duro ? "Se un dato qui sopra è sbagliato, o se qualcosa ti impedisce di sistemarlo, dillo oggi stesso" : "Se hai già sistemato, o se un dato qui sopra è sbagliato, dillo"} ${voci[0].ruolo === "manager" ? "allo Store Manager" : "al tuo Team Manager"}.<br><br>
<strong>Roberto</strong><br><span style="color:#5B6577;font-size:13px">assistente digitale di HUB, per conto di Nicola Nigido</span>`, prova) };
}

// Una sola email al giorno per ogni responsabile, con i soli dati oltre il termine.
export function emailResponsabile(voci: Voce[], titolo: string, prova = "") {
  const scaduti = voci.filter((v) => v.livello > 1), nomi = [...new Set(scaduti.map((v) => v.nome))].sort();
  const cella = "padding:7px 8px;border-bottom:1px solid #E6DFD2;vertical-align:top";
  return { oggetto: `Dati oltre il termine · ${titolo}: ${scaduti.length} da ${nomi.length === 1 ? "1 persona" : `${nomi.length} persone`}`, html: cornice(`Dati oltre il termine · ${esc(titolo)}`,
    `Queste persone hanno ricevuto il richiamo e non hanno ancora sistemato. In grassetto chi è in ritardo da almeno 3 giorni lavorativi.<br><br>
<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6DFD2;font-size:13px"><tr style="background:${NAVY};color:#FCFDFD"><th align="left" style="padding:7px 8px">Chi</th><th align="left" style="padding:7px 8px">Cosa manca</th></tr>
${nomi.map((n) => { const l = scaduti.filter((v) => v.nome === n), forte = l.some((v) => v.livello === 3);
  return `<tr><td style="${cella};width:28%">${forte ? `<strong style="color:${ROSSO}">${esc(n)}</strong>` : esc(n)}</td><td style="${cella}">${l.map((v) => `${esc(v.testo)} (${giorni(v.ritardo)})`).join("<br>")}</td></tr>`; }).join("\n")}</table><br>
Parlane con loro oggi: il richiamo si ripete ogni giorno lavorativo finché il dato manca.<br><br><strong>Roberto</strong><br><span style="color:#5B6577;font-size:13px">assistente digitale di HUB</span>`, prova) };
}

// Chi riceve cosa. I Team Manager vedono il loro team; Nicola tutto lo store, con la casella dello store in copia dal livello 3.
export const STORE = "na.vomero@fondocasa.it";
export function posta(voci: Voce[], manager: { nome: string; email: string; team: string }[], nicola: string, oggi: string) {
  const m: { chiave: string; a: string; cc?: string; oggetto: string; html: string; ids: number[] }[] = [];
  for (const u of [...new Set(voci.map((v) => v.user_id))]) {
    const l = voci.filter((v) => v.user_id === u);
    if (l[0].da_mandare) m.push({ chiave: `agente:${u}`, a: l[0].email, ids: l.map((v) => v.id), ...emailAgente(l, oggi) });
  }
  for (const x of manager) {
    const l = voci.filter((v) => v.team === x.team && v.livello > 1 && v.email !== x.email);
    if (l.length) m.push({ chiave: `team:${x.team}`, a: x.email, ids: [], ...emailResponsabile(l, x.team) });
  }
  const l = voci.filter((v) => v.livello > 1);
  if (l.length && nicola) m.push({ chiave: "store", a: nicola, cc: l.some((v) => v.livello === 3) ? STORE : undefined, ids: [], ...emailResponsabile(l, "tutto lo store") });
  return m;
}
