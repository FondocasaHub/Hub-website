import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { RiepilogoPersonale } from "./LeadAssegnati.jsx";
import LettereScaduti from "./LettereScaduti.jsx";
import LetteraProprietario from "./LetteraProprietario.jsx";
import { FONTI_LEAD, fonteLead } from "./fonteLead.js";
import { leggiTempiLead, tempoLead, inAttesaLotto, durataBreve, giornoChiuso, giornoRoma, CHIUSURE_NOTE } from "./oreAperte.js";

// I miei lead — richiesta di Nicola del 9/12/2026.
// I lead del sito assegnati in automatico (assegna_lead) diventano schede di lavoro:
// l'agente segna i passi (chiamato, appuntamento, valutazione consegnata, incarico,
// follow up con data, KO con motivo). Li vedono e aggiornano l'agente, il manager
// del suo team e lo Store Manager (stesse regole di vedo_produttivita).
// SQL: supabase/area-agenti-lead-lavorazione.sql

export const STATI_LEAD = [
  ["nuovo", "Da chiamare"],
  ["chiamato", "Chiamato"],
  ["lettera", "Lettera inviata"], // solo incarichi in scadenza
  ["appuntamento", "Appuntamento fissato"],
  ["valutazione", "Valutazione consegnata"],
  ["incarico", "Incarico"],
  ["follow_up", "Da effettuare follow up"],
  ["ko", "KO"],
];
export const MOTIVI_KO = ["Non risponde", "Non interessato", "Già con altra agenzia", "Fuori zona", "Altro"];
const CANALI = { listing: "Venditore", buyer: "Acquirente", mutuo: "Mutuo", privati: "Privato", scadenze: "Incarico in scadenza", costruttori: "Costruttori", lavora: "Candidatura", contatti: "Contatti", partner: "Partner WeUnit", "presidio-vendita": "Venditore", portali: "Acquirente", "portali-mutuo": "Mutuo", "portali-vendita": "Venditore" };
const FONTI = { zv60: "Zero Vincoli 60", "vendo-casa": "Vendo casa / Valutazione", lettera: "Lettera al proprietario", "cerca-casa": "Cerca casa", mutuo: "Mutuo", costruttori: "Costruttori", "brochure-development": "Brochure HUB Development", "lavora-con-noi": "Lavora con noi", contatti: "Contatti", "partner-weunit": "Partner WeUnit", presidio: "Chiamata in presidio", "immobiliare.it": "Immobiliare.it", idealista: "Idealista" };

const nomeStato = (s) => (STATI_LEAD.find(([k]) => k === s) || [s, s])[1];
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const dataIT = (iso) => (iso ? new Date(iso + (iso.length === 10 ? "T12:00" : "")).toLocaleDateString("it-IT") : "");
const dataOraIT = (iso) => (iso ? new Date(iso).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");

// Cosa richiede attenzione: nuovo non ancora lavorato, oppure follow up arrivato a scadenza.
export const daFare = (l) => l.stato === "nuovo" || (l.stato === "follow_up" && l.follow_up_il && l.follow_up_il <= oggi());

// Le risposte arrivano a pagine di 1000 righe: con gli incarichi in scadenza lo store ne supera il numero,
// e fermandosi alla prima pagina i lead meno recenti (privati compresi) resterebbero fuori.
async function leggiLead() {
  const righe = [];
  for (let pag = 0; ; pag++) {
    const { data, error } = await supabase.rpc("lead_da_lavorare")
      .order("creato_il", { ascending: false }).order("id", { ascending: false })
      .range(pag * 1000, pag * 1000 + 999);
    if (error) throw error;
    righe.push(...(data || []));
    if (!data || data.length < 1000) return righe;
  }
}

// tutti = lead da fare; portali = solo le richieste da Immobiliare.it e Idealista (casella della Home)
export async function quantiLeadDaFare() {
  try {
    const [lista, tempi] = await Promise.all([leggiLead(), leggiTempiLead()]);
    const fare = lista.filter((l) => daFare(l) && !inAttesaLotto(l, tempi));
    return { tutti: fare.length, portali: fare.filter((l) => fonteLead(l) === "portali").length };
  } catch { return { tutti: 0, portali: 0 }; }
}

// Fonte scelta: resta quando si apre una scheda e si torna all'elenco.
let ultimaFonte = "";
// Dalla casella «Richieste portali» della Home: apre l'elenco già filtrato.
export const apriFonte = (f) => { ultimaFonte = f; };

// Tempi dei lead (giorni di chiusura, regole dei canali, inizio del conteggio) e ora corrente,
// aggiornata ogni minuto perché il conto alla rovescia resti giusto a pagina aperta.
function useTempiLead() {
  const [tempi, setTempi] = useState(null);
  const [ora, setOra] = useState(Date.now());
  useEffect(() => {
    let vivo = true;
    leggiTempiLead().then((t) => { if (vivo) setTempi(t); });
    const timer = setInterval(() => setOra(Date.now()), 60000);
    return () => { vivo = false; clearInterval(timer); };
  }, []);
  return { tempi, ora };
}

// Lead «da chiamare»: ambra nelle prime 2 ore contate, poi rosso; accanto il tempo che manca
// alla riassegnazione (o al sollecito della buyer), «in ritardo» quando è passato,
// «in pausa: store chiuso» nei giorni di chiusura per i canali che contano solo i giorni aperti.
function Stato({ l, tempi, ora }) {
  let cls = "aa-ir-tag";
  let extra = "";
  if (inAttesaLotto(l, tempi)) return <span className={cls}>In attesa del prossimo lotto</span>;
  if (l.stato === "nuovo") {
    const t = tempoLead(l, tempi, ora);
    cls += t.pausa ? " aa-ir-ambra" : t.ore > 2 || (t.rimaste != null && t.rimaste <= 0) ? " aa-ir-rosso" : " aa-ir-ambra";
    if (t.pausa) extra = " · in pausa: store chiuso";
    else if (t.rimaste != null && t.rimaste <= 0) extra = " · in ritardo";
    else if (t.rimaste != null) extra = ` · ${durataBreve(t.rimaste)} ${t.azione === "sollecito" ? "al sollecito" : "alla riassegnazione"}`;
  }
  if (l.stato === "follow_up" && l.follow_up_il) {
    extra = ` · ${dataIT(l.follow_up_il)}`;
    if (l.follow_up_il <= oggi()) cls += " aa-ir-rosso";
  }
  if (l.stato === "ko") extra = l.ko_motivo ? ` · ${l.ko_motivo}` : "";
  return <span className={cls}>{nomeStato(l.stato)}{extra}</span>;
}

/* ---------------- Elenco ---------------- */
export function ElencoLead({ profilo, vai }) {
  const [lista, setLista] = useState(null);
  const [errore, setErrore] = useState("");
  const [filtro, setFiltro] = useState("aperti");
  const [agente, setAgente] = useState("");
  const [cerca, setCerca] = useState("");
  const [fonte, setFonte] = useState(ultimaFonte);
  const scegliFonte = (f) => { ultimaFonte = f; setFonte(f); };
  const vedeAltri = ["admin", "manager"].includes(profilo.ruolo);
  const { tempi, ora } = useTempiLead();
  const oggiChiuso = giornoChiuso(giornoRoma(ora), tempi?.extra || new Set(CHIUSURE_NOTE));

  useEffect(() => {
    leggiLead().then(setLista).catch((e) => { setErrore(e.message || String(e)); setLista([]); });
  }, []);

  const agenti = [...new Map((lista || []).map((l) => [l.user_id, l.agente_nome])).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1])));
  const daFareOra = (l) => daFare(l) && !inAttesaLotto(l, tempi);
  const nelLotto = (l) => l.canale === "scadenze" && l.stato === "nuovo" && !!tempi?.lotti?.has(String(l.id));
  const q = cerca.toLowerCase();
  const senzaFonte = (lista || []).filter((l) => {
    if (filtro === "dafare" && !daFareOra(l)) return false;
    if (filtro === "lotto" && !nelLotto(l)) return false;
    if (filtro === "aperti" && ["incarico", "ko"].includes(l.stato)) return false;
    if (STATI_LEAD.some(([k]) => k === filtro) && l.stato !== filtro) return false;
    if (agente && l.user_id !== agente) return false;
    if (q && !`${l.cliente_nome || ""} ${l.cliente_zona || ""} ${l.agente_nome || ""} ${l.cliente_telefono || ""}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const visibili = fonte ? senzaFonte.filter((l) => fonteLead(l) === fonte) : senzaFonte;
  const conLettera = fonte === "scaduti" || filtro === "lotto";
  const conta = (f) => (lista || []).filter((l) => (!fonte || fonteLead(l) === fonte) && f(l)).length;

  return (
    <>
      <button className="aa-link" onClick={() => vai("")}>← Home</button>
      <div className="aa-intestazione">
        <p className="aa-occhiello">{fonte === "portali" ? "Immobiliare.it e Idealista" : "Lead dal sito"}</p>
        <h1 className="aa-titolo">{fonte === "portali" ? "Richieste portali" : vedeAltri ? "Lead del team" : "I miei lead"}</h1>
        <p className="aa-sottotitolo">
          {fonte === "portali"
            ? "Acquirenti alla Buyer del team dell'immobile, mutui alla consulenza del credito, case da vendere al titolare dell'incarico."
            : "I lead del sito assegnati in automatico in base al rating."} Chiama il cliente appena arriva il lead
          e segna ogni passo: chiamato, appuntamento, valutazione consegnata, incarico, follow up o KO.
          Le ore per segnare lo stato si contano solo nei giorni di apertura dello store (domeniche e festivi esclusi).
          {vedeAltri && " Vedi i lead del tuo team" + (profilo.ruolo === "admin" ? " e di tutto lo store." : ".")}
        </p>
      </div>

      {oggiChiuso && (
        <p className="aa-box-info">
          <strong>Oggi lo store è chiuso.</strong> Il conteggio delle ore dei lead è in pausa e nessun lead viene riassegnato:
          riparte alle 9:00 del prossimo giorno di apertura. Fanno eccezione gli incarichi in scadenza: 30 giorni di calendario da quando entrano nel lotto settimanale.
        </p>
      )}

      {!vedeAltri && <RiepilogoPersonale profilo={profilo} />}

      <div className="aa-griglia-numeri" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
        {[
          ["Da fare oggi", conta(daFareOra), "dafare"],
          ["Lotto incarichi in scadenza", conta(nelLotto), "lotto"],
          ["Da chiamare", conta((l) => l.stato === "nuovo"), "nuovo"],
          ...(conLettera ? [["Lettere inviate", conta((l) => l.stato === "lettera"), "lettera"]] : []),
          ["Follow up", conta((l) => l.stato === "follow_up"), "follow_up"],
          ["Appuntamenti", conta((l) => l.stato === "appuntamento"), "appuntamento"],
          ["Incarichi", conta((l) => l.stato === "incarico"), "incarico"],
          ["KO", conta((l) => l.stato === "ko"), "ko"],
        ].map(([t, n, f]) => (
          <button key={f} className="aa-card" style={{ textAlign: "left", cursor: "pointer", outline: filtro === f ? "2px solid var(--gold)" : "none" }} onClick={() => setFiltro(filtro === f ? "aperti" : f)}>
            <small className="aa-nota">{t}</small><br /><strong style={{ fontSize: 26 }}>{lista === null ? "…" : n}</strong>
          </button>
        ))}
      </div>

      {(fonte === "scaduti" || filtro === "lotto") && lista && tempi && <LettereScaduti profilo={profilo} lotto={lista.filter(nelLotto)} agenti={agenti} vedeAltri={vedeAltri} />}

      <section className="aa-card">
        <div role="group" aria-label="Fonte del lead" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {[["", "Tutte le fonti"], ...FONTI_LEAD].map(([k, n]) => (
            <button key={k} type="button" className={`aa-btn${fonte === k ? " aa-btn-pieno" : ""}`} aria-pressed={fonte === k} onClick={() => scegliFonte(k)}>
              {n} ({lista === null ? "…" : k ? senzaFonte.filter((l) => fonteLead(l) === k).length : senzaFonte.length})
            </button>
          ))}
        </div>
        <div className="aa-form aa-form-riga" style={{ marginBottom: 12 }}>
          <label>Mostra
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="aperti">Aperti (esclusi incarico e KO)</option>
              <option value="dafare">Da fare oggi</option>
              <option value="lotto">Lotto incarichi in scadenza</option>
              <option value="">Tutti</option>
              {STATI_LEAD.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
          </label>
          {vedeAltri && agenti.length > 1 && (
            <label>Agente
              <select value={agente} onChange={(e) => setAgente(e.target.value)}>
                <option value="">Tutti</option>
                {agenti.map(([id, n]) => <option key={id} value={id}>{id === profilo.id ? "Tu" : n}</option>)}
              </select>
            </label>
          )}
          <input className="aa-cerca" placeholder="Cerca per cliente, zona, telefono o agente…" value={cerca} onChange={(e) => setCerca(e.target.value)} />
        </div>
        {errore && <p className="aa-errore">Non riesco a leggere i lead: {errore}</p>}
        {lista === null ? <p className="aa-nota">Caricamento…</p> : visibili.length === 0 ? (
          <p className="aa-nota">{lista.length ? "Nessun lead con questi filtri." : "Nessun lead assegnato per ora. Quando arriva un lead dal sito lo trovi qui e ricevi anche l'email."}</p>
        ) : (
          <div className="aa-scorri">
            <table className="aa-tabella aa-tabella-click">
              <thead><tr><th>Arrivato</th><th>Cliente</th><th>Tipo</th><th>Zona</th><th>Stato</th>{vedeAltri && <th>Agente</th>}{conLettera && <th>Lettera</th>}</tr></thead>
              <tbody>
                {visibili.map((l) => (
                  <tr key={l.id} onClick={() => vai(`lead/${l.id}`)}>
                    <td>{dataOraIT(l.creato_il)}</td>
                    <td><strong>{l.cliente_nome || "Senza nome"}</strong><br /><small className="aa-nota">{l.cliente_telefono || l.cliente_email || ""}</small></td>
                    <td>{CANALI[l.canale] || l.canale}<br /><small className="aa-nota">{FONTI[l.fonte] || l.fonte || ""}</small></td>
                    <td>{l.cliente_zona || "—"}</td>
                    <td><Stato l={l} tempi={tempi} ora={ora} /></td>
                    {vedeAltri && <td>{l.user_id === profilo.id ? "Tu" : l.agente_nome}<br /><small className="aa-nota">{l.agente_team || ""}</small></td>}
                    {conLettera && <td>{l.canale === "scadenze" && <button type="button" className="aa-btn" onClick={(e) => { e.stopPropagation(); letteraDaAprire = String(l.id); vai(`lead/${l.id}`); }}>Lettera</button>}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

/* ---------------- Scheda ---------------- */
// Id del lead aperto dal pulsante «Lettera» dell'elenco: la scheda si apre già su quella parte.
let letteraDaAprire = null;
const ETICHETTE = {
  obiettivo: "Obiettivo", tempi: "Tempistica", tempistiche: "Tempistiche", tipologia: "Tipologia", mq: "Metri quadri",
  piano: "Piano", ascensore: "Ascensore", stato: "Stato dell'immobile", budget: "Budget", budget_complessivo: "Budget complessivo",
  finalita: "Finalità", modalita_acquisto: "Modalità di acquisto", mutuo: "Mutuo", acquisto_vincolato_vendita: "Vincolato a una vendita",
  indirizzo_immobile: "Indirizzo immobile", indirizzo: "Indirizzo", categoria: "Modulo", pagina: "Pagina",
  riferimento: "Riferimento annuncio", immobile: "Immobile richiesto", prezzo: "Prezzo", titolare: "Titolare dell'incarico", risposta: "Risposta del cliente",
};
const NASCOSTI = new Set(["nome", "nome_solo", "cognome", "email", "telefono", "phone", "zona", "quartiere", "zone", "messaggio", "note",
  "marketing_consent", "chiamata_id", "consenso_marketing", "privacy", "fonte", "origine"]);

// Gli indirizzi web nel testo (es. il link all'annuncio degli incarichi in scadenza) diventano cliccabili e si aprono in una nuova scheda.
const URL_WEB = /(https?:\/\/[^\s]+?)(?=[.,;)]?(?:\s|$))/g;
function ConLink({ testo }) {
  const pezzi = String(testo ?? "").split(URL_WEB);
  return pezzi.map((p, i) => (i % 2 === 1 ? <a key={i} href={p} target="_blank" rel="noreferrer">{p}</a> : p));
}
const linkSicuro = (v) => (typeof v === "string" && /^https?:\/\//.test(v) ? v : null);

// Incarichi in scadenza: il consulente salva nome, cognome, telefono ed email (facoltativa) del proprietario,
// presi dalla notizia sviluppata su quell'immobile. Funzione lead_salva_proprietario (22/12/2026).
// WhatsApp vuole il prefisso internazionale: +39… o 0039… restano, un cellulare italiano scritto senza prefisso (3…) prende il 39.
const numeroWa = (t) => (t.startsWith("+") ? t.slice(1) : t.startsWith("00") ? t.slice(2) : /^3\d{8,9}$/.test(t) ? `39${t}` : t);
function DatiProprietario({ p }) {
  if (!p) return null;
  const t = (p.telefono || "").replace(/[^\d+]/g, "");
  return (
    <div style={{ margin: "12px 0", padding: "10px 12px", border: "1px solid var(--gold)", borderRadius: 6 }}>
      <p style={{ margin: 0 }}><strong>Proprietario:</strong> {[p.nome, p.cognome].filter(Boolean).join(" ")}</p>
      <p style={{ margin: "4px 0 0" }}><strong>Telefono:</strong> {t ? <a href={`tel:${t}`}>{p.telefono}</a> : "—"}
        {t && <> · <a href={`https://wa.me/${numeroWa(t)}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</p>
      <p style={{ margin: "4px 0 0" }}><strong>Email:</strong> {p.email ? <a href={`mailto:${p.email}`}>{p.email}</a> : "—"}</p>
    </div>
  );
}

function FormProprietario({ l, salvato }) {
  const p = l.dettagli?.proprietario || {};
  const [f, setF] = useState({ nome: p.nome || "", cognome: p.cognome || "", telefono: p.telefono || "", email: p.email || "" });
  const [msg, setMsg] = useState({ testo: "", errore: false });
  const [salvando, setSalvando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const salva = async () => {
    if (!f.nome.trim() || !f.cognome.trim() || !f.telefono.trim()) return setMsg({ testo: "Servono nome, cognome e telefono.", errore: true });
    setSalvando(true);
    const { error } = await supabase.rpc("lead_salva_proprietario", {
      p_id: l.id, p_nome: f.nome, p_cognome: f.cognome, p_telefono: f.telefono, p_email: f.email || null,
    });
    setSalvando(false);
    if (error) return setMsg({ testo: error.message, errore: true });
    setMsg({ testo: "Proprietario salvato.", errore: false });
    salvato();
  };
  return (
    <div className="aa-form" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--linea, #E8E2DA)" }}>
      <h3 className="aa-h2" style={{ fontSize: 16, margin: "0 0 4px" }}>Proprietario (dalla notizia)</h3>
      <p className="aa-nota" style={{ margin: "0 0 8px" }}>Quando hai sviluppato la notizia su questo immobile, inserisci qui i dati del proprietario.</p>
      <label className="aa-campo"><span>Nome</span><input value={f.nome} maxLength={80} autoComplete="off" onChange={set("nome")} /></label>
      <label className="aa-campo"><span>Cognome</span><input value={f.cognome} maxLength={80} autoComplete="off" onChange={set("cognome")} /></label>
      <label className="aa-campo"><span>Telefono</span><input type="tel" value={f.telefono} maxLength={25} autoComplete="off" onChange={set("telefono")} /></label>
      <label className="aa-campo"><span>Email (facoltativa)</span><input type="email" value={f.email} maxLength={200} autoComplete="off" onChange={set("email")} /></label>
      <button className="aa-btn" disabled={salvando} onClick={salva}>{salvando ? "Salvo…" : p.telefono ? "Aggiorna proprietario" : "Salva proprietario"}</button>
      {msg.testo && <p className={msg.errore ? "aa-errore" : "aa-ok"}>{msg.testo}</p>}
    </div>
  );
}

export function SchedaLead({ id, profilo, vai }) {
  const [l, setL] = useState(undefined);
  const [storico, setStorico] = useState([]);
  const [nuovo, setNuovo] = useState({ stato: "", nota: "", follow_up: "", ko_motivo: "" });
  const [msg, setMsg] = useState({ testo: "", errore: false });
  const [salvando, setSalvando] = useState(false);
  const { tempi, ora } = useTempiLead();
  const [inVista] = useState(() => { const si = letteraDaAprire === String(id); letteraDaAprire = null; return si; });

  const carica = async () => {
    const [{ data }, { data: ev }] = await Promise.all([
      supabase.rpc("lead_da_lavorare").eq("id", Number(id)),
      supabase.rpc("lead_storico", { p_id: Number(id) }),
    ]);
    setL((data || []).find((x) => String(x.id) === String(id)) || null);
    setStorico(ev || []);
  };
  useEffect(() => { carica(); }, [id]);

  if (l === undefined) return <p className="aa-nota">Caricamento…</p>;
  if (l === null) return <section className="aa-card"><p>Lead non trovato o non visibile per il tuo ruolo.</p><button className="aa-btn" onClick={() => vai("lead")}>Torna ai lead</button></section>;

  const segnaInviata = async () => {
    const { error } = await supabase.rpc("aggiorna_lead", { p_id: l.id, p_stato: "lettera", p_nota: null, p_follow_up: null, p_ko_motivo: null });
    if (error) return setMsg({ testo: error.message, errore: true });
    setMsg({ testo: "Esito «Lettera inviata» salvato.", errore: false });
    carica();
  };
  const salva = async () => {
    if (!nuovo.stato) return setMsg({ testo: "Scegli il nuovo stato.", errore: true });
    if (nuovo.stato === "follow_up" && !nuovo.follow_up) return setMsg({ testo: "Indica la data del richiamo.", errore: true });
    if (nuovo.stato === "ko" && !nuovo.ko_motivo) return setMsg({ testo: "Scegli il motivo del KO.", errore: true });
    if (nuovo.stato === "ko" && nuovo.ko_motivo === "Altro" && !nuovo.nota.trim()) return setMsg({ testo: "Scrivi il motivo nella nota.", errore: true });
    setSalvando(true);
    const { error } = await supabase.rpc("aggiorna_lead", {
      p_id: l.id, p_stato: nuovo.stato, p_nota: nuovo.nota || null,
      p_follow_up: nuovo.stato === "follow_up" ? nuovo.follow_up : null,
      p_ko_motivo: nuovo.stato === "ko" ? nuovo.ko_motivo : null,
    });
    setSalvando(false);
    if (error) return setMsg({ testo: error.message, errore: true });
    setNuovo({ stato: "", nota: "", follow_up: "", ko_motivo: "" });
    setMsg({ testo: "Salvato.", errore: false });
    carica();
  };

  const tel = (l.cliente_telefono || "").replace(/[^\d+]/g, "");
  const linkAnnuncio = linkSicuro(l.dettagli?.link);
  const altri = Object.entries(l.dettagli || {}).filter(([k, v]) => !NASCOSTI.has(k) && v !== null && v !== "" && typeof v !== "object");

  return (
    <>
      <button className="aa-link" onClick={() => vai("lead")}>← Lead</button>
      <div className="aa-intestazione">
        <p className="aa-occhiello">{CANALI[l.canale] || l.canale} · {FONTI[l.fonte] || l.fonte || "sito"} · arrivato il {dataOraIT(l.creato_il)}</p>
        <h1 className="aa-titolo">{l.cliente_nome || "Cliente senza nome"}</h1>
        <p className="aa-sottotitolo"><Stato l={l} tempi={tempi} ora={ora} />{l.user_id !== profilo.id && <> · assegnato a <strong>{l.agente_nome}</strong>{l.agente_team ? ` (${l.agente_team})` : ""}</>}</p>
      </div>

      <div className="aa-due-colonne">
        <section className="aa-card">
          <h2 className="aa-h2">Cliente</h2>
          <p><strong>Telefono:</strong> {l.cliente_telefono ? <a href={`tel:${tel}`}>{l.cliente_telefono}</a> : "—"}
            {tel && <> · <a href={`https://wa.me/${tel.replace(/^\+/, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</p>
          <p><strong>Email:</strong> {l.cliente_email ? <a href={`mailto:${l.cliente_email}`}>{l.cliente_email}</a> : "—"}</p>
          <p><strong>Zona:</strong> {l.cliente_zona || "—"}</p>
          {l.canale === "scadenze" && <DatiProprietario p={l.dettagli?.proprietario} />}
          {linkAnnuncio && (
            <p><a className="aa-btn aa-btn-pieno" href={linkAnnuncio} target="_blank" rel="noreferrer">Apri l'annuncio{l.dettagli?.portale ? ` su ${l.dettagli.portale === "idealista" ? "Idealista" : "Immobiliare.it"}` : ""} ↗</a></p>
          )}
          {l.messaggio && <p style={{ whiteSpace: "pre-line" }}><strong>Messaggio:</strong> <ConLink testo={l.messaggio} /></p>}
          {altri.length > 0 && (
            <table className="aa-tabella" style={{ marginTop: 8 }}>
              <tbody>{altri.map(([k, v]) => (
                <tr key={k}><td className="aa-nota">{ETICHETTE[k] || k.replace(/_/g, " ")}</td>
                  <td>{k === "titolo" && linkAnnuncio
                    ? <a href={linkAnnuncio} target="_blank" rel="noreferrer">{String(v)}</a>
                    : <ConLink testo={v} />}</td></tr>
              ))}</tbody>
            </table>
          )}
          <p className="aa-nota" style={{ marginTop: 12 }}>Registra il cliente anche in Vendilo con la fonte del lead.</p>
        </section>

        <section className="aa-card">
          <h2 className="aa-h2">Aggiorna il lead</h2>
          <div className="aa-form">
            <div className="aa-radio" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {STATI_LEAD.filter(([k]) => k !== "nuovo" && (k !== "lettera" || l.canale === "scadenze")).map(([k, n]) => (
                <button key={k} type="button" className={`aa-btn${nuovo.stato === k ? " aa-btn-pieno" : ""}`} onClick={() => setNuovo({ ...nuovo, stato: k })}>{n}</button>
              ))}
            </div>
            {nuovo.stato === "follow_up" && (
              <label className="aa-campo"><span>Data del richiamo</span>
                <input type="date" min={oggi()} value={nuovo.follow_up} onChange={(e) => setNuovo({ ...nuovo, follow_up: e.target.value })} />
              </label>
            )}
            {nuovo.stato === "ko" && (
              <label className="aa-campo"><span>Motivo del KO</span>
                <select value={nuovo.ko_motivo} onChange={(e) => setNuovo({ ...nuovo, ko_motivo: e.target.value })}>
                  <option value="">Scegli…</option>
                  {MOTIVI_KO.map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
            )}
            <label className="aa-campo aa-campo-largo"><span>Nota {nuovo.stato === "ko" && nuovo.ko_motivo === "Altro" ? "(obbligatoria)" : "(facoltativa)"}</span>
              <textarea rows={3} value={nuovo.nota} placeholder="Cosa vi siete detti, prossimo passo, data dell'appuntamento…" onChange={(e) => setNuovo({ ...nuovo, nota: e.target.value })} />
            </label>
            <button className="aa-btn aa-btn-pieno" disabled={salvando} onClick={salva}>{salvando ? "Salvo…" : "Salva il passo"}</button>
            {msg.testo && <p className={msg.errore ? "aa-errore" : "aa-ok"}>{msg.testo}</p>}
          </div>
          {l.canale === "scadenze" && <FormProprietario key={l.id} l={l} salvato={carica} />}
          {l.canale === "scadenze" && l.agente_nome && <LetteraProprietario key={`lettera-${l.id}`} l={l} profilo={profilo} inVista={inVista} salvato={carica} segnaInviata={segnaInviata} />}
        </section>
      </div>

      <section className="aa-card">
        <h2 className="aa-h2">Storico</h2>
        {storico.length === 0 ? <p className="aa-nota">Ancora nessun passo registrato.</p> : (
          <ul className="aa-agenda">
            {storico.map((e, i) => (
              <li key={i}>
                <strong>{dataOraIT(e.creato_il)}</strong> · {e.autore_nome}
                {e.stato && <> · {nomeStato(e.stato)}</>}
                {e.follow_up_il && <> · richiamo il {dataIT(e.follow_up_il)}</>}
                {e.ko_motivo && <> · {e.ko_motivo}</>}
                {e.nota && <div className="aa-nota" style={{ whiteSpace: "pre-line" }}>{e.nota}</div>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
