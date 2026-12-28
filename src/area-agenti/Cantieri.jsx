// Sezione «Cantieri» (HUB Development). Regola di Nicola del 25/12/2026: un cantiere lo vedono solo lo store manager (admin),
// il responsabile e il team manager di riferimento; il costruttore lo vede da /area-costruttore.
// La visibilità vera la decide il database (vedo_cantiere e guido_cantiere): qui si nasconde solo ciò che non serve.
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import AreaCantiere from "../cantiere/AreaCantiere.jsx";

const STATI_CANTIERE = ["preparazione", "in vendita", "chiuso"];
const STATI_ATTIVITA = ["da fare", "in corso", "fatto", "serve al costruttore"];
const STATI_DOCUMENTO = ["serve al costruttore", "in corso", "ricevuto", "non previsto"];
const STATI_UNITA = ["disponibile", "riservata", "venduta"];
const STATI_PROPOSTA = ["in attesa", "accettata", "rifiutata", "ritirata", "preliminare firmato"];
const MUTUO = ["da verificare", "prequalificato", "non prequalificato", "senza mutuo"];
const CANALI = [["da_portali", "Portali"], ["da_meta", "Meta"], ["da_google", "Google"], ["da_altro", "Telo e altro"]];

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const data = (s) => (s ? new Date(s.length === 10 ? `${s}T12:00:00` : s).toLocaleDateString("it-IT") : "—");
const maiuscola = (t) => t[0].toUpperCase() + t.slice(1);
// Lunedì della settimana di una data; senza data, il lunedì della settimana appena finita.
function lunedi(s) {
  const d = s ? new Date(`${s}T12:00:00`) : new Date();
  if (!s) d.setDate(d.getDate() - 7);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return iso(d);
}
const spiega = (e) => (e.code === "23505" ? "Esiste già: controlla codice, sigla o email." : e.code === "42501" ? "Non hai il permesso di fare questa modifica." : e.message);

// Voce di menu: compare solo a chi ha almeno un cantiere da seguire, e sempre allo store manager.
export function useVedeCantieri(profilo) {
  const [vede, setVede] = useState(null); // null = ancora da sapere
  useEffect(() => {
    if (!profilo?.attivo) { setVede(false); return; }
    if (profilo.ruolo === "admin") { setVede(true); return; }
    supabase.from("cantieri").select("id", { count: "exact", head: true }).then(({ count }) => setVede(Boolean(count)));
  }, [profilo]);
  return vede;
}

function useColleghi() {
  const [colleghi, setColleghi] = useState([]);
  useEffect(() => { supabase.rpc("colleghi_immobili").then(({ data: d }) => setColleghi(d || [])); }, []);
  return colleghi;
}
const nome = (colleghi, id) => colleghi.find((c) => c.id === id)?.nome || "Da indicare";

const Scelte = ({ voci }) => voci.map((v) => <option key={v} value={v}>{maiuscola(v)}</option>);

/* ============ Elenco ============ */
export function ElencoCantieri({ profilo, vai }) {
  const [righe, setRighe] = useState(null);
  const [errore, setErrore] = useState("");
  const [nuovo, setNuovo] = useState(false);
  const colleghi = useColleghi();
  const admin = profilo.ruolo === "admin";

  useEffect(() => {
    supabase.from("cantieri").select("*, cantiere_unita(stato), cantiere_settimane(settimana, pubblicata_il)").order("creato_il", { ascending: false })
      .then(({ data: d, error }) => { setErrore(error ? spiega(error) : ""); setRighe(d || []); });
  }, []);

  const ultimo = (c) => c.cantiere_settimane.filter((s) => s.pubblicata_il).map((s) => s.settimana).sort().pop();

  return (
    <div>
      <div className="aa-intestazione aa-intestazione-azione">
        <div>
          <p className="aa-occhiello">HUB Development</p>
          <h1 className="aa-titolo">Cantieri</h1>
          <p className="aa-sottotitolo">Quello che scrivi qui lo legge anche il costruttore nella sua area. Niente note interne e niente nomi di acquirenti.</p>
        </div>
        {admin && !nuovo && <button className="aa-btn aa-btn-pieno" onClick={() => setNuovo(true)}>Nuovo cantiere</button>}
      </div>
      {errore && <p className="aa-errore">{errore}</p>}
      {nuovo && <section className="aa-card"><h2 className="aa-h2">Nuovo cantiere</h2><DatiCantiere colleghi={colleghi} puo onFatto={(c) => vai(`cantieri/${c.id}`)} onAnnulla={() => setNuovo(false)} /></section>}
      <section className="aa-card">
        {righe === null ? <p className="aa-nota">Caricamento…</p> : righe.length === 0 ? (
          <p className="aa-nota">{admin ? "Non c'è ancora nessun cantiere. Crealo alla firma dell'incarico." : "Non hai cantieri assegnati."}</p>
        ) : (
          <div className="aa-scorri"><table className="aa-tabella aa-tabella-click">
            <thead><tr><th>Cantiere</th><th>Responsabile</th><th>Team manager</th><th>Unità vendute</th><th>Ultimo report</th><th>Stato</th></tr></thead>
            <tbody>{righe.map((c) => (
              <tr key={c.id} onClick={() => vai(`cantieri/${c.id}`)}>
                <td><button className="aa-link" onClick={(e) => { e.stopPropagation(); vai(`cantieri/${c.id}`); }}><strong>{c.nome}</strong></button><br /><small className="aa-nota">{[c.codice, c.comune].filter(Boolean).join(" · ")}</small></td>
                <td>{nome(colleghi, c.responsabile)}</td><td>{nome(colleghi, c.team_manager)}</td>
                <td>{c.cantiere_unita.filter((u) => u.stato === "venduta").length} su {c.cantiere_unita.length}</td>
                <td>{ultimo(c) ? `Settimana del ${data(ultimo(c))}` : "Nessuno"}</td><td>{maiuscola(c.stato)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}

/* ============ Dati del cantiere (store manager) ============ */
const VUOTO = { codice: "", nome: "", comune: "", consegna_prevista: "", classe_energetica: "", stato: "preparazione", responsabile: "", team_manager: "", data_incarico: "", fine_incarico: "" };

function DatiCantiere({ cantiere, colleghi, puo, onFatto, onAnnulla }) {
  const [f, setF] = useState(() => Object.fromEntries(Object.keys(VUOTO).map((k) => [k, cantiere?.[k] ?? VUOTO[k]])));
  const [msg, setMsg] = useState(null);
  const campo = (k, etichetta, attr = {}) => (
    <label className="aa-campo"><span>{etichetta}</span><input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...attr} /></label>
  );
  const persona = (k, etichetta, ruolo) => (
    <label className="aa-campo"><span>{etichetta}</span>
      <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
        <option value="">Da indicare</option>
        {colleghi.filter((c) => !ruolo || c.ruolo === ruolo).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
      </select></label>
  );
  const salva = async (e) => {
    e.preventDefault(); setMsg(null);
    const riga = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === "string" ? v.trim() || null : v]));
    const q = cantiere ? supabase.from("cantieri").update(riga).eq("id", cantiere.id) : supabase.from("cantieri").insert(riga);
    const { data: d, error } = await q.select().single();
    if (error) { setMsg({ errore: spiega(error) }); return; }
    setMsg({ ok: "Salvato." }); onFatto(d);
  };
  return (
    <form onSubmit={salva}>
      <fieldset disabled={!puo} style={{ border: 0, padding: 0, margin: 0 }}>
        <div className="aa-griglia-campi">
          {campo("codice", "Codice", { required: true, pattern: "HUB-[0-9]{4}", placeholder: "HUB-0001", title: "HUB- e quattro cifre" })}
          {campo("nome", "Nome del cantiere", { required: true })}
          {campo("comune", "Comune")}
          {campo("consegna_prevista", "Consegna prevista", { type: "date" })}
          {campo("classe_energetica", "Classe energetica di progetto", { placeholder: "A3" })}
          <label className="aa-campo"><span>Stato</span><select value={f.stato} onChange={(e) => setF({ ...f, stato: e.target.value })}><Scelte voci={STATI_CANTIERE} /></select></label>
          {persona("responsabile", "Responsabile del cantiere")}
          {persona("team_manager", "Team manager di riferimento", "manager")}
          {campo("data_incarico", "Data dell'incarico", { type: "date" })}
          {campo("fine_incarico", "Fine dell'incarico", { type: "date" })}
        </div>
      </fieldset>
      <p className="aa-nota">L'area del costruttore si chiude da sola 30 giorni dopo la fine dell'incarico.</p>
      {msg?.errore && <p className="aa-errore">{msg.errore}</p>}{msg?.ok && <p className="aa-ok">{msg.ok}</p>}
      {puo && <div className="aa-azioni" style={{ marginTop: 16 }}><button className="aa-btn aa-btn-pieno">{cantiere ? "Salva" : "Crea il cantiere"}</button>{onAnnulla && <button type="button" className="aa-btn" onClick={onAnnulla}>Annulla</button>}</div>}
    </form>
  );
}

/* ============ Tabella che si salva da sola, cella per cella ============ */
function Cella({ valore, col, puo, salva }) {
  const [v, setV] = useState(valore ?? "");
  useEffect(() => setV(valore ?? ""), [valore]);
  if (!puo || col.fisso) return <>{col.mostra ? col.mostra(valore) : valore ?? "—"}</>;
  const manda = async (nuovo) => {
    const pulito = nuovo === "" ? null : nuovo;
    if (String(pulito ?? "") === String(valore ?? "")) return;
    if (!(await salva(pulito))) setV(valore ?? "");
  };
  if (col.scelte) {
    // Un valore vecchio fuori elenco resta visibile finché non se ne sceglie uno previsto.
    const fuori = v !== "" && !col.scelte.includes(v);
    return <select aria-label={col.nome} value={v} onChange={(e) => { setV(e.target.value); manda(e.target.value); }}>{(col.vuoto || v === "") && <option value="">{col.vuoto || "Scegli"}</option>}{fuori && <option value={v}>{v}</option>}<Scelte voci={col.scelte} /></select>;
  }
  return <input aria-label={col.nome} type={col.tipo || "text"} min={col.tipo === "number" ? 1 : undefined} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => manda(v)} />;
}

function Tabella({ tabella, righe, colonne, puo, ricarica, setErrore, elimina }) {
  const salva = async (r, k, v) => {
    const { data: d, error } = await supabase.from(tabella).update({ [k]: v }).eq("id", r.id).select("id");
    const problema = error ? spiega(error) : d.length ? "" : "Non hai il permesso di fare questa modifica.";
    setErrore(problema);
    if (!problema) await ricarica();
    return !problema;
  };
  const togli = async (r) => {
    if (!window.confirm(`Eliminare «${r.titolo || r.sigla || r.email}»? Non si può annullare.`)) return;
    const { error } = await supabase.from(tabella).delete().eq("id", r.id);
    setErrore(error ? spiega(error) : ""); ricarica();
  };
  if (!righe.length) return <p className="aa-nota">Ancora niente in elenco.</p>;
  return (
    <div className="aa-scorri"><table className={`aa-tabella ${puo ? "aa-tabella-edit" : ""}`}>
      <thead><tr>{colonne.map((c) => <th key={c.k}>{c.nome}</th>)}{elimina && <th />}</tr></thead>
      <tbody>{righe.map((r) => (
        <tr key={r.id}>
          {colonne.map((c) => <td key={c.k}><Cella valore={r[c.k]} col={c} puo={puo && (!c.solo || c.solo())} salva={(v) => salva(r, c.k, v)} /></td>)}
          {elimina && <td><button className="aa-link aa-link-rosso" onClick={() => togli(r)}>Elimina</button></td>}
        </tr>
      ))}</tbody>
    </table></div>
  );
}

/* ============ Scheda ============ */
const SCHEDE = [["unita", "Unità"], ["proposte", "Proposte"], ["attivita", "Attività"], ["documenti", "Documenti"], ["report", "Report del lunedì"], ["dati", "Dati e accessi"], ["anteprima", "Come lo vede il costruttore"]];

export function SchedaCantiere({ id, profilo, vai }) {
  const [d, setD] = useState(undefined);
  const [scheda, setScheda] = useState("unita");
  const [errore, setErrore] = useState("");
  const colleghi = useColleghi();
  const admin = profilo.ruolo === "admin";

  const carica = useCallback(async () => {
    const di = (t, ordine, su = true) => supabase.from(t).select("*").eq("cantiere_id", id).order(ordine, { ascending: su });
    const r = await Promise.all([
      supabase.from("cantieri").select("*").eq("id", id).maybeSingle(), di("cantiere_unita", "ordine").order("sigla"), di("cantiere_attivita", "ordine"),
      di("cantiere_documenti", "ordine"), di("cantiere_proposte", "numero", false), di("cantiere_settimane", "settimana", false),
      di("cantiere_accessi", "email"), di("cantiere_registro", "quando", false).limit(30),
    ]);
    const guasto = r.find((x) => x.error);
    if (guasto) { setErrore(spiega(guasto.error)); setD((v) => v ?? null); return; }
    const [cantiere, unita, attivita, documenti, proposte, settimane, accessi, registro] = r.map((x) => x.data);
    setD(cantiere ? { cantiere, unita, attivita, documenti, proposte, settimane, accessi, registro } : null);
  }, [id]);
  useEffect(() => { carica(); }, [carica]);

  if (d === undefined) return <p className="aa-nota">Caricamento…</p>;
  if (d === null) {
    return <div className="aa-card"><h1 className="aa-titolo">Cantiere non disponibile</h1><p>{errore || "Non esiste, oppure non è tra quelli che segui."}</p><button className="aa-btn" onClick={() => vai("cantieri")}>Torna ai cantieri</button></div>;
  }
  const c = d.cantiere;
  const puo = admin || c.responsabile === profilo.id;
  const comune = { puo, ricarica: carica, setErrore };

  return (
    <div>
      <div className="aa-intestazione">
        <button className="aa-link" onClick={() => vai("cantieri")}>← Cantieri</button>
        <h1 className="aa-titolo">{c.nome}</h1>
        <p className="aa-sottotitolo">{c.codice} · {maiuscola(c.stato)} · Responsabile: {nome(colleghi, c.responsabile)} · Team manager: {nome(colleghi, c.team_manager)}</p>
        {!puo && <p className="aa-info">Puoi consultare questo cantiere. Le modifiche le fanno il responsabile e lo store manager.</p>}
      </div>
      <div className="aa-schede">{SCHEDE.map(([k, t]) => <button key={k} className={scheda === k ? "attivo" : ""} onClick={() => { setScheda(k); setErrore(""); }}>{t}</button>)}</div>
      {errore && <p className="aa-errore" role="alert">{errore}</p>}
      {scheda === "unita" && <Unita d={d} admin={admin} {...comune} />}
      {scheda === "proposte" && <Proposte d={d} {...comune} />}
      {scheda === "attivita" && (
        <section className="aa-card"><h2 className="aa-h2">Attività dell'incarico</h2>
          <Tabella tabella="cantiere_attivita" righe={d.attivita} {...comune} colonne={[
            { k: "titolo", nome: "Attività", fisso: true }, { k: "stato", nome: "Stato", scelte: STATI_ATTIVITA, mostra: maiuscola },
            { k: "data", nome: "Data", tipo: "date", mostra: data }, { k: "testo_visibile", nome: "Nota per il costruttore" }]} />
        </section>
      )}
      {scheda === "documenti" && (
        <section className="aa-card"><h2 className="aa-h2">Documenti da ricevere</h2>
          <Tabella tabella="cantiere_documenti" righe={d.documenti} {...comune} colonne={[
            { k: "titolo", nome: "Documento", fisso: true }, { k: "stato", nome: "Stato", scelte: STATI_DOCUMENTO, mostra: maiuscola }, { k: "testo_visibile", nome: "Nota per il costruttore" }]} />
        </section>
      )}
      {scheda === "report" && <Settimane d={d} {...comune} />}
      {scheda === "dati" && <Dati d={d} admin={admin} colleghi={colleghi} {...comune} />}
      {scheda === "anteprima" && <Anteprima id={c.id} />}
    </div>
  );
}

/* ============ Unità, divise per palazzina ============ */
const PIANI = ["Piano terra", "Piano rialzato", "Primo piano", "Secondo piano", "Terzo piano", "Quarto piano", "Quinto piano", "Sesto piano", "Settimo piano", "Attico"];
const LATI = [["", "Unico"], ["sx", "Sinistra"], ["dx", "Destra"], ["centro", "Centro"]];
const PIANI_E_LATI = PIANI.flatMap((p) => LATI.map(([l]) => [p, l].filter(Boolean).join(" ")));
const TIPOLOGIE = ["Monolocale", "Bilocale", "Trilocale", "Quadrilocale", "Cinque locali", "Attico", "Attico con terrazzo", "Villa", "Villetta a schiera", "Box", "Posto auto", "Locale commerciale", "Ufficio"];
const COMPRESO = ["Box e posto auto", "Box", "Posto auto", "Cantina", "Box e cantina", "Posto auto e cantina", "Box, posto auto e cantina"];
const APPARTAMENTO = { sigla: "", tipologia: "", piano: "", lato: "", compreso: "", prezzo: "" };
const euro = (v) => (v == null ? "Da definire" : `${Number(v).toLocaleString("it-IT", { useGrouping: "always" })} €`);
// Accetta 215000, 215.000, 215000,00 e 215.000,00 €. Vuoto = da definire (null); scritto male = NaN.
export function leggiPrezzo(t) {
  const p = t.replace(/[€\s]/g, "");
  if (!p) return null;
  return /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(p) ? Number(p.replace(/\./g, "").replace(",", ".")) : NaN;
}
// La riga nuova parte dalla precedente: sigla successiva, poi dall'altro lato o al piano sopra. Il prezzo si scrive sempre.
export function prossimo(r) {
  const n = r.sigla.match(/^(.*?)(\d+)$/);
  const i = PIANI.indexOf(r.piano);
  const sale = r.lato === "dx" && i >= 0 && i < PIANI.length - 2;
  return { ...r, sigla: n ? n[1] + (Number(n[2]) + 1) : "", piano: sale ? PIANI[i + 1] : r.piano, lato: r.lato === "sx" ? "dx" : r.lato === "dx" ? "sx" : r.lato, prezzo: "" };
}

function NuoviAppartamenti({ d, palazzina, onFatto, onAnnulla }) {
  const nuova = palazzina === undefined;
  const [nomePalazzina, setNomePalazzina] = useState("");
  const [righe, setRighe] = useState([APPARTAMENTO]);
  const [errore, setErrore] = useState("");
  const [salvo, setSalvo] = useState(false);
  const cambia = (i, k, v) => setRighe(righe.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  const salva = async (e) => {
    e.preventDefault();
    const dove = nuova ? nomePalazzina.trim() : palazzina;
    if (nuova && d.unita.some((u) => (u.palazzina || "").toLowerCase() === dove.toLowerCase())) { setErrore(`«${dove}» c'è già: usa «Aggiungi appartamenti» nel suo riquadro.`); return; }
    const partenza = Math.max(0, ...d.unita.map((u) => u.ordine));
    const viste = new Set(d.unita.map((u) => u.sigla.toLowerCase()));
    const nuove = [];
    for (const [i, r] of righe.entries()) {
      const sigla = r.sigla.trim(), prezzo = leggiPrezzo(r.prezzo);
      if (viste.has(sigla.toLowerCase())) { setErrore(`Appartamento ${i + 1}: la sigla «${sigla}» è già usata in questo cantiere.`); return; }
      if (prezzo !== null && !(prezzo > 0)) { setErrore(`Appartamento ${sigla}: il prezzo non è valido. Scrivilo così: 215.000`); return; }
      viste.add(sigla.toLowerCase());
      nuove.push({ cantiere_id: d.cantiere.id, palazzina: dove || null, sigla, tipologia: r.tipologia, piano: [r.piano, r.lato].filter(Boolean).join(" ") || null, compreso: r.compreso || null, prezzo, ordine: partenza + i + 1 });
    }
    setSalvo(true);
    const { error } = await supabase.from("cantiere_unita").insert(nuove);
    setSalvo(false);
    if (error) { setErrore(spiega(error)); return; }
    onFatto();
  };

  return (
    <form className={nuova ? "aa-card" : "aa-app-form"} onSubmit={salva}>
      {nuova && <>
        <h2 className="aa-h2">Nuova palazzina</h2>
        <label className="aa-campo"><span>Nome della palazzina</span><input required autoFocus value={nomePalazzina} onChange={(e) => setNomePalazzina(e.target.value)} placeholder="Palazzina Capri" /></label>
      </>}
      {righe.map((r, i) => (
        <fieldset className="aa-app" key={i}>
          <legend>Appartamento {i + 1}</legend>
          {righe.length > 1 && <button type="button" className="aa-link aa-link-rosso aa-app-togli" onClick={() => setRighe(righe.filter((_, j) => j !== i))}>Togli</button>}
          <div className="aa-griglia-campi">
            <label className="aa-campo"><span>Sigla</span><input required pattern=".*\S.*" value={r.sigla} onChange={(e) => cambia(i, "sigla", e.target.value)} placeholder="A1" /></label>
            <label className="aa-campo"><span>Tipologia</span><select required value={r.tipologia} onChange={(e) => cambia(i, "tipologia", e.target.value)}><option value="">Scegli</option><Scelte voci={TIPOLOGIE} /></select></label>
            <label className="aa-campo"><span>Piano</span><select required value={r.piano} onChange={(e) => cambia(i, "piano", e.target.value)}><option value="">Scegli</option><Scelte voci={PIANI} /></select></label>
            <label className="aa-campo"><span>Lato</span><select value={r.lato} onChange={(e) => cambia(i, "lato", e.target.value)}>{LATI.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
            <label className="aa-campo"><span>Compreso nel prezzo</span><select value={r.compreso} onChange={(e) => cambia(i, "compreso", e.target.value)}><option value="">Niente</option><Scelte voci={COMPRESO} /></select></label>
            <label className="aa-campo"><span>Prezzo approvato (€)</span><input inputMode="decimal" value={r.prezzo} onChange={(e) => cambia(i, "prezzo", e.target.value)} placeholder="215.000" /></label>
          </div>
        </fieldset>
      ))}
      <button type="button" className="aa-btn" onClick={() => setRighe([...righe, prossimo(righe.at(-1))])}>+ Altro appartamento</button>
      {errore && <p className="aa-errore" role="alert" style={{ marginTop: 12 }}>{errore}</p>}
      <div className="aa-azioni" style={{ marginTop: 16 }}>
        <button className="aa-btn aa-btn-pieno" disabled={salvo}>{salvo ? "Salvataggio…" : nuova ? "Salva la palazzina" : "Salva gli appartamenti"}</button>
        <button type="button" className="aa-btn" onClick={onAnnulla}>Annulla</button>
      </div>
    </form>
  );
}

function Unita({ d, admin, puo, ricarica, setErrore }) {
  const [aperto, setAperto] = useState(null); // null, "nuova" oppure { palazzina }
  const palazzine = [...new Set(d.unita.map((u) => u.palazzina || ""))];
  const chiudi = () => setAperto(null);
  const fatto = async () => { chiudi(); setErrore(""); await ricarica(); };
  const rinomina = async (p) => {
    const nuovo = window.prompt("Nome della palazzina", p)?.trim();
    if (!nuovo || nuovo === p) return;
    if (palazzine.some((x) => x !== p && x.toLowerCase() === nuovo.toLowerCase())) { setErrore(`«${nuovo}» c'è già.`); return; }
    const q = supabase.from("cantiere_unita").update({ palazzina: nuovo }).eq("cantiere_id", d.cantiere.id);
    const { error } = await (p ? q.eq("palazzina", p) : q.is("palazzina", null));
    setErrore(error ? spiega(error) : ""); ricarica();
  };
  return (
    <>
      <p className="aa-nota">Lo stato segue le proposte: riservata con una proposta in corso, venduta con il preliminare firmato. Prezzo e stato li cambia a mano solo lo store manager.</p>
      {!palazzine.length && aperto !== "nuova" && <section className="aa-card"><p>Non ci sono ancora appartamenti.{admin && " Parti dalla prima palazzina."}</p></section>}
      {palazzine.map((p) => {
        const righe = d.unita.filter((u) => (u.palazzina || "") === p);
        return (
          <section className="aa-card" key={p}>
            <h2 className="aa-h2">{p || "Unità"}</h2>
            <p className="aa-nota">{righe.length === 1 ? "1 unità" : `${righe.length} unità`} · {righe.filter((u) => u.stato === "disponibile").length} disponibili{admin && <> · <button className="aa-link" onClick={() => rinomina(p)}>{p ? "Rinomina" : "Dai un nome alla palazzina"}</button></>}</p>
            <Tabella tabella="cantiere_unita" righe={righe} puo={puo} ricarica={ricarica} setErrore={setErrore} elimina={admin && !d.proposte.length} colonne={[
              { k: "sigla", nome: "Sigla" }, { k: "tipologia", nome: "Tipologia", scelte: TIPOLOGIE }, { k: "piano", nome: "Piano", scelte: PIANI_E_LATI }, { k: "compreso", nome: "Compreso", scelte: COMPRESO, vuoto: "Niente" },
              { k: "prezzo", nome: "Prezzo di listino (€)", tipo: "number", solo: () => admin, mostra: euro },
              { k: "stato", nome: "Stato", scelte: STATI_UNITA, solo: () => admin, mostra: maiuscola }]} />
            {admin && (aperto?.palazzina === p
              ? <NuoviAppartamenti d={d} palazzina={p} onFatto={fatto} onAnnulla={chiudi} />
              : <button className="aa-btn" onClick={() => setAperto({ palazzina: p })}>+ Aggiungi appartamenti</button>)}
          </section>
        );
      })}
      {admin && (aperto === "nuova"
        ? <NuoviAppartamenti d={d} onFatto={fatto} onAnnulla={chiudi} />
        : <button className="aa-btn aa-btn-pieno" onClick={() => setAperto("nuova")}>+ Aggiungi palazzina</button>)}
    </>
  );
}

function Proposte({ d, puo, ricarica, setErrore }) {
  const libere = d.unita.filter((u) => u.stato !== "venduta");
  const vuota = { unita_id: "", mutuo: "da verificare", ricevuta_il: iso(new Date()) };
  const [f, setF] = useState(vuota);
  const sigla = Object.fromEntries(d.unita.map((u) => [u.id, u.sigla]));
  const aggiungi = async (e) => {
    e.preventDefault();
    // Il numero lo assegna il database.
    const { error } = await supabase.from("cantiere_proposte").insert({ ...f, unita_id: Number(f.unita_id), cantiere_id: d.cantiere.id });
    setErrore(error ? spiega(error) : "");
    if (!error) { setF(vuota); ricarica(); }
  };
  return (
    <>
      {puo && (
        <form className="aa-card" onSubmit={aggiungi}><h2 className="aa-h2">Registra una proposta</h2>
          <p className="aa-nota">Mai il nome dell'acquirente: resta in Vendilo e nella proposta scritta.</p>
          <div className="aa-griglia-campi">
            <label className="aa-campo"><span>Unità</span><select required value={f.unita_id} onChange={(e) => setF({ ...f, unita_id: e.target.value })}><option value="">Scegli</option>{libere.map((u) => <option key={u.id} value={u.id}>{[u.sigla, u.tipologia, u.palazzina].filter(Boolean).join(" · ")}</option>)}</select></label>
            <label className="aa-campo"><span>Mutuo</span><select value={f.mutuo} onChange={(e) => setF({ ...f, mutuo: e.target.value })}><Scelte voci={MUTUO} /></select></label>
            <label className="aa-campo"><span>Ricevuta il</span><input type="date" required value={f.ricevuta_il} onChange={(e) => setF({ ...f, ricevuta_il: e.target.value })} /></label>
          </div>
          <button className="aa-btn aa-btn-pieno" style={{ marginTop: 12 }}>Registra</button>
        </form>
      )}
      <section className="aa-card"><h2 className="aa-h2">Proposte</h2>
        <Tabella tabella="cantiere_proposte" righe={d.proposte} puo={puo} ricarica={ricarica} setErrore={setErrore} colonne={[
          { k: "numero", nome: "Codice", fisso: true, mostra: (n) => `P-${String(n).padStart(2, "0")}` }, { k: "unita_id", nome: "Unità", fisso: true, mostra: (u) => sigla[u] },
          { k: "ricevuta_il", nome: "Ricevuta il", fisso: true, mostra: data }, { k: "mutuo", nome: "Mutuo", scelte: MUTUO, mostra: maiuscola }, { k: "stato", nome: "Stato", scelte: STATI_PROPOSTA, mostra: maiuscola }]} />
      </section>
    </>
  );
}

const SETTIMANA_VUOTA = { richiamati: 0, visite: 0, proposte: 0, da_portali: 0, da_meta: 0, da_google: 0, da_altro: 0, commento: "" };

function Settimane({ d, puo, ricarica, setErrore }) {
  const [quando, setQuando] = useState(lunedi());
  const esistente = d.settimane.find((s) => s.settimana === quando);
  const [f, setF] = useState(SETTIMANA_VUOTA);
  const [ok, setOk] = useState("");
  useEffect(() => {
    setF(esistente ? Object.fromEntries(Object.keys(SETTIMANA_VUOTA).map((k) => [k, esistente[k] ?? ""])) : SETTIMANA_VUOTA);
  }, [esistente]);
  useEffect(() => setOk(""), [quando]);
  const contatti = CANALI.reduce((t, [k]) => t + Number(f[k] || 0), 0);
  const pubblicata = Boolean(esistente?.pubblicata_il);

  const salva = async (pubblica) => {
    setOk("");
    if (Number(f.richiamati) > contatti) { setErrore("I richiamati non possono essere più dei contatti."); return; }
    if (pubblica && !window.confirm(`Pubblicare il report della settimana del ${data(quando)}? Il costruttore lo vedrà subito.`)) return;
    const numeri = Object.fromEntries(Object.keys(SETTIMANA_VUOTA).filter((k) => k !== "commento").map((k) => [k, Number(f[k] || 0)]));
    const riga = { ...numeri, contatti, commento: f.commento.trim() || null, ...(pubblica ? { pubblicata_il: new Date().toISOString() } : {}) };
    const q = esistente
      ? supabase.from("cantiere_settimane").update(riga).eq("cantiere_id", d.cantiere.id).eq("settimana", quando)
      : supabase.from("cantiere_settimane").insert({ ...riga, cantiere_id: d.cantiere.id, settimana: quando });
    const { error } = await q;
    setErrore(error ? spiega(error) : "");
    if (!error) { await ricarica(); setOk(pubblica ? "Pubblicato: ora il costruttore lo vede." : pubblicata ? "Correzione salvata: il costruttore la vede già." : "Bozza salvata: il costruttore non la vede ancora."); }
  };
  const numero = (k, etichetta) => (
    <label className="aa-campo" key={k}><span>{etichetta}</span><input type="number" min="0" step="1" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
  );
  return (
    <>
      {puo && (
        <form className="aa-card" onSubmit={(e) => { e.preventDefault(); salva(e.nativeEvent.submitter?.value === "pubblica"); }}>
          <h2 className="aa-h2">Settimana dal {data(quando)}</h2>
          <p className="aa-nota">{pubblicata ? `Pubblicato il ${data(esistente.pubblicata_il)}. Se correggi, il costruttore vede subito i numeri nuovi.` : esistente ? "Bozza: il costruttore non la vede ancora." : "Non ancora compilata."}</p>
          <div className="aa-griglia-campi">
            <label className="aa-campo"><span>Settimana (va da sola al lunedì)</span><input type="date" required value={quando} onChange={(e) => e.target.value && setQuando(lunedi(e.target.value))} /></label>
            {CANALI.map(([k, t]) => numero(k, `Contatti da ${t}`))}
            <label className="aa-campo"><span>Contatti in tutto</span><input value={contatti} readOnly tabIndex={-1} /></label>
            {numero("richiamati", "Richiamati in 24 ore lavorative")}{numero("visite", "Visite")}{numero("proposte", "Proposte")}
          </div>
          <label className="aa-campo" style={{ marginTop: 14 }}><span>Commento per il costruttore</span><textarea rows={4} value={f.commento} onChange={(e) => setF({ ...f, commento: e.target.value })} /></label>
          {ok && <p className="aa-ok">{ok}</p>}
          <div className="aa-azioni" style={{ marginTop: 14 }}>
            <button className="aa-btn" value="salva">{pubblicata ? "Salva la correzione" : "Salva la bozza"}</button>
            {!pubblicata && <button className="aa-btn aa-btn-pieno" value="pubblica">Pubblica</button>}
          </div>
        </form>
      )}
      <section className="aa-card"><h2 className="aa-h2">Tutte le settimane</h2>
        {!d.settimane.length ? <p className="aa-nota">Ancora nessuna settimana.</p> : (
          <div className="aa-scorri"><table className="aa-tabella">
            <thead><tr><th>Settimana del</th><th>Contatti</th><th>Visite</th><th>Proposte</th><th>Report</th>{puo && <th />}</tr></thead>
            <tbody>{d.settimane.map((s) => (
              <tr key={s.settimana}><td>{data(s.settimana)}</td><td>{s.contatti}</td><td>{s.visite}</td><td>{s.proposte}</td><td>{s.pubblicata_il ? `Pubblicato il ${data(s.pubblicata_il)}` : "Bozza"}</td>
                {puo && <td><button className="aa-link" onClick={() => { setQuando(s.settimana); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Apri</button></td>}</tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
    </>
  );
}

function Dati({ d, admin, colleghi, puo, ricarica, setErrore }) {
  const [f, setF] = useState({ nome: "", email: "" });
  const aggiungi = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from("cantiere_accessi").insert({ cantiere_id: d.cantiere.id, nome: f.nome.trim() || null, email: f.email.trim().toLowerCase() });
    setErrore(error ? spiega(error) : "");
    if (!error) { setF({ nome: "", email: "" }); ricarica(); }
  };
  const attiva = async (a) => {
    const { error } = await supabase.from("cantiere_accessi").update({ attivo: !a.attivo }).eq("id", a.id);
    setErrore(error ? spiega(error) : ""); ricarica();
  };
  return (
    <>
      <section className="aa-card"><h2 className="aa-h2">Dati del cantiere</h2><DatiCantiere cantiere={d.cantiere} colleghi={colleghi} puo={admin} onFatto={ricarica} /></section>
      {admin && (
        <section className="aa-card"><h2 className="aa-h2">Chi entra per il costruttore</h2>
          <p className="aa-nota">Queste persone entrano da fondocasahub.com/area-costruttore con la loro email e un codice. Aggiungerle qui non manda nessuna email.</p>
          {d.accessi.length > 0 && (
            <div className="aa-scorri"><table className="aa-tabella"><thead><tr><th>Nome</th><th>Email</th><th>Accesso</th><th /></tr></thead>
              <tbody>{d.accessi.map((a) => <tr key={a.id}><td>{a.nome || "—"}</td><td>{a.email}</td><td>{a.attivo ? "Attivo" : "Sospeso"}</td><td><button className="aa-link" onClick={() => attiva(a)}>{a.attivo ? "Sospendi" : "Riattiva"}</button></td></tr>)}</tbody></table></div>
          )}
          <form onSubmit={aggiungi}><div className="aa-griglia-campi">
            <label className="aa-campo"><span>Nome</span><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
            <label className="aa-campo"><span>Email</span><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          </div><button className="aa-btn aa-btn-pieno" style={{ marginTop: 12 }}>Aggiungi</button></form>
        </section>
      )}
      {puo && (
        <section className="aa-card"><h2 className="aa-h2">Registro</h2>
          {!d.registro.length ? <p className="aa-nota">Qui compaiono gli ingressi del costruttore e i cambi di prezzo.</p> : (
            <ul className="aa-lista-avvisi">{d.registro.map((r) => (
              <li key={r.id}>{new Date(r.quando).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })} · {r.azione === "prezzo" ? `Prezzo ${r.dettaglio}` : r.azione === "accesso" ? "Il costruttore è entrato" : r.azione === "cancellazione" ? `Dati cancellati: ${r.dettaglio}` : "Codice di ingresso richiesto"}</li>
            ))}</ul>
          )}
        </section>
      )}
    </>
  );
}

function Anteprima({ id }) {
  const [dati, setDati] = useState(undefined);
  useEffect(() => { supabase.rpc("area_cantiere", { cid: id }).then(({ data: d, error }) => setDati(error ? null : d)); }, [id]);
  if (dati === undefined) return <p className="aa-nota">Caricamento…</p>;
  if (!dati) return <p className="aa-errore">Anteprima non disponibile. Riprova tra poco.</p>;
  return <div style={{ border: "1px solid var(--linea)", borderRadius: 12, overflow: "hidden" }}><AreaCantiere dati={dati} avviso="Anteprima: è ciò che vede il costruttore" /></div>;
}
