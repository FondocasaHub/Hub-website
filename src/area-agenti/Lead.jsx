import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { RiepilogoPersonale } from "./LeadAssegnati.jsx";

// I miei lead — richiesta di Nicola del 9/12/2026.
// I lead del sito assegnati in automatico (assegna_lead) diventano schede di lavoro:
// l'agente segna i passi (chiamato, appuntamento, valutazione consegnata, incarico,
// follow up con data, KO con motivo). Li vedono e aggiornano l'agente, il manager
// del suo team e lo Store Manager (stesse regole di vedo_produttivita).
// SQL: supabase/area-agenti-lead-lavorazione.sql

export const STATI_LEAD = [
  ["nuovo", "Da chiamare"],
  ["chiamato", "Chiamato"],
  ["appuntamento", "Appuntamento fissato"],
  ["valutazione", "Valutazione consegnata"],
  ["incarico", "Incarico"],
  ["follow_up", "Da effettuare follow up"],
  ["ko", "KO"],
];
export const MOTIVI_KO = ["Non risponde", "Non interessato", "Già con altra agenzia", "Fuori zona", "Altro"];
const CANALI = { listing: "Venditore", buyer: "Acquirente", mutuo: "Mutuo", privati: "Privato", scadenze: "Incarico in scadenza" };
const FONTI = { zv60: "Zero Vincoli 60", "vendo-casa": "Vendo casa / Valutazione", "cerca-casa": "Cerca casa", mutuo: "Mutuo" };

const nomeStato = (s) => (STATI_LEAD.find(([k]) => k === s) || [s, s])[1];
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const dataIT = (iso) => (iso ? new Date(iso + (iso.length === 10 ? "T12:00" : "")).toLocaleDateString("it-IT") : "");
const dataOraIT = (iso) => (iso ? new Date(iso).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const oreDa = (iso) => (iso ? (Date.now() - new Date(iso).getTime()) / 3600000 : 0);

// Cosa richiede attenzione: nuovo non ancora lavorato, oppure follow up arrivato a scadenza.
export const daFare = (l) => l.stato === "nuovo" || (l.stato === "follow_up" && l.follow_up_il && l.follow_up_il <= oggi());

export async function quantiLeadDaFare() {
  const { data, error } = await supabase.rpc("lead_da_lavorare");
  if (error || !data) return 0;
  return data.filter(daFare).length;
}

function Stato({ l }) {
  let cls = "aa-ir-tag";
  let extra = "";
  if (l.stato === "nuovo") { cls += oreDa(l.creato_il) > 2 ? " aa-ir-rosso" : " aa-ir-ambra"; }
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
  const vedeAltri = ["admin", "manager"].includes(profilo.ruolo);

  useEffect(() => {
    supabase.rpc("lead_da_lavorare").then(({ data, error }) => {
      if (error) setErrore(error.message);
      setLista(data || []);
    });
  }, []);

  const agenti = [...new Map((lista || []).map((l) => [l.user_id, l.agente_nome])).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1])));
  const q = cerca.toLowerCase();
  const visibili = (lista || []).filter((l) => {
    if (filtro === "dafare" && !daFare(l)) return false;
    if (filtro === "aperti" && ["incarico", "ko"].includes(l.stato)) return false;
    if (STATI_LEAD.some(([k]) => k === filtro) && l.stato !== filtro) return false;
    if (agente && l.user_id !== agente) return false;
    if (q && !`${l.cliente_nome || ""} ${l.cliente_zona || ""} ${l.agente_nome || ""} ${l.cliente_telefono || ""}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const conta = (f) => (lista || []).filter(f).length;

  return (
    <>
      <button className="aa-link" onClick={() => vai("")}>← Home</button>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Lead dal sito</p>
        <h1 className="aa-titolo">{vedeAltri ? "Lead del team" : "I miei lead"}</h1>
        <p className="aa-sottotitolo">
          I lead del sito assegnati in automatico in base al rating. Chiama il cliente appena arriva il lead
          e segna ogni passo: chiamato, appuntamento, valutazione consegnata, incarico, follow up o KO.
          {vedeAltri && " Vedi i lead del tuo team" + (profilo.ruolo === "admin" ? " e di tutto lo store." : ".")}
        </p>
      </div>

      {!vedeAltri && <RiepilogoPersonale profilo={profilo} />}

      <div className="aa-griglia-numeri" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
        {[
          ["Da fare oggi", conta(daFare), "dafare"],
          ["Da chiamare", conta((l) => l.stato === "nuovo"), "nuovo"],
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

      <section className="aa-card">
        <div className="aa-form aa-form-riga" style={{ marginBottom: 12 }}>
          <label>Mostra
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="aperti">Aperti (esclusi incarico e KO)</option>
              <option value="dafare">Da fare oggi</option>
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
              <thead><tr><th>Arrivato</th><th>Cliente</th><th>Tipo</th><th>Zona</th><th>Stato</th>{vedeAltri && <th>Agente</th>}</tr></thead>
              <tbody>
                {visibili.map((l) => (
                  <tr key={l.id} onClick={() => vai(`lead/${l.id}`)}>
                    <td>{dataOraIT(l.creato_il)}</td>
                    <td><strong>{l.cliente_nome || "Senza nome"}</strong><br /><small className="aa-nota">{l.cliente_telefono || l.cliente_email || ""}</small></td>
                    <td>{CANALI[l.canale] || l.canale}<br /><small className="aa-nota">{FONTI[l.fonte] || l.fonte || ""}</small></td>
                    <td>{l.cliente_zona || "—"}</td>
                    <td><Stato l={l} /></td>
                    {vedeAltri && <td>{l.user_id === profilo.id ? "Tu" : l.agente_nome}<br /><small className="aa-nota">{l.agente_team || ""}</small></td>}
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
const ETICHETTE = {
  obiettivo: "Obiettivo", tempi: "Tempistica", tempistiche: "Tempistiche", tipologia: "Tipologia", mq: "Metri quadri",
  piano: "Piano", ascensore: "Ascensore", stato: "Stato dell'immobile", budget: "Budget", budget_complessivo: "Budget complessivo",
  finalita: "Finalità", modalita_acquisto: "Modalità di acquisto", mutuo: "Mutuo", acquisto_vincolato_vendita: "Vincolato a una vendita",
  indirizzo_immobile: "Indirizzo immobile", indirizzo: "Indirizzo", categoria: "Modulo", pagina: "Pagina",
};
const NASCOSTI = new Set(["nome", "nome_solo", "cognome", "email", "telefono", "phone", "zona", "quartiere", "zone", "messaggio", "note",
  "marketing_consent", "consenso_marketing", "privacy", "fonte", "origine"]);

// Gli indirizzi web nel testo (es. il link all'annuncio degli incarichi in scadenza) diventano cliccabili e si aprono in una nuova scheda.
const URL_WEB = /(https?:\/\/[^\s]+?)(?=[.,;)]?(?:\s|$))/g;
function ConLink({ testo }) {
  const pezzi = String(testo ?? "").split(URL_WEB);
  return pezzi.map((p, i) => (i % 2 === 1 ? <a key={i} href={p} target="_blank" rel="noreferrer">{p}</a> : p));
}
const linkSicuro = (v) => (typeof v === "string" && /^https?:\/\//.test(v) ? v : null);

export function SchedaLead({ id, profilo, vai }) {
  const [l, setL] = useState(undefined);
  const [storico, setStorico] = useState([]);
  const [nuovo, setNuovo] = useState({ stato: "", nota: "", follow_up: "", ko_motivo: "" });
  const [msg, setMsg] = useState({ testo: "", errore: false });
  const [salvando, setSalvando] = useState(false);

  const carica = async () => {
    const [{ data }, { data: ev }] = await Promise.all([
      supabase.rpc("lead_da_lavorare"),
      supabase.rpc("lead_storico", { p_id: Number(id) }),
    ]);
    setL((data || []).find((x) => String(x.id) === String(id)) || null);
    setStorico(ev || []);
  };
  useEffect(() => { carica(); }, [id]);

  if (l === undefined) return <p className="aa-nota">Caricamento…</p>;
  if (l === null) return <section className="aa-card"><p>Lead non trovato o non visibile per il tuo ruolo.</p><button className="aa-btn" onClick={() => vai("lead")}>Torna ai lead</button></section>;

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
        <p className="aa-sottotitolo"><Stato l={l} />{l.user_id !== profilo.id && <> · assegnato a <strong>{l.agente_nome}</strong>{l.agente_team ? ` (${l.agente_team})` : ""}</>}</p>
      </div>

      <div className="aa-due-colonne">
        <section className="aa-card">
          <h2 className="aa-h2">Cliente</h2>
          <p><strong>Telefono:</strong> {l.cliente_telefono ? <a href={`tel:${tel}`}>{l.cliente_telefono}</a> : "—"}
            {tel && <> · <a href={`https://wa.me/${tel.replace(/^\+/, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</p>
          <p><strong>Email:</strong> {l.cliente_email ? <a href={`mailto:${l.cliente_email}`}>{l.cliente_email}</a> : "—"}</p>
          <p><strong>Zona:</strong> {l.cliente_zona || "—"}</p>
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
              {STATI_LEAD.filter(([k]) => k !== "nuovo").map(([k, n]) => (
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
