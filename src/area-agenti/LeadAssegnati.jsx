import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

// Lead assegnati — cruscotto per Store Manager e Team Manager (richiesta del 10/12/2026).
// Legge public.lead_assegnazioni: il filtro dei dati lo fa la RLS
// (lead_assegnazioni_lettura → vedo_produttivita): l'admin vede tutto,
// il manager solo il proprio team. Qui non si ripetono quei controlli.
// chiave_lead e i dati del cliente non vengono mai letti.

const ETICHETTE_CANALI = { listing: "Vendo casa / ZV60", buyer: "Cerca casa", mutuo: "Mutuo", privati: "Privati dai portali", scadenze: "Incarichi in scadenza", costruttori: "Costruttori", lavora: "Candidatura", contatti: "Contatti", partner: "Partner WeUnit", "presidio-vendita": "Vendita dal presidio", portali: "Richieste portali", "portali-mutuo": "Mutuo dai portali", "portali-vendita": "Vendita dai portali" };
const ORDINE_CANALI = ["listing", "buyer", "mutuo"];
const FONTI = { zv60: "Zero Vincoli 60", "vendo-casa": "Vendo casa / Valutazione", lettera: "Lettera al proprietario", "cerca-casa": "Cerca casa", mutuo: "Mutuo", costruttori: "Costruttori", "brochure-development": "Brochure HUB Development", "lavora-con-noi": "Lavora con noi", contatti: "Contatti", "partner-weunit": "Partner WeUnit", presidio: "Chiamata in presidio" };
const LIVELLI = { store_manager: "Store Manager", team_manager: "Team Manager", senior: "Senior", junior: "Junior", new: "New", buyer: "Buyer" };
const TZ = "Europe/Rome";

const nomeCanale = (c) => ETICHETTE_CANALI[c] || c;
const nomeFonte = (f) => FONTI[f] || f || "—";
const nomeLivello = (l) => LIVELLI[l] || l || "—";

/* ---------- Date nel fuso di Roma ---------- */
const oggiRoma = () => new Date().toLocaleDateString("sv-SE", { timeZone: TZ }); // AAAA-MM-GG
function spostaGiorni(giorno, n) {
  const d = new Date(`${giorno}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Istante UTC della mezzanotte di Roma del giorno indicato (gestisce l'ora legale).
function mezzanotteRoma(giorno) {
  const [y, m, d] = giorno.split("-").map(Number);
  let t = Date.UTC(y, m - 1, d);
  for (let i = 0; i < 2; i++) {
    const parti = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(t)).map((p) => [p.type, p.value]));
    const comeRoma = Date.UTC(+parti.year, +parti.month - 1, +parti.day, +parti.hour, +parti.minute);
    t -= comeRoma - Date.UTC(y, m - 1, d);
  }
  return new Date(t).toISOString();
}
function intervallo(periodo, dal, al) {
  const oggi = oggiRoma();
  const inizioMese = oggi.slice(0, 8) + "01";
  if (periodo === "mese") return [inizioMese, spostaGiorni(oggi, 1)];
  if (periodo === "mese-prec") {
    const d = new Date(`${inizioMese}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return [d.toISOString().slice(0, 10), inizioMese];
  }
  if (periodo === "90") return [spostaGiorni(oggi, -89), spostaGiorni(oggi, 1)];
  if (dal && al && dal <= al) return [dal, spostaGiorni(al, 1)];
  return null;
}
const dataOraRoma = (iso) => new Date(iso).toLocaleString("it-IT", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const dataRoma = (iso) => new Date(iso).toLocaleDateString("it-IT", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
const oraRoma = (iso) => new Date(iso).toLocaleTimeString("it-IT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const percentuale = (q) => (q == null ? "—" : `${(Number(q) * 100).toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`);
const decimale = (n) => Number(n).toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/* ---------- Lettura dati ---------- */
async function leggiAssegnazioni(da, a) {
  const righe = [];
  for (let pag = 0; ; pag++) {
    const { data, error } = await supabase
      .from("lead_assegnazioni")
      .select("id, creato_il, canale, fonte, user_id, quota")
      .gte("creato_il", da).lt("creato_il", a)
      .order("creato_il", { ascending: false })
      .range(pag * 1000, pag * 1000 + 999);
    if (error) throw error;
    righe.push(...(data || []));
    if (!data || data.length < 1000) return righe;
  }
}

// Nome, team, livello e stato degli agenti. La tabella profiles risponde per intero solo
// all'admin; per il manager i colleghi attivi arrivano da colleghi_immobili() (già esistente).
async function leggiAgenti(ids) {
  const mappa = new Map();
  if (!ids.length) return mappa;
  const { data } = await supabase.from("profiles").select("id, nome, team, livello, attivo").in("id", ids);
  (data || []).forEach((p) => mappa.set(p.id, p));
  if (ids.some((id) => !mappa.has(id))) {
    const { data: colleghi } = await supabase.rpc("colleghi_immobili");
    (colleghi || []).forEach((p) => { if (!mappa.has(p.id)) mappa.set(p.id, { ...p, attivo: true }); });
  }
  ids.forEach((id) => { if (!mappa.has(id)) mappa.set(id, { id, nome: "Collaboratore non attivo", team: null, livello: null, attivo: false }); });
  return mappa;
}

/* ---------- CSV ---------- */
function cellaCsv(v) {
  const s = v == null ? "" : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function scaricaCsv(nomeFile, blocchi) {
  const testo = blocchi.map((righe) => righe.map((r) => r.map(cellaCsv).join(";")).join("\r\n")).join("\r\n\r\n");
  const blob = new Blob(["﻿" + testo], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nomeFile;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Pagina ---------- */
const COLONNE = [
  ["nome", "Agente"], ["team", "Team"], ["livello", "Livello"],
  ...ORDINE_CANALI.map((c) => [c, nomeCanale(c)]),
  ["totale", "Totale"], ["quota", "Quota attesa"], ["attesi", "Attesi"], ["scostamento", "Scostamento"],
];

export default function LeadAssegnati({ profilo, vai }) {
  const isAdmin = profilo.ruolo === "admin";
  const [periodo, setPeriodo] = useState("mese");
  const [dal, setDal] = useState("");
  const [al, setAl] = useState("");
  const [canale, setCanale] = useState("");
  const [team, setTeam] = useState("");
  const [agente, setAgente] = useState("");
  const [righe, setRighe] = useState(null);
  const [agenti, setAgenti] = useState(new Map());
  const [canaliDb, setCanaliDb] = useState([]);
  const [errore, setErrore] = useState("");
  const [ordine, setOrdine] = useState({ col: "totale", su: false });
  const [tutte, setTutte] = useState(false);

  const range = intervallo(periodo, dal, al);
  const chiaveRange = range ? range.join("|") : "";

  // Canali configurati (la tabella è leggibile dall'admin; per gli altri restano i tre canali standard)
  useEffect(() => {
    supabase.from("lead_canali").select("canale, modo, livelli, note").then(({ data }) => setCanaliDb(data || []));
  }, []);

  useEffect(() => {
    if (!range) return;
    let vivo = true;
    setRighe(null); setErrore("");
    (async () => {
      try {
        const r = await leggiAssegnazioni(mezzanotteRoma(range[0]), mezzanotteRoma(range[1]));
        const m = await leggiAgenti([...new Set(r.map((x) => x.user_id).filter(Boolean))]);
        if (vivo) { setAgenti(m); setRighe(r); }
      } catch (e) {
        if (vivo) { setErrore(e.message || String(e)); setRighe([]); }
      }
    })();
    return () => { vivo = false; };
  }, [chiaveRange]); // eslint-disable-line react-hooks/exhaustive-deps

  const canali = useMemo(() => {
    const extra = canaliDb.map((c) => c.canale).filter((c) => !ORDINE_CANALI.includes(c));
    return [...ORDINE_CANALI, ...extra];
  }, [canaliDb]);
  const ag = (id) => agenti.get(id) || { nome: "—", team: null, livello: null, attivo: false };

  // Opzioni dei filtri
  const teams = useMemo(() => [...new Set([...agenti.values()].map((p) => p.team).filter(Boolean))].sort(), [agenti]);
  const opzioniAgenti = useMemo(() => [...agenti.values()]
    .filter((p) => !team || p.team === team)
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome), "it")), [agenti, team]);
  useEffect(() => { if (agente && !opzioniAgenti.some((p) => p.id === agente)) setAgente(""); }, [opzioniAgenti, agente]);

  // Righe filtrate
  const filtrate = useMemo(() => (righe || []).filter((r) => {
    if (canale && r.canale !== canale) return false;
    if (team && ag(r.user_id).team !== team) return false;
    if (agente && r.user_id !== agente) return false;
    return true;
  }), [righe, canale, team, agente, agenti]); // eslint-disable-line react-hooks/exhaustive-deps

  const perCanale = (lista) => Object.fromEntries(canali.map((c) => [c, lista.filter((r) => r.canale === c).length]));
  const riepilogo = perCanale(filtrate);

  // Totale del canale nel periodo, su tutti i lead visibili (base per i lead attesi).
  const baseCanale = perCanale(righe || []);

  const tabella = useMemo(() => {
    const perAgente = new Map();
    // righe ordinate dalla più recente: la prima quota incontrata è l'ultima del periodo
    filtrate.forEach((r) => {
      if (!perAgente.has(r.user_id)) perAgente.set(r.user_id, { conti: {}, quote: {} });
      const x = perAgente.get(r.user_id);
      x.conti[r.canale] = (x.conti[r.canale] || 0) + 1;
      if (x.quote[r.canale] === undefined && r.quota != null) x.quote[r.canale] = Number(r.quota);
    });
    return [...perAgente.entries()].map(([id, x]) => {
      const p = ag(id);
      const totale = Object.values(x.conti).reduce((s, n) => s + n, 0);
      const attesi = Object.entries(x.quote).reduce((s, [c, q]) => s + q * (baseCanale[c] || 0), 0);
      const quoteCanali = canali.filter((c) => x.quote[c] !== undefined);
      return {
        id, nome: p.nome || "—", team: p.team || "", livello: p.livello || "", attivo: p.attivo !== false,
        ...Object.fromEntries(canali.map((c) => [c, x.conti[c] || 0])),
        totale, quote: x.quote, quoteCanali,
        quota: quoteCanali.length === 1 ? x.quote[quoteCanali[0]] : quoteCanali.reduce((s, c) => s + x.quote[c], 0),
        attesi, scostamento: totale - attesi,
      };
    });
  }, [filtrate, agenti, canali]); // eslint-disable-line react-hooks/exhaustive-deps

  const ordinata = [...tabella].sort((a, b) => {
    const va = a[ordine.col], vb = b[ordine.col];
    const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va ?? "").localeCompare(String(vb ?? ""), "it");
    return ordine.su ? cmp : -cmp;
  });
  const clicColonna = (col) => setOrdine((o) => ({ col, su: o.col === col ? !o.su : ["nome", "team", "livello"].includes(col) }));

  const elenco = tutte ? filtrate : filtrate.slice(0, 50);
  const vuoto = righe !== null && filtrate.length === 0;

  const testoQuota = (r) => r.quoteCanali.length === 0 ? "—"
    : r.quoteCanali.length === 1 ? percentuale(r.quote[r.quoteCanali[0]])
    : r.quoteCanali.map((c) => `${nomeCanale(c)} ${percentuale(r.quote[c])}`).join(" · ");

  const esporta = () => {
    const [d, a] = range;
    const etichettaPeriodo = `${d.split("-").reverse().join("/")} – ${spostaGiorni(a, -1).split("-").reverse().join("/")}`;
    scaricaCsv(`lead-assegnati_${d}_${spostaGiorni(a, -1)}.csv`, [
      [["Lead assegnati"], ["Periodo", etichettaPeriodo], ["Canale", canale ? nomeCanale(canale) : "Tutti"], ["Team", team || "Tutti"], ["Agente", agente ? ag(agente).nome : "Tutti"], ["Totale lead", filtrate.length]],
      [["Agente", "Team", "Livello", "Attivo", ...canali.map(nomeCanale), "Totale", "Quota attesa", "Attesi", "Scostamento"],
        ...ordinata.map((r) => [r.nome, r.team, nomeLivello(r.livello), r.attivo ? "Sì" : "No", ...canali.map((c) => r[c]), r.totale, testoQuota(r), decimale(r.attesi), decimale(r.scostamento)])],
      [["Data", "Ora", "Canale", "Fonte", "Agente", "Team"],
        ...filtrate.map((r) => [dataRoma(r.creato_il), oraRoma(r.creato_il), nomeCanale(r.canale), nomeFonte(r.fonte), ag(r.user_id).nome, ag(r.user_id).team || ""])],
    ]);
  };

  return (
    <div className="la">
      <button className="aa-link" onClick={() => vai("")}>← Home</button>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Lead dal sito</p>
        <h1 className="aa-titolo">Lead assegnati</h1>
        <p className="aa-sottotitolo">
          Quanti lead ha ricevuto ogni agente, per canale, rispetto alla quota attesa. Cerca casa: rotazione 1 a 1 tra le buyer, i lead dei siti immobile alla buyer del team dell'incarico.
          {isAdmin ? " Vedi tutto lo store." : " Vedi i lead del tuo team."}
        </p>
      </div>

      <section className="aa-card">
        <div className="aa-form aa-form-riga">
          <label>Periodo
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              <option value="mese">Mese corrente</option>
              <option value="mese-prec">Mese precedente</option>
              <option value="90">Ultimi 90 giorni</option>
              <option value="libero">Intervallo libero</option>
            </select>
          </label>
          {periodo === "libero" && (
            <>
              <label>Dal<input type="date" value={dal} max={al || undefined} onChange={(e) => setDal(e.target.value)} /></label>
              <label>Al<input type="date" value={al} min={dal || undefined} onChange={(e) => setAl(e.target.value)} /></label>
            </>
          )}
          <label>Canale
            <select value={canale} onChange={(e) => setCanale(e.target.value)}>
              <option value="">Tutti</option>
              {canali.map((c) => <option key={c} value={c}>{nomeCanale(c)}</option>)}
            </select>
          </label>
          {isAdmin && (
            <label>Team
              <select value={team} onChange={(e) => setTeam(e.target.value)}>
                <option value="">Tutti</option>
                {teams.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          )}
          <label>Agente
            <select value={agente} onChange={(e) => setAgente(e.target.value)}>
              <option value="">Tutti</option>
              {opzioniAgenti.map((p) => <option key={p.id} value={p.id}>{p.nome}{p.attivo === false ? " (non attivo)" : ""}</option>)}
            </select>
          </label>
          <button className="aa-btn aa-btn-pieno" onClick={esporta} disabled={!range || righe === null || vuoto}>Esporta CSV</button>
        </div>
        {periodo === "libero" && !range && <p className="aa-nota">Scegli le date di inizio e fine del periodo.</p>}
        {errore && <p className="aa-errore">Non riesco a leggere i lead assegnati: {errore}</p>}
      </section>

      <div className="la-riquadri">
        <div className="la-riquadro la-totale"><span>Lead totali del periodo</span><strong>{righe === null ? "…" : filtrate.length}</strong></div>
        {canali.map((c) => (
          <div key={c} className={`la-riquadro${canale && canale !== c ? " la-spento" : ""}`}>
            <span>{nomeCanale(c)}</span><strong>{righe === null ? "…" : riepilogo[c]}</strong>
          </div>
        ))}
      </div>

      <section className="aa-card">
        <h2 className="aa-h2">Lead per agente</h2>
        {righe === null ? <p className="aa-nota">Caricamento…</p> : vuoto ? (
          <p className="la-vuoto">Nessun lead assegnato nel periodo</p>
        ) : (
          <>
            <div className="aa-scorri">
              <table className="aa-tabella la-tabella">
                <thead>
                  <tr>
                    {COLONNE.map(([col, titolo]) => (
                      <th key={col} className={col === "nome" || col === "team" || col === "livello" ? "" : "la-num"} aria-sort={ordine.col === col ? (ordine.su ? "ascending" : "descending") : "none"}>
                        <button className="la-ordina" onClick={() => clicColonna(col)}>
                          {titolo}{ordine.col === col ? (ordine.su ? " ▲" : " ▼") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ordinata.map((r) => (
                    <tr key={r.id} className={r.attivo ? "" : "la-inattivo"}>
                      <td><strong>{r.nome}</strong>{!r.attivo && <small className="aa-nota"> · non attivo</small>}</td>
                      <td>{r.team || "—"}</td>
                      <td>{nomeLivello(r.livello)}</td>
                      {canali.map((c) => <td key={c} className="la-num">{r[c]}</td>)}
                      <td className="la-num"><strong>{r.totale}</strong></td>
                      <td className="la-num">{r.quoteCanali.length > 1
                        ? r.quoteCanali.map((c) => <div key={c}><small className="aa-nota">{nomeCanale(c)}</small> {percentuale(r.quote[c])}</div>)
                        : testoQuota(r)}</td>
                      <td className="la-num">{decimale(r.attesi)}</td>
                      <td className={`la-num ${r.scostamento >= 0.5 ? "la-piu" : r.scostamento <= -0.5 ? "la-meno" : ""}`}>
                        {r.scostamento > 0 ? "+" : ""}{decimale(r.scostamento)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="aa-nota">
              Quota attesa: l'ultima quota con cui l'agente ha ricevuto un lead nel periodo (per ogni canale).
              Attesi: quota × lead del canale nel periodo{isAdmin ? " in tutto lo store" : " visibili nel tuo team"}.
              Scostamento: ricevuti meno attesi.
            </p>
          </>
        )}
      </section>

      <section className="aa-card">
        <h2 className="aa-h2">Ultime assegnazioni</h2>
        {righe === null ? <p className="aa-nota">Caricamento…</p> : vuoto ? (
          <p className="la-vuoto">Nessun lead assegnato nel periodo</p>
        ) : (
          <>
            <div className="aa-scorri">
              <table className="aa-tabella">
                <thead><tr><th>Data e ora</th><th>Canale</th><th>Fonte</th><th>Agente</th><th>Team</th></tr></thead>
                <tbody>
                  {elenco.map((r) => {
                    const p = ag(r.user_id);
                    return (
                      <tr key={r.id} className={p.attivo === false ? "la-inattivo" : ""}>
                        <td>{dataOraRoma(r.creato_il)}</td>
                        <td>{nomeCanale(r.canale)}</td>
                        <td>{nomeFonte(r.fonte)}</td>
                        <td>{p.nome}</td>
                        <td>{p.team || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtrate.length > 50 && (
              <button className="aa-btn" onClick={() => setTutte(!tutte)}>
                {tutte ? "Mostra solo le ultime 50" : `Mostra tutte (${filtrate.length})`}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/* ---------- Riepilogo personale (pagina «I miei lead» dell'agente) ---------- */
// Solo i lead dell'agente collegato: la RLS gli restituisce comunque solo i suoi.
// Il totale dello store non è visibile all'agente, quindi qui niente «attesi»: solo la quota.
export function RiepilogoPersonale({ profilo }) {
  const [periodo, setPeriodo] = useState("mese");
  const [righe, setRighe] = useState(null);
  const [errore, setErrore] = useState("");
  const range = intervallo(periodo);

  useEffect(() => {
    let vivo = true;
    setRighe(null); setErrore("");
    supabase.from("lead_assegnazioni")
      .select("id, creato_il, canale, quota")
      .eq("user_id", profilo.id)
      .gte("creato_il", mezzanotteRoma(range[0])).lt("creato_il", mezzanotteRoma(range[1]))
      .order("creato_il", { ascending: false })
      .then(({ data, error }) => {
        if (!vivo) return;
        if (error) setErrore(error.message);
        setRighe(data || []);
      });
    return () => { vivo = false; };
  }, [periodo, profilo.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const conta = (c) => (righe || []).filter((r) => r.canale === c).length;
  const quote = {};
  (righe || []).forEach((r) => { if (quote[r.canale] === undefined && r.quota != null) quote[r.canale] = Number(r.quota); });
  const canaliQuota = ORDINE_CANALI.filter((c) => quote[c] !== undefined);

  return (
    <section className="aa-card la">
      <div className="la-testa">
        <h2 className="aa-h2">I tuoi numeri</h2>
        <select value={periodo} onChange={(e) => setPeriodo(e.target.value)} aria-label="Periodo">
          <option value="mese">Mese corrente</option>
          <option value="mese-prec">Mese precedente</option>
          <option value="90">Ultimi 90 giorni</option>
        </select>
      </div>
      {errore && <p className="aa-errore">Non riesco a leggere i tuoi numeri: {errore}</p>}
      <div className="la-riquadri">
        <div className="la-riquadro la-totale"><span>Lead ricevuti</span><strong>{righe === null ? "…" : righe.length}</strong></div>
        {ORDINE_CANALI.map((c) => (
          <div key={c} className="la-riquadro"><span>{nomeCanale(c)}</span><strong>{righe === null ? "…" : conta(c)}</strong></div>
        ))}
      </div>
      {righe !== null && righe.length === 0 ? (
        <p className="aa-nota">Nessun lead assegnato nel periodo.</p>
      ) : canaliQuota.length > 0 && (
        <p className="aa-nota">
          Quota attesa: {canaliQuota.map((c) => `${nomeCanale(c)} ${percentuale(quote[c])}`).join(" · ")}.
          È la parte dei lead del canale che ti spetta (ultimo valore del periodo):
          per Vendo casa dipende dal tuo rating del mese precedente; Cerca casa va a rotazione 1 a 1 tra le buyer, e i lead dei siti immobile alla buyer del team che ha l'incarico.
        </p>
      )}
    </section>
  );
}

// Numeri del mese corrente per la card «I miei lead» della home dell'agente.
export async function numeriMeseAgente(userId) {
  const [dal, al] = intervallo("mese");
  const { data, error } = await supabase.from("lead_assegnazioni")
    .select("canale").eq("user_id", userId)
    .gte("creato_il", mezzanotteRoma(dal)).lt("creato_il", mezzanotteRoma(al));
  if (error || !data) return null;
  const perCanale = [...ORDINE_CANALI, "portali", "portali-mutuo", "portali-vendita"].map((c) => [nomeCanale(c), data.filter((r) => r.canale === c).length]).filter(([, n]) => n > 0);
  return { totale: data.length, perCanale };
}
