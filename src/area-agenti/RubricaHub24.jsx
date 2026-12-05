// Rubrica HUB 24 "La rubrica di [Nome Cognome]" (Regolamento 2027, richiesta di Nicola del 05/12/2026).
// In "La mia giornata": il collaboratore vede il suo Punteggio Disciplina HUB del mese, voce per voce, con obiettivo
// minimo e punti mancanti, e lo stato dei requisiti; il Team Manager vede la classifica del suo team, l'admin di tutti.
// Calcolo: funzione rubrica_classifica (supabase/area-agenti-rubrica-hub24.sql). Proclamazione automatica il 1° del
// mese: funzione rubrica-proclamazione (email a vincitore, Team Manager e Store Manager).
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

const RUOLO = { listing: "Listing Agent", buyer: "Buyer Agent", credito: "Consulente del credito" };
const n1 = (v) => (v === null || v === undefined ? "—" : Number(v).toLocaleString("it-IT", { maximumFractionDigits: 1 }));
const meseCorrente = () => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  const g = Object.fromEntries(p.map((x) => [x.type, x.value]));
  return `${g.year}-${g.month}-01`;
};
const nomeMese = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" });

function Voce({ nome, dettaglio, punti, max }) {
  const conta = punti !== null && punti !== undefined;
  const pct = conta ? Math.min(100, Math.round((punti / max) * 100)) : 0;
  return (
    <tr>
      <td>{nome}<br /><small className="aa-nota">{dettaglio}</small></td>
      <td className="rb-num">{conta ? n1(punti) : "non conta"}</td>
      <td className="rb-num">{max}</td>
      <td style={{ minWidth: 110 }}>
        <div className="mg-barra"><span style={{ width: `${pct}%` }} className={pct >= 100 ? "ok" : ""} /></div>
        {conta && pct < 100 && <small className="aa-nota">mancano {n1(max - punti)} pt</small>}
      </td>
    </tr>
  );
}

function dettaglioRuolo(r) {
  const d = r.ruolo_dati || {};
  if (r.ruolo_rubrica === "buyer")
    return `Richieste lavorate ${d.richieste ?? 0} su ${d.ob_richieste ?? 0} · appuntamenti fissati ${d.appuntamenti ?? 0} su ${n1(d.ob_appuntamenti_buyer)}`;
  if (r.ruolo_rubrica === "credito") return `Consulenze del credito ${d.consulenze ?? 0} su ${n1(d.ob_consulenze)}`;
  return `Appuntamenti di acquisizione ${d.appuntamenti ?? 0} su ${n1(d.ob_acquisizioni)}`;
}

export default function RubricaHub24({ profilo }) {
  const [mese] = useState(meseCorrente());
  const [righe, setRighe] = useState(null);
  const [errore, setErrore] = useState("");
  const [ultima, setUltima] = useState(null);
  const [aperta, setAperta] = useState(false);
  const isManager = profilo.ruolo === "manager" || profilo.ruolo === "admin";

  const carica = () => {
    supabase.rpc("rubrica_classifica", { p_mese: mese }).then(({ data, error }) => {
      if (error) setErrore(error.message); else setRighe(data || []);
    });
  };
  useEffect(() => {
    carica();
    supabase.from("rubrica_proclamazioni").select("mese, vincitore, punteggio, annullata_il")
      .is("annullata_il", null).order("mese", { ascending: false }).limit(1).maybeSingle()
      .then(async ({ data }) => {
        if (!data?.vincitore) return;
        const { data: p } = await supabase.from("profiles").select("nome").eq("id", data.vincitore).maybeSingle();
        setUltima({ ...data, nome: p?.nome });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mese]);

  async function accettaLiberatoria() {
    const { error } = await supabase.from("rubrica_liberatorie").insert({ user_id: profilo.id });
    if (error) alert(`Non salvata: ${error.message}`); else carica();
  }

  if (errore) return null; // sezione non ancora attiva sul database: non disturba la pagina
  if (!righe) return null;
  const mio = righe.find((r) => r.user_id === profilo.id);
  const altri = isManager ? righe : [];

  return (
    <section className="aa-card rb-card">
      <div className="mg-testa">
        <div>
          <p className="aa-occhiello">HUB 24 · Regolamento 2027</p>
          <h2 className="aa-h2">La rubrica di… · {nomeMese(mese)}</h2>
        </div>
        {mio && <div className="rb-totale"><strong>{n1(mio.totale)}</strong><span>/100 · {mio.posizione}° posto</span></div>}
      </div>
      {ultima && <p className="aa-nota">Ultima rubrica: <strong>{ultima.nome}</strong> ({nomeMese(ultima.mese)}, {n1(ultima.punteggio)} punti).</p>}

      {mio && (
        <>
          <p className="aa-nota">Il collaboratore più disciplinato del mese firma la sua rubrica su HUB 24. Ruolo: <strong>{RUOLO[mio.ruolo_rubrica]}</strong> · giorni operativi {mio.giorni_operativi} su {mio.giorni_feriali} lavorativi finora.</p>
          <div className="aa-scorri">
            <table className="aa-tabella rb-tabella">
              <thead><tr><th>Voce</th><th className="rb-num">Punti</th><th className="rb-num">Su</th><th>Obiettivo</th></tr></thead>
              <tbody>
                <Voce nome="CRM Vendilo" punti={mio.p_crm} max={20}
                  dettaglio={mio.crm_pct === null ? "dati Vendilo del mese non ancora caricati: la voce non conta" : `${n1(mio.crm_pct)}% dei giorni con attività su Vendilo`} />
                <Voce nome="La mia giornata" punti={mio.p_giornata} max={20}
                  dettaglio={`${n1(mio.giornata_pct)}%: diario compilato e compiti di Chirone fatti`} />
                <Voce nome="Contatti giornalieri" punti={mio.p_contatti} max={20}
                  dettaglio={`media ${n1(mio.contatti_media)} al giorno su 50 (${mio.contatti} in totale)`} />
                <Voce nome="Produttività di ruolo" punti={mio.p_ruolo} max={25} dettaglio={dettaglioRuolo(mio)} />
                <Voce nome="Rating agente" punti={mio.p_rating} max={15}
                  dettaglio={mio.rating === null ? "nessun dato di rating nel mese" : `rating ${n1(mio.rating)}/100`} />
              </tbody>
            </table>
          </div>
          {mio.ammesso
            ? <p className="rb-ok">✓ Hai tutti i requisiti per la rubrica di questo mese.</p>
            : (
              <div className="rb-ko">
                <strong>Per entrare in classifica ti manca:</strong>
                <ul>{mio.motivi.map((m) => <li key={m}>{m}</li>)}</ul>
                {!mio.liberatoria && (
                  <button className="aa-btn aa-btn-piccolo aa-btn-pieno" onClick={accettaLiberatoria}>
                    Accetto la pubblicazione di nome, foto e testi su HUB 24
                  </button>
                )}
              </div>
            )}
        </>
      )}

      {isManager && altri.length > 0 && (
        <>
          <button className="aa-btn aa-btn-piccolo" onClick={() => setAperta(!aperta)}>
            {aperta ? "Nascondi" : "Mostra"} la classifica {profilo.ruolo === "admin" ? "dello store" : "del team"}
          </button>
          {aperta && (
            <div className="aa-scorri" style={{ marginTop: 12 }}>
              <table className="aa-tabella">
                <thead><tr><th>#</th><th>Collaboratore</th><th>Ruolo</th><th className="rb-num">CRM</th><th className="rb-num">Giornata</th><th className="rb-num">Contatti</th><th className="rb-num">Ruolo</th><th className="rb-num">Rating</th><th className="rb-num">Totale</th><th>Requisiti</th></tr></thead>
                <tbody>
                  {altri.map((r) => (
                    <tr key={r.user_id}>
                      <td>{r.ammesso ? r.posizione : ""}</td>
                      <td>{r.nome}{profilo.ruolo === "admin" && r.team ? <small> · {r.team}</small> : null}</td>
                      <td>{RUOLO[r.ruolo_rubrica]}</td>
                      <td className="rb-num">{n1(r.p_crm)}</td><td className="rb-num">{n1(r.p_giornata)}</td>
                      <td className="rb-num">{n1(r.p_contatti)}</td><td className="rb-num">{n1(r.p_ruolo)}</td>
                      <td className="rb-num">{n1(r.p_rating)}</td><td className="rb-num"><strong>{n1(r.totale)}</strong></td>
                      <td>{r.ammesso ? "✓" : <small>{r.motivi.join(" · ")}</small>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <p className="aa-nota">Ogni voce: punti = peso × risultato ÷ obiettivo minimo (massimo 100%). Proclamazione automatica il 1° del mese alle 9 con email al vincitore, al suo Team Manager e allo Store Manager.</p>
    </section>
  );
}
