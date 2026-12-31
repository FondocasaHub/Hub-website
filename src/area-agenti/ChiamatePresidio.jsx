// Chiamate del presidio (Nicola, 30-31/12/2026): chi è di turno oggi registra chi telefona per gli annunci dello store.
// Chi riceve i lead lo decide il database: supabase/area-agenti-presidio-chiamate-2026-12-31.sql.
// Le email partono dalla funzione supabase/functions/notifica-chiamata.
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

const VUOTA = { nome: "", cognome: "", telefono: "", email: "", acquista: true, vende: false, mutuo: false, scelta: "", immobile: "", listing_id: "", casa_da_vendere: "", note: "", consenso_marketing: false };
const FUORI = "fuori";
const TIPI = { acquisto: "Acquisto", vendita: "Vendita", mutuo: "Mutuo" };

export default function ChiamatePresidio() {
  const [scelte, setScelte] = useState(null); // null: scheda non aperta a chi guarda
  const [f, setF] = useState(VUOTA);
  const [elenco, setElenco] = useState([]);
  const [esito, setEsito] = useState("");
  const [errore, setErrore] = useState("");
  const [occupato, setOccupato] = useState(false);

  const aggiorna = useCallback(async () => {
    const { data } = await supabase.rpc("presidio_chiamate_elenco");
    setElenco(data || []);
    return data || [];
  }, []);
  useEffect(() => {
    supabase.rpc("presidio_scelte").then(({ data }) => { if (data) { setScelte(data); aggiorna(); } });
  }, [aggiorna]);

  if (!scelte) return null;

  const campo = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const spunta = (k) => ({ type: "checkbox", checked: f[k], onChange: (e) => setF({ ...f, [k]: e.target.checked }) });

  const manda = async (id) => !(await supabase.functions.invoke("notifica-chiamata", { body: { id } })).error;
  const AVVISO = "Il lead è registrato, ma almeno un'email non è partita: premi «Rimanda le email» nell'elenco qui sotto.";

  const salva = async (e) => {
    e.preventDefault();
    setErrore(""); setEsito("");
    if (!f.acquista && !f.vende && !f.mutuo) return setErrore("Indica se il cliente vuole acquistare, vendere o fare un mutuo.");
    setOccupato(true);
    const { scelta, ...dati } = f;
    const { data: id, error } = await supabase.rpc("presidio_registra_chiamata", { p: { ...dati, immobile_id: scelta === FUORI ? "" : scelta } });
    if (error) setErrore(error.message);
    else {
      setF(VUOTA);
      const partite = await manda(id);
      const c = (await aggiorna()).find((x) => x.id === id);
      const chi = Object.entries(c?.destinatari || {}).map(([t, n]) => `${TIPI[t]} a ${n}`).join(", ");
      setEsito(`Chiamata registrata. ${chi ? `Lead: ${chi}.` : ""}`);
      if (!partite) setErrore(AVVISO);
    }
    setOccupato(false);
  };
  const rimanda = async (id) => {
    setOccupato(true); setErrore(""); setEsito("");
    if (await manda(id)) setEsito("Email mandate."); else setErrore(AVVISO);
    await aggiorna();
    setOccupato(false);
  };

  return (
    <section className="aa-card pr-richiesta">
      <h2 className="aa-h2">Chiamate di oggi</h2>
      <p className="aa-nota">Registra qui chi telefona per gli annunci dello store: i lead e le email partono da soli.</p>
      <form className="aa-form pr-chiamata" onSubmit={salva}>
        <div className="aa-form-riga aa-form">
          <label>Nome<input {...campo("nome")} required maxLength={80} autoComplete="off" /></label>
          <label>Cognome<input {...campo("cognome")} required maxLength={80} autoComplete="off" /></label>
          <label>Telefono<input {...campo("telefono")} type="tel" required maxLength={25} autoComplete="off" /></label>
          <label>Email (chiedila sempre)<input {...campo("email")} type="email" maxLength={160} autoComplete="off" /></label>
        </div>
        <fieldset className="pr-spunte">
          <legend>Il cliente</legend>
          <label><input {...spunta("acquista")} /> Vuole acquistare un nostro immobile</label>
          <label><input {...spunta("vende")} /> Deve vendere casa</label>
          <label><input {...spunta("mutuo")} /> Deve fare il mutuo</label>
        </fieldset>
        {f.acquista && (
          <label>Immobile di interesse
            <select {...campo("scelta")} required>
              <option value="">Scegli l'immobile</option>
              <option value={FUORI}>Non in elenco: lo scrivo io</option>
              {scelte.immobili.map((i) => <option key={i.id} value={i.id}>{[i.indirizzo, i.zona, i.listing].filter(Boolean).join(" · ")}</option>)}
            </select>
          </label>
        )}
        {f.acquista && f.scelta === FUORI && (
          <div className="aa-form-riga aa-form">
            <label>Indirizzo o descrizione<input {...campo("immobile")} required maxLength={200} /></label>
            <label>Listing agent
              <select {...campo("listing_id")} required>
                <option value="">Chi ha l'incarico?</option>
                {scelte.listing.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </label>
          </div>
        )}
        {f.vende && <label>Zona o via della casa da vendere (facoltativo)<input {...campo("casa_da_vendere")} maxLength={200} /></label>}
        <label>Note (facoltative)<textarea {...campo("note")} rows={2} maxLength={1000} /></label>
        <div className="pr-spunte">
          <label><input {...spunta("consenso_marketing")} /> Il cliente accetta di ricevere comunicazioni e questionari da FondoCasa Hub</label>
        </div>
        <div><button className="aa-btn aa-btn-pieno" disabled={occupato}>{occupato ? "Salvo…" : "Registra la chiamata"}</button></div>
      </form>
      <div role="status">{esito && <p className="aa-info">{esito}</p>}</div>
      {errore && <p className="aa-errore" role="alert">{errore}</p>}
      {elenco.length > 0 && (
        <ul className="aa-agenda">{elenco.map((c) => (
          <li key={c.id}>
            <span>{new Date(c.creato_il).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })}</span>
            <strong>{c.cliente}</strong> · {c.telefono}{c.immobile ? ` · ${c.immobile}` : ""}
            <small className="aa-nota"> {Object.entries(c.destinatari || {}).map(([t, n]) => `${TIPI[t]}: ${n}`).join(" · ")} · raccolta da {c.autore_nome}</small>
            {c.email_mancanti && <> <button type="button" className="aa-link" disabled={occupato} onClick={() => rimanda(c.id)}>Rimanda le email</button></>}
          </li>
        ))}</ul>
      )}
    </section>
  );
}
