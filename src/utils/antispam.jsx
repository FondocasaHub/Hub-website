// Protezione antispam dei moduli, senza servizi esterni e senza cambiare i dati
// inviati a Make: stesso schema del campo esca già usato da /vendo.
//
//  1. Campo trappola: un campo di testo "sito" fuori dallo schermo, che una
//     persona non vede e non raggiunge con il tasto Tab. I bot che compilano
//     tutti i campi lo riempiono.
//  2. Tempo minimo: una persona non compila e invia un modulo nei primi
//     secondi dopo l'apertura della pagina.
//
// Se uno dei due controlli scatta, il modulo non invia nulla e non registra
// conversioni (Google Ads, GA4, Meta); dove il modulo ha una schermata di
// conferma la mostra lo stesso, così il bot non capisce di essere stato fermato.
const TEMPO_MINIMO_MS = 3000;
const APERTURA = typeof window !== "undefined" ? Date.now() : 0;

const NASCOSTO = {
  position: "absolute",
  left: "-9999px",
  top: "auto",
  width: "1px",
  height: "1px",
  overflow: "hidden",
};

export function Trappola() {
  return (
    <div style={NASCOSTO} aria-hidden="true">
      <label>
        Lascia vuoto
        <input type="text" name="sito" tabIndex={-1} autoComplete="off" defaultValue="" data-trappola="" />
      </label>
    </div>
  );
}

export function sembraBot() {
  if (typeof document === "undefined") return false;
  const compilata = [...document.querySelectorAll("input[data-trappola]")].some((el) => el.value.trim() !== "");
  const troppoVeloce = Date.now() - APERTURA < TEMPO_MINIMO_MS;
  return compilata || troppoVeloce;
}
