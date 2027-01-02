import { supabase } from "./supabase";

// Ore dei lead contate solo nei giorni di apertura dello store (Nicola, 24/12/2026).
// Stesse regole delle funzioni del database (migrazioni lead_giorni_chiusura e
// lead_scadenze_giorni_di_calendario):
//   giorno_chiuso(data): domenica, date fisse e righe di public.giorni_chiusura;
//   ore_aperte_da(da, a): ore contate solo nei giorni aperti, ora di Napoli;
//     dopo un giorno chiuso il conteggio riparte alle 9:00;
//   le ore partono da coalesce(conteggio_da, assegnato_il);
//   lead_canali.solo_giorni_aperti = false (solo «scadenze») → ore di calendario.
// Il conto si fa in JavaScript per non chiamare il database per ogni lead. Fino al 25/12/2026
// giorni_chiusura non era leggibile dal sito (RLS senza regola): ora c'è giorni_chiusura_lettura
// e le righe si leggono qui sotto.

const TZ = "Europe/Rome";

// Date fisse di chiusura (MM-GG), come in giorno_chiuso().
const FISSE = new Set(["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "11-01", "12-08", "12-24", "12-25", "12-26", "12-31"]);

// Copia delle righe di public.giorni_chiusura al 24/12/2026, di riserva se la lettura non riesce.
// La tabella è leggibile dal 25/12/2026 (supabase/area-agenti-giorni-chiusura-lettura-2026-12-25.sql):
// le chiusure nuove si aggiungono lì, non serve aggiungerle qui.
export const CHIUSURE_NOTE = ["2026-12-27", "2027-03-29", "2028-04-17"];

// Regole dei canali come in lead_canali al 24/12/2026, usate quando la tabella non è leggibile
// (la legge solo l'admin). ore: ore senza stato prima della riassegnazione (null = 12, il valore
// passato dalla funzione lead-riassegnazione). modo fisso/alternato: niente riassegnazione;
// alternato (buyer): sollecito dopo 12 ore aperte.
export const CANALI_NOTI = {
  listing: { modo: "rating", ore: null, solo_giorni_aperti: true },
  privati: { modo: "rating", ore: 24, solo_giorni_aperti: true },
  scadenze: { modo: "rating", ore: 720, solo_giorni_aperti: false },
  buyer: { modo: "alternato", ore: null, solo_giorni_aperti: true },
  mutuo: { modo: "fisso", ore: null, solo_giorni_aperti: true },
  costruttori: { modo: "fisso", ore: null, solo_giorni_aperti: true },
  lavora: { modo: "alternato", ore: null, solo_giorni_aperti: true, sollecito: true },
  contatti: { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
  partner: { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
  portali: { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
  "portali-mutuo": { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
  "portali-vendita": { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
  "presidio-vendita": { modo: "fisso", ore: null, solo_giorni_aperti: true, sollecito: true },
};
const ORE_PREDEFINITE = 12;

/* ---------- Date nel fuso di Napoli ---------- */
export const giornoRoma = (t) => new Date(t).toLocaleDateString("sv-SE", { timeZone: TZ }); // AAAA-MM-GG
function spostaGiorno(giorno, n) {
  const d = new Date(`${giorno}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Istante (ms) dell'ora indicata, ora di Napoli, del giorno indicato (gestisce l'ora legale).
export function istanteRoma(giorno, ora = 0) {
  const [y, m, d] = giorno.split("-").map(Number);
  const voluto = Date.UTC(y, m - 1, d, ora);
  let t = voluto;
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    t -= Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - voluto;
  }
  return t;
}

/* ---------- Regole ---------- */
export function giornoChiuso(giorno, extra = new Set(CHIUSURE_NOTE)) {
  const dow = new Date(`${giorno}T12:00:00Z`).getUTCDay();
  return dow === 0 || FISSE.has(giorno.slice(5)) || extra.has(giorno);
}

// Come ore_aperte_da(da, a): somma, per ogni giorno aperto da quello di «da» a quello di «a»,
// il tratto tra max(da, inizio del giorno) e min(a, fine del giorno); l'inizio è le 9:00
// se il giorno prima era chiuso, altrimenti la mezzanotte.
export function oreAperteDa(da, a = Date.now(), extra = new Set(CHIUSURE_NOTE)) {
  const tDa = new Date(da).getTime();
  const tA = new Date(a).getTime();
  const primo = giornoRoma(tDa), ultimo = giornoRoma(tA);
  let ms = 0;
  let precChiuso = giornoChiuso(spostaGiorno(primo, -1), extra);
  for (let g = primo; g <= ultimo; g = spostaGiorno(g, 1)) {
    const chiuso = giornoChiuso(g, extra);
    if (!chiuso) {
      const inizio = Math.max(tDa, istanteRoma(g, precChiuso ? 9 : 0));
      const fine = Math.min(tA, istanteRoma(spostaGiorno(g, 1)));
      ms += Math.max(0, fine - inizio);
    }
    precChiuso = chiuso;
  }
  return ms / 3600000;
}

/* ---------- Lettura ---------- */
async function leggiChiusure() {
  const extra = new Set(CHIUSURE_NOTE);
  const { data } = await supabase.from("giorni_chiusura").select("giorno");
  (data || []).forEach((r) => extra.add(String(r.giorno).slice(0, 10)));
  return extra;
}

async function leggiCanali() {
  const regole = { ...CANALI_NOTI };
  const { data } = await supabase.from("lead_canali").select("canale, modo, ore_riassegnazione, solo_giorni_aperti, sollecito");
  (data || []).forEach((c) => {
    regole[c.canale] = { modo: c.modo, ore: c.ore_riassegnazione, solo_giorni_aperti: c.solo_giorni_aperti !== false, sollecito: c.sollecito };
  });
  return regole;
}

// Inizio del conteggio dei lead ancora «nuovi»: coalesce(conteggio_da, assegnato_il).
// lead_da_lavorare non restituisce queste colonne; lead_assegnazioni sì, con la stessa RLS
// (vedo_produttivita). Niente dati del cliente: solo id e date.
async function leggiInizi() {
  const inizi = new Map();
  const lotti = new Map(); // incarichi in scadenza: giorno di ingresso nel lotto settimanale
  for (let pag = 0; ; pag++) {
    const { data, error } = await supabase.from("lead_assegnazioni")
      .select("id, assegnato_il, conteggio_da, lotto_dal").eq("stato", "nuovo")
      .order("id").range(pag * 1000, pag * 1000 + 999);
    if (error) throw error;
    (data || []).forEach((r) => {
      inizi.set(String(r.id), r.conteggio_da || r.assegnato_il);
      if (r.lotto_dal) lotti.set(String(r.id), r.lotto_dal);
    });
    if (!data || data.length < 1000) return { inizi, lotti };
  }
}

// Tutto quello che serve per i tempi dei lead, letto una volta per pagina.
export async function leggiTempiLead() {
  const [extra, canali, { inizi, lotti }] = await Promise.all([
    leggiChiusure().catch(() => new Set(CHIUSURE_NOTE)),
    leggiCanali().catch(() => ({ ...CANALI_NOTI })),
    leggiInizi().catch(() => ({ inizi: new Map(), lotti: null })),
  ]);
  return { extra, canali, inizi, lotti };
}

// Incarico in scadenza non ancora entrato nel lotto settimanale: nessun conteggio, non è da fare oggi.
export const inAttesaLotto = (l, tempi) => l.canale === "scadenze" && l.stato === "nuovo" && !!tempi?.lotti && !tempi.lotti.has(String(l.id));

/* ---------- Tempo di un lead ---------- */
// Restituisce null se il lead non è «nuovo». Altrimenti:
//   pausa: oggi lo store è chiuso e il canale conta solo i giorni aperti;
//   ore: ore già contate; soglia: ore prima della riassegnazione o del sollecito (null se nessuna);
//   azione: "riassegnazione" | "sollecito" | null; rimaste: soglia − ore.
export function tempoLead(l, tempi, ora = Date.now()) {
  if (!l || l.stato !== "nuovo") return null;
  const extra = tempi?.extra || new Set(CHIUSURE_NOTE);
  const regola = tempi?.canali?.[l.canale] || CANALI_NOTI[l.canale] || { modo: "rating", ore: null, solo_giorni_aperti: true };
  const inizio = tempi?.inizi?.get(String(l.id)) || l.creato_il;
  const soloAperti = regola.solo_giorni_aperti !== false;
  const oggiChiuso = giornoChiuso(giornoRoma(ora), extra);
  const ore = soloAperti ? oreAperteDa(inizio, ora, extra) : Math.max(0, (ora - new Date(inizio).getTime()) / 3600000);
  const azione = regola.sollecito || regola.modo === "alternato" ? "sollecito" : regola.modo === "fisso" ? null : "riassegnazione";
  const soglia = azione === "sollecito" ? ORE_PREDEFINITE : azione ? (regola.ore ?? ORE_PREDEFINITE) : null;
  return {
    pausa: soloAperti && oggiChiuso, oggiChiuso, soloAperti, ore, soglia, azione,
    rimaste: soglia == null ? null : soglia - ore,
    futuro: new Date(inizio).getTime() > ora,
  };
}

// «29 giorni», «5 h», «40 min»
export function durataBreve(ore) {
  if (ore >= 48) return `${Math.floor(ore / 24)} giorni`;
  if (ore >= 1) return `${Math.floor(ore)} h`;
  return `${Math.max(1, Math.round(ore * 60))} min`;
}
