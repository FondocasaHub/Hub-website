// «Conoscersi»: il percorso personale di ogni collaboratore (richiesta di Nicola, 20/12/2026).
// Una scheda per persona con quello che emerge dal questionario «Conoscersi meglio» e dalle One to One (motivazioni,
// modo di lavorare, crescita, famiglia e ricorrenze), più il diario degli incontri, da aggiornare a ogni One to One.
// Visibile e modificabile SOLO dall'admin (tabelle persona_collaboratori e persona_note, RLS sono_admin()).
// Dati familiari solo con il consenso della persona: senza la spunta del consenso la sezione resta chiusa.
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

const SEZIONI = [
  { titolo: "Il suo perché", campi: [
    ["perche", "Perché ha scelto questo lavoro, che cosa gli fa venire ancora voglia di farlo"],
    ["anno_migliore", "Che cosa renderebbe il 2027 il suo anno migliore"],
    ["progetto", "Progetto personale che l'obiettivo lo aiuta a realizzare"],
  ] },
  { titolo: "Come lavora meglio", campi: [
    ["forza", "Punti di forza, che cosa dicono di lui/lei i clienti"],
    ["rimanda", "Attività che rimanda e perché"],
    ["momento", "Momento della giornata e della settimana in cui rende di più"],
    ["agio", "Zone, immobili e clienti con cui si trova più a suo agio"],
  ] },
  { titolo: "Che cosa lo motiva", campi: [
    ["carica", "Che cosa gli dà più carica (in ordine)"],
    ["energia", "Che cosa gli toglie energia"],
    ["feedback", "Come preferisce ricevere un feedback"],
  ] },
  { titolo: "Crescita", campi: [
    ["imparare", "Che cosa vuole imparare nel 2027"],
    ["tre_anni", "Dove si vede tra tre anni"],
  ] },
  { titolo: "Che cosa chiede a Nicola e all'agenzia", campi: [
    ["serve", "Che cosa gli serve per raggiungere l'obiettivo"],
    ["cambiare", "Che cosa cambierebbe in agenzia"],
  ] },
];
const PERSONALE = [
  ["passioni", "Passioni, sport, interessi"],
  ["motto", "Frase, motto o persona che lo ispira"],
  ["famiglia", "Famiglia: compagno/a e note utili (solo quello che ha voluto condividere)"],
];
const TIPI = ["one to one", "colloquio", "ricorrenza", "altro"];
const CAMPI_TESTO = [...SEZIONI.flatMap((s) => s.campi.map((c) => c[0])), ...PERSONALE.map((c) => c[0])];

const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const dataBella = (d) => (d ? new Date(d + "T12:00:00").toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) : "");
const giornoMese = (d) => new Date(d + "T12:00:00").toLocaleDateString("it-IT", { day: "numeric", month: "long" });
const vuoto = (v) => v === undefined || v === null || String(v).trim() === "";
const MESI = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
const nomeMese = (m) => (m ? `${MESI[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}` : "");

// prossima volta (da oggi) in cui cade una data annuale; restituisce { giorni, data, anni }
function prossima(dataIso) {
  if (!dataIso || !/^\d{4}-\d{2}-\d{2}$/.test(dataIso)) return null;
  const t = oggi();
  const anno = Number(t.slice(0, 4));
  let quando = `${anno}${dataIso.slice(4)}`;
  if (quando < t) quando = `${anno + 1}${dataIso.slice(4)}`;
  const giorni = Math.round((new Date(quando + "T12:00:00") - new Date(t + "T12:00:00")) / 86400000);
  const nato = Number(dataIso.slice(0, 4));
  return { giorni, data: quando, anni: nato > 1900 ? Number(quando.slice(0, 4)) - nato : null };
}

const eta = (d) => { const p = prossima(d); if (!p || p.anni === null) return ""; const n = p.giorni === 0 ? p.anni : p.anni - 1; return n >= 0 ? `${n} ann${n === 1 ? "o" : "i"}` : ""; };

// unisce le date scritte da Nicola (con consenso) e quelle inserite dal collaboratore in «Le mie date»
function dateUnite(dati, sue) {
  const mie = dati?.consenso ? dati : {};
  const chiave = (x) => `${(x.nome || x.cosa || "").trim().toLowerCase()}|${x.nascita || x.data || ""}`;
  const unisci = (a = [], b = []) => { const visti = new Set(); return [...b, ...a].filter((x) => { const k = chiave(x); if (visti.has(k)) return false; visti.add(k); return true; }); };
  return { consenso: !!(mie.consenso || sue), compleanno: sue?.compleanno || mie.compleanno || "",
    figli: unisci(mie.figli, sue?.figli), ricorrenze: unisci(mie.ricorrenze, sue?.ricorrenze) };
}

function ricorrenzeDi(nome, dati) {
  const out = [];
  if (!dati?.consenso) return out;
  const p = prossima(dati.compleanno);
  if (p) out.push({ ...p, testo: `Compleanno di ${nome}` });
  (dati.figli || []).forEach((f) => { const q = prossima(f.nascita); if (q && f.nome) out.push({ ...q, testo: `Compleanno di ${f.nome}, ${f.relazione || "figlio/a"} di ${nome}` }); });
  (dati.ricorrenze || []).forEach((r) => { const q = prossima(r.data); if (q && r.cosa) out.push({ ...q, anni: null, testo: `${r.cosa} · ${nome}` }); });
  return out;
}

function completezza(dati) {
  if (!dati) return 0;
  const pieni = CAMPI_TESTO.filter((k) => !vuoto(dati[k])).length + (dati.compleanno ? 1 : 0);
  return Math.round((pieni / (CAMPI_TESTO.length + 1)) * 100);
}

export default function Conoscersi({ profilo }) {
  const [persone, setPersone] = useState(null);
  const [schede, setSchede] = useState({});
  const [ultime, setUltime] = useState({});
  const [loro, setLoro] = useState({});
  const [aperto, setAperto] = useState(null);
  const [errore, setErrore] = useState("");
  const [ricarica, setRicarica] = useState(0);

  useEffect(() => {
    Promise.all([
      supabase.from("profiles").select("id, nome, team, ruolo, email").eq("attivo", true).neq("ruolo", "admin").order("nome"),
      supabase.from("persona_collaboratori").select("profilo, dati, consenso_il, aggiornato_il"),
      supabase.from("persona_note").select("profilo, data").order("data", { ascending: false }),
      supabase.from("persona_date").select("*"),
    ]).then(([p, s, n, d]) => {
      const e = p.error || s.error || n.error || d.error;
      setLoro(Object.fromEntries((d.data || []).map((r) => [r.profilo, r])));
      if (e) setErrore(e.message);
      setPersone((p.data || []).filter((x) => String(x.email || "").toLowerCase().endsWith("@fondocasa.it")));
      setSchede(Object.fromEntries((s.data || []).map((r) => [r.profilo, r])));
      const u = {}; (n.data || []).forEach((r) => { if (!u[r.profilo]) u[r.profilo] = r.data; }); setUltime(u);
    });
  }, [ricarica]);

  const prossime = useMemo(() => (persone || [])
    .flatMap((p) => ricorrenzeDi(p.nome.split(" ")[0], dateUnite(schede[p.id]?.dati, loro[p.id])))
    .filter((r) => r.giorni <= 45).sort((a, b) => a.giorni - b.giorni), [persone, schede, loro]);

  if (profilo.ruolo !== "admin") return <p className="aa-nota">Questa sezione è riservata.</p>;
  if (persone === null) return <div className="aa-spinner" aria-label="Caricamento" />;
  if (aperto) return <Persona persona={aperto} riga={schede[aperto.id]} sue={loro[aperto.id]} onIndietro={() => { setAperto(null); setRicarica((x) => x + 1); }} />;

  return (
    <>
      {errore && <p className="aa-nota aa-errore">{errore}</p>}
      <section className="aa-card">
        <h2 className="aa-h2">Ricorrenze dei prossimi 45 giorni</h2>
        {!prossime.length ? <p className="aa-nota">Nessuna ricorrenza in arrivo, oppure le schede non hanno ancora date.</p> : (
          <ul className="cn-ricorrenze">
            {prossime.map((r, i) => (
              <li key={i}><strong>{r.giorni === 0 ? "Oggi" : r.giorni === 1 ? "Domani" : giornoMese(r.data)}</strong>
                <span>{r.testo}{r.anni ? ` (${r.anni} anni)` : ""}</span>{r.giorni > 1 && <small>tra {r.giorni} giorni</small>}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="aa-card">
        <h2 className="aa-h2">I collaboratori</h2>
        <p className="aa-nota">Apri una persona per aggiornare il suo quadro e scrivere che cosa è emerso nella One to One. Lo vedi solo tu.</p>
        <div className="oo-scorri">
          <table className="aa-tabella aa-tabella-click">
            <thead><tr><th>Collaboratore</th><th>Quadro</th><th>Ultima nota</th><th>Consenso</th></tr></thead>
            <tbody>
              {persone.map((p) => {
                const s = schede[p.id]; const c = completezza(s?.dati);
                return (
                  <tr key={p.id} onClick={() => setAperto(p)}>
                    <td><strong>{p.nome}</strong>{p.team && <small className="oo-team"> · {p.team}</small>}</td>
                    <td><span className="cn-barra"><span style={{ width: `${c}%` }} /></span> {c}%</td>
                    <td>{ultime[p.id] ? dataBella(ultime[p.id]) : <span className="oo-meno">nessuna</span>}</td>
                    <td>{s?.dati?.consenso || loro[p.id] ? "sì" : <span className="oo-meno">da chiedere</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Persona({ persona, riga, sue, onIndietro }) {
  const [dati, setDati] = useState(() => ({ figli: [], ricorrenze: [], ...(riga?.dati || {}) }));
  const [salvato, setSalvato] = useState(riga?.aggiornato_il || null);
  const [stato, setStato] = useState("");
  const [note, setNote] = useState([]);
  const [verifiche, setVerifiche] = useState([]);
  const [nuova, setNuova] = useState({ data: oggi(), tipo: "one to one", emerso: "", impegni: "" });
  const [ricarica, setRicarica] = useState(0);
  const nome = persona.nome.split(" ")[0];

  useEffect(() => {
    supabase.from("persona_note").select("*").eq("profilo", persona.id).order("data", { ascending: false }).order("id", { ascending: false })
      .then(({ data }) => setNote(data || []));
    supabase.from("one_to_one").select("mese, semaforo, note_coach").eq("user_id", persona.id).order("mese", { ascending: false })
      .then(({ data }) => setVerifiche((data || []).filter((v) => v.semaforo || !vuoto(v.note_coach))));
  }, [persona.id, ricarica]);

  const metti = (k, v) => { setDati((d) => ({ ...d, [k]: v })); setStato("modificato"); };
  const mettiLista = (lista, i, k, v) => metti(lista, dati[lista].map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  async function salva() {
    setStato("salvo");
    const pulito = { ...dati, figli: (dati.figli || []).filter((f) => f.nome || f.nascita), ricorrenze: (dati.ricorrenze || []).filter((r) => r.cosa || r.data) };
    const { error } = await supabase.from("persona_collaboratori").upsert({
      profilo: persona.id, dati: pulito, consenso_il: dati.consenso ? (riga?.consenso_il || oggi()) : null, aggiornato_il: new Date().toISOString(),
    });
    if (error) { setStato("errore: " + error.message); return; }
    setSalvato(new Date().toISOString()); setStato("salvato");
  }

  async function aggiungiNota() {
    if (vuoto(nuova.emerso) && vuoto(nuova.impegni)) return;
    const { error } = await supabase.from("persona_note").insert({ profilo: persona.id, ...nuova });
    if (error) { window.alert(error.message); return; }
    setNuova({ data: oggi(), tipo: "one to one", emerso: "", impegni: "" }); setRicarica((x) => x + 1);
  }
  async function togliNota(id) {
    if (!window.confirm("Elimini questa nota?")) return;
    await supabase.from("persona_note").delete().eq("id", id); setRicarica((x) => x + 1);
  }

  const diario = [
    ...note.map((n) => ({ chiave: "n" + n.id, data: n.data, n })),
    ...verifiche.map((v) => ({ chiave: "v" + v.mese, data: v.mese, v })),
  ].sort((a, b) => b.data.localeCompare(a.data));
  const testo = (k, etichetta, disab) => (
    <label key={k} className="aa-campo aa-campo-largo"><span>{etichetta}</span>
      <textarea rows={2} value={dati[k] || ""} disabled={disab} onChange={(e) => metti(k, e.target.value)} /></label>
  );

  return (
    <>
      <button className="aa-link oo-indietro" onClick={onIndietro}>← Tutti i collaboratori</button>
      <section className="aa-card">
        <div className="aa-card-testa">
          <h2 className="aa-h2">{persona.nome}{persona.team && <small className="oo-team"> · {persona.team}</small>}</h2>
          <span className="aa-nota">{salvato ? `Aggiornato il ${dataBella(salvato.slice(0, 10))}` : "Quadro ancora vuoto"}</span>
        </div>
        <p className="aa-nota">Il quadro di {nome}: dal questionario «Conoscersi meglio» e da quello che emerge nelle One to One. Aggiornalo quando cambia qualcosa.</p>
      </section>

      {SEZIONI.map((s, i) => (
        <section className="aa-card" key={s.titolo}>
          <h3 className="oo-h3"><span className="aa-sezione-n">{i + 1}</span>{s.titolo}</h3>
          <div className="aa-griglia-campi">{s.campi.map(([k, e]) => testo(k, e, false))}</div>
        </section>
      ))}

      <section className="aa-card">
        <h3 className="oo-h3"><span className="aa-sezione-n">6</span>Vita personale e ricorrenze</h3>
        <label className="aa-spunta-grande cn-consenso">
          <input type="checkbox" checked={!!dati.consenso} onChange={(e) => metti("consenso", e.target.checked)} />
          {nome} ha accettato di condividere queste informazioni personali{riga?.consenso_il ? ` (dal ${dataBella(riga.consenso_il)})` : ""}
        </label>
        {sue && (
          <div className="cn-sue">
            <strong>Inserite da {nome} in «Le mie date»</strong> <small>(aggiornate il {dataBella(sue.aggiornato_il.slice(0, 10))})</small>
            <ul>
              {sue.compleanno && <li>Compleanno: {dataBella(sue.compleanno)}</li>}
              {(sue.figli || []).map((f, j) => <li key={"f" + j}>{f.nome}, {f.relazione || "figlio/a"}{f.nascita ? `: nato/a il ${dataBella(f.nascita)} (${eta(f.nascita)})` : ""}</li>)}
              {(sue.ricorrenze || []).map((r, j) => <li key={"r" + j}>{r.cosa}{r.data ? `: ${giornoMese(r.data)}` : ""}</li>)}
            </ul>
          </div>
        )}
        {!dati.consenso ? <p className="aa-nota">Chiedi il consenso prima di annotare compleanni, famiglia e passioni: senza la spunta la sezione resta chiusa.</p> : (
          <div className="aa-griglia-campi">
            <label className="aa-campo"><span>Compleanno di {nome}</span>
              <input type="date" value={dati.compleanno || ""} onChange={(e) => metti("compleanno", e.target.value)} /></label>
            <div className="aa-campo aa-campo-largo"><span>Figli</span>
              {(dati.figli || []).map((f, j) => (
                <div className="cn-riga" key={j}>
                  <input placeholder="Nome" value={f.nome || ""} onChange={(e) => mettiLista("figli", j, "nome", e.target.value)} />
                  <select value={f.relazione || "figlio/a"} onChange={(e) => mettiLista("figli", j, "relazione", e.target.value)}>
                    <option>figlio/a</option><option>figlio</option><option>figlia</option></select>
                  <input type="date" value={f.nascita || ""} onChange={(e) => mettiLista("figli", j, "nascita", e.target.value)} aria-label="Data di nascita" />
                  <span className="cn-eta">{eta(f.nascita)}</span>
                  <button className="aa-link aa-link-rosso" onClick={() => metti("figli", dati.figli.filter((_, x) => x !== j))}>togli</button>
                </div>
              ))}
              <button className="aa-btn aa-btn-piccolo cn-aggiungi" onClick={() => metti("figli", [...(dati.figli || []), { nome: "", relazione: "figlio/a", nascita: "" }])}>+ Aggiungi un figlio</button>
            </div>
            <div className="aa-campo aa-campo-largo"><span>Altre ricorrenze (anniversario, onomastico, traguardi in agenzia…)</span>
              {(dati.ricorrenze || []).map((r, j) => (
                <div className="cn-riga" key={j}>
                  <input placeholder="Che cosa" value={r.cosa || ""} onChange={(e) => mettiLista("ricorrenze", j, "cosa", e.target.value)} />
                  <input type="date" value={r.data || ""} onChange={(e) => mettiLista("ricorrenze", j, "data", e.target.value)} aria-label="Data" />
                  <button className="aa-link aa-link-rosso" onClick={() => metti("ricorrenze", dati.ricorrenze.filter((_, x) => x !== j))}>togli</button>
                </div>
              ))}
              <button className="aa-btn aa-btn-piccolo cn-aggiungi" onClick={() => metti("ricorrenze", [...(dati.ricorrenze || []), { cosa: "", data: "" }])}>+ Aggiungi una ricorrenza</button>
            </div>
            {PERSONALE.map(([k, e]) => testo(k, e, false))}
          </div>
        )}
        <p className="aa-nota">Non annotare informazioni su salute, religione o opinioni politiche.</p>
      </section>

      <div className="aa-modulo-azioni">
        <span className="aa-nota cn-stato">{stato === "salvo" ? "Salvo…" : stato === "salvato" ? "Salvato" : stato === "modificato" ? "Modifiche da salvare" : stato}</span>
        <button className="aa-btn aa-btn-pieno" onClick={salva} disabled={stato === "salvo"}>Salva il quadro di {nome}</button>
      </div>

      <section className="aa-card">
        <h2 className="aa-h2">Diario delle One to One</h2>
        <div className="aa-griglia-campi">
          <label className="aa-campo"><span>Data</span><input type="date" value={nuova.data} onChange={(e) => setNuova({ ...nuova, data: e.target.value })} /></label>
          <label className="aa-campo"><span>Tipo</span>
            <select value={nuova.tipo} onChange={(e) => setNuova({ ...nuova, tipo: e.target.value })}>{TIPI.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="aa-campo aa-campo-largo"><span>Che cosa è emerso</span>
            <textarea rows={3} value={nuova.emerso} onChange={(e) => setNuova({ ...nuova, emerso: e.target.value })} /></label>
          <label className="aa-campo aa-campo-largo"><span>Impegni presi (suoi e tuoi)</span>
            <textarea rows={2} value={nuova.impegni} onChange={(e) => setNuova({ ...nuova, impegni: e.target.value })} /></label>
        </div>
        <p><button className="aa-btn aa-btn-pieno" onClick={aggiungiNota}>Aggiungi al diario</button></p>
        {!diario.length ? <p className="aa-nota">Ancora nessuna nota.</p> : (
          <ul className="cn-diario">
            {diario.map((x) => x.n ? (
              <li key={x.chiave}>
                <div className="cn-diario-testa"><strong>{dataBella(x.n.data)}</strong><span className="cn-tipo">{x.n.tipo}</span>
                  <button className="aa-link aa-link-rosso" onClick={() => togliNota(x.n.id)}>elimina</button></div>
                {x.n.emerso && <p>{x.n.emerso}</p>}
                {x.n.impegni && <p className="cn-impegni"><em>Impegni:</em> {x.n.impegni}</p>}
              </li>
            ) : (
              <li key={x.chiave} className="cn-verifica">
                <div className="cn-diario-testa"><strong>{nomeMese(x.v.mese)}</strong><span className="cn-tipo">verifica mensile{x.v.semaforo ? ` · ${x.v.semaforo}` : ""}</span></div>
                {x.v.note_coach && <p>{x.v.note_coach}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
