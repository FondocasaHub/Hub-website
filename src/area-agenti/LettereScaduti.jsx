import React, { useEffect, useMemo, useState } from "react";
import QRCode from "react-qr-code";
import { indirizzoAnnuncio, haCivico, linkLettera, stampaLettere } from "./lettereDati.js";

// Kit lettere (Nicola, 28/12/2026), nella sezione Scaduti di «I miei lead»: per ogni immobile del lotto settimanale
// una lettera al proprietario già compilata, con il QR del consulente che ha in carico l'immobile.
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const chiaveCell = (id) => `aa-lettere-cellulare-${id}`;
const leggi = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
// La prima volta il cellulare si prende dalla firma email, se è già impostata su questo dispositivo.
const cellFirma = () => { try { return JSON.parse(localStorage.getItem("aa-firma-email") || "{}").cell || ""; } catch { return ""; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* resta solo per questa visita */ } };

export const cellulareLettera = (id, mioId) => (id ? leggi(chiaveCell(id)) || (id === mioId ? cellFirma() : "") : "");
export const salvaCellulareLettera = (id, v) => scrivi(chiaveCell(id), v);

export default function LettereScaduti({ profilo, lotto, agenti, vedeAltri }) {
  const conLotto = agenti.filter(([id]) => lotto.some((l) => l.user_id === id));
  const [aperto, setAperto] = useState(false);
  const [scelto, setScelto] = useState(profilo.id);
  const chi = conLotto.some(([id]) => id === scelto) ? scelto : conLotto[0]?.[0];
  const nome = conLotto.find(([id]) => id === chi)?.[1] || "";
  const [cellulare, setCellulare] = useState("");
  const [data, setData] = useState(oggi());
  const [modifiche, setModifiche] = useState({}); // id → { indirizzo, zona }
  const [esclusi, setEsclusi] = useState({});
  const [errore, setErrore] = useState("");
  useEffect(() => { setCellulare(cellulareLettera(chi, profilo.id)); setErrore(""); }, [chi]);

  const righe = useMemo(() => lotto.filter((l) => l.user_id === chi).map((l) => {
    // I dati salvati nella scheda dell'immobile (nome, indirizzo di invio…) valgono anche qui.
    const s = l.dettagli?.lettera;
    return { l, ...indirizzoAnnuncio(l), ...(s && { indirizzo: s.immobile, zona: s.zona, invio: s.invio, citta: s.citta, ...(s.fonte && { proprietario: s.proprietario, fonte: s.fonte }) }), ...modifiche[l.id] };
  })
    .sort((a, b) => a.indirizzo.localeCompare(b.indirizzo, "it", { numeric: true })), [lotto, chi, modifiche]);
  if (!conLotto.length) return null;

  const pronte = righe.filter((r) => haCivico(r.indirizzo));
  const scelte = pronte.filter((r) => !esclusi[r.l.id]);
  const cambia = (id, campo) => (e) => setModifiche({ ...modifiche, [id]: { ...modifiche[id], [campo]: e.target.value } });
  const stampa = (lettere) => {
    if (cellulare.replace(/\D/g, "").length < 9) return setErrore("Scrivi il cellulare che deve comparire nella lettera.");
    salvaCellulareLettera(chi, cellulare.trim());
    setErrore(stampaLettere(lettere.map((r) => ({ proprietario: r.proprietario, fonte: r.fonte, invio: r.invio, citta: r.citta, indirizzo: r.indirizzo?.trim(), zona: r.zona?.trim(), nome, cellulare: cellulare.trim() })), lettere[0].indirizzo ? data : "")
      ? "" : "Il browser ha bloccato la finestra di stampa: consenti i popup per questo sito.");
  };

  return (
    <section className="aa-card" style={{ marginBottom: 16 }}>
      <h2 className="aa-h2">Kit lettere ai proprietari</h2>
      <p className="aa-nota" style={{ marginTop: 0 }}>
        Lettere già compilate per gli immobili del lotto di questa settimana. Il QR porta il contatto {chi === profilo.id ? "direttamente a te" : `direttamente a ${nome}`}.
      </p>
      <button type="button" className="aa-btn aa-btn-pieno" aria-expanded={aperto} onClick={() => setAperto(!aperto)}>
        {aperto ? "Chiudi il kit" : `Prepara le lettere (${pronte.length} con civico)`}
      </button>
      {aperto && (
        <div style={{ marginTop: 16 }}>
          <div className="aa-form aa-form-riga">
            {vedeAltri && conLotto.length > 1 && (
              <label>Consulente
                <select value={chi} onChange={(e) => setScelto(e.target.value)}>
                  {conLotto.map(([id, n]) => <option key={id} value={id}>{id === profilo.id ? "Tu" : n}</option>)}
                </select>
              </label>
            )}
            <label>Cellulare nella lettera
              <input type="tel" value={cellulare} maxLength={20} autoComplete="tel" onChange={(e) => setCellulare(e.target.value)} />
            </label>
            <label>Data
              <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
            </label>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, margin: "16px 0" }}>
            <div style={{ background: "#fff", padding: 8 }}><QRCode value={linkLettera(nome)} size={88} fgColor="#0A1628" /></div>
            <p style={{ margin: 0 }}><strong>QR di {nome}</strong><br /><a href={linkLettera(nome)} target="_blank" rel="noreferrer">{linkLettera(nome).replace("https://www.", "")}</a></p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <button type="button" className="aa-btn aa-btn-pieno" disabled={!scelte.length} onClick={() => stampa(scelte)}>Stampa {scelte.length} {scelte.length === 1 ? "lettera" : "lettere"}</button>
            <button type="button" className="aa-btn" onClick={() => stampa([{}])}>Stampa una lettera in bianco</button>
            <button type="button" className="aa-btn" onClick={() => setEsclusi(scelte.length ? Object.fromEntries(pronte.map((r) => [r.l.id, true])) : {})}>{scelte.length ? "Togli tutte" : "Seleziona tutte"}</button>
          </div>
          {errore && <p className="aa-errore" role="alert">{errore}</p>}
          <p className="aa-nota">
            Controlla via e civico prima di stampare. Se manca il civico, scrivilo accanto alla via e la lettera si aggiunge alla stampa.
            Dopo la consegna apri la scheda dell'immobile e segna l'esito «Lettera inviata». Per scrivere il nome del proprietario usa «Lettera» nell'elenco qui sotto.
          </p>
          <div className="aa-scorri">
            <table className="aa-tabella">
              <thead><tr><th>Stampa</th><th>Via e civico</th><th>Zona</th><th>Annuncio</th></tr></thead>
              <tbody>{righe.map((r) => {
                const ok = haCivico(r.indirizzo);
                return (
                  <tr key={r.l.id}>
                    <td><input type="checkbox" aria-label={`Stampa la lettera per ${r.indirizzo || "questo immobile"}`} disabled={!ok} checked={ok && !esclusi[r.l.id]}
                      onChange={(e) => setEsclusi({ ...esclusi, [r.l.id]: !e.target.checked })} /></td>
                    <td><input value={r.indirizzo} maxLength={90} aria-label="Via e civico" style={{ width: "100%", minWidth: 220 }} onChange={cambia(r.l.id, "indirizzo")} />
                      {!ok && <small className="aa-nota">Manca il civico</small>}</td>
                    <td><input value={r.zona} maxLength={50} aria-label="Zona" style={{ width: "100%", minWidth: 120 }} onChange={cambia(r.l.id, "zona")} /></td>
                    <td>{/^https?:\/\//.test(r.l.dettagli?.link || "") ? <a href={r.l.dettagli.link} target="_blank" rel="noreferrer">Apri</a> : "—"}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
