// «Le mie date»: ogni collaboratore aggiorna da sé compleanno, figli e ricorrenze (richiesta di Nicola, 20/12/2026).
// Le vede solo lui e Nicola, che le ritrova nel percorso «Conoscersi». Tabella persona_date (RLS: le mie + admin).
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

const vuote = { compleanno: "", figli: [], ricorrenze: [] };

export default function LeMieDate({ profilo }) {
  const [dati, setDati] = useState(null);
  const [consenso, setConsenso] = useState(false);
  const [gia, setGia] = useState(false);
  const [stato, setStato] = useState("");

  useEffect(() => {
    supabase.from("persona_date").select("*").eq("profilo", profilo.id).maybeSingle().then(({ data, error }) => {
      if (error) setStato("errore: " + error.message);
      if (data) { setGia(true); setConsenso(true); }
      setDati(data ? { compleanno: data.compleanno || "", figli: data.figli || [], ricorrenze: data.ricorrenze || [] } : vuote);
    });
  }, [profilo.id]);

  if (!dati) return <div className="aa-spinner" aria-label="Caricamento" />;
  const metti = (k, v) => { setDati((d) => ({ ...d, [k]: v })); setStato("modificato"); };
  const mettiLista = (lista, i, k, v) => metti(lista, dati[lista].map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  async function salva() {
    if (!consenso) return;
    setStato("salvo");
    const riga = {
      profilo: profilo.id, compleanno: dati.compleanno || null,
      figli: dati.figli.filter((f) => f.nome || f.nascita), ricorrenze: dati.ricorrenze.filter((r) => r.cosa || r.data),
      aggiornato_il: new Date().toISOString(),
    };
    const { error } = await supabase.from("persona_date").upsert(riga);
    if (error) { setStato("errore: " + error.message); return; }
    setGia(true); setStato("salvato");
  }
  async function cancella() {
    if (!window.confirm("Cancelli tutte le tue date? Nicola non le vedrà più.")) return;
    const { error } = await supabase.from("persona_date").delete().eq("profilo", profilo.id);
    if (error) { setStato("errore: " + error.message); return; }
    setDati(vuote); setConsenso(false); setGia(false); setStato("cancellate");
  }

  return (
    <section className="aa-card">
      <h2 className="aa-h2">Le mie date</h2>
      <p className="aa-nota">Il tuo compleanno, quello dei tuoi figli e le date importanti per te, così in agenzia non ce le dimentichiamo.
        Le vedi solo tu e Nicola. Tutto è facoltativo e puoi cambiarle o cancellarle quando vuoi.</p>
      <label className="aa-spunta-grande cn-consenso">
        <input type="checkbox" checked={consenso} disabled={gia} onChange={(e) => setConsenso(e.target.checked)} />
        Acconsento che Nicola veda queste date nel mio percorso
      </label>
      {consenso && (
        <div className="aa-griglia-campi">
          <label className="aa-campo"><span>Il mio compleanno</span>
            <input type="date" value={dati.compleanno} onChange={(e) => metti("compleanno", e.target.value)} /></label>
          <div className="aa-campo aa-campo-largo"><span>I miei figli</span>
            {dati.figli.map((f, j) => (
              <div className="cn-riga" key={j}>
                <input placeholder="Nome" value={f.nome || ""} onChange={(e) => mettiLista("figli", j, "nome", e.target.value)} />
                <select value={f.relazione || "figlio/a"} onChange={(e) => mettiLista("figli", j, "relazione", e.target.value)}>
                  <option>figlio/a</option><option>figlio</option><option>figlia</option></select>
                <input type="date" value={f.nascita || ""} onChange={(e) => mettiLista("figli", j, "nascita", e.target.value)} aria-label="Data di nascita" />
                <button className="aa-link aa-link-rosso" onClick={() => metti("figli", dati.figli.filter((_, x) => x !== j))}>togli</button>
              </div>
            ))}
            <button className="aa-btn aa-btn-piccolo cn-aggiungi" onClick={() => metti("figli", [...dati.figli, { nome: "", relazione: "figlio/a", nascita: "" }])}>+ Aggiungi un figlio</button>
          </div>
          <div className="aa-campo aa-campo-largo"><span>Altre date importanti (anniversario, onomastico…)</span>
            {dati.ricorrenze.map((r, j) => (
              <div className="cn-riga" key={j}>
                <input placeholder="Che cosa" value={r.cosa || ""} onChange={(e) => mettiLista("ricorrenze", j, "cosa", e.target.value)} />
                <input type="date" value={r.data || ""} onChange={(e) => mettiLista("ricorrenze", j, "data", e.target.value)} aria-label="Data" />
                <button className="aa-link aa-link-rosso" onClick={() => metti("ricorrenze", dati.ricorrenze.filter((_, x) => x !== j))}>togli</button>
              </div>
            ))}
            <button className="aa-btn aa-btn-piccolo cn-aggiungi" onClick={() => metti("ricorrenze", [...dati.ricorrenze, { cosa: "", data: "" }])}>+ Aggiungi una data</button>
          </div>
        </div>
      )}
      <div className="cn-azioni">
        {gia && <button className="aa-link aa-link-rosso" onClick={cancella}>Cancella le mie date</button>}
        <span className="aa-nota cn-stato">{stato === "salvo" ? "Salvo…" : stato === "salvato" ? "Salvate" : stato === "modificato" ? "Modifiche da salvare" : stato === "cancellate" ? "Cancellate" : stato}</span>
        <button className="aa-btn aa-btn-pieno" onClick={salva} disabled={!consenso || stato === "salvo"}>Salva le mie date</button>
      </div>
    </section>
  );
}
