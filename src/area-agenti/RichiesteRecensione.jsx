// Registro delle richieste di recensione (richiesta di Nicola del 3/12/2026).
// L'agente indica l'incarico e apre WhatsApp (o copia il testo) con il suo link personale: la richiesta si
// registra da sola e dopo 7 giorni compare il promemoria. Nessun dato del cliente viene salvato: il nome serve
// solo a comporre il messaggio sul telefono. Regole: supabase/area-agenti-richieste-recensione.sql.
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

const GIORNI_PROMEMORIA = 7;
const CLIENTI = [
  { id: "venditore", nome: "Venditore" },
  { id: "acquirente", nome: "Acquirente" },
  { id: "proprietario", nome: "Proprietario (affitto)" },
  { id: "inquilino", nome: "Inquilino" },
];
const NOME_CLIENTE = Object.fromEntries(CLIENTI.map((c) => [c.id, c.nome]));

const giornoRoma = (d) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const dataBella = (s) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Rome" });
const piuGiorni = (giorno, n) => { const d = new Date(giorno + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const scadenza = (r) => piuGiorni(giornoRoma(r.inviata_il), GIORNI_PROMEMORIA);
const daRicordare = (r) => !r.promemoria_il && !r.chiusa_il && scadenza(r) <= giornoRoma(new Date());

// "Vincenzo Di Pinto" -> /recensione/dipinto (stessi codici di /resta-informato)
export function linkRecensione(nome) {
  const cognome = (nome || "").trim().split(/\s+/).slice(1).join("").normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
  return "https://www.fondocasahub.com/recensione" + (cognome ? "/" + cognome : "");
}
const saluto = (cliente) => (cliente.trim() ? `Buongiorno ${cliente.trim()}` : "Buongiorno");
const testoRichiesta = (profilo, cliente) =>
  `${saluto(cliente)}, sono ${profilo.nome} di FondoCasa Hub. Se le va, può raccontare su Google com'è andata con noi, con parole sue: va bene qualunque opinione. Nella stessa pagina trova anche HUB 24, la nostra newsletter gratuita sulla casa: può iscriversi anche senza scrivere la recensione. ${linkRecensione(profilo.nome)}`;
const testoPromemoria = (profilo) =>
  `Buongiorno, sono ${profilo.nome} di FondoCasa Hub. Le lascio di nuovo il link per la recensione, nel caso le fosse sfuggito: ${linkRecensione(profilo.nome)} Se preferisce di no, nessun problema, e non le scrivo più per questo. Grazie.`;

const testoErrore = (e) =>
  e.code === "23505" ? "Per questo incarico la richiesta a questo tipo di cliente è già registrata. Se i clienti sono due, aggiungi -2 al codice."
  : e.code === "23514" ? "Nel codice incarico usa solo lettere, numeri e trattini."
  : e.message;

// Per il bollino in home: promemoria da mandare oggi (i miei). Se il registro non c'è ancora, zero.
export async function quantiPromemoriaRecensione(uid) {
  const { data } = await supabase.from("richieste_recensione").select("inviata_il, promemoria_il, chiusa_il")
    .eq("user_id", uid).is("promemoria_il", null).is("chiusa_il", null);
  return (data || []).filter(daRicordare).length;
}

// Copia o apre WhatsApp, e registra. Finestra e copia partono subito nel clic, altrimenti il browser le blocca.
async function mandaERegistra(modo, testo, registra) {
  if (modo === "copia") {
    try { await navigator.clipboard.writeText(testo); }
    catch { return "Il browser non permette la copia: usa il pulsante WhatsApp. Non ho registrato nulla."; }
    const { error } = await registra();
    return error ? testoErrore(error) : "";
  }
  const finestra = window.open("", "_blank");
  const { error } = await registra();
  if (error) { if (finestra) finestra.close(); return testoErrore(error); }
  const url = "https://wa.me/?text=" + encodeURIComponent(testo);
  if (finestra) finestra.location.href = url; else window.location.href = url;
  return "";
}

export default function RichiesteRecensione({ profilo }) {
  const coach = ["admin", "manager"].includes(profilo.ruolo);
  const [righe, setRighe] = useState(null);
  const [persone, setPersone] = useState([]);
  const [modo, setModo] = useState(profilo.ruolo === "admin" ? "registro" : "mie");
  const [errore, setErrore] = useState("");
  const [msg, setMsg] = useState("");
  const [occupato, setOccupato] = useState(false);
  const [ricarica, setRicarica] = useState(0);
  const vuoto = { codice: "", cliente: "", concluso_il: "", nome: "" };
  const [f, setF] = useState(vuoto);

  useEffect(() => { if (coach) supabase.rpc("one_to_one_collaboratori").then(({ data }) => setPersone(data || [])); }, [coach]);
  useEffect(() => {
    supabase.from("richieste_recensione").select("*").order("inviata_il", { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (error) setErrore("Il registro non è disponibile: " + error.message); setRighe(data || []); });
  }, [ricarica]);

  const esegui = async (azione, fatto) => {
    setErrore(""); setMsg(""); setOccupato(true);
    const problema = await azione();
    setOccupato(false);
    if (problema) return setErrore(problema);
    setMsg(fatto); setRicarica((n) => n + 1);
  };
  const richiedi = (come) => {
    if (!f.codice.trim() || !f.cliente || !f.concluso_il) return setErrore("Compila codice incarico, cliente e data.");
    esegui(async () => {
      const problema = await mandaERegistra(come, testoRichiesta(profilo, f.nome), () =>
        supabase.from("richieste_recensione").insert({ codice: f.codice.trim().toUpperCase(), cliente: f.cliente, concluso_il: f.concluso_il }));
      if (!problema) setF(vuoto);
      return problema;
    }, come === "copia" ? "Messaggio copiato e richiesta registrata: ora incollalo nella chat del cliente." : "Richiesta registrata. In WhatsApp scegli il cliente e invia.");
  };
  const aggiorna = (r, campo) => supabase.from("richieste_recensione").update({ [campo]: new Date().toISOString() }).eq("id", r.id);
  const ricorda = (r, come) => esegui(() => mandaERegistra(come, testoPromemoria(profilo), () => aggiorna(r, "promemoria_il")),
    come === "copia" ? "Promemoria copiato e registrato." : "Promemoria registrato. In WhatsApp scegli il cliente e invia.");
  const chiudi = (r) => esegui(async () => { const { error } = await aggiorna(r, "chiusa_il"); return error ? testoErrore(error) : ""; }, "Richiesta chiusa: niente promemoria.");
  const togli = (r) => {
    if (!window.confirm(`Togliere dal registro la richiesta ${r.codice}?`)) return;
    esegui(async () => { const { error } = await supabase.from("richieste_recensione").delete().eq("id", r.id); return error ? testoErrore(error) : ""; }, "Richiesta tolta dal registro.");
  };

  if (righe === null) return <div className="aa-spinner" aria-label="Caricamento" />;
  const mie = righe.filter((r) => r.user_id === profilo.id);
  const daFare = mie.filter(daRicordare);
  const nomeDi = (id) => persone.find((x) => x.user_id === id)?.nome || (id === profilo.id ? profilo.nome : "Altro collaboratore");
  const oggi = giornoRoma(new Date());

  return (
    <>
      <div className="aa-intestazione">
        <p className="aa-occhiello">Clienti conclusi</p>
        <h1 className="aa-titolo">Richieste di recensione</h1>
        <p className="aa-sottotitolo">Da 1 a 3 giorni dopo il rogito o la consegna delle chiavi, a ogni cliente. Il registro si compila da solo.</p>
      </div>
      {coach && (
        <div className="aa-schede">
          <button className={modo === "registro" ? "attivo" : ""} onClick={() => setModo("registro")}>Registro</button>
          <button className={modo === "mie" ? "attivo" : ""} onClick={() => setModo("mie")}>Le mie richieste</button>
        </div>
      )}
      {msg && <p className="aa-nota oo-ok" role="status">{msg}</p>}
      {errore && <p className="aa-errore" role="alert">{errore}</p>}

      {modo === "registro" && <Registro righe={righe} nomeDi={nomeDi} persone={persone} togli={profilo.ruolo === "admin" ? togli : null} />}

      {modo === "mie" && (
        <>
          {daFare.length > 0 && (
            <section className="aa-card">
              <h2 className="aa-h2">Promemoria da mandare ({daFare.length})</h2>
              <p className="aa-nota">Sono passati 7 giorni. Se ne manda uno solo.</p>
              {daFare.map((r) => (
                <div key={r.id} className="rr-riga">
                  <div><strong>{r.codice}</strong> · {NOME_CLIENTE[r.cliente]}<small>Richiesta del {dataBella(r.inviata_il)}</small></div>
                  <div className="cp-azioni">
                    <button className="aa-btn aa-btn-pieno aa-btn-piccolo" disabled={occupato} onClick={() => ricorda(r, "whatsapp")}>Apri WhatsApp</button>
                    <button className="aa-btn aa-btn-piccolo" disabled={occupato} onClick={() => ricorda(r, "copia")}>Copia</button>
                    <button className="aa-link" disabled={occupato} onClick={() => chiudi(r)}>Non serve</button>
                  </div>
                </div>
              ))}
            </section>
          )}

          <section className="aa-card">
            <h2 className="aa-h2">Nuova richiesta</h2>
            <div className="aa-griglia-campi">
              <label className="aa-campo"><span>Codice incarico <em>*</em></span>
                <input value={f.codice} maxLength={30} autoComplete="off" onChange={(e) => setF({ ...f, codice: e.target.value })} /></label>
              <label className="aa-campo"><span>Cliente <em>*</em></span>
                <select value={f.cliente} onChange={(e) => setF({ ...f, cliente: e.target.value })}>
                  <option value="">Scegli…</option>{CLIENTI.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select></label>
              <label className="aa-campo"><span>Rogito o consegna chiavi <em>*</em></span>
                <input type="date" max={oggi} value={f.concluso_il} onChange={(e) => setF({ ...f, concluso_il: e.target.value })} /></label>
              <label className="aa-campo"><span>Nome nel messaggio (non viene salvato)</span>
                <input value={f.nome} maxLength={60} autoComplete="off" placeholder="Es. signora Rossi" onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
            </div>
            <p className="rr-anteprima">{testoRichiesta(profilo, f.nome)}</p>
            <div className="cp-azioni">
              <button className="aa-btn aa-btn-pieno" disabled={occupato} onClick={() => richiedi("whatsapp")}>Registra e apri WhatsApp</button>
              <button className="aa-btn" disabled={occupato} onClick={() => richiedi("copia")}>Registra e copia il testo</button>
            </div>
            <p className="aa-nota">Si chiede a tutti, non solo a chi è contento. Mai chiedere 5 stelle, un testo preciso o il tuo nome. HUB 24 è un regalo per tutti, non un premio per la recensione.</p>
          </section>

          <section className="aa-card">
            <h2 className="aa-h2">Le mie richieste ({mie.length})</h2>
            {!mie.length ? <p>Ancora nessuna richiesta.</p> : (
              <Tabella righe={mie} azioni={(r) => (
                <>
                  {!r.promemoria_il && !r.chiusa_il && <button className="aa-link" disabled={occupato} onClick={() => chiudi(r)}>Ha risposto</button>}{" "}
                  {giornoRoma(r.inviata_il) === oggi && <button className="aa-link aa-link-rosso" disabled={occupato} onClick={() => togli(r)}>Non inviata</button>}
                </>
              )} />
            )}
          </section>
        </>
      )}
    </>
  );
}

function stato(r) {
  if (r.promemoria_il) return `Promemoria del ${dataBella(r.promemoria_il)}`;
  if (r.chiusa_il) return "Chiusa";
  return daRicordare(r) ? "Promemoria da mandare" : `Promemoria dal ${dataBella(scadenza(r))}`;
}

function Tabella({ righe, nomeDi, azioni }) {
  return (
    <div className="aa-scorri">
      <table className="aa-tabella">
        <thead><tr>{nomeDi && <th>Collaboratore</th>}<th>Incarico</th><th>Cliente</th><th>Concluso</th><th>Richiesta</th><th>Stato</th>{azioni && <th />}</tr></thead>
        <tbody>
          {righe.map((r) => (
            <tr key={r.id}>
              {nomeDi && <td>{nomeDi(r.user_id)}</td>}
              <td><strong>{r.codice}</strong></td><td>{NOME_CLIENTE[r.cliente]}</td><td>{dataBella(r.concluso_il)}</td>
              <td>{dataBella(r.inviata_il)}</td><td>{stato(r)}</td>{azioni && <td>{azioni(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Registro({ righe, nomeDi, persone, togli }) {
  const [chi, setChi] = useState("");
  const mese = giornoRoma(new Date()).slice(0, 7);
  const elenco = chi ? righe.filter((r) => r.user_id === chi) : righe;
  const ids = [...new Set([...persone.map((x) => x.user_id), ...righe.map((r) => r.user_id)])];
  return (
    <>
      <div className="aa-kpi">
        <div className="aa-kpi-box"><span>Richieste questo mese</span><strong>{elenco.filter((r) => giornoRoma(r.inviata_il).startsWith(mese)).length}</strong></div>
        <div className="aa-kpi-box"><span>Richieste in totale</span><strong>{elenco.length}</strong></div>
        <div className="aa-kpi-box"><span>Promemoria da mandare</span><strong>{elenco.filter(daRicordare).length}</strong></div>
      </div>
      <section className="aa-card">
        <div className="aa-card-testa">
          <h2 className="aa-h2">Registro</h2>
          <select value={chi} onChange={(e) => setChi(e.target.value)} aria-label="Collaboratore">
            <option value="">Tutti i collaboratori</option>{ids.map((id) => <option key={id} value={id}>{nomeDi(id)}</option>)}
          </select>
        </div>
        <p className="aa-nota">Si riempie quando un collaboratore manda la richiesta dalla sua pagina. Google non dice da quale link arriva una recensione.</p>
        {!elenco.length ? <p>Ancora nessuna richiesta.</p> : (
          <Tabella righe={elenco} nomeDi={nomeDi} azioni={togli && ((r) => <button className="aa-link aa-link-rosso" onClick={() => togli(r)}>Togli</button>)} />
        )}
      </section>
    </>
  );
}
