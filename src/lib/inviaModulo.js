// Invio dei moduli del sito: passa da /api/modulo, che inoltra a Make e conserva una copia della richiesta
// (moduli_tentativi). Se l'endpoint manca o si blocca prima di partire (404, 405, 500) si manda dritto a Make,
// come prima del 27/12/2026. Restituisce true solo se la richiesta è arrivata.
const HOOK = "https://hook.eu1.make.com/";
const RISERVA = {
  venditori: "7fqc30vc6gfaqi4vgsi9neyrwijpxg1d",
  acquirenti: "lkvlgk1e2yr78s3o2nt2l24h2qbt8f56",
  mutuo: "pqbst79ud4fhpi7b64wcvmsleh1sj9hz",
  lavora: "h4ao1l1gmh9v3yhx8kb4mdoj3gve87t9",
  contatti: "vxi6kpwrhgfruxdf9bddsy7gjf5apxy8",
  partner: "507vkzxdwhzarldhimpglnqj8jqnoax5",
  costruttori: "f5y10qwk1czp77a9vbgk9e2vxqpoyycg",
  zv60: "b6m4govnf6kvwdigs3kqdffpjm3asoxv",
};
const posta = (url, corpo) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });

export async function inviaModulo(modulo, dati) {
  try {
    const r = await posta("/api/modulo", { modulo, pagina: window.location.pathname, dati });
    if (r.ok) return true;
    if (![404, 405, 500].includes(r.status)) return false;
    return (await posta(HOOK + RISERVA[modulo], dati)).ok;
  } catch {
    return false;
  }
}
