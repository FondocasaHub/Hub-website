// Informativa privacy dell'area del costruttore: /area-costruttore?informativa. Il testo sta in informativa.json,
// creato insieme al PDF approvato: per cambiarlo si passa dal legale.
import React from "react";
import "./cantiere.css";
import testo from "./informativa.json";

export default function Informativa() {
  return (
    <div className="hc">
      <header className="hc-testa"><div className="hc-w hc-info-testa">
        <div className="hc-top"><img src="/images/logo-hub-development.png" alt="HUB Development" /></div>
        <h1>Informativa privacy</h1>
        <p className="hc-sub">Area riservata del costruttore · versione del {testo.versione}</p>
      </div></header>
      <main className="hc-w"><div className="hc-corpo hc-info">
        <p className="hc-nota">Ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679 (GDPR)</p>
        {/* Testo nostro e fisso, con il solo grassetto: nessun dato scritto da altri. */}
        {testo.punti.map(([titolo, t], i) => (
          <section key={titolo}><h3>{i + 1}. {titolo}</h3><p dangerouslySetInnerHTML={{ __html: t }} /></section>
        ))}
        <p className="hc-stampa"><a href="/area-costruttore">Vai all'ingresso dell'area</a></p>
      </div></main>
    </div>
  );
}
