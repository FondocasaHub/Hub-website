import { useEffect, useRef, useState } from "react";
import { PAESI, PAESE_PREDEFINITO, bandiera, paese, riconosciPrefisso, e164, MESSAGGIO_ERRORE } from "../lib/telefono.js";

// Campo telefono con prefisso internazionale (bandierina) obbligatorio.
// - Il valore passato al modulo è sempre in formato E.164 (+393331234567), oppure "" se il numero non è valido:
//   così i controlli già presenti nei moduli («telefono compilato?») bloccano l'invio dei numeri sbagliati.
// - Con `name`, aggiunge un campo nascosto con quel nome: va bene anche per i moduli letti con FormData.
// - onChange riceve un oggetto simile a un evento: { target: { name, value } }.
// - className e style si applicano sia al numero sia al riquadro del prefisso, per avere lo stesso aspetto.
export default function TelefonoInternazionale({
  name,
  value = "",
  onChange,
  required = true,
  className,
  style,
  placeholder = "333 123 4567",
  id,
  onFocus,
  onBlur,
  coloreErrore = "#c0392b",
}) {
  const iniziale = riconosciPrefisso(value);
  const [iso, setIso] = useState(iniziale ? iniziale.iso : PAESE_PREDEFINITO);
  const [nazionale, setNazionale] = useState(iniziale ? iniziale.nazionale : "");
  const [toccato, setToccato] = useState(false);
  const ultimoInviato = useRef(value || "");
  const campo = useRef(null);

  const valore = e164(iso, nazionale);
  const errore = nazionale.trim() === "" ? (required ? "Il numero di telefono è obbligatorio." : "") : valore ? "" : MESSAGGIO_ERRORE;

  // Il modulo è stato svuotato dopo l'invio: si svuota anche il campo.
  useEffect(() => {
    if (value === "" && ultimoInviato.current !== "") {
      ultimoInviato.current = "";
      setNazionale("");
      setToccato(false);
    }
  }, [value]);

  // Blocca l'invio dei moduli <form> finché il numero non è valido.
  useEffect(() => {
    if (campo.current) campo.current.setCustomValidity(errore);
  }, [errore]);

  const invia = (nuovoIso, nuovoNazionale) => {
    const v = e164(nuovoIso, nuovoNazionale);
    if (v === ultimoInviato.current) return;
    ultimoInviato.current = v;
    onChange && onChange({ target: { name: name || "telefono", value: v } });
  };

  const cambiaNumero = (e) => {
    const testo = e.target.value;
    const riconosciuto = riconosciPrefisso(testo);
    if (riconosciuto) {
      setIso(riconosciuto.iso);
      setNazionale(riconosciuto.nazionale);
      invia(riconosciuto.iso, riconosciuto.nazionale);
    } else {
      // Il "+" iniziale resta finché il prefisso non è completo (chi scrive "+39" un tasto alla volta).
      const piu = testo.trimStart().startsWith("+") ? "+" : "";
      const pulito = piu + testo.replace(/[^\d\s]/g, "").trimStart();
      setNazionale(pulito);
      invia(iso, pulito);
    }
  };

  const cambiaPaese = (e) => {
    setIso(e.target.value);
    invia(e.target.value, nazionale);
  };

  const [, nomePaese, pref] = paese(iso);
  const mostraErrore = toccato && errore;

  return (
    <div className="telefono-internazionale" style={{ width: "100%" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch", width: "100%" }}>
        <div style={{ position: "relative", flex: "0 0 auto" }}>
          <input
            className={className}
            style={{ ...style, width: "6.4em", minWidth: 0, paddingLeft: 10, paddingRight: 22, cursor: "pointer", height: "100%", boxSizing: "border-box" }}
            value={`${bandiera(iso)} +${pref}`}
            readOnly
            tabIndex={-1}
            aria-hidden="true"
          />
          <span aria-hidden="true" style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", fontSize: 10, opacity: 0.6, pointerEvents: "none" }}>▼</span>
          <select
            value={iso}
            onChange={cambiaPaese}
            aria-label={`Prefisso internazionale, selezionato ${nomePaese} +${pref}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer", fontSize: 16 }}
          >
            {PAESI.map(([codice, nome, p]) => (
              <option key={codice} value={codice}>{`${bandiera(codice)} ${nome} (+${p})`}</option>
            ))}
          </select>
        </div>
        <input
          ref={campo}
          id={id}
          className={className}
          style={{ ...style, flex: "1 1 auto", minWidth: 0, width: "auto" }}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder}
          value={nazionale}
          onChange={cambiaNumero}
          onFocus={onFocus}
          onBlur={(e) => { setToccato(true); onBlur && onBlur(e); }}
          required={required}
          aria-invalid={mostraErrore ? "true" : "false"}
          title={MESSAGGIO_ERRORE}
        />
      </div>
      {name && <input type="hidden" name={name} value={valore} />}
      {mostraErrore && (
        <div role="alert" style={{ color: coloreErrore, fontSize: 13, marginTop: 6, textAlign: "left" }}>{errore}</div>
      )}
    </div>
  );
}
