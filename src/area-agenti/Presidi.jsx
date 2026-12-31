// Presidi dello store (chiesti da Nicola il 28/12/2026): calendario dei turni, una persona al giorno dal lunedì al
// sabato, e scambio tra colleghi. Le regole (48 ore, sabato con sabato, conferma del collega) stanno nel database:
// supabase/area-agenti-presidi.sql. Le email partono dalla funzione supabase/functions/notifica-presidio.
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { oggiRoma, piuGiorni } from "./produttivita";
import { dataBreve } from "./cancello-regole.js";
import ChiamatePresidio from "./ChiamatePresidio.jsx";

const GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
const colonna = (iso) => (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 lunedì ... 6 domenica
const sabato = (iso) => colonna(iso) === 5;
const nomeMese = (m) => { const t = new Date(`${m}-01T12:00:00Z`).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" }); return t[0].toUpperCase() + t.slice(1); };

// Per la home: chi è di turno oggi, il mio prossimo turno e le richieste a cui devo rispondere.
export async function riepilogoPresidi(mioId) {
  const [t, s] = await Promise.all([supabase.rpc("presidi_elenco"), supabase.rpc("presidi_scambi_elenco")]);
  const oggi = oggiRoma();
  return {
    oggi: (t.data || []).find((x) => x.giorno === oggi)?.nome || "",
    prossimo: (t.data || []).find((x) => x.user_id === mioId && x.giorno >= oggi)?.giorno || "",
    daRispondere: (s.data || []).filter((x) => x.stato === "in attesa" && x.a_id === mioId && x.giorno_da >= oggi && x.giorno_a >= oggi).length,
  };
}

export default function Presidi({ profilo }) {
  const [turni, setTurni] = useState(null);
  const [scambi, setScambi] = useState([]);
  const [mese, setMese] = useState("");
  const [mio, setMio] = useState("");
  const [suo, setSuo] = useState("");
  const [nota, setNota] = useState("");
  const [uno, setUno] = useState("");
  const [due, setDue] = useState("");
  const [esito, setEsito] = useState("");
  const [errore, setErrore] = useState("");
  const [occupato, setOccupato] = useState(false);
  const oggi = oggiRoma();
  const admin = profilo.ruolo === "admin";

  const carica = useCallback(async () => {
    const [t, s] = await Promise.all([supabase.rpc("presidi_elenco"), supabase.rpc("presidi_scambi_elenco")]);
    if (t.error || s.error) setErrore("Non riesco a caricare i presidi: riprova tra poco.");
    setTurni(t.data || []);
    setScambi(s.data || []);
  }, []);
  useEffect(() => { carica(); }, [carica]);

  if (turni === null) return <div className="aa-spinner" aria-label="Caricamento" />;

  const mesi = [...new Set(turni.map((t) => t.giorno.slice(0, 7)))];
  const attuale = mesi.includes(mese) ? mese : mesi.find((m) => m >= oggi.slice(0, 7)) || mesi[mesi.length - 1];
  const miei = turni.filter((t) => t.user_id === profilo.id && t.giorno >= oggi);
  // Prima scrematura per non proporre date impossibili; il controllo esatto delle 48 ore lo fa il database.
  const futuri = turni.filter((t) => t.giorno >= piuGiorni(oggi, 2));
  const scelto = futuri.some((t) => t.giorno === mio && t.user_id === profilo.id) ? mio : "";
  const scambiabili = futuri.filter((t) => scelto && t.user_id !== profilo.id && sabato(t.giorno) === sabato(scelto));
  const vivi = scambi.filter((s) => s.stato === "in attesa" && s.giorno_da >= oggi && s.giorno_a >= oggi);
  const daRispondere = vivi.filter((s) => s.a_id === profilo.id);
  const inviate = vivi.filter((s) => s.da_id === profilo.id);
  const persone = [...new Set(turni.map((t) => t.nome))].sort((a, b) => a.localeCompare(b, "it"));

  // Esegue l'azione, manda l'email se serve e ricarica. L'email che non parte non annulla lo scambio: lo si dice.
  const esegui = async (funzione, parametri, messaggio, idEmail) => {
    setOccupato(true); setErrore(""); setEsito("");
    const { data, error } = await supabase.rpc(funzione, parametri);
    if (error) setErrore(error.message);
    else {
      const id = idEmail === "nuovo" ? data : idEmail;
      let avviso = "";
      if (id) {
        const r = await supabase.functions.invoke("notifica-presidio", { body: { id } });
        if (r.error) avviso = " L'email di avviso però non è partita: avvisa tu il collega.";
      }
      setEsito(messaggio + avviso);
      setMio(""); setSuo(""); setNota(""); setUno(""); setDue("");
    }
    await carica();
    setOccupato(false);
  };

  return (
    <>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Store</p>
        <h1 className="aa-titolo">Presidi</h1>
        <p className="aa-sottotitolo">Lunedì-venerdì 9:00-19:00, sabato 9:30-13:00. Se hai un impegno, scambia il turno con un collega.</p>
      </div>
      <div role="status">{esito && <p className="aa-info">{esito}</p>}</div>
      {errore && <p className="aa-errore" role="alert">{errore}</p>}

      <ChiamatePresidio />

      {daRispondere.map((s) => (
        <section key={s.id} className="aa-card pr-richiesta">
          <h2 className="aa-h2">{s.da_nome} ti chiede uno scambio</h2>
          <p>Tu faresti <strong>{dataBreve(s.giorno_da)}</strong>, {s.da_nome} farebbe <strong>{dataBreve(s.giorno_a)}</strong>.</p>
          {s.nota && <p className="aa-nota">«{s.nota}»</p>}
          <div className="pr-azioni">
            <button className="aa-btn aa-btn-pieno" disabled={occupato} onClick={() => esegui("presidio_rispondi", { p_id: s.id, p_accetta: true }, "Scambio accettato: il calendario è aggiornato.", s.id)}>Accetta</button>
            <button className="aa-btn" disabled={occupato} onClick={() => esegui("presidio_rispondi", { p_id: s.id, p_accetta: false }, "Richiesta rifiutata.", s.id)}>Rifiuta</button>
          </div>
        </section>
      ))}

      {miei.length > 0 && (
        <section className="aa-card">
          <h2 className="aa-h2">I miei turni</h2>
          <p className="aa-nota">Tocca il turno che vuoi scambiare.</p>
          <div className="pr-azioni">
            {miei.map((t) => (
              <button key={t.giorno} className={`aa-btn ${scelto === t.giorno ? "aa-btn-pieno" : ""}`} aria-pressed={scelto === t.giorno}
                disabled={t.giorno < piuGiorni(oggi, 2)} onClick={() => { setMio(scelto === t.giorno ? "" : t.giorno); setSuo(""); }}>{dataBreve(t.giorno)}</button>
            ))}
          </div>
          {scelto && (
            <form className="aa-form pr-form" onSubmit={(e) => { e.preventDefault(); esegui("presidio_proponi", { p_mio: scelto, p_suo: suo, p_nota: nota }, "Richiesta inviata: il turno cambia quando il collega accetta.", "nuovo"); }}>
              <label>Con quale turno lo scambi?
                <select value={suo} onChange={(e) => setSuo(e.target.value)} required>
                  <option value="">Scegli collega e data</option>
                  {scambiabili.map((t) => <option key={t.giorno} value={t.giorno}>{dataBreve(t.giorno)} · {t.nome}</option>)}
                </select>
              </label>
              <label>Messaggio (facoltativo)
                <input value={nota} maxLength={300} onChange={(e) => setNota(e.target.value)} />
              </label>
              <p className="aa-nota">Si chiede almeno 48 ore prima.{sabato(scelto) ? " Il sabato si scambia solo con un altro sabato." : ""}</p>
              <div><button className="aa-btn aa-btn-pieno" disabled={occupato || !suo}>Chiedi lo scambio</button></div>
            </form>
          )}
          {inviate.map((s) => (
            <p key={s.id} className="pr-inviata">In attesa di {s.a_nome}: {dataBreve(s.giorno_da)} con {dataBreve(s.giorno_a)}{" "}
              <button className="aa-link" disabled={occupato} onClick={() => esegui("presidio_annulla", { p_id: s.id }, "Richiesta annullata.")}>Annulla</button></p>
          ))}
        </section>
      )}

      <section className="aa-card">
        <h2 className="aa-h2">Calendario</h2>
        {!attuale ? <p className="aa-nota">Nessun turno inserito.</p> : <>
          <div className="aa-schede">
            {mesi.map((m) => <button key={m} className={m === attuale ? "attivo" : ""} onClick={() => setMese(m)}>{nomeMese(m)}</button>)}
          </div>
          <Mese mese={attuale} turni={turni} mioId={profilo.id} oggi={oggi} />
        </>}
      </section>

      {admin && turni.length > 0 && (
        <section className="aa-card">
          <h2 className="aa-h2">Sposta due turni</h2>
          <p className="aa-nota">Solo Store Manager: lo scambio è immediato, senza richiesta e senza email.</p>
          <form className="aa-form aa-form-riga" onSubmit={(e) => { e.preventDefault(); esegui("presidio_scambio_diretto", { p_uno: uno, p_due: due }, "Turni scambiati."); }}>
            {[["Primo turno", uno, setUno], ["Secondo turno", due, setDue]].map(([nome, valore, cambia]) => (
              <label key={nome}>{nome}
                <select value={valore} onChange={(e) => cambia(e.target.value)} required>
                  <option value="">Scegli</option>
                  {turni.filter((t) => t.giorno >= oggi).map((t) => <option key={t.giorno} value={t.giorno}>{dataBreve(t.giorno)} · {t.nome}</option>)}
                </select>
              </label>
            ))}
            <div><button className="aa-btn aa-btn-pieno" disabled={occupato || !uno || !due}>Scambia</button></div>
          </form>
        </section>
      )}

      {persone.length > 0 && (
        <section className="aa-card">
          <h2 className="aa-h2">Turni per persona</h2>
          <div className="aa-scorri"><table className="aa-tabella pr-persone">
            <thead><tr><th>Nome</th><th>Lunedì-venerdì</th><th>Sabato</th><th>Totale</th></tr></thead>
            <tbody>{persone.map((n) => {
              const l = turni.filter((t) => t.nome === n).map((t) => t.giorno);
              return <tr key={n}><td><strong>{n}</strong></td><td>{l.filter((g) => !sabato(g)).map(dataBreve).join(", ")}</td><td className="pr-sab">{l.filter(sabato).map(dataBreve).join(", ")}</td><td>{l.length}</td></tr>;
            })}</tbody>
          </table></div>
        </section>
      )}

      {scambi.length > 0 && (
        <section className="aa-card">
          <h2 className="aa-h2">Registro scambi</h2>
          <ul className="aa-agenda">{scambi.map((s) => (
            <li key={s.id}><span>{s.stato}</span>{s.da_nome} ({dataBreve(s.giorno_da)}) con {s.a_nome} ({dataBreve(s.giorno_a)})</li>
          ))}</ul>
        </section>
      )}
    </>
  );
}

function Mese({ mese, turni, mioId, oggi }) {
  const perGiorno = Object.fromEntries(turni.map((t) => [t.giorno, t]));
  const [a, m] = mese.split("-").map(Number);
  const giorni = Array.from({ length: new Date(Date.UTC(a, m, 0)).getUTCDate() }, (_, i) => `${mese}-${String(i + 1).padStart(2, "0")}`).filter((g) => colonna(g) < 6);
  return (
    <div className="pr-mese">
      {GIORNI.map((g) => <div key={g} className="pr-testa">{g}</div>)}
      {Array.from({ length: colonna(giorni[0]) }, (_, i) => <div key={i} className="pr-vuoto" />)}
      {giorni.map((g) => {
        const t = perGiorno[g];
        return (
          <div key={g} className={`pr-giorno ${!t ? "pr-chiuso" : t.user_id === mioId ? "pr-mio" : ""} ${g === oggi ? "pr-oggi" : ""} ${g < oggi ? "pr-passato" : ""}`}>
            <b>{Number(g.slice(8))}</b><i>{GIORNI[colonna(g)].slice(0, 3)}</i>
            <span>{t ? t.nome : "Chiuso"}{t?.originale && <small>al posto di {t.originale}</small>}</span>
          </div>
        );
      })}
    </div>
  );
}
