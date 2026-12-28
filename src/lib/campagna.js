// Da quale campagna arriva chi compila un modulo: si legge dall'indirizzo con cui è entrato nel sito
// (utm_source/utm_campaign, oppure i codici che Google Ads aggiunge da solo). Resta in memoria finché non
// ricarica la pagina: niente cookie né salvataggi sul dispositivo.
// Il testo «Fonte: … · Campagna: …» viaggia nelle note del modulo fino all'Area Agenti, dove
// src/area-agenti/fonteLead.js lo usa per il filtro «Da campagna».
const pulisci = (v) => String(v || "").replace(/[·\n\r]/g, " ").trim().slice(0, 80);

export function leggiCampagna(ricerca) {
  const q = new URLSearchParams(ricerca || "");
  const fonte = pulisci(q.get("utm_source"));
  const google = ["gclid", "gbraid", "wbraid"].some((k) => q.get(k));
  // utm_source=sito è un riquadro interno (RegaloVendo), non una campagna
  if ((!fonte || fonte.toLowerCase() === "sito") && !google) return "";
  const nome = pulisci(q.get("utm_campaign"));
  // Lettere ai proprietari: il QR personale (/lettera/nome-cognome) porta il codice del consulente in utm_content;
  // assegna_lead lo legge e assegna il contatto a chi ha consegnato la lettera (Nicola, 27/12/2026).
  // Lo stesso per la brochure HUB Development (/development/nome-cognome, 28/12/2026).
  const codice = ["lettera", "brochure"].includes(fonte.toLowerCase()) ? (/^[a-z]+(?:-[a-z]+)*$/.exec(pulisci(q.get("utm_content")).toLowerCase()) || [""])[0] : "";
  return `Fonte: ${google ? "google" : fonte}${nome ? ` · Campagna: ${nome}` : ""}${codice ? ` · Consulente: ${codice}` : ""}`;
}

const campagna = typeof window === "undefined" ? "" : leggiCampagna(window.location.search);

// Aggiunge la campagna in fondo al testo del modulo; senza campagna il testo resta com'è.
export const conCampagna = (testo, c = campagna) => (c ? [testo && testo !== "—" ? testo : "", c].filter(Boolean).join(" · ") : testo);
