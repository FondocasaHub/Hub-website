// Fonte del lead per il filtro dell'elenco (richiesta di Nico, 22/12/2026).
// scaduti = incarichi in scadenza di altre agenzie; privati = privati dai portali;
// gli altri lead arrivano dai moduli del sito: «campagna» se il modulo ha registrato una provenienza
// (utm o Google Ads, vedi src/lib/campagna.js), altrimenti «sito».
export const FONTI_LEAD = [["scaduti", "Scaduti"], ["portali", "Richieste portali"], ["privati", "Privati"], ["sito", "Da sito"], ["campagna", "Da campagna"], ["presidio", "Dal presidio"]];

const NON_CAMPAGNA = new Set(["", "—", "-", "diretto", "sito"]);

export function fonteLead(l) {
  if (l.canale === "scadenze") return "scaduti";
  if (String(l.canale).startsWith("portali")) return "portali"; // richieste da Immobiliare.it e Idealista (2/1/2027)
  if (l.canale === "privati") return "privati";
  if (l.fonte === "presidio") return "presidio";
  const d = l.dettagli || {};
  const testi = [d.note, d.messaggio, d.provenienza, l.messaggio];
  const campagna = testi.some((t) => {
    const m = /(?:^|· )Fonte: ([^·\n]+)/.exec(String(t || ""));
    return m && !NON_CAMPAGNA.has(m[1].trim().toLowerCase());
  });
  return campagna ? "campagna" : "sito";
}
