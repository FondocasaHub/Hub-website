import React, { useState } from "react";
import { caricaRisorse, creaBrochure, linkBrochure, nomeFile } from "./brochureDevelopment.js";

// Documenti › Marketing: al posto della brochure generica, ognuno scarica la sua (Nicola, 28/12/2026).
export const BROCHURE_GENERICA = "HUB_Development_2027_1_Brochure.pdf";
const LIVELLI = ["new", "junior", "senior", "buyer", "team_manager", "store_manager"]; // gli stessi di lead_consulente_brochure
export const haBrochure = (p) => !!p?.nome && LIVELLI.includes(p.livello);

const leggi = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const cellFirma = () => { try { return JSON.parse(localStorage.getItem("aa-firma-email") || "{}").cell || ""; } catch { return ""; } };

export default function BrochureDevelopment({ profilo }) {
  const chiave = `aa-lettere-cellulare-${profilo.id}`; // lo stesso cellulare del kit lettere
  const [aperto, setAperto] = useState(false);
  const [f, setF] = useState({
    impresa: "", referente: "", indirizzo: "", cellulare: leggi(chiave) || cellFirma(),
    email: /@fondocasa\.it$/i.test(profilo.email || "") ? profilo.email : "na.vomero@fondocasa.it",
  });
  const [stato, setStato] = useState({ lavoro: false, errore: "", fatto: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const scarica = async (e) => {
    e.preventDefault();
    if (f.cellulare.replace(/\D/g, "").length < 9) return setStato({ lavoro: false, errore: "Scrivi il tuo cellulare: compare nella pagina contatti.", fatto: "" });
    setStato({ lavoro: true, errore: "", fatto: "" });
    try {
      try { localStorage.setItem(chiave, f.cellulare.trim()); } catch { /* vale solo per questa visita */ }
      const d = { ...f, nome: profilo.nome, team: profilo.team };
      const bytes = await creaBrochure(await caricaRisorse(), d);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url; a.download = nomeFile(d); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setStato({ lavoro: false, errore: "", fatto: "Brochure pronta: la trovi tra i download." });
    } catch (err) {
      setStato({ lavoro: false, errore: err.message || "Brochure non creata. Riprova.", fatto: "" });
    }
  };

  return (
    <div className="aa-sottocartella">
      <button type="button" className="aa-sottocartella-testa" onClick={() => setAperto(!aperto)} aria-expanded={aperto}>
        <span className="aa-sottocartella-icona" aria-hidden="true">{aperto ? "▾" : "▸"}</span>
        <span><strong>La tua brochure HUB Development 2027</strong><small>Con il tuo nome, il tuo QR e i dati del costruttore</small></span>
      </button>
      {aperto && (
        <form className="aa-form" style={{ padding: "4px 16px 16px" }} onSubmit={scarica}>
          <label className="aa-campo"><span>Impresa o proprietario</span><input value={f.impresa} maxLength={80} autoComplete="off" onChange={set("impresa")} /></label>
          <label className="aa-campo"><span>Referente (facoltativo)</span><input value={f.referente} maxLength={60} autoComplete="off" onChange={set("referente")} /></label>
          <label className="aa-campo"><span>Indirizzo del cantiere o dell'immobile</span><input value={f.indirizzo} maxLength={110} autoComplete="off" onChange={set("indirizzo")} /></label>
          <label className="aa-campo"><span>Il tuo cellulare</span><input type="tel" value={f.cellulare} maxLength={20} onChange={set("cellulare")} /></label>
          <label className="aa-campo"><span>La tua email</span><input type="email" required value={f.email} maxLength={80} onChange={set("email")} /></label>
          <button className="aa-btn aa-btn-pieno" disabled={stato.lavoro}>{stato.lavoro ? "Preparo la brochure…" : "Scarica la brochure"}</button>
          {stato.errore && <p className="aa-errore" role="alert">{stato.errore}</p>}
          {stato.fatto && <p className="aa-ok" role="status">{stato.fatto}</p>}
          <p className="aa-nota">
            Se lasci vuoti i dati del costruttore, ottieni una brochure per tutti con i tuoi contatti. I dati che scrivi restano nel PDF: non vengono salvati nell'area.
            Il QR apre <a href={linkBrochure(profilo.nome)} target="_blank" rel="noreferrer">{linkBrochure(profilo.nome).replace("https://www.", "")}</a>: la richiesta arriva a te, al Team Manager e allo Store Manager.
          </p>
        </form>
      )}
    </div>
  );
}
