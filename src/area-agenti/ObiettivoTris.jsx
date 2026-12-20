// "Il mio obiettivo 2027": il foglio tris in cima a La mia giornata.
// Obiettivo personale da budget_collaboratori (ambito personale): fatturato azienda e, per trimestre,
//  - incarichi (agenti): X automatica per ogni ingaggio marketing inviato dal 1/1 (richieste_marketing, escluse le respinte);
//  - incarichi_ricerca (buyer): X automatica per ogni incarico di ricerca registrato nell'Area Agenti con firma nell'anno;
//  - appuntamenti_acquisizione (buyer): X segnata dalla buyer con un clic (obiettivo_spunte); un clic sull'ultima X la toglie.
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

const ANNO = 2027;
const MESI = ["gen – mar", "apr – giu", "lug – set", "ott – dic"];
const euro = (v) => Math.round(Number(v) || 0).toLocaleString("it-IT") + " €";
const dataIT = (d) => new Date(d).toLocaleDateString("it-IT");
const dalAl = (q, col) => q.gte(col, `${ANNO}-01-01`).lt(col, `${ANNO + 1}-01-01`);

const GRIGLIE = [
  { voce: "incarichi", titolo: "Incarichi", singolare: "Incarico", come: "ogni ingaggio marketing che invii" },
  { voce: "incarichi_ricerca", titolo: "Incarichi di ricerca", singolare: "Incarico di ricerca", come: "ogni incarico di ricerca che registri nell'Area Agenti" },
  { voce: "appuntamenti_acquisizione", titolo: "Appuntamenti di acquisizione fissati ai listing", singolare: "Appuntamento", come: "un clic sul primo cerchio libero, ogni volta che fissi un appuntamento a un listing", aMano: true },
];

function dividi(riga) {
  const tot = Math.round(Number(riga.importo) || 0);
  const t = Array.isArray(riga.trimestri) && riga.trimestri.length === 4 ? riga.trimestri.map(Number) : [0, 1, 2, 3].map((q) => Math.floor(tot / 4) + (q < tot % 4 ? 1 : 0));
  return { tot, t };
}

function Griglia({ g, riga, fatti, prima, onSegna, onTogli, occupato }) {
  const { tot, t } = dividi(riga);
  let numero = 0;
  return (
    <div className="ot-griglia">
      <div className="ot-griglia-testa">
        <h3 className="aa-h3">{g.titolo}</h3>
        <strong className="ot-conto">{Math.min(fatti.length, tot)}<span>/{tot}</span></strong>
      </div>
      <p className="aa-nota">{prima ? "Si parte il 1° gennaio: la" : "La"} X rossa si mette con {g.come}.</p>
      <div className="ot-trimestri">
        {t.map((n, q) => (
          <div className="ot-trimestre" key={q}>
            <div className="ot-etichetta"><b>{q + 1}° trim.</b><span>{MESI[q]}</span></div>
            <div className="ot-cerchi">
              {Array.from({ length: n }, () => {
                const i = numero++;
                const f = fatti[i];
                const prossimo = g.aMano && !prima && i === fatti.length;
                const ultimo = g.aMano && f && i === fatti.length - 1;
                const titolo = f ? `${g.singolare} ${i + 1}: ${dataIT(f.data)}${f.extra ? " · " + f.extra : ""}${ultimo ? " (clic per togliere)" : ""}` : `${g.singolare} ${i + 1}${prossimo ? " (clic per segnarlo)" : ""}`;
                const contenuto = f ? <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10 L30 30 M30 10 L10 30" /></svg> : <em>{i + 1}</em>;
                const classe = "ot-cerchio" + (f ? " ot-fatto" : "") + (prossimo || ultimo ? " ot-cliccabile" : "");
                if (prossimo || ultimo) {
                  return <button type="button" key={i} className={classe} title={titolo} disabled={occupato}
                    aria-label={ultimo ? `Togli la X dall'${g.singolare.toLowerCase()} ${i + 1}` : `Segna l'${g.singolare.toLowerCase()} ${i + 1}`}
                    onClick={() => (ultimo ? onTogli(f.id) : onSegna())}>{contenuto}</button>;
                }
                return <span key={i} className={classe} title={titolo} aria-label={f ? `${g.singolare} ${i + 1} fatto` : `${g.singolare} ${i + 1} da fare`}>{contenuto}</span>;
              })}
            </div>
          </div>
        ))}
        {fatti.length > tot && <p className="aa-nota">Obiettivo superato: {fatti.length - tot} oltre il budget. Continua così.</p>}
      </div>
    </div>
  );
}

export default function ObiettivoTris({ profilo }) {
  const [budget, setBudget] = useState(null);
  const [fatti, setFatti] = useState({});
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState("");

  const carica = async () => {
    const { data: b } = await supabase.from("budget_collaboratori")
      .select("voce, importo, trimestri").eq("anno", ANNO).eq("profilo", profilo.id).eq("ambito", "personale");
    const voci = new Set((b || []).map((x) => x.voce));
    const f = {};
    if (voci.has("incarichi")) {
      const { data } = await dalAl(supabase.from("richieste_marketing").select("id, creato_il, codice_annuncio")
        .eq("utente", profilo.id).neq("stato", "respinta"), "creato_il").order("creato_il", { ascending: true });
      f.incarichi = (data || []).map((r) => ({ id: r.id, data: r.creato_il, extra: r.codice_annuncio }));
    }
    if (voci.has("incarichi_ricerca")) {
      const { data } = await dalAl(supabase.from("incarichi_ricerca").select("id, data_firma")
        .eq("creato_da", profilo.id).neq("committente", ""), "data_firma").order("data_firma", { ascending: true });
      f.incarichi_ricerca = (data || []).map((r) => ({ id: r.id, data: r.data_firma }));
    }
    if (voci.has("appuntamenti_acquisizione")) {
      const { data } = await supabase.from("obiettivo_spunte").select("id, creato_il")
        .eq("profilo", profilo.id).eq("anno", ANNO).eq("voce", "appuntamenti_acquisizione").order("creato_il", { ascending: true });
      f.appuntamenti_acquisizione = (data || []).map((r) => ({ id: r.id, data: r.creato_il }));
    }
    return { b: b || [], f };
  };

  useEffect(() => {
    let vivo = true;
    carica().then(({ b, f }) => { if (vivo) { setBudget(b); setFatti(f); } });
    return () => { vivo = false; };
  }, [profilo.id]);

  const aggiorna = async (azione) => {
    setOccupato(true); setErrore("");
    const { error } = await azione;
    if (error) setErrore("Non sono riuscito a salvare: riprova tra poco.");
    const { f } = await carica();
    setFatti(f); setOccupato(false);
  };
  const segna = () => aggiorna(supabase.from("obiettivo_spunte").insert({ profilo: profilo.id, anno: ANNO, voce: "appuntamenti_acquisizione" }));
  const togli = (id) => aggiorna(supabase.from("obiettivo_spunte").delete().eq("id", id));

  if (!budget || budget.length === 0) return null;
  const fatturato = budget.find((x) => x.voce === "fatturato");
  const griglie = GRIGLIE.filter((g) => budget.find((x) => x.voce === g.voce && Number(x.importo) > 0));
  const prima = new Date() < new Date(`${ANNO}-01-01T00:00:00`);

  return (
    <section className="aa-card ot-card" aria-labelledby="ot-titolo">
      <div className="ot-testa">
        <div>
          <p className="aa-occhiello">Il mio obiettivo {ANNO}</p>
          <h2 className="aa-h2" id="ot-titolo">{griglie.length > 1 ? "Il tuo tris degli obiettivi" : "Il tuo tris degli incarichi"}</h2>
          {griglie.length === 0 && <p className="aa-nota">Il tuo budget non ha obiettivi a numero: conta il fatturato azienda.</p>}
        </div>
        <div className="ot-numeri">
          {fatturato && <div><small>Fatturato azienda {ANNO}</small><strong>{euro(fatturato.importo)}</strong></div>}
        </div>
      </div>
      {griglie.map((g) => (
        <Griglia key={g.voce} g={g} riga={budget.find((x) => x.voce === g.voce)} fatti={fatti[g.voce] || []}
          prima={prima} onSegna={segna} onTogli={togli} occupato={occupato} />
      ))}
      {errore && <p className="aa-errore">{errore}</p>}
    </section>
  );
}
