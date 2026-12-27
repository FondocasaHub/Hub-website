import React, { useEffect, useState } from "react";
import { campagnaAttiva } from "../data/campagneHome";

// Riquadro che si apre sopra la home di fondocasahub.com, una volta per sessione: auguri e pubblicità del mese.
// Il calendario è in src/data/campagneHome.js. Si chiude con "Entra nel sito", la X, Esc o toccando fuori.
// Compare solo dopo il caricamento nel browser: non entra nell'HTML prerenderizzato letto dai motori di ricerca.
const ORO = "#C9A84C";
const NAVY = "#0A1628";
const pulsante = {
  boxSizing: "border-box", flex: "1 1 200px", padding: "13px 8px", border: `2px solid ${ORO}`, textAlign: "center", textDecoration: "none",
  fontFamily: "Jost, Arial, sans-serif", fontWeight: 700, fontSize: 16, lineHeight: 1.2, letterSpacing: ".03em", textTransform: "uppercase", cursor: "pointer",
};
const pieno = { ...pulsante, background: ORO, color: NAVY };
const vuoto = { ...pulsante, background: NAVY, color: "#FCFDFD" };

// L'avviso iubenda sta in un componente a sé (shadow DOM), quindi si cerca lì dentro.
function avvisoCookieVisibile() {
  const avviso = document.querySelector("tb-banner-wrapper")?.shadowRoot?.querySelector(".tb-banner-wrapper");
  return Boolean(avviso && avviso.getClientRects().length);
}

export default function CampagnaHome() {
  const [campagna, setCampagna] = useState(null);
  const [compatta, setCompatta] = useState(false);

  useEffect(() => {
    const c = campagnaAttiva();
    if (!c) return;
    try { if (sessionStorage.getItem(`${c.id}-visti`)) return; } catch { /* storage non disponibile */ }
    // Telefono: la versione compatta aspetta che il visitatore abbia scelto sui cookie, per non sovrapporsi all'avviso.
    if (c.telefono && window.matchMedia("(max-width: 767px)").matches) {
      let t;
      const prova = () => {
        if (avvisoCookieVisibile()) { t = setTimeout(prova, 500); return; }
        setCompatta(true);
        setCampagna(c);
      };
      t = setTimeout(prova, 2500); // tempo per far caricare l'avviso
      return () => clearTimeout(t);
    }
    // Computer (e auguri): si apre poco dopo il caricamento, sopra anche all'avviso dei cookie (iubenda),
    // che resta lì per la scelta del visitatore una volta chiuso il riquadro.
    const t = setTimeout(() => setCampagna(c), 600);
    return () => clearTimeout(t);
  }, []);

  const chiudi = () => {
    try { sessionStorage.setItem(`${campagna.id}-visti`, "1"); } catch { /* ignore */ }
    setCampagna(null);
  };

  useEffect(() => {
    if (!campagna) return;
    const esc = (e) => { if (e.key === "Escape") chiudi(); };
    document.addEventListener("keydown", esc);
    const prima = document.body.style.overflow;
    if (!compatta) document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = prima; };
  }, [campagna, compatta]);

  if (!campagna) return null;
  const { img, alt, azione, telefono } = campagna;
  // Le pagine del sito si aprono nella stessa scheda, i link esterni (WhatsApp) in una nuova.
  const apertura = azione && /^https?:/.test(azione.link) ? { target: "_blank", rel: "noopener noreferrer" } : {};

  // Telefono: riquadro piccolo in basso (sopra l'icona delle preferenze cookie), la pagina resta leggibile e scorrevole.
  if (compatta) return (
    <aside aria-label={telefono.titolo}
      style={{ position: "fixed", left: 10, right: 10, bottom: 62, zIndex: 9999, boxSizing: "border-box", background: NAVY, border: `2px solid ${ORO}`, boxShadow: "0 10px 40px rgba(0,0,0,.6)", padding: 12, fontFamily: "Jost, Arial, sans-serif", color: "#FCFDFD" }}>
      <button type="button" onClick={chiudi} aria-label="Chiudi"
        style={{ position: "absolute", top: 0, right: 0, width: 44, height: 44, border: 0, background: "transparent", color: "#FCFDFD", fontSize: 26, lineHeight: 1, cursor: "pointer" }}>×</button>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        <img src={telefono.img} alt="" width="210" height="280" style={{ width: 66, height: 88, flex: "none", display: "block" }} />
        <div style={{ paddingRight: 30 }}>
          <div style={{ fontWeight: 700, fontSize: 19, lineHeight: 1.15, color: ORO }}>{telefono.titolo}</div>
          <div style={{ fontSize: 15, lineHeight: 1.35, marginTop: 4 }}>{telefono.testo}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {azione && <a href={azione.link} {...apertura} onClick={chiudi} style={{ ...pieno, flex: "1.5 1 0", fontSize: 14, padding: "12px 4px" }}>{azione.testo}</a>}
        <button type="button" onClick={chiudi} style={{ ...vuoto, flex: "1 1 0", fontSize: 14, padding: "12px 4px" }}>Salta</button>
      </div>
    </aside>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label={alt} onClick={chiudi}
      style={{ position: "fixed", inset: 0, zIndex: 2147483647, background: "rgba(6,14,28,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", maxWidth: "min(92vw, 560px)" }}>
        <button type="button" onClick={chiudi} aria-label="Chiudi"
          style={{ position: "absolute", top: "-6px", right: "-6px", width: 40, height: 40, borderRadius: "50%", border: `2px solid ${ORO}`, background: NAVY, color: "#FCFDFD", fontSize: 22, lineHeight: 1, cursor: "pointer", zIndex: 1 }}>×</button>
        <img src={img} alt={alt} width="1080" height="1440"
          style={{ display: "block", width: "auto", maxWidth: "100%", maxHeight: azione ? "calc(100vh - 180px)" : "calc(100vh - 120px)", height: "auto", border: `2px solid ${ORO}`, boxShadow: "0 20px 60px rgba(0,0,0,.5)" }} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, width: "100%", justifyContent: "center" }}>
          {azione && (
            <a href={azione.link} {...apertura} onClick={chiudi} style={pieno}>{azione.testo}</a>
          )}
          <button type="button" onClick={chiudi} autoFocus style={azione ? vuoto : { ...pieno, flex: "0 1 auto", padding: "14px 34px" }}>
            Entra nel sito →
          </button>
        </div>
      </div>
    </div>
  );
}
