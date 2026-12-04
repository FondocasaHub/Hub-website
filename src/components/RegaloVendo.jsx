// Riquadro del regalo VENDO (30/11/2026, Sensoria): porta alla pagina statica /vendo, dove la lista
// «Vendere casa da solo a Napoli» si scarica lasciando l'email (iscrizione a HUB 24). Lo stesso riquadro, in HTML, è in fondo agli
// articoli del blog sul vendere (BlogPage.jsx). utm_content dice da quale pagina arriva il contatto.
// variante "scuro" per le pagine a fondo blu (quartieri), "chiaro" per quelle a fondo chiaro.
export default function RegaloVendo({ pagina = "sito", variante = "chiaro" }) {
  const scuro = variante === "scuro";
  const href = `/vendo?utm_source=sito&utm_medium=riquadro&utm_campaign=regalo-vendo&utm_content=${encodeURIComponent(pagina)}`;
  return (
    <aside
      aria-label="Regalo: la lista per vendere casa da solo a Napoli"
      style={{
        background: scuro ? "rgba(201,168,76,0.08)" : "#0A1628",
        border: scuro ? "1px solid rgba(201,168,76,0.45)" : "none",
        color: "#F5EFE4",
        borderRadius: 16,
        padding: "28px 24px",
        margin: "40px auto",
        maxWidth: 900,
        display: "flex",
        flexWrap: "wrap",
        gap: 20,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
        <div style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "#C9A15A", fontWeight: 600, marginBottom: 8 }}>
          Gratis, in PDF
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25, marginBottom: 8 }}>
          Vuoi provarci da solo? Scarica la lista completa per vendere casa a Napoli
        </div>
        <div style={{ fontSize: 15, opacity: 0.85 }}>
          Sette cose in ordine, dalla planimetria al rogito: 39 controlli da spuntare e le domande da fare a chi chiama.
        </div>
      </div>
      <a
        href={href}
        style={{ background: "#C9A15A", color: "#0A1628", padding: "14px 24px", borderRadius: 999, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}
      >
        Scarica la lista
      </a>
    </aside>
  );
}
