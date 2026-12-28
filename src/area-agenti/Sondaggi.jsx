// Customer Care: risposte dei clienti ai sondaggi. Solo Store Manager e Team Manager (il proprio team, mai le risposte su di sé).
// Chi vede cosa lo decide il database: supabase/area-agenti-sondaggi.sql.
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { MOMENTI, domandeDi, inForma, etichetta } from "../sondaggio/domande.js";

const CAMPI = "id, momento, ruolo, user_id, contatto_vendilo, nome, creato_il, risposto_il, risposte, motivi, gestito_il, esito";
const ESIGENZE = { bisogno: ["comprare", "vendere", "mutuo", "affittare"], interesse: ["si"], rivedere: ["si"], rata: ["si"], assicurazioni: ["si"], segnalazione: ["si"],
  progetto: ["piu_grande", "piu_piccola", "vendere", "investire", "affittare", "ristrutturare"] };
const MINIMO = 5; // sotto questo numero di risposte non si mostrano medie
const data = (s) => new Date(s).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Rome" });
const daChiamare = (r) => r.risposto_il && r.motivi.length > 0 && !r.gestito_il;
const testo = (d, chi) => inForma(d.testo, "lei", chi);

export default function Sondaggi() {
  const [righe, setRighe] = useState(null);
  const [persone, setPersone] = useState([]);
  const [errore, setErrore] = useState("");
  const [esiti, setEsiti] = useState({});
  const [ricarica, setRicarica] = useState(0);

  useEffect(() => { supabase.rpc("one_to_one_collaboratori").then(({ data: p }) => setPersone(p || [])); }, []);
  useEffect(() => {
    supabase.from("sondaggi").select(CAMPI).order("creato_il", { ascending: false }).limit(1000)
      .then(({ data: d, error }) => { if (error) setErrore("I sondaggi non sono disponibili: " + error.message); setRighe(d || []); });
  }, [ricarica]);

  const chiudi = async (r) => {
    setErrore("");
    const { error } = await supabase.rpc("sondaggio_gestito", { p_id: r.id, p_esito: esiti[r.id] || "" });
    if (error) return setErrore(error.message);
    setRicarica((n) => n + 1);
  };

  if (righe === null) return <div className="aa-spinner" aria-label="Caricamento" />;
  const nomeDi = (id) => persone.find((x) => x.user_id === id)?.nome || (id ? "Altro collaboratore" : "Nessun consulente");
  const risposte = righe.filter((r) => r.risposto_il);
  const aperti = risposte.filter(daChiamare);
  const consigli = risposte.map((r) => r.risposte?.consiglio).filter(Number.isInteger);
  const nps = consigli.length >= MINIMO ? Math.round((consigli.filter((v) => v >= 9).length - consigli.filter((v) => v <= 6).length) / consigli.length * 100) : null;

  return (
    <>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Customer Care</p>
        <h1 className="aa-titolo">Sondaggi clienti</h1>
        <p className="aa-sottotitolo">Riservato ai responsabili: gli agenti non vedono questa pagina. Chi ha avuto un problema si chiama entro 24 ore lavorative.</p>
      </div>
      {errore && <p className="aa-errore" role="alert">{errore}</p>}
      <div className="aa-kpi">
        <div className="aa-kpi-box"><span>Da chiamare</span><strong>{aperti.length}</strong></div>
        <div className="aa-kpi-box"><span>Risposte su sondaggi mandati</span><strong>{risposte.length} su {righe.length}</strong></div>
        <div className="aa-kpi-box"><span>Indice di consiglio (NPS)</span><strong>{nps === null ? "Dati insufficienti" : nps}</strong></div>
      </div>
      <section className="aa-card">
        <h2 className="aa-h2">Da chiamare ({aperti.length})</h2>
        {!aperti.length && <p>Nessun cliente in attesa.</p>}
        {aperti.map((r) => (
          <article key={r.id} className="sd-scheda">
            <Testata r={r} nomeDi={nomeDi} />
            <Risposte r={r} chi={nomeDi(r.user_id)} />
            <label className="aa-campo"><span>Com'è andata la telefonata</span>
              <input value={esiti[r.id] || ""} maxLength={500} onChange={(e) => setEsiti({ ...esiti, [r.id]: e.target.value })} /></label>
            <button className="aa-btn aa-btn-pieno aa-btn-piccolo" onClick={() => chiudi(r)}>Segna come risolto</button>
          </article>
        ))}
      </section>
      <section className="aa-card">
        <h2 className="aa-h2">Tutte le risposte</h2>
        {!risposte.length && <p>Ancora nessuna risposta.</p>}
        {risposte.filter((r) => !daChiamare(r)).map((r) => (
          <details key={r.id} className="sd-scheda">
            <summary><Testata r={r} nomeDi={nomeDi} /></summary>
            <Risposte r={r} chi={nomeDi(r.user_id)} />
            {r.gestito_il && <p className="aa-nota">Chiamato il {data(r.gestito_il)}: {r.esito}</p>}
          </details>
        ))}
      </section>
    </>
  );
}

function Testata({ r, nomeDi }) {
  const m = MOMENTI[r.momento];
  const esigenze = domandeDi(r.momento, r.ruolo).filter((d) => ESIGENZE[d.campo]?.includes(r.risposte?.[d.campo]));
  return (
    <span className="sd-testata">
      <strong>{r.nome || "Cliente"}{r.contatto_vendilo ? ` · contatto Vendilo ${r.contatto_vendilo}` : ""}</strong>
      <small>{m.percorso}, {m.quando} · {nomeDi(r.user_id)} · {data(r.risposto_il)}</small>
      {esigenze.map((d) => <small key={d.campo} className="sd-esigenza">{testo(d)} {etichetta(d, r.risposte[d.campo])}</small>)}
    </span>
  );
}

function Risposte({ r, chi }) {
  return (
    <dl className="sd-risposte">
      {domandeDi(r.momento, r.ruolo).filter((d) => r.risposte?.[d.campo] !== undefined).map((d) => (
        <div key={d.campo} className={r.motivi.includes(d.campo) ? "sd-problema" : ""}><dt>{testo(d, chi)}</dt><dd>{etichetta(d, r.risposte[d.campo])}</dd></div>
      ))}
    </dl>
  );
}
