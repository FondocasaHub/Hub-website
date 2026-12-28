import React, { useEffect, useMemo, useRef, useState } from "react";
import { FONTI_NOME, haCivico, htmlLettere, indirizzoAnnuncio, linkLettera, stampaLettere } from "./lettereDati.js";
import { supabase } from "./supabase";
import { cellulareLettera, salvaCellulareLettera } from "./LettereScaduti.jsx";

// Scheda di un incarico in scadenza, colonna di destra: la lettera da inviare al proprietario dopo la ricerca
// (Nicola, 28/12/2026). Parte dai dati salvati sopra e dall'annuncio, si corregge a mano e porta il QR del consulente
// che ha in carico l'immobile. «Salva» conserva i dati nel lead (lead_salva_lettera); il cellulare resta sul dispositivo.
const oggi = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const CAMPI = ["proprietario", "fonte", "immobile", "zona", "invio", "citta", "data"]; // gli stessi di lead_salva_lettera

function Anteprima({ html }) {
  const box = useRef(null);
  const [scala, setScala] = useState(0.4);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setScala(e.contentRect.width / 794));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={box} style={{ height: 1121 * scala, overflow: "hidden", border: "1px solid var(--linea, #E8E2DA)", margin: "12px 0" }}>
      <iframe title="Anteprima della lettera" sandbox="allow-same-origin" srcDoc={html} tabIndex={-1}
        style={{ width: 794, height: 1121, border: 0, transform: `scale(${scala})`, transformOrigin: "0 0", pointerEvents: "none" }} />
    </div>
  );
}

export default function LetteraProprietario({ l, profilo, inVista, salvato, segnaInviata }) {
  const p = l.dettagli?.proprietario;
  const nomeSalvato = [p?.nome, p?.cognome].filter(Boolean).join(" ");
  const iniziale = useMemo(() => {
    const a = indirizzoAnnuncio(l);
    return { proprietario: nomeSalvato, fonte: "", immobile: a.indirizzo, zona: a.zona, invio: "", citta: "Napoli", data: oggi(),
      ...Object.fromEntries(Object.entries(l.dettagli?.lettera || {}).filter(([k]) => CAMPI.includes(k))),
      cellulare: cellulareLettera(l.user_id, profilo.id) };
  }, [l.id]);
  const [f, setF] = useState(iniziale);
  const [errore, setErrore] = useState("");
  const [fatto, setFatto] = useState("");
  const [salvando, setSalvando] = useState(false);
  const sezione = useRef(null);
  // Appena si salva il proprietario nella scheda, il nome passa nella lettera.
  const primaNome = useRef(nomeSalvato);
  useEffect(() => {
    if (nomeSalvato !== primaNome.current) setF((x) => ({ ...x, proprietario: nomeSalvato }));
    primaNome.current = nomeSalvato;
  }, [nomeSalvato]);
  useEffect(() => { if (inVista) sezione.current?.scrollIntoView({ block: "start" }); }, []);
  const set = (k) => (e) => { setFatto(""); setF({ ...f, [k]: e.target.value }); };

  const t = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()]));
  const dati = { proprietario: t.proprietario, fonte: t.fonte, indirizzo: t.immobile, zona: t.zona, invio: t.invio, citta: t.citta, nome: l.agente_nome, cellulare: t.cellulare };
  const html = useMemo(() => htmlLettere([dati], f.data, false), [JSON.stringify(dati), f.data]);

  const salva = async () => {
    setErrore(""); setFatto(""); setSalvando(true);
    if (t.cellulare) salvaCellulareLettera(l.user_id, t.cellulare);
    const { error } = await supabase.rpc("lead_salva_lettera", { p_id: l.id, p_dati: Object.fromEntries(CAMPI.map((k) => [k, t[k] || ""])) });
    setSalvando(false);
    if (error) return setErrore(`Lettera non salvata: ${error.message}`);
    setFatto("Lettera salvata.");
    salvato();
  };
  const stampa = () => {
    if (!haCivico(t.immobile)) return setErrore("Scrivi via e civico dell'immobile.");
    if (t.invio && !haCivico(t.invio)) return setErrore("Scrivi anche il civico dell'indirizzo di invio.");
    if (t.proprietario && !t.fonte) return setErrore("Indica da dove arriva il nome del proprietario: la lettera deve dirlo.");
    if (t.cellulare.replace(/\D/g, "").length < 9) return setErrore("Scrivi il cellulare che deve comparire nella lettera.");
    // La finestra si apre subito dopo il clic: dopo un'attesa il browser la bloccherebbe.
    const aperta = stampaLettere([dati], f.data);
    salva().then(() => { if (!aperta) setErrore("Il browser ha bloccato la finestra di stampa: consenti i popup per questo sito."); });
  };

  return (
    <div ref={sezione} className="aa-form" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--linea, #E8E2DA)", scrollMarginTop: 80 }}>
      <h3 className="aa-h2" style={{ fontSize: 16, margin: "0 0 4px" }}>Lettera al proprietario</h3>
      <p className="aa-nota" style={{ margin: "0 0 8px" }}>Controlla i dati, correggili se serve e stampa. Il QR è quello di {l.agente_nome}: <a href={linkLettera(l.agente_nome)} target="_blank" rel="noreferrer">{linkLettera(l.agente_nome).replace("https://www.", "")}</a></p>
      <label className="aa-campo"><span>Nome e cognome del proprietario</span><input value={f.proprietario} maxLength={80} autoComplete="off" onChange={set("proprietario")} /></label>
      {t.proprietario && (
        <label className="aa-campo"><span>Da dove arriva il nome</span>
          <select value={f.fonte} onChange={set("fonte")}>
            <option value="">Scegli…</option>
            {FONTI_NOME.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
          </select>
        </label>
      )}
      <label className="aa-campo"><span>Immobile in vendita (via e civico)</span><input value={f.immobile} maxLength={90} autoComplete="off" onChange={set("immobile")} /></label>
      <label className="aa-campo"><span>Zona dell'immobile</span><input value={f.zona} maxLength={50} autoComplete="off" onChange={set("zona")} /></label>
      <label className="aa-campo"><span>Indirizzo di invio, se diverso (via e civico)</span><input value={f.invio} maxLength={90} autoComplete="off" onChange={set("invio")} /></label>
      <label className="aa-campo"><span>CAP e città</span><input value={f.citta} maxLength={60} autoComplete="off" onChange={set("citta")} /></label>
      <label className="aa-campo"><span>Cellulare nella lettera</span><input type="tel" value={f.cellulare} maxLength={20} onChange={set("cellulare")} /></label>
      <label className="aa-campo"><span>Data</span><input type="date" value={f.data} onChange={set("data")} /></label>
      <Anteprima html={html} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button type="button" className="aa-btn aa-btn-pieno" disabled={salvando} onClick={stampa}>Salva e stampa</button>
        <button type="button" className="aa-btn" disabled={salvando} onClick={salva}>Salva</button>
        {l.stato !== "lettera" && <button type="button" className="aa-btn" onClick={segnaInviata}>Segna «Lettera inviata»</button>}
      </div>
      {fatto && <p className="aa-ok" role="status">{fatto}</p>}
      {errore && <p className="aa-errore" role="alert">{errore}</p>}
      <p className="aa-nota">Dalla finestra di stampa puoi anche scegliere «Salva come PDF». Dopo la spedizione o la consegna segna l'esito «Lettera inviata».</p>
    </div>
  );
}
