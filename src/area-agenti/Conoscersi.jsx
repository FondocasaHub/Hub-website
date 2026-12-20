// «Conoscersi»: il percorso personale di ogni collaboratore (richiesta di Nicola, 20/12/2026).
// Una scheda per persona con quello che emerge dal questionario «Conoscersi meglio» e dalle One to One (motivazioni,
// modo di lavorare, crescita, famiglia e ricorrenze), più il diario degli incontri, da aggiornare a ogni One to One.
// Visibile e modificabile SOLO dall'admin (tabelle persona_collaboratori e persona_note, RLS sono_admin()).
// Dati familiari solo con il consenso della persona: senza la spunta del consenso la sezione resta chiusa.
import React, { useEffect, useMemo, useRef, useState } from "react";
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
// Ruota della vita: voto di soddisfazione da 1 a 10 per area (solo il voto, nessun dettaglio).
const RUOTA = [
  ["lavoro", "Lavoro e carriera"], ["soldi", "Soldi"], ["benessere", "Salute e benessere"], ["famiglia", "Famiglia"],
  ["amore", "Amore e relazioni"], ["amici", "Amici e vita sociale"], ["crescita", "Crescita personale"], ["svago", "Tempo libero"],
];

function Ruota({ ultima, prima }) {
  const C = 160, R = 120, n = RUOTA.length;
  const punto = (i, v) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [C + Math.cos(a) * R * (v / 10), C + Math.sin(a) * R * (v / 10)]; };
  const poligono = (val) => RUOTA.map(([k], i) => punto(i, Number(val?.[k] || 0)).join(",")).join(" ");
  return (
    <svg viewBox="-75 -15 470 350" className="cn-ruota" role="img" aria-label="Ruota della vita">
      {[2, 4, 6, 8, 10].map((v) => <circle key={v} cx={C} cy={C} r={(R * v) / 10} className="cn-ruota-anello" />)}
      {RUOTA.map(([k, nome], i) => {
        const [x, y] = punto(i, 10); const [tx, ty] = punto(i, 11.6);
        return (
          <g key={k}>
            <line x1={C} y1={C} x2={x} y2={y} className="cn-ruota-raggio" />
            <text x={tx} y={ty} textAnchor={Math.abs(tx - C) < 8 ? "middle" : tx > C ? "start" : "end"} dominantBaseline="middle" className="cn-ruota-nome">{nome}</text>
          </g>
        );
      })}
      {prima && <polygon points={poligono(prima.valori)} className="cn-ruota-prima" />}
      {ultima && <polygon points={poligono(ultima.valori)} className="cn-ruota-ultima" />}
    </svg>
  );
}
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

// Pagina a sé nell'Area Agenti, accanto a One to One (richiesta di Nicola, 20/12/2026).
export function PaginaConoscersi({ profilo }) {
  return (
    <>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Coaching · riservato</p>
        <h1 className="aa-titolo">Conoscersi</h1>
        <p className="aa-sottotitolo">Il percorso di ogni collaboratore: chi è, che cosa lo motiva, la sua famiglia e che cosa emerge a ogni One to One. Lo vedi solo tu.</p>
      </div>
      <Conoscersi profilo={profilo} />
    </>
  );
}

export default function Conoscersi({ profilo }) {
  const [persone, setPersone] = useState(null);
  const [schede, setSchede] = useState({});
  const [ultime, setUltime] = useState({});
  const [aperto, setAperto] = useState(null);
  const [brief, setBrief] = useState(null);
  const [errore, setErrore] = useState("");
  const [ricarica, setRicarica] = useState(0);

  useEffect(() => {
    Promise.all([
      supabase.from("profiles").select("id, nome, team, ruolo, email").eq("attivo", true).neq("ruolo", "admin").order("nome"),
      supabase.from("persona_collaboratori").select("profilo, dati, consenso_il, aggiornato_il"),
      supabase.from("persona_note").select("profilo, data").order("data", { ascending: false }),
    ]).then(([p, s, n]) => {
      const e = p.error || s.error || n.error;
      if (e) setErrore(e.message);
      setPersone((p.data || []).filter((x) => String(x.email || "").toLowerCase().endsWith("@fondocasa.it")));
      setSchede(Object.fromEntries((s.data || []).map((r) => [r.profilo, r])));
      const u = {}; (n.data || []).forEach((r) => { if (!u[r.profilo]) u[r.profilo] = r.data; }); setUltime(u);
    });
  }, [ricarica]);

  const prossime = useMemo(() => (persone || [])
    .flatMap((p) => ricorrenzeDi(p.nome.split(" ")[0], schede[p.id]?.dati))
    .filter((r) => r.giorni <= 45).sort((a, b) => a.giorni - b.giorni), [persone, schede]);

  if (profilo.ruolo !== "admin") return <p className="aa-nota">Questa sezione è riservata.</p>;
  if (persone === null) return <div className="aa-spinner" aria-label="Caricamento" />;
  if (brief) return <Brief persona={brief} riga={schede[brief.id]} onIndietro={() => setBrief(null)} />;
  if (aperto) return <Persona persona={aperto} riga={schede[aperto.id]} onBrief={() => setBrief(aperto)} onIndietro={() => { setAperto(null); setRicarica((x) => x + 1); }} />;

  return (
    <>
      {errore && <p className="aa-nota aa-errore">{errore}</p>}
      <ProssimeOneToOne persone={persone} onBrief={setBrief} />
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
                    <td>{s?.dati?.consenso ? "sì" : <span className="oo-meno">da chiedere</span>}</td>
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

function Persona({ persona, riga, onIndietro, onBrief }) {
  const [dati, setDati] = useState(() => ({ figli: [], ricorrenze: [], ...(riga?.dati || {}) }));
  const [salvato, setSalvato] = useState(riga?.aggiornato_il || null);
  const [stato, setStato] = useState("");
  const [note, setNote] = useState([]);
  const [verifiche, setVerifiche] = useState([]);
  const [nuova, setNuova] = useState({ data: oggi(), tipo: "one to one", emerso: "", impegni: "" });
  const [ricarica, setRicarica] = useState(0);
  const [ruota, setRuota] = useState({ data: oggi(), valori: {} });
  const nome = persona.nome.split(" ")[0];
  const ruote = [...(dati.ruote || [])].sort((a, b) => b.data.localeCompare(a.data));
  async function aggiungiRuota() {
    if (RUOTA.some(([k]) => !ruota.valori[k])) { window.alert("Dai un voto a tutte le otto aree."); return; }
    const nuovi = { ...dati, ruote: [...(dati.ruote || []).filter((x) => x.data !== ruota.data), ruota] };
    setDati(nuovi); await salva(nuovi); setRuota({ data: oggi(), valori: {} });
  }
  async function togliRuota(d) {
    if (!window.confirm(`Togli la ruota del ${dataBella(d)}?`)) return;
    const nuovi = { ...dati, ruote: (dati.ruote || []).filter((x) => x.data !== d) };
    setDati(nuovi); await salva(nuovi);
  }

  useEffect(() => {
    supabase.from("persona_note").select("*").eq("profilo", persona.id).order("data", { ascending: false }).order("id", { ascending: false })
      .then(({ data }) => setNote(data || []));
    supabase.from("one_to_one").select("mese, semaforo, note_coach").eq("user_id", persona.id).order("mese", { ascending: false })
      .then(({ data }) => setVerifiche((data || []).filter((v) => v.semaforo || !vuoto(v.note_coach))));
  }, [persona.id, ricarica]);

  const metti = (k, v) => { setDati((d) => ({ ...d, [k]: v })); setStato("modificato"); };
  const mettiLista = (lista, i, k, v) => metti(lista, dati[lista].map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  async function salva(nuovi) {
    const base = nuovi || dati;
    setStato("salvo");
    const pulito = { ...base, figli: (base.figli || []).filter((f) => f.nome || f.nascita), ricorrenze: (base.ricorrenze || []).filter((r) => r.cosa || r.data) };
    const { error } = await supabase.from("persona_collaboratori").upsert({
      profilo: persona.id, dati: pulito, consenso_il: base.consenso ? (riga?.consenso_il || oggi()) : null, aggiornato_il: new Date().toISOString(),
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
        <p><button className="aa-btn aa-btn-pieno" onClick={onBrief}>Brief per la One to One</button></p>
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

      <section className="aa-card">
        <h3 className="oo-h3"><span className="aa-sezione-n">7</span>Ruota della vita</h3>
        {!dati.consenso ? <p className="aa-nota">Si apre con il consenso (sezione 6).</p> : (
          <>
            <p className="aa-nota">Quanto è soddisfatto/a oggi di ogni area, da 1 a 10. Si fa al primo incontro e poi ogni tanto per vedere come cambia: in oro l'ultima, tratteggiata la precedente. Solo il voto, nessun dettaglio.</p>
            <div className="cn-ruota-box">
              <Ruota ultima={ruote[0]} prima={ruote[1]} />
              <div>
                <div className="aa-griglia-campi cn-ruota-voti">
                  <label className="aa-campo aa-campo-largo"><span>Data</span>
                    <input type="date" value={ruota.data} onChange={(e) => setRuota({ ...ruota, data: e.target.value })} /></label>
                  {RUOTA.map(([k, n]) => (
                    <label key={k} className="aa-campo"><span>{n}</span>
                      <select value={ruota.valori[k] || ""} onChange={(e) => setRuota({ ...ruota, valori: { ...ruota.valori, [k]: Number(e.target.value) } })}>
                        <option value="">–</option>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => <option key={v} value={v}>{v}</option>)}
                      </select></label>
                  ))}
                </div>
                <p><button className="aa-btn aa-btn-pieno" onClick={aggiungiRuota}>Salva la ruota</button></p>
              </div>
            </div>
            {ruote.length > 0 && (
              <div className="oo-scorri">
                <table className="aa-tabella">
                  <thead><tr><th>Data</th>{RUOTA.map(([k, n]) => <th key={k}>{n}</th>)}<th /></tr></thead>
                  <tbody>{ruote.map((r) => (
                    <tr key={r.data}><td>{dataBella(r.data)}</td>{RUOTA.map(([k]) => <td key={k}>{r.valori[k]}</td>)}
                      <td><button className="aa-link aa-link-rosso" onClick={() => togliRuota(r.data)}>togli</button></td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      <div className="aa-modulo-azioni">
        <span className="aa-nota cn-stato">{stato === "salvo" ? "Salvo…" : stato === "salvato" ? "Salvato" : stato === "modificato" ? "Modifiche da salvare" : stato}</span>
        <button className="aa-btn aa-btn-pieno" onClick={() => salva()} disabled={stato === "salvo"}>Salva il quadro di {nome}</button>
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

// ── Brief prima della One to One (richiesta di Nicola, 20/12/2026) ──────────────────────────────────────────
// Si compone da solo con i dati già presenti: prossimo incontro, ultima verifica mensile e impegni, ultima nota del
// diario, obiettivo 2027 (stessi conteggi del foglio in «La mia giornata»), ruota della vita, ricorrenze vicine,
// il suo perché, e tre domande suggerite. Solo lettura, visibile solo all'admin. Si stampa su una pagina.
const ANNO_OBIETTIVO = 2027;
const VOCI_OBIETTIVO = [["incarichi", "Incarichi"], ["incarichi_ricerca", "Incarichi di ricerca"], ["appuntamenti_acquisizione", "Appuntamenti di acquisizione"]];
const oraIT = (iso) => new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const trimestreOggi = () => { const t = oggi(); return t.slice(0, 4) < String(ANNO_OBIETTIVO) ? 0 : Math.floor((Number(t.slice(5, 7)) - 1) / 3) + 1; };

async function caricaBrief(id) {
  const dal = `${ANNO_OBIETTIVO}-01-01`, al = `${ANNO_OBIETTIVO + 1}-01-01`;
  const adesso = new Date(); adesso.setHours(0, 0, 0, 0);
  const [prox, verifiche, note, budget, rm, ir, sp] = await Promise.all([
    supabase.from("one_to_one").select("inizio").eq("user_id", id).gte("inizio", adesso.toISOString()).order("inizio", { ascending: true }).limit(1),
    supabase.from("one_to_one").select("mese, scheda, semaforo, note_coach, confermato_il").eq("user_id", id).order("mese", { ascending: false }).limit(6),
    supabase.from("persona_note").select("data, tipo, emerso, impegni").eq("profilo", id).order("data", { ascending: false }).limit(1),
    supabase.from("budget_collaboratori").select("voce, importo, trimestri").eq("anno", ANNO_OBIETTIVO).eq("profilo", id).eq("ambito", "personale"),
    supabase.from("richieste_marketing").select("id").eq("utente", id).neq("stato", "respinta").gte("creato_il", dal).lt("creato_il", al),
    supabase.from("incarichi_ricerca").select("id").eq("creato_da", id).neq("committente", "").gte("data_firma", dal).lt("data_firma", al),
    supabase.from("obiettivo_spunte").select("id").eq("profilo", id).eq("anno", ANNO_OBIETTIVO).eq("voce", "appuntamenti_acquisizione"),
  ]);
  const ultimaVerifica = (verifiche.data || []).find((v) => v.scheda && Object.keys(v.scheda).length) || null;
  const fatti = { incarichi: (rm.data || []).length, incarichi_ricerca: (ir.data || []).length, appuntamenti_acquisizione: (sp.data || []).length };
  return { prossimo: prox.data?.[0]?.inizio || null, verifica: ultimaVerifica, nota: note.data?.[0] || null, budget: budget.data || [], fatti };
}

function domandeSuggerite({ nome, verifica, nota, obiettivi, ruota }) {
  const d = [];
  const impegni = (verifica?.scheda?.impegni || []).filter((x) => !vuoto(x?.azione)).map((x) => x.azione);
  if (impegni.length) d.push(`Gli impegni di ${nomeMese(verifica.mese).toLowerCase()} («${impegni.slice(0, 2).join("», «")}»): li hai rispettati? Se no, che cosa è successo?`);
  else if (nota && !vuoto(nota.impegni)) d.push(`L'ultima volta ci eravamo detti: «${nota.impegni}». Com'è andata?`);
  const indietro = obiettivi.filter((o) => o.atteso > 0 && o.fatti < o.atteso);
  if (indietro.length) { const o = indietro[0]; d.push(`${o.nome}: sei a ${o.fatti} su ${o.atteso} attesi a fine trimestre. Che cosa ti serve per recuperare, e cosa posso fare io?`); }
  else if (obiettivi.some((o) => o.atteso > 0)) d.push("Sei in linea con l'obiettivo: che cosa sta funzionando e come lo ripetiamo il mese prossimo?");
  if (ruota) {
    const [k, v] = Object.entries(ruota.valori).sort((a, b) => a[1] - b[1])[0];
    const area = (RUOTA.find(([x]) => x === k) || [, k])[1];
    if (v <= 6) d.push(`Nella ruota della vita «${area}» è a ${v}. C'è qualcosa che possiamo fare, anche in agenzia, per alzarla di un punto?`);
  }
  d.push(`Da 1 a 10 com'è andato il mese per ${nome}? Che cosa manca per il 10?`);
  d.push("Qual è l'unica cosa che, se la fai questo mese, rende tutto il resto più facile?");
  return d.slice(0, 3);
}

function Brief({ persona, riga, onIndietro }) {
  const [b, setB] = useState(null);
  const foglio = useRef(null);
  const dati = riga?.dati || {};
  const nome = persona.nome.split(" ")[0];
  useEffect(() => { let vivo = true; caricaBrief(persona.id).then((x) => vivo && setB(x)); return () => { vivo = false; }; }, [persona.id]);
  if (!b) return <div className="aa-spinner" aria-label="Caricamento" />;

  const q = trimestreOggi();
  const obiettivi = VOCI_OBIETTIVO.map(([voce, n]) => {
    const r = b.budget.find((x) => x.voce === voce); if (!r) return null;
    const tri = Array.isArray(r.trimestri) ? r.trimestri.map(Number) : [];
    const atteso = q ? tri.slice(0, q).reduce((s, x) => s + (x || 0), 0) : 0;
    return { voce, nome: n, totale: Number(r.importo) || tri.reduce((s, x) => s + (x || 0), 0), atteso, fatti: b.fatti[voce] || 0 };
  }).filter(Boolean);
  const fatturato = b.budget.find((x) => x.voce === "fatturato");
  const ruote = [...(dati.ruote || [])].sort((x, y) => y.data.localeCompare(x.data));
  const ricorrenze = ricorrenzeDi(nome, dati).filter((r) => r.giorni <= 45).sort((x, y) => x.giorni - y.giorni);
  const v = b.verifica; const s = v?.scheda || {};
  const impegni = (s.impegni || []).filter((x) => !vuoto(x?.azione));
  const domande = domandeSuggerite({ nome, verifica: v, nota: b.nota, obiettivi, ruota: ruote[0] });

  function stampa() {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Brief One to One · ${persona.nome}</title><style>
      body{font-family:Jost,Arial,sans-serif;color:#0A1628;margin:18mm;font-size:10.5pt;line-height:1.4}
      h2{font-family:'Playfair Display',Georgia,serif;margin:0 0 2px}h3{font-size:10.5pt;color:#9a7b2c;text-transform:uppercase;letter-spacing:.06em;margin:14px 0 4px;border-bottom:1px solid #C9A84C}
      ul,ol{margin:4px 0;padding-left:18px}p{margin:3px 0}.aa-nota{color:#555}.cn-brief-griglia{display:block}button,.aa-link{display:none}
      table{border-collapse:collapse}td,th{padding:2px 8px 2px 0;text-align:left}@page{size:A4;margin:0}</style></head><body>${foglio.current.innerHTML}</body></html>`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }

  return (
    <>
      <div className="cn-brief-barra">
        <button className="aa-link oo-indietro" onClick={onIndietro}>← Indietro</button>
        <button className="aa-btn aa-btn-pieno" onClick={stampa}>Stampa il brief</button>
      </div>
      <section className="aa-card cn-brief" ref={foglio}>
        <h2 className="aa-h2">Brief One to One · {persona.nome}</h2>
        <p className="aa-nota">{persona.team ? `${persona.team} · ` : ""}{b.prossimo ? `Incontro: ${oraIT(b.prossimo)}` : "Nessun incontro prenotato"} · preparato il {dataBella(oggi())}</p>

        <div className="cn-brief-griglia">
          <div>
            <h3>Obiettivo {ANNO_OBIETTIVO}</h3>
            {!b.budget.length ? <p className="aa-nota">Nessun budget {ANNO_OBIETTIVO} nell'Area Agenti.</p> : (
              <>
                {fatturato && <p>Fatturato azienda: <strong>{Math.round(Number(fatturato.importo) || 0).toLocaleString("it-IT")} €</strong></p>}
                <table><tbody>{obiettivi.map((o) => (
                  <tr key={o.voce}><td>{o.nome}</td><td><strong>{o.fatti}</strong> su {o.totale}</td>
                    <td className={o.atteso && o.fatti < o.atteso ? "oo-meno" : ""}>{q ? `attesi a fine trimestre: ${o.atteso}` : ""}</td></tr>
                ))}</tbody></table>
                {!q && <p className="aa-nota">Il conteggio parte dal 1° gennaio {ANNO_OBIETTIVO}.</p>}
              </>
            )}

            <h3>Ultima verifica mensile</h3>
            {!v ? <p className="aa-nota">Nessuna verifica compilata.</p> : (
              <>
                <p>{nomeMese(v.mese)}{s.voto ? ` · voto ${s.voto}/10` : ""}{v.semaforo ? ` · semaforo ${v.semaforo}` : ""}{!v.confermato_il ? " · non confermata" : ""}</p>
                {!vuoto(v.note_coach) && <p><em>Tue note:</em> {v.note_coach}</p>}
                {impegni.length > 0 && <><p><strong>Impegni presi</strong></p><ul>{impegni.map((x, i) => (
                  <li key={i}>{x.azione}{x.atteso ? ` · ${x.atteso}` : ""}{x.entro ? ` · entro il ${dataBella(x.entro)}` : ""}</li>))}</ul></>}
              </>
            )}

            <h3>Dal diario</h3>
            {!b.nota ? <p className="aa-nota">Ancora nessuna nota.</p> : (
              <>
                <p><strong>{dataBella(b.nota.data)}</strong> · {b.nota.tipo}</p>
                {!vuoto(b.nota.emerso) && <p>{b.nota.emerso}</p>}
                {!vuoto(b.nota.impegni) && <p><em>Impegni:</em> {b.nota.impegni}</p>}
              </>
            )}
          </div>

          <div>
            <h3>Il suo perché</h3>
            {["perche", "anno_migliore", "serve"].every((k) => vuoto(dati[k])) ? <p className="aa-nota">Da raccogliere con il questionario «Conoscersi meglio».</p> : (
              <ul>
                {!vuoto(dati.perche) && <li><em>Perché lo fa:</em> {dati.perche}</li>}
                {!vuoto(dati.anno_migliore) && <li><em>Il suo 2027 migliore:</em> {dati.anno_migliore}</li>}
                {!vuoto(dati.serve) && <li><em>Che cosa gli serve:</em> {dati.serve}</li>}
                {!vuoto(dati.feedback) && <li><em>Feedback:</em> {dati.feedback}</li>}
              </ul>
            )}

            <h3>Ruota della vita</h3>
            {!ruote.length ? <p className="aa-nota">Ancora da fare.</p> : (
              <p>{RUOTA.map(([k, n]) => {
                const a = ruote[0].valori[k], p = ruote[1]?.valori[k];
                return <span key={k} className="cn-brief-voce">{n} <strong>{a}</strong>{p !== undefined && a !== p ? ` (${a > p ? "+" : ""}${a - p})` : ""}</span>;
              })}<br /><small className="aa-nota">del {dataBella(ruote[0].data)}{ruote[1] ? `, tra parentesi la differenza con il ${dataBella(ruote[1].data)}` : ""}</small></p>
            )}

            <h3>Ricorrenze vicine</h3>
            {!ricorrenze.length ? <p className="aa-nota">Nessuna nei prossimi 45 giorni.</p> : (
              <ul>{ricorrenze.map((r, i) => <li key={i}>{r.giorni === 0 ? "Oggi" : giornoMese(r.data)} · {r.testo}{r.anni ? ` (${r.anni} anni)` : ""}</li>)}</ul>
            )}
          </div>
        </div>

        <h3>Tre domande da fare</h3>
        <ol>{domande.map((x, i) => <li key={i}>{x}</li>)}</ol>
      </section>
    </>
  );
}

// Elenco delle One to One prenotate nei prossimi 31 giorni, con il brief di ognuna.
function ProssimeOneToOne({ persone, onBrief }) {
  const [righe, setRighe] = useState(null);
  useEffect(() => {
    const da = new Date(); da.setHours(0, 0, 0, 0); const a = new Date(da.getTime() + 31 * 86400000);
    supabase.from("one_to_one").select("user_id, inizio").gte("inizio", da.toISOString()).lt("inizio", a.toISOString()).order("inizio", { ascending: true })
      .then(({ data }) => setRighe(data || []));
  }, []);
  const perId = Object.fromEntries(persone.map((p) => [p.id, p]));
  const visibili = (righe || []).filter((r) => perId[r.user_id]);
  return (
    <section className="aa-card">
      <h2 className="aa-h2">Prossime One to One</h2>
      {righe === null ? <div className="aa-spinner" aria-label="Caricamento" /> : !visibili.length ? <p className="aa-nota">Nessuna One to One prenotata nei prossimi 31 giorni.</p> : (
        <>
          <p className="aa-nota">Il brief di ognuno è già pronto: si compone da solo con gli ultimi dati.</p>
          <ul className="cn-ricorrenze">{visibili.map((r) => (
            <li key={r.user_id + r.inizio}><strong>{oraIT(r.inizio)}</strong><span>{perId[r.user_id].nome}</span>
              <button className="aa-btn aa-btn-piccolo" onClick={() => onBrief(perId[r.user_id])}>Apri il brief</button></li>
          ))}</ul>
        </>
      )}
    </section>
  );
}
