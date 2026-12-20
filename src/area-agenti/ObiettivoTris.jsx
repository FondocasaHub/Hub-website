// "Il mio obiettivo 2027": il foglio tris degli incarichi in cima a La mia giornata.
// Obiettivo personale da budget_collaboratori (voce incarichi e fatturato, trimestri).
// Le X si mettono da sole: una per ogni ingaggio marketing inviato dall'agente dal 1/1 dell'anno
// (richieste_marketing, escluse le respinte). Nessuna scrittura: legge solo dati che l'agente vede già.
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

const ANNO = 2027;
const MESI = ["gen – mar", "apr – giu", "lug – set", "ott – dic"];
const euro = (v) => Math.round(Number(v) || 0).toLocaleString("it-IT") + " €";

export default function ObiettivoTris({ profilo }) {
  const [budget, setBudget] = useState(null);
  const [ingaggi, setIngaggi] = useState([]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const { data: b } = await supabase.from("budget_collaboratori")
        .select("voce, importo, trimestri").eq("anno", ANNO).eq("profilo", profilo.id).eq("ambito", "personale");
      const { data: r } = await supabase.from("richieste_marketing")
        .select("id, creato_il, codice_annuncio, stato").eq("utente", profilo.id)
        .gte("creato_il", `${ANNO}-01-01`).lt("creato_il", `${ANNO + 1}-01-01`)
        .neq("stato", "respinta").order("creato_il", { ascending: true });
      if (!vivo) return;
      setBudget(b || []);
      setIngaggi(r || []);
    })();
    return () => { vivo = false; };
  }, [profilo.id]);

  if (!budget || budget.length === 0) return null;
  const voce = (v) => budget.find((x) => x.voce === v);
  const fatturato = voce("fatturato");
  const inc = voce("incarichi");
  const totale = inc ? Math.round(Number(inc.importo)) : 0;
  const trimestri = inc && Array.isArray(inc.trimestri) && inc.trimestri.length === 4 ? inc.trimestri.map(Number) : (totale ? [0, 1, 2, 3].map((q) => Math.floor(totale / 4) + (q < totale % 4 ? 1 : 0)) : []);
  const fatti = ingaggi.length;
  const prima = new Date() < new Date(`${ANNO}-01-01T00:00:00`);

  let numero = 0;
  return (
    <section className="aa-card ot-card" aria-labelledby="ot-titolo">
      <div className="ot-testa">
        <div>
          <p className="aa-occhiello">Il mio obiettivo {ANNO}</p>
          <h2 className="aa-h2" id="ot-titolo">Il tuo tris degli incarichi</h2>
          <p className="aa-nota">
            {totale
              ? prima
                ? `Si parte il 1° gennaio: ogni ingaggio marketing che invii mette una X rossa su un cerchio.`
                : `Ogni ingaggio marketing che invii mette da solo una X rossa su un cerchio.`
              : "Il tuo budget non ha un obiettivo di incarichi: conta il risultato delle provvigioni."}
          </p>
        </div>
        <div className="ot-numeri">
          {fatturato && <div><small>Provvigioni {ANNO}</small><strong>{euro(fatturato.importo)}</strong></div>}
          {totale > 0 && <div><small>Incarichi</small><strong>{Math.min(fatti, totale)}<span>/{totale}</span></strong></div>}
        </div>
      </div>
      {totale > 0 && (
        <div className="ot-trimestri">
          {trimestri.map((n, q) => (
            <div className="ot-trimestre" key={q}>
              <div className="ot-etichetta"><b>{q + 1}° trim.</b><span>{MESI[q]}</span></div>
              <div className="ot-cerchi">
                {Array.from({ length: n }, () => {
                  const i = numero++;
                  const ing = ingaggi[i];
                  return (
                    <span key={i} className={"ot-cerchio" + (ing ? " ot-fatto" : "")}
                      title={ing ? `Incarico ${i + 1}: ingaggio del ${new Date(ing.creato_il).toLocaleDateString("it-IT")}${ing.codice_annuncio ? " · " + ing.codice_annuncio : ""}` : `Incarico ${i + 1}`}
                      aria-label={ing ? `Incarico ${i + 1} preso` : `Incarico ${i + 1} da prendere`}>
                      {ing ? <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10 L30 30 M30 10 L10 30" /></svg> : <em>{i + 1}</em>}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          {fatti > totale && <p className="aa-nota">Obiettivo superato: {fatti - totale} incarichi oltre il budget. Continua così.</p>}
        </div>
      )}
    </section>
  );
}
