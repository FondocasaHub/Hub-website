import React, { useEffect, useState } from "react";

// Pagina provvisoria di auguri (18/12/2026, richiesta di Nico): si apre sopra la home di fondocasahub.com,
// una volta per sessione, dal 19 dicembre 2026 al 1° gennaio 2027 compresi: sparisce il 2 gennaio (date scelte da Nico). Il pulsante "Entra nel sito" (o la X, o Esc) la chiude.
// Compare solo dopo il caricamento nel browser: non entra nell'HTML prerenderizzato letto dai motori di ricerca.
const DAL = new Date("2026-12-19T00:00:00+01:00");
const FINO_AL = new Date("2027-01-02T00:00:00+01:00");
const CHIAVE = "auguri-natale-2026-visti";
const IMG = "/images/auguri/natale-2026/HUB_Natale_2026_POST_META_Instagram_Facebook_1080x1440.jpg";

export default function AuguriNatale() {
  const [aperto, setAperto] = useState(false);

  useEffect(() => {
    const ora = new Date();
    if (ora < DAL || ora >= FINO_AL) return;
    try { if (sessionStorage.getItem(CHIAVE)) return; } catch { /* storage non disponibile */ }
    // Si apre poco dopo il caricamento. Sta sopra anche al banner dei cookie (iubenda): chiusi gli auguri,
    // il banner resta lì per la scelta del visitatore.
    const t = setTimeout(() => setAperto(true), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!aperto) return;
    const esc = (e) => { if (e.key === "Escape") chiudi(); };
    document.addEventListener("keydown", esc);
    const prima = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = prima; };
  }, [aperto]);

  const chiudi = () => {
    try { sessionStorage.setItem(CHIAVE, "1"); } catch { /* ignore */ }
    setAperto(false);
  };

  if (!aperto) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label="Auguri di Buon Natale da FC Punto Hub" onClick={chiudi}
      style={{ position: "fixed", inset: 0, zIndex: 2147483647, background: "rgba(6,14,28,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", maxWidth: "min(92vw, 560px)" }}>
        <button type="button" onClick={chiudi} aria-label="Chiudi gli auguri"
          style={{ position: "absolute", top: "-6px", right: "-6px", width: 40, height: 40, borderRadius: "50%", border: "2px solid #C9A84C", background: "#0A1628", color: "#FCFDFD", fontSize: 22, lineHeight: 1, cursor: "pointer", zIndex: 1 }}>×</button>
        <img src={IMG} alt="Buon Natale e felice 2027 da FC Punto Hub · FondoCasa Hub" width="1080" height="1440"
          style={{ display: "block", width: "auto", maxWidth: "100%", maxHeight: "calc(100vh - 120px)", height: "auto", border: "2px solid #C9A84C", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }} />
        <button type="button" onClick={chiudi} autoFocus
          style={{ background: "#C9A84C", color: "#0A1628", border: 0, padding: "14px 34px", fontFamily: "Jost, Arial, sans-serif", fontWeight: 700, fontSize: 17, letterSpacing: ".06em", textTransform: "uppercase", cursor: "pointer" }}>
          Entra nel sito →
        </button>
      </div>
    </div>
  );
}
