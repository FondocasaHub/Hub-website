import { NOTA_SONDAGGIO } from "../lib/testiPrivacy.js";
import { useState } from "react";
import TelefonoInternazionale from "./TelefonoInternazionale";
import { Trappola, sembraBot } from "../utils/antispam";
import { conCampagna } from "../lib/campagna.js";
import { inviaModulo } from "../lib/inviaModulo.js";

const NAVY = "#0A1628";
const NAVY_DEEP = "#061229";
const GOLD = "#C9A84C";
const CREAM = "#F5EFE4";


const CATEGORIE = [
  { id: "vendi",  label: "Vendi casa",      icon: <><path d="M6 23 24 8l18 15" /><path d="M11 20v20h26V20" /><path d="M20 40V28h8v12" /></>, modulo: "venditori" },
  { id: "cerca",  label: "Cerca casa",       icon: <><circle cx="21" cy="21" r="14" /><path d="m31 31 11 11" /><path d="m14 21 7-6 7 6" /><path d="M16.5 20v7h9v-7" /></>, modulo: "acquirenti" },
  { id: "mutuo",  label: "Mutuo & Credito",  icon: <><path d="M6 18 24 7l18 11z" /><path d="M11 23v12M20 23v12M28 23v12M37 23v12" /><path d="M6 41h36" /></>, modulo: "mutuo" },
  { id: "lavora", label: "Lavora con noi",   icon: <><circle cx="18" cy="16" r="7" /><path d="M5 40c0-8 5.5-13 13-13s13 5 13 13" /><path d="M37 14v12M31 20h12" /></>, modulo: "lavora" },
];

function Icona({ children, size = 46, color = GOLD }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

const EMPTY_FORM = { nome: "", email: "", telefono: "", note: "", budget: "", mq: "", indirizzo: "", privacy: false, marketing: false };

export default function ContactForms() {
  const [active, setActive] = useState(null); // id categoria aperta
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const categoria = CATEGORIE.find(c => c.id === active);

  const open = (id) => {
    setActive(id);
    setForm(EMPTY_FORM);
    setSent(false);
    setError("");
  };

  const close = () => {
    setActive(null);
    setSent(false);
    setError("");
  };

  const canSend = form.nome && form.email && form.telefono && form.privacy && !sending;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!canSend) return;
    if (sembraBot()) { setSent(true); return; }
    setSending(true);
    setError("");
    try {
      const inviato = await inviaModulo(categoria.modulo, {
          categoria: categoria.label,
          nome:      form.nome,
          email:     form.email,
          telefono:  form.telefono,
          marketing_consent: active !== "lavora" && form.marketing ? "Sì" : "No",
          note:      active === "lavora" ? (form.note || "—") : conCampagna(form.note || "—"),
          // il modulo Mutuo in Make legge «messaggio», non «note»
          ...(active === "mutuo" ? { messaggio: conCampagna(form.note || "") } : {}),
          budget:    active !== "lavora" ? (form.budget || "—") : "—",
          zona_operativa: active === "lavora" ? (form.budget || "—") : "—",
          zona_target: active === "lavora" ? (form.indirizzo || "—") : "—",
          mq:        active !== "lavora" ? (form.mq || "—") : "—",
          indirizzo_immobile: active !== "lavora" ? (form.indirizzo || "—") : "—",
          _subject:  `${categoria.label} – HUB Napoli`,
          _replyto:  form.email,
      });
      if (!inviato) throw new Error("Errore nell'invio del form");
      setSent(true);
      if (window.fbq) window.fbq("track", "Lead");
    } catch (err) {
      setError("Errore nell'invio. Riprova o scrivici direttamente.");
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <section style={{ background: NAVY, color: "#FCFDFD" }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(56px, 6vw, 88px) clamp(20px, 4vw, 48px)" }}>
        <p style={{ color: GOLD, fontWeight: 500, marginBottom: 8 }}>Come possiamo aiutarti?</p>
        <h2 className="serif" style={{ marginBottom: 36 }}>Scegli il tuo percorso</h2>

        {/* 4 pulsanti: aprono il modulo qui sotto */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 1, background: "rgba(201,168,76,.45)", border: "1px solid rgba(201,168,76,.45)",
        }}>
          {CATEGORIE.map((c) => {
            const attiva = active === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-expanded={attiva}
                onClick={() => open(c.id)}
                style={{
                  padding: "clamp(24px, 2.6vw, 38px)", background: attiva ? GOLD : "#0E1D34", color: attiva ? NAVY : "#FCFDFD",
                  border: 0, cursor: "pointer", textAlign: "left", fontFamily: "'Jost', sans-serif",
                  fontSize: "clamp(19px, 1.8vw, 24px)", lineHeight: 1.2, fontWeight: 500,
                  display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26, transition: "background .2s, color .2s",
                }}
                onMouseEnter={e => { if (!attiva) e.currentTarget.style.background = "#16294A"; }}
                onMouseLeave={e => { if (!attiva) e.currentTarget.style.background = "#0E1D34"; }}
              >
                <Icona color={attiva ? NAVY : GOLD}>{c.icon}</Icona>
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Form modale inline */}
        {active && (
          <div style={{
            background: "rgba(255,255,255,0.04)",
            border: `1px solid rgba(193,154,91,0.3)`,
            padding: "clamp(24px, 4vw, 40px)", maxWidth: 900, margin: "40px auto 0",
            animation: "fadeUp 0.3s ease",
          }}>
            {!sent ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                  <h3 className="serif" style={{ color: CREAM, fontSize: "1.5rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 14 }}>
                    <Icona size={32}>{categoria.icon}</Icona> {categoria.label}
                  </h3>
                  <button type="button" aria-label="Chiudi il modulo" onClick={close} style={{
                    background: "none", border: "none", color: GOLD,
                    fontSize: 24, cursor: "pointer", lineHeight: 1,
                  }}>×</button>
                </div>

                <form onSubmit={handleSend}>
                  {/* Campo nascosto categoria per Make.com */}
                  <input type="hidden" name="categoria" value={categoria.label} />

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 16, marginBottom: 16 }}>
                    <input
                      className="input-field"
                      placeholder="Nome e Cognome *"
                      value={form.nome}
                      onChange={set("nome")}
                      required
                    />
                    <TelefonoInternazionale
                      className="input-field"
                      placeholder="Telefono * (es. 333 1234567)"
                      value={form.telefono}
                      onChange={set("telefono")}
                      coloreErrore="#ffb4a8"
                    />
                  </div>

                  <input
                    className="input-field"
                    placeholder="Email *"
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    required
                    style={{ marginBottom: 16 }}
                  />

                  {active === "vendi" ? (
            <>
              <input
                className="input-field"
                placeholder="Mq immobile *"
                type="number"
                min="1"
                value={form.mq}
                onChange={set("mq")}
                required
                style={{ marginBottom: 16 }}
              />
              <input
                className="input-field"
                placeholder="Indirizzo immobile *"
                value={form.indirizzo}
                onChange={set("indirizzo")}
                required
                style={{ marginBottom: 16 }}
              />
            </>
          ) : active === "lavora" ? (
            <>
              <p style={{ color: "rgba(245,239,228,0.75)", fontSize: 13, marginBottom: 8, fontStyle: "italic" }}>Domanda 3 di 4</p>
              <input
                className="input-field"
                placeholder="In quale zona di Napoli operi principalmente?"
                value={form.budget}
                onChange={set("budget")}
                required
                style={{ marginBottom: 12 }}
              />
              <input
                className="input-field"
                placeholder="In quale zona di lavoro vuoi concentrarti di più?"
                value={form.indirizzo}
                onChange={set("indirizzo")}
                required
                style={{ marginBottom: 16 }}
              />
            </>
          ) : (
            <input
                    className="input-field"
                    placeholder="Budget / Importo (opzionale)"
                    value={form.budget}
                    onChange={set("budget")}
                    style={{ marginBottom: 16 }}
                  />
          )}

                  <textarea
                    className="input-field"
                    placeholder="Note aggiuntive (opzionale)"
                    rows={3}
                    value={form.note}
                    onChange={set("note")}
                    style={{ resize: "vertical", marginBottom: 20 }}
                  />

                  <label style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", marginBottom: 24 }}>
                    <input
                      type="checkbox"
                      checked={form.privacy}
                      onChange={set("privacy")}
                      required
                      style={{ marginTop: 3, accentColor: GOLD, flexShrink: 0 }}
                    />
                    <span style={{ fontSize: 13, color: "rgba(245,239,228,0.65)", lineHeight: 1.5 }}>
                      Acconsento al trattamento dei miei dati personali ai sensi del GDPR per essere ricontattato da FondoCasa Hub. * <a href="/privacy" target="_blank" rel="noopener" style={{ color: "inherit", textDecoration: "underline" }}>Privacy Policy</a>
                    </span>
                  </label>
                  {active !== "lavora" && (
                    <label style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", marginTop: -12, marginBottom: 24 }}>
                      <input
                        type="checkbox"
                        checked={form.marketing}
                        onChange={set("marketing")}
                        style={{ marginTop: 3, accentColor: GOLD, flexShrink: 0 }}
                      />
                      <span style={{ fontSize: 13, color: "rgba(245,239,228,0.65)", lineHeight: 1.5 }}>
                        Voglio ricevere novità e proposte di FCpuntoHUB per email e WhatsApp (facoltativo).
                      </span>
                    </label>
                  )}

                  {active !== "lavora" && (
                    <p style={{ fontSize: 12, lineHeight: 1.5, margin: "0 0 24px", color: "rgba(245,239,228,0.65)" }}>{NOTA_SONDAGGIO}</p>
                  )}

                  {error && (
                    <div style={{ color: "#e07070", fontSize: 13, marginBottom: 16 }}>{error}</div>
                  )}

                  <Trappola />
                  <button
                    type="submit"
                    disabled={!canSend}
                    className="btn-gold"
                    style={{
                      width: "100%", padding: "16px",
                      borderRadius: 4, border: "none",
                      cursor: canSend ? "pointer" : "not-allowed",
                      fontSize: 14, letterSpacing: 1.5, textTransform: "uppercase",
                      opacity: canSend ? 1 : 0.5, transition: "opacity 0.2s",
                    }}
                  >
                    {sending ? "Invio in corso…" : "Invia richiesta →"}
                  </button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                <h3 className="serif" style={{ color: GOLD, fontSize: "1.8rem", fontWeight: 700, marginBottom: 12 }}>
                  Richiesta inviata!
                </h3>
                <p style={{ color: "rgba(245,239,228,0.75)", fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
                  Grazie {form.nome.split(" ")[0]}! Ti ricontatteremo entro <strong style={{ color: CREAM }}>24-48 ore</strong>.
                </p>
                <button onClick={close} className="btn-outline" style={{
                  padding: "12px 32px", borderRadius: 4, cursor: "pointer",
                  fontSize: 13, letterSpacing: 1.2, textTransform: "uppercase",
                }}>
                  Chiudi
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
