export type Riga = { id: number; momento: string; nome: string; consulente: string; richiamare: boolean; team_manager: string | null; store_manager: string | null };

const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const PAGINA = "https://www.fondocasahub.com/area-agenti/sondaggi";
const QUANDO: Record<string, string> = {
  G1: "dopo il primo contatto", A1: "durante la ricerca della casa", A2: "dopo una visita", A3: "dopo una proposta", M1: "dopo la consulenza mutuo",
  M2: "dopo l'esito del mutuo", P1: "dopo la valutazione", P2: "durante la vendita", P3: "dopo la proposta accettata", F1: "un mese dopo il rogito", R1: "sei mesi dopo il rogito",
};

export const inOrario = (d: Date) => {
  const ora = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(d));
  return ora >= 8 && ora < 20;
};

const STORE = "na.vomero@fondocasa.it";
// Chi riceve l'avviso in copia, oltre al destinatario (Team Manager o, se manca, Store Manager).
export const copia = (r: Riga, ruoloConsulente?: string | null) => {
  if (!ruoloConsulente || ruoloConsulente === "manager" || ruoloConsulente === "admin") return [];
  return [STORE, ...(r.team_manager && r.store_manager ? [r.store_manager] : [])];
};

export function avviso(r: Riga, inCopia = false) {
  const titolo = r.richiamare ? "Un cliente da richiamare" : "Un cliente ha una nuova esigenza";
  const cosa = r.richiamare
    ? "Qualcosa non è andato bene, oppure ha chiesto di essere sentito. <strong>Va chiamato entro 24 ore lavorative.</strong> Dopo la telefonata scrivi com'è andata nella pagina: finché non lo fai il caso resta aperto."
    : "Nel sondaggio ha indicato qualcosa di cui ha bisogno. Leggi la risposta e passala a chi deve chiamarlo.";
  const chi = inCopia ? "<br><br>Se ne occupa il <strong>Team Manager</strong>. Lo store è in copia per conoscenza." : "";
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0A1628;background:#F5EFE4;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FCFDFD;border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:#0A1628;padding:22px 20px 6px"><img src="https://www.fondocasahub.com/images/email/logo-hub-bianco-email.png" width="96" alt="FondoCasa Hub" style="display:block;width:96px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:8px 20px 18px;color:#FCFDFD;font-size:17px;font-weight:bold">${titolo}</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.5"><strong>${esc(r.nome) || "Un cliente"}</strong> ha risposto al sondaggio ${QUANDO[r.momento] ?? ""}${r.consulente ? `, seguito da ${esc(r.consulente)}` : ""}.<br><br>${cosa}${chi}<br><br>
<a href="${PAGINA}" style="display:inline-block;background:#0A1628;color:#FCFDFD;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Apri Sondaggi clienti</a><br><br>
<span style="font-size:13px;color:#5E5148">Email riservata ai responsabili: non inoltrarla al consulente.</span></td></tr>
<tr><td align="center" style="background:#0A1628;padding:18px 20px 10px"><img src="https://www.fondocasahub.com/images/email/piedino-email.png" width="440" alt="Fondocasa · weunit.it · Henia" style="display:block;width:100%;max-width:440px;height:auto;border:0"></td></tr>
<tr><td align="center" style="background:#0A1628;padding:4px 20px 16px;font-size:11px;color:#C9CED8">FC Punto Hub Srl · Via Pietro Mascagni 35, Napoli</td></tr>
</table></div>`;
  return { oggetto: r.richiamare ? "Sondaggio clienti: un cliente da richiamare" : "Sondaggio clienti: una nuova esigenza", html };
}
