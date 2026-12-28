// Finestre dei questionari trimestrali (stesse date dello script Google «Survey trimestrali automatiche»). Ogni anno si aggiungono le nuove.
export type Finestra = { dal: string; al: string; periodo: string };
export const FINESTRE: Finestra[] = [
  { dal: "2026-12-29", al: "2026-12-30", periodo: "Chiusura anno 2026 (ott–dic)" },
  { dal: "2027-03-22", al: "2027-03-26", periodo: "Q1 2027 (gen–mar)" },
  { dal: "2027-06-21", al: "2027-06-25", periodo: "Q2 2027 (apr–giu)" },
  { dal: "2027-09-20", al: "2027-09-24", periodo: "Q3 2027 (lug–set)" },
  { dal: "2027-12-20", al: "2027-12-23", periodo: "Q4 2027 (ott–dic)" },
];
const ANONIMO = "https://docs.google.com/forms/d/e/1FAIpQLSccgqbRWcZcrm1XGe482XBU16qaiZWoZoqp50rdC2yYPk_XOw/viewform";
const AUTOVALUTAZIONE = "https://docs.google.com/forms/d/e/1FAIpQLSfceyhsf84RU3kAR9Rt6v-PM9Vo7WA8d1ecqSKERBGYmYBPBg/viewform";

export const aRoma = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { giorno: `${p.year}-${p.month}-${p.day}`, ora: Number(p.hour) };
};
export const finestra = (giorno: string) => FINESTRE.find((f) => giorno >= f.dal && giorno <= f.al) ?? null;

const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const esteso = (g: string) => new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${g}T12:00:00Z`));

export function promemoria(nome: string, giorno: string, f: Finestra) {
  const ultimo = giorno === f.al;
  const quando = ultimo ? "oggi alle 23:59" : `${esteso(f.al)} alle 23:59`;
  const oggetto = ultimo ? "Ultimo giorno: i due questionari di fine trimestre" : `Promemoria: due questionari da compilare entro ${esteso(f.al)}`;
  const battesimo = esc(nome.trim().split(/\s+/)[0]);
  const bottone = (url: string, t: string) => `<a href="${url}" style="display:inline-block;background:#0A1628;color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">${t}</a>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">Questionari di fine trimestre</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.5">${battesimo ? `Ciao ${battesimo},` : "Ciao,"}<br><br>
hai tempo fino a <strong>${quando}</strong> per compilare i due questionari del trimestre. Servono a preparare la riunione e il tuo One to One.<br><br>
<strong>1. Questionario anonimo del team.</strong> Non chiede il nome e non raccoglie l'email.<br><br>${bottone(ANONIMO, "Apri il questionario anonimo")}<br><br>
<strong>2. Autovalutazione, con il tuo nome.</strong> Alla voce «Periodo» scegli «${esc(f.periodo)}».<br><br>${bottone(AUTOVALUTAZIONE, "Apri l'autovalutazione")}<br><br>
<strong>Li hai già compilati tutti e due? Ignora questa email.</strong> Arriva a tutti, perché nel questionario anonimo non si vede chi ha risposto.<br><br>Grazie,<br>Nicola</td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli</td></tr>
</table></div>`;
  return { oggetto, html };
}
