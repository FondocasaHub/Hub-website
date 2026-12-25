// Area del costruttore: ingresso separato, in sola lettura. Si entra con l'email e un codice, senza password.
// La sessione ha un nome tutto suo, così non si mescola con quella dell'Area Agenti nello stesso browser.
import React, { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import AreaCantiere from "./AreaCantiere.jsx";
import esempio from "./esempio.js";
import Informativa from "./Informativa.jsx";

const supabase = createClient("https://iymxkvrgkhfaqcyxjsyz.supabase.co", "sb_publishable_NBu5yxfOtUSRW-ZYFL4JgQ_QBOxIVYT", {
  auth: { storageKey: "hub-area-costruttore", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});
const PARAMETRI = new URLSearchParams(window.location.search);
const ESEMPIO = PARAMETRI.has("esempio");

const Guscio = ({ children }) => (
  <div className="hc"><div className="hc-login"><div>
    <img src="/images/logo-hub-development.png" alt="HUB Development" />{children}
  </div></div></div>
);

function Ingresso() {
  const [email, setEmail] = useState("");
  const [codice, setCodice] = useState("");
  const [passo, setPasso] = useState("email");
  const [stato, setStato] = useState({ attesa: false, errore: "" });

  const chiedi = async (e) => {
    e?.preventDefault();
    setStato({ attesa: true, errore: "" });
    const { error } = await supabase.functions.invoke("codice-cantiere", { body: { email: email.trim().toLowerCase() } });
    setStato({ attesa: false, errore: error ? "Non riusciamo a inviare il codice in questo momento. Riprova tra poco o chiamaci allo 081 18653202." : "" });
    if (!error) { setCodice(""); setPasso("codice"); }
  };
  const entra = async (e) => {
    e.preventDefault();
    setStato({ attesa: true, errore: "" });
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: codice.replace(/\D/g, ""), type: "email" });
    if (error) setStato({ attesa: false, errore: "Il codice non è corretto o è scaduto. Controllalo, oppure chiedine uno nuovo." });
  };

  return (
    <Guscio>
      <h1>Il tuo cantiere</h1>
      {passo === "email" ? (
        <form onSubmit={chiedi}>
          <p>Scrivi la tua email: ti mandiamo un codice per entrare. Nessuna password da ricordare.</p>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {stato.errore && <p className="hc-errore" role="alert">{stato.errore}</p>}
          <button className="hc-btn" disabled={stato.attesa}>{stato.attesa ? "Invio in corso…" : "Ricevi il codice"}</button>
        </form>
      ) : (
        <form onSubmit={entra}>
          <p>Se {email.trim()} è abilitata, il codice arriva entro pochi minuti. Controlla anche la posta indesiderata.</p>
          <label htmlFor="codice">Codice</label>
          <input id="codice" className="hc-codice" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,12}" title="Le cifre ricevute per email"
            maxLength={12} required autoFocus value={codice} onChange={(e) => setCodice(e.target.value)} />
          {stato.errore && <p className="hc-errore" role="alert">{stato.errore}</p>}
          <button className="hc-btn" disabled={stato.attesa}>{stato.attesa ? "Attendi…" : "Entra"}</button>
          <button type="button" className="hc-link" onClick={() => { setPasso("email"); setStato({ attesa: false, errore: "" }); }}>Cambia email o chiedi un nuovo codice</button>
        </form>
      )}
      <p className="hc-privacy">Leggi l'<a href="/area-costruttore?informativa" target="_blank" rel="noopener">informativa privacy</a>.</p>
    </Guscio>
  );
}

function Pagina() {
  const [sessione, setSessione] = useState(undefined);
  const [cantieri, setCantieri] = useState(null);
  const [id, setId] = useState(null);
  const [dati, setDati] = useState(null);
  const [errore, setErrore] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessione(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessione(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const utente = sessione?.user.id;
  useEffect(() => {
    setCantieri(null); setId(null); setDati(null); setErrore(false);
    if (!utente) return;
    supabase.rpc("miei_cantieri").then(({ data, error }) => {
      if (error) { setErrore(true); return; }
      setCantieri(data); setId(data[0]?.id ?? null);
    });
  }, [utente]);

  const carica = useCallback(() => {
    if (!id) return;
    supabase.rpc("area_cantiere", { cid: id }).then(({ data, error }) => { if (error || !data) setErrore(true); else setDati({ id, ...data }); });
  }, [id]);
  useEffect(carica, [carica]);

  const esci = () => supabase.auth.signOut({ scope: "local" });

  if (sessione === undefined) return <Guscio><p>Caricamento…</p></Guscio>;
  if (!sessione) return <Ingresso />;
  if (errore || cantieri?.length === 0) {
    return (
      <Guscio>
        <h1>{errore ? "Non riusciamo a caricare il cantiere" : "Nessun cantiere attivo"}</h1>
        <p>{errore ? "Riprova tra poco." : "Con questa email non risultano cantieri aperti."} Per assistenza chiamaci allo 081 18653202.</p>
        <button className="hc-link" onClick={esci}>Esci</button>
      </Guscio>
    );
  }
  if (!dati || dati.id !== id) return <Guscio><p>Caricamento del cantiere…</p></Guscio>;
  return (
    <AreaCantiere key={id} dati={dati} azioni={
      <div className="hc-top-azioni">
        {cantieri.length > 1 && (
          <select aria-label="Cantiere" value={id} onChange={(e) => setId(Number(e.target.value))}>
            {cantieri.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
        <button onClick={esci}>Esci</button>
      </div>
    } />
  );
}

createRoot(document.getElementById("root")).render(
  PARAMETRI.has("informativa") ? <Informativa /> : ESEMPIO ? <AreaCantiere dati={esempio} avviso="Esempio con cantiere, numeri e date inventati" /> : <Pagina />
);
