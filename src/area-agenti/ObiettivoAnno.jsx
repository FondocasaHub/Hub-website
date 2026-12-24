// Riquadro "Il mio 2027" nell'app dell'Area Agenti (chiesto da Nicola il 24/12/2026): obiettivo personale di
// incarichi e fatturato con l'avanzamento, e il conto alla rovescia dei giorni dell'anno.
// I dati arrivano da obiettivi_collaboratori, che decide già chi vede cosa: ognuno sé stesso, il Team Manager
// il suo team, Store Manager e Amministrazione tutti. A chi vede più persone appare la scelta del collaboratore.
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { oggiRoma } from "./produttivita";

const PRIMO_ANNO = 2027;
const GIORNO = 86400000;
const euro = (v) => `${Math.round(Number(v) || 0).toLocaleString("it-IT", { useGrouping: "always" })} €`;
const numero = (v) => String(Math.round((Number(v) || 0) * 10) / 10).replace(".", ",");
const giorni = (n) => (n === 1 ? "1 giorno" : `${n} giorni`);

// oggi = "AAAA-MM-GG" (data di Roma). Il giorno in corso conta come trascorso.
export function contoGiorni(oggi, anno) {
  const [a, m, g] = oggi.split("-").map(Number);
  const inizio = Date.UTC(anno, 0, 1);
  const totale = Math.round((Date.UTC(anno + 1, 0, 1) - inizio) / GIORNO);
  const giorno = Math.round((Date.UTC(a, m - 1, g) - inizio) / GIORNO) + 1;
  if (giorno < 1) return { totale, giorno: 0, rimasti: totale, alVia: 1 - giorno };
  return { totale, giorno: Math.min(giorno, totale), rimasti: Math.max(0, totale - giorno), alVia: 0 };
}

export default function ObiettivoAnno({ profilo }) {
  const [oggi, setOggi] = useState(oggiRoma());
  const [righe, setRighe] = useState(null);
  const [errore, setErrore] = useState(false);
  const [scelto, setScelto] = useState(profilo.id);
  const anno = Math.max(PRIMO_ANNO, Number(oggi.slice(0, 4)));

  // L'app installata resta aperta per giorni: quando torna in primo piano si aggiornano data e numeri.
  const [giro, setGiro] = useState(0);
  useEffect(() => {
    const torna = () => { if (document.visibilityState === "visible") { setOggi(oggiRoma()); setGiro((n) => n + 1); } };
    document.addEventListener("visibilitychange", torna);
    return () => document.removeEventListener("visibilitychange", torna);
  }, []);

  useEffect(() => {
    let attivo = true;
    supabase.rpc("obiettivi_collaboratori", { p_anno: anno }).then(({ data, error }) => {
      if (!attivo) return;
      setErrore(Boolean(error));
      if (!error) setRighe(data || []);
    });
    return () => { attivo = false; };
  }, [anno, giro]);

  if (righe === null) return errore ? <section className="ac-card"><p className="aa-nota">Obiettivi {anno} non disponibili in questo momento.</p></section> : null;

  const persone = [...new Map(righe.map((r) => [r.profilo, r.nome])).entries()].sort((a, b) => a[1].localeCompare(b[1], "it"));
  if (!persone.length) return null;
  const chi = persone.some(([id]) => id === scelto) ? scelto : persone[0][0];
  const voce = (nome) => {
    const r = righe.find((x) => x.profilo === chi && x.voce === nome);
    if (!r || !(Number(r.obiettivo) > 0)) return null;
    const fatto = (r.reale || []).reduce((s, v) => s + Number(v || 0), 0);
    return { obiettivo: Number(r.obiettivo), fatto, pct: Math.floor((fatto / Number(r.obiettivo)) * 100) };
  };
  const g = contoGiorni(oggi, anno);
  const mio = chi === profilo.id;

  return (
    <section className="ac-anno" aria-label={`Obiettivi ${anno}`}>
      <div className="ac-anno-testa">
        <h2>{mio ? `Il mio ${anno}` : `Obiettivi ${anno}`}</h2>
        {persone.length > 1 && (
          <select value={chi} onChange={(e) => setScelto(e.target.value)} aria-label="Scegli il collaboratore">
            {persone.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
          </select>
        )}
      </div>

      <div className="ac-anno-conto">
        <strong>{g.alVia || g.rimasti}</strong>
        <span>{g.alVia
          ? <>{g.alVia === 1 ? "giorno" : "giorni"} al via<small>Dal 1° gennaio hai {giorni(g.totale)}</small></>
          : <>{g.rimasti === 1 ? "giorno rimasto" : "giorni rimasti"}<small>Giorno {g.giorno} di {g.totale}</small></>}</span>
      </div>
      <Barra pct={(g.giorno / g.totale) * 100} tenue />

      <Voce titolo="Incarichi" v={voce("incarichi")} fmt={numero} />
      <Voce titolo="Fatturato" v={voce("fatturato")} fmt={euro} />
    </section>
  );
}

function Voce({ titolo, v, fmt }) {
  if (!v) return null;
  const manca = v.obiettivo - v.fatto;
  return (
    <div className="ac-anno-voce">
      <div><span>{titolo}</span><strong>{fmt(v.fatto)}<small> / {fmt(v.obiettivo)}</small></strong></div>
      <Barra pct={v.pct} />
      <div><small>{v.pct}%</small><small>{manca > 0 ? `mancano ${fmt(manca)}` : "Obiettivo raggiunto"}</small></div>
    </div>
  );
}

function Barra({ pct, tenue }) {
  return <div className="ac-barra" aria-hidden="true"><span className={tenue ? "tenue" : pct >= 100 ? "ok" : ""} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} /></div>;
}
