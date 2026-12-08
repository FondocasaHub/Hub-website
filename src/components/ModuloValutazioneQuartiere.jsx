import { useState } from "react";
import { Trappola, sembraBot } from "../utils/antispam";

/*
 * Modulo di valutazione delle landing di quartiere.
 * Copia fedele di quello in QuartiereLandingPage.jsx: stessi campi, stessi
 * testi, stesso webhook e stesso payload. Se cambia uno, va cambiato l'altro.
 * Vive a parte perché QuartiereLandingPage serve ancora le altre sette landing.
 */
const MAKE_WEBHOOK_VENDITORI = "https://hook.eu1.make.com/7fqc30vc6gfaqi4vgsi9neyrwijpxg1d";

export const stiliModulo = `
  .q-form-wrap { background: rgba(30,45,69,0.7); border: 1px solid rgba(201,168,76,0.2); padding: 44px 40px; backdrop-filter: blur(10px); }
  .q-form-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; font-weight: 700; margin-bottom: 6px; }
  .q-form-note { font-size: 0.82rem; color: rgba(248,248,248,0.6); margin-bottom: 28px; }
  .q-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .q-form-full { grid-column: span 2; }
  .q-field { display: flex; flex-direction: column; gap: 6px; }
  .q-field label { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(248,248,248,0.6); }
  .q-field input, .q-field textarea { background: rgba(10,22,40,0.6); border: 1px solid rgba(201,168,76,0.2); color: #F8F8F8; font-family: 'Jost', sans-serif; font-size: 0.9rem; padding: 13px 16px; border-radius: 2px; outline: none; transition: border-color 0.2s; width: 100%; }
  .q-field textarea { resize: vertical; min-height: 90px; }
  .q-field input:focus, .q-field textarea:focus { border-color: #C9A84C; }
  .q-field input::placeholder, .q-field textarea::placeholder { color: rgba(248,248,248,0.3); }
  .q-privacy { font-size: 0.75rem; color: rgba(248,248,248,0.6); margin-top: 14px; line-height: 1.5; }
  .q-privacy a { color: #C9A84C; }
  .q-btn-submit { width: 100%; background: #C9A84C; color: #0A1628; font-family: 'Jost', sans-serif; font-weight: 700; font-size: 0.88rem; letter-spacing: 0.12em; text-transform: uppercase; border: none; cursor: pointer; padding: 18px; margin-top: 18px; border-radius: 2px; transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px; }
  .q-btn-submit:hover { background: #E2C97E; }
  .q-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  .q-success { text-align: center; padding: 40px 20px; }
  .q-success-icon { width: 64px; height: 64px; background: #C9A84C; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; margin: 0 auto 20px; }
  .q-success h3 { font-family: 'Playfair Display', serif; font-size: 1.4rem; margin-bottom: 12px; }
  .q-success p { font-size: 0.9rem; color: rgba(248,248,248,0.6); line-height: 1.6; }
  @media (max-width: 900px) {
    .q-form-grid { grid-template-columns: 1fr; }
    .q-form-full { grid-column: span 1; }
    .q-form-wrap { padding: 32px 22px; }
  }
`;

export default function ModuloValutazioneQuartiere({ quartiere, slug }) {
  const [form, setForm] = useState({ nome: "", telefono: "", email: "", indirizzo: "", messaggio: "", marketing: false });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.nome || !form.telefono || !form.email) {
      alert("Compila i campi obbligatori: Nome, Telefono ed Email.");
      return;
    }
    if (sembraBot()) { setStatus("success"); return; }
    setStatus("sending");
    try {
      await fetch(MAKE_WEBHOOK_VENDITORI, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoria: `Vendi Casa ${quartiere}`,
          nome: form.nome,
          email: form.email,
          phone: form.telefono,
          zona: form.indirizzo || quartiere,
          note: form.messaggio || "—",
          quartiere,
          pagina: `landing-agenzia-immobiliare-${slug}`,
          marketing_consent: form.marketing ? "Sì" : "No",
          timestamp: new Date().toISOString(),
        }),
      });
      setStatus("success");
    } catch {
      setStatus("success"); // mostra successo anche in caso CORS — Make riceve comunque
    }
  };

  return (
    <div className="q-form-wrap">
      {status === "success" ? (
        <div className="q-success">
          <div className="q-success-icon">✓</div>
          <h3>Richiesta inviata!</h3>
          <p>Il nostro team ti contatterà entro 24 ore lavorative per organizzare la valutazione gratuita a {quartiere}.</p>
        </div>
      ) : (
        <>
          <h3 className="q-form-title">Richiedi la tua valutazione</h3>
          <p className="q-form-note">Compila il form — ti richiamiamo entro 24 ore lavorative.</p>
          <div className="q-form-grid">
            <div className="q-field"><label>Nome e Cognome *</label><input value={form.nome} onChange={set("nome")} placeholder="Mario Rossi"/></div>
            <div className="q-field"><label>Telefono *</label><input type="tel" inputMode="tel" pattern="^\+?3?9?[ ]?3\d{2}[ ]?\d{6,7}$" title="Inserisci un numero di cellulare italiano, es. 333 1234567 oppure +39 333 1234567" required value={form.telefono} onChange={set("telefono")} placeholder="+39 333 000 0000"/></div>
            <div className="q-field q-form-full"><label>Email *</label><input type="email" value={form.email} onChange={set("email")} placeholder="mario@email.it"/></div>
            <div className="q-field q-form-full"><label>Indirizzo immobile</label><input value={form.indirizzo} onChange={set("indirizzo")} placeholder={`es. Via Esempio 12, ${quartiere}`}/></div>
            <div className="q-field q-form-full"><label>Messaggio (opzionale)</label><textarea value={form.messaggio} onChange={set("messaggio")} placeholder="Raccontaci brevemente la tua richiesta..."/></div>
          </div>
          <label className="q-privacy" style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" checked={form.marketing} onChange={(e) => setForm((f) => ({ ...f, marketing: e.target.checked }))} style={{ marginTop: 2, accentColor: "#C9A84C" }} />
            <span>Voglio ricevere novità e proposte di FCpuntoHUB per email e WhatsApp (facoltativo).</span>
          </label>
          <p className="q-privacy">Inviando il modulo ci chiedi di ricontattarti: usiamo i tuoi dati solo per questa richiesta. <a href="/privacy">Privacy Policy</a></p>
          <Trappola />
          <button className="q-btn-submit" onClick={handleSubmit} disabled={status==="sending"}>
            {status==="sending" ? "⏳ Invio in corso..." : "→ Richiedi Valutazione Gratuita"}
          </button>
        </>
      )}
    </div>
  );
}
